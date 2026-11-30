import {legacyDecorationUrl} from './legacy-decorations.mjs';
import {createAlignmentGuides,renderAlignmentControls} from './editor-alignment.mjs';
import {canvasEnabled,headerCanvasScale,projectHeaderConfig,designInnerWidth} from './header-canvas.mjs';
import {headerTextStack} from './header-text-stack.mjs';
import {requestExportName} from './export-name.mjs';
import {requestThemeExport,downloadTheme} from './theme-export/dialog.mjs';
import {createGlassEditor} from './glass-editor.mjs';
import { avatarCombinationScheme, freshBlankScheme } from './default-layout.mjs';
import { activateEditedRegion } from './edit-activation.mjs';
import { createCombinationLibrary } from './combination-library.mjs';
import { captureCombination, applyCombination, inspectCombinationConflicts, builtinPageCombination } from './region-combinations.mjs';
import { combinationContext } from './combination-context.mjs';
import { createCombinationPreview } from './combination-preview.mjs';
import { rebaseBundledFontLinks } from './spring-fonts.mjs';
import { portableScheme } from './portable-scheme.mjs';
import { createCustomWorkStorage } from './custom-work-storage.mjs';
import { createWorkLibrary } from './work-library.mjs';
import { installWorkbenchSkins } from './workbench-skins.mjs';
import { createWorkbenchAssetBatch } from './workbench-asset-batch.mjs';
import { BUILTIN_TEMPLATES, createBuiltinTemplateLibrary } from './builtin-template-library.mjs';
import { READING_FLAT_HOME_ASSET, READING_MAT_ASSET, READING_WORKS } from './reading-template.mjs';
import { FLORAL_WINDOW_FRAME } from './reading-floral-window.mjs';
import { DESKTOP_PORTRAIT_ID } from './reading-desktop-portrait.mjs';
import { createSchemeModel } from './scheme-model.mjs';
import { createIconControlsEditor } from './icon-controls-editor.mjs';
import { createLayerEditor } from './layer-editor.mjs';
import { createTextEditor } from './text-editor.mjs';
import { createFontFieldsEditor } from './font-fields-editor.mjs';
import { AVATAR_EDITOR_TABS, createAvatarEditor } from './avatar-editor.mjs';
import { createPropertyControls } from './property-controls.mjs';
import { createPageAppearanceEditor } from './page-appearance-editor.mjs';
import { createPageHeaderEditor } from './page-header-editor.mjs';
import { createChromeEditor } from './chrome-editor.mjs';
import { createNativeControlsEditor } from './native-controls-editor.mjs';
import { createReasoningEditor } from './reasoning-editor.mjs';
import { resolveMetadata } from './native-metadata.mjs';
import { PAGE_TITLE_SUBTITLE_TARGETS } from './page-title-subtitle.mjs';
import { createWorkshopEntries } from './workshop-entries.mjs';
import { installWorkshopEventBoundary } from './workshop-events.mjs';
import { createLiveCanvas } from './live-canvas.mjs';
import { normalizeCommonConfig } from './common-style.mjs';
import { normalizePageConfig, PAGE_ROOTS } from './page-style.mjs';
import { normalizePageHeaders, PAGE_HEADER_PAGES } from './page-headers.mjs';
import { createImageDisplay } from './image-display.mjs';
import { createSchemeStorage, APPLIED_SCHEME_KEY } from './scheme-storage.mjs';
import { createFontLibrary, renderFontLibrary } from './font-library.mjs';
import { createAssetLibrary } from './asset-library.mjs';
import {
  createIconLibrary,
  renderIconLibrary,
  ICON_LIBRARY_CSS,
} from './icon-library.mjs';
import { prepareImageUpload } from './image-processing.mjs';
import { normalizeImageUrl } from './image-sources.mjs';
import { installWorkbenchLauncher } from './launcher-drag.mjs';
import { syncRegionOrder } from './region-layers.mjs';
import { ORNAMENT_DIVIDER, shapeDataUrl, SHAPE_NAMES } from './shape-assets.mjs';
import { updateHeaderArtworkClip } from './header-art-clip.mjs';
import { previewFrameGeometry } from './preview-layout.mjs';
import { NUMERIC_STEPPER_CSS } from './numeric-stepper.mjs';
import { createColorPicker } from './color-picker.mjs';
import {
  createScrollbarVisibility,
  normalizeScrollbars,
} from './scrollbars.mjs';
import { installMobileFlow } from './mobile-flow.mjs';
import { createLayerDrag } from './layer-drag.mjs';
import { normalizeAvatarFill } from './avatar-fill.mjs';
import { createInputFitBridge } from './chrome-adapter.mjs';
import { normalizeChromeConfig, DRAWERS, INPUT_ICONS } from './chrome.mjs';
import { sceneWidth, normalizeTextScene } from './text-scene.mjs';
import { normalizeNativeConfig, resolveNativeActions } from './native.mjs';
import {
  footerBaseHeight,
  footerKey,
  normalizeFooterConfig,
} from './footer.mjs';
import { normalizeReasoningConfig } from './reasoning.mjs';
import { createBodyCardEditors } from './body-card-editor.mjs';
import {
  CAPTION_LIMIT,
  captionKey,
  normalizeCaptionConfig,
} from './captions.mjs';
import {
  PAGE_NAMES,
  supportsLayers,
  editKinds,
  describeWorkbenchObjects,
  workbenchMarkup,
  groupPropertySurfaces,
  createWorkbench,
  normalizeSelection,
  layerRegion,
  layoutWidths,
  mobileGeometry,
} from './workbench-ui.mjs';
import { newLayer, migrateLayers, clone, LAYER_LIMIT } from './layers.mjs';
import { snapshotDraft } from './draft-snapshot.mjs';
import { assetUrl, builtinAssetGroups } from './catalog.mjs';
import { createBuiltinAssetLibrary } from './builtin-asset-library.mjs';
import { validatePhotos } from './photos.mjs';
import { createLiveAdapter } from './live-adapter.mjs';
import { validateTextItems } from './text-layout.mjs';

