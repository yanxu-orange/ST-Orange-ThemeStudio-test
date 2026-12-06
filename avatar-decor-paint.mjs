import {CHAT_CARD} from './chat-layout.mjs';
import {createArtImages} from './art-images.mjs';
import {avatarTextCss} from './avatar-decor.mjs';
import {visibleFooterText} from './footer-text.mjs';
import {METADATA_LINE,metadataArrangement,metadataCaption} from './chat-metadata.mjs';

const SURFACE = '[data-huijing-v2-avatar-decor]';
export const AVATAR_DECOR_CARDS = CHAT_CARD+':is([is_user="true"],[is_user="false"])';
const CARDS = AVATAR_DECOR_CARDS;
export const AVATAR_TEXT_NODE = CARDS+' > '+SURFACE+' > [data-huijing-v2-avatar-text-id]';
export const AVATAR_ART_NODE = CARDS+' > '+SURFACE+' > img';
const decorated = CARDS+':has(>'+SURFACE+')';
const css = `
${SURFACE}{position:absolute;overflow:hidden;isolation:isolate;z-index:2;pointer-events:none!important}
${SURFACE} :is(img,[data-huijing-v2-avatar-text-id]){position:absolute;display:block;max-height:none;margin:0;padding:0;border:0;pointer-events:none!important}
${SURFACE} img{max-width:none;box-shadow:none;transform-origin:center}
${SURFACE} [data-huijing-v2-avatar-text-id]{max-width:100%;overflow-wrap:anywhere;white-space:pre-wrap;transform-origin:left center;text-align:left}
${decorated} > .mesAvatarWrapper,${decorated} > .mes_block > .ch_name :is(.name_text,.timestamp,.mes_buttons,.mes_edit_buttons){z-index:4}
@layer huijing-avatar-decor-controls{${decorated} > .mes_block > .ch_name :is(.name_text,.timestamp){position:relative}}
${decorated}.selected > ${SURFACE}{display:none!important}
`;

export function avatarRegion(card,view) {
  const heading = card.querySelector(':scope > .mes_block > .ch_name');
  if (!heading || !card.getClientRects().length) return null;
  const wrapper = card.querySelector(':scope > .mesAvatarWrapper');
  const style = view.getComputedStyle(card), rect = card.getBoundingClientRect();
  const number = key=>parseFloat(style[key]) || 0;
  const left = number('paddingLeft'), top = number('paddingTop');
  const width = card.clientWidth-left-number('paddingRight');
  const x = rect.left+card.clientLeft+left, y = rect.top+card.clientTop+top;
  const headingBox = heading.getBoundingClientRect();
  const bottom = Math.max(headingBox.bottom,wrapper?.getBoundingClientRect().bottom ?? y);
  const height = Math.min(bottom,rect.bottom)-y;
  if (width <= 0 || height <= 0) return null;
  const boundX = Math.max(0,Math.min(width,(heading.parentElement?.getBoundingClientRect().left ?? x)-x));
  const boundY = Math.max(0,Math.min(height,headingBox.bottom-y));
  const notch = boundX < width-.1 && boundY < height-.1 ? {x:boundX,y:boundY} : null;
  return {x,y,left,top,width,height,ratio:width/height,notch};
}

export function pointInAvatarRegion({x,y},{width,height,notch}) {
  return x >= 0 && x < width && y >= 0 && y < height && (!notch || x < notch.x || y < notch.y);
}

export function avatarDropOffsets(point,region,designWidth) {
  const scale = designWidth ? region.width/designWidth : 1;
  const x = point.x/scale, y = point.y/scale;
  const percent = Math.max(x,y) > 600;
  const round = value=>Math.floor(value*100)/100;
  return {side:'left',vertical:'top',offsetUnit:percent ? 'percent' : 'px',
    x:round(percent ? point.x*100/region.width : x),y:round(percent ? point.y*100/region.height : y)};
}

