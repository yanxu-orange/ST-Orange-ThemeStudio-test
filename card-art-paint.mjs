import {createArtImages} from './art-images.mjs';
import {CHAT_CARD} from './chat-layout.mjs';

const CARD = CHAT_CARD+':is([is_user="true"],[is_user="false"])';
const SURFACE = '[data-huijing-v2-card-art]';
export const CARD_ART_NODE = CARD+' > '+SURFACE+' > img';
const decorated = CARD+':not(.selected):has(>'+SURFACE+':not([hidden]))';
const above = [
  ' > :is(.mesAvatarWrapper,.swipe_left,.swipeRightBlock,.del_checkbox)',
  ' > .mes_block > .ch_name > :is(.mes_buttons,.mes_edit_buttons)',
  ' > .mes_block > :is([data-huijing-v2-footer-text],.otl-footer,.otl-native-footer,.lantai-latest-summary,.lantai-workshop-results,.lantai-round-record,.lantai-world-briefing)',
  ' > .mes_block > .mes_reasoning_details > .mes_reasoning_summary',
  ' > .mes_block > .mes_text:has(> #curEditTextarea)',
  ' > .mes_block .reasoning_edit_textarea',
  ' > .mes_block :is(.mes_text,.mes_reasoning,.mes_media_wrapper,.mes_file_wrapper) :is(a,button,input,select,textarea,summary,video,audio,iframe,[role=button],[contenteditable=true])',
].map(part=>decorated+part).join(',\n');
const positioned = [
  ' > .mes_block > :is([data-huijing-v2-footer-text],.otl-footer,.otl-native-footer,.lantai-latest-summary,.lantai-workshop-results,.lantai-round-record,.lantai-world-briefing)',
  ' > .mes_block > .mes_reasoning_details > .mes_reasoning_summary',
  ' > .mes_block > .mes_text:has(> #curEditTextarea)',
  ' > .mes_block .reasoning_edit_textarea',
  ' > .mes_block :is(.mes_text,.mes_reasoning,.mes_media_wrapper,.mes_file_wrapper) :is(a,button,input,select,textarea,summary,video,audio,iframe,[role=button],[contenteditable=true])',
].map(part=>decorated+part).join(',\n');
const css = `
${decorated}{--huijing-v2-card-glass-edge-z:2}
${CARD} > ${SURFACE}{position:absolute;inset:0;pointer-events:none!important;z-index:1}
${CARD}.selected > ${SURFACE},
${CARD} > ${SURFACE}[hidden]{display:none!important}
${CARD_ART_NODE}{position:absolute;display:block;max-width:none;max-height:none;margin:0;padding:0;border:0;border-radius:0;box-shadow:none;pointer-events:none!important;transform-origin:center}
${above}{z-index:3}
@layer huijing-card-art-controls {${positioned}{position:relative}}
`;

export function createCardArtPaint(document) {
  const artwork = createArtImages(document,{trackAnimation:true});
  const mounted = new Map();
  let settings, style, pending = false;

  function updateVisibility() {
    pending = false;
    for (const {surface,images} of mounted.values())
      surface.hidden = ![...images.values()].some(image=>artwork.occupied(image));
  }
  function scheduleVisibility() {
    if (pending) return;
    pending = true;
    queueMicrotask(updateVisibility);
  }
  function reconcile() {
    const matching = role=>settings?.layers.filter(layer=>layer.visible !== false && layer.opacity>0 && (layer.scope === 'both' || layer.scope === role)) ?? [];
    const choices = {true:matching('user'),false:matching('ai')};
    const desired = new Map();
    if (choices.true.length || choices.false.length) {
      for (const card of document.querySelectorAll(CARD)) {
        const layers = choices[card.getAttribute('is_user')];
        if (layers.length) desired.set(card,layers);
      }
    }
    for (const [card,entry] of mounted) if (!desired.has(card)) {
      entry.surface.remove();
      mounted.delete(card);
    }
    if (desired.size && !style) {
      style = document.createElement('style');
      style.dataset.huijingV2CardArtStyle = '';
      style.textContent = css;
      document.head.append(style);
    } else if (!desired.size && style) {
      style.remove();
      style = null;
    }
    const used = new Set();
    for (const [card,layers] of desired) {
      let entry = mounted.get(card);
      if (!entry) {
        const surface = document.createElement('div');
        surface.dataset.huijingV2CardArt = '';
        surface.setAttribute('aria-hidden','true');
        surface.hidden = true;
        entry = {surface,images:new Map()};
        mounted.set(card,entry);
      }
      if (entry.surface.parentNode !== card) card.append(entry.surface);
      entry.layers = layers;
      artwork.paint(entry.surface,entry.images,layers,settings.images,used,scheduleVisibility);
    }
    artwork.prune(used);
    updateVisibility();
  }
  const observer = document.defaultView.MutationObserver && new document.defaultView.MutationObserver(records=>{
    const relevant = node=>node.nodeType === 1 && (node.matches('#chat,#chat > .mes,.mes[mesid]') || node.querySelector('#chat'));
    if (records.some(record=>record.type === 'attributes' ? record.target.matches('#chat > .mes') :
        [...record.addedNodes,...record.removedNodes].some(relevant))) reconcile();
  });
  return {
    render(next) {
      if (settings === next) return;
      if (next && !settings) observer?.observe(document.body,{subtree:true,childList:true,attributes:true,
        attributeFilter:['is_user','is_system','data-system','type','mesid','hidden','class']});
      if (!next) observer?.disconnect();
      settings = next;
      reconcile();
    },
    geometry(layer,preferred) {
      if (!layer) return null;
      const current = preferred?.closest(CARD);
      for (const card of [current,...document.querySelectorAll(CARD)]) {
        if (!card || layer.scope !== 'both' && card.getAttribute('is_user') !== String(layer.scope === 'user')) continue;
        const {clientWidth:width,clientHeight:height} = card;
        if (width && height) return {width,height,ratio:width/height};
      }
      return null;
    },
    pick(event) {
      const entry = mounted.get(event.target.closest(CARD));
      if (!entry || entry.surface.hidden) return null;
      const box = entry.surface.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) return null;
      for (const layer of [...entry.layers].reverse()) {
        const image = entry.images.get(layer.id);
        if (artwork.paintedAt(image,layer,event)) return image;
      }
      return null;
    },
  };
}
