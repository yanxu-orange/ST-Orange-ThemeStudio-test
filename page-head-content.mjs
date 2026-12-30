import {specialCaptionKeys,normalizeSpecialCaption} from './caption-special.mjs';
import {DECORATION_TEXT_MAX} from './decoration-text.mjs';
import {decorationKeys,validateDecoration} from './decoration-text.mjs';
import {isFontId} from './font-library.mjs';
import {TAVERN_PAGES,TAVERN_WELCOME} from './tavern-page-roots.mjs';
import {SHARED_TITLE_WEIGHTS} from './shared-titles.mjs';
import {validImageUrl} from './image-sources.mjs';
import {sameWorkImage,workImageEntry,normalizeWorkImages} from './send-icon-assets.mjs';
import {uniqueId} from './unique-id.mjs';
import {ART_LIMIT,layerBundle,nameOkay,normalizeArtLayer,putArtImage} from './send-art-model.mjs';

export const PAGE_HEAD_SIZE = [8,60];
export const PAGE_HEAD_TEXT_MAX = 300;
export const PAGE_HEAD_IMAGE_PX = 160;
export const PAGE_HEAD_HEIGHT = [40,600];
export const PAGE_HEAD_GAP = [0,160];
export const PAGE_HEAD_ALIGN = {left:'左对齐',center:'居中',right:'右对齐'};
export const PAGE_HEAD_FIT = {cover:'铺满区域（可能裁边）',contain:'完整显示'};
export const TITLE_DISPLAY_CHOICES = Object.freeze({
  native:'只显示原标题',
  both:'同时显示原标题和自定义标题',
  new:'只显示自定义标题',
  image:'显示主图，隐藏原标题',
});
export const canReplaceNativePageTitle = page=>Object.hasOwn(TAVERN_PAGES,page) && page!=='characters';
const visibleTitle = (entry,page)=>(page==='home' || entry?.titleDisplay === 'both' || entry?.titleDisplay === 'new') &&
  entry?.title?.visible !== false && entry?.title?.text?.trim() ? entry.title : undefined;
export function pageWorkshopTitle(entry,page,values){
  const title=visibleTitle(entry,page);
  if(!title||!values)return title;
  const local=values.pageAppearance?.[page]?.titles;
  const defaults=local?.mode==='custom'?(local.inherit?{...values.sharedTitles,...local.values}:local.values):values.sharedTitles;
  return {size:defaults?.size??18,weight:defaults?.weight??500,color:defaults?.color,
    ...(defaults?.font?{fontSource:'library',font:defaults.font}:{}),...title};
}
const object = value=>value && typeof value === 'object' && !Array.isArray(value);
const hasKeys = (value,keys)=>object(value) && Object.keys(value).every(key=>keys.includes(key));
export const pageHasAdvancedTitle = page=>!['settings','characters','home'].includes(page);
export const PAGE_HEAD_HOSTS = Object.freeze({home:TAVERN_WELCOME,
  ...Object.fromEntries(Object.entries(TAVERN_PAGES).map(([id,page])=>[id,page.root]))});
export const HOME_HEAD_PLACEMENT = {separate:'新增顶部装饰区',overlay:'叠放在首页内容上'};
export const PAGE_HEAD_WORD_LIMIT = 20;
export const PAGE_HEAD_WORD_SIZE = {size:[8,200],lineHeight:[1,3],scaleX:[.5,2],x:[-100,100],y:[-400,600],width:[10,100]};
const wordFields = [...specialCaptionKeys,...decorationKeys,'id','name','bundle','kind','text','visible','fontSource','font','color','weight','widthMode',...Object.keys(PAGE_HEAD_WORD_SIZE)];

