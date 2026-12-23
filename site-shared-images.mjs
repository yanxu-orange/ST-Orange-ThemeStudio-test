import {createAssetLibrary,WORKBENCH_ASSET_DB} from './asset-library.mjs';
import {prepareImageUpload,inspectImageBlob,blobToDataUrl} from './image-processing.mjs';
import {visibleIn} from './material-scope.mjs';
import {uniqueId} from './unique-id.mjs';
import {validImageUrl} from './image-sources.mjs';
import {BUILTIN_IMAGES} from './material-catalog.mjs';

export function sharedImageLink(value) {
  const url=typeof value==='string'?value.trim():'';
  return /^https:\/\//i.test(url) && validImageUrl(url) ? url : '';
}
const channelName='huijing.orange.shared-images.v1';
export const sharedAssetsPath='/assets-library/';
export function createSiteSharedImages(view=globalThis,workshop='theme') {
  const accessible=item=>visibleIn(item,typeof workshop==='function'?workshop():workshop);
  const library=createAssetLibrary({canEdit:accessible,indexedDB:view.indexedDB,databaseName:WORKBENCH_ASSET_DB,createId:()=>('web-img-'+uniqueId())});
  const listeners=new Set();
  let channel;
  try{channel=new view.BroadcastChannel(channelName)}catch{}
  if(channel)channel.onmessage=()=>{for(const fn of listeners)fn();};
  const refresh=()=>{for(const fn of listeners)fn();channel?.postMessage('changed');};
  const cleanName=name=>String(name||'').replace(/[\u0000-\u001f\u007f]/gu,'').trim().slice(0,80)||'我的图片';
  return {
    async list(){return (await library.list()).filter(accessible).filter(entry=>entry.kind==='upload'||entry.kind==='url'&&sharedImageLink(entry.image));},
    async listGraphicScopes(){
      const records=await library.list();
      return new Map(records.filter(entry=>entry.graphic).map(entry=>[entry.id,entry.workshopScope??'shared']));
    },
    async add(input){const saved=await library.add({...input,name:cleanName(input.name)});refresh();return saved;},
    async addLink(value,name){
      const image=sharedImageLink(value);
      if(!image) throw Error('请输入 HTTPS 图片直链（不含账号密码）。');
      const url=new URL(image);
      return this.add({name:name||url.pathname.split('/').filter(Boolean).at(-1)||url.hostname,image});
    },
    async addFile(file,options){
      const prepared=await prepareImageUpload(file,options);
      return prepared ? this.add({name:file.name,image:prepared.image}) : null;
    },
    async addGraphic(source,name,dimensions,id,workshopScope){
      // The status editor produces this SVG from its own graphical recipe.
      // Rasterize only that render, never a supplied SVG file or remote URL.
      if(typeof source!=='string'||!source.startsWith('data:image/svg+xml;charset=utf-8,%3Csvg'))throw Error('这张图形暂时不能转成共用图片。');
      const {width,height}=dimensions;
      if(!Number.isFinite(width)||!Number.isFinite(height)||width<=0||height<=0||width*height>16000000)
        throw Error('图形尺寸太大，暂时不能存成共用图片。');
      const svg=new Blob([decodeURIComponent(source.slice(source.indexOf(',')+1))],{type:'image/svg+xml'});
      const {snapshotSvg}=await import('./svg-upload.mjs');
      const out=await snapshotSvg(svg,Math.ceil(width),Math.ceil(height),view);
      await inspectImageBlob(out);
      const data={name:cleanName(name),image:await blobToDataUrl(out),graphic:dimensions.paper,workshopScope};
      if (!id) return this.add(data);
      const saved=await library.updateGraphic(id,data);
      refresh();return saved;
    },
    async reassign(id,expected,scope){await library.reassignImage(id,expected,scope);refresh();},
    async rename(id,name){const result=await library.renameImage(id,cleanName(name));refresh();return result;},
    async remove(id){return this.removeMany([id]);},
    async removeMany(ids){await library.removeMany(ids);refresh();},
    async organization(){return library.materialOrganization();},
    async organize(command){
      if(command.asset&&!Object.hasOwn(BUILTIN_IMAGES,command.asset)){
        const item=await library.get(command.asset);
        if(!item||!accessible(item))throw Error('素材已不在素材库中。');
      }
      const result=await library.organizeMaterials(command);
      refresh();return result;
    },
    notify:refresh,
    subscribe(fn){listeners.add(fn);return ()=>listeners.delete(fn);},
  };
}
