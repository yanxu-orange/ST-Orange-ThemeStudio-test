import {createArtImages} from './art-images.mjs';
import {SEND_FRAME} from './send-frame.mjs';

export const ART_SURFACE = '[data-huijing-v2-input-art]';
const frame = SEND_FRAME+':has(>'+ART_SURFACE+')';
const geometryCss = `
${frame}[data-huijing-v2-art-anchor]{position:relative!important}
${frame}{isolation:isolate}
${frame}>:is(#nonQRFormItems,#qr--bar,.qr--bar,#file_form){z-index:1}
${frame}>${ART_SURFACE}{position:absolute;inset:0;pointer-events:none!important;z-index:0}
${frame}>${ART_SURFACE}>img{position:absolute;display:block;max-width:none;max-height:none;border:0;border-radius:0;box-shadow:none;pointer-events:none!important;transform-origin:center}
`;

export function createInputArtPaint(document) {
  const view = document.defaultView;
  const images = new Map();
  const artwork = createArtImages(document);
  let layerRoot, form, style, anchored, settings;

  function clearNodes() {
    layerRoot?.remove();
    if (anchored) form?.removeAttribute('data-huijing-v2-art-anchor');
    layerRoot = form = anchored = null;
    images.clear();
  }
  function reconcile() {
    const layers = settings?.layers.filter(layer=>layer.visible !== false) ?? [];
    if (!layers.length) {
      clearNodes();
      style?.remove();
      style = null;
      artwork.prune(new Set());
      return;
    }
    const nextForm = document.querySelector(SEND_FRAME);
    if (!nextForm) { clearNodes(); artwork.prune(new Set()); return; }
    if (!layerRoot?.isConnected || form !== nextForm) {
      clearNodes();
      form = nextForm;
      anchored = view.getComputedStyle(form).position === 'static' && !form.hasAttribute('data-huijing-v2-art-anchor');
      if (anchored) form.setAttribute('data-huijing-v2-art-anchor','');
      if (!style) {
        style = document.createElement('style');
        style.dataset.huijingV2InputArtStyle = '';
        style.textContent = geometryCss;
        document.head.append(style);
      }
      layerRoot = document.createElement('div');
      layerRoot.dataset.huijingV2InputArt = '';
      layerRoot.setAttribute('aria-hidden','true');
      form.prepend(layerRoot);
    }
    const used = new Set();
    artwork.paint(layerRoot,images,layers,settings.images,used);
    artwork.prune(used);
  }
  const observer = view.MutationObserver && new view.MutationObserver(records=>{
    const touchesFrame = node=>node.nodeType === 1 && (node.matches('#send_form,#form_sheld') || node.querySelector('#send_form'));
    if (records.some(record=>[...record.addedNodes,...record.removedNodes].some(touchesFrame))) reconcile();
  });
  return {
    render(next) {
      if (!!next !== !!settings) {
        if (next) observer?.observe(document.body,{subtree:true,childList:true});
        else observer?.disconnect();
      }
      settings = next;
      reconcile();
    },
    geometry() {
      const region = layerRoot || document.querySelector(SEND_FRAME);
      if (!region?.clientWidth || !region.clientHeight) return null;
      const {clientWidth:width,clientHeight:height} = region;
      return {width,height,ratio:width/height};
    },
    layer(id) { return images.get(id) ?? null; },
    pick(event) {
      if (!layerRoot) return null;
      return [...settings.layers].reverse().find(layer=>layer.opacity > 0 && artwork.paintedAt(images.get(layer.id),layer,event))?.id ?? null;
    },
  };
}
