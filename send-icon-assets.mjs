import {validImageUrl} from './image-sources.mjs';
import {dataUrlToBlob,decodeImageBlob,inspectImageBlob,MAX_UPLOAD_BYTES,MAX_UPLOAD_PIXELS,verifyDecodedImage} from './image-processing.mjs';
import {uniqueId} from './unique-id.mjs';

export const SEND_BUTTONS = Object.freeze({
  options_button:'菜单按钮',extensionsMenuButton:'魔棒按钮',send_but:'发送按钮',mes_stop:'停止按钮',
});

const original = {menu:'菜单',wand:'魔棒',send:'纸飞机',stop:'停止',sparkle:'星芒',leaf:'叶子'};
const subjects = {...original,parameters:'生成参数',api:'API 连接',format:'回复格式',worldbook:'世界书',settings:'用户设置',
  background:'背景',extensions:'扩展',persona:'用户人设',characters:'角色卡',edit:'编辑',more:'更多',
  previous:'左箭头',next:'右箭头',close:'关闭',check:'勾选',crescent:'月牙',ring:'圆环',bow:'蝴蝶结',
  heart:'爱心',flower:'小花',drop:'水滴',diamond:'小菱星'};
export const isOriginalIconId = id=>/^(outline|solid)-/u.test(id) && Object.hasOwn(original,id.slice(id.indexOf('-')+1));
const jellyfish={locked:'锁定',unlocked:'解锁',presets:'预设',api:'API 连接',format:'回复格式',worldbook:'世界书',settings:'用户设置',
  backgrounds:'背景',extensions:'扩展',personas:'用户人设',characters:'角色卡',menu:'菜单',wand:'魔棒',send:'发送',stop:'停止',edit:'编辑',more:'更多'};
export const iconFolders={outline:'细线',solid:'实心',original:'浮光水母馆 · 原彩',tint:'浮光水母馆 · 可染色'};
export const iconFolderOptions='<option value="all">全部图标</option>'+Object.entries(iconFolders).map(([id,title])=>'<option value="'+id+'">'+title+'</option>').join('');
export const BUILTIN_ICONS = Object.freeze(Object.fromEntries([
  ...[['outline','细线'],['solid','实心']].flatMap(([style,label]) =>
    Object.entries(subjects).map(([subject,name]) => {
      const id = style+'-'+subject;
      return [id,{folder:style,name:label+name,url:new URL('./icons/'+id+'.svg',import.meta.url).href}];
    })),
  ...['original','tint'].flatMap(folder=>Object.entries(jellyfish).map(([key,label])=>[
    'jellyfish-'+folder+'-'+key,{folder,name:(folder==='original'?'原彩':'可染色')+' · '+label,
      lock:key==='locked'||key==='unlocked',png:true,original:folder==='original',
      url:new URL('./icons/jellyfish/'+folder+'/'+key+'.png',import.meta.url).href}
  ])),
]));
export const artworkKind=ref=>ref?.kind==='icon'&&BUILTIN_ICONS[ref.id]?.original?'image':ref?.kind;

export const MAX_WORK_IMAGE_BYTES = 24 * 1024 * 1024;
const record = value => !!value && typeof value === 'object' && !Array.isArray(value);
const idPattern = /^[\w-]{1,80}$/u;
const unsafeName = /[\u0000-\u001f\u007f]/u;
const dataPrefix = /^data:(image\/(?:png|jpeg|webp|gif));base64,/u;
const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

export function imageBytes(source) {
  const prefix = typeof source === 'string' && dataPrefix.exec(source)?.[0];
  if (!prefix) return 0;
  const count = source.length-prefix.length;
  const padding = source.endsWith('==') ? 2 : source.endsWith('=') ? 1 : 0;
  const bytes = count / 4 * 3-padding;
  if (!count || count % 4 || bytes <= 0 || bytes > MAX_UPLOAD_BYTES ||
      /[^A-Za-z0-9+/]/u.test(source.slice(prefix.length,source.length-padding))) return 0;
  const last = alphabet.indexOf(source[source.length-padding-1]);
  return padding && last % (padding === 2 ? 16 : 4) !== 0 ? 0 : bytes;
}

export function imageMaterialId(picture) {
  const id=picture?.imageAssetId ?? picture?.srcAssetId;
  return typeof id==='string' && idPattern.test(id) && picture.image?.startsWith('data:image/') ? id : undefined;
}

export function sameWorkImage(current,picture) {
  return current?.image===picture.image && imageMaterialId(current)===imageMaterialId(picture);
}

