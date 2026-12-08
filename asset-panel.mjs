import {createAssetLibrary,WORKBENCH_ASSET_DB} from './asset-library.mjs';
import {prepareImageUpload} from './image-processing.mjs';
import {BUILTIN_ICONS,SEND_BUTTONS} from './send-icon-assets.mjs';
import {BUILTIN_IMAGES,MATERIAL_SHAPES} from './material-catalog.mjs';
import {createFontCatalog,fontCatalogMarkup} from './font-catalog-editor.mjs';
import {uniqueId} from './unique-id.mjs';

const materialDragType = 'application/x-huijing-v2-avatar-material';

export const assetPanelMarkup = `<div data-material-panel hidden>
  <header class="material-head">
    <div><p class="crumb" data-material-path></p><h2 tabindex="-1" data-material-heading>素材库</h2></div>
    <button type="button" data-close-material>关闭素材库</button>
  </header>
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
  </div>
  <div class="bar-actions material-tools" data-material-management hidden>
    <button type="button" data-material-batch aria-pressed="false">多选</button>
    <button type="button" data-material-batch-submit hidden></button>
    <button type="button" data-material-hidden hidden aria-pressed="false">查看已隐藏</button>
  </div>
  <p class="subtle" data-material-instructions></p>
  <p class="subtle" data-material-drag-hint hidden>可把素材拖到预览中的头像区。</p>
  <div class="asset-grid" data-material-items></div>
  ${fontCatalogMarkup}
  <div data-material-remove hidden>
    <p data-material-remove-name></p>
    <button type="button" data-material-confirm>确认</button>
    <button type="button" data-material-cancel>取消</button>
  </div>
  <div data-material-upload hidden>
    <button type="button" data-add-material>添加本地图片</button>
    <input type="file" data-material-file accept="image/png,image/jpeg,image/webp,image/gif" hidden>
  </div>
  <p class="subtle" data-material-status role="status"></p>
</div>`;

