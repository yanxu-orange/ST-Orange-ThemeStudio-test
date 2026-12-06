const LEFT = '#send_form #leftSendForm';
const RIGHT = '#send_form #rightSendForm';
const leftTargets = ':is(#options_button,#extensionsMenuButton)';
const rightTargets = ':is(#send_but,#mes_stop)';
const commandSafeSend = '#form_sheld:not(.isExecutingCommandsFromChatInput) ' + RIGHT + ' > #send_but';
const stop = RIGHT + ' > #mes_stop';
const scopedTargets = [LEFT+' > '+leftTargets,commandSafeSend,stop];
const gapMarker = 'data-huijing-v2-tool-gap';
export const SEND_TOOL_TARGET = [LEFT+' > '+leftTargets,RIGHT+' > '+rightTargets].join(',');
export const SEND_BUTTON_TARGETS = Object.freeze({
  options_button:LEFT+' > #options_button',
  extensionsMenuButton:LEFT+' > #extensionsMenuButton',
  send_but:RIGHT+' > #send_but',
  mes_stop:stop,
});
export const SEND_BUTTON_GLYPHS = Object.freeze({
  ...SEND_BUTTON_TARGETS,send_but:commandSafeSend,mes_stop:stop+' > .fa-solid',
});

export function sendToolsCss(scope, settings) {
  if (!settings) return '';
  const {size,gap,iconSize} = settings;
  const rule = (targets,declarations) => targets.map(target=>scope+' '+target).join(',')+'{'+declarations+'}';
  let css='';
  if (size !== undefined) {
    css+=rule(scopedTargets,`width:${size}px!important;height:${size}px!important;box-sizing:border-box!important`);
    css+=rule([stop],'align-items:center!important;justify-content:center!important;padding-inline:0!important');
  }
  if (gap !== undefined) css+=rule(scopedTargets.map(target=>target+'['+gapMarker+']'),`margin-inline-start:${gap}px!important`);
  if (iconSize !== undefined) css+=rule([scopedTargets[0]+'::before',commandSafeSend+'::before',stop+' > .fa-solid::before'],
    `font-size:${iconSize}px!important`);
  return css;
}

export function adjacentTools(items) {
  const sorted = items.filter(item=>item.visible).sort((a,b)=>a.order-b.order);
  return sorted.filter((item,index)=>item.target && sorted[index-1]?.target).map(item=>item.node);
}

export function createToolGap(document) {
  const view = document.defaultView;
  const marks = new Set();
  let active = false, observer;
  const containerSelector = [LEFT,RIGHT].join(',');
  function refresh() {
    if (!active) return;
    const wanted = new Set();
    for (const side of document.querySelectorAll(containerSelector)) {
      const items = [...side.children].map(node=>{
        const css = view.getComputedStyle(node);
        return {node,target:node.matches(SEND_TOOL_TARGET),order:Number(css.order)||0,
          visible:!node.hidden && css.display !== 'none' && css.visibility !== 'hidden' &&
            css.visibility !== 'collapse' && !!node.getClientRects().length};
      });
      for (const node of adjacentTools(items)) wanted.add(node);
    }
    for (const node of marks) if (!wanted.has(node)) { node.removeAttribute(gapMarker); marks.delete(node); }
    for (const node of wanted) if (!marks.has(node) && !node.hasAttribute(gapMarker)) { node.setAttribute(gapMarker,''); marks.add(node); }
  }
  return {
    set(next) {
      if (!next) {
        if (!active) return;
        active = false;
        observer?.disconnect();
        observer = null;
        view.removeEventListener('resize',refresh);
        for (const node of marks) node.removeAttribute(gapMarker);
        marks.clear();
        return;
      }
      if (!active) {
        active = true;
        view.addEventListener('resize',refresh);
        if (view.MutationObserver) {
          observer = new view.MutationObserver(records=>{
            const containsSide = node=>node.nodeType === 1 && (node.matches('#leftSendForm,#rightSendForm') || node.querySelector('#leftSendForm,#rightSendForm'));
            if (records.some(record=>record.target.closest?.(containerSelector) ||
                record.target.matches?.('#form_sheld,#send_form') ||
                record.target === document.body && ['data-generating','data-swiping'].includes(record.attributeName) ||
                [...record.addedNodes,...record.removedNodes].some(containsSide))) refresh();
          });
          observer.observe(document.body,{subtree:true,childList:true,attributes:true,
            attributeFilter:['class','style','hidden','data-generating','data-swiping']});
        }
      }
      refresh();
    },
    refresh,
  };
}
