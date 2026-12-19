import {CHAT_AVATAR} from './chat-avatar.mjs';

export const portraitRoles = ['ai', 'user'];
export const portraitFrames=Object.freeze({
  original:'使用主题原样',ice:'冰蓝细线',star:'淡紫星角',leaf:'浅金叶角',
  silver:'雾银双刻',rose:'玫瑰书角',crescent:'淡金月弧',ink:'墨灰短线',
});
export const frameArt={
  ice:['#d5f6ff','M8 18V8h10m64 0h10v10m0 64v10H82m-64 0H8V82'],
  star:['#e5d7ff','M18 30l3-8 8-3-8-3-3-8-3 8-8 3 8 3zm62 55 2-6 6-2-6-2-2-6-2 6-6 2 6 2z'],
  leaf:['#ffe8b9','M8 31Q10 12 27 9Q26 24 8 31m84 38Q90 88 73 91Q74 76 92 69'],
  silver:['#9ba9bc','M8 26V8h19M13 22v-9h11M92 74v18H73m14-14v9H76',{width:2.25,sampleWidth:3.1}],
  rose:['#bd8894','M9 27V9h18L9 27m0-9h9M91 74v17H74l17-17m0 9h-8',{width:2.65,sampleWidth:3.4}],
  crescent:['#ddc293','M74 9Q91 11 93 32Q88 18 74 9M9 69Q11 86 28 92',{width:2.55,sampleWidth:3.5}],
  ink:['#858192','M33 9h14m6 0h14M9 38v24m82-24v24M33 91h14m6 0h14',{width:2.45,sampleWidth:3.5}],
};
export const validPortraitFrame=(role,id)=>portraitRoles.includes(role)&&Object.hasOwn(portraitFrames,id);
export const portraitFields = Object.freeze({
  brightness: {label:'亮度', min:50, max:150},
  saturation: {label:'饱和度', min:0, max:200},
});
export function validPortraitValue(role, key, value) {
  const field = Object.hasOwn(portraitFields, key) && portraitFields[key];
  return portraitRoles.includes(role) && field && Number.isInteger(value) && value>=field.min && value<=field.max;
}
export function portraitFilter(role, settings) {
  const filters = [];
  for (const [key,value] of Object.entries(settings ?? {}))
    if (value!==100 && validPortraitValue(role,key,value)) filters.push([key,value]);
  return filters.sort(([a],[b])=>a.localeCompare(b)).map(([key,value])=>(key==='saturation'?'saturate':key)+'('+value+'%)').join(' ');
}

