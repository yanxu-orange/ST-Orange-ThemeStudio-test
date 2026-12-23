import {listCss,toolModes} from './layout-fields.mjs';
import {foldLayouts,foldLayoutCss} from './fold-layout.mjs';
import {drawerModes,worldToolbar,extensionList} from './drawer-layouts.mjs';
import {TAVERN_PAGES} from './tavern-page-roots.mjs';

export const PAGE_TOOLBAR_LABELS = Object.freeze({characters:'角色列表排版',extensions:'操作与分组排版'});
export const NARROW_DRAWER_WIDTH = 520;
const container = 'huijing-v2-page-toolbar';

const modes={...toolModes,...Object.fromEntries(Object.entries(drawerModes).map(([page,options])=>[page,Object.keys(options)])),
  fold:Object.keys(foldLayouts).filter(key=>key!=='native'),characterTop:['art'],characterDetail:['side','cover']};
export function normalizePageToolbars(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value) ||
      Object.entries(value).some(([key,mode])=>!Object.hasOwn(modes,key)||!modes[key].includes(mode)))
    throw Error('页面专用排版设置无效。');
  return {...value};
}

export function extensionToolbar(root) {
  const row = root+' > .extensions_block > .flex-container:has(> #extensions_details):has(> #third_party_extension_button)';
  const notify=row+' > label[for="extensions_notify_updates"]';
  const actions=row+' > :is(#extensions_details,#third_party_extension_button)';
  // Auto rows collapse when a replacement hides the original h3.
  return `
${row}{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));align-items:center;justify-items:stretch;gap:9px 8px!important;min-width:0}
${row}>h3{grid-column:1/-1;min-width:0;max-width:100%;margin:0;overflow-wrap:anywhere}
${notify},${actions}{box-sizing:border-box;width:100%!important;max-width:100%;min-width:0!important;min-height:36px;align-self:stretch;align-items:center;justify-content:center;margin:0!important;text-align:center;white-space:normal}
${notify}{grid-column:1/-1;justify-self:stretch;display:flex;gap:7px!important;cursor:pointer;padding:3px 5px;border:1px solid var(--SmartThemeBorderColor);border-radius:5px;background-color:var(--SmartThemeBlurTintColor);color:var(--SmartThemeBodyColor)}
${notify}:hover{background-color:var(--white30a)}
${notify}:has(input:focus-visible){outline:2px solid currentColor;outline-offset:1px}
${notify}:has(input:checked){border-color:color-mix(in srgb,currentColor 45%,transparent)}
${notify} > input{flex:none;margin:0}
${row} > #extensions_details{grid-column:1}
${row} > #third_party_extension_button{grid-column:2}
${notify} > span,${actions} > span{min-width:0;white-space:normal;overflow-wrap:anywhere}
${actions} > i{flex-shrink:0}`;
}

function characterToolbar(root) {
  const top = root+' #rm_characters_block > #charListFixedTop';
  const bar = top+' > #rm_button_bar';
  return `${bar}{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr));align-items:center;gap:6px;min-width:0}
${bar}>:is(#rm_button_create,#character_import_button,#external_import_button,#rm_button_group_chats){box-sizing:border-box;width:100%!important;min-width:0;min-height:32px;aspect-ratio:auto;margin:0}
${bar}>#rm_buttons_container:has(> :not([hidden],.displayNone)){display:flex;grid-column:1/-1;min-width:0;flex-wrap:wrap;gap:6px}
${bar}>#character_sort_order{grid-column:1/-2;box-sizing:border-box;width:100%;min-width:0;margin:0}
${bar}>#rm_button_search{grid-column:-2/-1;justify-self:center}
${top}>#form_character_search_form #character_search_bar{box-sizing:border-box;max-width:100%;min-width:0}
${top}>.rm_tag_controls,${top}>.rm_tag_controls>.tags{max-width:100%;min-width:0;flex-wrap:wrap}`;
}

// Keep the native controls (including extension buttons) and the real list data.
function illustratedList(row){
  return `${row}{align-items:center!important;column-gap:12px!important;padding-block:10px!important;border-radius:0;flex-shrink:0;border-bottom:1px dashed color-mix(in srgb,currentColor 58%,transparent)!important}
${row} > .avatar,${row} > .avatar img{width:64px!important;height:64px!important;border-radius:0!important;object-fit:cover;flex-shrink:0}
${row} .character_select_container{min-width:0;flex:1 1 0;row-gap:4px}
${row} .ch_name{font-size:1.12em!important}
${row} .ch_description{margin:0;font-size:.9em!important}`;
}

