import {paintCaptionText} from './caption-special.mjs';
import {createArtImages} from './art-images.mjs';
import {CHAT_CARD} from './chat-layout.mjs';
import {footerTextClearance,footerTextCss,visibleFooterText} from './footer-text.mjs';

const ROOT = '[data-huijing-v2-footer-text]';
const FLOW = '[data-huijing-v2-footer-text-flow]';
export const FOOTER_TEXT_NODE = ROOT+' > '+FLOW+' > [data-huijing-v2-footer-text-id]';
const ART = '[data-huijing-v2-footer-art]';
export const FOOTER_ART_NODE = ROOT+' > '+FLOW+' > '+ART+' > img';
export const FOOTER_ART_HIT_AREA = ROOT+','+ROOT+' > '+FLOW;
export const FOOTER_ART_BASE = 96;
const hostCard = CHAT_CARD+':is([is_user="true"],[is_user="false"])';
const tail = ':scope > :is(.otl-footer,.otl-native-footer,.lantai-latest-summary,.lantai-workshop-results,.lantai-round-record,.lantai-world-briefing)';
const geometry = `
${hostCard} > .mes_block > ${ROOT}{display:block;box-sizing:border-box;min-width:0;width:100%;margin:0;padding-inline:0}
${hostCard} > .mes_block > ${ROOT}[hidden]{display:none!important}
${ROOT}>${FLOW}{display:block;position:relative;width:100%;min-width:0;isolation:isolate}
${FOOTER_TEXT_NODE}{position:relative;z-index:1;display:block;box-sizing:border-box;min-width:0;white-space:pre-wrap;overflow-wrap:anywhere;transform-origin:left top}
${ROOT} ${ART}{position:absolute;inset:0 0 auto;height:max(${FOOTER_ART_BASE}px,100%);pointer-events:none!important}
${FOOTER_ART_NODE}{position:absolute;display:block;max-width:none;max-height:none;margin:0;padding:0;border:0;border-radius:0;box-shadow:none;pointer-events:none!important;transform-origin:center}
`;

