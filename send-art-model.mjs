import {imageSizeStyle,validateImageSizing} from './image-sizing.mjs';
import {isOrnamentDivider,SHAPE_DEFAULTS,SHAPE_KEYS,SHAPE_NAMES,validateShapeSettings} from './shape-assets.mjs';
import {normalizeWorkImages} from './send-icon-assets.mjs';
import {uniqueId} from './unique-id.mjs';

export const ART_LIMIT = 20;
export const ART_SHAPES = SHAPE_NAMES;
const record = value=>!!value && typeof value === 'object' && !Array.isArray(value);
const idOkay = id=>typeof id === 'string' && /^[\w-]{1,80}$/u.test(id) && !Object.hasOwn(Object.prototype,id);
const nameOkay = name=>typeof name === 'string' && name.trim() && name.length <= 80 && !/[\u0000-\u001f\u007f]/u.test(name);
const inRange = (value,min,max)=>Number.isFinite(value) && value >= min && value <= max;
const axis = (value,options)=>options.includes(value);
const common = ['id','kind','name','width','widthUnit','side','vertical','x','y','offsetUnit','rotation','opacity'];
const shapeFields = [...common,'visible',...SHAPE_KEYS];
const imageFields = [...common,'visible','asset','cover','imageSizing'];
const fallbackArtwork = {width:90,widthUnit:'px',side:'right',vertical:'bottom',x:8,y:8,offsetUnit:'px',rotation:0,opacity:80};
export const unitCss = unit=>unit === 'percent' ? '%' : 'px';

export function normalizeArtLayer(layer,{head=false,attached=false}={}) {
  const wide = attached ? 20000 : 500;
  const minOffset = attached ? -20000 : -300, maxOffset = attached ? 20000 : 600;
  if (!record(layer) || !idOkay(layer.id) || !nameOkay(layer.name) || !['image','shape'].includes(layer.kind) ||
      Object.keys(layer).some(key=>!(layer.kind === 'image' ? imageFields : shapeFields).includes(key)) ||
      layer.visible !== undefined && typeof layer.visible !== 'boolean' ||
      !axis(layer.widthUnit,['px','percent']) || !axis(layer.offsetUnit,['px','percent']) ||
      !axis(layer.side,['left','right']) || !axis(layer.vertical,['top','bottom']) ||
      !inRange(layer.width,attached && layer.widthUnit === 'px' ? .01 : 1,layer.widthUnit === 'px' ? wide : 500) ||
      !inRange(layer.x,layer.offsetUnit === 'px' ? minOffset : -300,layer.offsetUnit === 'px' ? maxOffset : 600) ||
      !inRange(layer.y,layer.offsetUnit === 'px' ? minOffset : -300,layer.offsetUnit === 'px' ? maxOffset : 600) ||
      !inRange(layer.rotation,-180,180) || !inRange(layer.opacity,0,100)) throw Error('装饰图层的名称、位置或大小无效。');
  const out = Object.fromEntries(common.map(key=>[key,layer[key]]));
  out.name = layer.name.trim();
  if (layer.visible === false) out.visible = false;
  if (layer.kind === 'shape') {
    if (!Object.hasOwn(ART_SHAPES,layer.shape) || !head && layer.heightUnit !== 'px') throw Error('图形类型或高度单位无效。');
    return {...out,...validateShapeSettings(layer,{limit:wide})};
  }
  if (!idOkay(layer.asset) || typeof layer.cover !== 'boolean') throw Error('装饰的图片来源无效。');
  const imageSizing = validateImageSizing(layer.imageSizing,{limit:layer.imageSizing?.heightUnit === 'px' ? wide : 500,
    min:attached && layer.imageSizing?.heightUnit === 'px' ? .01 : 1});
  if (imageSizing.mode !== 'manual') throw Error('铺满和手动尺寸需要分别设置。');
  return {...out,asset:layer.asset,cover:layer.cover,imageSizing};
}

export function normalizeSendArt(value,{area,head,attached}={}) {
  if (!record(value) || Object.keys(value).length !== 2 || !Array.isArray(value.layers) || value.layers.length > ART_LIMIT)
    throw Error('每个区域最多支持 20 个装饰图层。');
  const layers = value.layers.map(layer=>{
    if (!area || !record(layer)) return normalizeArtLayer(layer,{head});
    const {scope,...art} = layer;
    if (!axis(scope,['both','ai','user'])) throw Error('装饰的应用范围无效。');
    return {...normalizeArtLayer(art,{attached}),scope};
  });
  if (new Set(layers.map(layer=>layer.id)).size !== layers.length) throw Error('装饰图层有重复的编号。');
  const references = new Set(layers.filter(layer=>layer.kind === 'image').map(layer=>layer.asset));
  return {layers,images:normalizeWorkImages(value.images,references)};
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

export function putArtImage(current,picture,ratio,replacing,createId = uniqueId,{area,head,attached}={}) {
  const images = {...current?.images};
  const asset = Object.keys(images).find(id=>images[id].image === picture.image) ?? createId();
  images[asset] ??= {name:picture.name,image:picture.image};
  const previous = current?.layers.find(layer=>layer.id === replacing && layer.kind === 'image');
  if (replacing && !previous) throw Error('当前图片图层已经不存在。');
  if (previous?.asset === asset) return {art:current,layer:previous};
  const layer = previous ? {...previous,asset,imageSizing:{...previous.imageSizing,
    ratio:previous.imageSizing.lockRatio ? ratio : previous.imageSizing.ratio}} : {
    ...fallbackArtwork,x:0,y:0,id:createId(),kind:'image',name:picture.name,asset,cover:false,
    imageSizing:{mode:'manual',fit:'contain',height:Math.max(1,Math.min(500,90/ratio)),heightUnit:'px',ratio,
      driver:'width',lockRatio:true,focalX:50,focalY:50},
  };
  if (area && !previous) Object.assign(layer,{scope:'both',side:'left',vertical:'top'});
  if (head && !previous) Object.assign(layer,{side:'left',vertical:'top'});
  const art = reshapeArt(current,layers=>replacing ? layers.map(item=>item.id === replacing ? layer : item) : [...layers,layer],images,{area,head,attached});
  return {art,layer};
}

export function artDimensions(layer) {
  if (layer.kind === 'shape') return {width:layer.width+unitCss(layer.widthUnit),height:layer.height+unitCss(layer.heightUnit),objectFit:'fill'};
  return imageSizeStyle(layer.cover ? {...layer,imageSizing:{...layer.imageSizing,mode:'cover'}} : layer);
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
