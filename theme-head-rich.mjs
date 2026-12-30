// An enhanced header replaces one complete paint plane, preserving image/text stacking.
// The standalone CSS remains active until the editor's real header has been mounted.
import {createPageHeadContentPaint,homeHeadOverlayCss,sharedHeadMusicCss} from './page-head-content-paint.mjs';
import {normalizePageHeadContent,PAGE_HEAD_HOSTS,pageWorkshopTitle} from './page-head-content.mjs';
import {normalizeSharedTitles} from './shared-titles.mjs';
import {fontFamily} from './font-library.mjs';
import {avatarLayoutImage} from './theme-avatar-layout.mjs';

export const HEAD_RICH_TOKEN='--huijing-theme-head-rich-v1';
const property=id=>'--huijing-head-rich-source-'+id;
const limit=960000;
const drawable=layer=>layer.visible!==false&&(layer.kind==='text'?layer.text.trim():layer.opacity>0);
const enhanced=layer=>layer.kind==='text'&&(layer.inlineTitle||layer.scriptMarkup||layer.paragraphGap!==undefined);
const parsed=new WeakSet();

export async function exportHeadRich(values,store,onLimit){
  const source=values.pageHeadContent;
  const pages={},defaults={},assets=[];
  for(const [page,entry] of Object.entries(source?.pages??{})){
    const layers=entry.layers?.filter(drawable);
    if(!layers?.some(enhanced))continue;
    const next=pages[page]={layers:[]};
    for(const name of ['geometry','placement','titleDisplay'])if(entry[name])next[name]=entry[name];
    if(pageWorkshopTitle(entry,page)){
      next.title=entry.title;
      const local=values.pageAppearance?.[page]?.titles;
      const titles=local?.mode==='custom'?(local.inherit?{...values.sharedTitles,...local.values}:local.values):values.sharedTitles;
      if(titles)defaults[page]=titles;
    }
    const add=(id,key,name)=>{
      const index='h'+assets.length;
      assets.push({index,asset:source.images[id],key,name});
      return index;
    };
    if(entry.image&&entry.image.visible!==false)
      next.image={...entry.image,asset:add(entry.image.asset,'page-head-'+page+'-primary','顶部主图')};
    for(const layer of layers){
      const {bundle,name,...copy}=layer;
      if(layer.kind!=='text')copy.name='装饰';
      if(layer.kind==='image')copy.asset=add(layer.asset,'pageHeadContent-'+page+'-layer-'+layer.id,name);
      next.layers.push(copy);
    }
  }
  if(!Object.keys(pages).length)return '';
  const bytes=new TextEncoder().encode(JSON.stringify({version:1,pages,defaults}));
  if(bytes.length>limit*3/4){onLimit?.('pageHeadContent','页头');return ''}
  let raw='';
  for(let i=0;i<bytes.length;i+=8192)raw+=String.fromCharCode(...bytes.subarray(i,i+8192));
  const declarations=[HEAD_RICH_TOKEN+':'+btoa(raw).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')];
  for(const {index,asset,key,name} of assets){
    const ref=await store.image(asset,'页头装饰','local-image',false,{key,name});
    declarations.push(property(index)+':url("'+ref+'")');
  }
  for(const {layers} of Object.values(pages))for(const layer of layers){
    const title=layer.inlineTitle;
    if(title?.fontSource==='library')await store.fontFace(title.font,fontFamily(title.font),values.fontRefs,'页头同行标题');
  }
  return ':root{'+declarations.join(';')+'}';
}

export function readHeadRich(roots){
  const token=roots?.get(HEAD_RICH_TOKEN);
  if(typeof token!=='string'||token.length>limit||!/^[-\w]+$/.test(token))return;
  try{
    const bytes=Uint8Array.from(atob(token.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
    const {version,pages,defaults}=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
    if(version!==1||!Object.keys(pages).length)return;
    const images={},pageAppearance={};
    let count=0;
    // No URLs or CSS property names from the payload. Only sequential image
    // keys are permitted. Resolve their actual values after quick overrides.
    function image(id){
      if(id!=='h'+count++||!roots.has(property(id)))throw Error('页头图片引用无效。');
      images[id]={image:'https://example.org/placeholder.png',name:'页头图片'};
    }
    for(const [page,entry] of Object.entries(pages)){
      if(!Object.hasOwn(PAGE_HEAD_HOSTS,page)||!Array.isArray(entry.layers)||entry.layers.length>40)return;
      if(entry.image)image(entry.image.asset);
      for(const layer of entry.layers)if(layer.kind==='image')image(layer.asset);
      if(defaults?.[page])pageAppearance[page]={titles:{mode:'custom',values:normalizeSharedTitles(defaults[page])}};
    }
    const safe=normalizePageHeadContent({pages,images});
    if(Object.values(safe.pages).some(entry=>!entry.layers?.some(enhanced)||entry.layers.some(layer=>!drawable(layer))))return;
    const data={pages:safe.pages,refs:Object.keys(images),pageAppearance};
    parsed.add(data);
    return data;
  }catch{return undefined;}
}

export function createHeadRich(document){
  let paint,style,current,content;
  const refresh=()=>paint(content,current);
  return data=>{
    if(!parsed.has(data)||!document.defaultView.CSS?.supports('selector(:has(> span))'))data=undefined;
    const images={};
    if(data?.refs.length){
      const css=document.defaultView.getComputedStyle(document.documentElement);
      for(const id of data.refs){
        const image=avatarLayoutImage(css.getPropertyValue(property(id)));
        if(!image){data=undefined;break;}
        images[id]={image,name:'页头图片'};
      }
    }
    if(current===data&&(!data||data.refs.every(id=>content.images[id].image===images[id].image)))return;
    current=data;
    content=data?{pages:data.pages,images}:undefined;
    if(data){
      paint??=createPageHeadContentPaint(document,refresh);
      if(!style){
        style=document.createElement('style');
        style.textContent=homeHeadOverlayCss('html')+sharedHeadMusicCss;
        document.head.append(style);
      }
    }else{style?.remove();style=undefined;}
    refresh();
  };
}
