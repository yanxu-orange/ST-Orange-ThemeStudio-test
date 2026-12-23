import {artworkKind} from './send-icon-assets.mjs';
import {clearIcon} from './button-readability.mjs';
import {CHAT_CARD} from './chat-layout.mjs';
import {REASONING_ACTIONS} from './reasoning-actions.mjs';
import {BUILTIN_ICONS} from './send-icon-assets.mjs';
import {buttonIconArtwork} from './send-icon-style.mjs';
import {createWorkImageSource} from './work-image-source.mjs';

const actionDetails = CHAT_CARD+' > .mes_block > details.mes_reasoning_details[open]';
const actionRow = hasContent=>actionDetails+':is('+hasContent+',:has(> .reasoning_edit_textarea)) > summary > .mes_reasoning_actions';
export const REASONING_ACTION_ROW = actionRow('[data-has-content="true"]');
const anchorMarker = 'data-huijing-v2-reasoning-action-anchor';
export function reasoningActionTarget(id,hasContent) {
  return (hasContent ? actionRow(hasContent) : REASONING_ACTION_ROW)+' > .'+REASONING_ACTIONS[id].className;
}

export function reasoningActionsCss(scope,settings,resolve) {
  const rules = [];
  const rule = (target,decls)=>{
    const properties = decls.filter(Boolean);
    if (properties.length) rules.push(scope+' '+target+'{'+properties.join('!important;')+'!important}');
  };
  for (const id of Object.keys(REASONING_ACTIONS)) {
    const style = settings?.style?.[id] ?? {}, icon = settings?.buttons?.[id];
    const target = reasoningActionTarget(id), url = icon && resolve(icon,settings.images,id);
    const border = style.borderWidth ?? (style.borderColor ? 1 : undefined);
    rule(target,[!url && style.originalColor && 'color:'+style.originalColor,
      style.background && 'background-color:'+style.background]);
    if (border !== undefined) rule(target+':not(:focus-visible)',[
      'border-color:transparent','box-shadow:'+(border > 0 ? 'inset 0 0 0 '+border+'px '+(style.borderColor ?? 'currentColor') : 'none'),
    ]);
    if(url || style.originalColor) rules.push(clearIcon(scope,target));
    if (!url) continue;
    const inset = ['done','delete','cancel'].includes(id) ? [0,0] : [6,2];
    const size = style.size === undefined ? '1em' : style.size+'px';
    const tint = artworkKind(icon) === 'icon' && style.tint === 'solid';
    rule(target+'['+anchorMarker+']',['position:relative']);
    rule(target+'::before',['visibility:hidden']);
    rule(target+'::after',[
      'content:""','position:absolute','inset:50% auto auto 50%','transform:translate(-50%,-50%)','pointer-events:none',
      'inline-size:min('+size+',calc(100% - '+inset[0]+'px))','block-size:min('+size+',calc(100% - '+inset[1]+'px))',
      tint && style.tintColor && 'color:'+style.tintColor,
    ]);
    rules.push(scope+' '+target+'::after{'+buttonIconArtwork(tint ? 'icon' : 'image',url)+'}');
  }
  return rules.join('\n');
}

export function createReasoningActionsPaint(view,scope,onChange) {
  const document = view.document;
  const sources = new Map(), anchors = new Map();
  const interesting = '.mes,.mes_block,.mes_reasoning_details,.mes_reasoning_summary,.mes_reasoning_actions,.reasoning_edit_textarea,'+
    Object.values(REASONING_ACTIONS).map(({className})=>'.'+className).join(',');
  let active = '', observer, themeObserver, frame;
  function restoreAnchors() {
    for (const [node,previous] of anchors) {
      if (node.getAttribute(anchorMarker) !== '') continue;
      if (previous === null) node.removeAttribute(anchorMarker);
      else node.setAttribute(anchorMarker,previous);
    }
    anchors.clear();
  }
  function refresh() {
    if (!document || !active) return;
    restoreAnchors();
    const staticNodes = [...document.querySelectorAll(active)].filter(node=>view.getComputedStyle(node).position === 'static');
    for (const node of staticNodes) {
      anchors.set(node,node.getAttribute(anchorMarker));
      node.setAttribute(anchorMarker,'');
    }
  }
  function schedule() {
    if (active && !frame) frame = view.requestAnimationFrame(()=>{
      frame = null;
      refresh();
    });
  }
  function updateAnchors(targets) {
    const selector = targets.join(',');
    if (active === selector) return;
    active = selector;
    if (!active) {
      restoreAnchors();
      observer?.disconnect();themeObserver?.disconnect();
      observer = themeObserver = null;
      if (frame) view.cancelAnimationFrame(frame);
      frame = null;
      return;
    }
    if (!observer && document && view.MutationObserver) {
      const chat = document.querySelector('#chat');
      if (chat) {
        observer = new view.MutationObserver(changes=>{
          if (changes.some(change=>change.type === 'attributes' ? change.target.matches(interesting) :
            [...change.addedNodes,...change.removedNodes].some(node=>node.nodeType === 1 && node.matches(interesting)))) schedule();
        });
        observer.observe(chat,{subtree:true,childList:true,attributes:true,attributeFilter:['class','style','open','hidden','data-has-content']});
        themeObserver = new view.MutationObserver(changes=>{
          const isTheme = node=>node?.matches?.('#custom-style,#customCSS');
          if (changes.some(change=>change.type === 'attributes' || isTheme(change.target) || isTheme(change.target.parentElement) ||
              [...change.addedNodes,...change.removedNodes].some(isTheme))) schedule();
        });
        themeObserver.observe(document.head,{subtree:true,childList:true,characterData:true});
        for (const node of [document.documentElement,document.body]) themeObserver.observe(node,{attributes:true,attributeFilter:['class','style']});
      }
    }
    refresh();
  }
  function resolveSource(icon,images) {
    return icon.kind === 'icon' ? BUILTIN_ICONS[icon.id]?.url : images[icon.id]?.image;
  }
  return {render(settings) {
    const used = new Set(), targets = [];
    const css = reasoningActionsCss(scope,settings,(icon,images,id)=>{
      const source = resolveSource(icon,images);
      if (!source) return undefined;
      used.add(source);
      if (!sources.has(source)) sources.set(source,createWorkImageSource(view,onChange));
      const url = sources.get(source).read(source,{builtin:icon.kind === 'icon'});
      if (url) targets.push(reasoningActionTarget(id));
      return url;
    });
    for (const [source,loader] of sources) if (!used.has(source)) {
      loader.read(undefined);
      sources.delete(source);
    }
    updateAnchors(targets);
    return css;
  },refresh:schedule,status(icon,images) {
    return icon ? sources.get(resolveSource(icon,images))?.status() : undefined;
  }};
}
