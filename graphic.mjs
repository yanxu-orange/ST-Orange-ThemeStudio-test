import {surfaceTextureSvg,isPaleTextureBase} from './graphic-surface-texture.mjs';
import {assetPanelMarkup,createAssetPanel} from './asset-panel.mjs';
import {prepareGraphicPattern} from './graphic-pattern.mjs';
import {createSiteSharedImages} from './site-shared-images.mjs';
import {createAssetLibrary,WORKBENCH_ASSET_DB} from './asset-library.mjs';
import {defaultScope,scopeOptions,visibleIn} from './material-scope.mjs';
const params=new URL(location.href).searchParams;
const id=params.get('id');
const workshop=['status','shared'].includes(params.get('workshop'))?params.get('workshop'):'theme';
const saveScope=document.querySelector('[data-material-save-scope]');
saveScope.innerHTML=scopeOptions;
saveScope.value=defaultScope();
const storage=createAssetLibrary({databaseName:WORKBENCH_ASSET_DB});
const images=createSiteSharedImages(globalThis,workshop);
const send=(type,data={})=>parent.postMessage({type,...data},location.origin);
let saving=false;
const patternPicker=document.createElement('div');
patternPicker.className='graphic-material-picker';
patternPicker.innerHTML=assetPanelMarkup;
const pickerActions=patternPicker.querySelector('[data-image-pick-actions]');
pickerActions.after(patternPicker.querySelector('[data-material-status]'));
document.body.append(patternPicker);
const picker=createAssetPanel(document,patternPicker,{
  siteImages:images,sharedAssetsPath:'/assets-library/?workshop='+workshop,canBatch:()=>false,
  async choose(target,asset,sessionValid){
    const valid=()=>sessionValid()&&target.valid();
    let response;
    try {
      response=await fetch(asset.image,{mode:'cors',credentials:'omit',referrerPolicy:'no-referrer'});
      if(!response.ok)throw Error('image request failed');
    }catch{
      if(!valid())return false;
      const purpose=target.label==='表面纹理'?'纹理':'花纹';
      throw Error('这个链接可以显示图片，但图片站没有开放生成'+purpose+'所需的读取权限。可以下载图片后直接上传，或换一个支持读取的图片链接。');
    }
    if(!valid())return false;
    const blob=await response.blob();
    const imported=await prepareGraphicPattern(new File([blob],asset.name,{type:blob.type}),valid);
    return valid()&&target.apply(imported);
  },
});
paperSurfaceSvg=(settings,w,h,id,base)=>surfaceTextureSvg(settings,w,h,id,isPaleTextureBase(base));
paperPatternUpload=(button,valid,apply,label='卡面花纹')=>picker.open({valid,apply,label},button,'images',{
  label,imagesOnly:true,fullscreen:true,directImage:true,externalImage:true,
});
function leave(){
  if (saving) return;
  if (JSON.stringify(paperDraft)!==paperInitial&&!confirm('图片还没有保存，放弃这次修改吗？')) return;
  send('graphic-close');
}
if(params.get('from')==='editor')$('paperClose').textContent='返回美化工坊';
$('paperClose').onclick=leave;
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!picker.active&&!e.defaultPrevented&&!document.querySelector(':popover-open')){e.preventDefault();leave()}
});
window.addEventListener('message',e=>{
  if(e.origin===location.origin && e.source===parent && e.data==='graphic-cancel')leave();
});
$('saveGraphic').onclick=async()=>{
  if(saving||paperPatternBusy)return;
  saving=true;
  const container=paperDialog.querySelector('.paper-shell');
  container.inert=true;
  try {
    const art=createPaperMaterial();
    const saved=await images.addGraphic(art.src,art.name,art,id,saveScope.value);
    send('graphic-close',{saved:saved.id});
  } catch(error) {
    $('paperHelp').textContent=error.message;
  } finally {container.inert=false;saving=false}
};
try {
  const item=id?await storage.get(id):null;
  if(id&&(!item?.graphic||!visibleIn(item,workshop)))throw Error('这张图形已不在素材库。');
  if(id)saveScope.value=item.workshopScope??'shared';
  const patternStart=!id&&params.get('start')==='pattern';
  paperDraft=paperRecipe(patternStart?{shape:'rect',edge:'none'}:item?.graphic);
  paperDraft.name=item?.name||'新图形';
  paperInitial=JSON.stringify(paperDraft);
  resetPaperHistory();
  drawPaperControls();paperDialog.show();renderPaperPreview();
  if(id)$('paperHelp').textContent='更新素材库中的图片，已放入作品的图片保持原样。';
  if(patternStart)focusPaperPattern();else $('paperClose').focus();
  send('graphic-ready');
}catch(error){send('graphic-close',{error:error.message})}
