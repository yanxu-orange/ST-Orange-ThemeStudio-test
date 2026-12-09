import {CHAT_AVATAR,avatarScopedValue} from './chat-avatar.mjs';
import {AVATAR_FRAME_PAIRS} from './avatar-framing.mjs';
import {avatarMaskShape} from './avatar-mask-paint.mjs';
import {AVATAR_FX_CSS,showAvatarFx} from './avatar-fx.mjs';
import {REFLECTION_DEFAULTS,reflectGeometry,samplePortrait} from './avatar-reflection.mjs';

const reflection = '[data-huijing-v2-avatar-reflection]';
const fxNode = '[data-huijing-v2-avatar-fx]';
const reflectionCss = `
  ${reflection}{position:relative;display:block;width:100%;margin:0;padding:0;flex:0 0 auto;pointer-events:none!important}
  ${reflection}[hidden]{display:none!important}
  ${reflection} > div{position:absolute;top:0;left:0;overflow:hidden;pointer-events:none!important;transform-origin:0 0;mask-image:linear-gradient(black,transparent)}
  ${reflection} > div > div{position:absolute;left:0;width:100%;overflow:hidden;pointer-events:none!important;transform:scaleY(-1)}
  ${reflection} img{position:absolute;inset:0;width:100%;height:100%;min-width:0;max-width:none;min-height:0;max-height:none;margin:0;padding:0;border:0;box-shadow:none;pointer-events:none!important}
  body:is(.documentstyle,.hideChatAvatars) ${reflection}{display:none!important}
`;

function own(document,tag,attribute) {
  const node = document.createElement(tag);
  if (attribute) node.setAttribute(attribute,'');
  node.setAttribute('aria-hidden','true');
  return node;
}

function makeReflection(document,avatar) {
  const root = own(document,'div','data-huijing-v2-avatar-reflection');
  const window = own(document,'div'), mirror = own(document,'div'), image = own(document,'img');
  root.hidden = true;
  image.alt = '';
  image.draggable = false;
  mirror.append(image);window.append(mirror);root.append(window);
  avatar.after(root);
  return {root,window,mirror,image};
}

const MASK_AND_IMAGE_FIELDS = ['objectFit','objectPosition','borderRadius','filter','transform','transformOrigin',
  'maskImage','maskSize','maskPosition','maskRepeat','maskMode','maskComposite'];

