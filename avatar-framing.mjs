import {AVATAR_FADE_DIRECTIONS,normalizeAvatarMask,normalizeAvatarTransition} from './avatar-mask.mjs';
import {avatarMaskShape} from './avatar-mask-paint.mjs';
import {normalizeAvatarReflection} from './avatar-reflection.mjs';
import {validateAvatarFx} from './avatar-fx.mjs';

const names = {
  'frame-circle':'细圆框','frame-oval':'椭圆框','frame-rounded':'圆角方框',
  'frame-double':'双层框','frame-arch':'拱窗框','frame-organic':'柔曲框',
};
export const AVATAR_FRAME_PAIRS = Object.freeze(Object.fromEntries(Object.entries(names).map(([id,name])=>[
  id,{name,ratio:id === 'frame-circle' ? 1 : 439/512,
    frame:new URL('./materials/avatar-frames/'+id+'.png',import.meta.url).href,
    mask:new URL('./materials/avatar-frames/'+id+'-mask.png',import.meta.url).href},
])));
export const AVATAR_FRAME_COLOR = '#fffdf4';
export const FRAMING_RANGES = Object.freeze({zoom:[100,300],x:[0,100],y:[0,100],brightness:[0,200],saturation:[0,200],feather:[0,20],fadeStart:[0,100]});