export function createFooterTextPaint(document) {
  const view = document.defaultView;
  const mounted = new Map(), flows = new WeakMap();
  const artwork = createArtImages(document,{trackAnimation:true});
  let minimum, settings, art, style, splitDivider, scheduled = false;

  function measure(items) {
    const visible = items.map(({root,flow,images,layers})=>{
      const drawings = layers.filter(layer=>artwork.occupied(images.get(layer.id))).map(layer=>images.get(layer.id));
      const nodes = [...flow.children].filter(node=>node.dataset.huijingV2FooterTextId).concat(drawings);
      if (root.hidden !== (!minimum && !nodes.length)) root.hidden = !minimum && !nodes.length;
      return {root,flow,nodes};
    });
    const changed = visible.map(({root,flow,nodes})=>{
      if (!nodes.length) return {root,before:0,after:0};
      const base = flow.getBoundingClientRect();
      const rows = nodes.map(node=>{
        const actual = node.getBoundingClientRect();
        return {top:actual.top-base.top,height:actual.height,shift:0};
      });
      return {root,...footerTextClearance(rows,base.height)};
    });
    for (const {root,before,after} of changed) {
      const start = Math.ceil(before)+'px', end = Math.ceil(after)+'px';
      if (root.style.paddingBlockStart !== start) root.style.paddingBlockStart = start;
      if (root.style.paddingBlockEnd !== end) root.style.paddingBlockEnd = end;
    }
  }
  const resizer = view.ResizeObserver && new view.ResizeObserver(entries=>{
    measure(entries.map(entry=>flows.get(entry.target)).filter(Boolean));
  });
  function remove(block,entry) {
    resizer?.unobserve(entry.flow);
    flows.delete(entry.flow);
    entry.root.remove();
    mounted.delete(block);
  }
  function create(block) {
    const root = document.createElement('div');
    const flow = document.createElement('div');
    root.dataset.huijingV2FooterText = '';
    flow.dataset.huijingV2FooterTextFlow = '';
    root.append(flow);
    const entry = {root,flow,images:new Map(),layers:[],surface:null};
    mounted.set(block,entry);
    flows.set(flow,entry);
    resizer?.observe(flow);
    return entry;
  }
  function reconcile() {
    scheduled = false;
    const wanted = new Map();
    if (minimum || settings?.length || art?.layers.length) {
      const byRole = role=>({
        items:visibleFooterText(settings ?? [],role),
        layers:art?.layers.filter(layer=>layer.visible !== false && layer.opacity>0 && (layer.scope === 'both' || layer.scope === role)) ?? [],
      });
      const groups = {true:byRole('user'),false:byRole('ai')};
      for (const card of document.querySelectorAll(hostCard)) {
        const block = card.querySelector(':scope > .mes_block');
        const group = groups[card.getAttribute('is_user')];
        if (block && (minimum || group.items.length || group.layers.length)) wanted.set(block,group);
      }
    }
    for (const [block,entry] of mounted) if (!wanted.has(block)) remove(block,entry);
    if (wanted.size && !style) {
      style = document.createElement('style');
      style.dataset.huijingV2FooterTextStyle = '';
      style.textContent = geometry;
      document.head.append(style);
    } else if (!wanted.size && style) { style.remove(); style = null; }
    const used = new Set();
    for (const [block,{items,layers}] of wanted) {
      const entry = mounted.get(block) ?? create(block);
      const {root,flow,images} = entry;
      entry.layers = layers;
      flow.style.minHeight = minimum ? minimum+'px' : '';
      const divider = splitDivider && !items.length && layers.length === 1 && layers[0].id === 'reading-floral-divider';
      root.toggleAttribute('data-huijing-v2-floral-divider',!!divider);
      const text = divider && block.querySelector(':scope > .mes_text');
      const before = text ? (text.nextElementSibling === root ? root.nextElementSibling : text.nextElementSibling) : block.querySelector(tail);
      if (root.parentNode !== block || root.nextElementSibling !== before) block.insertBefore(root,before);
      const old = new Map([...flow.children].filter(node=>node.dataset.huijingV2FooterTextId).map(node=>[node.dataset.huijingV2FooterTextId,node]));
      let cursor = flow.firstElementChild;
      for (const item of items) {
        let node = old.get(item.id);
        if (node) old.delete(item.id);
        else {
          node = document.createElement('div');
          node.dataset.huijingV2FooterTextId = item.id;
        }
        if (node !== cursor) flow.insertBefore(node,cursor);
        cursor = node.nextElementSibling;
        paintCaptionText(node,item);
        const css = footerTextCss(item);
        if (node.getAttribute('style') !== css) node.setAttribute('style',css);
      }
      for (const node of old.values()) node.remove();
      if (layers.length) {
        if (!entry.surface) {
          entry.surface = document.createElement('div');
          entry.surface.dataset.huijingV2FooterArt = '';
          entry.surface.setAttribute('aria-hidden','true');
          flow.append(entry.surface);
        }
        entry.surface.style.height = minimum ? '100%' : '';
        artwork.paint(entry.surface,images,layers,art.images,used,queueMeasure);
      } else if (entry.surface) {
        entry.surface.remove();
        entry.surface = null;
        images.clear();
      }
    }
    artwork.prune(used);
    measure([...mounted.values()]);
  }
  let measureScheduled = false;
  function queueMeasure() {
    if (measureScheduled) return;
    measureScheduled = true;
    queueMicrotask(()=>{
      measureScheduled = false;
      measure([...mounted.values()]);
    });
  }
  const observer = view.MutationObserver && new view.MutationObserver(records=>{
    const relevant = records.some(record=>{
      if (record.type === 'attributes') {
        if (record.target.matches('#chat > .mes')) return true;
        return record.attributeName === 'class' && !record.target.matches(ROOT) &&
          record.target.matches('#chat > .mes > .mes_block > *');
      }
      const nodes = [...record.addedNodes,...record.removedNodes].filter(node=>node.nodeType===1 && !node.matches(ROOT));
      return nodes.length && (record.target.matches('#sheld,#chat,#chat > .mes,#chat > .mes > .mes_block') ||
        nodes.some(node=>node.matches('#sheld,#chat') || node.querySelector('#chat')));
    });
    if (relevant && !scheduled) { scheduled = true; queueMicrotask(reconcile); }
  });
  return {
    render(items,nextArt,nextSplit=false,height) {
      const next = items?.some(item=>item.visible !== false && item.content.trim()) ? items : undefined;
      if (next === settings && nextArt === art && splitDivider === nextSplit && minimum === height) return;
      splitDivider = nextSplit;
      if ((next || nextArt || height) && !settings && !art && !minimum) observer?.observe(document.body,{subtree:true,childList:true,attributes:true,
        attributeFilter:['is_user','is_system','type','class','mesid','hidden']});
      if (!next && !nextArt && !height) observer?.disconnect();
      minimum = height;
      settings = next;
      art = nextArt;
      reconcile();
    },
    layer(id) {
      return [...mounted.values()].map(entry=>entry.images.get(id)).find(node=>node?.getClientRects().length) ?? null;
    },
    geometry(layer,preferred) {
      if (!layer) return null;
      const scope = layer.scope;
      const cards = document.querySelectorAll(hostCard);
      const current = preferred?.closest(hostCard);
      for (const card of [current,...cards]) {
        if (!card || scope !== 'both' && card.getAttribute('is_user') !== String(scope === 'user')) continue;
        const block = card.querySelector(':scope > .mes_block');
        const flow = mounted.get(block)?.flow;
        const width = flow?.clientWidth || block?.clientWidth;
        if (width) {
          const height = Math.max(minimum ?? FOOTER_ART_BASE,flow?.clientHeight ?? 0);
          return {width,height,ratio:width/height};
        }
      }
      return null;
    },
    pick(event) {
      const entry = mounted.get(event.target.closest('.mes_block'));
      if (!entry) return null;
      for (const layer of [...entry.layers].reverse()) {
        const image = entry.images.get(layer.id);
        if (artwork.paintedAt(image,layer,event)) return image;
      }
      return null;
    },
  };
}
