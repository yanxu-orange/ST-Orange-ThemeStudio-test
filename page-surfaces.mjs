import {normalizeSendMaterial} from './glass-material.mjs';
import {sameWorkImage,workImageEntry,normalizeWorkImages} from './send-icon-assets.mjs';
import {TAVERN_PAGES} from './tavern-page-roots.mjs';
import {uniqueId} from './unique-id.mjs';
import {normalizePagePanel} from './page-appearance.mjs';

const object = value=>value && typeof value === 'object' && !Array.isArray(value);
const imageKeys = ['mode','asset','fit','x','y'];
export const PAGE_IMAGE_FITS = Object.freeze({cover:'铺满区域（可能裁边）',contain:'完整显示',auto:'原始大小'});

export function normalizePageImage(value) {
  if (!object(value) || Object.keys(value).some(key=>!imageKeys.includes(key)) || !['image','none'].includes(value.mode))
    throw Error('页面背景图片设置无效。');
  const result = {mode:value.mode};
  if (value.asset === undefined) {
    if (['fit','x','y'].some(key=>value[key] !== undefined)) throw Error('请先选择页面背景图片。');
    return result;
  }
  if (typeof value.asset !== 'string' || !/^[\w-]{1,80}$/u.test(value.asset) || Object.hasOwn(Object.prototype,value.asset))
    throw Error('页面背景图片引用无效。');
  result.asset = value.asset;
  if (value.fit !== undefined && !Object.hasOwn(PAGE_IMAGE_FITS,value.fit)) throw Error('页面背景图片铺放无效。');
  if (value.fit !== undefined) result.fit = value.fit;
  for (const key of ['x','y']) {
    if (value[key] === undefined) continue;
    if (!Number.isInteger(value[key]) || value[key] < 0 || value[key] > 100) throw Error('背景图片的位置须为 0–100 的整数。');
    result[key] = value[key];
  }
  return result;
}

export function normalizePageSurfaces(value) {
  if (!object(value) || Object.keys(value).some(key=>key !== 'pages' && key !== 'images') || !object(value.pages))
    throw Error('页面背景或材质设置无效。');
  const pages = {};
  const references = new Set();
  for (const [id,entry] of Object.entries(value.pages)) {
    if (!Object.hasOwn(TAVERN_PAGES,id) || !object(entry) ||
        Object.keys(entry).some(key=>key !== 'image' && key !== 'material' && (key !== 'section' || id !== 'settings')))
      throw Error('页面背景对象无效。');
    const page = {};
    if (entry.image !== undefined) {
      const image = normalizePageImage(entry.image);
      if (image.asset) references.add(image.asset);
      if (image.asset || image.mode === 'image') page.image = image;
    }
    if (entry.material !== undefined) {
      const material = normalizeSendMaterial(entry.material,'页面');
      if (material.mode !== 'native' || material.paper || material.source !== 'shared' || material.custom) page.material = material;
    }
    if (entry.section !== undefined) {
      const section = entry.section;
      if (!object(section) || Object.keys(section).some(key=>!['source','values','image'].includes(key)) ||
          section.source !== undefined && !['page','custom'].includes(section.source)) throw Error('设置面板样式无效。');
      const next = {};
      if (section.source !== undefined) next.source = section.source;
      if (section.values !== undefined) {
        const values = normalizePagePanel(section.values);
        if (Object.keys(values).length) next.values = values;
      }
      if (section.image !== undefined) {
        const image = normalizePageImage(section.image);
        if (image.asset) references.add(image.asset);
        if (image.asset || image.mode === 'image') next.image = image;
      }
      if (Object.keys(next).length) page.section = next;
    }
    if (Object.keys(page).length) pages[id] = page;
  }
  return {pages,images:normalizeWorkImages(value.images,references,{external:true})};
}

export function editPageSurface(current,id,group,value,assets=current?.images) {
  const page = {...current?.pages[id]};
  if (value == null) delete page[group];
  else page[group] = value;
  const pages = {...current?.pages,[id]:page};
  const used = new Set(Object.values(pages).flatMap(entry=>[entry.image?.asset,entry.section?.image?.asset]).filter(Boolean));
  const images = Object.fromEntries([...used].map(asset=>[asset,assets?.[asset]]));
  const next = normalizePageSurfaces({pages,images});
  return Object.keys(next.pages).length ? next : null;
}

function replaceSurfaceImage(current,id,asset,createId,section) {
  const existing = current?.pages[id];
  const previous = section ? existing?.section?.image : existing?.image;
  const edit = (image,images)=>section
    ? editPageSurface(current,id,'section',{...existing?.section,image},images)
    : editPageSurface(current,id,'image',image,images);
  if (!asset) return edit({mode:previous?.mode ?? 'none'});
  const images = {...current?.images};
  const key = Object.keys(images).find(ref=>sameWorkImage(images[ref],asset)) ?? createId();
  images[key] ??= workImageEntry(asset);
  return edit({...previous,mode:'image',asset:key},images);
}

export function replacePageImage(current,id,asset,createId=uniqueId) {
  return replaceSurfaceImage(current,id,asset,createId,false);
}

export function replaceSettingsPanelImage(current,asset,createId=uniqueId) {
  return replaceSurfaceImage(current,'settings',asset,createId,true);
}