function characterLayout(root,value){
  const css=[];
  const row=root+' #rm_print_characters_block > .character_select';
  const detail=root+' #rm_ch_create_block #avatar_div';
  const cover=value.characterDetail==='cover';
  if(value.characters==='illustrated')css.push(illustratedList(row));
  css.push(
    `${root}{container-type:inline-size;container-name:${container}}
@container ${container} (max-width:${NARROW_DRAWER_WIDTH}px){${characterToolbar(root)}}`);
  if(value.characters==='rows')css.push(`
${row}{padding:6px 4px!important;gap:9px;align-items:center;border-bottom:1px solid color-mix(in srgb,currentColor 58%,transparent)}
${row} > .avatar,${row} > .avatar img{width:40px!important;height:40px!important;border-radius:50%!important;object-fit:cover;flex-shrink:0}
${row} .ch_description{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin:0}`);
  if(value.characters==='rows'||value.characters==='illustrated')css.push(`
${row} .character_select_container{min-width:0;flex:1 1 0}
${row} :is(.ch_name,.tags){max-width:100%;overflow-wrap:anywhere;flex-wrap:wrap}`);
  if(value.characterTop==='art')css.push(`${root} > [data-huijing-v2-page-head]{order:-1!important}`);
  if(value.characterDetail)css.push(`
${detail}{flex-direction:${cover?'column':'row'}!important;flex-wrap:${cover?'nowrap':'wrap'}!important;align-items:center!important;${cover?'gap:12px':'justify-content:flex-start!important;gap:clamp(10px,3cqi,18px)!important'};min-width:0;padding:8px 0}
${detail} > #avatar_div_div{flex:none;width:${cover?'100%':'clamp(78px,24cqi,90px)'}!important;height:auto!important;aspect-ratio:${cover?'2/1':'3/4'};margin:0!important;min-width:0}
${detail} #avatar_load_preview{width:100%!important;height:100%!important;max-height:none!important;object-fit:cover;object-position:50% 30%;border-radius:12px}
${detail} > #avatar_controls{flex:${cover?'none':'1 1 156px'};min-width:0;max-width:100%;height:auto;padding:0;gap:6px}
${detail} #avatar_controls > div{flex-wrap:wrap!important;gap:5px;max-width:100%}`);
  if(value.characterDetail==='side'){
    const controls=detail+' > #avatar_controls';
    css.push(`
${controls}{display:grid!important;grid-template-columns:repeat(6,minmax(0,1fr));grid-auto-rows:minmax(40px,auto);gap:6px!important;align-items:stretch!important}
${controls} > .form_create_bottom_buttons_block:not([hidden],.displayNone,[style*="display: none"],[style*="display:none"]){display:contents!important}
${controls} > .form_create_bottom_buttons_block > .menu_button{width:100%!important;height:100%!important;min-width:0!important;aspect-ratio:auto!important;box-sizing:border-box;margin:0!important;padding:0!important;align-content:center;text-align:center}
${controls} > label[for=char-management-dropdown]{grid-column:span 3;min-width:0;max-width:100%;height:auto!important}
${controls} #char-management-dropdown{box-sizing:border-box;margin:0!important;height:100%!important;min-width:0;width:100%!important}
@container ${container} (max-width:354px){${controls}{grid-template-columns:repeat(4,minmax(0,1fr))}}
`);
  }
  css.push(`
${root} #rm_button_bar{max-width:100%;min-width:0}
${root} #CharListButtonAndHotSwaps{flex-direction:row!important;flex-wrap:nowrap!important;align-items:center!important;gap:10px;min-width:0}
${root} #CharListButtonAndHotSwaps > div:first-child{flex:0 0 auto;flex-direction:row!important;align-items:center;gap:5px}
${root} #HotSwapWrapper{flex:1 1 0;overflow:hidden}
${root} #HotSwapWrapper > .hotswap{display:flex;align-items:center;justify-content:flex-start;gap:8px}
${root} #HotSwapWrapper:not(:has(.hotswap > *)){display:none!important}
${root} #HotSwapWrapper,${root} .hotswap{min-width:0;max-width:100%}
${root} .hotswap{overflow-x:auto;flex-wrap:nowrap}
${root} .hotswap > *{flex-shrink:0}
${root} #rm_button_selected_ch h2{overflow-wrap:anywhere;max-width:100%}
${root} #right-nav-panel-tabs{min-width:0;max-width:100%;flex-wrap:wrap}`);
  return css.join('\n');
}

export function pageToolbarLayoutCss(scope,value={}) {
  const css=[];
  if(value?.extensions){
    const root=scope+' '+TAVERN_PAGES.extensions.root;
    css.push(extensionToolbar(root),extensionList(root,value?.extensions??"compact"));
  }
  if(value?.worldbook)css.push(worldToolbar(scope+' '+TAVERN_PAGES.worldbook.root));
  if(value?.characters||value?.characterTop||value?.characterDetail)
    css.push(characterLayout(scope+' '+TAVERN_PAGES.characters.root,value));
  css.push(listCss(scope,value));
  if(value?.fold)css.push(foldLayoutCss(scope,value.fold));
  return css.join('\n');
}