export const framingFields=Object.freeze({zoom:{label:'缩放',min:100,max:300,initial:100},x:{label:'左右',min:0,max:100,initial:50},y:{label:'上下',min:0,max:100,initial:50}});
export const validFraming=(key,value)=>Object.hasOwn(framingFields,key)&&Number.isInteger(value)&&value>=framingFields[key].min&&value<=framingFields[key].max;
export function framingStyle(state) {
 const get=key=>validFraming(key,state?.[key])?state[key]:framingFields[key].initial;
 const zoom=get('zoom'),x=get('x'),y=get('y'),crop=100-10000/zoom;
 return zoom===100&&x===50&&y===50?null:{
  'object-fit':'cover','object-position':x+'% '+y+'%',
  'object-view-box':zoom===100?'none':`inset(${crop*y/100}% ${crop*(100-x)/100}% ${crop*(100-y)/100}% ${crop*x/100}%)`};
}
export function nativeAvatarOriginal(source,base,role) {
 try{
  const u=new URL(source,base),f=u.searchParams.get('file');
  if(u.origin!==new URL(base).origin||u.pathname!=='/thumbnail'||!f||[...f].some(c=>c==='/'||c.charCodeAt(0)===92||c.charCodeAt(0)<32)||f==='.'||f==='..'||u.searchParams.get('type')!==(role==='user'?'persona':'avatar'))return null;
  return (role==='user'?'/User%20Avatars/':'/characters/')+encodeURIComponent(f);
 }catch{return null}
}
export function createQuickPortrait(document) {
  const view = document.defaultView, selector = CHAT_AVATAR+' > img', entries = new Map();
  const available = typeof view.getComputedStyle==='function';
  let filters={}, frames={}, prefs={}, chat, pending=0, watching=false;
  const ornaments=new Map(), crops=new Map(), originals=new Map();
  const observer = new view.MutationObserver(records=>{
    if (records.some(r=>r.type==='attributes' ||
      [...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1 &&
        (n.matches('#chat,.mes,.mesAvatarWrapper,.avatar') || n.tagName==='IMG' && r.target.matches(CHAT_AVATAR))))
        && !pending) pending=view.requestAnimationFrame(()=>{pending=0;sync();});
  });
  function restore(image,entry) {
    if(image.style.getPropertyValue('filter')!==entry.applied || image.style.getPropertyPriority('filter')!=='important')return;
    if(entry.inline)image.style.setProperty('filter',entry.inline,entry.priority);
    else image.style.removeProperty('filter');
  }
  function rebase(){
    for(const [image,entry] of entries)restore(image,entry);
    entries.clear();
    sync();
  }
  view.addEventListener('resize',()=>{if(entries.size)rebase();});
  function clearFrame(image,entry){
    entry.node.remove();
    if(entry.owned&&entry.host.style.position==='relative'){
      if(entry.position)entry.host.style.setProperty('position',entry.position,entry.priority);
      else entry.host.style.removeProperty('position');
    }
    ornaments.delete(image);
  }
  function drawFrame(image,id){
    const host=image.parentElement, prior=ornaments.get(image);
    if(prior?.id===id&&prior.node.parentElement===host)return;
    if(prior)clearFrame(image,prior);
    if(!Object.hasOwn(frameArt,id)||!host)return;
    const [color,accent,style]=frameArt[id], node=document.createElement('span');
    const position=host.style.position, priority=host.style.getPropertyPriority('position');
    const owned=view.getComputedStyle(host).position==='static';
    if(owned)host.style.position='relative';
    node.dataset.huijingQuickFrame=id;node.setAttribute('aria-hidden','true');
    node.style.cssText='position:absolute;inset:0;pointer-events:none;z-index:2;border-radius:'+view.getComputedStyle(image).borderRadius+';';
    if(!style)node.style.boxShadow='inset 0 0 0 1.5px '+color+', inset 0 0 0 2.5px #271d3d42';
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'), path=document.createElementNS(svg.namespaceURI,'path');
    svg.setAttribute('viewBox','0 0 100 100');svg.setAttribute('width','100%');svg.setAttribute('height','100%');
    path.setAttribute('d',accent);path.setAttribute('stroke',color);path.setAttribute('stroke-width',String(style?.width??2));path.setAttribute('fill','none');
    if(style){
      svg.style.filter='drop-shadow(0 0 .65px #291c355e)';
      path.setAttribute('stroke-linecap','round');path.setAttribute('stroke-linejoin','round');
    }
    svg.append(path);node.append(svg);host.append(node);ornaments.set(image,{node,host,owned,position,priority,id});
  }
  function restoreCrop(image,owned) {
    for(const [key,item] of Object.entries(owned)){
      if(image.style.getPropertyValue(key)!==item.applied||image.style.getPropertyPriority(key)!=='important')continue;
      if(item.original)image.style.setProperty(key,item.original,item.priority);else image.style.removeProperty(key);
    }
    crops.delete(image);
  }
  function applyCrop(image,style){
    const previous=crops.get(image);
    if(previous&&Object.entries(style??{}).length&&Object.entries(previous).every(([k,v])=>style[k]===v.request))return;
    if(previous)restoreCrop(image,previous);
    if(!style)return;
    const owned={};for(const [key,request] of Object.entries(style)){
      owned[key]={request,original:image.style.getPropertyValue(key),priority:image.style.getPropertyPriority(key)};
      image.style.setProperty(key,request,'important');owned[key].applied=image.style.getPropertyValue(key);
    }crops.set(image,owned);
  }
  function releaseOriginal(image,entry){
    originals.delete(image);
    if(entry.applied&&image.getAttribute('src')===entry.target)image.setAttribute('src',entry.source);
  }
  function applyOriginal(image,role){
    const prior=originals.get(image),source=image.getAttribute('src');
    if(image.hasAttribute('srcset')){if(prior)releaseOriginal(image,prior);return;}
    if(prior&&(source===prior.source||prior.applied&&source===prior.target)&&prior.role===role)return;
    if(prior)releaseOriginal(image,prior);
    if(!source||image.hasAttribute('srcset'))return;
    const target=nativeAvatarOriginal(source,document.baseURI,role);
    if(!target)return;
    const entry={source,target,role,applied:false};originals.set(image,entry);
    const preload=new view.Image();
    preload.onload=()=>{if(originals.get(image)===entry&&image.isConnected&&image.getAttribute('src')===source){entry.applied=true;image.setAttribute('src',target);}};
    preload.src=target;
  }
  function sample(role){
    const list=[...document.querySelectorAll(selector)].reverse();
    const candidates=list.filter(image=>{
      const mes=image.closest('.mes');return mes&&mes.getAttribute('is_system')!=='true'&&(mes.getAttribute('is_user')==='true'?'user':'ai')===role;
    });
    return (candidates.find(image=>image.complete&&image.naturalWidth>0)??candidates[0])?.getAttribute('src')||'';
  }
  function sync() {
    const current=document.getElementById('chat'), active=!!(filters.ai||filters.user||frames.ai||frames.user||portraitRoles.some(role=>prefs[role]?.hd||framingStyle(prefs[role])));
    if (active!==watching || (active&&current!==chat)) {
      observer.disconnect();
      watching=active;chat=active?current:undefined;
      if (chat) {
        observer.observe(chat,{childList:true,subtree:true,attributes:true,attributeFilter:['is_user','is_system','src','srcset']});
        if(chat.parentElement)observer.observe(chat.parentElement,{childList:true});
      } else if(active) observer.observe(document.body,{childList:true,subtree:true});
    }
    const changed=active&&chat ? document.querySelectorAll(selector) : [];
    const used=new Set(), usedFrames=new Set(), usedCrop=new Set(), usedHD=new Set(), updates=[];
    for (const image of changed) {
      const role=image.closest('.mes')?.getAttribute('is_user')==='true'?'user':'ai';
      if(image.closest('.mes')?.getAttribute('is_system')!=='true'){
        if(prefs[role]?.hd===true){usedHD.add(image);applyOriginal(image,role);}
        const crop=framingStyle(prefs[role]);if(crop){usedCrop.add(image);applyCrop(image,crop);}
      }
      if(Object.hasOwn(frameArt,frames[role])){usedFrames.add(image);drawFrame(image,frames[role]);}
      const filter=filters[role];
      if (!filter) continue;
      used.add(image);
      const entry=entries.get(image);
      if(entry?.filter===filter && image.style.getPropertyValue('filter')===entry.applied)continue;
      if(entry)restore(image,entry);
      updates.push([image,{inline:image.style.getPropertyValue('filter'),priority:image.style.getPropertyPriority('filter'),filter}]);
    }
    for (const [image,entry] of entries) if(!used.has(image)){restore(image,entry);entries.delete(image);}
    for(const [image,entry] of ornaments)if(!usedFrames.has(image))clearFrame(image,entry);
    for(const [image,entry] of originals)if(!usedHD.has(image))releaseOriginal(image,entry);
    for(const [image,entry] of crops)if(!usedCrop.has(image))restoreCrop(image,entry);
    // Batch reads before writes to avoid forcing style recalculation per image.
    const bases=updates.map(([image])=>view.getComputedStyle(image).filter);
    updates.forEach(([image,entry],i)=>{
      const authored=bases[i];
      image.style.setProperty('filter',(authored==='none'?'':authored+' ')+entry.filter,'important');
      entry.applied=image.style.getPropertyValue('filter');
      entries.set(image,entry);
    });
  }
  return {available,sample,apply(state,recheck=false){
    if(!available)return;
    prefs=state??{};
    frames=Object.fromEntries(portraitRoles.map(role=>[role,state?.[role]?.frame]));
    filters=Object.fromEntries(portraitRoles.map(role=>[role,portraitFilter(role,state?.[role])]));
    if(recheck&&entries.size)rebase();else sync();
  }};
}

