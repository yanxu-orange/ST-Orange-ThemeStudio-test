import {CHAT_AVATAR} from './chat-avatar.mjs';

export const portraitRoles = ['ai', 'user'];
export const portraitFrames=Object.freeze({original:'使用主题原样',ice:'冰蓝细线',star:'淡紫星角',leaf:'浅金叶角'});
export const frameArt={
  ice:['#d5f6ff','M8 18V8h10m64 0h10v10m0 64v10H82m-64 0H8V82'],
  star:['#e5d7ff','M18 30l3-8 8-3-8-3-3-8-3 8-8 3 8 3zm62 55 2-6 6-2-6-2-2-6-2 6-6 2 6 2z'],
  leaf:['#ffe8b9','M8 31Q10 12 27 9Q26 24 8 31m84 38Q90 88 73 91Q74 76 92 69'],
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

export function createQuickPortrait(document) {
  const view = document.defaultView, selector = CHAT_AVATAR+' > img', entries = new Map();
  const available = typeof view.getComputedStyle==='function';
  let filters={}, frames={}, chat, pending=0, watching=false;
  const ornaments=new Map();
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
    const [color,accent]=frameArt[id], node=document.createElement('span');
    const position=host.style.position, priority=host.style.getPropertyPriority('position');
    const owned=view.getComputedStyle(host).position==='static';
    if(owned)host.style.position='relative';
    node.dataset.huijingQuickFrame=id;node.setAttribute('aria-hidden','true');
    node.style.cssText='position:absolute;inset:0;pointer-events:none;z-index:2;border-radius:'+view.getComputedStyle(image).borderRadius+';box-shadow:inset 0 0 0 1.5px '+color+', inset 0 0 0 2.5px #271d3d42;';
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'), path=document.createElementNS(svg.namespaceURI,'path');
    svg.setAttribute('viewBox','0 0 100 100');svg.setAttribute('width','100%');svg.setAttribute('height','100%');
    path.setAttribute('d',accent);path.setAttribute('stroke',color);path.setAttribute('stroke-width','2');path.setAttribute('fill','none');
    svg.append(path);node.append(svg);host.append(node);ornaments.set(image,{node,host,owned,position,priority,id});
  }
  function sync() {
    const current=document.getElementById('chat'), active=!!(filters.ai||filters.user||frames.ai||frames.user);
    if (active!==watching || (active&&current!==chat)) {
      observer.disconnect();
      watching=active;chat=active?current:undefined;
      if (chat) {
        observer.observe(chat,{childList:true,subtree:true,attributes:true,attributeFilter:['is_user','is_system']});
        if(chat.parentElement)observer.observe(chat.parentElement,{childList:true});
      } else if(active) observer.observe(document.body,{childList:true,subtree:true});
    }
    const changed=active&&chat ? document.querySelectorAll(selector) : [];
    const used=new Set(), usedFrames=new Set(), updates=[];
    for (const image of changed) {
      const role=image.closest('.mes')?.getAttribute('is_user')==='true'?'user':'ai';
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
    // Batch reads before writes to avoid forcing style recalculation per image.
    const bases=updates.map(([image])=>view.getComputedStyle(image).filter);
    updates.forEach(([image,entry],i)=>{
      const authored=bases[i];
      image.style.setProperty('filter',(authored==='none'?'':authored+' ')+entry.filter,'important');
      entry.applied=image.style.getPropertyValue('filter');
      entries.set(image,entry);
    });
  }
  return {available,apply(state,recheck=false){
    if(!available)return;
    frames=Object.fromEntries(portraitRoles.map(role=>[role,state?.[role]?.frame]));
    filters=Object.fromEntries(portraitRoles.map(role=>[role,portraitFilter(role,state?.[role])]));
    if(recheck&&entries.size)rebase();else sync();
  }};
}