export function visibleAvatarDecorBounds(node) {
  const rect = node.getBoundingClientRect(), root = node.parentElement, area = root.getBoundingClientRect();
  const right = Math.min(rect.right,area.right), left = Math.max(rect.left,area.left);
  const bottom = Math.min(rect.bottom,area.bottom), top = Math.max(rect.top,area.top);
  if (right <= left || bottom <= top) return false;
  const {avatarNotchX:x,avatarNotchY:y} = root.dataset;
  return x === undefined || left < area.left+Number(x) || top < area.top+Number(y);
}

export function scaledAvatarArtwork(layer,scale) {
  if (scale === 1) return layer;
  const item = {...layer};
  if (layer.widthUnit === 'px') item.width *= scale;
  if (layer.offsetUnit === 'px') { item.x *= scale;item.y *= scale; }
  if (layer.kind === 'shape') {
    item.height *= scale;
    if (item.cornerRadius) item.cornerRadius = Math.min(250,item.cornerRadius*scale);
  } else if (layer.imageSizing.heightUnit === 'px') item.imageSizing = {...layer.imageSizing,height:layer.imageSizing.height*scale};
  return item;
}

export function createAvatarDecorPaint(document) {
  const view = document.defaultView;
  const artwork = createArtImages(document,{trackAnimation:true});
  const mounted = new Map();
  let decor, assets, design, textScale, family, groupedMetadata, observer, resize, frame, style;

  function children(card) {
    return [card,card.querySelector(':scope > .mes_block > .ch_name'),card.querySelector(':scope > .mesAvatarWrapper')].filter(Boolean);
  }
  function dispose(card,entry) {
    entry.root.remove();
    for (const node of entry.observed) resize?.unobserve(node);
    mounted.delete(card);
  }
  function roleOf(card) { return card.getAttribute('is_user') === 'true' ? 'user' : 'ai'; }
  function schedule() {
    if (decor && !frame) frame = view.requestAnimationFrame(()=>{frame = null;reconcile();});
  }
  function reconcile() {
    const used = new Set(), wanted = new Set();
    if (decor) for (const card of document.querySelectorAll(CARDS)) {
      const role = roleOf(card);
      const group = card.querySelector(':scope'+METADATA_LINE) && metadataArrangement(groupedMetadata,role);
      const caption = metadataCaption(group,decor.text,role);
      const text = visibleFooterText(decor.text,role).filter(item=>item !== caption);
      const art = decor.art.filter(layer=>layer.visible !== false && layer.opacity > 0 && (layer.scope === 'both' || layer.scope === role));
      if (!text.length && !art.length) continue;
      const geometry = avatarRegion(card,view);
      if (!geometry) continue;
      wanted.add(card);
      let entry = mounted.get(card);
      const observed = children(card);
      if (!entry) {
        const root = document.createElement('div');
        root.dataset.huijingV2AvatarDecor = '';
        root.setAttribute('aria-hidden','true');
        entry = {root,words:new Map(),images:new Map(),observed:[]};
        mounted.set(card,entry);
      }
      if (entry.root.parentNode !== card) card.append(entry.root);
      for (const node of entry.observed) if (!observed.includes(node)) resize?.unobserve(node);
      for (const node of observed) if (!entry.observed.includes(node)) resize?.observe(node);
      entry.observed = observed;
      Object.assign(entry.root.style,{left:geometry.left+'px',top:geometry.top+'px',width:geometry.width+'px',height:geometry.height+'px',fontFamily:family ?? ''});
      entry.notch = geometry.notch;
      if (geometry.notch) {
        const {x,y} = geometry.notch;
        entry.root.dataset.avatarNotchX = String(x);
        entry.root.dataset.avatarNotchY = String(y);
        entry.root.style.clipPath = `polygon(0 0,100% 0,100% ${y}px,${x}px ${y}px,${x}px 100%,0 100%)`;
      } else if (entry.root.style.clipPath) {
        entry.root.style.removeProperty('clip-path');
        delete entry.root.dataset.avatarNotchX;
        delete entry.root.dataset.avatarNotchY;
      }
      const factor = design ? geometry.width/design : 1;
      const activeText = new Set(text.map(item=>item.id));
      for (const [id,node] of entry.words) if (!activeText.has(id)) { node.remove();entry.words.delete(id); }
      for (const item of text) {
        let node = entry.words.get(item.id);
        if (!node) {
          node = document.createElement('div');node.dataset.huijingV2AvatarTextId = item.id;
          entry.words.set(item.id,node);entry.root.append(node);
        }
        if (node.textContent !== item.content) node.textContent = item.content;
        node.style.cssText = avatarTextCss(item,factor,textScale === 'fixed');
      }
      entry.layers = art.map(layer=>scaledAvatarArtwork(layer,factor));
      artwork.paint(entry.root,entry.images,entry.layers,assets,used);
      for (const [index,key] of decor.order.entries()) {
        const node = key.startsWith('text:') ? entry.words.get(key.slice(5)) : entry.images.get(key.slice(4));
        if (node) node.style.zIndex = String(index+1);
      }
    }
    for (const [card,entry] of mounted) if (!wanted.has(card)) dispose(card,entry);
    artwork.prune(used);
  }
  function start() {
    if (style) return;
    style = document.createElement('style');style.dataset.huijingV2AvatarDecorStyle = '';
    style.textContent = css;document.head.append(style);
    resize = view.ResizeObserver && new view.ResizeObserver(schedule);
    observer = view.MutationObserver && new view.MutationObserver(records=>{
      if (records.some(record=>{
        if (record.type === 'attributes') return record.target.matches('#chat > .mes,.ch_name,.mesAvatarWrapper');
        return [...record.addedNodes,...record.removedNodes].some(node=>node.nodeType === 1 &&
          node.matches('#chat,.mes,.mes_block,.ch_name,.mesAvatarWrapper'));
      })) schedule();
    });
    observer?.observe(document.querySelector('#sheld') ?? document.body,{childList:true,subtree:true,attributes:true,
      attributeFilter:['hidden','class','is_user','is_system','data-system','mesid','type']});
  }
  function stop() {
    if (frame) view.cancelAnimationFrame(frame);
    frame = null;resize?.disconnect();observer?.disconnect();style?.remove();style = null;
    reconcile();
  }
  return {
    render(value,images,scale,font,metadata) {
      decor = scale ? scale.working.avatarDecor : value;
      assets = images;
      design = scale?.width;
      textScale = scale?.textScale;
      family = font;
      groupedMetadata = metadata;
      if (!decor) { if (style) stop(); return; }
      start();reconcile();
    },
    refresh:schedule,
    layer(id,card) { return mounted.get(card)?.images.get(id); },
    geometry(layer,preferred,forEditor = true) {
      const first = preferred?.closest(CARDS);
      for (const card of [first,...document.querySelectorAll(CARDS)]) {
        if (!card || layer?.scope && layer.scope !== 'both' && layer.scope !== roleOf(card)) continue;
        const geometry = avatarRegion(card,view);
        if (!geometry) continue;
        const factor = forEditor && design ? geometry.width/design : 1;
        return {...geometry,width:geometry.width/factor,height:geometry.height/factor};
      }
      return null;
    },
    pick(event) {
      const card = event.target.closest(CARDS), entry = mounted.get(card);
      if (!entry || card.matches('.selected')) return null;
      const box = entry.root.getBoundingClientRect();
      if (!pointInAvatarRegion({x:event.clientX-box.left,y:event.clientY-box.top},{width:box.width,height:box.height,notch:entry.notch})) return null;
      for (const key of [...decor.order].reverse()) {
        if (key.startsWith('art:')) {
          const id = key.slice(4), image = entry.images.get(id), layer = entry.layers.find(item=>item.id === id);
          if (layer && artwork.paintedAt(image,layer,event)) return {id:'avatarArt',node:image};
        } else {
          const node = entry.words.get(key.slice(5)), rect = node?.getBoundingClientRect();
          if (!rect || event.clientX < rect.left || event.clientX >= rect.right || event.clientY < rect.top || event.clientY >= rect.bottom) continue;
          const range = document.createRange();
          range.selectNodeContents(node);
          if (Array.from(range.getClientRects()).some(line=>event.clientX >= line.left && event.clientX < line.right &&
              event.clientY >= line.top && event.clientY < line.bottom)) return {id:'avatarText',node};
        }
      }
      return null;
    },
  };
}
