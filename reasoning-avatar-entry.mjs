import {layoutBounds} from './chat-bounds.mjs';
import {avatarRegion} from './avatar-decor-paint.mjs';
import {CHAT_CARD} from './chat-layout.mjs';

const target = CHAT_CARD+'.reasoning > .mes_block > details.mes_reasoning_details[data-has-content="true"]';
const heading = ':scope > .mes_reasoning_header_block > .mes_reasoning_header';
const marker = 'data-huijing-v2-reasoning-avatar-entry', reference = 'data-huijing-v2-reasoning-avatar-reference';
const variables = {x:'--hj-reasoning-avatar-x',y:'--hj-reasoning-avatar-y',size:'--hj-reasoning-avatar-size'};
export const REASONING_OVERLAY_DEFAULTS = {center:50,rise:27,size:48,minWidth:0};

// Legacy flower presets use a square image button with an explicit size.
// A background image alone should never replace the actual title.
export function usesReasoningIcon(title){
  return title?.overlay?.mode==='avatar'&&title.overlay.size!==undefined&&
    title.background?.mode==='image'&&!!title.background.asset&&(title.background.opacity??100)>0;
}

// A floating entry frees the summary row. Keep the action buttons on the
// right of the entry, without pushing the expanded text down another row.
export function overlayActionCss(summary){
  return `
${summary}{position:relative!important;height:6px!important;min-height:0!important;padding:0!important;overflow:visible!important}
${summary} > .mes_reasoning_actions{position:absolute!important;right:0!important;bottom:4px!important;margin:0!important;gap:5px!important;z-index:23!important}
${summary} > .mes_reasoning_actions > .mes_button{opacity:.92!important;filter:none!important;text-shadow:none!important;width:24px!important;height:24px!important}
`;
}

export function reasoningAvatarEntryCss(scope) {
  const summary = scope+' '+target+' > summary['+marker+']';
  const entry = summary+' > .mes_reasoning_header_block > .mes_reasoning_header';
  return `
${overlayActionCss(scope+' '+target+'[open] > summary['+marker+']')}
${summary}[${reference}]{position:relative!important}
${scope} ${target}:not([open]) > summary[${marker}]{height:0!important;min-height:0!important;padding:0!important}
${entry}{position:absolute!important;left:var(${variables.x},0px)!important;top:var(${variables.y},0px)!important;
 width:var(${variables.size},48px)!important;height:var(${variables.size},48px)!important;min-height:0!important;
 max-width:none!important;padding:0!important;margin:0!important;transform:translate(-50%,-50%)!important;z-index:24!important}
${entry} .mes_reasoning_arrow{display:none!important}
${entry} > :is(.mes_reasoning_header_title,[data-huijing-v2-reasoning-lines]){
 position:absolute!important;width:1px!important;height:1px!important;overflow:hidden!important;clip-path:inset(50%)!important}
${summary}:focus-visible > .mes_reasoning_header_block > .mes_reasoning_header{outline:2px solid currentColor!important;outline-offset:2px}
`;
}

export function reasoningOverlayBox(region,options,width,designWidth) {
  const {center,rise,size,minWidth} = {...REASONING_OVERLAY_DEFAULTS,...options};
  if (!region || width < minWidth) return null;
  const scale = designWidth ? width/designWidth : 1, edge = size*scale;
  const x = region.x+region.width*center/100;
  const availableHeight = region.notch && x+edge/2 > region.x+region.notch.x ? region.notch.y : region.height;
  const y = region.y+availableHeight-rise*scale;
  const left = x-edge/2,right = x+edge/2,top = y-edge/2,bottom = y+edge/2;
  if (left < region.x || right > region.x+region.width || top < region.y || bottom > region.y+availableHeight) return null;
  return {x,y,size:edge};
}

