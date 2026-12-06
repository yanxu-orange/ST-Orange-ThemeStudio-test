import {createArtImages} from './art-images.mjs';
import {REASONING_READING_DETAILS} from './reasoning-style-paint.mjs';

const bodyTarget = REASONING_READING_DETAILS+'[open]:not(:has(> .reasoning_edit_textarea)) > .mes_reasoning';
const surfaceMarker = '[data-huijing-v2-reasoning-art]';
export const REASONING_ART_NODE = bodyTarget+' > '+surfaceMarker+' > img';
const visibleBody = bodyTarget+':has(> '+surfaceMarker+')';
const css = `
${visibleBody}{isolation:isolate}
@layer huijing-reasoning-art-position {${visibleBody}{position:relative}}
${bodyTarget} > ${surfaceMarker}{position:absolute;box-sizing:border-box;overflow:clip;
  margin:0;padding:0;border:0;pointer-events:none!important;z-index:-1}
${REASONING_ART_NODE}{position:absolute;display:block;max-width:none;max-height:none;margin:0;padding:0;border:0;
  border-radius:0;box-shadow:none;pointer-events:none!important;transform-origin:center}
${bodyTarget} > ${surfaceMarker}[hidden]{display:none!important}
`;

function role(body) {
  return {true:'user',false:'ai'}[body?.closest('.mes')?.getAttribute('is_user')];
}

function contentDimensions(body,view) {
  if (!body?.getClientRects().length || !body.textContent.trim() && !body.querySelector('img:not('+surfaceMarker+' *),video,audio,iframe,hr')) return null;
  const css = view.getComputedStyle(body);
  if (css.visibility !== 'visible') return null;
  const left = parseFloat(css.paddingLeft) || 0, top = parseFloat(css.paddingTop) || 0;
  const width = body.clientWidth-left-(parseFloat(css.paddingRight) || 0);
  const height = body.clientHeight-top-(parseFloat(css.paddingBottom) || 0);
  return width > 0 && height > 0 ? {width,height,left,top,ratio:width/height} : null;
}

export function createReasoningArtPaint(document) {
  const view = document.defaultView;
  const artwork = createArtImages(document,{trackAnimation:true});
  const mounted = new Map();
  let settings,style,frame,visibilityPending;
  const scrollCapture = {capture:true,passive:true};

  function measure(entry) {
    const geometry = contentDimensions(entry.body,view);
    if (!geometry) return null;
    const {body,surface} = entry, parent = surface.offsetParent;
    const {width,height} = geometry;
    let left = geometry.left+body.scrollLeft, top = geometry.top+body.scrollTop;
    if (parent && parent !== body) {
      const box = body.getBoundingClientRect(), anchor = parent.getBoundingClientRect();
      left = geometry.left+box.left+body.clientLeft-anchor.left-parent.clientLeft+parent.scrollLeft;
      top = geometry.top+box.top+body.clientTop-anchor.top-parent.clientTop+parent.scrollTop;
    }
    Object.assign(surface.style,{left:left+'px',top:top+'px',width:width+'px',height:height+'px'});
    return geometry;
  }

  function visibility() {
    visibilityPending = false;
    for (const entry of mounted.values()) {
      const {surface,images} = entry, show = [...images.values()].some(image=>artwork.occupied(image));
      if (surface.hidden === !show) continue;
      surface.hidden = !show;
      if (show) measure(entry);
    }
  }

  function scheduleVisibility() {
    if (visibilityPending) return;
    visibilityPending = true;
    queueMicrotask(visibility);
  }

  function reconcile() {
    const wanted = new Map();
    const layersFor = identity=>settings?.layers.filter(layer=>layer.visible !== false && layer.opacity > 0 && (layer.scope === identity || layer.scope === 'both')) ?? [];
    const layers = {ai:layersFor('ai'),user:layersFor('user')};
    if (layers.ai.length || layers.user.length) for (const body of document.querySelectorAll(bodyTarget)) {
      const entries = layers[role(body)];
      if (entries?.length && contentDimensions(body,view)) wanted.set(body,entries);
    }
    for (const [body,entry] of mounted) if (!wanted.has(body)) {
      resize?.unobserve(body);
      entry.surface.remove();
      mounted.delete(body);
    }
    if (wanted.size && !style) {
      style = document.createElement('style');
      style.dataset.huijingV2ReasoningArtStyle = '';
      style.textContent = css;
      document.head.append(style);
    } else if (!wanted.size && style) {
      style.remove();style = null;
    }
    const used = new Set();
    for (const [body,next] of wanted) {
      let entry = mounted.get(body);
      if (!entry) {
        const surface = document.createElement('div');
        surface.dataset.huijingV2ReasoningArt = '';
        surface.setAttribute('aria-hidden','true');
        surface.hidden = true;
        entry = {body,surface,images:new Map()};
        mounted.set(body,entry);
        resize?.observe(body);
      }
      if (entry.surface.parentNode !== body) body.prepend(entry.surface);
      entry.layers = next;
      artwork.paint(entry.surface,entry.images,next,settings.images,used,scheduleVisibility,measure(entry));
    }
    artwork.prune(used);
    visibility();
  }

  function refresh() {
    if (!settings || frame) return;
    frame = view.requestAnimationFrame(()=>{frame=null;reconcile();});
  }
  function scroll(event) {
    const entry = mounted.get(event.target);
    if (entry) measure(entry);
  }
  const resize = view.ResizeObserver && new view.ResizeObserver(refresh);
  const relevant = '.mes,.mes_block,.mes_reasoning_details,.mes_reasoning,.reasoning_edit_textarea,#chat';
  const changes = view.MutationObserver && new view.MutationObserver(records=>{
    if (records.some(record=>record.type === 'attributes' ? record.target.matches(relevant) :
      mounted.has(record.target) && mounted.get(record.target).surface.parentNode !== record.target ||
      [...record.addedNodes,...record.removedNodes].some(node=>node.nodeType === 1 && node.matches(relevant)))) refresh();
  });
  return {
    render(next) {
      if (settings === next) { refresh();return; }
      if (next && !settings) {
        changes?.observe(document.body,{subtree:true,childList:true,attributes:true,
          attributeFilter:['open','data-has-content','hidden','class','style','is_user','is_system','mesid','type']});
        document.addEventListener('scroll',scroll,scrollCapture);
      } else if (!next) {
        changes?.disconnect();
        document.removeEventListener('scroll',scroll,scrollCapture);
        if (frame) view.cancelAnimationFrame(frame);
        frame = null;
      }
      settings = next;
      reconcile();
    },
    refresh,
    geometry(layer,preferred) {
      if (!layer) return null;
      for (const body of [preferred?.closest(bodyTarget),...document.querySelectorAll(bodyTarget)]) {
        if (layer.scope !== 'both' && role(body) !== layer.scope) continue;
        const measured = contentDimensions(body,view);
        if (measured) return measured;
      }
      return null;
    },
    pick(event) {
      const entry = mounted.get(event.target.closest(bodyTarget));
      if (!entry || entry.surface.hidden) return null;
      const {left,right,top,bottom} = entry.surface.getBoundingClientRect();
      if (event.clientX < left || event.clientX >= right || event.clientY < top || event.clientY >= bottom) return null;
      for (const layer of [...entry.layers].reverse()) {
        const image = entry.images.get(layer.id);
        if (artwork.paintedAt(image,layer,event)) return image;
      }
      return null;
    },
  };
}
