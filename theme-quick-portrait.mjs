import {CHAT_AVATAR} from './chat-avatar.mjs';

export const portraitRoles = ['ai', 'user'];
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
  let filters={}, chat, pending=0, watching=false;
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
  function sync() {
    const current=document.getElementById('chat'), active=!!(filters.ai||filters.user);
    if (active!==watching || (active&&current!==chat)) {
      observer.disconnect();
      watching=active;chat=active?current:undefined;
      if (chat) {
        observer.observe(chat,{childList:true,subtree:true,attributes:true,attributeFilter:['is_user','is_system']});
        if(chat.parentElement)observer.observe(chat.parentElement,{childList:true});
      } else if(active) observer.observe(document.body,{childList:true,subtree:true});
    }
    const changed=active&&chat ? document.querySelectorAll(selector) : [];
    const used=new Set(), updates=[];
    for (const image of changed) {
      const role=image.closest('.mes')?.getAttribute('is_user')==='true'?'user':'ai';
      const filter=filters[role];
      if (!filter) continue;
      used.add(image);
      const entry=entries.get(image);
      if(entry?.filter===filter && image.style.getPropertyValue('filter')===entry.applied)continue;
      if(entry)restore(image,entry);
      updates.push([image,{inline:image.style.getPropertyValue('filter'),priority:image.style.getPropertyPriority('filter'),filter}]);
    }
    for (const [image,entry] of entries) if(!used.has(image)){restore(image,entry);entries.delete(image);}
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
    filters=Object.fromEntries(portraitRoles.map(role=>[role,portraitFilter(role,state?.[role])]));
    if(recheck&&entries.size)rebase();else sync();
  }};
}
