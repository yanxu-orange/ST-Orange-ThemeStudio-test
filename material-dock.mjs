import {previewThumbnail} from './material-thumbnail.mjs';
import {filterOrganizedMaterials,updateFolderOptions} from './material-organization.mjs';

import {BUILTIN_IMAGES} from './material-catalog.mjs';
import {prepareImageUpload} from './image-processing.mjs';

const mime='application/x-huijing-dock-asset';
const activeDrags=new WeakMap();
const builtin=Object.values(BUILTIN_IMAGES).map(entry=>({...entry,collection:'builtin'}));

export function dockDragAsset(event) {
  const doc=event.target?.ownerDocument??event.currentTarget?.ownerDocument;
  const drag=doc&&activeDrags.get(doc);
  const transfer=event.dataTransfer;
  if(!drag||!transfer||!Array.from(transfer.types).includes(mime))return;
  if(event.type==='drop'&&transfer.getData(mime)!==drag.token)return;
  return drag.asset;
}

export function filterDockAssets(entries,collection,query='',type='all') {
  const needle=query.trim().toLowerCase();
  const assets=collection==='builtin'?builtin:entries
    .filter(asset=>Boolean(asset.graphic)===(collection==='workbench'))
    .map(asset=>({...asset,collection,...(asset.kind==='upload'?{srcAssetId:asset.id}:{})}));
  return assets.filter(asset=>(type==='all'||(asset.kind==='url')===(type==='url'))&&
    (!needle||String(asset.name||'').toLowerCase().includes(needle)));
}

function externalRatio(view,url,signal) {
  return new Promise((resolve,reject)=>{
    const image=new view.Image();
    const fail=()=>finish(Error('暂时无法读取这张外链图片。'));
    const abort=()=>finish(signal.reason??Error('已取消添加图片。'));
    const timer=view.setTimeout(fail,8000);
    function finish(error) {
      view.clearTimeout(timer);
      signal?.removeEventListener('abort',abort);
      image.onload=image.onerror=null;
      if(error){image.removeAttribute('src');reject(error);}
      else resolve(image.naturalWidth/image.naturalHeight);
    }
    if(signal?.aborted){abort();return;}
    signal?.addEventListener('abort',abort,{once:true});
    image.referrerPolicy='no-referrer';
    image.onload=()=>image.naturalWidth>0&&image.naturalHeight>0?finish():fail();
    image.onerror=fail;
    image.src=url;
  });
}

export async function prepareDockAsset(asset,{view=globalThis,valid=()=>true,signal}={}) {
  if(asset.kind==='url'){
    const ratio=await externalRatio(view,asset.image,signal);
    return valid()?{...asset,ratio}:null;
  }
  if(asset.collection!=='builtin')return asset;
  const response=await view.fetch(asset.url,{credentials:'same-origin',redirect:'error',signal});
  if(!response.ok)throw Error('内置图片暂时无法读取。');
  const blob=await response.blob();
  const file=new view.File([blob],asset.file,{type:blob.type});
  const prepared=await prepareImageUpload(file,{valid,signal});
  return prepared ? {...asset,...prepared,kind:'image',ratio:prepared.width/prepared.height}:null;
}

