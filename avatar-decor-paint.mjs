import {paintCaptionText} from './caption-special.mjs';
import {avatarSpillBody,avatarSpillCss,createAvatarSpillPaint} from './avatar-spill-paint.mjs';
import {CHAT_CARD} from './chat-layout.mjs';
import {createArtImages} from './art-images.mjs';
import {avatarPaintPlan} from './avatar-layer-order.mjs';
import {avatarTextCss} from './avatar-decor.mjs';
import {visibleFooterText} from './footer-text.mjs';
import {METADATA_LINE,metadataArrangement,metadataCaption} from './chat-metadata.mjs';

export const AVATAR_STACK_MARK='data-huijing-v2-avatar-stack';
export const AVATAR_STACK_LAYER='data-huijing-v2-avatar-stack-layer';
export const AVATAR_STACK_DEPTH='data-huijing-v2-avatar-stack-depth';
export const AVATAR_STACK_RANK='data-huijing-v2-avatar-stack-rank';
const MARK='['+AVATAR_STACK_MARK+']';
const PHOTO_RANK='--hj-photo-stack-rank';
const WINDOW = '[data-huijing-v2-avatar-window=decor]';
const SURFACE = '[data-huijing-v2-avatar-decor]';
export const AVATAR_DECOR_CARDS = CHAT_CARD+':is([is_user="true"],[is_user="false"])';
const CARDS = AVATAR_DECOR_CARDS;
export const AVATAR_TEXT_NODE = CARDS+' > '+WINDOW+' > '+SURFACE+' > [data-huijing-v2-avatar-text-id]';
export const AVATAR_ART_NODE = CARDS+' > '+WINDOW+' > '+SURFACE+' > img';
const decorated = CARDS+':has(>'+WINDOW+')';
const css = avatarSpillCss+`
${SURFACE}{position:absolute;overflow:visible;isolation:isolate;z-index:2;pointer-events:none!important}
${SURFACE} :is(img,[data-huijing-v2-avatar-text-id]){position:absolute;display:block;max-height:none;margin:0;padding:0;border:0;pointer-events:none!important}
${SURFACE} img{max-width:none;box-shadow:none;transform-origin:center}
${SURFACE} [data-huijing-v2-avatar-text-id]{max-width:100%;overflow-wrap:anywhere;white-space:pre-wrap;transform-origin:left center;text-align:left}
${decorated} > .mesAvatarWrapper,${decorated} > .mes_block > .ch_name :is(.name_text,.timestamp,.mes_buttons,.mes_edit_buttons){z-index:4}
@layer huijing-avatar-decor-controls{${decorated} > .mes_block > .ch_name :is(.name_text,.timestamp){position:relative}}
${decorated}.selected > ${WINDOW}{display:none!important}
${CARDS}${MARK}>.mesAvatarWrapper{z-index:auto!important;isolation:auto!important}
${CARDS}${MARK}>.mesAvatarWrapper>.avatar{position:relative;z-index:var(--hj-photo-stack-rank,4)!important}
${CARDS}${MARK}>.mesAvatarWrapper>:is(.mesIDDisplay,.mes_timer,.tokenCounterDisplay),
${CARDS}${MARK}>.mes_block>.ch_name :is(.name_text,.timestamp,.mes_buttons,.mes_edit_buttons){z-index:100!important}
@layer huijing-avatar-stack-stat{ ${CARDS}${MARK}>.mesAvatarWrapper>:is(.mesIDDisplay,.mes_timer,.tokenCounterDisplay){position:relative} }

`;

export function avatarRegion(card,view) {
  const heading = card.querySelector(':scope > .mes_block > .ch_name');
  if (!heading || !card.getClientRects().length) return null;
  const wrapper = card.querySelector(':scope > .mesAvatarWrapper');
  const style = view.getComputedStyle(card), rect = card.getBoundingClientRect();
  const number = key=>parseFloat(style[key]) || 0;
  const left = number('paddingLeft'), top = number('paddingTop');
  const width = card.clientWidth-left-number('paddingRight');
  const zoom=card.currentCSSZoom || 1;
  const x = rect.left+(card.clientLeft+left)*zoom, y = rect.top+(card.clientTop+top)*zoom;
  const headingBox = heading.getBoundingClientRect();
  const bottom = Math.max(headingBox.bottom,wrapper?.getBoundingClientRect().bottom ?? y);
  const height = (Math.min(bottom,rect.bottom)-y)/zoom;
  if (width <= 0 || height <= 0) return null;
  const boundX = Math.max(0,Math.min(width,((heading.parentElement?.getBoundingClientRect().left ?? x)-x)/zoom));
  const boundY = Math.max(0,Math.min(height,(headingBox.bottom-y)/zoom));
  const notch = boundX < width-.1 && boundY < height-.1 ? {x:boundX,y:boundY} : null;
  return {x,y,left,top,width,height,ratio:width/height,notch,zoom};
}

