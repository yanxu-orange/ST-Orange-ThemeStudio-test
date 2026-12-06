import {CHAT_AVATAR} from './chat-avatar.mjs';
import {avatarRegion,scaledAvatarArtwork} from './avatar-decor-paint.mjs';
import {AVATAR_IN_ORDER,attachedForRole} from './avatar-attached.mjs';
import {createArtImages} from './art-images.mjs';

const PLANE = '[data-huijing-v2-avatar-plane]';
export const AVATAR_ATTACHED_NODE = CHAT_AVATAR+' ~ '+PLANE+' > img';
const WRAPPER = `${CHAT_AVATAR.replace(/ > \.avatar$/u,'')}:has(>${PLANE})`;
const PRESERVED = '#chat > .mes:has(> .mesAvatarWrapper > '+PLANE+') > .mes_block > .ch_name';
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
const svgNumber = number=>Number(number.toFixed(5));

export function photoAffine(view,avatar) {
  const rect = avatar.getBoundingClientRect(), width = avatar.offsetWidth, height = avatar.offsetHeight;
  if (!width || !height || !rect.width || !rect.height) return null;
  const transform = view.getComputedStyle(avatar).transform;
  const {a,b,c,d} = new view.DOMMatrixReadOnly(transform === 'none' ? undefined : transform);
  const x = rect.left-Math.min(0,a*width,c*height,a*width+c*height);
  const y = rect.top-Math.min(0,b*width,d*height,b*width+d*height);
  return {width,height,matrix:new view.DOMMatrix([a,b,c,d,x,y])};
}

export function visibleAvatarAttachment(node,view) {
  const region = avatarRegion(node.closest('.mes'),view);
  if (!region) return false;
  const layer = node.getBoundingClientRect();
  const left = Math.max(layer.left,region.x), top = Math.max(layer.top,region.y);
  return left < Math.min(layer.right,region.x+region.width) && top < Math.min(layer.bottom,region.y+region.height) &&
    (!region.notch || left < region.x+region.notch.x || top < region.y+region.notch.y);
}

function planeClip(region,inverse) {
  const {x,y,width,height,notch} = region;
  const points = notch ? [[0,0],[width,0],[width,notch.y],[notch.x,notch.y],[notch.x,height],[0,height]] :
    [[0,0],[width,0],[width,height],[0,height]];
  return 'polygon('+points.map(([left,top])=>{
    const point = inverse.transformPoint({x:left+x,y:top+y});
    return svgNumber(point.x)+'px '+svgNumber(point.y)+'px';
  }).join(',')+')';
}

export function createAvatarAttachedPaint(document) {
  const view = document.defaultView;
  const mounted = new Map(), artwork = createArtImages(document,{trackAnimation:true});
  let settings, assets, design, style, changes, resize, frame;
  function schedule() { if (settings && !frame) frame=view.requestAnimationFrame(()=>{frame=null;reconcile();}); }
  function detach(avatar,entry) {
    for (const part of Object.values(entry.parts)) part.root.remove();
    for (const node of entry.observed) resize?.unobserve(node);
    mounted.delete(avatar);
  }

  function reconcile() {
    const used = new Set(), wanted = new Set();
    if (settings && !document.body.matches('.hideChatAvatars,.documentstyle')) for (const avatar of document.querySelectorAll(CHAT_AVATAR)) {
      const card = avatar.closest('.mes'), wrapper = avatar.parentElement, role = scopeOf(avatar);
      const matching = settings.layers.filter(layer=>layer.visible !== false && layer.opacity > 0 && (layer.scope === 'both' || layer.scope === role));
      if (!avatarImage(avatar) || !matching.length) continue;
      const geometry = photoAffine(view,avatar), region = avatarRegion(card,view);
      if (!geometry || !region) continue;
      wanted.add(avatar);
      let entry = mounted.get(avatar);
      if (!entry) {
        const observed = [avatar,wrapper,card,card.querySelector(':scope > .mes_block > .ch_name')].filter(Boolean);
        entry = {parts:{},observed};
        mounted.set(avatar,entry);
        for (const node of observed) resize?.observe(node);
      }
      entry.inverse = geometry.matrix.inverse();
      const factor = design ? region.width/design : 1;
      const index = settings.order.indexOf(AVATAR_IN_ORDER);
      const reference = wrapper.getBoundingClientRect();
      const {a,b,c,d,e,f} = geometry.matrix;
      const transform = `matrix(${a},${b},${c},${d},${e-reference.left-wrapper.clientLeft},${f-reference.top-wrapper.clientTop})`;
      const clipPath = planeClip(region,entry.inverse);
      for (const [side,ids] of [['back',settings.order.slice(0,index)],['front',settings.order.slice(index+1)]]) {
        const layers = ids.map(id=>matching.find(item=>item.id === id)).filter(Boolean)
          .map(layer=>scaledAvatarArtwork(attachedForRole(settings,layer,role),factor));
        if (!layers.length) {
          entry.parts[side]?.root.remove();delete entry.parts[side];continue;
        }
        let part = entry.parts[side];
        if (!part) {
          const root = document.createElement('div');root.dataset.huijingV2AvatarPlane = side;
          root.setAttribute('aria-hidden','true');wrapper.append(root);
          part = {root,images:new Map()};entry.parts[side] = part;
        }
        part.layers = layers;
        Object.assign(part.root.style,{transform,clipPath,width:geometry.width+'px',height:geometry.height+'px'});
        artwork.paint(part.root,part.images,layers,assets,used);
      }
    }
    for (const [avatar,entry] of mounted) if (!wanted.has(avatar)) detach(avatar,entry);
    artwork.prune(used);
  }

  function setup() {
    if (style) return;
    style = document.createElement('style');style.dataset.huijingV2AvatarAttachedStyle = '';
    style.textContent = css;document.head.append(style);
    resize = view.ResizeObserver && new view.ResizeObserver(schedule);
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
      settings = (scale ? scale.working.avatarDecor : value)?.attached;
      assets = images;design = scale?.width;
      if (!settings) { if (style) stop();return; }
      setup();reconcile();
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
      const card = event.target.closest('#chat > .mes');
      if (!card || card.matches('.selected')) return null;
      const avatar=card.querySelector(':scope > .mesAvatarWrapper > .avatar'), entry=mounted.get(avatar);
      if (!entry) return null;
      const region = avatarRegion(card,view), geometry = photoAffine(view,avatar);
      if (!region || !geometry) return null;
      const {x,y,width,height,notch} = region;
      const dx = event.clientX-x, dy = event.clientY-y;
      if (dx < 0 || dx >= width || dy < 0 || dy >= height || notch && dx >= notch.x && dy >= notch.y) return null;
      const point = geometry.matrix.inverse().transformPoint({x:event.clientX,y:event.clientY});
      for (const side of photo ? ['front'] : ['front','back']) {
        const part = entry.parts[side];
        for (const layer of [...part?.layers ?? []].reverse()) {
          const image = part.images.get(layer.id);
          if (artwork.paintedAt(image,layer,{clientX:point.x,clientY:point.y},true)) return image;
        }
      }
      return null;
    },
  };
}
