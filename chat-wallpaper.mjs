import {createWorkImageSource} from './work-image-source.mjs';
import {sameWorkImage,workImageEntry,normalizeWorkImages} from './send-icon-assets.mjs';
import {normalizeWallpaperWeather,wallpaperWeatherCss,WEATHER_PROPERTY} from './wallpaper-weather.mjs';
import {uniqueId} from './unique-id.mjs';

export const CHAT_WALLPAPER_TARGET = '#sheld > #chat';
const modes = ['native','solid','image'];
export const CHAT_SOLID_DEFAULT = '#f8f7f5';

export function normalizeChatWallpaper(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value) ||
      !modes.includes(value.mode) || Object.keys(value).some(key=>!['mode','asset','images','color','weather'].includes(key)))
    throw Error('聊天背景设置无效。');
  const {mode,asset} = value;
  const color = value.color;
  if (color !== undefined && (typeof color !== 'string' || !/^#[0-9a-f]{6}$/iu.test(color)))
    throw Error('聊天背景颜色无效。');
  if (asset !== undefined && (typeof asset !== 'string' || !/^[\w-]{1,80}$/u.test(asset) ||
      Object.hasOwn(Object.prototype,asset))) throw Error('聊天壁纸素材无效。');
  const images = normalizeWorkImages(value.images, new Set(asset ? [asset] : []), {external:true});
  const weather=value.weather === undefined ? null : normalizeWallpaperWeather(value.weather);
  return {mode,...(weather&&weather.kind!=='none'?{weather}:{}),...(asset ? {asset} : {}),...(color || mode === 'solid' ? {color:(color ?? CHAT_SOLID_DEFAULT).toLowerCase()} : {}),images};
}

export function replaceChatWallpaper(value,asset,makeId=uniqueId) {
  const same = value?.asset && sameWorkImage(value.images[value.asset],asset);
  const id = same ? value.asset : makeId();
  const images = same ? value.images : {[id]:workImageEntry(asset)};
  return normalizeChatWallpaper({mode:'image',asset:id,images,...(value?.weather?{weather:value.weather}:{}),...(value?.color ? {color:value.color} : {})});
}

export function chatWallpaperCss(scope,url) {
  return url ? scope+' '+CHAT_WALLPAPER_TARGET+'{background-image:var('+WEATHER_PROPERTY+',none),url('+JSON.stringify(url)+')!important;'+
    'background-size:cover!important;background-position:center!important;background-repeat:no-repeat!important;background-attachment:scroll!important}' : '';
}

export function chatWallpaperOpening(shell,chat) {
  if (!shell || !chat) return '';
  const left = Math.max(0,chat.left-shell.left), right = Math.max(0,shell.right-chat.right);
  const top = Math.max(0,chat.top-shell.top), bottom = Math.max(0,shell.bottom-chat.bottom);
  if (left+right >= shell.width || top+bottom >= shell.height) return '';
  return [top,right,bottom,left].map(value=>value+'px').join(' ');
}

export function createChatWallpaperPaint(view,scope,onChange) {
  const resource = createWorkImageSource(view,onChange);
  function render(value) {
    const source = value?.mode === 'image' ? value.images[value.asset]?.image : undefined;
    const resolved=resource.read(source);
    const imageCss=chatWallpaperCss(scope,resolved);
    const solid=value?.mode==='solid';
    const weather=wallpaperWeatherCss(scope,value?.weather,solid||resolved?'chat':'native');
    return weather+(solid ? scope+' '+CHAT_WALLPAPER_TARGET+'{background-image:var('+WEATHER_PROPERTY+',none)!important;background-size:cover;background-position:center;background-repeat:no-repeat;background-color:'+value.color+'!important}' : imageCss);
  }
  return {render,status:resource.status};
}
