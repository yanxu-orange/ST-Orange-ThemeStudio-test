import {importImages} from './import-images.mjs';
import {sharedFontRecords} from './shared-fonts.mjs';
import {previewThumbnail} from './material-thumbnail.mjs';
import {filterOrganizedMaterials,updateFolderOptions} from './material-organization.mjs';
import {normalizeImageUrl,validImageUrl} from './image-sources.mjs';
import {publicThemeUrl} from './theme-export-resources.mjs';
import {openGraphicStudio} from './graphic-open.mjs';
import {createAssetLibrary,WORKBENCH_ASSET_DB} from './asset-library.mjs';
import {prepareImageUpload,MAX_UPLOAD_PIXELS} from './image-processing.mjs';
import {BUILTIN_ICONS,SEND_BUTTONS,iconFolderOptions} from './send-icon-assets.mjs';
import {BUILTIN_IMAGES,MATERIAL_SHAPES} from './material-catalog.mjs';
import {createFontCatalog,fontCatalogMarkup} from './font-catalog-editor.mjs';
import {uniqueId} from './unique-id.mjs';

const materialDragType = 'application/x-huijing-v2-avatar-material';

export const assetPanelMarkup = `<div data-material-panel hidden>
  <header class="material-head">
    <div><p class="crumb" data-material-path></p><h2 tabindex="-1" data-material-heading>素材库</h2></div>
    <button type="button" data-close-material>关闭</button>
  </header>
  <style>
    [data-image-picker] .material-head{flex-wrap:nowrap;align-items:center}
    [data-image-picker] .material-head h2{white-space:nowrap}
    [data-image-picker] .material-head [data-close-material]{flex:none;white-space:nowrap}
    [data-image-picker] [data-image-pick-buttons]{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:7px}
    [data-image-picker] [data-image-pick-buttons]>button:not([hidden]){padding-inline:2px;font-size:14px}
    [data-image-picker] [data-material-instructions]:empty{display:none}
    [data-image-picker] [data-image-pick-buttons]>button:not([hidden]){min-width:0;min-height:44px;justify-self:stretch;white-space:nowrap}
    [data-image-picker] [data-paste-image]:not([hidden]){display:block}
    [data-image-picker] [data-image-pick-buttons]>button[hidden], [data-image-picker] [data-linked-image][hidden]{display:none}
    [data-image-picker] [data-linked-image]:not([hidden]){display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:8px}
    [data-image-picker] [data-linked-image-url]{width:100%;min-width:0;box-sizing:border-box;font-size:16px}
    [data-image-picker] [data-image-ready]:not([hidden]){display:grid;grid-template-columns:minmax(52px,1fr) auto;gap:8px;align-items:center;min-width:0}
    [data-image-picker] [data-image-thumbnail]{min-width:0}
    [data-image-picker] [data-image-thumbnail] img{display:block;width:52px;height:52px;object-fit:contain}
    [data-image-picker] [data-keep-link]:not([hidden]){display:flex;align-items:center;gap:5px;grid-row:auto;grid-column:auto;font-size:13px;min-width:0}
    [data-image-picker] [data-keep-link] input{width:18px;height:18px;flex:none;margin:0;padding:0}
    [data-image-picker] :is([data-use-image],[data-linked-image] button){min-height:40px;white-space:nowrap}
    .workbench .inspector [data-split-image-sources] .material-head{
      position:sticky;top:0;z-index:2;background:var(--pale,var(--wb-surface,#fff));
      box-shadow:0 -22px var(--pale,var(--wb-surface,#fff)),0 4px var(--pale,var(--wb-surface,#fff))
    }
    .workbench .inspector [data-split-image-sources] :is(button,select,input,a){scroll-margin-block-start:60px}
    [data-split-image-sources] [data-material-sources]:not([hidden]){display:flex;min-width:0;gap:2px;flex-wrap:nowrap}
    [data-split-image-sources] [data-material-sources] button{flex:1 0 auto;min-width:0;padding-inline:3px;white-space:nowrap;font-size:14px}
    .workbench:not([data-workbench-mobile]) [data-split-image-sources] .material-filters{display:grid;gap:8px;margin-bottom:8px}
    .workbench:not([data-workbench-mobile]) [data-split-image-sources] .material-tabs button{flex:1 0 0;min-height:36px}
    .workbench:not([data-workbench-mobile]) [data-split-image-sources] :is([data-material-folder],[data-material-favorites],[data-shared-material-manager]):not([hidden]){
      height:38px;color:var(--ink,#2f335b);border:1px solid var(--hair,#dbddec);border-radius:7px;background:var(--wb-surface,#fff)
    }
    .workbench:not([data-workbench-mobile]) [data-split-image-sources] [data-material-favorites][aria-pressed=true]:not([hidden]){background:var(--wash,#edeafb)}
    [data-split-image-sources] [data-picker-filters]:has([data-material-organization]:not([hidden])){
      display:grid!important;grid-template-columns:minmax(0,1fr) auto auto;gap:6px;align-items:center
    }
    [data-split-image-sources] [data-material-organization]:not([hidden]){display:contents}
    [data-split-image-sources] :is([data-material-folder],[data-material-favorites],[data-shared-material-manager]):not([hidden]){
      width:100%;min-width:0;min-height:38px;box-sizing:border-box;margin:0;padding-inline:7px;white-space:nowrap;font-size:14px
    }
    [data-split-image-sources] [data-shared-material-manager]:not([hidden]){display:grid;place-items:center;text-decoration:none;border:1px solid var(--rule,#dbddec);border-radius:7px}
    [data-split-image-sources] [data-material-empty]{text-align:center;padding-block:10px;font-size:13px}
    [data-split-image-sources] [data-material-items] button.material-item span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    [data-split-image-sources] button.material-item [data-numbered-name]{display:flex;max-width:100%}
    [data-numbered-name]>bdi:first-child{min-width:0;overflow:hidden;text-overflow:ellipsis}
    [data-numbered-name]>bdi:last-child{flex:none}
    [data-material-items]>[data-material-empty]{grid-column:1/-1;min-width:0}
    [data-image-picker] [data-material-items] button.material-item{display:grid;grid-template-columns:minmax(0,1fr);justify-items:center;align-content:start;gap:5px;min-width:0;white-space:normal}
    [data-image-picker] [data-material-items] button.material-item span{max-width:100%;overflow-wrap:anywhere}
    [data-image-picker] .material-tabs:has(>[data-material-tab=images]):not(:has(>[data-material-tab]:not([data-material-tab=images]):not([hidden]))){display:none}
  </style>
  <div data-image-pick-actions hidden>
    <div data-image-pick-buttons>
      <button type="button" data-direct-image>上传图片</button>
      <button type="button" data-paste-image aria-expanded="false" aria-controls="asset-linked-image">粘贴链接</button>
    </div>
    <label data-keep-link data-keep-frame><input type="checkbox">同时存到素材库</label>
    <form data-linked-image id="asset-linked-image" hidden>
      <input type="url" maxlength="2048" placeholder="https://" aria-label="图片链接" autocomplete="off" data-linked-image-url>
      <button type="submit">载入图片</button>
    </form>
    <div data-image-ready hidden>
      <span data-image-thumbnail></span>
      <button type="button" data-use-image>使用图片</button>
    </div>
  </div>
  <div class="material-filters">
    <div class="segment material-tabs" role="group" aria-label="素材类别">
      <button type="button" data-material-tab="images" aria-pressed="false">图片</button>
      <button type="button" data-material-tab="shapes" aria-pressed="false">图形</button>
      <button type="button" data-material-tab="icons" aria-pressed="false">图标</button>
      <button type="button" data-material-tab="fonts" aria-pressed="false">字体</button>
    </div>
    <label class="field" data-material-shape-target hidden>添加到<select data-material-shape-destination></select></label>
    <div class="segment material-tabs" role="group" data-material-sources aria-label="素材来源">
      <button type="button" data-material-source="builtin" aria-pressed="false">内置</button>
      <button type="button" data-material-source="mine" aria-pressed="false">我的</button>
      <button type="button" data-material-source="workbench" aria-pressed="false" hidden>我的工作台</button>
    </div>
  </div>
  <select hidden data-icon-folder aria-label="图标文件夹" style="max-width:100%;min-height:36px;width:100%"></select>
  <div data-picker-filters style="display:contents">
  <div class="bar-actions material-tools" data-material-organization hidden>
    <select data-material-folder aria-label="文件夹"><option value="all">全部文件夹</option></select>
    <button type="button" data-material-favorites aria-pressed="false">收藏</button>
  </div>
  <div class="bar-actions material-tools" data-material-management hidden>
    <button type="button" data-material-batch aria-pressed="false">多选</button>
    <button type="button" data-material-batch-submit hidden></button>
    <button type="button" data-material-hidden hidden aria-pressed="false">查看已隐藏</button>
  </div>
  <p class="subtle" data-material-instructions></p>
  <a data-shared-material-manager target="_blank" rel="noopener" hidden>管理素材</a>
  </div>
  <p class="subtle" data-material-drag-hint hidden>可把素材拖到预览中的头像区。</p>
  <div class="asset-grid" data-material-items></div>
  ${fontCatalogMarkup}
  <div data-material-remove hidden>
    <p data-material-remove-name></p>
    <button type="button" data-material-confirm>确认</button>
    <button type="button" data-material-cancel>取消</button>
  </div>
  <div data-material-upload hidden>
    <button type="button" data-make-graphic>图像工作台</button>
    <button type="button" data-add-material>添加本地图片</button>
    <input type="file" data-material-file accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml,.svg" hidden>
  </div>
  <p class="subtle" data-material-status role="status"></p>
</div>`;

