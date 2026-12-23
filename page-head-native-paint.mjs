import {extensionToolbar} from './page-toolbar-layout.mjs';
import {companionCss,presetHeaderRows} from './header-tools.mjs';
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

function layoutCss(root,page,replaced) {
  if (page === 'settings') {
    const block=root+' > .flex-container:has(> [name="userSettingsRowOne"]):has(> [name="UserSettingsRowTwo"])';
    const first=block+' > [name="userSettingsRowOne"]';
    const tools=first+' > .flex-container:first-child';
    return [
      rule(block,'display:grid!important;grid-template-columns:minmax(0,1fr) auto;gap:6px 10px;align-items:center;container-type:inline-size;min-width:0'),
      rule(first+','+block+' > [name="UserSettingsRowTwo"]','display:contents!important'),
      rule(tools,replaced?'grid-area:1/1;justify-self:start':'grid-column:1/-1;grid-row:1'),
      rule(block+' #version_display','grid-column:1/-1;'+(replaced?'grid-row:1;padding-inline-start:36px;max-width:100%;box-sizing:border-box;':'grid-row:2;')+'min-width:0;font-size:.8em!important;line-height:1.5;opacity:.84;overflow-wrap:anywhere;white-space:normal'),
      rule(block+' #UI-language-block','grid-column:1;flex-wrap:wrap;align-items:center;min-width:0'),
      rule(block+' #account_controls','grid-column:2;max-width:15em;flex-wrap:wrap;min-width:0;gap:5px'),
      rule(block+' #account_controls > .menu_button','min-width:0;max-width:100%;white-space:normal;overflow-wrap:anywhere'),
      rule(block+' #settingsSearch','grid-column:1/-1;margin:0;min-height:34px'),
      rule(block+' :is(#ui_language_select,#settingsSearch)','min-width:0;width:100%;max-width:100%;box-sizing:border-box'),
      '@container (max-width:520px){'+rule(block+' :is(#UI-language-block,#account_controls)','grid-column:1/-1;max-width:100%;width:100%')+rule(block+' #account_controls > .menu_button','flex:1 1 auto;justify-content:center')+'}',
    ].join('');
  }
  const pin={worldbook:':is(#WI_panel_pin_div,#WI_button_panel_pin_div)',presets:'#lm_button_panel_pin_div',characters:'#rm_button_panel_pin_div'}[page];
  const lock=pin?[
    rule(root+' '+pin,'margin-inline-start:auto!important;margin-inline-end:0!important;flex:0 0 28px;align-self:flex-start;order:1'),
    ...(page==='characters'?[rule(root+' #CharListButtonAndHotSwaps > div:first-child','order:1;align-items:center'),rule(root+' #HotSwapWrapper','min-width:0;flex:1 1 0'),rule(root+' #rm_PinAndTabs > #right-nav-panel-tabs','order:2')]:[]),
    rule(root+' '+pin+' label','display:inline-grid;place-items:center;width:28px;height:28px;border-radius:8px;cursor:pointer;background:color-mix(in srgb,currentColor 6%,transparent)'),
    rule(root+' '+pin+' label > :is(.checked,.unchecked)','font-size:15px!important;margin:0;padding:0'),
    rule(root+' '+pin+' input:checked + label','background:color-mix(in srgb,currentColor 17%,transparent);box-shadow:inset 0 0 0 1px currentColor'),
  ].join(''):'';
  if (page === 'characters') return [lock,
    rule(root+' #rm_PinAndTabs > #right-nav-panel-tabs','flex-wrap:wrap!important;align-items:center;gap:6px 10px'),
    rule(root+' #rm_button_selected_ch','min-width:0;flex:1 1 auto;overflow-wrap:anywhere'),
  ].join('');
  const each = (suffix='')=>rows[page].map(row=>root+' '+row+suffix).join(',');
  const css = [lock,
    rule(each(),'display:flex!important;flex-wrap:wrap!important;align-items:center;justify-content:flex-start!important;min-width:0;gap:6px 10px!important;padding-block:5px'),
    rule(each(' > :is(h3,strong,.flex1)'),'flex:1 1 120px;min-width:0;overflow-wrap:anywhere'),
    rule(each(' > :is(.flex-container:not(.flex1),[data-cc-null])'),'min-width:0;max-width:100%;flex-wrap:wrap;gap:5px'),
  ];
  if (page === 'presets') css.push('@media screen and (min-width:1001px){',rule(root+' > #lm_button_panel_pin_div','order:0;display:flex;justify-content:flex-end;width:28px'),rule(root+' > #lm_button_panel_pin_div:has(+ #clickSlidersTips:not(.displayNone))','position:relative;width:28px;height:28px;margin-bottom:-28px;z-index:1'),rule(root+' > #lm_button_panel_pin_div + #clickSlidersTips','padding-inline-end:36px;min-height:28px;line-height:28px;overflow-wrap:anywhere'),'}');
  if (page === 'connection') css.push(rule(root+' > #title_api','padding-block:5px;overflow-wrap:anywhere'));
  if (page === 'backgrounds') css.push(rule(each(' > #background_fitting'),'flex:1 1 95px;min-width:0;max-width:100%'));
  if (page === 'worldbook') css.push(rule(each(' > #WI_panel_pin_div'),'flex:0 0 auto'));
  if (page === 'extensions' && !replaced) css.push(extensionToolbar(root));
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

export function pageHeadNativeCss(scope,headers,isReplaced=()=>false,values) {
  const css = [];
  for (const page of Object.keys(TAVERN_PAGES)) {
    const entry = headers?.[page];
    const root = scope+' '+TAVERN_PAGES[page].root;
    const replaced = isReplaced(page);
    if (page==='presets' && !replaced && values?.pageHeadContent?.pages?.presets)
      css.push(presetHeaderRows(root,true,false));
    if (entry?.modifyLayout || values?.pageHeadContent?.pages?.[page] && ['characters','worldbook'].includes(page) || replaced && ['settings','worldbook','presets'].includes(page)) css.push(layoutCss(root,page,replaced));
    if (replaced) css.push(hidePrimaryPageTitleCss(scope,page),companionCss(root,page,values));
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
