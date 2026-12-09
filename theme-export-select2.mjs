import {select2PortalCss,SHARED_SELECT2_FIELD} from './shared-fields.mjs';
import {TAVERN_PLAIN_POPUP} from './tavern-page-roots.mjs';

const open = '.select2-selection[role="combobox"][aria-expanded="true"][aria-owns]';
const field = SHARED_SELECT2_FIELD+open+':not(.closedDrawer *,[hidden] *,[hidden])';
const dropdown = '.select2-container.select2-container--open:has(> .select2-dropdown .select2-results__options[role="listbox"])';
const portal = '.select2-container.select2-container--open';
const unambiguous = ':not(:has(> '+portal+' ~ '+portal+'))';

export function staticSelect2Css(regions,shared) {
  const rules = [];
  for (const {owner,value,isDialog} of [...regions,{owner:'dialog.popup[open]:not(.transparent_dialogue_popup)',value:shared,isDialog:true}]) {
    if (!value || !Object.keys(value).length) continue;
    const source = owner;
    // CSS cannot compare an arbitrary aria-owns string with a listbox id. Style
    // a body portal only when there is exactly one owning region and dropdown.
    const root = 'html body:has('+source+' '+field+'):not(:has('+open+':not('+source+' *)))'+unambiguous;
    rules.push(select2PortalCss(root+' > '+dropdown,value));
    if (isDialog) rules.push(select2PortalCss('html '+TAVERN_PLAIN_POPUP+'[open]'+':has('+field+')'+unambiguous+' > '+dropdown,value));
  }
  return rules.filter(Boolean).join('\n');
}
