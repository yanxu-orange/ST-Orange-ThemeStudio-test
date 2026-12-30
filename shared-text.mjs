import {CHAT_CARD} from './chat-layout.mjs';
import {fontFamily,isFontId} from './font-library.mjs';

import {TAVERN_DRAWERS,TAVERN_WELCOME} from './tavern-page-roots.mjs';

export const SHARED_TEXT_ROOTS = Object.freeze([...TAVERN_DRAWERS,TAVERN_WELCOME]);
export const SHARED_TEXT_SIZE = Object.freeze([12,24]);
const modes = ['native','library'];
const colors = ['color','muted','accent'];
const keys = ['weight','fontSource','font','size','autoInk','inkReference',...colors];

export function normalizeSharedText(value,page=false) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || Object.keys(value).some(key=>!keys.includes(key) && (page || key!=='shadowWidth')))
    throw Error('共用文字设置无效。');
  const {fontSource,font,size} = value, result = {};
  if (fontSource !== undefined && !modes.includes(fontSource)) throw Error('字体来源无效。');
  if (font !== undefined && !isFontId(font)) throw Error('找不到选择的字体。');
  if (fontSource === 'library') result.fontSource = fontSource;
  if (font !== undefined) result.font = font;
  if (size !== undefined) {
    if (!Number.isInteger(size) || size < SHARED_TEXT_SIZE[0] || size > SHARED_TEXT_SIZE[1])
      throw Error('字号须为 12–24 px 的整数。');
    result.size = size;
  }
  if (value.weight !== undefined) {
    if (!Number.isInteger(value.weight) || value.weight<100 || value.weight>900 || value.weight%100)
      throw Error('字重应为 100 到 900，步长为 100。');
    result.weight=value.weight;
  }
  if (value.shadowWidth !== undefined) {
    if (!Number.isInteger(value.shadowWidth) || value.shadowWidth<0 || value.shadowWidth>5)
      throw Error('文字阴影宽度应为 0 到 5 的整数。');
    result.shadowWidth=value.shadowWidth;
  }
  if (value.autoInk !== undefined && typeof value.autoInk !== 'boolean') throw Error('自动配色设置无效。');
  if (value.autoInk) result.autoInk = true;
  for (const key of [...colors,'inkReference']) {
    if (value[key] === undefined) continue;
    const hex = typeof value[key] === 'string' && value[key].trim();
    if (!hex || !/^#[0-9a-f]{6}$/iu.test(hex)) throw Error('请输入完整的 6 位颜色代码。');
    result[key] = hex.toLowerCase();
  }
  return result;
}

export function sharedFontId(value) { return value?.fontSource === 'library' ? value.font : undefined; }
export function sharedFontFamily(value) {
  const font = fontFamily(sharedFontId(value));
  return font ? '"'+font+'",var(--mainFontFamily,sans-serif)' : '';
}

const textField = ':is(input:not([type]),input[type=text],input[type=search],input[type=number],input[type=password],input[type=url],input[type=email],textarea,select,button,.select2-selection__rendered)';
const notIcon = ':not(:is(.fa,.fas,.far,.fab,.fa-solid,.fa-regular,.fa-brands,.fa-light,.fa-thin,.fa-duotone,[class^="fa-"],[class*=" fa-"],.red_button,.redWarningBG))';
const auxiliary = ':is(small,.notes,.toggle-description,.welcomeHeaderVersionDisplay,.welcomePanel :is(.chatDate,.chatStats,.chatMessage))';

export function tickColor(hex) {
  const rgb = hex.match(/[\da-f]{2}/giu).map(value=>{
    const channel = parseInt(value,16)/255;
    return channel <= .04045 ? channel/12.92 : ((channel+.055)/1.055)**2.4;
  });
  return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2] > .179 ? '#000000' : '#ffffff';
}

// Apply the default to text containers only. Author markup such as strong/b and
// native icons retain their own weight, and explicit text styles take precedence.
export function sharedMessageWeightCss(scope,settings) {
  if (!settings?.weight) return '';
  return scope+' :where('+CHAT_CARD+' > .mes_block > .mes_text,'+
    CHAT_CARD+' > .mes_block > .ch_name :is(.name_text,.timestamp),#send_textarea)'+
    ':where('+notIcon+'){font-weight:'+settings.weight+'!important}';
}

export function sharedTextCss(scope,settings,roots=SHARED_TEXT_ROOTS) {
  if (!settings) return '';
  const root = scope+' :is('+roots.join(',')+')';
  const family = sharedFontFamily(settings);
  const declaration = [
    settings.weight && 'font-weight:'+settings.weight+'!important',
    family && 'font-family:'+family+'!important',
    settings.size !== undefined && 'font-size:calc('+settings.size+'px * var(--fontScale, 1))!important',
    settings.color && 'color:'+settings.color+'!important',
  ].filter(Boolean).join(';');
  const css = [];
  if (declaration) css.push(root+','+root+' '+textField+notIcon+'{'+declaration+'}');
  if (settings.muted) css.push(root+' '+auxiliary+'{color:'+settings.muted+'!important}');
  if (settings.accent) {
    const accent = settings.accent;
    css.push(root+' input[type=checkbox]:checked{background-color:'+accent+'!important;--SmartThemeCheckboxTickColor:'+tickColor(accent)+'}');
    css.push(root+' input[type=range]{--SmartThemeCheckboxTickColor:'+accent+'}');
    for (const thumb of ['::-webkit-slider-thumb','::-moz-range-thumb'])
      css.push(root+' input[type=range]'+thumb+'{background-color:'+accent+'!important}');
  }
  return css.join('\n');
}