const markup='<style>\
.material-dock {display:grid;gap:8px;min-width:0;color:inherit;font:inherit;--dock-line:var(--line,#9a8ca84a)}\
.material-dock .dock-tabs,.material-dock .dock-bar,.material-dock form,.material-dock .dock-organization {display:flex;gap:4px;min-width:0}\
.material-dock :is(button,input,select) {min-width:0;min-height:29px;box-sizing:border-box;border:1px solid var(--dock-line);border-radius:5px;padding:3px 6px;background:transparent;color:inherit;font:inherit}\
.material-dock button {cursor:pointer}\
.material-dock option {color:CanvasText;background:Canvas}\
.material-dock :is(button[aria-pressed=true],.dock-item[data-selected]) {border-color:currentColor;background:color-mix(in srgb,currentColor 9%,transparent)}\
.material-dock .dock-tabs button {flex:1;white-space:nowrap;padding-inline:3px;font-size:12px}\
.material-dock .dock-bar input,.material-dock form input {flex:1 1 0;width:0}\
.material-dock .dock-bar [data-upload],.material-dock form button {flex:0 0 auto;width:auto;white-space:nowrap;padding-inline:7px}\
.material-dock .dock-bar select {flex:0 0 auto;width:auto;max-width:90px}\
.material-dock .dock-organization {flex-wrap:wrap}\
.material-dock .dock-organization select {flex:1 1 110px;width:auto;min-width:min(105px,100%);max-width:100%}\
.material-dock .dock-organization [data-dock-favorites] {flex:0 0 auto;width:auto;white-space:nowrap}\
.material-dock .dock-organization[hidden] {display:none}\
.material-dock .dock-list {display:grid;grid-template-columns:repeat(auto-fill,minmax(57px,1fr));gap:5px;max-height:154px;overflow:auto;align-content:start}\
.material-dock .dock-item {display:grid;grid-template-rows:36px auto;gap:3px;min-width:0;cursor:grab;width:100%;font-size:11px;text-align:left}\
.material-dock .dock-item img {width:100%;height:100%;object-fit:contain;pointer-events:none}\
.material-dock .dock-item span {min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\
.material-dock :is(.dock-empty,.dock-status,.dock-instruction) {font-size:11px;margin:0;line-height:1.4}\
.material-dock .dock-status:empty {display:none}\
.material-dock .dock-empty {grid-column:1/-1}\
@media(max-width:600px){.material-dock .dock-tabs button{min-height:36px}.material-dock .dock-list{max-height:min(32vh,210px)}.material-dock .dock-item{grid-template-rows:48px auto}}\
</style>\
<div class="dock-tabs" role="group" aria-label="素材来源">\
<button type="button" data-source="builtin">内置</button><button type="button" data-source="personal">我的资源</button><button type="button" data-source="workbench">我的工作台</button></div>\
<div class="dock-bar"><input type="search" placeholder="搜索素材" aria-label="搜索素材"><select data-dock-type aria-label="图片类型"><option value="all">全部图片</option><option value="local">本地图</option><option value="url">外链图</option></select><button type="button" data-upload>上传</button><input type="file" accept="image/*" hidden></div>\
<div class="dock-organization" hidden><select data-dock-folder aria-label="文件夹"><option value="all">全部文件夹</option></select><button type="button" data-dock-favorites aria-pressed="false">收藏</button></div>\
<form><input type="url" placeholder="粘贴图片链接" aria-label="图片链接"><button type="submit">入库</button></form>\
<p class="dock-instruction"></p><div class="dock-empty" data-dock-read role="status" hidden></div><div class="dock-list" role="group" aria-label="图片素材"></div><p class="dock-status" role="status"></p>';