export function workImageEntry(picture,{ratio}={}) {
  const id=imageMaterialId(picture);
  return {name:picture.name,image:picture.image,...id&&{imageAssetId:id},...ratio&&!picture.image.startsWith('data:image/')&&{ratio}};
}

export function normalizeWorkImages(entries,references,{external=false}={}) {
  if (!record(entries) || Object.keys(entries).length !== references.size) throw Error('工程图片清单与素材引用不一致。');
  const images = {};
  for (const id of references) {
    const asset = Object.hasOwn(entries,id) && entries[id];
    const bytes = asset && imageBytes(asset.image);
    const remote=external&&validImageUrl(asset?.image);
    const ratio=remote&&typeof asset.ratio==='number'&&asset.ratio>0&&Number.isFinite(asset.ratio)?asset.ratio:0;
    const identity = bytes && typeof asset.imageAssetId === 'string' && idPattern.test(asset.imageAssetId);
    if (!record(asset) || Object.keys(asset).some(key=>!['name','image',...(ratio?['ratio']:[]),'imageAssetId'].includes(key)) || (!bytes && !remote) || typeof asset.name !== 'string' ||
        !asset.name.trim() || asset.name.length > 80 || unsafeName.test(asset.name)) throw Error('工程里有无法读取的图片。');
    images[id] = {name:asset.name.trim(),image:asset.image,...ratio&&{ratio},...identity&&{imageAssetId:asset.imageAssetId}};
  }
  ensureWorkImageBudget({images});
  return images;
}

export function ensureWorkImageBudget(...groups) {
  let total = 0;
  for (const group of groups) for (const {image} of Object.values(group?.images ?? {})) total += imageBytes(image);
  if (total > MAX_WORK_IMAGE_BYTES) throw Error('当前作品使用的图片已超过 24 MiB。');
}

export function normalizeButtonIcons(value,targets,errorMessage) {
  if (!record(value) || Object.keys(value).some(key=>key !== 'buttons' && key !== 'images') ||
      !record(value.buttons) || !record(value.images)) throw Error(errorMessage);
  const buttons = {};
  const references = new Set();
  for (const [button,entry] of Object.entries(value.buttons)) {
    if (!Object.hasOwn(targets,button) || !record(entry) || Object.keys(entry).length !== 2 ||
        typeof entry.id !== 'string' || !idPattern.test(entry.id) || Object.hasOwn(Object.prototype,entry.id)) throw Error(errorMessage);
    if (entry.kind === 'icon' && !Object.hasOwn(BUILTIN_ICONS,entry.id) ||
        entry.kind !== 'icon' && entry.kind !== 'image') throw Error('找不到所选图标。');
    if (entry.kind === 'image') references.add(entry.id);
    buttons[button] = {kind:entry.kind,id:entry.id};
  }
  return {buttons,images:normalizeWorkImages(value.images,references,{external:true})};
}

export function normalizeSendIcons(value) {
  return normalizeButtonIcons(value,SEND_BUTTONS,'发送按钮素材设置无效。');
}

export function replaceButtonIcon(current,button,asset,normalize,createId = uniqueId) {
  const buttons = {...current?.buttons};
  const images = {...current?.images};
  if (!asset) delete buttons[button];
  else if (asset.kind === 'icon') buttons[button] = {kind:'icon',id:asset.id};
  else {
    const id = Object.keys(images).find(key=>sameWorkImage(images[key],asset)) ?? createId();
    images[id] ??= workImageEntry(asset);
    buttons[button] = {kind:'image',id};
  }
  const used = new Set(Object.values(buttons).filter(entry=>entry.kind === 'image').map(entry=>entry.id));
  for (const id of Object.keys(images)) if (!used.has(id)) delete images[id];
  return Object.keys(buttons).length ? normalize({buttons,images}) : null;
}

export function replaceSendIcon(current,button,asset,createId = uniqueId) {
  return replaceButtonIcon(current,button,asset,normalizeSendIcons,createId);
}

export async function verifyWorkImages(value,{external=false}={}) {
  for (const {image} of Object.values(value?.images ?? {})) {
    if(external&&validImageUrl(image))continue;
    const blob = dataUrlToBlob(image);
    const info = await inspectImageBlob(blob);
    if (blob.type !== info.mime || info.width*info.height > MAX_UPLOAD_PIXELS) throw Error('工程图片的内容或像素超出范围。');
    const decoded = await decodeImageBlob(blob);
    try { verifyDecodedImage(decoded); }
    finally { decoded.close?.(); }
  }
}
