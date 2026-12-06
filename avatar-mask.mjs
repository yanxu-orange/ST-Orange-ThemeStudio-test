import {blobToDataUrl,dataUrlToBlob,decodeImageBlob,inspectImageBlob,MAX_UPLOAD_BYTES,MAX_UPLOAD_PIXELS,verifyDecodedImage} from './image-processing.mjs';
import {normalizeWorkImages} from './send-icon-assets.mjs';

export const AVATAR_MASK_KINDS = {none:'无',frame:'配套遮罩',circle:'圆形',ellipse:'椭圆',diamond:'菱形',custom:'自定义'};
export const AVATAR_FADE_DIRECTIONS = {none:'无',down:'向下',left:'向左',right:'向右'};
export const AVATAR_MASK_LIMIT = 2048;
const hex = /^#[a-f0-9]{6}$/iu;
const idPattern = /^[\w-]{1,80}$/u;
const record = value=>value && typeof value === 'object' && !Array.isArray(value);
const numberIn = (value,min,max)=>Number.isFinite(value) && value >= min && value <= max;

export function normalizeAvatarMask(value) {
  if (!record(value) || Object.keys(value).some(key=>!['kind','asset'].includes(key)) || !Object.hasOwn(AVATAR_MASK_KINDS,value.kind) ||
      value.asset !== undefined && (typeof value.asset !== 'string' || !idPattern.test(value.asset) || Object.hasOwn(Object.prototype,value.asset)))
    throw Error('头像遮罩无效。');
  return {...value};
}

export function normalizeAvatarTransition(value) {
  if (!record(value) || Object.entries(value).some(([key,item])=>
    key === 'enabled' ? typeof item !== 'boolean' : key === 'color' ? typeof item !== 'string' || !hex.test(item) :
    ['strength','start'].includes(key) ? !numberIn(item,0,100) : true)) throw Error('头像颜色过渡无效。');
  return {...value};
}

export function avatarMaskReferences(photo,scale) {
  const refs = new Set();
  for (const settings of [photo,scale?.working?.avatarPhoto]) for (const role of ['common','ai','user']) {
    const id = settings?.[role]?.framing?.mask?.asset;
    if (id) refs.add(id);
  }
  return refs;
}

export function normalizeAvatarMaskAssets(value,refs) {
  if (!record(value) || Object.keys(value).some(key=>key !== 'images')) throw Error('头像遮罩素材无效。');
  const images = normalizeWorkImages(value.images,refs);
  if (Object.values(images).some(({image})=>!image.startsWith('data:image/png;base64,'))) throw Error('头像遮罩须为静态 PNG。');
  return {images};
}

export function maskPixels(data) {
  let alpha = false;
  for (let i = 3; i < data.length; i += 4) if (data[i] < 255) { alpha = true; break; }
  let visible = false;
  for (let i = 0; i < data.length; i += 4) {
    const opacity = alpha ? data[i+3] : Math.round(.2126*data[i]+.7152*data[i+1]+.0722*data[i+2]);
    data[i] = data[i+1] = data[i+2] = 255;
    data[i+3] = opacity;
    visible ||= opacity > 0;
  }
  return visible;
}

export async function prepareAvatarMask(blob,valid=()=>true) {
  if (!blob?.size || blob.size > MAX_UPLOAD_BYTES) throw Error('请使用不超过 16 MiB 的遮罩图片。');
  const info = await inspectImageBlob(blob);
  if (!valid()) return null;
  if (info.animated || !['image/png','image/jpeg','image/webp'].includes(info.mime)) throw Error('遮罩请使用静态 PNG、JPG 或 WebP。');
  if (info.width*info.height > MAX_UPLOAD_PIXELS) throw Error('遮罩超过 1600 万像素。');
  const decoded = await decodeImageBlob(blob);
  const canvas = document.createElement('canvas');
  try {
    if (!valid()) return null;
    verifyDecodedImage(decoded);
    const width = decoded.width || decoded.naturalWidth;
    const height = decoded.height || decoded.naturalHeight;
    const factor = Math.min(1,AVATAR_MASK_LIMIT/Math.max(width,height));
    canvas.width = Math.max(1,Math.round(width*factor));
    canvas.height = Math.max(1,Math.round(height*factor));
    const ctx = canvas.getContext('2d',{willReadFrequently:true});
    if (!ctx) throw Error('当前浏览器无法读取遮罩。');
    ctx.drawImage(decoded,0,0,canvas.width,canvas.height);
    const pixels = ctx.getImageData(0,0,canvas.width,canvas.height);
    if (!maskPixels(pixels.data)) throw Error('遮罩没有可显示区域，请选择含不透明轮廓或白色区域的图片。');
    ctx.putImageData(pixels,0,0);
    const result = await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
    if (!result) throw Error('遮罩转换失败。');
    return valid() ? await blobToDataUrl(result) : null;
  } finally {
    decoded.close?.();
    canvas.width = canvas.height = 1;
  }
}

export async function verifyAvatarMaskAssets(assets) {
  for (const {image} of Object.values(assets?.images ?? {})) {
    const blob = dataUrlToBlob(image);
    const info = await inspectImageBlob(blob);
    if (info.mime !== 'image/png' || info.animated || Math.max(info.width,info.height) > AVATAR_MASK_LIMIT)
      throw Error('工程含无效的头像遮罩。');
    const decoded = await decodeImageBlob(blob);
    const canvas = document.createElement('canvas');
    try {
      verifyDecodedImage(decoded);
      canvas.width = decoded.width || decoded.naturalWidth;
      canvas.height = decoded.height || decoded.naturalHeight;
      if (Math.max(canvas.width,canvas.height) > AVATAR_MASK_LIMIT) throw Error('工程的头像遮罩尺寸超出范围。');
      const context = canvas.getContext('2d',{willReadFrequently:true});
      if (!context) throw Error('当前浏览器无法校验头像遮罩。');
      context.drawImage(decoded,0,0);
      const {data} = context.getImageData(0,0,canvas.width,canvas.height);
      if (!data.some((alpha,index)=>index%4 === 3 && alpha > 0)) throw Error('工程的头像遮罩没有可显示区域。');
    } finally {
      decoded.close?.();
      canvas.width = canvas.height = 1;
    }
  }
}
