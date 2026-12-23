import {CHAT_AVATAR} from './chat-avatar.mjs';
import {avatarPaintPlan} from './avatar-layer-order.mjs';
import {CHAT_CARD} from './chat-layout.mjs';
import {avatarRegion,avatarPaintBounds,avatarWindow,avatarWindowStyle,avatarPaintCard,avatarPaintHit,visibleAvatarPaint,
  scaledAvatarArtwork,AVATAR_STACK_LAYER,AVATAR_STACK_DEPTH,AVATAR_STACK_RANK} from './avatar-decor-paint.mjs';
import {AVATAR_IN_ORDER,attachedForRole} from './avatar-attached.mjs';
import {createArtImages} from './art-images.mjs';

const WINDOW='[data-huijing-v2-avatar-window=attached]';
const PLANE = '[data-huijing-v2-avatar-plane]';
export const AVATAR_ATTACHED_NODE = CHAT_AVATAR+' ~ '+WINDOW+' > '+PLANE+' > img,'+CHAT_CARD+' > '+WINDOW+' > '+PLANE+'['+AVATAR_STACK_LAYER+'] > img';
const WRAPPER = `${CHAT_AVATAR.replace(/ > \.avatar$/u,'')}:has(>${WINDOW})`;
const PRESERVED = '#chat > .mes:has(> .mesAvatarWrapper > '+WINDOW+') > .mes_block > .ch_name';
const css = `
${WRAPPER}{position:relative;isolation:isolate}
${WRAPPER} > .avatar {position:relative;z-index:2}
${WRAPPER} > :is(.mesIDDisplay,.mes_timer,.tokenCounterDisplay){position:relative;z-index:4}
${PRESERVED} :is(.name_text,.timestamp,.mes_buttons,.mes_edit_buttons){z-index:4}
@layer huijing-attached-avatar-controls{${PRESERVED} :is(.name_text,.timestamp){position:relative}}
${PLANE}{position:absolute;left:0;top:0;transform-origin:0 0;pointer-events:none!important}
${PLANE}[data-huijing-v2-avatar-plane=front]{z-index:3}
${PLANE}[data-huijing-v2-avatar-plane=back]{z-index:1}
${PLANE} > img{position:absolute;display:block;max-width:none;max-height:none;margin:0;padding:0;border:0;border-radius:0;box-shadow:none;pointer-events:none!important;transform-origin:center}
.mes.selected ${PLANE},body:is(.hideChatAvatars,.documentstyle) ${PLANE}{display:none!important}
`;

const avatarImage = node=>node.querySelector(':scope > img');
const scopeOf = node=>node.closest('.mes').getAttribute('is_user') === 'true' ? 'user' : 'ai';


export function photoAffine(view,avatar) {
  const rect = avatar.getBoundingClientRect(), width = avatar.offsetWidth, height = avatar.offsetHeight;
  if (!width || !height || !rect.width || !rect.height) return null;
  const transform = view.getComputedStyle(avatar).transform;
  const matrix = new view.DOMMatrixReadOnly(transform === 'none' ? undefined : transform);
  const zoom=avatar.currentCSSZoom || 1;
  const [a,b,c,d]=[matrix.a,matrix.b,matrix.c,matrix.d].map(n=>n*zoom);
  const x = rect.left-Math.min(0,a*width,c*height,a*width+c*height);
  const y = rect.top-Math.min(0,b*width,d*height,b*width+d*height);
  return {width,height,zoom,matrix:new view.DOMMatrix([a,b,c,d,x,y])};
}

export const visibleAvatarAttachment=visibleAvatarPaint;

