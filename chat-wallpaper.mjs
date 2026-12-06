import {createWorkImageSource} from './work-image-source.mjs';
import {normalizeWorkImages} from './send-icon-assets.mjs';
import {uniqueId} from './unique-id.mjs';

export const CHAT_WALLPAPER_TARGET = '#sheld > #chat';
const modes = ['native','image'];

export function normalizeChatWallpaper(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value) ||
      !modes.includes(value.mode) || Object.keys(value).some(key=>!['mode','asset','images'].includes(key)))
    throw Error('聊天背景设置无效。');
  const {mode,asset} = value;
  if (asset !== undefined && (typeof asset !== 'string' || !/^[\w-]{1,80}$/u.test(asset) ||
      Object.hasOwn(Object.prototype,asset))) throw Error('聊天壁纸素材无效。');
  const images = normalizeWorkImages(value.images, new Set(asset ? [asset] : []));
  return {mode,...(asset ? {asset} : {}),images};
}

export function replaceChatWallpaper(value,asset,makeId=uniqueId) {
  const same = value?.asset && value.images[value.asset]?.image === asset.image;
  const id = same ? value.asset : makeId();
  const images = same ? value.images : {[id]:{name:asset.name,image:asset.image}};
  return normalizeChatWallpaper({mode:'image',asset:id,images});
}

export function chatWallpaperCss(scope,url) {
  return url ? scope+' '+CHAT_WALLPAPER_TARGET+'{background-image:url('+JSON.stringify(url)+')!important;'+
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
    return chatWallpaperCss(scope,resource.read(source));
  }
  return {render,status:resource.status};
}