// Expand only the paint window. Keep the authored area (and hence every
// percentage, alignment, zoom and crop) anchored to the card content box.
export function avatarPaintBounds(card,region,view) {
  const chat=card.parentElement;
  if (!chat?.clientWidth) return {left:0,top:0,right:region.width};
  const zoom=chat.currentCSSZoom||1;
  const start=chat.getBoundingClientRect().left+chat.clientLeft*zoom;
  let top=card.getBoundingClientRect().top;
  // A system message is a real boundary too. Skip hidden DOM placeholders.
  for(let prev=card.previousElementSibling;prev;prev=prev.previousElementSibling){
    if(!prev.matches('.mes')||prev.hidden)continue;
    const box=prev.getBoundingClientRect();
    if(!box.width||!box.height||view.getComputedStyle(prev).visibility!=='visible')continue;
    top=box.bottom;
    break;
  }
  return {left:(start-region.x)/region.zoom,right:(start+chat.clientWidth*zoom-region.x)/region.zoom,
    top:Math.min(region.height,(top-region.y)/region.zoom)};
}

// A non-transformed clipping window contains overflow in both axes. A clip
// path on the artwork alone still lets a rotated frame enlarge chat.scrollWidth.
export function avatarWindow(document,kind){
  const window=document.createElement('div');
  window.dataset.huijingV2AvatarWindow=kind;
  window.setAttribute('aria-hidden','true');
  Object.assign(window.style,{position:'absolute',overflow:'hidden',pointerEvents:'none'});
  return window;
}

export function avatarWindowStyle({paint:{left,top,right},notch,height},hostLeft,hostTop){
  const width=Math.max(0,right-left),x=notch?.x-left,y=notch?.y-top;
  return {
    left:hostLeft+'px',top:hostTop+'px',width:width+'px',height:Math.max(0,height-top)+'px',
    clipPath:notch ? `polygon(0 0,100% 0,100% ${y}px,${x}px ${y}px,${x}px 100%,0 100%)` : '',
  };
}

export function pointInAvatarRegion({x,y},{width,height,notch},{left=0,top=0,right=width}={}) {
  return x>=left && x<right && y>=top && y<height && (!notch || x<notch.x || y<notch.y);
}

export function avatarPaintHit(card,region,event){
  const bounds=avatarPaintBounds(card,region,card.ownerDocument.defaultView);
  return pointInAvatarRegion({x:(event.clientX-region.x)/region.zoom,y:(event.clientY-region.y)/region.zoom},region,bounds);
}

export function avatarPaintCard(event){
  const direct=event.target.closest('#chat > .mes');
  if(direct)return direct;
  // Transparent overlays never intercept Tavern events. In the gutter or
  // inter-message gap the native target is the chat scroller itself.
  if(!event.target.matches('#chat'))return null;
  for(const card of event.target.children){
    if(!card.matches('.mes')||card.hidden)continue;
    const box=card.getBoundingClientRect();
    if(box.height && box.bottom>event.clientY && card.ownerDocument.defaultView.getComputedStyle(card).visibility==='visible')return card;
  }
  return null;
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
  if(node.hasAttribute("data-huijing-visible-spill"))return true;
  return visibleAvatarPaint(node);
}

