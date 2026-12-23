import {blobToDataUrl} from './image-processing.mjs';
const imageURL=file=>new URL('./materials/builtin-works/images/reading/'+file,import.meta.url).href;
export async function resolveImages(obj, pending=new Map()){
 if(!obj||typeof obj!=='object')return;
 await Promise.all(Object.entries(obj).map(async ([key,value])=>{
   if((key==='image'||key==='art')&&typeof value==='string'&&/^@[a-z0-9_-]+\/[a-z0-9_-]+\.png$/i.test(value)){
     if(!pending.has(value))pending.set(value,fetch(imageURL(value.slice(1))).then(async response=>{
       if(!response.ok)throw Error('素材加载失败，请重试。');
       return blobToDataUrl(await response.blob());
     }));
     obj[key]=await pending.get(value);
   }else if(typeof value==='object')await resolveImages(value,pending);
 }));
}
