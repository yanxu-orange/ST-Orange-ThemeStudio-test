import {decodeImageBlob,inspectImageBlob,MAX_UPLOAD_BYTES,MAX_UPLOAD_PIXELS,verifyDecodedImage} from './image-processing.mjs';
import {publicThemeUrl,themeCssString} from './theme-export-resources.mjs';
import {uniqueId} from './unique-id.mjs';
import {WEATHER_PROPERTY} from './wallpaper-weather.mjs';

const imageTypes={'image/png':'png','image/jpeg':'jpg','image/webp':'webp','image/gif':'gif'};
const fileName=value=>typeof value==='string' && value.length<=240 && /^[^\\/:*?"<>|\u0000-\u001f]+\.(?:png|jpe?g|webp|gif|avif|bmp)$/iu.test(value);
const trimName=value=>String(value??'').trim().slice(0,160);
const sourceUrl=value=>'url('+themeCssString(value)+')';
const bgTarget='html:root body #bg1#bg1';
const chatTarget='html:root body #sheld > #chat#chat';

export function normalizeQuickWallpaper(value) {
  if(value?.kind==='native')return {kind:'native'};
  if(['tavern','local'].includes(value?.kind)&&fileName(value.file))
    return {kind:value.kind,file:value.file,name:trimName(value.name)||value.file};
  if(value?.kind==='remote'){
    try {
      const url=publicThemeUrl(value.url);
      return new URL(url).protocol==='https:' ? {kind:'remote',url} : null;
    } catch {}
  }
  return null;
}

export function tavernBackgroundPath(file){
  return fileName(file)?'/backgrounds/'+encodeURIComponent(file):'';
}

export function quickWallpaperSelection(locked,chosen,authored=false) {
  if(locked)return {kind:'locked'};
  if(chosen?.kind==='native')return {kind:'native'};
  if(chosen)return {kind:'theme',chosen};
  return {kind:authored?'authored':'native'};
}

function cssImageUrl(value){
  const m=/^url\(\s*(?:"([^"]+)"|'([^']+)'|([^\s()]+))\s*\)$/iu.exec(typeof value==='string'?value.trim():'');
  return m?.[1]??m?.[2]??m?.[3]??'';
}

function nativeWallpaperImage(value,base){
  const source=cssImageUrl(value);
  if(!source)return '';
  try {
    const url=new URL(source,base);
    return ['http:','https:'].includes(url.protocol) && !url.username && !url.password ? url.href : '';
  }catch{return '';}
}

export function createQuickWallpaper(document,{change}={}) {
  const view=document.defaultView,style=document.createElement('style');
  style.dataset.huijingQuickWallpaper='';
  document.head.append(style);
  const context=()=>view.SillyTavern?.getContext?.();
  const bg=()=>document.getElementById('bg1');
  const compact=view.matchMedia?.('(max-width: 700px)');
  let scheduled=false,connected;
  let selection={kind:'native'},forced=false,foreground=false;
  const schedule=()=>{
    if(scheduled)return;
    scheduled=true;view.queueMicrotask(()=>{scheduled=false;change?.()});
  };
  const connect=()=>{
    const host=context();
    if(host?.eventSource && host.eventSource!==connected){
      connected=host.eventSource;
      if(host.eventTypes?.CHAT_CHANGED)connected.on(host.eventTypes.CHAT_CHANGED,schedule);
    }
  };
  const native=bg();
  if(native)new view.MutationObserver(schedule).observe(native,{attributes:true,attributeFilter:['style']});
  compact?.addEventListener('change',schedule);
  connect();

  function render(theme,chosen){
    connect();
    const wall=bg(),chat=document.getElementById('chat'),locked=!!context()?.chatMetadata?.custom_background;
    if(!theme||!wall){style.textContent='';selection={kind:locked?'locked':'native'};forced=foreground=false;return;}
    const sheet=style.sheet;
    if(sheet)sheet.disabled=true;
    const base=wall.style.backgroundImage;
    const effective=view.getComputedStyle(wall).backgroundImage;
    const chatImage=chat&&view.getComputedStyle(chat).backgroundImage;
    if(sheet)sheet.disabled=false;
    const chatAuthored=!!chat && (theme.wallpaper?.layer==='chat' || /url\((?!["']?data:image\/svg\+xml)/iu.test(chatImage||''));
    const currentImage=nativeWallpaperImage(effective,document.baseURI),nativeImage=nativeWallpaperImage(base,document.baseURI);
    const authored=chatAuthored||!!currentImage&&currentImage!==nativeImage;
    const choice=normalizeQuickWallpaper(chosen);
    const chatSource=[...(chatImage||'').matchAll(/url\(\s*(?:"[^"]+"|'[^']+'|[^\s()]+)\s*\)/giu)].map(x=>nativeWallpaperImage(x[0],document.baseURI)).find(Boolean);
    const authoredUrl=chatSource||(currentImage&&currentImage!==nativeImage?currentImage:'');
    selection={...quickWallpaperSelection(locked,choice,authored),...(authoredUrl?{authoredUrl}:{}),...(nativeImage?{nativeUrl:nativeImage}:{})};
    forced=Boolean(choice||locked);
    const source=selection.chosen;
    const url=source?(source.kind==='remote'?source.url:tavernBackgroundPath(source.file)):nativeWallpaperImage(base,document.baseURI);
    foreground=!!(url && (source || locked) && (compact?.matches || chatAuthored));
    const sizing=';background-size:cover!important;background-position:center!important;background-repeat:no-repeat!important';
    const css=forced ? [
      bgTarget+'{background-image:'+(url?sourceUrl(url):'none')+'!important'+(source?sizing:'')+'}',
      foreground ? chatTarget+'{background-image:var('+WEATHER_PROPERTY+',none),'+sourceUrl(url)+'!important'+sizing+'}' :
        chatAuthored?chatTarget+'{background-image:none!important;background-color:transparent!important}':'',
    ].join('\n'):'';
    if(style.textContent!==css)style.textContent=css;
  }
  async function backgrounds(){
    const host=context();
    if(!host?.getRequestHeaders)throw Error('酒馆背景暂时无法读取。');
    const response=await view.fetch('/api/backgrounds/all',{method:'POST',headers:host.getRequestHeaders(),body:'{}'});
    if(!response.ok)throw Error('酒馆背景暂时无法读取。');
    const data=await response.json();
    return [...new Set((data.images??[]).map(x=>typeof x==='string'?x:x?.filename).filter(fileName))];
  }
  async function upload(file,active){
    const host=context();
    if(!host?.getRequestHeaders)throw Error('酒馆图片上传暂时不可用。');
    if(!file?.size||file.size>MAX_UPLOAD_BYTES)throw Error('请选择 16 MiB 以内的图片。');
    const info=await inspectImageBlob(file);
    if(info.width*info.height>MAX_UPLOAD_PIXELS)throw Error('图片不得超过 1600 万像素。');
    const decoded=await decodeImageBlob(file);
    try{verifyDecodedImage(decoded);}finally{decoded.close?.();}
    if(!active())return;
    const data=new view.FormData();
    data.append('avatar',file,'huijing-wallpaper-'+uniqueId()+'.'+imageTypes[info.mime]);
    const response=await view.fetch('/api/backgrounds/upload',{method:'POST',headers:host.getRequestHeaders({omitContentType:true}),body:data});
    const saved=response.ok&&await response.text();
    if(!fileName(saved))throw Error('上传失败，当前壁纸未更改。');
    return {kind:'local',file:saved,name:trimName(file.name)};
  }
  return {render,backgrounds,upload,status:()=>selection,overridesSurface:()=>forced,weatherLayer:()=>foreground?'chat':'native'};
}
