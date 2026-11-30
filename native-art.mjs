import {ASSETS,assetUrl} from './catalog.mjs';
import {validImage} from './layers.mjs';
import {ICON_STYLE_FIELDS,builtinIconUrl,validateIconStyle} from './icon-style.mjs';

export const NATIVE_ART_FIELDS=['mode','source','imageSize',...ICON_STYLE_FIELDS];
export const NATIVE_IMAGE_DIMENSIONS=['imageWidth','imageHeight'];
export const NATIVE_ART_MODES=['default','text','image','icon'];

function dimension(value,min,max){
  if(!Number.isFinite(value)||value<min||value>max)throw Error('原生素材尺寸超出范围');
}

export function validateNativeArt(item,{rectangular=false,max=120}={}){
  if(item.imageSize!==undefined)dimension(item.imageSize,8,max);
  if(rectangular)for(const key of NATIVE_IMAGE_DIMENSIONS)if(item[key]!==undefined)dimension(item[key],8,max);
  validateIconStyle(item);
  const source=item.source;
  if(source==null)return;
  if(typeof source!=='object'||Array.isArray(source)||Object.keys(source).some(key=>!['kind','asset','image'].includes(key)))throw Error('原生素材字段无效');
  if(source.kind==='asset'){
    if(!Object.hasOwn(ASSETS,source.asset)||source.image!=='')throw Error('原生图标素材无效');
  }else if(source.kind!=='custom'||source.asset!==''||!validImage(source.image))throw Error('原生图标图片无效');
}

export function validateStatArt(value){
  if(value==null)return;
  if(typeof value!=='object'||Array.isArray(value)||Object.keys(value).some(key=>key!=='textGap'&&!NATIVE_ART_FIELDS.includes(key))||
    !['image','icon'].includes(value.mode))throw Error('统计前图案设置无效');
  validateNativeArt(value,{max:40});
  if(value.textGap!==undefined&&(!Number.isFinite(value.textGap)||value.textGap<0||value.textGap>40))throw Error('统计前图案间距超出范围');
}

export function nativeImageUrl(source){return source?.kind==='asset'?assetUrl(source.asset):source?.kind==='custom'?source.image:'';}
export const nativeIconUrl=value=>builtinIconUrl(value)||nativeImageUrl(value.source);

export function effectiveNativeMode(value){
  if(value.mode==='icon'&&nativeIconUrl(value))return 'icon';
  if(value.mode==='image'&&nativeImageUrl(value.source))return 'image';
  return value.mode==='text'&&value.text?.trim()?'text':'default';
}

export function nativeArtDimensions(value,fallback=23,mode=effectiveNativeMode(value)){
  const size=mode==='icon'?value.size||value.imageSize||fallback:value.imageSize||fallback;
  return mode==='image'?{width:value.imageWidth??size,height:value.imageHeight??size}:{width:size,height:size};
}

export const hasNativeArt=value=>!!value&&['image','icon'].includes(effectiveNativeMode(value));
export const nativeArtField=value=>value.mode==='icon'&&value.icon?'icon':'source.'+(value.source.kind==='asset'?'asset':'image');
export const STAT_ART_SIZE=14;
const STAT_ART_GAP=4;
export const STAT_ART_TEXT_PADDING='--otl-stat-art-text-padding';
export const statArtworkPadding=(art,width)=>width+(art.textGap??STAT_ART_GAP);