export function createReasoningAvatarEntry(document) {
  const view = document.defaultView;
  const records = new Map(), observed = new Set();
  let frame,settings,design,key;
  function clear(summary,header) {
    summary.removeAttribute(marker);
    summary.removeAttribute(reference);
    for (const name of Object.values(variables)) header.style.removeProperty(name);
    records.delete(summary);
  }
  function schedule() {
    if (settings && frame === undefined)
      frame = view.requestAnimationFrame(()=>{ frame = undefined;reconcile(); });
  }
  const resize = view.ResizeObserver && new view.ResizeObserver(schedule);
  const mutation = view.MutationObserver && new view.MutationObserver(records=>{
    const relevant = '.mes,.mes_block,.mes_reasoning_details,.mes_reasoning_summary,.mes_reasoning_header,.reasoning_edit_textarea,.mesAvatarWrapper';
    if (records.some(record=>record.type === 'attributes' ? record.target.matches(record.attributeName === 'style' ?
      '.mes,.mes_block,.mes_reasoning_details,.mes_reasoning_summary,.mes_reasoning_header_block' : relevant) :
      [...record.addedNodes,...record.removedNodes].some(node=>node.nodeType===1 && (node.matches(relevant) || node.querySelector(relevant)))))
      schedule();
  });
  function reset() {
    for (const [summary,header] of records) clear(summary,header);
    mutation?.disconnect();resize?.disconnect();observed.clear();
    if (frame !== undefined) { view.cancelAnimationFrame(frame);frame = undefined; }
  }
  function insideClip(header,summary,card,box) {
    const half = box.size/2;
    for (let node = header.parentElement; node; node = node === card ? null : node.parentElement) {
      if (node === summary) continue;
      const style = view.getComputedStyle(node);
      if (style.clipPath !== 'none' && style.clipPath) return false;
      if (style.overflowX === 'visible' && style.overflowY === 'visible') continue;
      const rect = layoutBounds(node), left = rect.left+node.clientLeft, top = rect.top+node.clientTop;
      if (style.overflowX !== 'visible' && (box.x-half < left || box.x+half > left+node.clientWidth) ||
          style.overflowY !== 'visible' && (box.y-half < top || box.y+half > top+node.clientHeight)) return false;
    }
    return true;
  }
  function reconcile() {
    if (!settings) return;
    const needed = new Set(), watches = new Set();
    const chat = document.querySelector('#chat');
    if (chat) watches.add(chat);
    for (const node of document.querySelectorAll(target+':not([data-state="thinking"]):not(:has(.reasoning_edit_textarea)) > summary')) {
      const header = node.querySelector(heading), card = node.closest('.mes');
      if (!header?.getClientRects().length || !card) continue;
      watches.add(card);
      for (const candidate of [card.querySelector(':scope > .mesAvatarWrapper'),card.querySelector(':scope > .mes_block > .ch_name')])
        if (candidate) watches.add(candidate);
      const region=avatarRegion(card,view);
      if(!region)continue;
      // Region origins are screen pixels, dimensions and CSS offsets are layout pixels.
      const box = reasoningOverlayBox({...region,x:region.x/region.zoom,y:region.y/region.zoom},settings,region.width,design);
      if (!box || !insideClip(header,node,card,box)) continue;
      const old = records.get(node);
      if (old && old !== header) clear(node,old);
      if (!node.hasAttribute(marker) && view.getComputedStyle(node).position === 'static') node.setAttribute(reference,'');
      node.setAttribute(marker,'');
      records.set(node,header);
      const parent = header.offsetParent;
      if (!parent) continue;
      const base = layoutBounds(parent);
      const values = {x:box.x-base.left-parent.clientLeft+parent.scrollLeft,
        y:box.y-base.top-parent.clientTop+parent.scrollTop,size:box.size};
      for (const [name,variable] of Object.entries(variables)) {
        const value = values[name]+'px';
        if (header.style.getPropertyValue(variable) !== value) header.style.setProperty(variable,value);
      }
      needed.add(node);
    }
    for (const [node,header] of records) if (!needed.has(node)) clear(node,header);
    for (const node of observed) if (!watches.has(node)) { resize?.unobserve(node);observed.delete(node); }
    for (const node of watches) if (!observed.has(node)) { resize?.observe(node);observed.add(node); }
  }
  return (options,ready,designWidth)=>{
    const state = options?.mode === 'avatar' && ready ? options : null;
    const next = state ? JSON.stringify([state,designWidth]) : '';
    if (next === key) return;
    const had = !!settings;
    key = next;settings = state;design = designWidth;
    if (!state) { reset();return; }
    if (!had) mutation?.observe(document.querySelector('#chat') ?? document.body,{
      subtree:true,childList:true,attributes:true,attributeFilter:['class','style','open','data-state','data-has-content'],
    });
    schedule();
  };
}
