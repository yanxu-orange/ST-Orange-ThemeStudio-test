import {createAssetLibrary,WORKBENCH_ASSET_DB} from './asset-library.mjs';
import {materialIdentityImages} from './material-export.mjs';
import {createMaterialExportRegistry} from './material-export-registry.mjs';

export function createWorkMaterialLinks(document,loadWork) {
  const element = tag => document.createElement(tag);
  const panel=element('details'),summary=element('summary'),rows=element('div'),note=element('p');
  summary.textContent='素材外链';
  panel.className='work-material-links';
  note.setAttribute('aria-live','polite');
  panel.append(summary,rows,note);
  let opening=false;
  const withStorage=async fn=>{
    const indexedDB=document.defaultView.indexedDB;
    const library=createAssetLibrary({indexedDB,databaseName:WORKBENCH_ASSET_DB});
    const registry=createMaterialExportRegistry({indexedDB});
    try{return await fn(library,registry)}finally{registry.close();library.close()}
  };
  panel.addEventListener('toggle',async()=>{
    if(!panel.open||opening)return;
    opening=true;
    rows.replaceChildren();note.textContent='正在读取素材…';
    try{
      const images=materialIdentityImages(await loadWork());
      await withStorage(async(library,registry)=>{
        for(const [id,image] of images){
          const record=await library.get(id);
          if(record?.kind!=='upload')continue;
          const group=element('form'),label=element('label'),field=element('input'),actions=element('div'),save=element('button'),remove=element('button');
          const thumbnail=element('img'),name=element('span');
          label.className='work-material-link-source';
          thumbnail.alt='';thumbnail.draggable=false;thumbnail.loading='lazy';thumbnail.decoding='async';thumbnail.src=image;
          name.textContent=record.name;
          label.append(thumbnail,name);
          field.type='url';field.required=true;field.placeholder='https://';let registered=await registry.get(id);field.value=registered;
          label.append(field);save.type='submit';save.textContent='保存外链';remove.type='button';remove.textContent='移除外链';remove.disabled=!registered;
          actions.className='work-material-link-actions';actions.append(save,remove);
          group.append(label,actions);rows.append(group);
          const edit=async deleting=>{
            save.disabled=remove.disabled=true;
            try{
              await withStorage(async(current,links)=>{
                if(deleting){await links.remove(id);registered=field.value='';}
                else registered=field.value=await links.set(await current.get(id),field.value);
              });
              note.textContent=deleting?'已移除默认外链。':'已设为这张素材的默认导出外链。';
            }catch{note.textContent='未保存，请检查 HTTPS 地址和网站存储后重试。';}
            finally{save.disabled=false;remove.disabled=!registered;}
          };
          group.addEventListener('submit',event=>{event.preventDefault();void edit(false)});
          remove.addEventListener('click',()=>void edit(true));
        }
      });
      note.textContent=rows.childElementCount?'这张素材以后导出时默认使用登记的外链，画布和作品预览保留原图。':'这件作品没有可登记的本地素材。';
    }catch{note.textContent='暂时无法读取素材。';}
    finally{opening=false;}
  });
  return panel;
}
