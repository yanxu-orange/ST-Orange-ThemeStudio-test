import {avatarPaintPlan,withAvatarLayerStack} from './avatar-layer-order.mjs';
import {normalizeAvatarDecor,avatarDecorReferences} from './avatar-decor.mjs';
import {normalizeFooterText} from './footer-text.mjs';
import {normalizeAvatarPhoto} from './chat-avatar.mjs';
import {normalizeMetadata} from './chat-metadata.mjs';
import {fontFamily} from './font-library.mjs';
import {sharedFontId} from './shared-text.mjs';
import {imageBytes} from './send-icon-assets.mjs';
import {publicThemeUrl} from './theme-export-resources.mjs';

export const orderedAvatarImageSlot=(kind,id)=>'avatar-ordered-'+kind+'-'+id;

export const AVATAR_LAYOUT_TOKEN='--huijing-theme-avatar-layout-v1';
export const AVATAR_LAYOUT_ACTIVE='data-huijing-theme-avatar-layout';
export const avatarLayoutFallback='html:not(['+AVATAR_LAYOUT_ACTIVE+'])';

function encode(layout) {
  const bytes=new TextEncoder().encode(JSON.stringify(layout));
  let binary='';
  for(const byte of bytes)binary+=String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/u,'');
}

// Only ship visible layers. Hidden artwork, text and references stay in the
// editable file. Do this after CSS allocation so diagnostics keep saved ranks.
function visibleScene(decor) {
  if(!decor?.stack)return decor;
  const {layers,order}=avatarPaintPlan(decor);
  if(layers.length===order.length)return decor;
  const visible=new Set(layers.map(item=>item.id));
  const scene={art:decor.art.filter(item=>visible.has('art:'+item.id)),
    text:decor.text.filter(item=>visible.has('text:'+item.id))};
  const source=decor.attached;
  if(source){
    const keep=id=>visible.has('attached:'+id);
    const images=source.layers.filter(item=>keep(item.id));
    if(images.length){
      scene.attached={layers:images};
      if(source.pixels)scene.attached.pixels=Object.fromEntries(Object.entries(source.pixels).map(([role,map])=>
        [role,Object.fromEntries(Object.entries(map).filter(([id])=>keep(id)))]));
    }
  }
  return withAvatarLayerStack(scene,order.filter(id=>visible.has(id)));
}

export async function exportAvatarLayout(values,store,onLimit) {
  const scale=values.avatarScale;
  const decor=visibleScene(scale?.working.avatarDecor??values.avatarDecor);
  const metadata=scale?.working.metadata??values.metadata;
  const wide=values.bodyText?.flow==='wide';
  if(!wide&&!decor?.stack&&!metadata)return '';
  const font=sharedFontId(values.sharedText);
  const sources=[], refs=Object.create(null);
  async function exportLayers(layers,kind){
    return Promise.all(layers.map(async layer=>{
      if(layer.kind!=='image')return layer;
      const image=values.avatarDecorAssets.images[layer.asset], key=orderedAvatarImageSlot(kind,layer.id);
      const property='--huijing-avatar-source-'+sources.length;
      sources.push('');
      const index=sources.length-1;
      const url=await store.image(image,'头像区 · '+image.name,'local-image',false,{key,name:layer.name});
      sources[index]=property+':url("'+url+'")';
      const asset='image-'+index;
      refs[asset]=property;
      return {...layer,asset};
    }));
  }
  const scene=decor?.stack?{...decor,art:await exportLayers(decor.art,'art'),...decor.attached&&{
    attached:{...decor.attached,layers:await exportLayers(decor.attached.layers,'attached')},
  }}:undefined;
  for(const layer of decor?.text??[]){
    if(layer.inlineTitle?.fontSource==='library')await store.fontFace(layer.inlineTitle.font,fontFamily(layer.inlineTitle.font),values.fontRefs,'头像区同行标题');
    if(layer.fontSource==='library')await store.fontFace(layer.font,fontFamily(layer.font),values.fontRefs,'头像区装饰文字');
  }
  const layout={version:1,wide,decor:scene,metadata,refs,font,
    captions:metadata&&!decor?.stack?decor?.text:undefined,
    photos:scale?.working.avatarPhoto??values.avatarPhoto,width:scale?.width,textScale:scale?.textScale};
  const token=encode(layout);
  if(token.length>960000){onLimit?.('avatarDecor','头像区');return ''}
  return ':root{'+AVATAR_LAYOUT_TOKEN+':'+token+';'+sources.join(';')+'}';
}

export function readAvatarLayout(token) {
  if(typeof token!=='string'||token.length>960000||!/^[\w-]+$/u.test(token))return;
  try{
    const bytes=Uint8Array.from(atob(token.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
    const {version,wide,decor,metadata,photos,refs,font,width,textScale,captions}=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
    if(version!==1||typeof wide!=='boolean'||width!==undefined&&(!Number.isFinite(width)||width<1||width>2000||!['fixed','follow'].includes(textScale)))return;
    const scaled=width!==undefined;
    const scene=decor===undefined?undefined:normalizeAvatarDecor(decor,scaled);
    if(scene&&!scene.stack)return;
    const images=Object.create(null);
    for(const id of avatarDecorReferences(scene)){
      const property=refs?.[id];
      if(typeof property!=='string'||!/^--huijing-avatar-source-\d{1,3}$/u.test(property))return;
      images[id]=property;
    }
    return {wide,decor:scene,captions:captions===undefined?undefined:normalizeFooterText(captions,{avatar:true}),metadata:metadata===undefined?undefined:normalizeMetadata(metadata,scaled),
      images,photos:photos===undefined?undefined:normalizeAvatarPhoto(photos,scaled),
      font:typeof font==='string'?fontFamily(font):undefined,width,textScale};
  }catch{return undefined;}
}

export function avatarLayoutImage(value) {
  const match=/^url\((?:"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'|([^()\s]+))\)$/u.exec(value.trim());
  if(!match)return;
  const image=(match[1]??match[2]??match[3]).replace(/\\([0-9a-f]{1,6})(?:\r\n|[ \t\n\r\f])?|\\(.)/giu,(_,hex,char)=>{
    const point=parseInt(hex,16);
    return hex?String.fromCodePoint(point>0&&point<=0x10ffff?point:0xfffd):char;
  });
  if(image.startsWith('data:'))return imageBytes(image)?image:undefined;
  try{return publicThemeUrl(image);}catch{return undefined;}
}
