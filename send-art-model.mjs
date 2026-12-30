import {paperHeight} from './illustration-paper.mjs';
import {offsetLimit} from './art-position.mjs';
import {imageSizeStyle,validateImageSizing} from './image-sizing.mjs';
import {validImageUrl} from './image-sources.mjs';
import {isOrnamentDivider,SHAPE_DEFAULTS,SHAPE_KEYS,SHAPE_NAMES,validateShapeSettings} from './shape-assets.mjs';
import {imageBytes,normalizeWorkImages,sameWorkImage,workImageEntry} from './send-icon-assets.mjs';
import {uniqueId} from './unique-id.mjs';

export const ART_LIMIT = 20;
export const ART_SHAPES = SHAPE_NAMES;
const record = value=>!!value && typeof value === 'object' && !Array.isArray(value);
const idOkay = id=>typeof id === 'string' && /^[\w-]{1,80}$/u.test(id) && !Object.hasOwn(Object.prototype,id);
export const nameOkay = name=>typeof name === 'string' && name.trim() && name.length <= 80 && !/[\u0000-\u001f\u007f]/u.test(name);
const inRange = (value,min,max)=>Number.isFinite(value) && value >= min && value <= max;
const axis = (value,options)=>options.includes(value);
export function layerBundle(bundle) {
  if (!idOkay(bundle?.id) || !nameOkay(bundle.name)) throw Error('组合名称或编号无效。');
  return {id:bundle.id,name:bundle.name.trim()};
}
const common = ['id','kind','name','width','widthUnit','side','vertical','x','y','offsetUnit','rotation','opacity'];
const shapeFields = [...common,'bundle','visible','flipX',...SHAPE_KEYS];
const imageFields = [...common,'bundle','visible','flipX','asset','crop','cover','imageSizing','extendToBody'];
const fallbackArtwork = {width:90,widthUnit:'px',side:'right',vertical:'bottom',x:-8,y:-8,offsetUnit:'px',rotation:0,opacity:80};
export const unitCss = unit=>unit === 'percent' ? '%' : 'px';

export function normalizeArtLayer(layer,{head=false,attached=false,avatarIndependent=false}={}) {
  const wide = attached ? 20000 : 500;

  if (!record(layer) || !idOkay(layer.id) || !nameOkay(layer.name) || !['image','shape'].includes(layer.kind) ||
      Object.keys(layer).some(key=>!(layer.kind === 'image' ? imageFields : shapeFields).includes(key)) ||
      layer.flipX !== undefined && typeof layer.flipX !== 'boolean' ||
      layer.visible !== undefined && typeof layer.visible !== 'boolean' ||
      !axis(layer.widthUnit,['px','percent']) || !axis(layer.offsetUnit,['px','percent']) ||
      !axis(layer.side,['left','center','right']) || !axis(layer.vertical,['top','center','bottom']) ||
      !inRange(layer.width,attached && layer.widthUnit === 'px' ? .01 : 1,layer.widthUnit === 'px' ? wide : 500) ||
      !inRange(layer.x,-offsetLimit(layer),offsetLimit(layer)) ||
      !inRange(layer.y,-offsetLimit(layer),offsetLimit(layer)) ||
      !inRange(layer.rotation,-180,180) || !inRange(layer.opacity,0,100)) throw Error('装饰图层的名称、位置或大小无效。');
  const out = Object.fromEntries(common.map(key=>[key,layer[key]]));
  out.name = layer.name.trim();
  if (layer.bundle !== undefined) out.bundle = layerBundle(layer.bundle);
  if (layer.visible === false) out.visible = false;
  if (layer.flipX === true) out.flipX = true;
  if (layer.kind === 'shape') {
    if (!Object.hasOwn(ART_SHAPES,layer.shape) || !head && layer.heightUnit !== 'px') throw Error('图形类型或高度单位无效。');
    return {...out,...validateShapeSettings(layer,{limit:wide})};
  }
  if(layer.extendToBody!==undefined&&(!avatarIndependent||typeof layer.extendToBody!=='boolean'))throw Error('只有头像区的装饰图片可延伸到正文。');
  if (!idOkay(layer.asset) || typeof layer.cover !== 'boolean') throw Error('装饰的图片来源无效。');
  const imageSizing = validateImageSizing(layer.imageSizing,{limit:layer.imageSizing?.heightUnit === 'px' ? wide : 500,
    min:attached && layer.imageSizing?.heightUnit === 'px' ? .01 : 1});
  if (imageSizing.mode !== 'manual') throw Error('铺满和手动尺寸需要分别设置。');
  if(layer.crop!==undefined){
    const c=layer.crop;
    if(!record(c)||!imageBytes(c.source)||!inRange(c.x,0,1)||!inRange(c.y,0,1)||
      !inRange(c.width,1e-10,1)||!inRange(c.height,1e-10,1)||c.x+c.width>1.0000001||c.y+c.height>1.0000001)
      throw Error('图片裁剪范围或原图无效。');
    out.crop={source:c.source,x:c.x,y:c.y,width:c.width,height:c.height};
  }
  return {...out,asset:layer.asset,cover:layer.cover,imageSizing,...layer.extendToBody&&{extendToBody:true}};
}