export function normalizeAvatarFraming(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw Error('头像取景设置无效。');
  const values = {};
  for (const [key,value] of Object.entries(raw)) {
    if (Object.hasOwn(FRAMING_RANGES,key)) {
      const [min,max] = FRAMING_RANGES[key];
      if (!Number.isFinite(value) || value < min || value > max) throw Error('头像效果须在 '+min+'–'+max+' 之间。');
      values[key] = value;
    } else if (key === 'frame' && Object.hasOwn(AVATAR_FRAME_PAIRS,value)) values.frame = value;
    else if (key === 'frameColor' && typeof value === 'string' && /^#[a-f0-9]{6}$/iu.test(value)) values.frameColor = value.toLowerCase();
    else if (key === 'mask') values.mask = normalizeAvatarMask(value);
    else if (key === 'fade' && Object.hasOwn(AVATAR_FADE_DIRECTIONS,value)) values.fade = value;
    else if (key === 'transition') values.transition = normalizeAvatarTransition(value);
    else if (key === 'reflection') values.reflection = normalizeAvatarReflection(value);
    else if (key === 'fx') values.fx = validateAvatarFx(value);
    else throw Error('头像取景或配套框设置无效。');
  }
  return values;
}

const rule = (selector,properties)=>properties.length ? selector+'{'+properties.map(property=>property+'!important').join(';')+'}' : '';
const url = value=>'url('+JSON.stringify(value)+')';
const precise = value=>Number(value.toFixed(8));

export function inverseAvatarMask(ratio,zoom,x,y) {
  const fittedWidth = ratio ? 'min(100cqw, '+precise(ratio*100)+'cqh)' : '100cqw';
  const fittedHeight = ratio ? 'min(100cqh, '+precise(100/ratio)+'cqw)' : '100cqh';
  const axis = (dimension,fitted,focal)=>'calc(('+dimension+' - '+fitted+') / '+precise(2*zoom)+
    ' + '+precise((1-1/zoom)*focal)+dimension.slice(3)+')';
  return {
    size:'calc('+fittedWidth+' / '+zoom+') calc('+fittedHeight+' / '+zoom+')',
    position:axis('100cqw',fittedWidth,x)+' '+axis('100cqh',fittedHeight,y),
  };
}

function paintMask(layers,zoom,x,y) {
  if (!layers.length) return [];
  const geometry = layers.map(({ratio})=>zoom !== 100 ? inverseAvatarMask(ratio,zoom/100,x,y) :
    {size:ratio ? 'contain' : '100% 100%',position:'center'});
  return ['mask-image:'+layers.map(({image})=>image).join(','),'mask-repeat:no-repeat','mask-mode:alpha',
    'mask-size:'+geometry.map(({size})=>size).join(','),'mask-position:'+geometry.map(({position})=>position).join(','),
    ...(layers.length > 1 ? ['mask-composite:intersect'] : [])];
}

export function avatarFramingCss(avatar,photo,fill,length=value=>value+'px',resolveRaster,resolveBuiltin) {
  const framing = photo?.framing;
  if (!framing) return '';
  const {x=50,y=50,zoom=100,brightness=100,saturation=100} = framing;
  const builtin = AVATAR_FRAME_PAIRS[framing.frame];
  const pair = builtin && resolveBuiltin ? {...builtin,frame:resolveBuiltin(builtin.frame),mask:resolveBuiltin(builtin.mask)} : builtin;
  const crop = zoom !== 100;
  const outer = [], picture = [], overlay = [], tint = [], masks = [];
  const shape = avatarMaskShape(framing,pair,resolveRaster);
  if (shape) masks.push({image:url(shape.url),ratio:shape.ratio});
  const direction = {down:'bottom',left:'left',right:'right'}[framing.fade];
  const fadeStart = framing.fadeStart ?? 40;
  if (direction && fadeStart < 100) masks.push({image:`linear-gradient(to ${direction},#000 ${fadeStart}%,transparent)`});
  if (crop || framing.x !== undefined || framing.y !== undefined)
    picture.push('object-fit:cover','object-position:'+x+'% '+y+'%');
  if (brightness !== 100 || saturation !== 100)
    picture.push('filter:brightness('+brightness+'%) saturate('+saturation+'%)');
  if (crop) {
    outer.push('overflow:hidden');
    picture.push('transform:scale('+zoom/100+')','transform-origin:'+x+'% '+y+'%','transition:none');
  }
  if (pair) {
    outer.push('position:relative','border-radius:0');
    picture.push('border:0','border-radius:0','box-shadow:none');
    overlay.push('background-color:'+(framing.frameColor ?? AVATAR_FRAME_COLOR),'mask-image:'+url(pair.frame),
      'mask-repeat:no-repeat','mask-size:contain','mask-position:center','mask-mode:alpha');
  } else if (crop) {
    picture.push('border:0','border-radius:0','box-shadow:none');
    if (fill) outer.push('border-radius:0');
    else {
      outer.push('position:relative');
      if (photo.radius !== undefined) outer.push('border-radius:'+length(photo.radius));
      if (photo.shadow !== false) outer.push('box-shadow:0 0 5px var(--black50a,rgba(0,0,0,.5))');
      if (photo.border !== false) {
        const width = photo.border === true ? photo.borderWidth ?? 1 : 1;
        const color = photo.border === true ? photo.borderColor ?? 'var(--SmartThemeBorderColor)' : 'var(--SmartThemeBorderColor)';
        overlay.push('box-sizing:border-box','border:'+length(width)+' solid '+color,'border-radius:inherit');
      }
    }
  }
  if (crop && masks.length) outer.push('container-type:size');
  picture.push(...paintMask(masks,zoom,x,y));
  const {enabled,color='#171717',strength=65,start=40} = framing.transition ?? {};
  if (fill && enabled && strength > 0 && start < 100) {
    outer.push('position:relative','isolation:isolate');
    tint.push('content:""','position:absolute','inset:0','pointer-events:none','z-index:1',
      `background:linear-gradient(to bottom,transparent ${start}%,color-mix(in srgb,${color} ${strength}%,transparent))`,
      ...paintMask(masks,100,50,50));
  }
  const fx = framing.fx?.kind ? paintMask(masks,100,50,50) : [];
  if (framing.fx?.kind) outer.push('position:relative','isolation:isolate');
  if (overlay.length) overlay.push('content:""','position:absolute','inset:0','pointer-events:none','z-index:'+(tint.length || framing.fx?.kind ? 2 : 1));
  return [rule(avatar,outer),rule(avatar+' > img',picture),rule(avatar+'::before',tint),rule(avatar+'::after',overlay),
    rule(avatar+' > [data-huijing-v2-avatar-fx]',fx)].filter(Boolean).join('\n');
}