await (async () => {
  'use strict';
  if (document.getElementById('orange-theme-lab')) return;
  const schemeStorage = createSchemeStorage();
  const appliedStorage = createSchemeStorage({ key: APPLIED_SCHEME_KEY });
  let workLibrary = null, combinationLibrary = null;
  let appliedSnapshot = null,
    applying = false,
    exiting = false,
    applicationLoadError = null;
  let loadError = null;
  const { fonts, base, templates, field, groups, validate } =
    createSchemeModel();
  let config = validate(freshBlankScheme(templates.blank)),
    saved = null,
    history = [],
    active = false,
    workshopHomeVisible = false,
    panel,
    selected = 'global',
    selectedLayerId = config.layers[0]?.id,
    photoScope = 'ai',
    statScope = 'ai',
    actionScope = 'ai',
    gestureSelection = null,
    textItemKey = 'name',
    editEpoch = 0,
    cancelCrop = null,
    imageUploadAbort = null,
    uploadFeedback = null,
    libraryPurpose = 'layer',
    libraryTarget = '',
    materialCategory = 'images',
    iconLibraryTab = 'builtin',
    iconTargetKey = 'input:options_button',
    reasoningAnchor = 'reasoning-entry',
    previewChatWidth = 0;
  config = normalizePageHeaders(
    normalizePageConfig(normalizeCommonConfig(config)),
  );
  let currentWorkName = '';
  const assetLibrary = createAssetLibrary();
  const builtinAssets = createBuiltinAssetLibrary();
  const iconLibrary = createIconLibrary();
  let disposeIconLibrary = null,
    disposeFontLibrary = null;
  const fontLibrary = createFontLibrary();
  const host = document.createElement('div');
  host.id = 'orange-theme-lab';
  document.body.append(host);
  installWorkshopEventBoundary(host);
  const shadow = host.attachShadow({ mode: 'open' });
  const imageDisplay = createImageDisplay({
    document,
    selector: 'img[data-layer-id], [data-library-asset] img',
  });
  const blankDraft = snapshotDraft(config);
  const recoverableDraft = () => saved ?? appliedSnapshot ?? blankDraft;
  function sameDraft(a, b) {
    if (a === b) return true;
    if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b)) return false;
    const keys = Object.keys(a);
    return keys.length === Object.keys(b).length &&
      keys.every(key => Object.hasOwn(b, key) && sameDraft(a[key], b[key]));
  }
  const hasUnsavedDraft = () => !sameDraft(config, recoverableDraft());

  const scrollbarVisibility = createScrollbarVisibility({
    document,
    ownShadow: shadow,
  });
  const make = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  };
  try {
    const raw = await schemeStorage.load();
    if (raw !== null) {
      saved = validate(rebaseBundledFontLinks(JSON.parse(raw), import.meta.url));
      config = clone(saved);
      selectedLayerId = config.layers[0]?.id;
    }
  } catch (error) {
    loadError = error;
    console.warn('[主题编辑实验] 保存方案未载入', error.message);
  }
  try {
    const raw = await appliedStorage.load();
    if (raw !== null) appliedSnapshot = validate(rebaseBundledFontLinks(JSON.parse(raw), import.meta.url));
  } catch (error) {
    applicationLoadError = error;
    console.warn('[主题工坊] 已应用方案未载入', error.message);
  }
  let noticeTimer;
  function notify(text, duration = 4500) {
    const n = shadow.querySelector('#notice');
    const visibleNotice = shadow.querySelector('#visible-notice');
    n.textContent = text;
    visibleNotice.textContent = text;
    clearTimeout(noticeTimer);
    if (duration) {
      noticeTimer = setTimeout(() => {
        n.textContent = '';
        visibleNotice.textContent = '';
      }, duration);
      noticeTimer.unref?.();
    }
  }
  let saveState = saved ? 'saved' : 'draft';
  function syncSaveState() {
    shadow.querySelector('#save').disabled = saveState === 'saving';
    shadow.querySelector('#save-state').textContent = {
      draft: '草稿未保存',
      saving: '正在保存…',
      saved: '已保存方案',
      failed: '未保存',
    }[saveState];
  }
  function setSaveState(state) {
    saveState = state;
    syncSaveState();
  }
  let pendingRegionEdit = null;
  function remember(activateRegion = true) {
    pendingRegionEdit = activateRegion ? { ui: { ...ui }, config } : null;
    if (saveState !== 'saving') setSaveState('draft');
    history.push(snapshotDraft(config));
    if (history.length > 40) history.shift();
  }
  shadow.innerHTML = workbenchMarkup();
  shadow.append(
    make(
      'style',
      '',
      ICON_LIBRARY_CSS +
        '.material-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(100px,1fr));gap:10px}.material-card{display:flex;flex-direction:column;gap:6px;align-items:center;text-align:center;padding:8px;min-width:0;font-size:12px}.material-card img{width:100%;height:84px;object-fit:contain}.material-grid[hidden]{display:none}.font-library-card{padding:12px 0;border-bottom:1px solid #d5ded7}.font-library-preview{font-size:22px;margin:10px 0}.font-library-form{padding:12px 0}.font-library-form[hidden]{display:none}' +
        '[data-material-category][aria-pressed=true]{font-weight:700;background:#e7eee9;color:#31493e;border-color:#6f8973}',
    ),
  );
  installWorkbenchLauncher(shadow.querySelector('.launcher'));
  const colorPicker = createColorPicker({ document, root: shadow });
  const numericStyle = make('style');
  numericStyle.textContent = NUMERIC_STEPPER_CSS;
  shadow.append(numericStyle);
  let materialSession = null,
    managerReturn = null;
  // A material visit owns only the editing selection, never workspace layout or
  // the native page observed while the picker is open.
  const materialSelection = ({
    page,
    commonPart,
    region,
    kind,
    object,
    mode,
    mobileView,
  }) => ({ page, commonPart, region, kind, object, mode, mobileView });
  const workbench = createWorkbench(shadow, {
      avatarTabs: AVATAR_EDITOR_TABS,
      getAvatarTab: () => getAvatarTab(),
      setAvatarTab: (tab) => setAvatarTab(tab),
      onNavigate: ({ libraryOpened = false, previous } = {}) => {
        invalidateEditing();
        if (libraryOpened) {
          managerReturn = {
            selection:
              materialSession?.selection ||
              managerReturn?.selection ||
              materialSelection(
                previous || { ...ui, mode: 'edit', mobileView: 'adjust' },
              ),
            scroll: shadow.querySelector('.fields').scrollTop,
            inspectorScroll: shadow.querySelector('.inspector').scrollTop,
          };
          materialCategory = 'images';
        } else managerReturn = null;
        materialSession = null;
        libraryPurpose = 'manager';
        libraryTarget = '';
        iconTargetKey = '';
        renderFields();
      },
      onLayout: () => {
        if (active || workshopHomeVisible) updateWorkbenchLayout();
      },
    }),
    ui = workbench.ui;
  function closeWorkbenchSidePanel(trigger, keep) {
    if (!active) return;
    const visiblePanels = [
      [workLibrary, shadow.querySelector('.work-library[aria-modal=false]:not([hidden])')],
      [combinationLibrary, shadow.querySelector('.combination-library[aria-modal=false]:not([hidden])')],
    ];
    for (const [library, panel] of visiblePanels) {
      if (library === keep || !panel) continue;
      const moveFocus = panel.contains(shadow.activeElement);
      library.hide({ focus: false });
      if (moveFocus) trigger.focus?.({ preventScroll: true });
    }
  }
  shadow.querySelector('.bar').addEventListener('click', (event) => {
    const trigger = event.target.closest('#mode-library, #full-view, [aria-label="打开工坊首页"]');
    if (trigger) closeWorkbenchSidePanel(trigger);
  }, { capture: true });
  shadow
    .querySelector('#material-back')
    .addEventListener('click', returnFromMaterials);
  shadow.querySelector('#open-region-combinations').addEventListener('click', (event) => {
    const target = combinationContext(ui);
    if (target) {
      closeWorkbenchSidePanel(event.currentTarget, combinationLibrary);
      combinationLibrary.show(target, event.currentTarget);
    }
  });
  shadow.addEventListener('keydown', (event) => {
    if (
      event.key === 'Escape' &&
      ui.mode === 'library' &&
      !event.defaultPrevented
    ) {
      event.preventDefault();
      event.stopPropagation();
      returnFromMaterials();
    }
  });
  function openMaterialPicker(
    purpose,
    category = 'images',
    target = '',
    onUse = null,
    { replacingLayer = '', nativeTarget = null } = {},
  ) {
    invalidateEditing();
    managerReturn = null;
    materialSession = Object.freeze({
      purpose,
      target,
      onUse,
      replacingLayer,
      nativeTarget,
      nativeActions:
        purpose === 'native-edit-icon' || purpose === 'native-more-icon'
          ? resolveNativeActions(
              config.nativeStyle.actions,
              actionScope === 'user',
            )
          : null,
      selection: Object.freeze(materialSelection(ui)),
      scroll: shadow.querySelector('.fields').scrollTop,
      inspectorScroll: shadow.querySelector('.inspector').scrollTop,
      config,
    });
    libraryPurpose = purpose;
    libraryTarget = target;
    materialCategory = category;
    ui.mode = 'library';
    renderFields();
    shadow.querySelector('.fields').scrollTop = 0;
    shadow.querySelector('.inspector').scrollTop = 0;
  }
  function returnFromMaterials() {
    const session = materialSession || managerReturn;
    invalidateEditing();
    materialSession = null;
    managerReturn = null;
    libraryPurpose = 'manager';
    libraryTarget = '';
    if (session) Object.assign(ui, session.selection);
    else ui.mode = 'edit';
    ui.libraryExpanded = false;
    renderFields();
    if (session) {
      shadow.querySelector('.fields').scrollTop = session.scroll;
      shadow.querySelector('.inspector').scrollTop = session.inspectorScroll;
    }
  }
  const MATERIAL_TARGETS = [
    ['header', '聊天 / 头像区'],
    ['message', '聊天 / 消息整体'],
    ['reasoning-entry', '聊天 / 思维入口'],
    ['reasoning-body', '聊天 / 思维正文'],
    ['footer', '聊天 / 尾部区'],
    ['input', '首页和全局 / 共用输入区'],
  ];
  function materialDestination(purpose,target){
    const region=MATERIAL_TARGETS.find(([id])=>id===target)?.[1];
    if(region)return region.split(' / ').at(-1);
    if(purpose==='avatar-composition')return '头像组合';
    if(purpose==='canvas-wallpaper')return '聊天壁纸';
    if(purpose==='page-background')return (PAGE_HEADER_PAGES[ui.page]||'当前页面')+'背景';
    if(purpose==='page-header'||purpose==='page-scene')return (PAGE_HEADER_PAGES[ui.page]||'当前页面')+'头部';
    if(purpose==='reasoning-background')return '思维入口背景';
    if(purpose.startsWith('chrome:')||purpose.startsWith('native-'))return '当前按钮';
    return '';
  }
  function addImageLayer(source,target){
    const layer=newLayer(source.shape?'shape':source.asset?'asset':'custom',{
      name:source.name,asset:source.asset||'',image:source.image||'',
      ...(source.shape?{shape:source.shape}:{}),opacity:1,anchor:target,
    });
    config.layers.push(layer);
    selectedLayerId=layer.id;
    return layer;
  }
  function addDirectImageUpload(parent,{destination,replacement=false,current,commit,disabled=false}){
    const trigger=make('button','','上传新图'),upload=make('input');
    trigger.type='button';trigger.id='upload-current-image';trigger.disabled=disabled;
    trigger.setAttribute('aria-label',(replacement?'上传新图以更换':'上传新图到')+destination);
    upload.type='file';upload.hidden=true;
    upload.accept='image/png,image/apng,image/jpeg,image/webp,image/gif';
    upload.setAttribute('aria-label',replacement?'选择用于更换'+destination+'的图片':'选择'+destination+'图片');
    parent.append(trigger,upload);
    trigger.addEventListener('click',()=>upload.click());
    upload.addEventListener('change',async()=>{
      const file=upload.files[0];
      upload.value='';
      if(!file||disabled||!current())return;
      const original=config;
      invalidateEditing();
      const controller=new AbortController(),epoch=editEpoch;
      imageUploadAbort=controller;
      const valid=()=>active&&editEpoch===epoch&&config===original&&current();
      trigger.disabled=true;
      try{
        const prepared=await prepareImageUpload(file,{valid,signal:controller.signal});
        if(!prepared||!valid())return;
        const choice=await cropImage(prepared.image,valid,{destination,replacement});
        if(!choice||!valid())return;
        const source={name:file.name.slice(0,80)||'我的图片',image:choice.image};
        if(commit(source)===false)return;
        if(choice.store){
          const result=replacement?'图片已更换':'图片已放入';
          try{
            await assetLibrary.add(source);
            if(active&&config===original)notify(result+'，并保存到素材库。');
          }catch(error){
            if(active&&config===original)notify(result+'，素材库保存失败：'+error.message);
          }
        }
      }catch(error){
        if(valid())notify(uploadFailure(error));
      }finally{
        if(imageUploadAbort===controller)imageUploadAbort=null;
        if(trigger.isConnected)trigger.disabled=disabled;
      }
    });
  }
  function targetForRegion() {
    return ui.page === 'home' && ui.region === 'input'
      ? 'input'
      : ui.page === 'chat'
        ? {
            header: 'header',
            overall: 'message',
            reasoning: reasoningAnchor,
            footer: 'footer',
          }[ui.region] || ''
        : '';
  }
  function revealMaterialTarget(region, kind, object) {
    returnFromMaterials();
    if (kind === 'image') {
      ui.kind = kind;
      ui.object = object;
      selectedLayerId = object;
      renderFields();
    }
  }

  panel = shadow.querySelector('.panel');
  const extraStyle = make('style');
  extraStyle.textContent = `.page-art-preview{display:block;width:100%;max-height:112px;object-fit:contain;border:1px solid #dde4dc;border-radius:0;margin-top:10px;background:#f3f4ed}.material-source-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center;min-width:0}.material-source-row select{min-width:0;width:100%}.material-source-row button{white-space:nowrap}.material-source-row select{min-height:40px}.material-source-row button{min-height:44px}textarea{font:inherit;font-size:var(--wb-font-body);width:100%;min-height:100px;resize:vertical;border:1px solid #dce3d6;border-radius:0;padding:8px;background:white;color:#344d3e;line-height:1.6}input[aria-invalid=true]{border-color:#b86b63}.layer-list{display:grid;gap:5px;max-height:180px;overflow:auto;margin:12px 0}.layer-list button{display:flex;align-items:center;gap:9px;text-align:left;padding:7px}.layer-list button[aria-pressed=true]{background:#edf3e9;border-color:#7d9a78}.layer-list img{width:34px;height:34px;object-fit:contain;background:#f1eee5;border-radius:0}.layer-list span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.number-input{width:80px;padding:5px;border:1px solid #dce3d6;border-radius:0}.crop-dialog{border:1px solid #dce3d6;border-radius:0;width:min(560px,94vw);max-height:92vh;overflow:auto;padding:22px;color:#31493e;background:#fffdf8;font:14px/1.5 system-ui,sans-serif}.crop-dialog::backdrop{background:#1e302666}.crop-dialog canvas{display:block;max-width:100%;max-height:40vh;object-fit:contain;margin:14px auto;background:repeating-conic-gradient(#eee 0% 25%,white 0% 50%) 50% / 16px 16px}.crop-dialog h3{margin:0 0 6px;font-size:16px;font-weight:600}.crop-dialog .actions{margin-top:16px}.layer-count{font-size:12px;color:#7c8975;margin-top:12px}`;
  shadow.append(extraStyle);
  const nativeFit = createInputFitBridge({
    document,
    load: () =>
      import(
        new URL('../../../RossAscends-mods.js', import.meta.url).href
      ).then((m) => m.autoFitSendTextAreaDebounced),
  });
  const fitInput = () => {
    if (!document.defaultView?.location?.protocol?.startsWith('http')) return;
    return nativeFit();
  };
  const canvas = createLiveCanvas({
    document,
    onPage: (page) => {
      if (active) workbench.syncViewedPage(page);
    },
  });
  const liveAdapter = createLiveAdapter({
    document,
    resolveArtwork: artworkUrl,
    fitInput,
    onRender: ({ nodes = [], chromeChanged = false, pageHeaderNodes = [] }) => {
      if (!active) return;
      updateFontStatuses();
      if (!headerDrag.dragging) headerDrag.refresh(pageHeaderNodes);
      if (!layerDrag.dragging)
        layerDrag.refresh([
          ...nodes,
          ...(chromeChanged
            ? [document.querySelector('#send_form')].filter(Boolean)
            : []),
        ]);
      refreshAlignmentControls();
    },
  });
  function previewTextTarget(node) {
    if (ui.page !== 'chat') return null;
    const id = node.dataset.captionId,
      footerId = node.dataset.footerCaptionId,
      key =
        node.dataset.textItem ||
        (node.classList.contains('name_text')
          ? 'name'
          : node.classList.contains('timestamp')
            ? 'time'
            : undefined);
    if (node.classList.contains('otl-live-reasoning'))
      return {
        item: config.reasoningStyle.entry.labelPosition,
        selected: ui.region === 'reasoning' && ui.kind === 'entry',
        percentX: false,
        minX: -500,
        maxX: 500,
        minY: -500,
        maxY: 500,
      };
    if(!footerId&&config.headerTextStack){
      const stack=headerTextStack(config,node.closest('.mes[data-otl-live]')?.getAttribute('is_user')==='true');
      if(id?stack.caption?.id===id:stack[key])return null;
    }
    if (!id && !footerId && ['name', 'time'].includes(key)) {
      const msg = node.closest('.mes[data-otl-live]'),
        user = msg?.getAttribute('is_user') === 'true',
        value = resolveMetadata(config, user)[key];
      if (value) {
        const pixels=canvasEnabled(config)&&value.region==='header',canvasScale=pixels?headerCanvasScale(config,msg.clientWidth):1;
        const parent =
          value.region === 'body-top'
            ? msg.querySelector('.mes_text')
            : node.closest('.ch_name');
        let width = sceneWidth(msg, config);
        if (value.region === 'body-top' && parent) {
          const rect = parent.getBoundingClientRect(),
            style = document.defaultView?.getComputedStyle?.(parent);
          width = Math.max(
            1,
            rect.width -
              (parseFloat(style?.paddingLeft) || 0) -
              (parseFloat(style?.paddingRight) || 0),
          );
        }
        return {
          item: value,
          canvasScale,percentX:!pixels,minX:pixels?-4000:-100,maxX:pixels?4000:200,
          selected:
            ui.region === 'header' && ui.kind === 'text' && ui.object === key,
          parent,
          width,
          maxY: 1600,
        };
      }
    }
    const item = footerId
      ? config.footerCaptions.find((c) => c.id === footerId && c.visible)
      : id
        ? config.captions.find((c) => c.id === id && c.visible)
        : config.textItems[key];
    if (!item) return null;
    const region = footerId ? 'footer' : 'header',
      object = footerId ? footerKey(footerId) : id ? captionKey(id) : key;
    const parent = node.closest(footerId ? '.otl-footer' : '.ch_name');
    const pixels=canvasEnabled(config)&&!footerId;
    return {
      item,
      selected:
        ui.region === region && ui.kind === 'text' && ui.object === object,
      canvasScale:pixels?headerCanvasScale(config,node.closest('.mes').clientWidth):1,percentX:!pixels,minX:pixels?-4000:-100,
      maxX: pixels?4000:footerId ? 100 : 200,
      maxY: footerId ? 400 : 1600,
      parent,
      width: footerId
        ? parent.clientWidth ||
          parent.getBoundingClientRect().width ||
          Math.max(1, config.cardWidth - (config.cardPadding ?? 24) * 2)
        : sceneWidth(node.closest('.mes[data-otl-live]'), config),
    };
  }
  function previewLayerTarget(node, item) {
    if (canvasEnabled(config)&&['header','avatar'].includes(item.anchor)){const msg=node.closest('.mes'),scale=headerCanvasScale(config,msg.clientWidth),projected=projectHeaderConfig(config,msg.clientWidth);return {canvasScale:scale,maxSize:4000,onPreview:item.anchor==='header'?()=>updateHeaderArtworkClip(node,item,sceneWidth(msg,projected),Math.max(0,(msg.getAttribute('is_user')==='true'?projected.userHeaderHeight??projected.headerHeight:projected.headerHeight)-(projected.cardPadding??24)),projected.cardPadding??24):undefined};}
    if (item.anchor === 'header')
      return {
        onPreview: () =>
          updateHeaderArtworkClip(
            node,
            item,
            sceneWidth(node.closest('.mes[data-otl-live]'), config),
            Math.max(0, (node.closest('.mes')?.getAttribute('is_user')==='true' ? config.userHeaderHeight ?? config.headerHeight : config.headerHeight) - (config.cardPadding ?? 24)),
            config.cardPadding ?? 24,
          ),
      };
    if (item.anchor !== 'footer') return {};
    const root = node.closest('.otl-footer'),
      scene = root.querySelector('.otl-footer-scene'),
      flow = root.querySelector('.otl-footer-flow'),
      width =
        root.clientWidth ||
        root.getBoundingClientRect().width ||
        Math.max(1, config.cardWidth - (config.cardPadding ?? 24) * 2);
    const images = [...scene.querySelectorAll('.otl-footer-image')],
      others = config.layers.filter((l) => l.id !== item.id),
      fixed = footerBaseHeight(
        flow.getBoundingClientRect().height,
        width,
        others,
        images,
      ),
      ratio =
        node.naturalWidth > 0 && node.naturalHeight > 0
          ? node.naturalHeight / node.naturalWidth
          : 1;
    const parentHeightForWidth = (nextWidth, nextHeight, sizing=item.imageSizing) =>
      Math.max(
        fixed,
        item.imageSizing
          ? footerBaseHeight(flow.getBoundingClientRect().height,width,[{...item,width:nextWidth,imageSizing:{...sizing,...(nextHeight===undefined?{}:{height:nextHeight})}}],images)
          : item.kind === 'shape'
          ? item.heightUnit === 'px'
            ? (nextHeight ?? item.height)
            : item.widthUnit === 'percent'
              ? (width * nextWidth) / 100
              : nextWidth
          : (item.widthUnit === 'percent'
              ? (width * nextWidth) / 100
              : nextWidth) * ratio,
      );
    return {
      parent: scene,
      height: parentHeightForWidth(item.width),
      parentHeightForWidth,
    };
  }
  let snapEnabled=true,alignmentControlsPending=true;
  const alignmentGuides=createAlignmentGuides(document);
  function alignmentCandidate(node){
    const msg=node.closest('.mes[data-otl-live]');if(!msg)return true;
    const actor=msg.getAttribute('is_user')==='true'?'user':'ai';
    if(ui.kind==='avatar')return actor===photoScope;
    if(ui.kind==='text'&&['name','time'].includes(ui.object))return actor===metadataScope;
    return true;
  }
  function alignmentRegion(node,target,parent){
    if(ui.region==='page-header')return parent;
    if(node.closest('#send_form'))return node.closest('#send_form');
    if(target.image){
      const anchor=target.item.anchor;
      if(anchor==='avatar')return node.closest('.otl-avatar-art-frame');
      if(anchor==='header')return node.closest('.mes').querySelector(':scope > .mes_block > .ch_name');
      if(anchor==='message')return node.closest('.mes');
      if(anchor==='footer')return node.closest('.otl-footer').querySelector('.otl-footer-scene');
      if(anchor==='reasoning-entry')return node.closest('.mes_reasoning_header');
      if(anchor==='reasoning-body')return node.closest('.mes_reasoning');
      return null;
    }
    return target.parent||parent;
  }
  function refreshAlignmentControls(){
    const container=shadow.querySelector('.fields');if(!alignmentControlsPending||!container||!active||ui.mode!=='edit')return;
    const rendered=renderAlignmentControls({container,document,drag:ui.region==='page-header'?headerDrag:layerDrag,getSnap:()=>snapEnabled,setSnap:value=>{snapEnabled=value;alignmentGuides.clear();}});
    if(rendered)alignmentControlsPending=false;
  }
  let alignmentRefreshQueued=false;
  function invalidateAlignmentControls(){
    if(!active||ui.mode!=='edit')return;
    alignmentControlsPending=true;if(alignmentRefreshQueued)return;alignmentRefreshQueued=true;
    queueMicrotask(()=>{alignmentRefreshQueued=false;refreshAlignmentControls();});
  }
  document.addEventListener('scroll',event=>{if(!event.composedPath?.().includes(shadow))invalidateAlignmentControls();},{capture:true,passive:true});
  window.addEventListener('resize',invalidateAlignmentControls);
  const layerDrag = createLayerDrag({
    getAlignmentRegion:alignmentRegion,alignmentCandidate,getSnapEnabled:()=>snapEnabled,guides:alignmentGuides,
    document,
    scopeSelector: '.mes[data-otl-live],#send_form',
    selector:
      '.mes[data-otl-live] :is([data-layer-id],.name_text,.timestamp,.otl-live-caption[data-caption-id],[data-footer-caption-id],.otl-live-reasoning),#send_form [data-layer-id]',
    getState: () => ({
      active,
      ...ui,
      page: ui.page === 'home' && ui.region === 'input' ? 'chat' : ui.page,
      layers: config.layers,
      compositionSelectedId: ui.kind==='avatar'?selectedLayerId:null,
      regionFor: layerRegion,
    }),
    getTextTarget: previewTextTarget,
    getLayerTarget: previewLayerTarget,
    onCommit: (item, next, beforeCommit) => {
      remember();
      beforeCommit?.();
      Object.assign(item, next);
      apply();
      renderFields();
      notify('位置或大小已更新，尚未保存');
    },
  });
  const applyButton = make('button', 'primary', '应用到酒馆');
  applyButton.type = 'button';
  applyButton.id = 'apply-live';
  shadow.querySelector('#save').after(applyButton);
  applyButton.addEventListener('click', async () => {
    if (applying || exiting || saveState === 'saving') return;
    applying = true;
    applyButton.disabled = true;
    try {
      const draftAtApply = snapshotDraft(config);
      const snapshot = validate(draftAtApply);
      await appliedStorage.save(JSON.stringify(snapshot));
      appliedSnapshot = snapshot;
      const newerDraft = !sameDraft(config, draftAtApply);
      if (!newerDraft) resetDraftTo(recoverableDraft());
      await close({ keepApplied: true });
      if (newerDraft) notify('已应用点击时的方案，之后的修改仍保留为未保存草稿。');
      entries.setApplied(true);
      entries.sync();
    } catch (error) {
      notify('应用失败：' + error.message);
    } finally {
      applying = false;
      applyButton.disabled = false;
    }
  });
  async function clearApplied() {
    if (appliedSnapshot === null && !applicationLoadError) return true;
    try {
      await appliedStorage.clear();
      appliedSnapshot = null;
      applicationLoadError = null;
      return true;
    } catch (error) {
      notify('停用美化失败：' + error.message);
      return false;
    }
  }
  async function stopApplied() {
    if (active) return requestExit(true);
    if (exiting || applying) return;
    exiting = true;
    try {
      const keepDraft = !!saved || hasUnsavedDraft();
      if (!(await clearApplied())) return;
      if (!keepDraft) resetDraftTo(recoverableDraft());
      liveAdapter.stop();
      entries.setApplied(false);
    } finally {
      exiting = false;
    }
  }

  const headerDrag = createLayerDrag({
    getAlignmentRegion:alignmentRegion,getSnapEnabled:()=>snapEnabled,guides:alignmentGuides,
    document,
    scopeSelector: '[data-otl-header-scene]',
    selector: '[data-otl-header-layer]',
    getState: () => ({ active, ...ui }),
    resolveTarget: (node, state) => {
      if (
        state.region !== 'page-header' ||
        node
          .closest('[data-otl-header-scene]')
          ?.getAttribute('data-otl-header-scene') !== state.page
      )
        return null;
      const [type, id] = node.getAttribute('data-otl-header-layer').split(':'),
        scene = config.pageHeaders[state.page]?.scene,
        item = (type === 'image' ? scene?.images : scene?.texts)?.find(
          (item) => item.id === id && item.visible,
        );
      if (!item) return null;
      const parent = node.closest('[data-otl-header-scene]');
      return {
        item,
        image: type === 'image',
        selected:
          state.kind === (type === 'image' ? 'scene-images' : 'scene-texts') &&
          state.object === id,
        parent,
        width: parent.clientWidth || parent.getBoundingClientRect().width,
        height: parent.clientHeight || parent.getBoundingClientRect().height,
      };
    },
    onCommit: (item, next, beforeCommit) => {
      remember();
      beforeCommit?.();
      Object.assign(item, next);
      apply();
      renderFields();
      notify('位置或大小已更新，尚未保存');
    },
  });
  window.addEventListener('pagehide', () => {
    close({ keepApplied: true });
    invalidateEditing();
    scrollbarVisibility.stop();
    liveAdapter.stop();
  });
  const builtinLibrary = createBuiltinTemplateLibrary({
    document,
    availableIds: Object.keys(templates),
    getCurrent: () => config.template,
    onMessage: notify,
  });
  function syncDesktopHome(open) {
    const host = shadow.host;
    if (!open && !host.hasAttribute('data-workbench-home')) return;
    host.toggleAttribute('data-workbench-home', open);
    if (active) return;
    const chat = document.querySelector('#chat');
    if (open && chat && !canvas.active) {
      previewChatWidth = chat.getBoundingClientRect().width;
      canvas.start();
    }
    if (!open) canvas.stop();
  }
  function updateWorkbenchLayout() {
    layerDrag.cancel();
    headerDrag.cancel();
    const win = document.defaultView,
      vv = win?.visualViewport,
      mobile = (win?.innerWidth || 1200) <= 700,
      compact = mobile && !!vv && vv.height < (win?.innerHeight || 800) * 0.75;
    const desktopHome = workshopHomeVisible && !mobile;
    syncDesktopHome(desktopHome);
    if (shadow.host.dataset.wbCompact !== String(compact))
      shadow.host.dataset.wbCompact = String(compact);
    const setProperty = (name, value) => {
      if (shadow.host.style.getPropertyValue(name) !== value)
        shadow.host.style.setProperty(name, value);
    };
    const collapsed = !desktopHome && ui.toolbarCollapsed;
    const barTop = mobile
      ? parseFloat(
          win?.getComputedStyle?.(shadow.querySelector('.bar'))?.top,
        ) ||
        vv?.offsetTop ||
        0
      : 0;
    const barBottom = collapsed
      ? 0
      : shadow.querySelector('.bar').getBoundingClientRect?.().bottom ||
        (mobile ? barTop + 52 : 104);
    setProperty('--wb-mobile-tools-top', barBottom + 4 + 'px');
    const toolsBottom = barBottom;
    const safeBottom =
      parseFloat(
        win
          ?.getComputedStyle?.(shadow.host)
          ?.getPropertyValue('--wb-safe-bottom'),
      ) || 0;
    const mobileTop = barBottom + 6;
    const geom = mobileGeometry(
      vv?.height || win?.innerHeight || 800,
      mobileTop - (vv?.offsetTop || 0),
      ui.mode === 'library' || ui.mobileView !== 'preview',
      vv?.offsetTop || 0,
      compact,
      safeBottom,
      {
        share: ui.mobileSplit,
        fullscreen: ui.libraryExpanded,
        editing: ui.layoutEditing,
      },
    );
    setProperty('--wb-mobile-sheet', geom.sheet + 'px');
    workbench.setMobileGeometry(geom);
    const right =
      (!desktopHome && ui.mobileView === 'preview' && ui.mode !== 'library'
        ? 0
        : layoutWidths(document.defaultView?.innerWidth || 1200, ui.split)
            .previewRight) + 'px';
    if (!active && !desktopHome) return;
    const frame = previewFrameGeometry(
      previewChatWidth,
      win?.innerWidth || 1200,
      parseFloat(right),
      ui.narrow,
    );
    if (!mobile) workbench.setPreviewWidth(frame.width);
    canvas.layout({
      left: frame.left,
      width: frame.width,
      top: mobile ? geom.top : toolsBottom + 6,
      height: mobile
        ? geom.height
        : Math.max(100, (win?.innerHeight || 800) - toolsBottom - 24),
      hidden: !desktopHome && ui.libraryExpanded,
      preserveTopbar: collapsed,
    });
    if (active) {
      liveAdapter.syncIsland();
      invalidateAlignmentControls();
    }
  }

  function beginUploadFeedback(source, target, files) {
    uploadFeedback = {
      source,
      target,
      rows: files.map((f) => ({
        name: f.name,
        size: f.size,
        status: '等待处理',
        busy: true,
      })),
      added: [],
    };
    refreshUploadFeedback();
    return uploadFeedback;
  }
  function feedbackStatus(report, index, status, busy = false) {
    if (uploadFeedback !== report) return;
    Object.assign(report.rows[index], { status, busy });
    refreshUploadFeedback();
  }
  function attachUploadFeedback(container, context) {
    const status = make('div', 'upload-feedback');
    status.dataset.uploadFeedback = context;
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    container.append(status);
    refreshUploadFeedback();
  }
  function refreshUploadFeedback() {
    for (const node of shadow.querySelectorAll('[data-upload-feedback]')) {
      node.replaceChildren();
      const report = uploadFeedback;
      if (!report) continue;
      const context = node.dataset.uploadFeedback;
      if (context.startsWith('result:')) {
        if (
          report.source === 'library' &&
          report.added.includes(context.slice(7))
        )
          node.append(
            make(
              'p',
              '',
              `本次已添加 ${report.added.length} 张图片；完整结果见素材库上传处。`,
            ),
          );
      } else if (context === report.source + ':' + report.target) {
        for (const row of report.rows) {
          const size = Number.isFinite(row.size)
            ? `（${(row.size / 1048576).toFixed(2)} MiB）`
            : '';
          node.append(make('p', '', row.name + size + '：' + row.status));
        }
      }
      if (node.childNodes.length && node.isConnected) {
        const fields = node.closest('.fields'),
          box = fields?.getBoundingClientRect(),
          rect = node.getBoundingClientRect();
        if (box && rect.bottom > box.bottom)
          fields.scrollTop += rect.bottom - box.bottom + 8;
      }
    }
  }
  function uploadFailure(error) {
    return error?.code === 'IMAGE_INPUT'
      ? error.message
      : error?.message === '图片像素过大'
        ? '图片超过 4000 万像素，请选择较小图片。'
        : '读取或裁剪失败，原图未改变，请重新选择。';
  }
  function addReselect(container, input) {
    const button = make('button', '', '重新选择文件');
    button.type = 'button';
    button.addEventListener('click', () => input.click());
    container.append(button);
  }
  function invalidateEditing() {
    disposeIconLibrary?.();
    disposeIconLibrary = null;
    disposeFontLibrary?.();
    disposeFontLibrary = null;
    imageUploadAbort?.abort();
    imageUploadAbort = null;
    colorPicker.cancel();
    layerDrag?.cancel();
    headerDrag?.cancel();
    editEpoch++;
    if (uploadFeedback)
      for (const row of uploadFeedback.rows)
        if (row.busy) {
          row.status = '已取消，编辑对象或会话已改变。';
          row.busy = false;
        }
    refreshUploadFeedback();
    cancelCrop?.();
    cancelCrop = null;
  }
  function currentTargetValid(epoch, original, target) {
    return (
      active &&
      editEpoch === epoch &&
      config === original &&
      (config.layers.includes(target) ||
        Object.values(config.photos).includes(target))
    );
  }
  const {
    numericRow,
    colorRow,
    pairedFields,
    editorControl,
    renderConfigFields,
    propertyHeading,
  } = createPropertyControls({
    make,
    remember,
    getUi: () => ui,
    getConfig: () => config,
    getPhotoScope: () => photoScope,
    apply,
    notify,
    getEditEpoch: () => editEpoch,
    colorPicker,
    isActive: () => active,
    liveAdapter,
    groups,
  });
  const { renderPhotoFields, renderHeaderHeightFields, selectCompositionLayer, getAvatarTab, setAvatarTab } = createAvatarEditor({
    make,
    getConfig: () => config,
    renderCompositionLayer: container => renderLayers(container,{composition:true}),
    getSelectedLayerId: () => selectedLayerId,
    setSelectedLayerId: value => {selectedLayerId=value;},
    openCompositionPicker: scope => openMaterialPicker('avatar-composition','images','',source=>{
      if(config.layers.length>=LAYER_LIMIT)throw Error(`最多放置 ${LAYER_LIMIT} 层素材`);
      const layer=newLayer(source.shape?'shape':source.asset?'asset':'custom',{name:source.name,asset:source.asset||'',image:source.image||'',...(source.shape?{shape:source.shape}:{}),opacity:1,anchor:'avatar',scope:config.avatarDesign==='unified'?'both':scope,width:100,x:0,y:0,side:'left',vertical:'top'});
      config.layers.push(layer);selectedLayerId=layer.id;
    }),
    getEditEpoch:()=>editEpoch,
    isActive:()=>active,
    getNotice:()=>shadow.querySelector('#notice').textContent,
    validate,
    notify,
    remember,
    getPhotoScope: () => photoScope,
    apply,
    renderFields,
    setPhotoScope: (value) => {
      photoScope = value;
    },
    getUi: () => ui,
    propertyHeading,
    editorControl,
    field,
  });
  function artworkUrl(layer) {
    return layer.kind === 'shape'
      ? shapeDataUrl(layer)
      : layer.kind === 'asset'
        ? assetUrl(layer.asset)
        : layer.kind === 'custom'
          ? layer.image
          : legacyDecorationUrl(layer.kind);
  }
  function renderFontShelf(container) {
    const session = materialSession;
    disposeFontLibrary = renderFontLibrary(container, {
      library: fontLibrary,
      onError: notify,
      onUse: session?.onUse
        ? (record) => {
            if (materialSession !== session || config !== session.config)
              return;
            session.onUse(record);
            returnFromMaterials();
          }
        : undefined,
    });
  }
  function fontPickerButton(container, item, commit) {
    const button = make('button', '', '从字体库选择');
    button.type = 'button';
    button.addEventListener('click', () =>
      openMaterialPicker('font', 'fonts', '', (record) => {
        commit(record);
      }),
    );
    container.append(button);
  }
  const { seedIconStyle, renderMaterialControl, renderIconAppearance } =
    createIconControlsEditor({
      getConfig: () => config,
      make,
      openMaterialPicker,
      invalidateEditing,
      remember,
      apply,
      renderFields,
      notify,
      propertyHeading,
      editorControl,
      field,
    });
  function renderIconShelf(container, chromeTarget, nativeTarget) {
    const purpose = libraryPurpose,
      choices = [
        ...DRAWERS.map(([id, name]) => ['topbar:' + id, '顶栏 · ' + name]),
        ...INPUT_ICONS.map(([id, name]) => ['input:' + id, '输入区 · ' + name]),
        ['native:more', '消息 · 更多'],
        ['native:edit', '消息 · 编辑'],
      ];
    let key = chromeTarget
      ? purpose.slice(7)
      : nativeTarget
        ? 'native:' + (purpose === 'native-more-icon' ? 'more' : 'edit')
        : iconTargetKey;
    if (!choices.some(([id]) => id === key)) key = '';
    const shelf = make('div');
    container.append(shelf);
    disposeIconLibrary = renderIconLibrary(shelf, {
      library: iconLibrary,
      tab: iconLibraryTab,
      onTab: (tab) => {
        invalidateEditing();
        iconLibraryTab = tab;
        renderFields();
      },
      isCurrent: () =>
        active &&
        shelf.isConnected &&
        ui.mode === 'library' &&
        libraryPurpose === purpose &&
        materialCategory === 'icons',
      onError: (error) => notify(error.message || String(error)),
      onUse: materialSession
        ? (source) => {
            if (
              !active ||
              !materialSession ||
              materialSession.config !== config ||
              !shelf.isConnected ||
              libraryPurpose !== purpose
            )
              return;
            const directNative=materialSession.nativeTarget;
            if (!key && !directNative) {
              notify('请先选择应用图标的按钮。');
              return;
            }
            const [zone, id] = key.split(':'),
              target = directNative || (
                zone === 'native'
                  ? (materialSession.nativeActions ||
                      resolveNativeActions(
                        config.nativeStyle.actions,
                        actionScope === 'user',
                      ))[id]
                  : config.chromeStyle[zone]?.icons[id]);
            if (!target) return;
            invalidateEditing();
            remember();
            seedIconStyle(target);
            target.mode = 'icon';
            target.icon = source.icon || '';
            target.tint = source.tint;
            if (directNative || zone === 'native') {
              target.source = source.image
                ? { kind: 'custom', asset: '', image: source.image }
                : null;
            } else {
              target.asset = '';
              target.image = source.image || '';
            }
            if (!directNative && zone !== 'native') config.chromeStyle[zone].enabled = true;
            if (directNative) {
              apply();
              returnFromMaterials();
              notify('已更新图标');
              return;
            }
            libraryPurpose = 'layer';
            apply();
            revealMaterialTarget(
              zone,
              zone === 'native'
                ? 'actions'
                : zone === 'topbar'
                  ? 'icons'
                  : 'tools',
              zone === 'native' ? 'actions' : id,
            );
            notify(
              '已更新图标',
            );
          }
        : undefined,
    });
  }
  function renderSourceLibrary(container, chromeTarget = null) {
    if (!chromeTarget && libraryPurpose.startsWith('chrome:'))
      return renderChromeSourceLibrary(container);
    const isPageBackground = [
        'avatar-composition',
        'canvas-wallpaper',
        'page-background',
        'page-header',
        'page-scene',
      ].includes(libraryPurpose),
      isBackground = libraryPurpose === 'reasoning-background',
      isMoreIcon = libraryPurpose === 'native-more-icon',
      isEditIcon = libraryPurpose === 'native-edit-icon' || isMoreIcon || !!materialSession?.nativeTarget,
      isSourceTarget =
        !!chromeTarget || isBackground || isEditIcon || isPageBackground,
      backgroundTarget = materialSession?.nativeTarget || (isEditIcon
        ? (materialSession?.nativeActions ||
            resolveNativeActions(
              config.nativeStyle.actions,
              actionScope === 'user',
            ))[isMoreIcon ? 'more' : 'edit']
        : config.reasoningStyle.entry.background),
      targetGroup = isEditIcon ? 'native' : 'reasoning',
      purpose = libraryPurpose,
      session = materialSession;
    const bird = shadow.host.dataset.workbenchSkin === 'bird';
    const categories = make('div', 'actions material-categories');
    categories.setAttribute('aria-label', '素材类型');
    for (const [id, label] of [
      ['images', '图片'],
      ['shapes', '图形'],
      ['icons', '图标'],
      ['fonts', '字体'],
    ]) {
      const button = make('button', '', label);
      button.type = 'button';
      button.dataset.materialCategory = id;
      button.setAttribute('aria-pressed', String(materialCategory === id));
      button.disabled =
        !!materialSession &&
        (libraryPurpose === 'font'
          ? id !== 'fonts'
          : ['layer', 'page-scene'].includes(libraryPurpose)
            ? !['images', 'shapes'].includes(id)
            : id === 'shapes' ||
              id === 'fonts' ||
              ((isBackground || isPageBackground) && id === 'icons'));
      if (button.disabled) continue;
      button.addEventListener('click', () => {
        invalidateEditing();
        materialCategory = id;
        renderFields();
      });
      categories.append(button);
    }
    shadow.querySelector('#library-expand').before(categories);
    if (bird) {
      const label = { images: '图片', shapes: '图形', icons: '图标', fonts: '字体' }[materialCategory];
      container.append(make('h3', 'material-bird-title', session ? '选择' + label : '素材库'));
    }
    if (materialCategory === 'fonts') {
      renderFontShelf(container);
      return;
    }

    if (materialCategory === 'icons') {
      renderIconShelf(
        container,
        chromeTarget,
        isEditIcon ? backgroundTarget : null,
      );
      return;
    }
    const replacingLayer = session?.replacingLayer;
    const destination = replacingLayer ? `图层「${replacingLayer}」` : session && materialDestination(purpose,session.target);
    if(destination && !bird){
      const title=make('h3','material-destination',(replacingLayer?'更换':purpose==='page-scene'?'添加图片或形状到 ':'放入 ')+destination);
      container.append(title);
    }
    const anchor = () =>
      session && MATERIAL_TARGETS.some(([id]) => id === session.target)
        ? session.target
        : '';
    function useSource(source) {
      if (
        !active ||
        !session ||
        materialSession !== session ||
        session.config !== config ||
        libraryPurpose !== purpose
      )
        return false;
      if (!isSourceTarget && !anchor()) {
        notify('请先选择素材要放入的区域。');
        return false;
      }
      if (!isSourceTarget && config.layers.length >= LAYER_LIMIT) {
        notify(`最多放置 ${LAYER_LIMIT} 层素材；素材库可继续保存图片。`);
        return false;
      }
      invalidateEditing();
      remember();
      if (isPageBackground) {
        session.onUse?.(source);
        const chosen =
          purpose === 'page-scene'
            ? { kind: ui.kind, object: ui.object }
            : null;
        apply();
        returnFromMaterials();
        if (chosen) {
          Object.assign(ui, chosen);
          renderFields();
        }
      } else if (chromeTarget) {
        Object.assign(chromeTarget, {
          mode: 'image',
          asset: source.asset || '',
          image: source.image || '',
          icon: '',
        });
        apply();
        returnFromMaterials();
      } else if (isSourceTarget) {
        backgroundTarget.source = {
          kind: source.asset ? 'asset' : 'custom',
          asset: source.asset || '',
          image: source.image || '',
        };
        backgroundTarget.mode = 'image';
        if (isEditIcon) backgroundTarget.icon = '';
        apply();
        returnFromMaterials();
      } else {
        const layer = addImageLayer(source,anchor());
        apply();
        revealMaterialTarget(layerRegion(layer), 'image', layer.id);
      }
      notify(replacingLayer?'已更换，尚未保存':'已添加，尚未保存');
      return true;
    }
    let direct;
    if(destination&&purpose!=='layer'){
      direct=make('div','material-add-actions');
      addDirectImageUpload(direct,{destination,replacement:!!replacingLayer,
        current:()=>direct.isConnected&&materialSession===session&&libraryPurpose===purpose,
        commit:useSource,
      });
    }
    if (materialCategory === 'shapes') {
      if (direct) container.append(direct);
      const shapes = make('div', 'material-grid');
      for (const [shape, name] of Object.entries(SHAPE_NAMES)) {
        if (shape === ORNAMENT_DIVIDER && materialSession && (libraryPurpose === 'page-scene' || anchor() !== 'footer')) continue;
        const card = make(materialSession ? 'button' : 'div', 'material-card'),
          preview = make('img');
        preview.src = shapeDataUrl(newLayer('shape', { shape }));
        preview.alt = name;
        card.dataset.addShape = shape;
        card.append(preview, make('span', '', name));
        if (materialSession) {
          card.type = 'button';
          card.disabled =
            libraryPurpose === 'page-scene'
              ? !replacingLayer && config.pageHeaders[ui.page].scene.images.length >= LAYER_LIMIT
              : !anchor() || config.layers.length >= LAYER_LIMIT;
          card.addEventListener('click', () => useSource({ shape, name }));
        }
        shapes.append(card);
      }
      container.append(shapes);
      return;
    }
    const filters = make('div', 'actions material-filters'),
      builtin = make('div', 'material-grid'),
      mine = make('div');
    const managing = bird && !session;
    let batch;
    for (const [id, title] of [
      ['builtin', '内置'],
      ['mine', '我的'],
    ]) {
      const tab = make('button', '', title);
      tab.type = 'button';
      tab.dataset.imageFilter = id;
      tab.setAttribute('aria-pressed', String(id === 'builtin'));
      tab.addEventListener('click', () => {
        if (batch?.isBusy()) return;
        builtin.hidden = id !== 'builtin';
        mine.hidden = id !== 'mine';
        batch?.setCollection(id);
        for (const t of filters.children)
          t.setAttribute('aria-pressed', String(t === tab));
      });
      filters.append(tab);
    }
    if (managing) {
      const toolbar = make('div');
      toolbar.append(filters);
      container.classList.add('asset-batch-managed');
      container.append(toolbar);
      batch = createWorkbenchAssetBatch({
        toolbar,
        collections: {
          builtin: { panel: builtin, remove: ids => builtinAssets.removeMany(ids), refresh: renderBuiltinAssets },
          mine: { panel: mine, remove: ids => assetLibrary.removeMany(ids), refresh: refreshLibrary },
        },
        onSuccess: (action, count) => { status.textContent = '已' + action + ' ' + count + ' 张图片。'; },
        onError: (action, error) => { status.textContent = '未能' + action + '：' + error.message; },
      });
    } else if (direct) {
      const pickerActions = make('div', 'material-picker-actions');
      pickerActions.append(filters, direct);
      container.append(pickerActions);
    } else container.append(filters);
    container.append(builtin, mine);
    mine.hidden = true;
    const builtinStatus = make('p', 'hint');
    builtinStatus.dataset.builtinAssetStatus = '';
    builtinStatus.setAttribute('role', 'status');
    container.insertBefore(builtinStatus, mine);
    function renderBuiltinAssets() {
      let groups;
      try { groups = builtinAssets.visible(builtinAssetGroups()); }
      catch (error) {
        builtinStatus.textContent = '内置素材列表未能读取，请重试。';
        return;
      }
      builtin.replaceChildren();
      for (const group of groups)
        for (const asset of group.assets) {
          const entry = make('div'),
            card = make(materialSession ? 'button' : 'div', 'material-card'),
            preview = make('img');
          entry.style.minWidth = '0';
          card.style.width = '100%';
          card.dataset.builtinAsset = asset.id;
          preview.src = assetUrl(asset.id);
          preview.alt = '';
          preview.loading = 'lazy';
          card.append(preview, make('span', '', asset.name));
          if (materialSession) {
            card.type = 'button';
            card.setAttribute('aria-label', '使用素材：' + asset.name);
            card.addEventListener('click', () => {
              if (card.isConnected) useSource({ asset: asset.id, name: asset.name });
            });
          }
          const remove = make('button', '', '删除');
          remove.type = 'button';
          remove.dataset.removeBuiltinAsset = asset.id;
          remove.setAttribute('aria-label', '从素材库删除：' + asset.name);
          remove.addEventListener('click', () => {
            if (!visible() || !entry.isConnected || remove.disabled) return;
            if (!window.confirm(`从素材库删除“${asset.name}”？已放入作品的图片不受影响。`)) return;
            remove.disabled = true;
            try {
              builtinAssets.remove(asset.id);
              builtinStatus.textContent = `已删除“${asset.name}”`;
              renderBuiltinAssets();
            } catch (error) {
              builtinStatus.textContent = `未删除“${asset.name}”：列表未保存，请重试。`;
              remove.disabled = false;
            }
          });
          entry.append(card);
          if (batch) batch.addCheckbox(entry, asset);
          else if(!session)entry.append(remove);
          builtin.append(entry);
        }
      if (!builtin.children.length) builtin.append(make('p', 'hint', '暂无内置素材'));
      batch?.sync();
    }
    renderBuiltinAssets();
    const imports = make('div', 'material-import'),
      add = make('button', '', '添加图片');
    imports.hidden = true;
    add.type = 'button';
    add.setAttribute('aria-expanded', 'false');
    add.addEventListener('click', () => {
      imports.hidden = !imports.hidden;
      add.setAttribute('aria-expanded', String(!imports.hidden));
    });
    if(!session)mine.append(add, imports);

    const uploadLabel = make('label', 'field', '上传图片到素材库'),
      upload = make('input');
    upload.type = 'file';
    upload.multiple = true;
    upload.accept = 'image/png,image/apng,image/jpeg,image/webp,image/gif';
    upload.setAttribute(
      'aria-label',
      chromeTarget ? '上传按钮图片' : '上传装饰图片',
    );
    uploadLabel.append(
      make('p', 'hint', 'PNG、JPG、WebP、GIF；最大 16 MiB、1600 万像素。'),
      upload,
    );
    imports.append(uploadLabel);
    addReselect(uploadLabel, upload);
    const feedbackSource = chromeTarget ? 'chrome' : 'library',
      feedbackTarget = chromeTarget ? purpose.slice(7) : '';
    attachUploadFeedback(uploadLabel, feedbackSource + ':' + feedbackTarget);

    const urlLabel = make('label', 'field', 'HTTP(S) 图片链接'),
      urlInput = make('input');
    urlInput.type = 'url';
    urlInput.placeholder = 'https://example.com/image.png';
    urlInput.setAttribute('aria-label', '图片链接');
    urlInput.autocomplete = 'off';
    const saveUrl = make('button', '', '保存链接到素材库');
    saveUrl.type = 'button';
    urlLabel.append(urlInput, saveUrl);
    imports.append(urlLabel, make('p', 'hint', '链接图片依赖来源网站可用。'));
    const status = make('p', 'hint');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    status.dataset.assetLibraryStatus = '';
    container.append(status);
    const list = make('div', 'asset-library-list');
    list.dataset.assetLibraryList = '';
    mine.append(list);
    let listVersion = 0;
    const visible = () =>
      active &&
      list.isConnected &&
      ui.mode === 'library' &&
      libraryPurpose === purpose;
    async function refreshLibrary() {
      const version = ++listVersion;
      list.textContent = '正在读取素材库…';
      try {
        const records = await assetLibrary.list();
        if (!visible() || version !== listVersion) return;
        list.replaceChildren();
        if (!records.length)
          list.append(
            make('p', 'hint', session?'暂无自定义图片。':'暂无图片，点击“添加图片”上传或粘贴链接。'),
          );
        for (const record of records) {
          const card = make('div', 'asset-library-card');
          card.dataset.libraryAsset = record.id;
          const preview = make('img');
          preview.src = record.image;
          preview.alt = record.name;
          preview.loading = 'lazy';
          preview.referrerPolicy = 'no-referrer';
          const detail = make('div'),
            name = make('p', 'asset-library-name', record.name),
            source = make(
              'small',
              '',
              record.kind === 'url' ? '链接素材' : '已保存在本浏览器',
            );
          const use = make('button', '', '使用素材');
          use.type = 'button';
          use.setAttribute('aria-label', '使用素材：' + record.name);
          use.disabled =
            !isSourceTarget &&
            (!anchor() || config.layers.length >= LAYER_LIMIT);
          use.addEventListener('click', () => useSource(record));
          preview.addEventListener('error', () => {
            source.classList.add('asset-image-error');
            source.textContent =
              record.kind === 'url'
                ? '图片加载失败，请检查链接或来源网站限制。'
                : '图片无法预览，请重新上传。';
          });
          const remove = make('button', '', '从素材库删除');
          remove.type = 'button';
          remove.setAttribute('aria-label', '从素材库删除：' + record.name);
          remove.addEventListener('click', async () => {
            if (remove.disabled || !visible() || !card.isConnected) return;
            if (
              !window.confirm(
                `从素材库删除“${record.name}”？已放入方案的图片不受影响；库中原图删除后无法撤销。`,
              )
            )
              return;
            remove.disabled = true;
            status.textContent = '正在删除素材…';
            try {
              await assetLibrary.remove(record.id);
              if (visible()) {
                status.textContent = `已从素材库删除“${record.name}”，方案中的图片未改变。`;
                await refreshLibrary();
              }
            } catch (error) {
              if (visible())
                status.textContent = `未删除“${record.name}”：素材库删除失败，请重试。`;
            } finally {
              remove.disabled = false;
            }
          });
          const actions = make('div', 'actions');
          if (materialSession) actions.append(use);
          else if (!batch) actions.append(remove);
          detail.append(name, source, actions);
          card.append(preview, detail);
          if (batch) {
            const entry = make('div');
            entry.append(card);
            batch.addCheckbox(entry, record);
            list.append(entry);
          } else list.append(card);
        }
      } catch (error) {
        if (visible() && version === listVersion) {
          list.replaceChildren(make('p', 'hint', error.message));
          const retry = make('button', '', '重试读取素材库');
          retry.type = 'button';
          retry.addEventListener('click', refreshLibrary);
          list.append(retry);
        }
      } finally {
        if (visible() && version === listVersion) batch?.sync();
      }
    }
    saveUrl.addEventListener('click', async () => {
      if (saveUrl.disabled) return;
      let image;
      try {
        image = normalizeImageUrl(urlInput.value);
        urlInput.removeAttribute('aria-invalid');
      } catch (error) {
        urlInput.setAttribute('aria-invalid', 'true');
        status.textContent = error.message;
        return;
      }
      saveUrl.disabled = true;
      status.textContent = '正在保存链接…';
      try {
        const parsed = new URL(image),
          last = parsed.pathname.split('/').filter(Boolean).pop();
        await assetLibrary.add({
          name: (last || parsed.hostname).slice(0, 80),
          image,
        });
        if (visible()) {
          status.textContent = '链接已保存';
          urlInput.value = '';
          await refreshLibrary();
        }
      } catch (error) {
        if (visible()) status.textContent = error.message;
      } finally {
        saveUrl.disabled = false;
      }
    });
    upload.addEventListener('change', async () => {
      const files = [...upload.files];
      if (!files.length) return;
      upload.value = '';
      invalidateEditing();
      imageUploadAbort = new AbortController();
      const signal = imageUploadAbort.signal,
        epoch = editEpoch,
        report = beginUploadFeedback(feedbackSource, feedbackTarget, files),
        valid = () =>
          visible() && epoch === editEpoch && uploadFeedback === report;
      for (let index = 0; index < files.length; index++) {
        const file = files[index];
        if (!valid()) break;
        try {
          feedbackStatus(report, index, '读取与自动优化中…', true);
          const result = await prepareImageUpload(file, { valid, signal });
          if (!result || !valid()) break;
          feedbackStatus(report, index, '正在存入素材库…', true);
          const record = await assetLibrary.add({
            name: file.name.slice(0, 80) || '我的图片',
            image: result.image,
          });
          if (!valid()) break;
          report.added.push(record.id);
          const detail = result.optimized
            ? `已优化为 ${(result.bytes / 1024).toFixed(0)} KiB，尺寸不变；`
            : result.animated
              ? '已保留动画原素材；'
              : '已保留原素材；';
          feedbackStatus(report, index, detail + '已存入素材库');
        } catch (error) {
          if (valid())
            feedbackStatus(
              report,
              index,
              error.code ? error.message : uploadFailure(error),
            );
        }
      }
      if (valid() && report.added.length) {
        await refreshLibrary();
        if (valid())
          notify(`已存入 ${report.added.length} 张图片，当前方案尚未改变。`);
      }
    });
    refreshLibrary();
  }
  const { renderLayers, renderRegionLayers, cropImage } = createLayerEditor({
    getConfig: () => config,
    getSelectedLayerId: () => selectedLayerId,
    make,
    propertyHeading,
    remember,
    setSelectedLayerId: (value) => {
      selectedLayerId = value;
    },
    apply,
    renderFields,
    invalidateEditing,
    getUi: () => ui,
    workbench,
    notify,
    getEditEpoch: () => editEpoch,
    beginUploadFeedback,
    currentTargetValid,
    getUploadFeedback: () => uploadFeedback,
    feedbackStatus,
    uploadFailure,
    attachUploadFeedback,
    editorControl,
    field,
    pairedFields,
    numericRow,
    isActive: () => active,
    getCancelCrop: () => cancelCrop,
    setCancelCrop: (value) => {
      cancelCrop = value;
    },
    shadow,
    getPhotoScope: () => photoScope,
    setTextItemKey: (value) => {
      textItemKey = value;
    },
    setConfig: (value) => {
      config = value;
    },
    replaceCompositionImage: (layer) => {
      openMaterialPicker('avatar-composition', 'images', '', (source) => {
        Object.assign(layer, {
          kind: source.asset ? 'asset' : 'custom',
          asset: source.asset || '',
          image: source.image || '',
        });
      }, { replacingLayer: layer.name || '未命名' });
    },
  });
  const { renderFontLinkFields, updateFontStatuses } = createFontFieldsEditor({
    make,
    getUi: () => ui,
    remember,
    apply,
    notify,
    fontPickerButton,
    liveAdapter,
    shadow,
  });
  let metadataScope = 'ai';
  const {
    selectedCaption,
    currentCaptions,
    currentCaptionKey,
    currentNewCaption,
    renderTextFields,
    renderCaptionMetrics,
  } = createTextEditor({
    getUi: () => ui,
    getConfig: () => config,
    make,
    remember,
    apply,
    renderFields,
    editorControl,
    field,
    propertyHeading,
    getMetadataScope: () => metadataScope,
    setMetadataScope: (value) => {
      metadataScope = value;
    },
    fonts,
    renderFontLinkFields,
    getTextItemKey: () => textItemKey,
    pairedFields,
    renderConfigFields,
    setTextItemKey: (value) => {
      textItemKey = value;
    },
    invalidateEditing,
  });
  const {renderGlassFields}=createGlassEditor({getConfig:()=>config,make,field,editorControl,propertyHeading,remember,apply,renderFields,notify});
  const { renderCommonFields, renderPageFields } = createPageAppearanceEditor({
    renderGlassFields,
    getUi: () => ui,
    make,
    workbench,
    getConfig: () => config,
    editorControl,
    field,
    fonts,
    propertyHeading,
    renderFontLinkFields,
    openMaterialPicker,
    remember,
    apply,
    renderFields,
    pairedFields,
    notify,
  });
  const { createPageSceneAddButton, renderPageHeaderFields } = createPageHeaderEditor({
    getConfig: () => config,
    getUi: () => ui,
    editorControl,
    field,
    make,
    remember,
    apply,
    renderFields,
    renderFontLinkFields,
    openMaterialPicker,
    invalidateEditing,
    renderCaptionMetrics,
    propertyHeading,
    notify,
    pairedFields,
  });
  const { renderReasoningFields, renderReasoningActions } = createReasoningEditor({
    getConfig: () => config,
    editorControl,
    make,
    remember,
    apply,
    renderFields,
    field,
    propertyHeading,
    pairedFields,
    fonts,
    renderFontLinkFields,
    openMaterialPicker,
    renderMaterialControl,
    renderIconAppearance,
    invalidateEditing,
  });
  const { renderNativeFields } = createNativeControlsEditor({
    getConfig: () => config,
    getUi: () => ui,
    getActionScope: () => actionScope,
    setActionScope: (value) => {
      actionScope = value;
    },
    getStatScope: () => statScope,
    setStatScope: (value) => {
      statScope = value;
    },
    editorControl,
    field,
    make,
    remember,
    apply,
    renderFields,
    propertyHeading,
    renderMaterialControl,
    renderIconAppearance,
    fonts,
    renderFontLinkFields,
  });
  const { renderBodySettings, renderCardBorderSettings } =
    createBodyCardEditors({
      getConfig: () => config,
      make,
      field,
      propertyHeading,
      pairedFields,
      editorControl,
      renderConfigFields,
      renderFontLinkFields,
      remember,
      apply,
      renderFields,
    });
  const { renderChromeFields } = createChromeEditor({
    resetIslandPosition: liveAdapter.resetIslandPosition,
    renderGlassFields,
    getConfig: () => config,
    getUi: () => ui,
    propertyHeading,
    editorControl,
    field,
    renderFields,
    make,
    fonts,
    renderFontLinkFields,
    remember,
    apply,
    notify,
    renderMaterialControl,
    renderIconAppearance,
  });
  function renderChromeSourceLibrary(container) {
    const [, zone, id] = libraryPurpose.split(':'),
      target = config.chromeStyle[zone]?.icons[id];
    if (!target) {
      libraryPurpose = 'layer';
      return renderFields();
    }
    return renderSourceLibrary(container, target);
  }

  function renderFields(group, { fromPreview = false } = {}) {
    combinationLibrary?.hide({ focus: false });
    headerDrag.cancel();
    queueMicrotask(() => {
      if (active) headerDrag.refresh();
      else headerDrag.reset();
    });
    if (group) {
      ui.mode = 'edit';
      ui.page = 'chat';
      if (group === 'decoration') {
        const layer = config.layers.find((l) => l.id === selectedLayerId);
        if(layer?.anchor==='avatar'&&(fromPreview||ui.kind==='avatar')){selectCompositionLayer(layer.id);workbench.choose('header','avatar','photo-'+photoScope);}
        else workbench.choose(layerRegion(layer), 'image', layer?.id || '');
      } else if (group === 'photo')
        workbench.choose('header', 'avatar', 'photo-' + photoScope);
      else if (group === 'caption')
        workbench.choose(
          'header',
          'text',
          config.captions[0] ? captionKey(config.captions[0].id) : 'caption',
        );
      else if (group === 'text')
        workbench.choose('header', 'text', textItemKey);
      else if (group === 'footer-text')
        workbench.choose('footer', 'text', textItemKey);
      else if (group === 'avatar')
        workbench.choose('header', 'region', 'region');
      else if (group === 'body') workbench.choose('body', 'region', 'body');
      else if (group === 'reasoning' || group === 'reasoning-body')
        workbench.choose(
          'reasoning',
          group === 'reasoning' ? 'entry' : 'reason-body',
          group,
        );
      else if (group === 'native')
        workbench.choose('native', 'actions', 'actions');
      else if (['input', 'topbar'].includes(group))
        workbench.choose(group, 'surface', 'surface');
      else if (group === 'global') workbench.choose('overall', 'card', 'card');
    }
    if (fromPreview && (document.defaultView?.innerWidth || 1200) <= 700)
      ui.mobileView = 'preview';
    normalizeSelection(
      ui,
      config.layers,
      config.captions,
      config.footerCaptions,
    );
    shadow.querySelector('.inspector-head .material-categories')?.remove();
    const container = shadow.querySelector('.fields');
    container.classList.remove('asset-batch-managed');
    const inspector = shadow.querySelector('.inspector');
    const previousNameScroll = container.querySelector('.name-settings')
      ? { fields: container.scrollTop || 0, inspector: inspector.scrollTop || 0 }
      : null;
    disposeIconLibrary?.();
    disposeIconLibrary = null;
    disposeFontLibrary?.();
    disposeFontLibrary = null;
    container.removeAttribute('data-property-surfaces');
    container.replaceChildren();
    alignmentControlsPending=true;
    const kinds = ui.mode === 'library' ? [] : editKinds(ui.page, ui.region);
    let objectView = null,
      objects = [],
      title = '',
      keys = [];
    const names = { name: '名字', time: '时间' };
    const headerEditing =
        Object.hasOwn(PAGE_HEADER_PAGES, ui.page) &&
        ui.region === 'page-header' &&
        ui.mode !== 'library',
      pageEditing =
        Object.hasOwn(PAGE_ROOTS, ui.page) &&
        !headerEditing &&
        ui.mode !== 'library',
      commonEditing =
        ui.page === 'home' && ui.region === 'common' && ui.mode !== 'library',
      unavailable =
        ui.mode !== 'library' &&
        !headerEditing &&
        ((!['home', 'chat'].includes(ui.page) &&
          !Object.hasOwn(PAGE_ROOTS, ui.page)) ||
          ui.region === 'home-design');
    if (headerEditing) {
      if (!kinds.some(([key]) => key === ui.kind)) ui.kind = 'base';
      objectView = describeWorkbenchObjects(config, ui);
      objects =
        ui.kind === 'base'
          ? [
              ['image', '头图'],
              ['title', '标题'],
              ['layout', '排版'],
              ...(PAGE_TITLE_SUBTITLE_TARGETS[ui.page]
                ? [['subtitle', '标题下方文字'], ['decoration', '标题装饰']]
                : []),
            ]
          : ui.kind === 'native-home'
            ? [
                ['version', '版本文字'],
                ['settings', '设置按钮'],
                ['show', '展开按钮'],
                ['hide', '收起按钮'],
              ]
            : objectView.items;
      if (!objects.some(([key]) => key === ui.object))
        ui.object = objects[0]?.[0] || '';
      if (!objectView) title = PAGE_HEADER_PAGES[ui.page] + ' / 页面头部';
    } else if (pageEditing) {
      if (
        ![
          'page-common',
          'page-content',
          ...(ui.page === 'presets' ? ['page-bai'] : []),
        ].includes(ui.region)
      )
        ui.region = 'page-common';
      if (ui.region === 'page-common') {
        title = PAGE_NAMES[ui.page] + ' / 页面基础';
      } else if (ui.region === 'page-bai') {
        if (!['group', 'entry'].includes(ui.kind)) ui.kind = 'group';
        title = '预设 / 柏宝箱';
      } else {
        if (
          !(
            ui.page === 'presets' ? ['surface', 'tip'] : ['surface', 'heading']
          ).includes(ui.kind)
        )
          ui.kind = 'surface';
        title =
          ui.page === 'worldbook'
            ? '世界书 / 条目'
            : ui.page === 'presets'
              ? '预设 / 内容分组'
              : '设置分组';
      }
    } else if (commonEditing) {
      title = '全局基础 / 界面共用';
    } else if (unavailable)
      title =
        ui.region === 'home-design'
          ? '首页独立设计尚未接入'
          : PAGE_NAMES[ui.page] + '独立设计尚未接入';
    else if (ui.mode === 'library')
      title = libraryPurpose.startsWith('chrome:')
        ? '选择按钮素材'
        : libraryPurpose === 'native-more-icon'
          ? '设置更多图标'
          : libraryPurpose === 'native-edit-icon'
            ? '设置编辑图标'
            : libraryPurpose === 'reasoning-background'
              ? '设置思维入口背景'
              : materialSession
                ? '选择素材'
                : '素材库';
    else if (ui.region === 'overall') {
      if (ui.kind === 'image') {
        selectedLayerId = ui.object;
        selected = 'decoration';
      } else {
        selected = 'global';
        title = '当前消息卡片';
        keys = [
          'surface',
          'accent',
          'radius',
          'glass',
          'surfaceOpacity',
          'cardWidth',
        ];
      }
    } else if (ui.region === 'header') {
      if (ui.kind === 'text') {
        textItemKey = ui.object;
        selected = selectedCaption() ? 'caption' : 'avatar';
        title = names[ui.object] || '';
        keys =
          ui.object === 'name'
            ? ['nameFont', 'nameColor', 'nameSize']
            : ui.object === 'time'
              ? ['timeFont', 'timeColor', 'timeSize']
              : [];
      } else if (ui.kind === 'avatar') {
        objects = [];
        selected = 'photo';
        title = '';
        if (ui.object === 'photo-user') photoScope = 'user';
        else if (ui.object === 'photo-ai') photoScope = 'ai';
      } else if (ui.kind === 'image') {
        selected = 'decoration';
        selectedLayerId = ui.object;
      } else {
        selected = 'avatar';
        title = '头像区设置';
        keys = ['headerHeight'];
      }
    } else if (ui.region === 'body') {
      selected = 'body';
      title = '正文阅读样式';
      keys = ['text', 'font', 'fontSize', 'lineHeight'];
    } else if (ui.region === 'footer') {
      if (ui.kind === 'image') {
        selected = 'decoration';
        selectedLayerId = ui.object;
      } else {
        ui.kind = 'text';
        textItemKey = ui.object;
        selected = 'footer';
      }
    } else if (['input', 'topbar'].includes(ui.region)) {
      if (!kinds.some(([k]) => k === ui.kind)) ui.kind = 'surface';
      if (ui.kind === 'image') {
        selected = 'decoration';
        selectedLayerId = ui.object;
      } else if (['icons', 'tools'].includes(ui.kind)) {
        objects = ui.region === 'topbar' ? DRAWERS : INPUT_ICONS;
        if (!objects.some(([id]) => id === ui.object))
          ui.object = objects[0][0];
        title =
          objects.find(([id]) => id === ui.object)[1] +
          ' · ' +
          (ui.region === 'topbar' ? '顶栏按钮' : '输入按钮');
      } else title = kinds.find(([key]) => key === ui.kind)[1];
    } else if (ui.region === 'native') {
      if (!['actions', 'info', 'swipe'].includes(ui.kind)) ui.kind = 'actions';
      selected = 'native';
      title = kinds.find(([key]) => key === ui.kind)[1];
      if (ui.kind === 'info') {
        objects = [
          ['floor', '楼层号'],
          ['tokens', 'Token 统计'],
          ['time', '生成时长'],
        ];
        if (!objects.some(([key]) => key === ui.object)) ui.object = 'floor';
        title = objects.find(([key]) => key === ui.object)[1];
      } else if (ui.kind === 'swipe') {
        objects = [
          ['group', '整体排列'],
          ['left', '上一版'],
          ['right', '下一版'],
          ['counter', '翻页计数（a/b）'],
        ];
        if (!objects.some(([key]) => key === ui.object)) ui.object = 'group';
        title = objects.find(([key]) => key === ui.object)[1];
      }
    } else if (ui.region === 'reasoning') {
      if (ui.kind === 'image') {
        selected = 'decoration';
        selectedLayerId = ui.object;
      } else {
        if (!['reason-body','reason-actions'].includes(ui.kind)) ui.kind = 'entry';
        selected = 'reasoning';
        title = ui.kind === 'entry' ? '思维入口' : ui.kind === 'reason-body' ? '思维正文' : '操作按钮';
      }
    } else title = '此区域尚未开放';
    let extra;
    if (supportsLayers(ui) && ui.mode === 'edit' && ui.kind === 'image') {
      const target=targetForRegion(),destination=materialDestination('layer',target);
      extra=make('div','material-add-actions');
      const pick=make('button','','从素材库选');
      pick.type='button';pick.id='add-current-image';pick.disabled=!target||config.layers.length>=LAYER_LIMIT;
      pick.setAttribute('aria-label','从素材库选图到'+destination);
      pick.addEventListener('click',()=>openMaterialPicker('layer','images',target));
      extra.append(pick);
      addDirectImageUpload(extra,{destination,disabled:pick.disabled,
        current:()=>extra.isConnected&&ui.mode==='edit'&&ui.kind==='image'&&targetForRegion()===target,
        commit:source=>{
          if(config.layers.length>=LAYER_LIMIT)return false;
          remember();
          const layer=addImageLayer(source,target);
          ui.object=layer.id;
          apply();renderFields();notify('图片已放入'+destination+'，尚未保存。');
          return true;
        },
      });
    }
    let actions = headerEditing ? createPageSceneAddButton() : null;
    if (
      ui.page === 'chat' &&
      ui.mode === 'edit' &&
      ['header', 'footer'].includes(ui.region) &&
      ui.kind === 'text' &&
      !(ui.region === 'header' && ['name', 'time'].includes(ui.object))
    ) {
      const list = currentCaptions();
      actions = make(
        'button',
        '',
        `＋ 新增文案（${list.length}/${CAPTION_LIMIT}）${list.length >= CAPTION_LIMIT ? ' 已达上限' : ''}`,
      );
      actions.id =
        ui.region === 'footer' ? 'add-footer-caption' : 'add-caption';
      actions.disabled = list.length >= CAPTION_LIMIT;
      actions.title = actions.disabled ? '已达20条文案上限' : '新增一条文案';
      actions.addEventListener('click', () => {
        remember();
        const cap = currentNewCaption({
          name: '文案' + (list.length + 1),
          font: config.font,
          color: config.accent,
        });
        list.push(cap);
        ui.object = currentCaptionKey(cap.id);
        apply();
        renderFields();
      });
    }
    const activeKind =
      commonEditing || (pageEditing && ui.region === 'page-common')
        ? ui.commonPart
        : ui.region === 'header' &&
            ui.kind === 'text' &&
            ['name', 'time'].includes(ui.object)
          ? ui.object
          : ui.kind;
    objectView ??= describeWorkbenchObjects(config, ui);
    workbench.render({ kinds, objects, title, objectView, extra, actions, activeKind, hasCombinations: !!combinationContext(ui) });
    if (unavailable) {
      container.append(
        make('p', 'hint', '本页沿用全局外观，专属样式尚未开放。'),
      );
      const global = make('button', '', '前往全局基础');
      global.type = 'button';
      global.addEventListener('click', () => {
        workbench.choose('common', 'text', 'common');
        renderFields();
      });
      container.append(global);
    } else if (headerEditing) renderPageHeaderFields(container);
    else if (commonEditing) renderCommonFields(container);
    else if (pageEditing) renderPageFields(container);
    else if (
      ![
        'overall',
        'header',
        'body',
        'reasoning',
        'footer',
        'native',
        'input',
        'topbar',
      ].includes(ui.region) &&
      ui.mode !== 'library'
    )
      container.append(make('p', 'hint', '此区域的编辑功能尚未开放。'));
    else if (ui.mode === 'library') renderSourceLibrary(container);
    else if (ui.mobileView === 'layers') renderRegionLayers(container);
    else {
      if (
        keys.length &&
        !['overall', 'body'].includes(ui.region) &&
        !(ui.region === 'header' && ['text', 'region'].includes(ui.kind))
      ) {
        if (ui.region === 'header' && ui.kind === 'avatar')
          propertyHeading(container, '形状与尺寸');
        renderConfigFields(container, keys);
      }
      if (ui.region === 'overall' && ui.kind !== 'image') {
        propertyHeading(container, '画布与卡片');
        const sharedWidth={mode:config.chatMaxWidth===undefined?'stock':'shared'};
        editorControl(container,{
          ...field('聊天与输入栏宽度','mode','select',{options:[['stock','跟随酒馆'],['shared','共用最大宽度']]}),
          beforeApply:()=>{
            if(sharedWidth.mode==='shared')config.chatMaxWidth=780;else delete config.chatMaxWidth;
          },
        },sharedWidth,()=>renderFields());
        if(config.chatMaxWidth!==undefined)
          editorControl(container,field('聊天与输入栏最大宽度','chatMaxWidth','range',{min:320,max:2000,unit:'px'}),config);
        const desktopWidth = make('div', 'desktop-card-width');
        container.append(desktopWidth);
        editorControl(
          desktopWidth,
          {
            ...field('卡片宽度', 'cardFullWidth', 'select', {
              options: [
                ['false', '限制最大宽度'],
                ['true', '铺满聊天区'],
              ],
            }),
            notice: '卡片宽度已更新，尚未保存',
          },
          config,
          () => renderFields(),
        );
        if (!config.cardFullWidth)
          renderConfigFields(desktopWidth, ['cardWidth']);
        editorControl(
          container,
          {
            ...field('楼间距', 'messageGap', 'range', {
              min: 0,
              max: 120,
              unit: 'px',
            }),
            notice: '楼间距已更新，尚未保存',
          },
          config,
        );
        editorControl(
          container,
          {
            ...field('卡片两侧留白', 'cardGutter', 'range', {
              min: 0,
              max: 80,
              unit: 'px',
            }),
            notice: '卡片留白已更新，尚未保存',
          },
          config,
        );
        editorControl(
          container,
          field('卡片内边距', 'cardPadding', 'range', {
            min: 0,
            max: 80,
            unit: 'px',
          }),
          config,
        );
        editorControl(
          container,
          field('卡片阴影', 'cardShadow', 'select', {
            options: [
              ['true', '显示'],
              ['false', '隐藏'],
            ],
          }),
          config,
        );
        renderConfigFields(container, ['radius']);
        const wallpaperButton=make('button','','选择方案壁纸');
        wallpaperButton.type='button';
        wallpaperButton.addEventListener('click',()=>openMaterialPicker('canvas-wallpaper','images','',source=>{
          config.canvasWallpaper=source.image || '';
          config.canvasWallpaperAsset=source.asset || '';
          config.canvasBackground='image';
        }));
        container.append(wallpaperButton);
        if(config.canvasBackground==='image'){
          const preview=make('img','page-art-preview');preview.src=config.canvasWallpaper || assetUrl(config.canvasWallpaperAsset);preview.alt='方案壁纸';container.append(preview);
          const follow=make('button','','恢复跟随酒馆背景');follow.type='button';
          follow.addEventListener('click',()=>{remember();config.canvasBackground='tavern';delete config.canvasWallpaper;delete config.canvasWallpaperAsset;apply();renderFields();});container.append(follow);
        }
        if (config.canvasBackground === 'legacy-solid') {
          const notice = make('p', 'muted', '此旧方案保留原纯色背景。'),
            migrate = make('button', '', '改为跟随酒馆背景');
          migrate.type = 'button';
          migrate.addEventListener('click', () => {
            remember();
            config.canvasBackground = 'tavern';
            apply();
            renderFields();
            notify('已跟随酒馆背景；可撤销，保存后记住');
          });
          container.append(notice, migrate);
        }
        propertyHeading(container, '配色与透明');
        const glassActive=renderGlassFields(container,{region:'message'});
        renderConfigFields(container, glassActive?['accent']:['surface','accent','surfaceOpacity',...(config.glassStyle?[]:['glass'])]);
      }
      if (ui.region === 'header' && ui.kind === 'region') {
        renderHeaderHeightFields(container);
        container.append(make('p', 'hint', '超出区域高度的内容会被裁切。'));
      }
      if (['input', 'topbar'].includes(ui.region) && ui.kind !== 'image')
        workbench.setResponsiveObjectAction(renderChromeFields(container));
      if (ui.region === 'native') renderNativeFields(container);
      if (ui.region === 'body') renderBodySettings(container);
      if (ui.region === 'reasoning' && ui.kind === 'reason-actions')
        renderReasoningActions(container);
      else if (ui.region === 'reasoning' && ui.kind !== 'image')
        renderReasoningFields(container, ui.kind === 'reason-body' ? 'body' : 'entry');
      if (ui.region === 'overall' && ui.kind !== 'image')
        renderCardBorderSettings(container);
      if (ui.region === 'header' && ui.kind === 'text') {
        if (selectedCaption() || ['name', 'time'].includes(ui.object))
          renderTextFields(container);
        else
          container.append(
            make('p', 'hint', '还没有自定义文案，点击新增文案开始。'),
          );
      }
      if (ui.region === 'footer' && ui.kind === 'text') {
        if (selectedCaption()) renderTextFields(container);
        else
          container.append(
            make(
              'p',
              'hint',
              '尾部还没有文案，点击新增文案开始；默认空白不占高。',
            ),
          );
      }
      if (ui.region === 'header' && ui.kind === 'avatar') {
        renderPhotoFields(container);
        workbench.setLocationDetail(container.querySelector('[data-avatar-tab][aria-pressed=true]')?.textContent);
      }
      if (ui.kind === 'image') renderLayers(container);
    }
    if (ui.mode === 'edit' && ui.mobileView !== 'layers' && !unavailable) {
      if (shadow.host.dataset.workbenchSkin === 'bird') {
        for (const heading of container.querySelectorAll('.property-heading')) {
          if (heading.textContent === '制作画布') heading.dataset.workbenchMark = 'stars';
          if (heading.textContent === '文字排列') heading.dataset.workbenchMark = 'feather';
        }
        if (ui.page === 'chat' && ui.region === 'header' && ui.kind === 'region') {
          const height = container.querySelector('select[aria-label="AI 与用户头像区高度"]')?.closest('label');
          if (height) {
            const heading = make('h3', 'property-heading', '头像区高度');
            heading.dataset.workbenchMark = 'paw';
            height.before(heading);
          }
        }
      }
      groupPropertySurfaces(container);
      container.toggleAttribute('data-property-surfaces', true);
    }
    for (const id of ['import', 'export', 'restore', 'undo', 'apply-live'])
      shadow.querySelector('#' + id).disabled =
        id === 'undo' && !history.length;
    syncSaveState();
    updateWorkbenchLayout();
    const showingNameSettings = !!container.querySelector('.name-settings');
    if (showingNameSettings || previousNameScroll) {
      container.scrollTop = showingNameSettings ? previousNameScroll?.fields ?? 0 : 0;
      inspector.scrollTop = showingNameSettings ? previousNameScroll?.inspector ?? 0 : 0;
    }
    refreshAlignmentControls();
    const selection = JSON.stringify([
      active,
      ui.page,
      ui.mode,
      ui.region,
      ui.kind,
      ui.object,
    ]);
    if (selection !== gestureSelection) {
      gestureSelection = selection;
      layerDrag.refresh();
    }
  }
  function apply() {
    alignmentControlsPending=true;
    if (pendingRegionEdit) {
      if (pendingRegionEdit.config === config) activateEditedRegion(config, pendingRegionEdit.ui);
      pendingRegionEdit = null;
    }
    config.regionOrder = syncRegionOrder(config).regionOrder;
    scrollbarVisibility.set(
      active && normalizeScrollbars(config.hideScrollbars),
    );
    if (scrollbarToggle)
      scrollbarToggle.checked = normalizeScrollbars(config.hideScrollbars);
    layerDrag.cancel();
    if (active) liveAdapter.update(config, { validated: true });
    updateFontStatuses();
    builtinLibrary.syncCurrent();
    shadow.querySelector('#undo').disabled = !history.length;
    workbench.syncObjectView(describeWorkbenchObjects(config, ui));
  }
  function open() {
    if (active) return;
    const chat = document.querySelector('#chat');
    if (!chat) {
      notify('请先打开酒馆聊天界面');
      return;
    }
    if (!canvas.active) previewChatWidth = chat.getBoundingClientRect().width;
    workbench.syncSizing();
    active = true;
    invalidateEditing();
    mobileFlow.hide();
    mobileFlow.setEditorOpen(true);
    canvas.start();
    try {
      if (liveAdapter.active) liveAdapter.update(config, { validated: true });
      else liveAdapter.start(config);
    } catch (error) {
      active = false;
      canvas.stop();
      mobileFlow.setEditorOpen(false);
      notify('进入编辑失败：' + error.message);
      return;
    }
    imageDisplay.watch(shadow);
    scrollbarVisibility.set(normalizeScrollbars(config.hideScrollbars));
    entries.setEditing(true);
    entries.setApplied(false);
    shadow.querySelector('.bar').classList.remove('hidden');
    panel.classList.remove('hidden');
    shadow.querySelector('.splitter').classList.remove('hidden');
    shadow
      .querySelector('#narrow')
      .setAttribute('aria-pressed', String(ui.narrow));
    builtinLibrary.syncCurrent();
    shadow.querySelector('#stop-and-close').hidden = appliedSnapshot === null && !applicationLoadError;
    syncSaveState();
    renderFields();
    if (loadError)
      notify(
        '保存的方案未载入：' + loadError.message + ' 点击“恢复已保存”重试。',
        0,
      );
  }
  async function close({ keepApplied = false } = {}) {
    if (!active || (applying && !keepApplied)) return;
    hideExitDialog();
    if (materialSession || managerReturn) returnFromMaterials();
    workLibrary?.hide();
    combinationLibrary?.hide();
    invalidateEditing();
    layerDrag.reset();
    headerDrag.reset();
    active = false;
    ui.mobileView = 'adjust';
    workbench.resetLayoutSession();
    imageDisplay.clear();
    mobileFlow.setEditorOpen(false);
    scrollbarVisibility.stop();
    canvas.stop();
    document.documentElement.removeAttribute('data-otl-narrow');
    gestureSelection = null;
    if (appliedSnapshot !== null) liveAdapter.update(appliedSnapshot);
    else liveAdapter.stop();
    fitInput()?.catch?.((error) =>
      console.warn('[主题输入增高]', error.message),
    );
    entries.setEditing(false);
    entries.setApplied(appliedSnapshot !== null);
    shadow.querySelector('.bar').classList.add('hidden');
    panel.classList.add('hidden');
    shadow.querySelector('.splitter').classList.add('hidden');
  }

  function resetDraftTo(snapshot) {
    config = snapshotDraft(snapshot);
    selectedLayerId = config.layers[0]?.id;
    history.length = 0;
    pendingRegionEdit = null;
    setSaveState(saved ? 'saved' : 'draft');
  }

  function startScheme(next, { preview, workName = '' }) {
    if (exiting || applying) return false;
    if (!document.querySelector('#chat')) {
      notify('请先打开酒馆聊天界面');
      return false;
    }
    const replacing = !sameDraft(config, next);
    if (replacing && hasUnsavedDraft() &&
      window.confirm?.('这会替换尚未保存的草稿。替换后可撤销，继续吗？') === false) return false;
    invalidateEditing();
    if (replacing) remember(false);
    config = next;
    currentWorkName = workName;
    selectedLayerId = config.layers[0]?.id;
    ui.mode = 'edit';
    ui.mobileView = preview ? 'preview' : 'adjust';
    if (active) { apply(); renderFields(); }
    else open();
    notify('新起点已载入，尚未保存');
    return true;
  }

  function starterScheme(id) {
    const next = id === 'blank' ? freshBlankScheme(templates.blank) : clone(templates[id]);
    if(id==='spring')next.headerTextStack={captionId:'flower-whisper'};
    return validate(next);
  }
  function replaceStart(id) {
    if (!Object.hasOwn(templates, id)) return false;
    return startScheme(starterScheme(id), { preview: id !== 'blank', workName: BUILTIN_TEMPLATES.find(item => item.id === id)?.name || '' });
  }

  const exitDialog = make('dialog', 'workbench-exit');
  exitDialog.setAttribute('aria-labelledby', 'workbench-exit-title');
  exitDialog.innerHTML = `<h2 id="workbench-exit-title">草稿尚未保存</h2>
    <p id="workbench-exit-message"></p>
    <p data-exit-error role="status"></p>
    <div class="actions">
      <button type="button" data-exit-choice="stay">继续编辑</button>
      <button type="button" data-exit-choice="discard">不保存退出</button>
      <button type="button" data-exit-choice="save" class="primary">保存草稿后退出</button>
    </div>`;
  const exitStyle = make('style');
  exitStyle.textContent = '.workbench-exit{width:min(430px,calc(100vw - 32px));box-sizing:border-box;border:1px solid var(--line);background:var(--paper);color:#303330;padding:20px;z-index:20300}.workbench-exit:not([open]){display:none}.workbench-exit::backdrop{background:#0006}.workbench-exit h2{font-size:18px;margin:0}.workbench-exit [data-exit-error]:empty{display:none}.workbench-exit [data-exit-error]{color:#9e3930}.workbench-exit button{min-height:44px}';
  shadow.append(exitStyle);
  let exitMode = false;
  function hideExitDialog() {
    if (exitDialog.hasAttribute('open') && typeof exitDialog.close === 'function') exitDialog.close();
    exitDialog.removeAttribute('open');
    exitDialog.remove();
  }
  async function requestExit(stop) {
    if (!active || exiting || applying) return;
    if (saveState === 'saving') {
      notify('草稿正在保存，请稍后重试。', 0);
      return;
    }
    if (!hasUnsavedDraft()) return finishExit(stop);
    exitMode = stop;
    exitDialog.querySelector('#workbench-exit-message').textContent = stop
      ? '停用美化并退出前，可以先保存草稿。'
      : '退出编辑前，可以先保存草稿。';
    exitDialog.querySelector('[data-exit-error]').textContent = '';
    if (!exitDialog.hasAttribute('open')) {
      shadow.append(exitDialog);
      if (typeof exitDialog.showModal === 'function') exitDialog.showModal();
      if (!exitDialog.hasAttribute('open')) exitDialog.setAttribute('open', '');
    }
    exitDialog.querySelector('[data-exit-choice="stay"]').focus?.();
  }
  async function finishExit(stop, choice) {
    if (!active || exiting || applying) return;
    exiting = true;
    const buttons = [...exitDialog.querySelectorAll('button')];
    const baseline = recoverableDraft();
    buttons.forEach(button => { button.disabled = true; });
    try {
      if (choice === 'save' && !(await saveDraft())) {
        exitDialog.querySelector('[data-exit-error]').textContent = shadow.querySelector('#notice').textContent;
        return;
      }
      const draftAtStop = stop ? snapshotDraft(config) : null;
      if (stop && !(await clearApplied())) {
        exitDialog.querySelector('[data-exit-error]').textContent = shadow.querySelector('#notice').textContent;
        return;
      }
      const newerDraft = stop && !sameDraft(config, draftAtStop);
      if (!newerDraft) {
        if (choice === 'discard') resetDraftTo(saved ?? (stop ? blankDraft : baseline));
        else if (stop && !saved) resetDraftTo(blankDraft);
      }
      await close();
      if (newerDraft) notify('已停用美化，等待期间的修改仍保留为未保存草稿。');
    } finally {
      buttons.forEach(button => { button.disabled = false; });
      exiting = false;
    }
  }
  exitDialog.addEventListener('cancel', event => {
    event.preventDefault();
    if (!exiting) hideExitDialog();
  });
  exitDialog.addEventListener('click', event => {
    const choice = event.target.dataset.exitChoice;
    if (choice === 'stay') hideExitDialog();
    else if (choice) finishExit(exitMode, choice);
  });

  const scrollbarLabel = make('label', 'field'),
    scrollbarToggle = make('input');
  scrollbarToggle.type = 'checkbox';
  scrollbarToggle.checked = normalizeScrollbars(config.hideScrollbars);
  scrollbarToggle.setAttribute('aria-label', '隐藏滚动条');
  scrollbarLabel.append(
    scrollbarToggle,
    make('span', '', '隐藏滚动条（仍可滚动）'),
  );
  shadow.querySelector('[data-menu-group="workspace"]').append(scrollbarLabel);
  scrollbarToggle.addEventListener('change', () => {
    remember(false);
    config.hideScrollbars = scrollbarToggle.checked;
    apply();
    notify('滚动条显示已更新，保存方案后记住');
  });
  const mobileFlow = installMobileFlow({
    shadow,
    templateLibrary: builtinLibrary,
    onLibrary: (source) => workLibrary.show(source, {
      view: 'start',
      onCancel: () => {
        invalidateEditing();
        mobileFlow.show({ canContinue: active || !!saved || !!appliedSnapshot, source });
      },
    }),
    onVisibility: (visible, { keepDesktopLayout = false } = {}) => {
      workshopHomeVisible = visible || (keepDesktopLayout && !active);
      if (workshopHomeVisible || shadow.host.hasAttribute('data-workbench-home'))
        updateWorkbenchLayout();
      scrollbarVisibility.set(
        (active || visible) && normalizeScrollbars(config.hideScrollbars),
      );
    },
    onContinue: open,
    onBlank: () => replaceStart('blank'),
  });
  workLibrary = createWorkLibrary({
    shadow,
    builtins: builtinLibrary,
    storage: createCustomWorkStorage(),
    snapshot: () => JSON.stringify(validate(config)),
    builtinPreview: id => {
      const reading = READING_WORKS.find(work => work.id === id);
      if (reading) {
        const illustration = make('img', 'reading-work-thumbnail');
        const image = {flat: READING_FLAT_HOME_ASSET, framed: READING_MAT_ASSET, floral: FLORAL_WINDOW_FRAME};
        illustration.src = assetUrl(reading.cover ?? image[reading.variant]);
        illustration.alt = reading.name + '封面';
        illustration.loading = 'lazy';
        return illustration;
      }
      if(id!=='spring')return null;
      const preview=make('div','spring-work-thumbnail'),flower=make('img');
      preview.setAttribute('role','img');
      preview.setAttribute('aria-label','春日来信封面');
      flower.src=assetUrl('shared-spring-flower-stem');
      flower.alt='';
      preview.append(make('span','','SPRING\nLETTER'),flower);
      return preview;
    },
    onBuiltin: replaceStart,
    onOpen: (json, workName) => startScheme(
      validate(rebaseBundledFontLinks(JSON.parse(json), import.meta.url)),
      { preview: true, workName },
    ),
    onImport: () => shadow.querySelector('#import-file').click(),
    onMessage: notify,
  });
  const combinationStores = new Map();
  combinationLibrary = createCombinationLibrary({
    shadow,
    storageForRegion: (region) => {
      if (!combinationStores.has(region)) combinationStores.set(region, createCustomWorkStorage({ databaseName: 'orange.theme-lab.combinations.' + region + '.v1' }));
      return combinationStores.get(region);
    },
    capture: async (context) => portableScheme(captureCombination(validate(config), context.region, context.pageId)),
    preview: (combination) => {
      const context = { region: combination.region, pageId: combination.pageId };
      const sample = validate(applyCombination(validate(clone(templates.blank)), combination, context.pageId, { moveNative: true }));
      return createCombinationPreview(document, sample, context);
    },
    builtins: (context) => {
      if (context.region === 'header') return [['flat', '平铺大头像'], ['rectangle', '矩形头像并排文字']].map(([variant, name]) => ({ id: 'avatar-' + variant, name, combination: captureCombination(validate(avatarCombinationScheme(templates.blank, variant)), 'header') }));
      if (!['home', 'page'].includes(context.region)) return [];
      const pageId = context.region === 'home' ? 'home' : context.pageId;
      const combination = builtinPageCombination(validate(clone(templates.jinghai)), context.region, pageId);
      const entries = combination ? [{ id: 'jinghai-' + pageId, name: '京海日报 · ' + PAGE_HEADER_PAGES[pageId], combination }] : [];
      const desktop = templates[DESKTOP_PORTRAIT_ID];
      if (context.region === 'page' && desktop.pageHeaders[pageId]?.enabled) entries.push({
        id: 'neat-title-' + pageId, name: '整齐标题', combination: captureCombination(desktop, 'page', pageId),
      });
      return entries;
    },
    apply: (combination, context) => {
      const conflicts = inspectCombinationConflicts(config, combination);
      if (conflicts.length && !window.confirm(conflicts.join('\n') + '\n继续套用吗？')) return false;
      const next = validate(applyCombination(config, combination, context.pageId, { moveNative: conflicts.length > 0 }));
      invalidateEditing();
      remember();
      config = next;
      activateEditedRegion(config, ui);
      apply();
      renderFields();
      notify('已套用到' + context.label);
      return true;
    },
    onMessage: notify,
  });
  const libraryButton = make('button', '', '作品库');
  libraryButton.type = 'button';
  libraryButton.id = 'open-work-library';
  shadow.querySelector('[data-menu-group="works"]').append(libraryButton);
  libraryButton.addEventListener('click', () => {
    closeWorkbenchSidePanel(shadow.querySelector('.desktop-scheme summary'), workLibrary);
    workLibrary.show(libraryButton);
  });
  const saveWorkButton = make('button', '', '另存为作品');
  saveWorkButton.type = 'button';
  saveWorkButton.id = 'save-work';
  libraryButton.after(saveWorkButton);
  saveWorkButton.addEventListener('click', () => {
    if (active && !exiting && !applying) {
      const opener = shadow.querySelector('.desktop-scheme summary');
      closeWorkbenchSidePanel(opener, workLibrary);
      workLibrary.show(opener, { view: 'create' });
    }
  });
  const launch = () => {
    if (active) {
      workbench.restoreWorkbench();
      return;
    }
    if (exiting) return;
    if (saved || appliedSnapshot || loadError || hasUnsavedDraft()) open();
    else mobileFlow.show({source: shadow.querySelector('.launcher')});
  };
  const entries = createWorkshopEntries({
    document,
    launcher: shadow.querySelector('.launcher'),
    onOpen: launch,
    onStopApplied: stopApplied,
    onMessage: notify,
  });
  const entrySettings = make('details', 'entry-settings');
  entrySettings.append(make('summary', '', '工坊入口'));
  const entryControls = entries.renderSettings();
  entryControls.querySelector('h4')?.remove();
  entrySettings.append(entryControls);
  shadow.querySelector('[data-menu-group="workspace"]').append(entrySettings);
  const entryStyle = make('style');
  entryStyle.textContent =
    '[data-workshop-entry-settings] h4{margin:10px 0 4px}[data-workshop-entry-settings] p{font-size:12px}[data-workshop-entry-settings] .checkbox_label{display:flex;align-items:center;gap:7px;padding:6px 0;font-size:13px}[data-workshop-entry-settings] input{width:20px;height:20px;flex:none}';
  shadow.append(entryStyle);
  shadow.querySelector('.launcher').addEventListener('click', launch);
  shadow.querySelector('#close').addEventListener('click', () => requestExit(false));
  shadow.querySelector('#stop-and-close').addEventListener('click', () => requestExit(true));
  document.addEventListener('click', (event) => {
    if (!active || ui.mode === 'library') return;
    const target = event.target;
    if (
      ui.page === 'home' &&
      !(ui.region === 'input' && target.closest?.('#send_form'))
    )
      return;
    if (!['home', 'chat'].includes(ui.page)) return;
    if (!target.closest?.('#chat .mes[data-otl-live],#send_form')) return;
    // Native controls remain native. Their click/submit behavior is never intercepted.
    if (
      target.closest(
        'button,input,textarea,select,a,.mes_button,.mes_edit_buttons,.swipe_left,.swipe_right',
      ) ||
      (target.closest('summary') &&
        !target.closest('.otl-live-reasoning,[data-layer-id]'))
    )
      return;
    const image = target.closest('[data-layer-id]');
    if (image) {
      event.preventDefault();
      invalidateEditing();
      selectedLayerId = image.dataset.layerId;
      renderFields('decoration', { fromPreview: true });
      return;
    }
    const text = target.closest(
      '.name_text,.timestamp,.otl-live-caption[data-caption-id],[data-footer-caption-id],.otl-live-reasoning',
    );
    if (text) {
      invalidateEditing();
      if (text.dataset.footerCaptionId) {
        textItemKey = footerKey(text.dataset.footerCaptionId);
        renderFields('footer-text', { fromPreview: true });
        return;
      }
      if (text.classList.contains('otl-live-reasoning')) {
        event.preventDefault();
        renderFields('reasoning', { fromPreview: true });
        return;
      }
      textItemKey = text.dataset.captionId
        ? captionKey(text.dataset.captionId)
        : text.classList.contains('name_text')
          ? 'name'
          : 'time';
      if (!text.dataset.captionId)
        metadataScope =
          text.closest('.mes')?.getAttribute('is_user') === 'true'
            ? 'user'
            : 'ai';
      renderFields('text', { fromPreview: true });
      return;
    }
    const photo = target.closest('.avatar');
    if (photo) {
      invalidateEditing();
      photoScope =
        photo.closest('.mes').getAttribute('is_user') === 'true'
          ? 'user'
          : 'ai';
      renderFields('photo');
    }
  });
  shadow.querySelector('#narrow').addEventListener('click', (event) => {
    const narrow = event.target.getAttribute('aria-pressed') !== 'true';
    ui.narrow = narrow;
    document.documentElement.dataset.otlNarrow = String(narrow);
    event.target.setAttribute('aria-pressed', String(narrow));
    updateWorkbenchLayout();
  });
  shadow.querySelector('#undo').addEventListener('click', () => {
    if (!history.length) return;
    invalidateEditing();
    config = history.pop();
    apply();
    renderFields();
    notify('已撤销上一步');
  });
  async function saveDraft() {
    if (saveState === 'saving') return false;
    if (loadError) {
      notify('未保存：请先点击“恢复已保存”重新读取方案。原保存未改变。', 0);
      return false;
    }
    let checked, json;
    try {
      checked = validate(config);
      json = JSON.stringify(checked);
    } catch (error) {
      setSaveState('failed');
      notify('未保存：' + error.message, 0);
      return false;
    }
    setSaveState('saving');
    try {
      await schemeStorage.save(json);
      saved = clone(checked);
      let unchanged = false;
      try {
        unchanged = JSON.stringify(validate(config)) === json;
      } catch {}
      setSaveState(unchanged ? 'saved' : 'draft');
      notify(
        unchanged
          ? '方案已保存到当前浏览器，刷新后可以继续编辑。'
          : '点击保存时的方案已保存；之后的修改尚未保存。',
      );
      return unchanged;
    } catch (error) {
      setSaveState('failed');
      notify(
        error.name === 'QuotaExceededError'
          ? '未保存：浏览器可用存储空间不足，原有保存未变。请释放设备或本站不需要的存储后重试；也可手动导出当前方案。'
          : '未保存：' + error.message,
        0,
      );
      return false;
    }
  }
  shadow.querySelector('#save').addEventListener('click', () => { if (!exiting && !applying) saveDraft(); });
  shadow.querySelector('#restore').addEventListener('click', async () => {
    const button = shadow.querySelector('#restore');
    if (button.disabled) return;
    if (loadError) {
      button.disabled = true;
      const epoch = editEpoch,
        originalConfig = config,
        draft = JSON.stringify(config);
      try {
        const raw = await schemeStorage.load();
        saved = raw === null ? null : validate(rebaseBundledFontLinks(JSON.parse(raw), import.meta.url));
        loadError = null;
        if (
          !active ||
          epoch !== editEpoch ||
          config !== originalConfig ||
          JSON.stringify(config) !== draft
        ) {
          notify('已重新读取保存方案；点击“恢复已保存”载入。');
          return;
        }
      } catch (error) {
        loadError = error;
        notify('保存的方案未载入：' + error.message, 0);
        return;
      } finally {
        button.disabled = false;
      }
    }
    if (!saved) {
      notify('还没有保存过方案。');
      return;
    }
    invalidateEditing();
    remember();
    config = clone(saved);
    selectedLayerId = config.layers[0]?.id;
    apply();
    renderFields();
    notify('已恢复上次保存的方案');
  });
  shadow.querySelector('#export-theme').addEventListener('click', async () => {
    const button = shadow.querySelector('#export-theme');
    if (button.disabled) return;
    button.disabled = true;
    const source = snapshotDraft(config);
    try {
      const filename = await requestThemeExport({document, root: shadow, trigger: button, source, value: currentWorkName || '绘境主题',
        download: artifact => downloadTheme(artifact, {document})});
      if (filename) notify('已导出酒馆主题。停用绘境美化后，在酒馆 UI 主题中导入。');
    } catch (error) { notify('主题导出失败：' + error.message); }
    finally { button.disabled = false; if (button.isConnected) button.focus?.(); }
  });
  shadow.querySelector('#export').addEventListener('click', async () => {
    const button = shadow.querySelector('#export');
    button.disabled = true;
    try {
      const filename = await requestExportName({document, root: shadow, trigger: button});
      if (filename === null) return;
      const exported = validate(await portableScheme(validate(config)));
      const blob = new Blob([JSON.stringify(exported, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = make('a');
      a.href = url;
      a.download = filename;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      notify('已导出可编辑方案，可在绘境中继续编辑。');
    } catch (error) { notify('导出失败：' + error.message); }
    finally {
      button.disabled = false;
      const restoreFocus = () => {
        button.focus?.();
        if (shadow.activeElement !== button) shadow.querySelector('.desktop-scheme summary')?.focus?.();
      };
      if (document.defaultView?.requestAnimationFrame) document.defaultView.requestAnimationFrame(restoreFocus);
      else restoreFocus();
    }
  });
  shadow
    .querySelector('#import')
    .addEventListener('click', () =>
      shadow.querySelector('#import-file').click(),
    );
  shadow
    .querySelector('#import-file')
    .addEventListener('change', async (event) => {
      const input = event.target;
      const file = input.files[0];
      if (!file) return;
      invalidateEditing();
      const epoch = editEpoch;
      const originalConfig = config;
      try {
        const contents = await file.text();
        if (epoch !== editEpoch || config !== originalConfig) return;
        const next = validate(rebaseBundledFontLinks(JSON.parse(contents), import.meta.url));
        if (startScheme(next, { preview: true })) {
          workLibrary.hide();
          notify('已导入预览，点击保存后记住。');
        }
      } catch (error) {
        notify('未导入：' + error.message);
      } finally {
        input.value = '';
      }
    });
  if (applicationLoadError)
    notify('已应用方案未载入：' + applicationLoadError.message, 0);
  if (appliedSnapshot !== null) {
    try {
      if (!saved) resetDraftTo(appliedSnapshot);
      liveAdapter.start(appliedSnapshot);
      entries.setApplied(true);
    } catch (error) {
      liveAdapter.stop();
      notify('恢复已应用方案失败：' + error.message, 0);
    }
  }
  installWorkbenchSkins({
    shadow,
    onMessage: notify,
    onChange: ({ isDesktop, skinChanged }) => {
      workLibrary.setInlineManagement(isDesktop);
      if (skinChanged && active && (ui.mode === 'library' || (ui.page === 'chat' && ui.region === 'header' && ui.kind === 'region'))) renderFields();
    },
  });
})();

