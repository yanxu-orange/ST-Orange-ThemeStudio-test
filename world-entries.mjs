import {normalizePageImage} from './page-surfaces.mjs';
import {normalizePagePanel} from './page-appearance.mjs';
import {normalizeSharedTitles} from './shared-titles.mjs';
import {sameWorkImage,workImageEntry,normalizeWorkImages} from './send-icon-assets.mjs';
import {uniqueId} from './unique-id.mjs';

export const WORLD_ENTRY_BORDER = {all:'四边边框',bottom:'仅底部分隔线',none:'无边框'};
export const WORLD_ENTRY_FILL = {solid:'纯色',gradient:'左右渐变'};
export const WORLD_ENTRY_SPACING = {gap:'条目间距',top:'条目上留白',side:'条目左右留白',bottom:'条目下留白',
  contentY:'标题与内容上下留白',contentX:'标题与内容左右留白'};
export const WORLD_ENTRY_CONTROL_COLORS = {
  arrowColor:'箭头颜色',actionColor:'移动与复制图标',contentColor:'正文文字',contentBackground:'正文底色',
  deleteColor:'删除图标颜色',deleteBackground:'删除按钮底色',deleteBorder:'删除按钮边框',
};
export const WORLD_ENTRY_ARROW_SIZE = [8,48];
export const WORLD_ENTRY_SPACE_LIMIT = 48;
const object = value=>value && typeof value === 'object' && !Array.isArray(value);
const hasKeys = (value,keys)=>object(value) && Object.keys(value).every(key=>keys.includes(key));

export function normalizeWorldEntries(value) {
  if (!hasKeys(value,['card','title','spacing','controls','disabled','images'])) throw Error('世界书条目外观无效。');
  const references = new Set(), next = {};
  if (value.card !== undefined) {
    const card = value.card;
    if (!hasKeys(card,['source','values','border','image']) || card.source !== undefined && !['page','custom'].includes(card.source) ||
        card.border !== undefined && !Object.hasOwn(WORLD_ENTRY_BORDER,card.border)) throw Error('世界书卡片设置无效。');
    const normalized = {};
    if (card.image !== undefined) {
      const image = normalizePageImage(card.image);
      if (image.asset) references.add(image.asset);
      if (image.asset || image.mode === 'image') normalized.image = image;
    }
    if (card.source) normalized.source = card.source;
    if (card.border) normalized.border = card.border;
    if (card.values !== undefined) {
      const values = normalizePagePanel(card.values);
      if (Object.keys(values).length) normalized.values = values;
    }
    if (Object.keys(normalized).length) next.card = normalized;
  }
  if (value.title !== undefined) {
    const title = value.title;
    if (!hasKeys(title,['source','values','fill','left','right']) || title.source !== undefined && !['page','custom'].includes(title.source) ||
        title.fill !== undefined && !Object.hasOwn(WORLD_ENTRY_FILL,title.fill)) throw Error('条目标题设置无效。');
    const normalized = {};
    for (const key of ['source','fill']) if (title[key]) normalized[key] = title[key];
    for (const key of ['left','right']) {
      if (title[key] === undefined) continue;
      normalized[key] = normalizeSharedTitles({background:title[key]}).background;
    }
    if (title.values !== undefined) {
      const values = normalizeSharedTitles(title.values);
      if (Object.keys(values).length) normalized.values = values;
    }
    if (Object.keys(normalized).length) next.title = normalized;
  }
  if (value.spacing !== undefined) {
    const spacing = value.spacing;
    if (!hasKeys(spacing,['source',...Object.keys(WORLD_ENTRY_SPACING)]) ||
        spacing.source !== undefined && !['native','custom'].includes(spacing.source)) throw Error('条目排版来源无效。');
    for (const key of Object.keys(WORLD_ENTRY_SPACING))
      if (spacing[key] !== undefined && (!Number.isInteger(spacing[key]) || spacing[key] < 0 || spacing[key] > WORLD_ENTRY_SPACE_LIMIT))
        throw Error('请输入 0–'+WORLD_ENTRY_SPACE_LIMIT+' px 的整数。');
    if (Object.keys(spacing).length) next.spacing = {...spacing};
  }
  if (value.controls !== undefined) {
    const settings = value.controls;
    const [min,max] = WORLD_ENTRY_ARROW_SIZE;
    if (!hasKeys(settings,['arrow','icons','inputFont','contentSize',...Object.keys(WORLD_ENTRY_CONTROL_COLORS)]) ||
        settings.icons !== undefined && !['button','plain'].includes(settings.icons) ||
        settings.inputFont !== undefined && !['page','native'].includes(settings.inputFont)) throw Error('条目控件外观无效。');
    if (settings.arrow !== undefined && (!Number.isInteger(settings.arrow) || settings.arrow < min || settings.arrow > max))
      throw Error('展开箭头大小须为 '+min+'–'+max+' px 的整数。');
    if(settings.contentSize!==undefined&&(!Number.isInteger(settings.contentSize)||settings.contentSize<10||settings.contentSize>40))
      throw Error('正文字号须为 10–40 px 的整数。');
    const controls = {...settings};
    for (const key of Object.keys(WORLD_ENTRY_CONTROL_COLORS)) if (controls[key] !== undefined)
      controls[key] = normalizeSharedTitles({color:controls[key]}).color;
    if (Object.keys(controls).length) next.controls = controls;
  }
  if (value.disabled !== undefined) {
    if (!['native','muted'].includes(value.disabled)) throw Error('停用条目外观无效。');
    if (value.disabled === 'muted') next.disabled = value.disabled;
  }
  return {...next,images:normalizeWorkImages(value.images,references,{external:true})};
}

export function editWorldEntries(current,group,value,images=current?.images) {
  const next = {...current,[group]:value};
  const asset = next.card?.image?.asset;
  const normalized = normalizeWorldEntries({...next,images:asset ? {[asset]:images?.[asset]} : {}});
  return Object.keys(normalized).length > 1 ? normalized : null;
}

export function replaceWorldEntryImage(current,asset,createId=uniqueId) {
  const card = {...current?.card};
  if (!asset) return editWorldEntries(current,'card',{...card,image:{mode:card.image?.mode ?? 'none'}});
  const images = {...current?.images}, id = Object.keys(images).find(key=>sameWorkImage(images[key],asset)) ?? createId();
  images[id] ??= workImageEntry(asset);
  return editWorldEntries(current,'card',{...card,image:{...card.image,mode:'image',asset:id}},images);
}