export function createAssetPanel(document,shadow,{choose,onClose,onOpen,onFontsChanged,siteImages,sharedAssetsPath,openSharedLibrary,workshop='theme',canBatch=()=>true,canPlaceShape=()=>true,
  shapeDestinations=()=>[],preferredShapeDestination,canDrop=()=>false,dropTarget,showDrop,dragDocuments=()=>[]}={}) {
  const get = selector=>shadow.querySelector(selector);
  const panel = get('[data-material-panel]');
  const anchor = document.createComment('material-panel');
  const full = document.createElement('dialog');
  full.className = 'material-fullscreen';
  full.setAttribute('aria-label','素材库');
  panel.before(anchor);
  shadow.append(full);
  const heading = get('[data-material-heading]');
  const grid = get('[data-material-items]');
  const iconFolder=get('[data-icon-folder]');
  iconFolder.innerHTML=iconFolderOptions;
  iconFolder.onchange=()=>switchList(current=>{current.iconFolder=iconFolder.value;});
  const status = get('[data-material-status]');
  const dragHint = get('[data-material-drag-hint]');
  const inputTemplate = get('[data-material-file]');
  const add = get('[data-add-material]');
  const direct=get('[data-direct-image]'),link=get('[data-linked-image]'),linkInput=get('[data-linked-image-url]');
  const paste=get('[data-paste-image]'), ready=get('[data-image-ready]'), thumbnail=get('[data-image-thumbnail]');
  const keep=get('[data-keep-link]'), keepInput=keep.querySelector('input'), useImage=get('[data-use-image]');
  const removal = get('[data-material-remove]');
  const confirm = get('[data-material-confirm]');
  const batch = get('[data-material-batch]');
  const batchSubmit = get('[data-material-batch-submit]');
  const hiddenView = get('[data-material-hidden]');
  const destination = get('[data-material-shape-destination]');
  const tabs = [...panel.querySelectorAll('[data-material-tab]')];
  const sources = [...panel.querySelectorAll('[data-material-source]')];
  const view = document.defaultView;
  const library = createAssetLibrary({indexedDB:view.indexedDB,databaseName:WORKBENCH_ASSET_DB});
  const fonts = createFontCatalog(document,panel,{library,onChange:onFontsChanged});
  let session = null, drag = null, input = inputTemplate;
  const manager=get('[data-shared-material-manager]');
  if(siteImages&&sharedAssetsPath)manager.href=sharedAssetsPath;
  if(openSharedLibrary){
    manager.setAttribute('aria-haspopup','dialog');
    manager.addEventListener('click',event=>{
      if(!session||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
      event.preventDefault();
      openSharedLibrary(document,manager,{
        workshop,imageSource:session.source==='workbench'?'workbench':'personal',
        onClose:refreshShared,
      });
    });
  }
  let sharedUpdate=0;
  const refreshShared=()=>{
    if(!session)return;
    view.clearTimeout(sharedUpdate);
    sharedUpdate=view.setTimeout(()=>{if(session&&!session.uploading&&!session.removing&&!session.choosing&&!drag)void list(session);},35);
  };
  const organized=typeof siteImages?.organization==='function';
  const folder=get('[data-material-folder]'), favorites=get('[data-material-favorites]');
  const organizeRecords=(current,records)=>current.organization&&current.tab==='images'&&!current.target?.practiceImage
    ? filterOrganizedMaterials(records,current.organization,{folder:current.folder,favorites:current.onlyFavorites}) : records;
  folder.addEventListener('change',()=>{switchList(current=>{current.folder=folder.value;});});
  favorites.addEventListener('click',()=>{switchList(current=>{current.onlyFavorites=!current.onlyFavorites;});});
  siteImages?.subscribe(refreshShared);
  if(siteImages)view.addEventListener('focus',refreshShared);
  const manages = current=>!current.target && current.tab === 'images' && canBatch();
  const hideText = current=>current.source === 'mine' ? '删除' : current.showHidden ? '恢复显示' : '隐藏';

  async function selectAsset(current,asset,drop,{uploaded=false}={}) {
    if (session !== current || current.choosing) return;
    if(current.target?.practiceImage && asset!==current.target.practiceImage)return;
    const controller = new AbortController();
    current.choosing = controller;
    const valid = ()=>session === current && current.choosing === controller && !controller.signal.aborted;
    try {
      // Only the rendered snapshot belongs to a work. Keep the recipe in the library.
      let picked = asset.graphic ? {kind:asset.kind,id:asset.id,name:asset.name,image:asset.image,...asset.srcAssetId&&{srcAssetId:asset.srcAssetId}} : asset;
      if(current.iconPicker&&asset.kind==='icon'){
        // Work images accept raster files. Snapshot only trusted bundled icons.
        const builtin=BUILTIN_ICONS[asset.id];
        if(!builtin)throw Error('未找到内置图标。');
        const image=await readLink(builtin.url,controller.signal);
        if(!valid())return;
        const canvas=document.createElement('canvas');
        const scale=128/Math.max(image.naturalWidth,image.naturalHeight);
        canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));
        canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));
        canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
        picked={kind:'image',id:asset.id,name:builtin.name,...builtin.png&&{srcAssetId:'builtin-'+asset.id},image:canvas.toDataURL()};
      }
      if(typeof picked.image==='string'&&validImageUrl(picked.image)&&!picked.ratio&&current.externalImage){
        const image=await readLink(picked.image,controller.signal);
        picked={...picked,ratio:image.naturalWidth/image.naturalHeight};
      }
      if (asset.file) {
        const response = await view.fetch(asset.url,{signal:controller.signal,credentials:'same-origin',redirect:'error'});
        if (!response.ok) throw Error('无法读取这张内置图片。');
        const blob = await response.blob();
        const file = new view.File([blob],asset.file,{type:blob.type});
        const result = await prepareImageUpload(file,{valid,signal:controller.signal});
        if (!result || !valid()) return;
        picked = {kind:'image',id:asset.id,name:asset.name,image:result.image};
      }
      const target = drop ? {avatarDrop:drop} : asset.kind === 'shape' && !current.target ? {shapeSection:current.shapeSection} : current.target;
      const result = valid() && await choose(target,picked,valid);
      if (result && valid()) {
        close(!result.afterClose);
        result.afterClose?.();
      } else if (uploaded && valid()) status.textContent = '图片已加入素材库，未能插入当前区域。';
    } catch(error) {
      if (valid()) status.textContent = (uploaded ? '图片已加入素材库，插入失败。' : '')+error.message;
    }
    finally { if (current.choosing === controller) current.choosing = null; }
  }

  const draggable = current=>session===current && !current.batch && !current.showHidden && !current.removal && !current.removing &&
    !current.fullscreen && canDrop(current.target);

  function clearDrag() {
    if (!drag) return;
    drag.listeners.abort();
    drag = null;
    showDrop?.(null);
  }

  function syncDrag() {
    const current = session;
    if (!current) return;
    const enabled = draggable(current);
    if (!enabled) clearDrag();
    let hasDraggable = false;
    for (const node of grid.querySelectorAll('[data-material-kind="image"],[data-material-kind="shape"]')) {
      if (node.draggable !== enabled) node.draggable = enabled;
      if (node.dataset.materialKind === 'shape' && !current.choosing) {
        const waiting = !current.target && !current.shapeSection;
        node.disabled = !canPlaceShape() || waiting && !enabled;
        if (waiting && enabled) node.setAttribute('aria-disabled','true');
        else node.removeAttribute('aria-disabled');
      }
      hasDraggable ||= enabled && !node.disabled;
    }
    dragHint.hidden = !hasDraggable;
  }

  function startDrag(event,current,asset,node) {
    if (!node.draggable || !event.dataTransfer || current.choosing || !draggable(current)) return;
    clearDrag();
    const token = uniqueId(), listeners = new AbortController();
    const options = {capture:true,signal:listeners.signal};
    drag = {listeners};
    event.dataTransfer.setData(materialDragType,token);
    event.dataTransfer.effectAllowed = 'copy';
    const owned = event=>drag?.listeners === listeners && event.dataTransfer?.types.includes(materialDragType);
    const destinations = new Set([document,...dragDocuments()]);
    for (const destination of destinations) {
      destination.addEventListener('dragover',event=>{
        if (!owned(event)) return;
        event.stopPropagation();
        const point = node.isConnected && draggable(current) ? dropTarget?.(event) : null;
        showDrop?.(point);
        if (!point) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = 'copy';
      },options);
      destination.addEventListener('drop',event=>{
        if (!owned(event)) return;
        event.stopPropagation();
        event.preventDefault();
        const point = node.isConnected && draggable(current) && event.dataTransfer.getData(materialDragType)===token ? dropTarget?.(event) : null;
        clearDrag();
        if (point) void selectAsset(current,asset,point);
      },options);
      destination.addEventListener('dragleave',event=>{ if (owned(event) && !event.relatedTarget) showDrop?.(null); },options);
    }
    node.addEventListener('dragend',clearDrag,{once:true,signal:listeners.signal});
  }

  function prompt(current,type,ids,label,trigger,bulk=false) {
    if (session !== current || current.removing || !ids.length) return;
    current.removal = {type,ids,trigger,collection:current.tab,bulk};
    get('[data-material-remove-name]').textContent = type === 'delete' ? label+'？作品中已使用的素材会保留。' : label+'？';
    confirm.textContent = '确认'+(type === 'delete' ? '删除' : type === 'show' ? '恢复显示' : '隐藏');
    removal.hidden = false;
    syncDrag();
    confirm.focus();
  }

  const graphicButton=get('[data-make-graphic]');
  const forPattern=({target:t})=>Boolean(t&&!t.practiceImage&&(t.backdropPicker||t.bodyArtSlot||t.page||t.wallpaper));
  async function editGraphic(current,id) {
    if(session!==current||current.uploading||current.loading||current.removing)return;
    try {
      const saved=await openGraphicStudio(document,id,undefined,{pattern:forPattern(current)});
      if(!saved||session!==current)return;
      if(current.tab==='images'){
        current.source=current.categorySources.images=current.splitImages?'workbench':'mine';
        current.folder='all';
        current.onlyFavorites=false;
      }
      await list(current);
      if(session!==current)return;
      const destination=(await siteImages?.listGraphicScopes?.())?.get(saved);
      if(destination&&destination!=='shared'&&destination!==workshop){
        if(session===current)status.textContent=destination==='status'?'已保存到状态栏工坊。':'已保存到美化工坊。';
        return;
      }
      if(session!==current)return;
      status.textContent=current.target?'已保存，点图片即可选用。':'图片和原稿已保存。';
      const card=Array.from(grid.children).find(node=>node.dataset.materialId===saved);
      card?.scrollIntoView({block:'nearest'});
      (card?.matches('button')?card:card?.querySelector('button'))?.focus({preventScroll:true});
    }catch(error){if(session===current)status.textContent=error.message}
  }
  graphicButton.onclick=()=>editGraphic(session);
  function card(current,asset,source) {
    const picking = !!current.target || asset.kind === 'shape', checkboxMode = current.batch && manages(current);
    const node = document.createElement(picking ? 'button' : checkboxMode ? 'label' : 'div');
    node.className = 'material-item';
    const thumbnail = document.createElement('img');
    if(asset.kind==='image'&&current.source!=='builtin')previewThumbnail(thumbnail,node);
    thumbnail.src = source;
    thumbnail.draggable = false;
    thumbnail.alt = '';
    thumbnail.loading = 'lazy';
    const label = document.createElement('span');
    label.textContent = asset.name;
    if(current.splitImages&&current.tab==='images'){
      label.title=asset.name;
      // Keep version numbers visible while the stem shrinks to fit the card.
      const suffix=asset.name.match(/[0-9]{1,4}[）)]?(?:\.[a-z0-9]{2,5})?$/i);
      if(picking&&suffix?.index){
        const stem=document.createElement('bdi'), end=document.createElement('bdi');
        stem.textContent=asset.name.slice(0,suffix.index);
        end.textContent=suffix[0];
        label.dataset.numberedName='';
        label.replaceChildren(stem,end);
        node.setAttribute('aria-label',asset.name);
      }
    }
    node.append(thumbnail,label);
    node.dataset.materialKind = asset.kind;
    node.dataset.materialId = asset.id;
    if (asset.kind==='image' || asset.kind==='shape') node.addEventListener('dragstart',event=>startDrag(event,current,asset,node));
    if (picking) {
      node.type = 'button';
      node.disabled = asset.kind === 'shape' && (!canPlaceShape() || !current.target && !current.shapeSection);
      node.addEventListener('click',async()=>{
        if (session !== current || current.choosing || !node.isConnected || node.getAttribute('aria-disabled') === 'true') return;
        node.disabled = true;
        try { await selectAsset(current,asset); }
        finally { node.disabled = false; }
      });
    } else if (checkboxMode) {
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.checked = current.selected.has(asset.id);
      input.setAttribute('aria-label','选择 '+asset.name);
      node.toggleAttribute('data-material-checked',input.checked);
      input.addEventListener('change',()=>{
        if (session !== current || !current.batch || !manages(current)) return;
        if (input.checked) current.selected.add(asset.id);else current.selected.delete(asset.id);
        node.toggleAttribute('data-material-checked',input.checked);
        updateManagement(current);
      });
      node.prepend(input);
    } else if (current.source === 'mine') {
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = '删除';
      remove.setAttribute('aria-label','删除 '+asset.name);
      remove.dataset.removeMaterialId = asset.id;
      remove.addEventListener('click',()=>prompt(current,'delete',[asset.id],'从素材库删除「'+asset.name+'」',remove));
      if (asset.graphic) {
        const edit=document.createElement('button');
        edit.type='button';edit.textContent='编辑';edit.setAttribute('aria-label','编辑 '+asset.name);
        edit.onclick=()=>editGraphic(current,asset.id);
        node.append(edit);
      }
      node.append(remove);
    }
    return node;
  }

  function updateManagement(current) {
    const show = manages(current);
    get('[data-material-management]').hidden = !show;
    batch.setAttribute('aria-pressed',String(current.batch));
    batch.textContent = current.batch ? '结束多选' : '多选';
    batch.disabled = current.loading || current.removing;
    batchSubmit.hidden = !current.batch || !show;
    batchSubmit.disabled = !current.selected.size || current.removing;
    batchSubmit.textContent = hideText(current)+'所选'+(current.selected.size ? '（'+current.selected.size+'）' : '');
    hiddenView.hidden = !(show && current.source === 'builtin' && current.hidden.size);
    hiddenView.disabled = current.removing;
    hiddenView.textContent = current.showHidden ? '返回内置图片' : '查看已隐藏';
    hiddenView.setAttribute('aria-pressed',String(current.showHidden));
  }
  function render() {
    const current = session;
    if (!current) return;
    get('[data-material-organization]').hidden=!organized||current.tab!=='images'||!!current.target?.practiceImage;
    favorites.setAttribute('aria-pressed',String(!!current.onlyFavorites));
    if(current.organization)updateFolderOptions(folder,current.organization,current.folder);
    else folder.value='all';
    if(organized)current.folder=folder.value;
    iconFolder.hidden=current.tab!=='icons'||current.source!=='builtin';
    iconFolder.value=current.iconFolder||'all';
    grid.removeAttribute("aria-busy");
    const imagePicker = !!(current.directImage&&(current.tab==='images'||current.tab==='icons')&&!current.target?.practiceImage);
    panel.toggleAttribute('data-image-picker',imagePicker);
    get('[data-image-pick-actions]').hidden=!imagePicker;
    paste.hidden=!current.externalImage||(current.tab==='icons'&&!current.iconPicker);
    paste.setAttribute('aria-expanded',String(!!current.linkOpen));
    link.hidden=!current.externalImage||!current.linkOpen;
    ready.hidden=!current.imageReady;
    keep.hidden=!!current.imageReady&&!siteImages&&!current.iconPicker;
    keepInput.disabled=!!current.uploading;
    direct.disabled=paste.disabled=linkInput.disabled=link.querySelector('button').disabled=useImage.disabled=!!current.uploading;
    clearDrag();
    get('[data-material-tab=icons]').parentElement.hidden=!!current.iconPicker;
    tabs.forEach(tab=>{
      const key = tab.dataset.materialTab;
      tab.hidden = !!current.iconPicker || !!current.target?.practiceImage || (key === 'shapes' ? !current.allowShapes : key === 'fonts' ? !!current.target : current.imagesOnly && key === 'icons');
      tab.setAttribute('aria-pressed',String(current.tab === tab.dataset.materialTab));
    });
    for (const source of sources) source.setAttribute('aria-pressed',String(current.source === source.dataset.materialSource));
    const split=current.splitImages&&current.tab==='images';
    panel.toggleAttribute('data-split-image-sources',split);
    get('[data-material-source=mine]').textContent=split?'我的资源':'我的';
    get('[data-material-source=workbench]').hidden=!split;
    manager.hidden=!siteImages||!sharedAssetsPath||current.tab!=='images'||current.source==='builtin';
    const shapes = current.tab === 'shapes';
    const fontList = current.tab === 'fonts';
    fonts.show(fontList);
    grid.hidden = fontList;
    get('[data-material-sources]').hidden = shapes || fontList || !!current.target?.practiceImage;
    const places = canPlaceShape();
    get('[data-material-shape-target]').hidden = !(shapes && !current.target && places);
    if (fontList) {
      get('[data-material-upload]').hidden = true;
      get('[data-material-instructions]').textContent = '';
      updateManagement(current);grid.replaceChildren();syncDrag();
      return;
    }
    if (shapes) {
      get('[data-material-upload]').hidden = true;
      get('[data-material-instructions]').textContent = !places ? '切到编辑后可添加图形。' :
        !current.target && !current.shapeSection ? '先选择图形要放到哪里。' : '';
      updateManagement(current);
      grid.replaceChildren(...MATERIAL_SHAPES.map(asset=>card(current,asset,asset.url)));
      syncDrag();
      return;
    }
    const icon = current.tab === 'icons', builtin = current.source === 'builtin';
    const primary=imagePicker&&!icon;
    const uploadRow=get('[data-material-upload]');
    const home=primary?get('[data-image-pick-buttons]'):uploadRow;
    if(graphicButton.parentElement!==home)home.insertBefore(graphicButton,primary?null:add);
    uploadRow.hidden=builtin||imagePicker;
    add.textContent = icon ? '添加本地图标' : '添加本地图片';
    add.hidden=imagePicker;
    graphicButton.textContent=forPattern(current)?'制作底纹':'图像工作台';
    graphicButton.hidden=icon||current.batch;
    graphicButton.disabled=current.uploading||current.loading;
    add.disabled = current.uploading || current.loading;
    get('[data-material-instructions]').textContent = current.iconPicker?'':builtin ?
      icon ? '原彩图标保留原色，可染色图标可跟随按钮颜色。' : '' : siteImages&&!icon ? '' : '支持 PNG、JPG、WebP、GIF（最多 16 MiB）和静态 SVG（最多 1 MiB，转为 PNG）。';
    updateManagement(current);
    let cards = [];
    if (builtin && icon) cards = Object.entries(BUILTIN_ICONS)
      .filter(([,a])=>iconFolder.value==='all'||a.folder===iconFolder.value)
      .sort(([,a],[,b])=>current.iconPicker?Number(!!b.lock)-Number(!!a.lock):0)
      .map(([id,asset])=>card(current,{kind:'icon',id,name:asset.name},asset.url));
    else if (!current.loading && builtin) {
      const builtinImages = Object.values(BUILTIN_IMAGES)
        .filter(item=>current.hidden.has(item.id) === (!current.target && current.showHidden));
      const practice = current.target?.practiceImage;
      cards = practice ? [card(current,practice,practice.image)] : organizeRecords(current,builtinImages).map(asset=>card(current,asset,asset.url));
    }
    else if (!current.loading) {
      const records=current.collections[current.tab];
      const visible=split?records.filter(asset=>Boolean(asset.graphic)===(current.source==='workbench')):records;
      cards=organizeRecords(current,visible).map(asset=>card(current,{...asset,kind:'image',...(siteImages&&current.tab==='images'&&asset.kind==='upload'?{srcAssetId:asset.id}:{})},asset.image));
    }
    const reading=current.loading&&!(builtin&&icon);
    grid.setAttribute('aria-busy',String(reading));
    if(reading||current.readFailed&&(!builtin||!icon)){
      const message=document.createElement('div');
      message.dataset.materialEmpty='';
      message.setAttribute('role','status');
      message.textContent=reading?'正在读取素材…':'素材读取失败。';
      if(!reading){
        const retry=document.createElement('button');
        retry.type='button';retry.textContent='重试';
        retry.onclick=()=>{if(session===current){current.loading=true;current.readFailed=false;render();void list(current)}};
        message.append(retry);
      }
      cards.unshift(message);
    }
    grid.replaceChildren(...cards);
    if (!cards.length && !current.loading) {
      const empty=document.createElement('span');
      empty.dataset.materialEmpty='';
      empty.textContent=organized&&(current.onlyFavorites||current.folder!=='all')&&current.tab==='images' ? '没有匹配的图片。' : builtin ? '这里暂时没有图片。' : icon ? '还没有添加本地图标。' :
        current.source==='workbench' ? '图像工作台保存的图片会出现在这里。' :
        split ? '勾选「同时存到素材库」，可保留上传和链接图片。' : '还没有添加本地图片。';
      grid.append(empty);
    }
    syncDrag();
  }

  async function list(current) {
    const listing = ++current.listing;
    try {
      const [images,icons,hidden,organization] = current.iconPicker
        ? [[],await library.list('icons'),[],null] : await Promise.all([
        siteImages ? siteImages.list() : library.list(),library.list('icons'),library.hiddenImages(),organized?siteImages.organization():null
      ]);
      if (session !== current || listing !== current.listing) return;
      current.readFailed=false;current.organization=organization;
      current.collections = {images:images.filter(item=>item.kind === 'upload'||item.kind==='url'&&current.externalImage),icons:icons.filter(item=>item.kind === 'upload'||current.iconPicker&&item.kind==='url')};
      current.hidden = new Set([...hidden].filter(id=>Object.hasOwn(BUILTIN_IMAGES,id)));
      if (!current.hidden.size) current.showHidden = false;
    } catch (error) { if (session === current && listing === current.listing) current.readFailed=true; }
    finally { if (session === current && listing === current.listing) { current.loading = false;render(); } }
  }
  function open(target,source,tab='icons',{imagesOnly=false,label,autoSelectUpload=false,allowShapes=false,fullscreen=false,directImage=false,externalImage=false}={}) {
    if (session) close();
    const iconPicker=!!target?.presetPin;
    const initial = iconPicker?'icons':imagesOnly || !target ? 'images' : tab;
    // Only split the image tab, including in mixed image/icon pickers.
    const splitImages=!!(siteImages&&directImage&&!iconPicker&&!target?.practiceImage&&
      panel.closest('.workbench:not([data-book-lesson],[data-orientation]),.status-image-picker'));
    keepInput.checked=false;
    session = {target,iconPicker,splitImages,trigger:source,tab:initial,fullscreen,folder:'all',onlyFavorites:false,categorySources:{images:target && !target.practiceImage ? 'mine' : 'builtin',icons:'builtin'},
      imagesOnly,autoSelectUpload,directImage,externalImage,allowShapes:!target || allowShapes,
      collections:{images:[],icons:[]},hidden:new Set(),selected:new Set(),showHidden:false,loading:true,listing:0};
    if (!target) {
      const options = shapeDestinations();
      session.shapeSection = options.some(item=>item.id === preferredShapeDestination?.()) ? preferredShapeDestination() : '';
      const empty = document.createElement('option');
      empty.value = '';empty.textContent = '选择装饰区域';
      destination.replaceChildren(empty,...options.map(({id,label})=>{
        const option = document.createElement('option');
        option.value = id;option.textContent = label;
        return option;
      }));
      destination.value = session.shapeSection;
    }
    session.source = session.categorySources[initial];
    linkInput.value="";clearReady(session);
    bindUpload(session);
    panel.hidden = false;
    removal.hidden = true;
    confirm.disabled = false;
    const practice=target?.practiceImage;
    heading.textContent = practice ? '本步素材' : target ? (imagesOnly&&directImage?'选择图片':'选择素材') : '素材库';
    get('.material-filters').hidden=!!practice;
    if(iconPicker)heading.textContent='选择图标';
    if(practice)session.loading=false;
    get('[data-material-path]').textContent = label ?? (target ? SEND_BUTTONS[target] : '');
    status.textContent = '';
    render();
    if (fullscreen) {
      full.append(panel);
      full.showModal();
      full.scrollTop=0;
    }
    onOpen?.({fullscreen});
    heading.focus({preventScroll:true});
    if(!practice)void list(session);
  }
  function stopIO(current) {
    clearDrag();
    current.choosing?.abort();current.choosing = null;
    current.controller?.abort();current.controller = null;current.uploading = false;
  }
  function close(restoreFocus=false) {
    if (!session) return;
    const current = session;
    session = null;
    stopIO(current);
    clearReady(current);
    fonts.show(false);
    panel.hidden = true;
    if (current.fullscreen) {
      full.close();
      anchor.after(panel);
    }
    grid.replaceChildren();
    onClose?.();
    if (restoreFocus && current.trigger?.getClientRects().length) {
      current.trigger.focus({preventScroll:true});
      if(current.target?.avatarFrame && current.trigger.closest('[data-workbench-mobile]')){
        current.trigger.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
      }
    }
  }
  function switchList(change) {
    const current = session;
    if (!current || current.removing) return;
    stopIO(current);
    change(current);
    current.showHidden = false;current.batch = false;current.selected.clear();current.removal = null;
    removal.hidden = true;
    status.textContent = '';
    bindUpload(current);
    render();
  }
  for (const tab of tabs) tab.addEventListener('click',()=>{
    if (tab.hidden) return;
    if (session?.tab === tab.dataset.materialTab) return;
    switchList(current=>{
      current.linkOpen=false;keepInput.checked=false;clearReady(current);
      current.tab = tab.dataset.materialTab;
      current.source = current.categorySources[current.tab] ?? 'builtin';
    });
  });
  for (const source of sources) source.addEventListener('click',()=>{
    if (source.hidden || session?.source === source.dataset.materialSource) return;
    switchList(current=>{current.source = current.categorySources[current.tab] = source.dataset.materialSource;});
  });
  destination.addEventListener('change',()=>{
    if (!session || session.target || session.tab !== 'shapes' || !canPlaceShape()) return;
    session.shapeSection = destination.value;
    session.choosing?.abort();session.choosing = null;
    render();
  });
  batch.addEventListener('click',()=>{
    if (!session || !manages(session) || session.loading || session.removing) return;
    session.batch = !session.batch;
    session.selected.clear();
    render();
  });
  hiddenView.addEventListener('click',()=>{
    if (!session || !manages(session) || session.source !== 'builtin' || session.removing) return;
    session.showHidden = !session.showHidden;
    session.batch = false;
    session.selected.clear();
    render();
  });
  batchSubmit.addEventListener('click',()=>{
    if (!session || !manages(session) || !session.batch) return;
    const ids = [...session.selected];
    const type = session.source === 'mine' ? 'delete' : session.showHidden ? 'show' : 'hide';
    prompt(session,type,ids,hideText(session)+'所选 '+ids.length+' 张图片',batchSubmit,true);
  });
  get('[data-close-material]').addEventListener('click',()=>close(true));
  full.addEventListener('cancel',event=>{event.preventDefault();close(true);});
  get('[data-material-cancel]').addEventListener('click',()=>{
    if (!session?.removal || session.removing) return;
    const {trigger} = session.removal;
    session.removal = null;removal.hidden = true;
    syncDrag();
    trigger?.focus();
  });
  confirm.addEventListener('click',async()=>{
    const current = session;
    if (!current?.removal || current.removing) return;
    const {ids,type,collection,bulk} = current.removal;
    if (bulk && !manages(current)) {
      current.removal = null;current.batch = false;current.selected.clear();
      removal.hidden = true;render();
      return;
    }
    current.removing = confirm.disabled = true;
    try {
      if (type === 'delete') {
        if (siteImages && collection === 'images') await siteImages.removeMany(ids);
        else if (ids.length === 1) await library.remove(ids[0],collection);
        else await library.removeMany(ids);
      } else await library.setImageHidden(ids,type === 'hide');
      if (session !== current) {if (session) void list(session);return;}
      current.selected.clear();current.batch = false;
      await list(current);
      if (session === current) status.textContent = (type === 'delete' ? '已删除' : type === 'hide' ? '已隐藏' : '已恢复')+ids.length+' 项素材。';
    } catch (error) { if (session === current) status.textContent = error.message; }
    finally {
      if (session === current) {
        current.removing = confirm.disabled = false;
        current.removal = null;removal.hidden = true;
        render();
        if (current.source === 'mine') add.focus();
        else if (canBatch()) batch.focus();
      }
    }
  });
  panel.addEventListener('keydown',event=>{
    if (event.key !== 'Escape' || event.isComposing) return;
    event.preventDefault();event.stopPropagation();close(true);
  });
  function bindUpload(current,{direct=false}={}) {
    const control = inputTemplate.cloneNode(false);
    control.multiple=!current.target?.practiceImage&&!current.prepareUpload;
    input.replaceWith(control);
    current.input = input = control;
    const valid = ()=>session === current && current.input === control;
    control.addEventListener('cancel',()=>{ if (valid() && current.autoSelectUpload) close(true); });
    control.addEventListener('change',()=>void upload(current,control,valid,direct));
  }
  function launchUpload(current,options) {
    if (session !== current || current.uploading) return;
    bindUpload(current,options);
    current.input.click();
  }
  add.addEventListener('click',()=>{ if (session?.source === 'mine') launchUpload(session); });
  direct.addEventListener('click',()=>{if(session?.directImage)launchUpload(session,{direct:true});});
  paste.addEventListener('click',()=>{
    const current=session;
    if(!current?.externalImage||current.uploading)return;
    current.linkOpen=!current.linkOpen;
    if(current.linkOpen){clearReady(current);status.textContent='';}
    render();
    if(current.linkOpen)linkInput.focus({preventScroll:true});
  });
  linkInput.addEventListener('input',()=>{
    if(!session)return;
    if(session.imageReady){clearReady(session);ready.hidden=true;}
  });
  function clearReady(current){
    current.imageReady=null;
    thumbnail.replaceChildren();
  }
  function showReady(current,asset,image){
    clearReady(current);
    if(current.splitImages&&current.tab==='images'){
      current.source=current.categorySources.images='mine';
      current.folder='all';
      current.onlyFavorites=false;
    }
    current.imageReady={asset};
    image.alt='原图预览';
    previewThumbnail(image,image);
    thumbnail.replaceChildren(image);
    current.linkOpen=false;
    status.textContent='';
    view.requestAnimationFrame(()=>{if(session===current&&current.imageReady?.asset===asset)useImage.focus({preventScroll:true});});
  }
  async function readLink(url,signal){
      const image=new view.Image();
      image.referrerPolicy='no-referrer';
      await new Promise((resolve,reject)=>{
        const fail=()=>reject(Error('无法加载链接图片，请检查链接是否能直接打开。'));
        const finish=(fn)=>()=>{view.clearTimeout(timer);signal.removeEventListener('abort',cancel);image.onload=image.onerror=null;fn();};
        const cancel=finish(fail);
        const timer=view.setTimeout(cancel,10000);
        signal.addEventListener('abort',cancel,{once:true});
        image.onload=finish(resolve);image.onerror=cancel;image.src=url;
      });
    if(!image.naturalWidth||!image.naturalHeight||image.naturalWidth*image.naturalHeight>MAX_UPLOAD_PIXELS)throw Error('图片尺寸超出范围。');
    return image;
  }
  link.addEventListener('submit',async event=>{
    event.preventDefault();
    const current=session;
    if(!current?.externalImage||current.uploading||current.choosing)return;
    const controller=current.controller=new AbortController();
    const valid=()=>session===current&&!controller.signal.aborted;
    current.uploading=true;render();status.textContent='正在读取图片…';
    try{
      const url=publicThemeUrl(normalizeImageUrl(linkInput.value));
      const image=await readLink(url,controller.signal);
      if(!valid())return;
      const name='链接图片',ratio=image.naturalWidth/image.naturalHeight;
      showReady(current,{kind:'image',id:uniqueId(),name,image:url,ratio},image);
    }catch(error){if(valid())status.textContent=error.message;}
    finally{if(valid()){current.uploading=false;current.controller=null;render();}}
  });
  useImage.addEventListener('click',async ()=>{
    const current=session, selection=current?.imageReady;
    if(!selection||current.uploading||current.choosing)return;
    const controller=current.controller=new AbortController();
    const valid=()=>session===current&&!controller.signal.aborted;
    current.uploading=true;render();
    try{
      const {asset}=selection;
      if(keepInput.checked&&!selection.saved){
        if(current.iconPicker){
          const records=await library.list('icons');
          if(valid()&&!records.some(item=>item.image===asset.image))await library.add({name:asset.name,image:asset.image},'icons');
        }else if(siteImages){
          const match=(await siteImages.list()).find(item=>item.kind==='url'&&item.image===asset.image);
          if(valid()&&!match)await siteImages.addLink(asset.image,asset.name);
        }
        selection.saved=true;
      }
      if(valid())await selectAsset(current,asset);
    }catch(error){if(valid())status.textContent=error.message;}
    finally{if(valid()){current.uploading=false;current.controller=null;await list(current);}}
  });
  async function upload(current,control,valid,directUpload) {
    const files=Array.from(control.files);
    const file=files[0];
    control.value = '';
    if (!file || !valid() || current.uploading || !directUpload && current.source !== 'mine') return;
    const save=!directUpload||keepInput.checked;
    current.uploading = add.disabled = true;
    render();
    const controller = current.controller = new AbortController();
    const collection = current.tab;
    status.textContent = '正在读取图片…';
    try {
      const prepare = current.prepareUpload ?? prepareImageUpload;
      if(files.length>1){
        if(directUpload&&!view.confirm('将这 '+files.length+' 张'+(collection==='icons'?'图标':'图片')+'保存到素材库，再从中选择一张使用？'))return;
        clearReady(current);
        current.linkOpen=false;
        const active=()=>valid()&&!controller.signal.aborted;
        const {saved,message}=await importImages(files,async item=>{
          const result=await prepare(item,{valid:active,signal:controller.signal});
          if(!result||!active())return null;
          const asset={name:item.name.replace(/[\u0000-\u001f\u007f]/gu,'').trim().slice(0,80)||'素材',image:result.image};
          return siteImages&&collection==='images'?siteImages.add(asset):library.add(asset,collection);
        },text=>status.textContent=text,active);
        if(!active())return;
        if(saved.length){
          current.source=current.categorySources[collection]='mine';
          current.folder='all';current.onlyFavorites=false;
          if(collection==='icons')siteImages?.notify?.();
          await list(current);
        }
        if(active())status.textContent=message+(saved.length&&current.target?' 点选一个使用。':'');
        return;
      }
      const result = await prepare(file,{valid,signal:controller.signal});
      if (!result || !valid()) return;
      const name = file.name.replace(/[\u0000-\u001f\u007f]/gu,'').trim().slice(0,80) || (collection === 'icons' ? '我的图标' : '我的图片');
      if(!save){
        await selectAsset(current,{kind:'image',id:uniqueId(),name,image:result.image});
        return;
      }
      const asset = siteImages && collection === 'images' ? await siteImages.add({name,image:result.image}) : await library.add({name,image:result.image},collection);
      if (!valid()) {if (session) void list(session);return;}
      current.collections[collection] = [asset,...current.collections[collection].filter(item=>item.id !== asset.id)];
      status.textContent = '已添加「'+asset.name+'」。';
      if (directUpload && current.target) await selectAsset(current,{...asset,kind:'image',...(siteImages&&collection==='images'&&asset.kind==='upload'?{srcAssetId:asset.id}:{})},undefined,{uploaded:true});
    } catch (error) { if (valid()) status.textContent = error.message; }
    finally {
      if (valid()) {
        current.uploading = false;current.controller = null;render();
      }
    }
  }
  return {
    syncDrag,
    open,close,
    fontRecords:onLocal=>sharedFontRecords(library,onLocal),
    changeMode() {
      if (session && !session.target && session.tab === 'shapes') {stopIO(session);render();}
      else close();
    },
    closeTarget(section) {
      const target = session?.target;
      if (target === section || target?.section === section) close();
    },
    openDirectUpload(target,source,label) {
      open(target,source,'images',{label,autoSelectUpload:true,imagesOnly:true,directImage:true,externalImage:true});
      launchUpload(session,{direct:true});
    },
    openUpload(target,source,label,prepareUpload) {
      open(target,source,'images',{label,autoSelectUpload:true,imagesOnly:true,directImage:true});
      session.prepareUpload = prepareUpload;
      launchUpload(session,{direct:true});
    },
    get active(){return session !== null;},
  };
}