export function createAvatarAttachedPaint(document) {
  const view = document.defaultView;
  const mounted = new Map(), artwork = createArtImages(document,{trackAnimation:true});
  let settings, stackScene, assets, design, style, changes, resize, frame;
  function schedule() { if (settings && !frame) frame=view.requestAnimationFrame(()=>{frame=null;reconcile();}); }
  function detach(avatar,entry) {
    for (const part of Object.values(entry.parts)) part.window.remove();
    for (const node of entry.observed) resize?.unobserve(node);
    mounted.delete(avatar);
  }

  function reconcile(force=false) {
    const used = new Set(), wanted = new Set();
    const plans=new Map(), measurements=[];
    if (settings && !document.body.matches('.hideChatAvatars,.documentstyle')) for (const avatar of document.querySelectorAll(CHAT_AVATAR)) {
      const card = avatar.closest('.mes'), wrapper = avatar.parentElement, role = scopeOf(avatar);
      if(!plans.has(role)){
        const ordered=stackScene&&avatarPaintPlan(stackScene,role).layers.filter(item=>item.kind==='attached');
        const layers=ordered?ordered.map(item=>item.layer):settings.layers.filter(layer=>
          layer.visible!==false&&layer.opacity>0&&(layer.scope==='both'||layer.scope===role));
        plans.set(role,{ordered,matching:new Map(layers.map(layer=>[layer.id,layer]))});
      }
      const {matching,ordered}=plans.get(role);
      if (!avatarImage(avatar) || !matching.size) continue;
      const geometry = photoAffine(view,avatar), region = avatarRegion(card,view);
      if (!geometry || !region) continue;
      region.paint=avatarPaintBounds(card,region,view);
      const host=stackScene?card:wrapper;
      // The grid makes the wrapper static. The card then anchors both the
      // absolute portrait and the attachment window, even when nested.
      const anchor=avatar.offsetParent===card ? card : host;
      const reference=anchor.getBoundingClientRect();
      measurements.push({avatar,card,wrapper,role,matching,ordered,geometry,region,host,
        left:reference.left,top:reference.top,dx:anchor.clientLeft,dy:anchor.clientTop,zoom:anchor.currentCSSZoom||1});
    }
    // Read all layout values before changing a single card's children.
    for(const {avatar,card,wrapper,role,matching,ordered,geometry,region,host,left,top,dx,dy,zoom} of measurements){
      wanted.add(avatar);
      let entry = mounted.get(avatar);
      if (!entry) {
        const observed = [avatar,wrapper,card,card.querySelector(':scope > .mes_block > .ch_name')].filter(Boolean);
        entry = {parts:{},observed};
        mounted.set(avatar,entry);
        for (const node of observed) resize?.observe(node);
      }
      const factor = design ? region.width/design : 1;
      const index = settings.order.indexOf(AVATAR_IN_ORDER);
      const {a,b,c,d,e,f} = geometry.matrix;
      const clipLeft=region.x+region.paint.left*region.zoom,clipTop=region.y+region.paint.top*region.zoom;
      const transform = `matrix(${a/zoom},${b/zoom},${c/zoom},${d/zoom},${(e-clipLeft)/zoom},${(f-clipTop)/zoom})`;
      const clip=avatarWindowStyle(region,(clipLeft-left)/zoom-dx,(clipTop-top)/zoom-dy);
      const signature=[role,transform,...Object.values(clip),geometry.width,geometry.height,factor].join('|');
      if(!force && ordered && entry.signature===signature && entry.assets &&
          ordered.every(({id,layer})=>{
            const part=entry.parts[id];
            return part?.window.parentNode===host && part.root.parentNode===part.window && part.root.firstElementChild===part.images.get(layer.id);
          })){
        for(const asset of entry.assets)used.add(asset);
        continue;
      }
      entry.signature=signature;
      const cardAssets=entry.assets=new Set();
      const groups=ordered?ordered
        .map(({id,index,depth,layer})=>({id,depth,rank:4+index,ids:[layer.id]})):
        [{id:'back',depth:'back',ids:settings.order.slice(0,index)},{id:'front',depth:'front',ids:settings.order.slice(index+1)}];
      const active=new Set(groups.map(group=>group.id));
      for(const [id,part] of Object.entries(entry.parts))if(!active.has(id)){part.window.remove();delete entry.parts[id];}
      for (const {id,depth,rank,ids} of groups) {
        const layers = ids.map(id=>matching.get(id)).filter(Boolean)
          .map(layer=>scaledAvatarArtwork(attachedForRole(settings,layer,role),factor));
        if (!layers.length) {
          entry.parts[id]?.window.remove();delete entry.parts[id];continue;
        }
        let part = entry.parts[id];
        if (!part) {
          const root = document.createElement('div');root.dataset.huijingV2AvatarPlane = depth;
          root.setAttribute('aria-hidden','true');
          part = {root,window:avatarWindow(document,'attached'),images:new Map()};entry.parts[id] = part;
        }
        if(part.window.parentNode!==host)host.append(part.window);
        if(part.root.parentNode!==part.window)part.window.append(part.root);
        Object.assign(part.window.style,clip,{zIndex:String(rank??(depth==='front'?3:1))});
        if(stackScene)part.root.setAttribute(AVATAR_STACK_LAYER,id);
        part.root.style.zIndex=rank===undefined?'':String(rank);
        part.depth=depth;part.rank=rank;part.layers = layers;
        Object.assign(part.root.style,{transform,width:geometry.width+'px',height:geometry.height+'px'});
        artwork.paint(part.root,part.images,layers,assets,cardAssets);
        if(stackScene)for(const node of part.images.values()){
          node.setAttribute(AVATAR_STACK_DEPTH,depth);node.setAttribute(AVATAR_STACK_RANK,String(rank));
        }
      }
      for(const asset of cardAssets)used.add(asset);
    }
    for (const [avatar,entry] of mounted) if (!wanted.has(avatar)) detach(avatar,entry);
    artwork.prune(used);
  }

  function setup() {
    if (style) return;
    style = document.createElement('style');style.dataset.huijingV2AvatarAttachedStyle = '';
    style.textContent = css;document.head.append(style);
    resize = view.ResizeObserver && new view.ResizeObserver(schedule);
    const chat=document.querySelector('#chat');
    if(chat)resize?.observe(chat);
    changes = view.MutationObserver && new view.MutationObserver(records=>{
      if (records.some(record=>{
        if (record.type === 'attributes') return record.target === document.body || record.target.matches('#chat > .mes,.avatar,.ch_name,.mesAvatarWrapper');
        return [...record.addedNodes,...record.removedNodes].some(node=>node.nodeType === 1 &&
          (node.matches('#chat,.mes,.mesAvatarWrapper,.avatar,.ch_name') || node.tagName === 'IMG' && record.target.matches(CHAT_AVATAR)));
      })) schedule();
    });
    const target = document.querySelector('#sheld') ?? document.body;
    changes?.observe(target,{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden','mesid','is_user','type','data-system','is_system']});
    if (target !== document.body) changes?.observe(document.body,{attributes:true,attributeFilter:['class']});
  }
  function stop() {
    if (frame) view.cancelAnimationFrame(frame);
    frame = null;resize?.disconnect();changes?.disconnect();style?.remove();style = null;reconcile();
  }
  return {
    render(value,scale,images) {
      const scene=scale?scale.working.avatarDecor:value;
      stackScene=scene?.stack?scene:null;settings=scene?.attached;
      assets = images;design = scale?.width;
      if (!settings) { if (style) stop();return; }
      setup();reconcile(true);
    },
    refresh:schedule,
    geometry(layer,preferred,role,forEditor=true) {
      const first = preferred?.closest('.mes')?.querySelector(':scope > .mesAvatarWrapper > .avatar');
      for (const avatar of [first,...document.querySelectorAll(CHAT_AVATAR)]) {
        if (!avatar?.matches(CHAT_AVATAR) || !avatarImage(avatar) || !avatar.offsetWidth || !avatar.offsetHeight ||
          role && scopeOf(avatar) !== role || layer?.scope && layer.scope !== 'both' && layer.scope !== scopeOf(avatar)) continue;
        const region = avatarRegion(avatar.closest('.mes'),view);
        if (!region) continue;
        const factor = forEditor && design ? region.width/design : 1;
        return {width:avatar.offsetWidth/factor,height:avatar.offsetHeight/factor,ratio:avatar.offsetWidth/avatar.offsetHeight,limit:20000,min:.01};
      }
      return null;
    },
    pick(event,photo) {
      const card=avatarPaintCard(event);
      if (!card || card.matches('.selected')) return null;
      const avatar=card.querySelector(':scope > .mesAvatarWrapper > .avatar'), entry=mounted.get(avatar);
      if (!entry) return null;
      const region = avatarRegion(card,view), geometry = photoAffine(view,avatar);
      if (!region || !geometry) return null;
      if(!avatarPaintHit(card,region,event))return null;
      const point = geometry.matrix.inverse().transformPoint({x:event.clientX,y:event.clientY});
      const ordered=stackScene?Object.values(entry.parts).sort((a,b)=>b.rank-a.rank).filter(part=>!photo||part.depth==='front'):
        (photo?['front']:['front','back']).map(side=>entry.parts[side]);
      for (const part of ordered) {
        for (const layer of [...part?.layers ?? []].reverse()) {
          const image = part.images.get(layer.id);
          if (artwork.paintedAt(image,layer,{clientX:point.x,clientY:point.y},true)) return image;
        }
      }
      return null;
    },
  };
}
