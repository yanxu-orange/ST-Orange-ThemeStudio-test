import {select2PortalCss} from './shared-fields.mjs';
import {TAVERN_PLAIN_POPUP} from './tavern-page-roots.mjs';

const selection = '.select2-container > .selection > .select2-selection[role="combobox"][aria-expanded="true"][aria-owns]';
const listbox = 'ul.select2-results__options[role="listbox"]';
const portal = '.select2-container.select2-container--open';
const components = '.select2-container,.select2-selection,select.select2-hidden-accessible,.select2-dropdown,.select2-results__options';

function selectionClaims(document) {
  const claims = new Map();
  for (const node of document.querySelectorAll(selection)) {
    const id = node.getAttribute('aria-owns')?.trim();
    if (id && !/\s/u.test(id)) claims.set(id,claims.has(id) ? null : node);
  }
  return claims;
}

export function select2PortalRules(document,scope,regions,tracked = new Set()) {
  const escape = document.defaultView.CSS?.escape;
  if (!escape) return '';
  const rules = [];
  for (const [id,trigger] of selectionClaims(document)) {
    tracked.add(id);
    if (!trigger?.getClientRects().length || trigger.closest('.closedDrawer,[hidden],[aria-disabled="true"]')) continue;
    const container = trigger.closest('.select2-container');
    if (container?.classList.contains('select2-container--disabled')) continue;
    const source = container?.previousElementSibling;
    if (!source?.matches('select.select2-hidden-accessible:not(:disabled,[aria-disabled="true"])')) continue;
    const fields = regions.find(region=>source.closest(region.owner))?.fields;
    if (!fields) continue;
    if (source.id) tracked.add(source.id);
    if (source.id && document.querySelectorAll('#'+escape(source.id)).length !== 1) continue;
    const matches = document.querySelectorAll('#'+escape(id));
    if (matches.length !== 1 || !matches[0].matches(listbox)) continue;
    const dropdown = matches[0].closest('.select2-dropdown');
    if (!dropdown?.parentElement?.matches(portal)) continue;
    const parent = dropdown.parentElement.parentElement;
    let parentSelector = 'body';
    if (parent !== document.body) {
      if (!parent || parent !== source.closest(TAVERN_PLAIN_POPUP+'[open]')) continue;
      parentSelector = TAVERN_PLAIN_POPUP+'[open]';
    }
    const target = scope+' '+parentSelector+' > '+portal+':has(> .select2-dropdown '+listbox+'#'+escape(id)+')';
    rules.push(select2PortalCss(target,fields));
  }
  return rules.join('\n');
}

export function createSelect2PortalPaint(document,scope) {
  let regions = [], sheet, pending = false, tracked = new Set();
  function reconcile() {
    pending = false;
    tracked = new Set();
    const css = regions.length && select2PortalRules(document,scope,regions,tracked);
    if (!css) {
      sheet?.remove();
      sheet = null;
      return;
    }
    if (!sheet) {
      sheet = document.createElement('style');
      sheet.dataset.huijingV2Select2 = '';
      document.head.append(sheet);
    }
    if (sheet.textContent !== css) sheet.textContent = css;
  }
  const observer = document.defaultView.MutationObserver && new document.defaultView.MutationObserver(records=>{
    if (pending) return;
    const escape = document.defaultView.CSS?.escape;
    const related = components+(escape && tracked.size ? ','+[...tracked].map(id=>'#'+escape(id)).join(',') : '');
    const changed = records.some(record=>{
      if (record.type === 'attributes') {
        if (record.attributeName === 'id') return tracked.has(record.oldValue) || tracked.has(record.target.id) || record.target.matches(components);
        if (record.attributeName === 'class' && /(?:^|\s)select2-(?:container|selection|dropdown|results__options|hidden-accessible)(?:\s|$)/u.test(record.oldValue ?? '')) return true;
        return record.target.matches(components) || regions.some(region=>record.target.matches(region.owner));
      }
      return [...record.addedNodes,...record.removedNodes].some(node=>node.nodeType === 1 &&
        (node.matches(related) || node.querySelector(related)));
    });
    if (changed) {
      pending = true;
      queueMicrotask(reconcile);
    }
  });
  return {
    set(next) {
      if (next.length && !regions.length) observer?.observe(document.body,{subtree:true,childList:true,attributes:true,
        attributeOldValue:true,attributeFilter:['aria-owns','aria-expanded','aria-disabled','disabled','id','class','style','hidden','open','role']});
      if (!next.length && regions.length) observer?.disconnect();
      regions = next;
      reconcile();
    },
  };
}