export function visibleAvatarPaint(node){
  const card=node.closest('.mes');
  if(!card)return false;
  const view=card.ownerDocument.defaultView,region=avatarRegion(card,view);
  if(!region)return false;
  const bounds=avatarPaintBounds(card,region,view),box=node.getBoundingClientRect();
  const x=Math.max(bounds.left,(box.left-region.x)/region.zoom);
  const y=Math.max(bounds.top,(box.top-region.y)/region.zoom);
  return x<(box.right-region.x)/region.zoom && y<(box.bottom-region.y)/region.zoom &&
    pointInAvatarRegion({x,y},region,bounds);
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
  const spill=createAvatarSpillPaint(document,artwork);
  const mounted = new Map();
  let decor, assets, design, textScale, family, groupedMetadata, observer, resize, frame, style;

  function children(card) {
    return [card,card.querySelector(':scope > .mes_block > .ch_name'),card.querySelector(':scope > .mesAvatarWrapper')].filter(Boolean);
  }
  function dispose(card,entry) {
    spill.clear(entry);
    entry.window.remove();
    for(const plane of entry.planes?.values()??[])plane.window.remove();
    entry.planes?.clear();
    card.removeAttribute(AVATAR_STACK_MARK);card.style.removeProperty(PHOTO_RANK);
    for (const node of entry.observed) resize?.unobserve(node);
    mounted.delete(card);
  }
  function roleOf(card) { return card.getAttribute('is_user') === 'true' ? 'user' : 'ai'; }
  function schedule() {
    if (decor && !frame) frame = view.requestAnimationFrame(()=>{frame = null;reconcile();});
  }
  function reconcile(force=false) {
    const used = new Set(), wanted = new Set();
    const plans=new Map();
    // Measure the entire list before inserting any overlays. Reading the
    // next card after a write would force a new synchronous layout per card.
    const cards=decor?[...document.querySelectorAll(CARDS)]:[];
    const areas=cards.map(card=>{
      const area=avatarRegion(card,view);
      if(area)area.paint=avatarPaintBounds(card,area,view);
      return area;
    });
    for (const [i,card] of cards.entries()) {
      const role = roleOf(card);
      if(decor.stack&&!plans.has(role))plans.set(role,avatarPaintPlan(decor,role));
      const stack=plans.get(role);
      const group = card.querySelector(':scope'+METADATA_LINE) && metadataArrangement(groupedMetadata,role);
      const caption = metadataCaption(group,decor.text,role);
      const text = visibleFooterText(decor.text,role).filter(item=>item !== caption);
      const art = decor.art.filter(layer=>layer.visible !== false && layer.opacity > 0 && (layer.scope === 'both' || layer.scope === role));
      if (!text.length && !art.length && !stack) continue;
      const geometry = areas[i];
      if (!geometry) continue;
      wanted.add(card);
      let entry = mounted.get(card);
      const observed = [...children(card),...(art.some(layer=>layer.extendToBody)?[avatarSpillBody(card)].filter(Boolean):[])];
      if (!entry) {
        const root = document.createElement('div');
        root.dataset.huijingV2AvatarDecor = '';
        root.setAttribute('aria-hidden','true');
        entry = {root,window:avatarWindow(document,'decor'),words:new Map(),images:new Map(),planes:new Map(),observed:[]};
        mounted.set(card,entry);
      }
      if(entry.window.parentNode!==card)card.append(entry.window);
      if(entry.root.parentNode!==entry.window)entry.window.append(entry.root);
      for (const node of entry.observed) if (!observed.includes(node)) resize?.unobserve(node);
      for (const node of observed) if (!entry.observed.includes(node)) resize?.observe(node);
      entry.observed = observed;
      // Only observer refreshes may reuse paint. Explicit renders can edit the
      // scene in place. Spills depend on the body and are measured every time.
      const {left,top,width,height,notch}=geometry;
      const signature=[role,caption?.id,left,top,width,height,notch?.x,notch?.y,geometry.paint.left,geometry.paint.right,geometry.paint.top].join('|');
      if(!force && stack && !art.some(layer=>layer.extendToBody) &&
          entry.signature===signature && entry.assets && entry.planes.size===entry.words.size+entry.images.size &&
          [...entry.planes].every(([id,plane])=>plane.window.parentNode===card && plane.root.parentNode===plane.window &&
            plane.root.firstElementChild===(id.startsWith('art:')?entry.images:entry.words).get(id.slice(id.indexOf(':')+1)))){
        for(const asset of entry.assets)used.add(asset);
        continue;
      }
      entry.signature=signature;
      const cardAssets=entry.assets=new Set();
      const clip=avatarWindowStyle(geometry,left+geometry.paint.left,top+geometry.paint.top);
      Object.assign(entry.window.style,clip,{zIndex:'2'});
      Object.assign(entry.root.style,{left:-geometry.paint.left+'px',top:-geometry.paint.top+'px',
        width:width+'px',height:height+'px',fontFamily:family ?? ''});
      if (geometry.notch) {
        const {x,y} = geometry.notch;
        entry.root.dataset.avatarNotchX = String(x);
        entry.root.dataset.avatarNotchY = String(y);
      } else {
        delete entry.root.dataset.avatarNotchX;
        delete entry.root.dataset.avatarNotchY;
      }
      if(stack){
        card.setAttribute(AVATAR_STACK_MARK,'');
        card.style.setProperty(PHOTO_RANK,String(4+stack.ranks.get('avatar')));
      }else{
        for(const plane of entry.planes.values())plane.window.remove();
        entry.planes.clear();card.removeAttribute(AVATAR_STACK_MARK);card.style.removeProperty(PHOTO_RANK);
      }
      const factor = design ? geometry.width/design : 1;
      const activeText = new Set(text.map(item=>item.id));
      for (const [id,node] of entry.words) if (!activeText.has(id)) { node.remove();entry.words.delete(id); }
      for (const item of text) {
        let node = entry.words.get(item.id);
        if (!node) {
          node = document.createElement('div');node.dataset.huijingV2AvatarTextId = item.id;
          entry.words.set(item.id,node);
        }
        if(!stack&&node.parentElement!==entry.root)entry.root.append(node);
        paintCaptionText(node,item);
        node.style.cssText = avatarTextCss(item,factor,textScale === 'fixed');
      }
      entry.layers = art.map(layer=>scaledAvatarArtwork(layer,factor));
      entry.byId=new Map(entry.layers.map(layer=>[layer.id,layer]));
      artwork.paint(stack?null:entry.root,entry.images,entry.layers,assets,cardAssets);
      if(stack){
        const usedPlanes=new Set();
        for(const {id,kind,layer,index,depth} of stack.layers){
          const node=kind==='text'?entry.words.get(layer.id):kind==='art'?entry.images.get(layer.id):null;
          if(!node)continue;
          let part=entry.planes.get(id);
          if(!part){
            const root=document.createElement('div');root.dataset.huijingV2AvatarDecor='';
            root.setAttribute(AVATAR_STACK_LAYER,id);root.setAttribute('aria-hidden','true');
            part={root,window:avatarWindow(document,'decor')};
            entry.planes.set(id,part);
          }
          const plane=part.root,rank=String(4+index);
          if(part.window.parentElement!==card)card.append(part.window);
          if(plane.parentElement!==part.window)part.window.append(plane);
          Object.assign(part.window.style,clip,{zIndex:rank});
          plane.style.cssText=entry.root.style.cssText;plane.style.zIndex=rank;node.style.zIndex=rank;
          plane.toggleAttribute('data-avatar-notch-x',!!geometry.notch);plane.toggleAttribute('data-avatar-notch-y',!!geometry.notch);
          if(geometry.notch){plane.dataset.avatarNotchX=String(geometry.notch.x);plane.dataset.avatarNotchY=String(geometry.notch.y);}
          node.setAttribute(AVATAR_STACK_DEPTH,depth);node.setAttribute(AVATAR_STACK_RANK,rank);
          if(node.parentElement!==plane)plane.append(node);
          usedPlanes.add(id);
        }
        for(const [id,plane] of entry.planes)if(!usedPlanes.has(id)){plane.window.remove();entry.planes.delete(id);}
      }else for (const [index,key] of decor.order.entries()) {
        const node = key.startsWith('text:') ? entry.words.get(key.slice(5)) : entry.images.get(key.slice(4));
        if(node){node.style.zIndex=String(index+1);node.removeAttribute(AVATAR_STACK_DEPTH);node.removeAttribute(AVATAR_STACK_RANK);}
      }
      spill.update(card,entry,geometry,entry.layers,assets,cardAssets);
      for(const asset of cardAssets)used.add(asset);
      for(const node of entry.images.values())node.toggleAttribute("data-huijing-visible-spill",!!spill.bounds(entry,node));
    }
    for (const [card,entry] of mounted) if (!wanted.has(card)) dispose(card,entry);
    artwork.prune(used);
  }
  function start() {
    if (style) return;
    style = document.createElement('style');style.dataset.huijingV2AvatarDecorStyle = '';
    style.textContent = css;document.head.append(style);
    resize = view.ResizeObserver && new view.ResizeObserver(schedule);
    const chat=document.querySelector?.("#chat");
    if(chat)resize?.observe(chat);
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
      start();reconcile(true);
    },
    refresh:schedule,
    layer(id,card) { return mounted.get(card)?.images.get(id); },
    spillBounds(node){const entry=mounted.get(node?.closest(CARDS));return entry&&spill.bounds(entry,node);},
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
      const card=avatarPaintCard(event),entry=mounted.get(card);
      if (!entry || card.matches('.selected')) return null;
      const region=avatarRegion(card,view);
      if(!region)return null;
      if(!avatarPaintHit(card,region,event)){
        const id=spill.pick(entry,event);
        return id?{id:'avatarArt',node:entry.images.get(id)}:null;
      }
      const order=decor.stack?.order??decor.order;
      for (const key of [...order].reverse()) {
        if (key.startsWith('art:')) {
          const id = key.slice(4), image = entry.images.get(id), layer = entry.byId.get(id);
          if (layer && artwork.paintedAt(image,layer,event)) return {id:'avatarArt',node:image};
        } else if(key.startsWith('text:')) {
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
