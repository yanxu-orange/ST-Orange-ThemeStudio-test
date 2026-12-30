import {sameWorkImage,workImageEntry,normalizeWorkImages} from './send-icon-assets.mjs';
import {uniqueId} from './unique-id.mjs';
import {createWorkImageSource} from './work-image-source.mjs';

export const BODY_ART_SLOTS = {corner:'右下角',topLeft:'左上角',topRight:'右上角',top:'顶部中间'};
const record = value=>!!value && typeof value === 'object' && !Array.isArray(value);

export function normalizeBodyPanelArt(value) {
  if (!record(value) || Object.keys(value).some(key=>!['slots','images','veil'].includes(key)) || !record(value.slots) ||
      value.veil !== undefined && (!Number.isFinite(value.veil) || value.veil<0 || value.veil>100)) throw Error('正文图案装饰设置无效。');
  const slots = {};
  for (const [slot,id] of Object.entries(value.slots)) {
    if (!Object.hasOwn(BODY_ART_SLOTS,slot) || typeof id !== 'string' || !/^[\w-]{1,80}$/u.test(id) ||
        Object.hasOwn(Object.prototype,id)) throw Error('正文图案装饰图片位置或编号无效。');
    slots[slot] = id;
  }
  return {slots,images:normalizeWorkImages(value.images,new Set(Object.values(slots)),{external:true}),
    ...value.veil !== undefined && {veil:value.veil}};
}

export function replaceBodyPanelArt(value,slot,asset,makeId=uniqueId) {
  if (!Object.hasOwn(BODY_ART_SLOTS,slot)) throw Error('正文图案装饰位置无效。');
  const slots = {...value?.slots}, images = {...value?.images};
  if (asset) {
    const id = Object.keys(images).find(key=>sameWorkImage(images[key],asset)) ?? makeId();
    images[id] ??= workImageEntry(asset);
    slots[slot] = id;
  } else delete slots[slot];
  const used = new Set(Object.values(slots));
  for (const id of Object.keys(images)) if (!used.has(id)) delete images[id];
  if (!used.size && value?.veil === undefined) return undefined;
  return normalizeBodyPanelArt({...value,slots,images});
}

export function createBodyArtSource(view,onChange) {
  const slots = Object.keys(BODY_ART_SLOTS).map(slot=>[slot,createWorkImageSource(view,onChange)]);
  return panel=>Object.fromEntries(slots.map(([id,source])=>[id,source.read(panel?.enabled ?
    panel.artwork?.images[panel.artwork.slots[id]]?.image : undefined)]).filter(([,url])=>url));
}

export const BODY_ART_FADE_SUPPORT = 'background-image:-webkit-cross-fade(url(""),linear-gradient(transparent,transparent),50%)';

export function bodyPanelArtCss(urls,veil,color,ref=(_,item)=>item,paperLayers=[],opacity=100,fades) {
  const corners = !!(urls.topLeft || urls.topRight);
  const {corner,top,topLeft,topRight} = opacity<100 && veil===100 ? {} : urls;
  const url = (slot,source)=>{
    const image=ref(slot,'url('+JSON.stringify(source)+')');
    // A full-width veil would tint the wallpaper through a translucent panel.
    if (opacity===100 || !veil) return image;
    const faded='-webkit-cross-fade('+image+',linear-gradient(transparent,transparent),'+veil+'%)';
    if (!fades) return globalThis.CSS?.supports?.('('+BODY_ART_FADE_SUPPORT+')')===false ? image : faded;
    // Keep the paper stack valid on browsers that cannot fade individual images.
    const key='--hj-body-art-faded-'+slot;
    fades[key]=faded;
    return 'var('+key+','+image+')';
  };
  const drawing = [
    corner && [url('corner',corner),corners ? 'right bottom' : 'right 5px bottom 4px',corners ? 'clamp(68px,20.4%,142px) auto' : 'clamp(32px,10%,56px) auto'],
    topLeft && [url('topLeft',topLeft),'left top','clamp(18px,4.3%,30px) auto'],
    topRight && [url('topRight',topRight),'right top','clamp(62px,21%,146px) auto'],
    top && [url('top',top),'center top 3px','calc(100% - 10px) 24px'],
  ].filter(Boolean);
  if (drawing.length && veil > 0 && opacity===100) {
    const tint = 'color-mix(in srgb,'+color+' '+veil+'%,transparent)';
    drawing.unshift(['linear-gradient('+tint+','+tint+')','center','100% 100%']);
  }
  // A veil of 100 hides artwork, but must not hide the independently chosen paper.
  drawing.unshift(...paperLayers);
  if (!drawing.length) return {};
  return {
    'background-image':drawing.map(art=>art[0]).join(','),
    'background-position':drawing.map(art=>art[1]).join(','),
    'background-size':drawing.map(art=>art[2]).join(','),
    'background-repeat':paperLayers.length ? drawing.map(art=>art[3] ?? 'no-repeat').join(',') : 'no-repeat',
  };
}