export function normalizeSendArt(value,{area,head,attached}={}) {
  if (!record(value) || Object.keys(value).length !== 2 || !Array.isArray(value.layers) || value.layers.length > ART_LIMIT)
    throw Error('每个区域最多支持 20 个装饰图层。');
  const layers = value.layers.map(layer=>{
    if (!area || !record(layer)) return normalizeArtLayer(layer,{head});
    const {scope,...art} = layer;
    if (!axis(scope,['both','ai','user'])) throw Error('装饰的应用范围无效。');
    return {...normalizeArtLayer(art,{attached,avatarIndependent:area==='avatar'&&!attached}),scope};
  });
  if (new Set(layers.map(layer=>layer.id)).size !== layers.length) throw Error('装饰图层有重复的编号。');
  const references = new Set(layers.filter(layer=>layer.kind === 'image').map(layer=>layer.asset));
  return {layers,images:normalizeWorkImages(value.images,references,{external:true})};
}

export function reshapeArt(current,change,images = current?.images ?? {},options) {
  const layers = change([...(current?.layers ?? [])]);
  const used = new Set(layers.filter(layer=>layer.kind === 'image').map(layer=>layer.asset));
  images = Object.fromEntries(Object.entries(images).filter(([id])=>used.has(id)));
  return layers.length ? normalizeSendArt({layers,images},options) : null;
}

export function createShapeLayer(shape,createId = uniqueId) {
  if (!Object.hasOwn(ART_SHAPES,shape)) throw Error('找不到该形状。');
  if (isOrnamentDivider(shape)) return {...fallbackArtwork,...SHAPE_DEFAULTS,id:createId(),kind:'shape',name:ART_SHAPES[shape],shape,
    width:100,widthUnit:'percent',height:16,side:'left',x:0,y:0,color:'#d2dbeb',color2:'#93a3cd'};
  const height = ['line','dashed','dotted'].includes(shape) ? 2 : shape === 'wave' ? 12 : 42;
  return {...fallbackArtwork,...SHAPE_DEFAULTS,id:createId(),kind:'shape',shape,name:ART_SHAPES[shape],height};
}

export function putArtImage(current,picture,ratio,replacing,createId = uniqueId,{area,head,attached,avatarBox}={}) {
  const images = {...current?.images};
  const asset = Object.keys(images).find(id=>sameWorkImage(images[id],picture)) ?? createId();
  images[asset] ??= workImageEntry(picture,{ratio:picture.ratio});
  const previous = current?.layers.find(layer=>layer.id === replacing && layer.kind === 'image');
  if (replacing && !previous) throw Error('当前图片图层已经不存在。');
  if (previous?.asset === asset && !previous.crop && !picture.crop) return {art:current,layer:previous};
  // Auto-generated duplicate labels follow a new image. Keep a user's layer title.
  const oldName=previous && images[previous.asset]?.name;
  const suffix=previous?.name.match(/(?: 副本|（[0-9]+）)+$/u)?.[0];
  const automatic=oldName && (previous.name===oldName || suffix &&
    previous.name.slice(0,-suffix.length)===oldName.slice(0,80-suffix.length).replace(/[\uD800-\uDBFF]$/u,''));
  const name=previous && (!automatic || picture.crop || previous.asset===asset) ? previous.name : images[asset].name;
  const width = attached ? Math.max(1,Math.min(fallbackArtwork.width,avatarBox?.width ?? 48,(avatarBox?.height ?? 48)*ratio)) : fallbackArtwork.width;
  const layer = previous ? {...previous,asset,name,imageSizing:{...previous.imageSizing,
    ratio:previous.imageSizing.lockRatio && !validImageUrl(images[previous.asset]?.image) ? ratio : previous.imageSizing.ratio}} : {
    ...fallbackArtwork,x:0,y:0,id:createId(),kind:'image',name,asset,width,cover:false,
    imageSizing:{mode:'manual',fit:'contain',height:Math.max(1,Math.min(500,width/ratio)),heightUnit:'px',ratio,
      driver:'width',lockRatio:true,focalX:50,focalY:50},
  };
  // A replacement starts a new source. Only an explicit crop carries its original across.
  delete layer.crop;
  if(picture.crop)layer.crop=picture.crop;
  if(picture.crop||previous?.crop)layer.imageSizing.ratio=ratio;
  if (area && !previous) Object.assign(layer,{scope:'both',side:'left',vertical:'top'});
  if (head && !previous) Object.assign(layer,{side:'left',vertical:'top'});
  const art = reshapeArt(current,layers=>replacing ? layers.map(item=>item.id === replacing ? layer : item) : [...layers,layer],images,{area,head,attached});
  return {art,layer};
}

export function artDimensions(layer) {
  if (layer.kind === 'shape') return {width:layer.width+unitCss(layer.widthUnit),height:layer.height+unitCss(layer.heightUnit),objectFit:'fill'};
  const style=imageSizeStyle(layer.cover ? {...layer,imageSizing:{...layer.imageSizing,mode:'cover'}} : layer);
  style.height=paperHeight(layer,style.height);
  return style;
}

export function moveArtLayer(layers,id,direction) {
  const from = layers.findIndex(layer=>layer.id === id);
  if (from < 0 || !['up','down','top','bottom'].includes(direction)) return layers;
  const to = direction === 'top' ? layers.length-1 : direction === 'bottom' ? 0
    : Math.min(layers.length-1,Math.max(0,from+(direction === 'up' ? 1 : -1)));
  if (to === from) return layers;
  const next = [...layers];
  next.splice(to,0,next.splice(from,1)[0]);
  return next;
}
