import {isFontId} from './font-library.mjs';
import {normalizeButtonIcons,replaceButtonIcon} from './send-icon-assets.mjs';

export const SWIPE_BUTTONS = Object.freeze({left:'左翻页按钮',right:'右翻页按钮'});
export const swipeImageSize=(button,group)=>button?.imageSize??group?.size??25;
// Keep compact preview, plugin and standalone export on the same dimensions.
export function compactSwipeDimensions(group,buttons,counter){
  const sizes=Object.values(buttons?.style??{}).flatMap(b=>[b.mode==='material'?swipeImageSize(b,group):0,b.fontSize??0]);
  // Keep room for text labels without padding compact image buttons to label width.
  const hasText=Object.values(buttons?.style??{}).some(b=>b.mode==='text');
  const font=counter?.appearance?.size??group?.size??12;
  return {
    height:Math.max(36,Math.ceil(1.3*font+6),...sizes.map(n=>n+6)),
    side:Math.max(hasText?56:42,Math.ceil((group?.size??12)*2),...sizes),
    center:Math.max(60,Math.ceil(font*6)),
  };
}
export const SWIPE_IMAGE_SIZE = Object.freeze([8,72]);
export const SWIPE_TEXT_SIZE = Object.freeze([8,48]);
const choices = {
  mode:['native','text','material'],styleSource:['common','custom'],colorSource:['theme','custom'],
  fontSource:['shared','library'],
  weight:Array.from({length:9},(_,index)=>String((index+1)*100)),
};
const invalid = '翻页按钮的显示、字体或颜色设置无效。';
const record = value=>!!value && typeof value === 'object' && !Array.isArray(value);
const inRange = (value,[min,max])=>Number.isFinite(value) && value >= min && value <= max;

export function normalizeSwipeButtons(value) {
  if (!record(value) || Object.keys(value).some(key=>!['style','buttons','images'].includes(key)) ||
      value.style !== undefined && !record(value.style)) throw Error(invalid);
  const style = {};
  for (const [side,item] of Object.entries(value.style ?? {})) {
    if (!Object.hasOwn(SWIPE_BUTTONS,side) || !record(item)) throw Error(invalid);
    const parsed = {};
    for (const [key,raw] of Object.entries(item)) {
      if (Object.hasOwn(choices,key) && choices[key].includes(raw) || key === 'font' && isFontId(raw)) parsed[key] = raw;
      else if (key === 'text' && typeof raw === 'string' && raw.length <= 40 && !/[\u0000-\u001f\u007f]/u.test(raw)) {
        if (raw.trim()) parsed.text = raw.trim();
      } else if (key === 'color' && typeof raw === 'string' && /^#[0-9a-f]{6}$/iu.test(raw)) parsed.color = raw.toLowerCase();
      else if (key === 'fontSize' && inRange(raw,SWIPE_TEXT_SIZE) || key === 'imageSize' && inRange(raw,SWIPE_IMAGE_SIZE)) parsed[key] = raw;
      else throw Error(invalid);
    }
    if (Object.keys(parsed).length) style[side] = parsed;
  }
  return {style,...normalizeButtonIcons({buttons:value.buttons ?? {},images:value.images ?? {}},SWIPE_BUTTONS,invalid)};
}

const active = value=>Object.keys(value.style).length || Object.keys(value.buttons).length ? value : null;

export function editSwipeButton(value,side,key,next) {
  if (!Object.hasOwn(SWIPE_BUTTONS,side)) throw Error(invalid);
  const item = {...value?.style?.[side]};
  if (next === undefined) delete item[key];
  else item[key] = next;
  return active(normalizeSwipeButtons({...value,style:{...value?.style,[side]:item}}));
}

export function replaceSwipeButton(value,side,asset,makeId) {
  if (!Object.hasOwn(SWIPE_BUTTONS,side)) throw Error(invalid);
  const next = replaceButtonIcon(value,side,asset,raw=>normalizeButtonIcons(raw,SWIPE_BUTTONS,invalid),makeId);
  return active(normalizeSwipeButtons({style:value?.style,...next}));
}

export function separateSwipeStyle(value,side) {
  const item = value?.style?.[side];
  return item?.styleSource === 'custom' ? item : undefined;
}

export function independentSwipeColor(item) {
  return item?.colorSource === 'theme' || item?.colorSource === 'custom' && !!item.color;
}

export function swipeButtonFonts(value) {
  return Object.keys(SWIPE_BUTTONS).flatMap(side=>{
    const item = separateSwipeStyle(value,side);
    return item?.mode === 'text' && item.text && item.fontSource === 'library' ? [item.font] : [];
  });
}