export function createAvatarEffectsPaint(document,{nativeExport=false}={}) {
  const view = document.defaultView;
  const entries = new Map(), masks = new Map(), samples = new Map();
  let roles = {}, width, resolveRaster, pending = 0, style, active = false;
  const resize = view.ResizeObserver && new view.ResizeObserver(schedule);
  const intersection = view.IntersectionObserver && new view.IntersectionObserver(records=>{
    for (const record of records) {
      const entry = entries.get(record.target);
      if (!entry) continue;
      entry.inView = record.isIntersecting;
      play(entry);
    }
  });
  const observers = view.MutationObserver && new view.MutationObserver(records=>{
    if (records.some(record=>{
      if (record.type === 'attributes') return record.target === document.body || record.target.matches(CHAT_AVATAR+', '+CHAT_AVATAR+' > img, #chat > .mes');
      return [...record.addedNodes,...record.removedNodes].some(node=>node.nodeType === 1 &&
        (node.matches('#chat,.mes,.mesAvatarWrapper,.avatar') || node.tagName === 'IMG' && record.target.matches(CHAT_AVATAR)));
    })) schedule();
  });

  function play(entry) {
    if (entry.fx) entry.fx.dataset.fxPlay = String(entry.inView && !document.hidden);
  }
  function onVisibility() { for (const entry of entries.values()) play(entry); }
  function onImage(event) { if (event.target.matches?.(CHAT_AVATAR+' > img')) schedule(); }
  function start() {
    if (active) return;
    active = true;
    const chat = document.querySelector('#chat');
    observers?.observe(document.body,{childList:true,attributes:true,attributeFilter:['class']});
    if (chat) observers?.observe(chat,{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden','src','srcset','is_user','type','is_system','data-system']});
    document.addEventListener('load',onImage,true);
    document.addEventListener('error',onImage,true);
    document.addEventListener('visibilitychange',onVisibility);
  }
  function stop() {
    if (!active) return;
    active = false;
    observers?.disconnect();resize?.disconnect();intersection?.disconnect();
    document.removeEventListener('load',onImage,true);
    document.removeEventListener('error',onImage,true);
    document.removeEventListener('visibilitychange',onVisibility);
    if (pending) view.cancelAnimationFrame(pending);
    pending = 0;
    for (const entry of entries.values()) { entry.fx?.remove();entry.reflection?.root.remove(); }
    entries.clear();masks.clear();samples.clear();style?.remove();style = null;
  }
  function schedule() {
    if (!pending && active) pending = view.requestAnimationFrame(()=>{ pending = 0;reconcile(); });
  }
  function imageForMask(mask,used) {
    if (!mask) return null;
    const url = mask.url;
    used.add(url);
    let entry = masks.get(url);
    if (!entry) {
      const image = new view.Image();
      entry = {image,state:'loading'};
      masks.set(url,entry);
      image.src = url;
      const current = entry;
      void image.decode().then(()=>{
        if (masks.get(url) !== current) return;
        current.state = 'ready';schedule();
      },()=>{
        if (masks.get(url) !== current) return;
        current.state = 'error';schedule();
      });
    }
    return entry.state === 'ready' ? {image:entry.image,ratio:mask.ratio} : entry.state === 'loading' ? false : null;
  }
  function drawReflection(avatar,image,entry,framing,config,used) {
    const effect = entry.reflection ??= makeReflection(document,avatar);
    const dimensions = {width:avatar.offsetWidth,height:avatar.offsetHeight};
    const imageStyle = view.getComputedStyle(image);
    const url = image.currentSrc || image.getAttribute('src');
    if (!dimensions.width || !dimensions.height || !url || !image.complete || !image.naturalWidth) { effect.root.hidden = true; return; }
    const sourceMask=nativeExport && /^url\(["']?(data:image\/(?:png|svg\+xml|webp)[^"')]+)["']?\)/iu.exec(imageStyle.maskImage)?.[1];
    const shape = sourceMask ? {url:sourceMask} : avatarMaskShape(framing,AVATAR_FRAME_PAIRS[framing.frame],resolveRaster);
    const mask = imageForMask(shape,used);
    if (mask === false) { effect.root.hidden = true; return; }
    const key = JSON.stringify([url,dimensions.width,dimensions.height,shape?.url,framing.zoom,framing.x,framing.y,
      framing.fade,framing.fadeStart,imageStyle.objectFit]);
    if (!samples.has(key)) {
      if (samples.size >= 48) samples.delete(samples.keys().next().value);
      samples.set(key,samplePortrait(document,image,{...dimensions,fit:imageStyle.objectFit},framing,mask));
    }
    const bounds = samples.get(key);
    if (!bounds) { effect.root.hidden = true; return; }
    effect.root.hidden = false;
    const avatarStyle = view.getComputedStyle(avatar);
    const matrix = new view.DOMMatrixReadOnly(avatarStyle.transform === 'none' ? undefined : avatarStyle.transform);
    const rect = avatar.getBoundingClientRect();
    const slot = effect.root.getBoundingClientRect();
    const card = avatar.closest('.mes'), cardStyle = view.getComputedStyle(card);
    const cardWidth = card.clientWidth-parseFloat(cardStyle.paddingLeft)-parseFloat(cardStyle.paddingRight);
    const {height,reserve,sourceTop,transform} = reflectGeometry(matrix,{left:rect.left,top:rect.top,...dimensions},slot,bounds,
      {...config,gap:config.gap*(width ? cardWidth/width : 1)});
    if (height < .1) { effect.root.hidden = true; return; }
    effect.root.style.height = reserve+'px';
    effect.root.style.clipPath = 'inset('+Math.min(0,avatar.closest('.mes').getBoundingClientRect().top-slot.top)+'px 0 0)';
    Object.assign(effect.window.style,{width:dimensions.width+'px',height:height+'px',opacity:String(config.strength/100),transform});
    Object.assign(effect.mirror.style,{height:dimensions.height+'px',top:sourceTop+'px'});
    for (const key of MASK_AND_IMAGE_FIELDS) effect.image.style[key] = imageStyle[key];
    if (effect.image.getAttribute('src') !== url) effect.image.setAttribute('src',url);
  }
  function reconcile() {
    const wanted = new Set(), used = new Set();
    if (!document.body.matches('.documentstyle,.hideChatAvatars')) for (const avatar of document.querySelectorAll(CHAT_AVATAR)) {
      const card = avatar.closest('.mes'), image = avatar.querySelector(':scope > img');
      const framing = roles[card.getAttribute('is_user')]?.framing;
      const hasReflection = framing?.reflection?.enabled && (framing.reflection.strength ?? REFLECTION_DEFAULTS.strength) > 0;
      const fx = framing?.fx;
      if (!image || !framing || !hasReflection && !fx?.kind) continue;
      wanted.add(avatar);
      let entry = entries.get(avatar);
      if (!entry) {
        entry = {inView:false};entries.set(avatar,entry);resize?.observe(avatar);intersection?.observe(avatar);
        if (!intersection) entry.inView = true;
      }
      if (fx?.kind) {
        if (!entry.fx) { entry.fx = own(document,'div','data-huijing-v2-avatar-fx');avatar.append(entry.fx); }
        const height = avatar.offsetHeight;
        if (entry.fxSpec !== fx || entry.fxHeight !== height) {
          showAvatarFx(entry.fx,document,{motion:true,color:'#ffffff',...fx},height);
          entry.fxSpec = fx;
          entry.fxHeight = height;
        }
        entry.fx.style.borderRadius = framing.frame ? '0' : view.getComputedStyle(image).borderRadius;
        play(entry);
      } else { entry.fx?.remove();entry.fx = entry.fxSpec = null; }
      if (hasReflection) drawReflection(avatar,image,entry,framing,{...REFLECTION_DEFAULTS,...framing.reflection},used);
      else { entry.reflection?.root.remove();entry.reflection = null; }
    }
    for (const [avatar,entry] of entries) if (!wanted.has(avatar)) {
      entry.fx?.remove();entry.reflection?.root.remove();entries.delete(avatar);
      resize?.unobserve(avatar);intersection?.unobserve(avatar);
    }
    for (const name of masks.keys()) if (!used.has(name)) masks.delete(name);
  }
  return {
    render(photo,scale,resolve) {
      width = scale?.width;
      resolveRaster = resolve;
      const settings = scale ? scale.working.avatarPhoto : photo;
      roles = {false:avatarScopedValue(settings,'ai'),true:avatarScopedValue(settings,'user')};
      const configured = Object.values(roles).map(role=>role?.framing);
      const hasFx = configured.some(framing=>!!framing?.fx?.kind);
      const hasReflection = configured.some(framing=>framing?.reflection?.enabled && (framing.reflection.strength ?? REFLECTION_DEFAULTS.strength) > 0);
      if (!hasFx && !hasReflection) { stop();return; }
      if (!style) {
        style = document.createElement('style');style.dataset.huijingV2AvatarEffects = '';
        document.head.append(style);
      }
      const css = (hasFx ? AVATAR_FX_CSS : '')+(hasReflection ? reflectionCss : '');
      if (style.textContent !== css) style.textContent = css;
      start();schedule();
    },
    refresh:schedule,
  };
}
