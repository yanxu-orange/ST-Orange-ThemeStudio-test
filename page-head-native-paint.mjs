import {fontFamily} from './font-library.mjs';
import {ALL_NATIVE_PAGE_TITLES,headSubtitleFont,NATIVE_TITLE_TEXT,primaryTitleSelectors,replaceableTitleSelectors,
  TITLE_DECORATION_DEFAULTS} from './page-head-native.mjs';
import {TAVERN_PAGES} from './tavern-page-roots.mjs';

const rows = {
  presets:Object.values(ALL_NATIVE_PAGE_TITLES.presets).map(selector=>selector.split(' > strong')[0]),
  connection:['.flex-container:has(> h3 > span[data-i18n="Connection Profile"])'],
  formatting:['.flex-container:has(> h3 > span[data-i18n="Advanced Formatting"])'],
  worldbook:['.flex-container:has(> h3 > span[data-i18n="Worlds/Lorebooks"])'],
  backgrounds:['#bg-header-fixed .bg-header-row-1'],
  extensions:['.extensions_block > .flex-container:has(> h3[data-i18n="Extensions"])'],
  personas:['.flex-container:has(> .flex1 > h3 > span[data-i18n="Persona Management"])'],
};
const rule = (selector,declarations)=>selector+'{'+declarations+'}';
const cssContent = text=>'"'+text.replace(/[\u0000-\u001f\u007f"\\@]/gu,character=>{
  const code = character.codePointAt(0);
  return '\\'+(code === 0 ? 'fffd' : code.toString(16))+' ';
})+'"';

function layoutCss(root,page) {
  if (page === 'settings') return [
    rule(root+' [name="userSettingsRowOne"]','display:grid!important;grid-template-columns:repeat(auto-fit,minmax(min(100%,125px),1fr));align-items:center;gap:8px 12px;overflow-wrap:anywhere'),
    rule(root+' [name="UserSettingsRowTwo"]','display:flex!important;flex-wrap:wrap;align-items:center;gap:8px'),
    rule(root+' :is(#ui_language_select,#settingsSearch,#account_controls,#version_display)','min-width:0;max-width:100%'),
  ].join('');
  if (page === 'characters') return [
    rule(root+' #rm_PinAndTabs > #right-nav-panel-tabs','flex-wrap:wrap!important;align-items:center;gap:6px 10px'),
    rule(root+' #rm_button_selected_ch','min-width:0;flex:1 1 auto;overflow-wrap:anywhere'),
  ].join('');
  const each = (suffix='')=>rows[page].map(row=>root+' '+row+suffix).join(',');
  const css = [
    rule(each(),'display:flex!important;flex-wrap:wrap!important;align-items:center;justify-content:flex-start!important;min-width:0;gap:6px 10px!important;padding-block:5px'),
    rule(each(' > :is(h3,strong,.flex1)'),'flex:1 1 120px;min-width:0;overflow-wrap:anywhere'),
    rule(each(' > :is(.flex-container:not(.flex1),[data-cc-null])'),'min-width:0;max-width:100%;flex-wrap:wrap;gap:5px'),
  ];
  if (page === 'connection') css.push(rule(root+' > #title_api','padding-block:5px;overflow-wrap:anywhere'));
  if (page === 'backgrounds') css.push(rule(each(' > #background_fitting'),'flex:1 1 95px;min-width:0;max-width:100%'));
  if (page === 'worldbook') css.push(rule(each(' > #WI_panel_pin_div'),'flex:0 0 auto'));
  if (page === 'extensions') css.push(rule(each(' > label:has(#extensions_notify_updates)'),'min-width:0;white-space:normal'));
  return css.join('');
}

function subtitleCss(target,text,style) {
  if (!text) return '';
  const font = fontFamily(headSubtitleFont(style));
  const layout = rule(target+':is(span)','display:inline-block;max-width:100%;vertical-align:top');
  return layout+rule(target+'::after',[
    'content:'+cssContent(text),'display:block','margin-top:3px','font-family:'+(font ? '"'+font+'",var(--mainFontFamily,sans-serif)' : 'inherit'),
    'font-size:'+(style.size ?? 12)+'px','color:'+(style.color ?? 'inherit'),'font-weight:'+(style.weight ?? 'inherit'),
    'line-height:'+(style.lineHeight ?? 1.3),'letter-spacing:'+(style.letterSpacing ?? 0)+'px',
    'white-space:pre-wrap','overflow-wrap:anywhere','pointer-events:none',
  ].join(';'));
}

function decorationCss(target,decoration) {
  if (!decoration?.enabled) return '';
  const {shape,color,size,x,y} = {...TITLE_DECORATION_DEFAULTS,...decoration};
  return rule(target+'::before',[
    'content:""','display:inline-block','width:'+size+'px','height:'+(shape === 'line' ? 2 : size)+'px',
    'margin-right:8px','background:'+color,'vertical-align:middle','transform:translate('+x+'px,'+y+'px)','pointer-events:none',
    shape === 'dot' && 'border-radius:50%',
  ].filter(Boolean).join(';'));
}

const subtitleTargets = (page,replaced)=>Object.entries(NATIVE_TITLE_TEXT[page] ?? {})
  .filter(([,selector])=>!replaced || !primaryTitleSelectors(page).includes(selector));

export function hidePrimaryPageTitleCss(scope,page) {
  const root = scope+' '+TAVERN_PAGES[page].root;
  return rule(replaceableTitleSelectors(page).map(selector=>root+' '+selector).join(','),
    'display:none!important');
}

export function pageHeadNativeCss(scope,headers,isReplaced=()=>false) {
  const css = [];
  for (const page of Object.keys(TAVERN_PAGES)) {
    const entry = headers?.[page];
    const root = scope+' '+TAVERN_PAGES[page].root;
    if (entry?.modifyLayout) css.push(layoutCss(root,page));
    const replaced = isReplaced(page);
    if (replaced) css.push(hidePrimaryPageTitleCss(scope,page));
    const subtitle = entry?.subtitle;
    for (const [key,selector] of subtitleTargets(page,replaced)) {
      const target = root+' '+selector;
      css.push(subtitleCss(target,subtitle?.texts[key],subtitle?.style),decorationCss(target,entry?.decoration));
    }
  }
  return css.join('');
}

export function nativeTitleFonts(headers,isReplaced=()=>false) {
  return Object.entries(headers ?? {}).flatMap(([page,header])=>
    subtitleTargets(page,isReplaced(page))
      .some(([key])=>header.subtitle?.texts?.[key]) ? [headSubtitleFont(header.subtitle.style)] : []);
}