export function createAssetPanel(document,shadow,{choose,onClose,onOpen,onFontsChanged,canBatch=()=>true,canPlaceShape=()=>true,
  shapeDestinations=()=>[],preferredShapeDestination,canDrop=()=>false,dropTarget,showDrop}={}) {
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
  const status = get('[data-material-status]');
  const dragHint = get('[data-material-drag-hint]');
  const inputTemplate = get('[data-material-file]');
  const add = get('[data-add-material]');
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
  const manages = current=>!current.target && current.tab === 'images' && canBatch();
  const hideText = current=>current.source === 'mine' ? '删除' : current.showHidden ? '恢复显示' : '隐藏';

  async function selectAsset(current,asset,drop,{uploaded=false}={}) {
    if (session !== current || current.choosing) return;
    const controller = new AbortController();
    current.choosing = controller;
    const valid = ()=>session === current && current.choosing === controller && !controller.signal.aborted;
    try {
      let picked = asset;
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
    document.addEventListener('dragover',event=>{
      if (!owned(event)) return;
      event.stopPropagation();
      const point = node.isConnected && draggable(current) ? dropTarget?.(event) : null;
      showDrop?.(point);
      if (!point) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = 'copy';
    },options);
    document.addEventListener('drop',event=>{
      if (!owned(event)) return;
      event.stopPropagation();
      event.preventDefault();
      const point = node.isConnected && draggable(current) && event.dataTransfer.getData(materialDragType)===token ? dropTarget?.(event) : null;
      clearDrag();
      if (point) void selectAsset(current,asset,point);
    },options);
    document.addEventListener('dragleave',event=>{ if (owned(event) && !event.relatedTarget) showDrop?.(null); },options);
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

  function card(current,asset,source) {
    const picking = !!current.target || asset.kind === 'shape', checkboxMode = current.batch && manages(current);
    const node = document.createElement(picking ? 'button' : checkboxMode ? 'label' : 'div');
    node.className = 'material-item';
    const thumbnail = document.createElement('img');
    thumbnail.src = source;
    thumbnail.draggable = false;
    thumbnail.alt = '';
    thumbnail.loading = 'lazy';
    const label = document.createElement('span');
    label.textContent = asset.name;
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
    clearDrag();
    tabs.forEach(tab=>{
      const key = tab.dataset.materialTab;
      tab.hidden = key === 'shapes' ? !current.allowShapes : key === 'fonts' ? !!current.target : current.imagesOnly && key === 'icons';
      tab.setAttribute('aria-pressed',String(current.tab === tab.dataset.materialTab));
    });
    for (const source of sources) source.setAttribute('aria-pressed',String(current.source === source.dataset.materialSource));
    const shapes = current.tab === 'shapes';
    const fontList = current.tab === 'fonts';
    fonts.show(fontList);
    grid.hidden = fontList;
    get('[data-material-sources]').hidden = shapes || fontList;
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
    get('[data-material-upload]').hidden = builtin;
    add.textContent = icon ? '添加本地图标' : '添加本地图片';
    add.disabled = current.uploading || current.loading;
    get('[data-material-instructions]').textContent = builtin ?
      icon ? '绘境原创图标，可沿用按钮颜色。' : '' : '支持 PNG、JPG、WebP 或 GIF，单张最多 16 MiB。';
    updateManagement(current);
    let cards = [];
    if (builtin && icon) cards = Object.entries(BUILTIN_ICONS).map(([id,asset])=>card(current,{kind:'icon',id,name:asset.name},asset.url));
    else if (!current.loading && builtin) {
      const builtinImages = Object.values(BUILTIN_IMAGES)
        .filter(item=>current.hidden.has(item.id) === (!current.target && current.showHidden));
      const practice = current.target?.practiceImage;
      cards = [...(practice ? [card(current,practice,practice.image)] : []),...builtinImages.map(asset=>card(current,asset,asset.url))];
    }
    else if (!current.loading) cards = current.collections[current.tab].map(asset=>card(current,{...asset,kind:'image'},asset.image));
    grid.replaceChildren(...cards);
    if (!cards.length && !current.loading) grid.textContent = builtin ? '这里暂时没有图片。' : icon ? '还没有添加本地图标。' : '还没有添加本地图片。';
    syncDrag();
  }

  async function list(current) {
    const listing = ++current.listing;
    try {
      const [images,icons,hidden] = await Promise.all([library.list(),library.list('icons'),library.hiddenImages()]);
      if (session !== current || listing !== current.listing) return;
      current.collections = {images:images.filter(item=>item.kind === 'upload'),icons:icons.filter(item=>item.kind === 'upload')};
      current.hidden = new Set([...hidden].filter(id=>Object.hasOwn(BUILTIN_IMAGES,id)));
      if (!current.hidden.size) current.showHidden = false;
    } catch (error) { if (session === current && listing === current.listing) status.textContent = error.message; }
    finally { if (session === current && listing === current.listing) { current.loading = false;render(); } }
  }
  function open(target,source,tab='icons',{imagesOnly=false,label,autoSelectUpload=false,allowShapes=false,fullscreen=false}={}) {
    if (session) close();
    const initial = imagesOnly || !target ? 'images' : tab;
    session = {target,trigger:source,tab:initial,fullscreen,categorySources:{images:target && !target.practiceImage ? 'mine' : 'builtin',icons:'builtin'},
      imagesOnly,autoSelectUpload,allowShapes:!target || allowShapes,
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
    bindUpload(session);
    panel.hidden = false;
    removal.hidden = true;
    confirm.disabled = false;
    heading.textContent = target ? '选择素材' : '素材库';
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
    void list(session);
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
    fonts.show(false);
    panel.hidden = true;
    if (current.fullscreen) {
      full.close();
      anchor.after(panel);
    }
    grid.replaceChildren();
    onClose?.();
    if (restoreFocus && current.trigger?.getClientRects().length) current.trigger.focus({preventScroll:true});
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
      current.tab = tab.dataset.materialTab;
      current.source = current.categorySources[current.tab] ?? 'builtin';
    });
  });
  for (const source of sources) source.addEventListener('click',()=>{
    if (session?.source === source.dataset.materialSource) return;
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
        if (ids.length === 1) await library.remove(ids[0],collection);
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
  function bindUpload(current) {
    const control = inputTemplate.cloneNode(false);
    input.replaceWith(control);
    current.input = input = control;
    const valid = ()=>session === current && current.input === control;
    control.addEventListener('cancel',()=>{ if (valid() && current.autoSelectUpload) close(true); });
    control.addEventListener('change',()=>void upload(current,control,valid));
  }
  function launchUpload(current) {
    if (session !== current || current.uploading) return;
    bindUpload(current);
    current.input.click();
  }
  add.addEventListener('click',()=>{ if (session?.source === 'mine') launchUpload(session); });
  async function upload(current,control,valid) {
    const file = control.files?.[0];
    control.value = '';
    if (!file || !valid() || current.uploading || current.source !== 'mine') return;
    current.uploading = add.disabled = true;
    const controller = current.controller = new AbortController();
    const collection = current.tab;
    status.textContent = '正在读取图片…';
    try {
      const prepare = current.prepareUpload ?? prepareImageUpload;
      const result = await prepare(file,{valid,signal:controller.signal});
      if (!result || !valid()) return;
      const name = file.name.replace(/[\u0000-\u001f\u007f]/gu,'').trim().slice(0,80) || (collection === 'icons' ? '我的图标' : '我的图片');
      const asset = await library.add({name,image:result.image},collection);
      if (!valid()) {if (session) void list(session);return;}
      current.collections[collection] = [asset,...current.collections[collection].filter(item=>item.id !== asset.id)];
      status.textContent = '已添加「'+asset.name+'」。';
      if (current.autoSelectUpload && current.target) await selectAsset(current,{...asset,kind:'image'},undefined,{uploaded:true});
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
    fontRecords:()=>library.listFonts(),
    changeMode() {
      if (session && !session.target && session.tab === 'shapes') {stopIO(session);render();}
      else close();
    },
    closeTarget(section) {
      const target = session?.target;
      if (target === section || target?.section === section) close();
    },
    openUpload(target,source,label,prepareUpload) {
      open(target,source,'images',{label,autoSelectUpload:true,imagesOnly:true});
      session.prepareUpload = prepareUpload;
      launchUpload(session);
    },
    get active(){return session !== null;},
  };
}