function normalizePageHeadLayers(layers) {
  if (!Array.isArray(layers) || layers.length > PAGE_HEAD_WORD_LIMIT+ART_LIMIT) throw Error('页头装饰图层无效。');
  const ids = new Set();
  let words = 0, artwork = 0;
  return layers.map(layer=>{
    if (!object(layer) || typeof layer.id !== 'string' || !/^[\w-]{1,80}$/u.test(layer.id) ||
        Object.hasOwn(Object.prototype,layer.id) || ids.has(layer.id)) throw Error('页头装饰图层编号无效。');
    ids.add(layer.id);
    if (layer.kind !== 'text') {
      if (++artwork > ART_LIMIT) throw Error('最多支持 20 个图片与形状。');
      return normalizeArtLayer(layer,{head:true});
    }
    if (++words > PAGE_HEAD_WORD_LIMIT) throw Error('最多支持 20 条装饰文字。');
    if (!hasKeys(layer,wordFields) || layer.visible !== undefined && typeof layer.visible !== 'boolean' || typeof layer.text !== 'string' || layer.text.length > DECORATION_TEXT_MAX ||
        !['auto','percent'].includes(layer.widthMode) || !Object.hasOwn(PAGE_HEAD_ALIGN,layer.align) ||
        layer.weight !== 'inherit' && !SHARED_TITLE_WEIGHTS.includes(layer.weight) || !['inherit','library','mono'].includes(layer.fontSource) ||
        layer.font !== undefined && !isFontId(layer.font) ||
        (layer.color !== undefined && (typeof layer.color !== 'string' || !/^#[0-9a-f]{6}$/iu.test(layer.color))))
      throw Error('页头装饰文字无效。');
    for (const [key,[min,max]] of Object.entries(PAGE_HEAD_WORD_SIZE))
      if (!Number.isFinite(layer[key]) || layer[key] < min || layer[key] > max) throw Error('请输入 '+min+'–'+max+' 的数值。');
    validateDecoration(layer);
    const normalized = {...layer};
    for(const key of specialCaptionKeys)delete normalized[key];
    Object.assign(normalized,normalizeSpecialCaption(layer,layer.text));
    if (layer.name !== undefined && !nameOkay(layer.name)) throw Error('图层名称无效。');
    if (layer.bundle !== undefined) normalized.bundle=layerBundle(layer.bundle);
    if (normalized.visible !== false) delete normalized.visible;
    if (normalized.color) normalized.color = normalized.color.toLowerCase();
    return normalized;
  });
}

// Position the matching edges (or centers) of the surface and the compact
// word box. A drag changes x by a percentage of the entire surface.
export function homeWordBox(word) {
  const edge={left:0,center:50,right:100}[word.align];
  const inset=word.align==='left'?word.x:word.align==='right'?-word.x:0;
  return {edge:edge/100,left:(edge+word.x)/100,limit:1-Math.max(0,inset)/100,
    translate:-edge+'%',origin:word.align+' top'};
}

export function createPageHeadWord(id=uniqueId()) {
  return {id,kind:'text',text:'装饰文字',size:18,lineHeight:1.35,align:'left',weight:'inherit',fontSource:'inherit',
    scaleX:1,x:0,y:0,widthMode:'auto',width:50};
}

function pageHeadReferences(pages) {
  const references = new Set();
  for (const page of Object.values(pages)) {
    if (page.image) references.add(page.image.asset);
    for (const layer of page.layers ?? []) if (layer.kind === 'image') references.add(layer.asset);
  }
  return references;
}

export function pageHeadSizing(geometry,image,hasLayers=false) {
  const fixed = geometry?.height ?? PAGE_HEAD_IMAGE_PX;
  if (hasLayers || geometry?.mode === 'fixed') return {height:fixed+'px',ratio:''};
  if (!image?.naturalWidth || !image.naturalHeight) return {height:'auto',ratio:''};
  if (geometry?.mode === 'ratio') return {height:'auto',ratio:image.naturalWidth+' / '+image.naturalHeight};
  return {height:fixed+'px',ratio:''};
}

export function normalizePageHeadContent(value) {
  if (!hasKeys(value,['pages','images']) || !object(value.pages)) throw Error('页面顶部内容无效。');
  const pages = {};
  for (const [page,entry] of Object.entries(value.pages)) {
    const groups = ['image','title','titleDisplay','geometry','layers',...(page === 'home' ? ['placement'] : [])];
    if (!Object.hasOwn(PAGE_HEAD_HOSTS,page) || !hasKeys(entry,groups)) throw Error('页面顶部对象无效。');
    const next = {};
    if (entry.titleDisplay !== undefined) {
      const mode = entry.titleDisplay;
      if (!Object.hasOwn(TITLE_DISPLAY_CHOICES,mode)) throw Error('页面标题显示方式无效。');
      next.titleDisplay = !canReplaceNativePageTitle(page) && ['new','image'].includes(mode) ? 'both' : mode;
    }
    if (entry.placement !== undefined) {
      if (!hasKeys(entry.placement,['mode']) || !Object.hasOwn(HOME_HEAD_PLACEMENT,entry.placement.mode))
        throw Error('首页顶部的放置方式无效。');
      if (entry.placement.mode !== 'separate') next.placement = {mode:entry.placement.mode};
    }
    if (entry.image !== undefined) {
      const image = entry.image;
      if (!hasKeys(image,['asset','fit','x','y','visible']) || image.visible !== undefined && typeof image.visible !== 'boolean' || typeof image.asset !== 'string' || !/^[\w-]{1,80}$/u.test(image.asset) ||
          Object.hasOwn(Object.prototype,image.asset) || image.fit !== undefined && !Object.hasOwn(PAGE_HEAD_FIT,image.fit))
        throw Error('顶部主图无效。');
      for (const key of ['x','y']) if (image[key] !== undefined && (!Number.isInteger(image[key]) || image[key] < 0 || image[key] > 100))
        throw Error('主图取景须为 0–100 的整数。');
      next.image = {...image};
      if (next.image.visible !== false) delete next.image.visible;
    }
    if (entry.title !== undefined) {
      const title = entry.title;
      const keys = ['text','visible','size','color','align','weight'];
      if (pageHasAdvancedTitle(page)) keys.push('lineHeight','letterSpacing','fontSource','font');
      if (!hasKeys(title,keys) || title.visible !== undefined && typeof title.visible !== 'boolean') throw Error('页面标题字段无效。');
      for (const [key,[min,max]] of Object.entries({size:PAGE_HEAD_SIZE,lineHeight:[1,3],letterSpacing:[-2,10]}))
        if (title[key] !== undefined && (!Number.isFinite(title[key]) || title[key] < min || title[key] > max)) throw Error('请输入 '+min+'–'+max+' 的数值。');
      if (title.text !== undefined && (typeof title.text !== 'string' || title.text.length > PAGE_HEAD_TEXT_MAX)) throw Error('页面标题最多 300 个字符。');
      if (title.color !== undefined && (typeof title.color !== 'string' || !/^#[0-9a-f]{6}$/iu.test(title.color))) throw Error('请输入完整的 6 位颜色代码。');
      if (title.align !== undefined && !Object.hasOwn(PAGE_HEAD_ALIGN,title.align) || title.weight !== undefined && !SHARED_TITLE_WEIGHTS.includes(title.weight))
        throw Error('页面标题对齐或字重无效。');
      if (title.fontSource !== undefined && title.fontSource !== 'library' || title.font !== undefined &&
          !isFontId(title.font)) throw Error('页面标题字体无效。');
      const saved = {...title};
      if (!saved.text?.trim()) delete saved.text;
      if (!saved.text || saved.visible !== false) delete saved.visible;
      if (saved.color) saved.color = saved.color.toLowerCase();
      if (Object.keys(saved).length) next.title = saved;
    }
    if (entry.geometry !== undefined) {
      const geometry = entry.geometry;
      const keys = page === 'home' ? ['mode','height','reserve','bottom'] : ['mode','height','top','side','bottom','reserve'];
      if (geometry.reserve!==undefined && typeof geometry.reserve!=='boolean' || !hasKeys(geometry,keys) || geometry.mode !== undefined && !['fixed','ratio'].includes(geometry.mode))
        throw Error('页面顶部高度方式无效。');
      for (const [key,[min,max]] of Object.entries({height:PAGE_HEAD_HEIGHT,bottom:PAGE_HEAD_GAP,top:PAGE_HEAD_GAP,side:PAGE_HEAD_GAP}))
        if (geometry[key] !== undefined && (!Number.isInteger(geometry[key]) || geometry[key] < min || geometry[key] > max))
          throw Error('请输入 '+min+'–'+max+' px 的整数。');
      if (Object.keys(geometry).length) next.geometry = {...geometry};
    }
    if (entry.layers !== undefined) {
      const layers = normalizePageHeadLayers(entry.layers);
      if (layers.length) next.layers = layers;
    }
    if (Object.keys(next).length) pages[page] = next;
  }
  return {pages,images:normalizeWorkImages(value.images,pageHeadReferences(pages),{external:true})};
}

export function editPageHeadContent(current,id,group,value,assets=current?.images) {
  const entry = {...current?.pages[id]};
  if (value) entry[group] = value;
  else delete entry[group];
  const pages = {...current?.pages,[id]:entry};
  const references = pageHeadReferences(pages);
  const images = Object.fromEntries([...references].map(asset=>[asset,assets?.[asset]]));
  const next = normalizePageHeadContent({pages,images});
  return Object.keys(next.pages).length ? next : null;
}

export function putPageHeadArtImage(current,page,asset,ratio,replacing,createId=uniqueId) {
  const layers = current?.pages[page]?.layers ?? [];
  const {art,layer} = putArtImage({layers:layers.filter(item=>item.kind !== 'text'),images:current?.images ?? {}},
    asset,ratio,replacing,createId,{head:true});
  const mixed = replacing ? layers.map(item=>item.id === replacing ? layer : item) : [...layers,layer];
  return {content:editPageHeadContent(current,page,'layers',mixed,{...current?.images,...art.images}),layer};
}

export function replacePageHeadImage(current,id,asset,newId=uniqueId) {
  if (!asset) return editPageHeadContent(current,id,'image',null);
  const images = {...current?.images};
  const ref = Object.keys(images).find(key=>sameWorkImage(images[key],asset)) ?? newId();
  images[ref] ??= workImageEntry(asset,{ratio:validImageUrl(asset.image)&&asset.ratio});
  return editPageHeadContent(current,id,'image',{...current?.pages[id]?.image,asset:ref},images);
}

export const headContentFont = title=>title?.visible !== false && title?.fontSource === 'library' && title.text?.trim() ? title.font : undefined;
