// Validated, portable player skins shared by both workbenches.
globalThis.huijingComponentMusic=(()=>{
const componentPartBounds=(n,min,max)=>Math.max(min,Math.min(max,n));
const canBindMusic=l=>['text','textbox','shape','image'].includes(l.kind);
const isMusicAction=action=>['music-prev','music-toggle','music-next','music-order','music-lyrics','music-list'].includes(action);
const layerTypes={text:'固定文字',textbox:'文本框',shape:'图形',line:'线条',image:'图像',audio:'音乐播放器'};
const paperChoice=(v,items,f)=>items.some(i=>i[0]===v)?v:f;
const paperNum=(v,a,b,f)=>v!=null&&Number.isFinite(Number(v))?Math.max(a,Math.min(b,Number(v))):f;
const paperTone=(v,f)=>/^#[a-f0-9]{6}$/i.test(v||'')?v:f;
const textFaces=[['sans'],['serif'],['mono'],['web']];
function safeImageLink(value){
 try{const url=new URL(value);return url.protocol==='https:'&&!url.username&&!url.password?url.href:''}catch{return ''}
}
function cleanScriptRuns(value,length){
 if(!Array.isArray(value))return [];
 const out=[];
 for(const r of value.slice(0,128).filter(r=>r&&Number.isInteger(r.start)&&Number.isInteger(r.end)&&
  r.start>=0&&r.end>r.start&&r.end<=length&&['sup','sub'].includes(r.kind)).sort((a,b)=>a.start-b.start)){
  const previous=out.at(-1);
  if(!previous||r.start>=previous.end)out.push({start:r.start,end:r.end,kind:r.kind});
 }
 return out;
}
const titleLayouts=[['block','独立成行'],['inline','同行']];
function cleanTitleStyle(v){
 return {
  ...(v.titleLayout?{titleLayout:paperChoice(v.titleLayout,titleLayouts,'inline')}:{}),
  ...(v.titleFont?{titleFont:paperChoice(v.titleFont,textFaces,'sans')}:{}),
  ...(v.titleSize!=null?{titleSize:paperNum(v.titleSize,9,52,14)}:{}),
  ...(v.titleColor?{titleColor:paperTone(v.titleColor,'#352f2d')}:{}),
  ...(v.titleGap!=null?{titleGap:paperNum(v.titleGap,0,60,4)}:{})
 };
}
const graphicFillChoices=[['solid','纯色'],['gradient','线性渐变'],['none','无填充']];
const graphicEdgeChoices=[['none','无边框'],['solid','实线'],['dashed','虚线'],['dotted','点线']];
const graphicShadowChoices=[['none','无'],['left','向左'],['right','向右'],['down','向下'],['around','四周'],['custom','自定义']];
const graphicNumbers={
 shapeFillOpacity:[0,100,100],shapeGradientAngle:[0,360,135],shapeBorderWidth:[0,24,0],shapeOpacity:[0,100,100],shapeRadius:[0,48,8],
 shapeShadowX:[-48,48,0],shapeShadowY:[-48,48,4],shapeShadowBlur:[0,48,12],shapeShadowOpacity:[0,100,20]
};
const graphicColors=['shapeGradientEnd','shapeBorderColor','shapeShadowColor'];
const graphicChoices={shapeFill:graphicFillChoices.map(([v])=>v),shapeBorderStyle:graphicEdgeChoices.map(([v])=>v),shapeShadow:graphicShadowChoices.map(([v])=>v)};
const componentSkinFormat='huijing-component-skin';
const componentSkinLimit=12_000_000;
const componentSkinNumbers={...graphicNumbers,stroke:[1,24,2],x:[-100,100,0],y:[-100,100,0],w:[1,200,30],h:[1,200,20],size:[9,52,15],rotation:[-180,180,0],audioGap:[0,32,8],audioRadius:[0,64,0],lineHeight:[1,3,1.6],paragraphGap:[0,60,0],firstIndent:[0,6,0],boxPadding:[0,48,0],boxHeight:[20,2400,120],boxRadius:[0,48,8],boxBorderWidth:[0,20,1]};
const componentSkinChoices={...graphicChoices,form:['round','rect','square','triangle','ellipse','stamp'],mask:['','rounded','circle'],fit:['contain','cover'],align:['left','center','right'],font:['','serif','sans','mono','web'],boxBorderStyle:['none','solid','dashed','dotted','double'],weight:['bold','normal'],boxHeightMode:['fixed','auto'],boxScrollbar:['thin','hidden'],boxVertical:['top','middle','bottom']};
const componentSkinColors=['color',...graphicColors,'audioAccent','audioPaper','audioCue','boxBg','boxBorderColor','underlineColor'];
function safeSkinImage(src){
 return typeof src==='string'&&src.length<=2_800_000&&(
  /^data:image\/(?:png|jpeg|webp|gif);base64,[a-z0-9+/=]+$/i.test(src)||
  /^data:image\/svg\+xml;charset=utf-8,%3Csvg/i.test(src)
 )?src:'';
}
function readComponentSkin(raw,skinNames){
 if(!raw||raw.format!==componentSkinFormat||raw.version!==1||raw.component!=='audio'||
    !Array.isArray(raw.layers)||!raw.layers.length||raw.layers.length>40||!Array.isArray(raw.assets)||raw.assets.length>40)
  throw Error('不是可识别的绘境播放器皮肤。');
 const str=(v,n)=>typeof v==='string'?v.slice(0,n):'';
 const cleanImage=(a,i)=>{
  if(!a||typeof a!=='object')return null;
  const src=safeSkinImage(a.src),url=src?'':safeImageLink(a.url);
  if(!src&&!url)return null;
  return {id:'skin-image-'+i,name:str(a.name,96)||'图片',...(src?{src}:{url})};
 };
 const storedAssets=raw.assets.map(cleanImage);
 let slots=0;
 const layers=raw.layers.map((source,index)=>{
  if(!source||!['shape','line','image','text','textbox','audio'].includes(source.kind))throw Error('皮肤里有无法识别的素材。');
  const n={id:'skin-layer-'+index,kind:source.kind,name:str(source.name,60)||layerTypes[source.kind]};
  for(const [key,[min,max,fallback]] of Object.entries(componentSkinNumbers))
   if(key in source||['x','y','w','h','size'].includes(key)){
    n[key]=typeof source[key]==='number'&&Number.isFinite(source[key])?Math.max(min,Math.min(max,source[key])):fallback;
   }
  for(const [key,choices] of Object.entries(componentSkinChoices))if(choices.includes(source[key]))n[key]=source[key];
  for(const key of componentSkinColors)if(typeof source[key]==='string'&&/^#[a-f0-9]{6}$/i.test(source[key]))n[key]=source[key];
  for(const key of ['italic','underline','underlineThick','boxFill','boxBorder','checkList','audioUseArtwork','componentFixedHeight','growFromPosition'])if(source[key]===true)n[key]=true;
  if(source.hidden===true&&n.kind!=='audio')n.hidden=true;
  if(source.locked===true)n.locked=true;
  if(canBindMusic(n)&&isMusicAction(source.navAction))n.navAction=source.navAction;
  if(['text','textbox'].includes(n.kind)){
   if(source.skinTextSlot===true){n.skinTextSlot=true;n.name='动态文字 '+(++slots);n.text='待绑定内容'}
   else n.text=str(source.text,12000);
   if(source.musicText===true)n.musicText=true;
   if(n.font==='web'&&safeImageLink(source.fontUrl))n.fontUrl=safeImageLink(source.fontUrl);
   if(['solid','double','dotted','dashed','wavy'].includes(source.underlineStyle))n.underlineStyle=source.underlineStyle;
   if(source.scriptSource===n.text&&Array.isArray(source.scriptRuns)){
    n.scriptSource=n.text;n.scriptRuns=cleanScriptRuns(source.scriptRuns,n.text.length);
   }
   if(n.kind==='textbox'){
    n.boxSource='fixed';n.boxBorderStyle??='none';
    if(Number.isInteger(source.boxEdges))n.boxEdges=source.boxEdges&15;
    if(n.componentFixedHeight){n.boxHeightMode='fixed';delete n.growFromPosition}
    Object.assign(n,cleanTitleStyle(source));
    if(typeof source.boxLabel==='string')n.boxLabel=str(source.boxLabel,48);
   }
  }
  if(n.kind==='image'){
   const i=Number.isInteger(source.skinImage)?source.skinImage:-1;
   if(i<0||!storedAssets[i])throw Error('皮肤缺少图片素材。');
   n.assetId=storedAssets[i].id;
  }
  if(n.kind==='audio'&&skinNames.includes(source.audioSkin))n.audioSkin=source.audioSkin;
  if(n.kind==='audio'&&safeImageLink(source.audioCover))n.audioCover=safeImageLink(source.audioCover);
  return n;
 });
 if(layers.filter(l=>l.kind==='audio').length>1)throw Error('一份播放器皮肤只能有一个播放器。');
 const assets=storedAssets.filter(a=>a&&layers.some(l=>l.assetId===a.id));
 return {name:str(raw.name,60).trim()||'我的播放器皮肤',width:componentPartBounds(Number(raw.width)||390,260,900),height:componentPartBounds(Number(raw.height)||146,48,560),playable:raw.playable===true,layers,assets};
}
function componentSkinFile(skin){
 return {format:componentSkinFormat,version:1,component:'audio',name:skin.name,width:skin.width,height:skin.height,playable:skin.playable,
  assets:skin.assets.map(a=>({name:a.name,...(a.src?{src:a.src}:{url:a.url})})),
  layers:skin.layers.map(l=>l.kind==='image'?{...l,skinImage:skin.assets.findIndex(a=>a.id===l.assetId)}:l)};
}
const store='materials',storage='page-and-paw.shared-materials.v1';
function savedComponents(mode,request){
 return new Promise((resolve,reject)=>{
  let op;
  try{op=indexedDB.open('page-and-paw-material-library',1)}catch(e){reject(e);return}
  op.onupgradeneeded=()=>{if(!op.result.objectStoreNames.contains(store))op.result.createObjectStore(store,{keyPath:'id'})};
  op.onerror=op.onblocked=()=>reject(op.error||Error('素材库暂不可用'));
  op.onsuccess=()=>{
   const db=op.result;
   try{
    const tx=db.transaction(store,mode),req=request(tx.objectStore(store));
    tx.oncomplete=()=>{db.close();resolve(req.result)};
    tx.onerror=tx.onabort=()=>{db.close();reject(tx.error||Error('素材库暂不可用'))};
   }catch(e){db.close();reject(e)}
  };
 });
}
async function readSavedSkins(){
 let rows;
 try{rows=await savedComponents('readonly',db=>db.getAll())}
 catch{try{rows=JSON.parse(localStorage.getItem(storage)||'[]')}catch{rows=[]}}
 return (Array.isArray(rows)?rows:[]).filter(r=>r?.libraryKind==='component-skin'&&/^skin-[a-z0-9-]{1,70}$/i.test(r.id)&&r.skin);
}
async function savePortableSkin(skin){
 const id='skin-'+(globalThis.crypto?.randomUUID?.()||Math.random().toString(36).slice(2));
 const row={id,name:skin.name,libraryKind:'component-skin',skin};
 await savedComponents('readwrite',db=>db.put(row));
 try{const ch=new BroadcastChannel(storage);ch.postMessage({kind:'component-skin'});ch.close()}catch{}
 return row;
}
function playableComponent(skin,config){
 const layers=skin.layers.map(l=>({...l})),base=layers.find(l=>l.kind==='audio');
 const mode=config.audioMode;
 const source=base||{id:'@shared-player',kind:'audio',name:skin.name,x:0,y:0,w:100,h:100,audioSkin:'plain',audioUseArtwork:true};
 for(const l of layers){
  if(isMusicAction(l.navAction)){
   if(mode==='playlist'||mode==='local-links'||mode==='play'&&['music-toggle','music-lyrics'].includes(l.navAction))l.musicTarget=source.id;else delete l.navAction;
  }
  if(l.musicText&&mode!=='decor')l.musicNameTarget=source.id;
  if(l.skinTextSlot)l.text='';
 }
 if(mode!=='decor'&&!base&&!layers.some(l=>l.navAction==='music-toggle')){
  source.audioUseArtwork=false;source.h=35;source.y=65;
 }
 const title=config.audioTitle||'';
 Object.assign(source,{audioMode:mode,audioPlaylist:config.audioPlaylist,audioUrl:config.audioUrl,
  audioTitle:mode==='play'?title:title||skin.name,audioArtist:config.audioArtist,componentPlayer:!!base});
 if(!base&&mode!=='decor')layers.unshift(source);
 return {width:skin.width,widthMode:'fixed',fields:[],assets:skin.assets,pages:[{id:'home',name:'',shape:'free',height:skin.height,layers}]};
}
return {readComponentSkin,componentSkinFile,componentSkinLimit,readSavedSkins,savePortableSkin,playableComponent};
})();