export function mountMaterialDock(mount,{view=mount.ownerDocument.defaultView,siteImages,onChoose,onDrag,captureDestination,desktopPicker=false,canChoose=()=>true,instruction='',chooseHint='先在目录中选择可添加图片的区域。'}={}) {
  const doc=mount.ownerDocument;
  const root=doc.createElement('section');
  root.className='material-dock';
  root.setAttribute('aria-label',desktopPicker?'素材库':'给作品加图');
  root.innerHTML=markup;
  mount.append(root);
  const find=selector=>root.querySelector(selector);
  const status=find('.dock-status'), grid=find('.dock-list'), search=find('[type=search]');
  const type=find('[data-dock-type]'), url=find('[type=url]'), file=find('[type=file]'), form=find('form');
  const organized=typeof siteImages.organization==='function';
  const folder=find('[data-dock-folder]'), favorites=find('[data-dock-favorites]');
  find('.dock-organization').hidden=!organized;
  let organization,onlyFavorites=false;
  const tabs=Array.from(root.querySelectorAll('[data-source]'));
  if(desktopPicker){
    search.placeholder='搜索';
    find('.dock-tabs').setAttribute('role','radiogroup');
    tabs.forEach((tab,i)=>{
      tab.setAttribute('role','radio');
      tab.addEventListener('keydown',event=>{
        const delta={ArrowRight:1,ArrowLeft:-1,ArrowUp:-1,ArrowDown:1}[event.key];
        if(!delta)return;
        event.preventDefault();
        const next=tabs[(i+delta+tabs.length)%tabs.length];
        next.focus();next.click();
      });
    });
  }
  const guidance=find('.dock-instruction');guidance.textContent=instruction;guidance.hidden=!instruction;
  let collection='builtin', entries=[], selected, disposed=false, epoch=0, busy=false, sequence=0;
  const notify=message=>{if(!disposed)status.textContent=message;};
  const clearDrag=event=>{
    const drag=activeDrags.get(doc);
    if(drag?.root!==root)return;
    activeDrags.delete(doc);
    onDrag?.(false,drag.asset,event);
  };
  const readState=find('[data-dock-read]');
  let fetching=false,failed=false;
  function showReadState(){
    readState.replaceChildren();
    const needed=collection!=='builtin'&&(failed||fetching&&!entries.length);
    readState.hidden=!needed;
    grid.setAttribute('aria-busy',String(fetching&&collection!=='builtin'));
    if(!needed)return;
    readState.textContent=failed?'素材读取失败。':'正在读取素材…';
    if(failed){
      const retry=doc.createElement('button');
      retry.type='button';retry.textContent='重试';retry.onclick=()=>refresh();
      readState.append(retry);
    }
  }
  const render=()=>{
    if(disposed)return;
    tabs.forEach(tab=>{
      const active=tab.dataset.source===collection;
      tab.setAttribute(desktopPicker?'aria-checked':'aria-pressed',String(active));
      if(desktopPicker)tab.tabIndex=active?0:-1;
    });
    const filtered=filterDockAssets(entries,collection,search.value,type.value);
    const assets=organization?filterOrganizedMaterials(filtered,organization,{folder:folder.value,favorites:onlyFavorites}):filtered;
    const nodes=assets.map(asset=>{
      const card=doc.createElement('button');
      card.className='dock-item';card.type='button';card.draggable=true;
      card.dataset.assetId=asset.id;
      card.setAttribute('aria-label',asset.name||'图片');
      if(selected===asset.id)card.dataset.selected='';
      const thumb=doc.createElement('img');
      thumb.alt='';thumb.loading='lazy';thumb.decoding='async';thumb.draggable=false;
      if(collection!=='builtin')previewThumbnail(thumb,card);
      thumb.referrerPolicy='no-referrer';thumb.src=asset.image??asset.url;
      const name=doc.createElement('span');
      name.textContent=asset.name;
      card.append(thumb,name);
      card.addEventListener('click',async event=>{
        selected=asset.id;
        for(const option of grid.children)option.toggleAttribute('data-selected',option===card);
        const attempt=++sequence;
        const current=()=>!disposed&&attempt===sequence;
        if(!canChoose(asset)||!onChoose){notify(chooseHint);return;}
        const sameDestination=captureDestination?.();
        try{
          const ready=await prepareDockAsset(asset,{view,valid:current});
          if(!ready||!current())return;
          if(sameDestination&&!sameDestination()){
            notify('添加位置已切换，图片未添加。');return;
          }
          if(!canChoose(ready)){notify(chooseHint);return;}
          const added=await onChoose(ready,event);
          if(current())notify(added===false?chooseHint:'');
        }catch(error){if(current())notify(error?.message||'暂时无法添加图片。');}
      });
      card.addEventListener('dragstart',event=>{
        const dt=event.dataTransfer;
        if(!dt)return;
        clearDrag(event);
        const token=asset.collection+':'+asset.id;
        activeDrags.set(doc,{asset,token,root});
        dt.effectAllowed='copy';dt.setData(mime,token);
        onDrag?.(true,asset,event);
      });
      card.addEventListener('dragend',clearDrag);
      return card;
    });
    showReadState();
    if(!nodes.length&&readState.hidden){
      const empty=doc.createElement('p');empty.className='dock-empty';
      empty.textContent=filterDockAssets(entries,collection).length?'没有匹配的图片。':collection==='workbench'?'图像工作台保存的图片会出现在这里。':'上传图片或粘贴图片链接后，会出现在这里。';
      nodes.push(empty);
    }
    const scroll=grid.scrollTop;
    grid.replaceChildren(...nodes);
    if(desktopPicker)grid.scrollTop=scroll;
  };
  let latestRefresh;
  const refresh=()=>latestRefresh=loadEntries();
  async function loadEntries(){
    const request=++epoch;
    fetching=true;failed=false;
    if(collection!=='builtin'&&!entries.length)render();else showReadState();
    try{
      const [list,metadata]=await Promise.all([siteImages.list(),organized?siteImages.organization():null]);
      if(!disposed&&request===epoch){
        fetching=false;entries=list;organization=metadata;
        if(organization)updateFolderOptions(folder,organization,folder.value||'all');
        render();
      }
    }catch(error){
      if(!disposed&&request===epoch){fetching=false;failed=true;render()}
    }
  };
  const save=async task=>{
    if(busy)return;
    busy=true;
    try{
      const asset=await task();
      if(!asset||disposed)return;
      if(desktopPicker){
        url.value='';
        await refresh();
        notify(asset.graphic?'已存入我的工作台。':'已存入我的资源。');
        return;
      }
      collection=asset.graphic?'workbench':'personal';
      selected=asset.id;search.value='';type.value='all';url.value='';
      folder.value='all';onlyFavorites=false;favorites.setAttribute('aria-pressed','false');
      await refresh();
      notify('已入库。');
    }catch(error){notify(error?.message||'暂时无法保存图片。');}
    finally{busy=false;}
  };
  const sourceScroll=new Map();
  tabs.forEach(tab=>tab.addEventListener('click',()=>{
    if(desktopPicker)sourceScroll.set(collection,grid.scrollTop);
    collection=tab.dataset.source;
    if(!desktopPicker)type.value='all';
    notify('');render();
    if(desktopPicker)grid.scrollTop=sourceScroll.get(collection)??0;
  }));
  search.addEventListener('input',render);type.addEventListener('change',render);
  folder.addEventListener('change',render);
  favorites.addEventListener('click',()=>{
    onlyFavorites=!onlyFavorites;favorites.setAttribute('aria-pressed',String(onlyFavorites));render();
  });
  find('[data-upload]').addEventListener('click',()=>file.click());
  file.addEventListener('change',()=>{const picked=file.files?.[0];file.value='';if(picked)void save(()=>siteImages.addFile(picked,{valid:()=>!disposed}));});
  form.addEventListener('submit',event=>{event.preventDefault();if(url.value.trim())void save(()=>siteImages.addLink(url.value));});
  root.addEventListener('paste',event=>{
    const image=Array.from(event.clipboardData?.files??[]).find(entry=>entry.type.startsWith('image/'));
    if(image){event.preventDefault();void save(()=>siteImages.addFile(image,{valid:()=>!disposed}));return;}
    if(event.target!==url)return;
    const pasted=event.clipboardData?.getData('text/plain')?.trim();
    if(!/^https:\/\//i.test(pasted??''))return;
    event.preventDefault();url.value=pasted;void save(()=>siteImages.addLink(pasted));
  });
  const unsubscribe=siteImages.subscribe?.(refresh);
  render();void refresh();
  async function revealGraphic(id){
    // The studio may broadcast a second refresh while the first read is pending.
    let read=refresh();
    while(!disposed){
      await read;
      if(read===latestRefresh)break;
      read=latestRefresh;
    }
    if(disposed)return;
    if(!entries.some(entry=>entry.id===id&&entry.graphic)){
      notify('原稿已保存，素材列表暂未更新。请重新打开素材库。');
      return;
    }
    if(collection!=='workbench')sourceScroll.set(collection,grid.scrollTop);
    collection='workbench';
    selected=id;
    search.value='';type.value='all';folder.value='all';
    onlyFavorites=false;favorites.setAttribute('aria-pressed','false');
    render();
    const card=Array.from(grid.children).find(node=>node.dataset.assetId===id);
    notify(canChoose()?'已保存，点选图片即可添加。':chooseHint);
    card?.scrollIntoView({block:'nearest'});
    card?.focus({preventScroll:true});
  }
  return {refresh,revealGraphic,dispose(){disposed=true;unsubscribe?.();clearDrag();root.remove();}};
}
