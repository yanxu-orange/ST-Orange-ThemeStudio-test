import {TAVERN_PAGES} from './tavern-page-roots.mjs';

export const PAGE_TOOLBAR_LABELS = Object.freeze({characters:'角色列表顶部排版',extensions:'操作按钮排版'});
export const NARROW_DRAWER_WIDTH = 520;
const container = 'huijing-v2-page-toolbar';

export function normalizePageToolbars(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value) ||
      Object.entries(value).some(([page,mode])=>!Object.hasOwn(PAGE_TOOLBAR_LABELS,page) || mode !== 'compact'))
    throw Error('页面专用排版设置无效。');
  return {...value};
}

function extensionToolbar(root) {
  const row = root+' > .extensions_block > .flex-container:has(> #extensions_details):has(> #third_party_extension_button)';
  return `${row}{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));align-items:center;gap:6px 8px;min-width:0}
${row}>h3{grid-column:1/-1;min-width:0;max-width:100%;overflow-wrap:anywhere}
${row}>label[for="extensions_notify_updates"]{grid-column:1/-1;justify-self:start;max-width:100%;min-width:0;margin:0;white-space:normal}
${row}>:is(#extensions_details,#third_party_extension_button){box-sizing:border-box;width:100%!important;min-width:0;max-width:100%;min-height:32px;justify-content:center;margin:0;text-align:center;white-space:normal;overflow-wrap:anywhere}`;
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

export function pageToolbarLayoutCss(scope,value) {
  return Object.keys(value ?? {}).filter(page=>Object.hasOwn(PAGE_TOOLBAR_LABELS,page) && value[page] === 'compact').map(page=>{
    const root = scope+' '+TAVERN_PAGES[page].root;
    const rules = page === 'extensions' ? extensionToolbar(root) : characterToolbar(root);
    return `${root}{container-type:inline-size;container-name:${container}}
@container ${container} (max-width:${NARROW_DRAWER_WIDTH}px){${rules}}`;
  }).join('\n');
}
