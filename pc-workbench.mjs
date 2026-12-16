import {createThemeQuick} from './theme-quick.mjs';
import {createOperationAppearanceEditor,normalizeOperationAppearance,operationAppearanceMarkup,operationAppearanceStyles} from './operation-appearance.mjs';
import {installLauncherDrag} from './island-drag.mjs';
import {createSharedFieldsEditor,sharedFieldsMarkup} from './shared-fields-editor.mjs';
import {sharedFieldsHelpButton,sharedFieldsHelpMarkup,sharedFieldsHelpStyles} from './shared-fields-help.mjs';
import {SHARED_NATIVE_FIELD,normalizeSharedFields} from './shared-fields.mjs';
import {createSharedButtonsEditor,sharedButtonsMarkup} from './shared-buttons-editor.mjs';
import {normalizeSharedButtons} from './shared-buttons.mjs';
import {createSharedTitlesEditor,sharedTitlesMarkup} from './shared-titles-editor.mjs';
import {PAGE_TITLES,normalizeSharedTitles} from './shared-titles.mjs';
import {createSharedPanelEditor,sharedPanelMarkup} from './shared-panel-editor.mjs';
import {normalizeSharedPanel} from './shared-panel.mjs';
import {createSharedTextEditor,sharedTextMarkup} from './shared-text-editor.mjs';
import {normalizeSharedText} from './shared-text.mjs';
import {normalizePageAppearance} from './page-appearance.mjs';
import {createPageAppearanceEditor,homeHeadDirectory,pageAppearanceDirectory,pageAppearanceMarkup,pageObjects} from './page-appearance-editor.mjs';
import {createPageSurfacesEditor,createSettingsPanelsEditor,settingsPanelsMarkup} from './page-surfaces-editor.mjs';
import {editPageSurface,replacePageImage,replaceSettingsPanelImage} from './page-surfaces.mjs';
import {usesPageGlass} from './page-surfaces-paint.mjs';
import {createPageHeadNativeEditor,pageHeadNativeMarkup} from './page-head-native-editor.mjs';
import {normalizePageHeaderAppearance} from './page-head-native.mjs';
import {createPageHeadContentEditor,pageHeadContentMarkup} from './page-head-content-editor.mjs';
import {createPageHeadWord,editPageHeadContent,PAGE_HEAD_HOSTS,PAGE_HEAD_IMAGE_PX,putPageHeadArtImage,replacePageHeadImage} from './page-head-content.mjs';
import {createPageHeadWordsEditor,pageHeadWordsMarkup} from './page-head-words-editor.mjs';
import {createWorldEntriesEditor,worldEntriesMarkup} from './world-entries-editor.mjs';
import {createWorldEntryDetailsEditor,worldEntryDetailsMarkup,worldEntryDetailGroups} from './world-entry-details-editor.mjs';
import {editWorldEntries,replaceWorldEntryImage} from './world-entries.mjs';
import {createPresetContentEditor,presetContentMarkup} from './preset-content-editor.mjs';
import {normalizePresetContent} from './preset-content.mjs';
import {normalizePageToolbars} from './page-toolbar-layout.mjs';
import {TOPBAR_ICONS,replaceTopIcon,topIconObjectId} from './topbar-icons.mjs';
import {createTopbarAppearanceEditor,topbarAppearanceMarkup,topbarAppearanceObject} from './topbar-appearance-editor.mjs';
import {normalizeTopbarAppearance} from './topbar-appearance.mjs';
import {normalizeTopbarIsland} from './topbar-island.mjs';
import {HOME_OBJECTS,normalizeHomeNative} from './home-native.mjs';
import {createHomeNativeEditor,homeNativeMarkup} from './home-native-editor.mjs';
import {createTavernPreview} from './tavern-preview.mjs';
import {TAVERN_PAGES,pageObjectId} from './tavern-page-roots.mjs';
import {createTavernPaint} from './tavern-paint.mjs';
import {editReasoningStyle,replaceReasoningImage} from './reasoning-style.mjs';
import {createReasoningStyleEditor,reasoningEditorMarkup} from './reasoning-style-editor.mjs';
import {editReasoningAction,REASONING_ACTIONS,replaceReasoningActionIcon,resetReasoningAction} from './reasoning-actions.mjs';
import {createReasoningActionsEditor,reasoningActionsMarkup} from './reasoning-actions-editor.mjs';
import {editSwipeGroup} from './swipe-group.mjs';
import {createSwipeGroupEditor,swipeGroupMarkup} from './swipe-group-editor.mjs';
import {editSwipeButton,replaceSwipeButton,SWIPE_BUTTONS} from './swipe-buttons.mjs';
import {createSwipeButtonsEditor,swipeButtonsMarkup} from './swipe-buttons-editor.mjs';
import {editSwipeCounter} from './swipe-counter.mjs';
import {createSwipeCounterEditor,swipeCounterMarkup} from './swipe-counter-editor.mjs';
import {editMessageButton,MESSAGE_BUTTONS,messageButtonRole,replaceMessageButton} from './message-buttons.mjs';
import {createMessageButtonsEditor,messageButtonsMarkup} from './message-buttons-editor.mjs';
import {editNativeStats,STAT_ITEMS,statObjectId,statRole} from './native-stats.mjs';
import {createNativeStatsEditor,nativeStatsMarkup} from './native-stats-editor.mjs';
import {collectFontRefs,isExternalFontId,workFontId} from './font-library.mjs';
import {createWorkStorage} from './work-storage.mjs';
import {composerEditorMarkup, createComposerEditor} from './composer-editor.mjs';
import {sendFrameMarkup, createSendFrameEditor} from './send-frame-editor.mjs';
import {assetPanelMarkup, createAssetPanel} from './asset-panel.mjs';
import {avatarMaskReferences,normalizeAvatarMaskAssets,prepareAvatarMask,verifyAvatarMaskAssets} from './avatar-mask.mjs';
import {avatarDecorReferences,normalizeAvatarDecor,normalizeAvatarDecorAssets,updateAvatarDecor} from './avatar-decor.mjs';
import {AVATAR_IN_ORDER,attachedForRole,moveAttached,preserveAttachedEdit,updateAttached} from './avatar-attached.mjs';
import {METADATA_TARGETS,designedMetadata,metadataItem,normalizeMetadata} from './chat-metadata.mjs';
import {metadataGeometry} from './chat-metadata-paint.mjs';
import {createMetadataEditor,metadataEditorMarkup} from './chat-metadata-editor.mjs';
import {BUILTIN_ICONS,SEND_BUTTONS,ensureWorkImageBudget,imageBytes,replaceSendIcon,verifyWorkImages} from './send-icon-assets.mjs';
import {createGlassEditor,localMaterialMarkup,sharedGlassMarkup} from './glass-editor.mjs';
import {resolveSendMaterial} from './glass-material.mjs';
import {ART_LIMIT,createShapeLayer,moveArtLayer,putArtImage,reshapeArt} from './send-art-model.mjs';
import {createSendArtEditor,editArtLayer,pageHeadArtMarkup,sendArtMarkup} from './send-art-editor.mjs';
import {createWorkLibrary,workLibraryConfirm,workLibraryMarkup,workLibraryStyles} from './work-library.mjs';
import {createBuiltinWorks} from './builtin-works.mjs';
import {createPcTutorial,pcTutorialCoursesMarkup,pcTutorialMarkup,pcTutorialStyle} from './pc-tutorial.mjs';
import {createThemeExportDialog,themeExportMarkup,themeExportStyles} from './theme-export-dialog.mjs';
import {canvasAlignmentRegion,canvasPositionMarkup,canvasPositionOverlay,canvasPositionStyles,createCanvasPosition} from './canvas-position.mjs';
import {birdWorkbenchStyles} from './workbench-bird.mjs';
import {createMobileWorkbench,mobileHeaderMarkup,mobileWorkbenchMarkup,mobileWorkbenchStyles} from './workbench-mobile.mjs';
import {attachDirectorySearch,birdMark,createWorkbenchEnvironment,workbenchSettingsMarkup} from './workbench-environment.mjs';
import {createLayerPanel,editLayerGroup,homeLayerChoice,layerGroupFor,layerMoveTargets,layerPanelMarkup,layerRows,moveLayerToGroup} from './workbench-layers.mjs';
import {artCropMarkup,createArtCrop} from './send-art-crop.mjs';
import {dataUrlToBlob,inspectImageBlob} from './image-processing.mjs';
import {uniqueId} from './unique-id.mjs';
import {cardLayoutMarkup,chatLayoutMarkup,createChatLayoutEditor} from './chat-layout-editor.mjs';
import {CHAT_CARD,normalizeCardLayout,normalizeChatWidth} from './chat-layout.mjs';
import {AVATAR_DECOR_CARDS,avatarDropOffsets,avatarRegion,pointInAvatarRegion} from './avatar-decor-paint.mjs';
import {normalizeCardAppearance} from './card-appearance.mjs';
import {normalizeWallpaperWeather,weatherDensityLabel,WEATHER_CONTROLS,WEATHER_KINDS} from './wallpaper-weather.mjs';
import {CHAT_SOLID_DEFAULT,CHAT_WALLPAPER_TARGET,chatWallpaperOpening,replaceChatWallpaper} from './chat-wallpaper.mjs';
import {AVATAR_DESIGN_WIDTH,AVATAR_MEASUREMENT,CHAT_AVATAR,normalizeAvatarArea,normalizeAvatarPhoto,normalizeAvatarScale,startAvatarScale} from './chat-avatar.mjs';
import {avatarEditorMarkup,createAvatarEditors} from './chat-avatar-editor.mjs';
import {createCardAppearanceEditor} from './card-appearance-editor.mjs';
import {bodyTextMarkup,createBodyTextEditor} from './body-text-editor.mjs';
import {BODY_ART_SLOTS,replaceBodyPanelArt} from './body-panel-art.mjs';
import {normalizeBodyPanel,normalizeBodyText} from './body-text.mjs';
import {createFooterText,normalizeFooterText} from './footer-text.mjs';
import {avatarTextMarkup,createFooterTextEditor,footerTextMarkup} from './footer-text-editor.mjs';
import {DEFAULT_WORK_NAME, EMPTY_WORK_STATE, MAX_WORK_BYTES, SEND_TOOL_SIZES, editColor, normalizeComposer, normalizeInputCopy, normalizeSendFrame, normalizeSendTools, normalizeWork, readWorkFile, workFilename, writeWorkFile} from './work-model.mjs';

const MIN_DESKTOP = 980;
const MAX_DESKTOP_PREVIEW = 710;
const styles = `
:host{color:#2f335b;font:14px/1.5 "Microsoft YaHei","PingFang SC",system-ui,sans-serif}
*{box-sizing:border-box}[hidden]{display:none!important}
button,input,textarea,select{font:inherit;color:inherit}button{cursor:pointer;background:#fff;border:1px solid #e3e4ef;border-radius:6px;padding:7px 11px}button:disabled{cursor:default;opacity:.55}
button:focus-visible,input:focus-visible,textarea:focus-visible,select:focus-visible{outline:2px solid #6367a4;outline-offset:2px}
.launcher{position:fixed;left:14px;bottom:14px;z-index:10025;display:flex;gap:6px;align-items:center;flex-wrap:wrap;max-width:min(460px,calc(100vw - 28px))}
.launcher button{color:#2f335b;background:#f1effa}.launcher [role=status]:not(:empty){padding:5px 8px;border-radius:6px;background:#fff}
.launcher [data-float-butterfly]{display:none}
.launcher[data-mobile-launcher]{visibility:var(--hj-extension-float-visibility,visible);left:auto;right:max(10px,env(safe-area-inset-right,0px));top:calc(var(--hj-mobile-edge,100dvh) - max(68px,calc(env(safe-area-inset-bottom,0px) + 58px)));display:block}
.launcher[data-mobile-launcher] :is([data-open-work-library],[data-stop],[data-float-desktop-label]){display:none}
.launcher[data-mobile-launcher][data-floating-placed]{transform:none}
.launcher[data-mobile-launcher]{--launcher-safe-left:env(safe-area-inset-left,0px);--launcher-safe-right:env(safe-area-inset-right,0px);--launcher-safe-top:env(safe-area-inset-top,0px);--launcher-safe-bottom:env(safe-area-inset-bottom,0px)}
.launcher[data-mobile-launcher] [data-open]{touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;cursor:grab;display:grid;place-items:center;border-radius:50%;width:44px;height:44px;padding:0;color:var(--SmartThemeBodyColor,#555972);background:var(--SmartThemeBlurTintColor,#f7f6fb);border:1px solid var(--SmartThemeBorderColor,#d9dbe8);box-shadow:0 1px 4px #0002}
.launcher[data-mobile-launcher] [data-float-butterfly]{display:block;width:23px;height:23px;pointer-events:none;background:currentColor;mask:var(--hj-float-icon) center/contain no-repeat}
.launcher [data-float-menu]{position:absolute;z-index:1;inset:auto 0 calc(100% + 8px) auto;width:max-content;max-inline-size:calc(100vw - 24px);padding:4px;border:1px solid #e3dbe7;border-radius:10px;background:#fff;box-shadow:0 4px 16px #25152e30}
.launcher[data-dragging] [data-open]{cursor:grabbing}
.launcher[data-floating-side=left] [data-float-menu]{right:auto;left:0}
.launcher[data-floating-below] [data-float-menu]{top:calc(100% + 8px);bottom:auto}
.launcher[data-mobile-launcher][data-floating-side=left] [role=status]{left:calc(100% + 6px);right:auto}
.launcher [data-float-menu]>button{display:block;width:100%;min-inline-size:132px;min-block-size:44px;text-align:start;white-space:nowrap;padding:7px 11px;background:#fff;border-color:transparent}
.launcher:not([data-mobile-launcher]) [data-float-menu]{left:0;right:auto}
.launcher [data-float-menu]>button:focus-visible,.launcher [data-float-menu]>button:hover{background:#f3eef8;outline-offset:-2px}
.launcher[data-mobile-launcher] [role=status]{position:absolute;inset:2px calc(100% + 6px) auto auto;width:max-content;max-width:min(245px,calc(100vw - 74px));overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.launcher[data-mobile-launcher]:has([data-float-menu]:not([hidden])) [role=status]{visibility:hidden}
.workbench{position:fixed;inset:0;z-index:9999;background:#f7f7fc;display:grid;grid-template-rows:auto minmax(0,1fr)}
.workbench:not([data-workbench-mobile]){block-size:100dvh}
.workbench[data-chat-opening]{background:transparent}
.workbench[data-chat-opening]::before{content:"";position:absolute;inset:var(--huijing-v2-chat-opening);z-index:-1;box-shadow:0 0 0 100vmax #f7f7fc;pointer-events:none}
.bar{z-index:1;background:#fff;min-height:70px;border-bottom:1px solid #e3e4ef;display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;padding:12px 20px}
.brand{font-size:19px;font-weight:700}.bar-actions,.work-name{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.bar-actions [data-close]{font-weight:650}
.work-name input{width:150px;min-height:33px;padding:4px 7px;border:1px solid #e3e4ef;border-radius:6px;background:#fff}
.bar-actions [data-apply]{background:#edeafb;font-weight:650}.work-notice:not(:empty){margin:4px 0 0;font-size:12px}
.work-notice [data-work-save-state][data-unsaved]{color:#794f22;font-weight:650}
.work-notice [data-work-save-state]:not(:empty)+[data-work-notice]:not(:empty)::before{content:" · "}
.columns{display:grid;grid-template-columns:228px minmax(0,1fr) 326px;min-height:0}
.directory,.inspector{background:#fff;overflow:auto;padding:20px 16px}.directory{border-right:1px solid #e3e4ef}.inspector{border-left:1px solid #e3e4ef}
h2{font-size:18px;margin:0 0 12px}p{margin:6px 0 0}.subtle,.crumb,[role=status]{color:#6f728b}.crumb{font-size:12px}
summary{font-weight:650;cursor:pointer}nav button{min-width:0;width:100%;text-align:left;margin-top:5px;border-color:transparent}
nav button[aria-current]{border-left:3px solid #6367a4;background:#edeafb;color:#2f335b;font-weight:700}
.directory details{padding-block:6px}.directory .subtree{margin-left:6px;padding-left:9px;border-left:1px solid #e3e4ef}
.preview{display:grid;grid-template-rows:auto minmax(0,1fr);min-width:0;min-height:0;padding:13px 12px 12px;gap:10px}
.preview-bar{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px}
.preview h2{margin:0;font-size:16px}
.switches,.segment{display:flex;flex-wrap:wrap;gap:5px}.segment{flex-wrap:nowrap;gap:0;border:1px solid #e3e4ef;border-radius:7px;background:#fff;padding:2px}.segment>button{padding:4px 7px;border:0;white-space:nowrap}.segment>button[aria-pressed=true]{background:#edeafb;font-weight:650}
.field [data-head-layout-mode]{appearance:none;position:relative;flex:none;width:36px;height:20px;margin:0;border:1px solid #9d9fba;border-radius:20px;background:#e3e4ef;cursor:pointer}
.field [data-head-layout-mode]::before{content:"";position:absolute;inset:2px auto 2px 2px;aspect-ratio:1;border-radius:50%;background:#fff}
.field [data-head-layout-mode]:checked{border-color:#6367a4;background:#6367a4}.field [data-head-layout-mode]:checked::before{inset-inline-start:auto;inset-inline-end:2px}
.field [data-head-layout-mode]:focus-visible{outline:2px solid #6367a4;outline-offset:2px}.field [data-head-layout-mode]:disabled{opacity:.6;cursor:default}
.preview-slot{width:min(var(--desktop-preview-width,710px),100%);min-height:0;justify-self:center}.preview-slot[data-width=phone]{width:min(390px,100%)}
.section{border:1px solid #e3e4ef;border-radius:6px;overflow:hidden}.section h3{margin:0 0 5px;padding:8px 10px;background:#f1effa;font-size:14px}.field{padding:8px 10px;display:grid;grid-template-columns:minmax(0,1fr) 36px minmax(88px,.8fr);align-items:center;gap:6px}
.copy-fields .field,.field[data-copy-enabled-row]{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
.copy-fields textarea{min-height:58px;resize:vertical;width:100%;min-width:0}
.field select,.field textarea{padding:4px;border:1px solid #e3e4ef;border-radius:5px;background:#fff}.copy-fields input[type=number]{text-align:start}
.copy-size{display:flex;align-items:center;gap:6px}.inspector [data-scope-message]{margin:0 0 10px}
.copy-fields .copy-color{display:grid;grid-template-columns:36px minmax(0,1fr);gap:5px}.copy-fields p{margin:4px 10px 8px}
.input-properties{margin:0 0 9px}.composer-fields fieldset{padding:3px 0 6px;border:0;margin:0;min-width:0}
.composer-fields fieldset+fieldset{border-top:1px solid #e3e4ef}
.composer-fields legend{float:left;width:100%;background:#f1effa;font-weight:700;padding:7px 10px;margin-bottom:2px}
.composer-fields .field{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
.composer-fields p{margin:4px 10px 8px}
.composer-value,.composer-color{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:5px;align-items:center}
.composer-color{grid-template-columns:36px minmax(0,1fr)}
.send-tool-fields .field{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.send-tool-fields p{margin:4px 10px 8px}
.composer-fields .field[data-send-frame-layout-row]{grid-template-columns:72px minmax(0,1fr)}
.composer-fields select{min-width:0}
.field input{width:100%;min-width:0;height:34px;padding:4px;border:1px solid #e3e4ef;border-radius:5px;background:white}.field input[aria-invalid=true]{border-color:#9c5265}
.section button{margin:4px 10px 10px}.section [role=status]{margin:3px 10px 10px}
.bar-actions :is([data-library],[data-workbench-layers])[aria-pressed=true]{background:#edeafb;font-weight:650}
.material-head{display:flex;align-items:start;justify-content:space-between;gap:8px;margin-bottom:8px}
.material-fullscreen{box-sizing:border-box;position:fixed;inset:0;inline-size:100%;block-size:100dvh;max-inline-size:none;max-block-size:none;margin:0 auto;border:0;background:#f7f7fc;color:#2f335b;padding:max(14px,env(safe-area-inset-top,0px)) max(12px,env(safe-area-inset-right,0px)) max(14px,env(safe-area-inset-bottom,0px)) max(12px,env(safe-area-inset-left,0px));overflow:auto;overscroll-behavior:contain}
.material-fullscreen::backdrop{background:#f7f7fc}
.material-fullscreen .material-head{align-items:center;background:#f7f7fc;position:sticky;top:0;z-index:1}
.material-fullscreen .material-head h2{margin:4px 0;font-size:20px}
.material-fullscreen .material-head button{min-height:44px}
.material-fullscreen .asset-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.material-head h2{margin-bottom:4px}.material-head .crumb:empty{display:none}
.asset-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:10px 0}
.material-item{display:grid;justify-items:center;align-content:start;gap:5px;min-width:0;padding:8px 4px;border:1px solid #e3e4ef;border-radius:6px;font-size:12px;text-align:center;overflow-wrap:anywhere}
.material-item img{width:36px;height:36px;max-width:100%;object-fit:contain}
.material-item[draggable=true]{cursor:grab}
[data-avatar-material-drop]{position:fixed;z-index:10022;pointer-events:none;border:1px dashed #7767bb;background:#cfc6f53d}
button.material-item:hover{background:#f1effa;border-color:#aaa7d3}
.material-tabs+.material-tabs,.material-tabs+.material-tools:not([hidden]){margin-top:8px}
label.material-item{cursor:pointer}
label.material-item[data-material-checked]{background:#edeafb;border-color:#6367a4}
.material-item input[type=checkbox]{justify-self:start;margin:0;accent-color:#6367a4}
.material-item button{padding:2px 4px;font-size:11px}
[data-font-records]{display:grid;gap:8px;margin:8px 0}
[data-font-record]{border:1px solid #e3e4ef;border-radius:6px;padding:8px;overflow-wrap:anywhere}
[data-font-record] .bar-actions{margin-top:6px}
.font-catalog-sample{font-size:20px;margin:8px 0}
[data-font-face]{margin:8px 0}
[data-font-range] input{max-width:6em}
[data-material-remove]{border:1px solid #e3e4ef;border-radius:6px;padding:6px}
.layer-panel-heading,.workbench-layer-row>div{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
.layer-panel-heading{justify-content:space-between;margin-bottom:12px}
.layer-panel-heading h2{margin:0}
[data-layer-rows] h3{font-size:14px;background:#f1effa;padding:6px 8px;border-radius:5px}
.workbench-layer-row{display:grid;grid-template-columns:minmax(0,1fr);gap:4px;padding:6px 0;border-bottom:1px solid #e3e4ef}
.workbench-layer-row>button{text-align:left;min-width:0;overflow-wrap:anywhere}
.workbench-layer-row>small{color:#6f728b}
[data-layer-move-form]{background:#f1effa;border-radius:6px;padding:8px;margin:8px 0}
[data-layer-move-form] .subtle{margin:6px 0}
[data-send-icon-fields] p{padding:5px 10px 8px;overflow-wrap:anywhere}
[data-send-icon-fields] .field{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
[data-send-icon-fields] select{min-width:0}
.discard-dialog{width:min(435px,calc(100vw - 32px));padding:18px;border:1px solid #e3e4ef;border-radius:9px;color:#2f335b;background:white}
.discard-dialog::backdrop{background:#25264355}.discard-dialog p{margin:8px 0 14px}
.art-crop{width:min(530px,calc(100vw - 32px));max-height:90vh;overflow:auto}
.art-crop canvas{display:block;max-width:100%;max-height:38vh;object-fit:contain;margin-inline:auto;background:repeating-conic-gradient(#eae8ef 0% 25%,#fff 0% 50%) 0 0/16px 16px}
.art-crop .field{grid-template-columns:1fr 1fr}
.art-layer-list{display:grid;gap:4px;padding:0 10px;max-height:190px;overflow:auto}
.art-layer-list button{margin:0;text-align:left;overflow-wrap:anywhere}
.art-layer-list button[aria-pressed=true]{background:#edeafb;font-weight:650}
.art-layer-actions{display:flex;gap:4px;flex-wrap:wrap;padding:0 10px}
.art-layer-actions button{margin:0;padding:5px}
.art-dimensions{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:end;gap:4px;margin:8px 10px}
.art-dimensions label{display:grid;gap:3px}.art-dimensions label>span{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px;align-items:center}
.art-dimensions input,.art-dimensions select,.art-fixed-unit{min-width:0;padding:4px;border:1px solid #e3e4ef;border-radius:5px;background:#fff}
.art-dimensions input{width:100%}.art-dimensions select{max-width:46px;padding-inline:1px}
.art-axis{display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:8px 10px}
.send-art-fields .art-axis .field{padding:0;display:grid;grid-template-columns:1fr;gap:3px}
.art-avatar-marker{padding:5px 8px;border-block:1px solid #e3e4ef;color:#6367a4;font-weight:650;text-align:center}
.composer-fields .card-width-choices{padding:4px 10px 0;display:flex;gap:7px;flex-wrap:wrap}
.composer-fields .card-width-choices legend{float:none;background:none;padding:0;margin:0}
.card-width-choices label{display:flex;align-items:center;gap:4px}
.card-border-edges{display:flex;gap:5px 11px;flex-wrap:wrap;padding:5px 10px}
.card-border-edges label{display:flex;align-items:center;gap:3px}
.composer-fields [data-body-color-slot] [data-color-field]{grid-template-columns:minmax(0,1fr) 36px minmax(88px,.8fr)}
[data-footer-text-manage] textarea{min-width:0;width:100%;resize:vertical}
`;

export function createSampleDraft(initial = {}, fontOption) {
  const values = {...initial};
  let previous, transient, revision = 0;
  return {
    get canUndo() { return previous !== undefined; },
    get revision() { return revision; },
    get(id) { return values[id] ?? null; },
    current(id) { return transient?.id === id ? transient.value : values[id] ?? null; },
    snapshot({includePreview=true}={}) {
      const snapshot = {...values};
      if (includePreview && transient) {
        if (transient.value === null) delete snapshot[transient.id];
        else snapshot[transient.id] = transient.value;
      }
      return snapshot;
    },
    preview(id,value) { transient = {id,value}; },
    cancelPreview(id) { if (transient?.id === id) transient = null; },
    commit(id,value) { this.commitChanges({[id]:value}); },
    commitChanges(changes) {
      if (fontOption) {
        const used = collectFontRefs({...values,...changes});
        const old = changes.fontRefs ?? values.fontRefs ?? {};
        const next = Object.fromEntries([...used].map(id=>{
          const record = old[id] ?? fontOption(id);
          if (!record) throw Error('找不到选用的外链字体。');
          return [id,record];
        }));
        changes = {...changes,fontRefs:Object.keys(next).length ? next : null};
      }
      transient = null;
      const before = {};
      for (const [id,value] of Object.entries(changes)) {
        const old = values[id] ?? null;
        if (value === old || value && old && typeof value === 'object' && typeof old === 'object' &&
            JSON.stringify(value) === JSON.stringify(old)) continue;
        before[id] = old;
        if (value === null) delete values[id];
        else values[id] = value;
      }
      if (Object.keys(before).length) {
        previous = before;
        revision++;
      }
    },
    undo() {
      if (previous === undefined) return;
      for (const [id,value] of Object.entries(previous)) {
        if (value === null) delete values[id];
        else values[id] = value;
      }
      previous = undefined;
      transient = null;
      revision++;
    },
  };
}

function sameWorkValue(left,right) {
  if (left === right) return true;
  if (!left || !right || typeof left !== 'object' || typeof right !== 'object' || Array.isArray(left) !== Array.isArray(right)) return false;
  const keys = Object.keys(left);
  return keys.length === Object.keys(right).length && keys.every(key=>Object.hasOwn(right,key) && sameWorkValue(left[key],right[key]));
}

export function desktopPreviewWidth(nativeWidth) {
  return nativeWidth > 0 ? Math.min(nativeWidth,MAX_DESKTOP_PREVIEW) : MAX_DESKTOP_PREVIEW;
}

function plainHex(color) {
  if (editColor(color)) return editColor(color);
  const rgb = color.match(/^rgba?\(\s*(\d+)\s*[, ]\s*(\d+)\s*[, ]\s*(\d+)/);
  return rgb ? '#' + rgb.slice(1).map(channel => Number(channel).toString(16).padStart(2,'0')).join('') : '';
}

const objects = {
  ...pageObjects,
  ...Object.fromEntries(Object.entries(HOME_OBJECTS).map(([id,{name}])=>[id,{
    name,section:'首页 / 酒馆标志、版本与按钮',field:id === 'gear' ? '图标颜色' : '',
    homeNative:true,storesColor:id === 'gear',absent:'该对象当前未显示，可继续编辑。可在酒馆首页查看效果。',
  }])),
  ...Object.fromEntries(Object.entries(TOPBAR_ICONS).map(([page,name])=>[topIconObjectId(page),
    {name,field:'',section:'酒馆顶栏 / 图标',topIconPage:page,absent:'酒馆顶栏当前没有显示这个图标。'}])),
  [topbarAppearanceObject]:{name:'顶栏样式',field:'',section:'酒馆顶栏',absent:'酒馆顶栏当前未显示。'},
  homeRecentMaterial:{name:'玻璃效果',field:'',section:'首页 / 最近聊天',absent:'当前没有可见的最近聊天卡片，可继续编辑。'},
  sharedFields: {name:'输入框与下拉框', section:'共用外观 / 页面默认样式', field:''},
  sharedButtons: {name:'按钮样式', section:'共用外观 / 页面默认样式', field:''},
  sharedDeleteButtons: {name:'删除按钮样式', section:'共用外观 / 页面默认样式', field:''},
  sharedTitles: {name:'各页面标题', section:'共用外观 / 页面默认样式', field:'', absent:'打开酒馆页面可预览原生标题。'},
  extensionManager:{name:'管理扩展弹窗',section:'页面 · 扩展',field:''},
  regexEditor:{name:'正则编辑弹窗',section:'页面 · 扩展',field:''},
  operationNotices:{name:'操作通知',section:'共用外观',field:''},
  sharedPanel: {name:'共用背景板', section:'共用外观 / 页面默认样式', field:''},
  sharedText: {name:'字体与文字颜色', section:'共用外观 / 页面默认样式', field:''},
  sharedGlass: {name:'玻璃效果', section:'共用外观 / 页面默认样式', field:'共用玻璃'},
  chatWidth: {name:'聊天与输入区宽度', section:'聊天', field:''},
  chatWallpaper: {name:'聊天背景', section:'聊天', field:'', absent:'当前没有可显示的聊天区，可继续编辑。'},
  avatarArea: {name:'头像区高度与整体缩放', section:'聊天 / 头像区', field:'', absent:'打开一段聊天，可预览头像区。'},
  avatarPhoto: {name:'头像尺寸与位置', section:'聊天 / 头像区 / 头像', field:'', absent:'打开一段聊天，可预览头像。'},
  avatarFraming: {name:'取景与效果', section:'聊天 / 头像区 / 头像', field:'', absent:'打开一段聊天，可预览头像。'},
  avatarText: {name:'装饰文字', section:'聊天 / 头像区', field:'', absent:'当前没有可预览的头像区装饰文字。'},
  avatarArt: {name:'图片与形状', section:'聊天 / 头像区', field:'', absent:'当前没有可预览的头像区装饰。'},
  avatarAttached: {name:'随头像移动的装饰', section:'聊天 / 头像区 / 头像', field:'', absent:'当前没有可预览的随头像装饰。'},
  metadataScope: {name:'适用对象', section:'聊天 / 头像区 / 名字与时间', field:''},
  metadataName: {name:'名字', section:'聊天 / 头像区 / 名字与时间', field:'', absent:'当前没有可预览的名字。'},
  metadataTime: {name:'时间', section:'聊天 / 头像区 / 名字与时间', field:'', absent:'当前没有可预览的时间。'},
  metadataLayout: {name:'文字排列', section:'聊天 / 头像区 / 名字与时间', field:'', absent:'打开一段聊天，可预览名字与时间。'},
  cardArt: {name:'自定义装饰', section:'聊天 / 整条消息', field:'', absent:'当前没有符合应用范围的消息可预览。'},
  cardLayout: {name:'卡片样式', section:'聊天 / 整条消息', field:'', absent:'打开一段聊天，可预览卡片宽度与间距。'},
  body: {name:'文字与排版', section:'聊天 / 正文', field:'文字颜色', storesColor:true, absent:'打开一段聊天，可预览正文。'},
  footerArt: {name:'图片与形状', section:'聊天 / 消息底部装饰', field:'', absent:'当前楼层没有可预览的装饰。'},
  footerText: {name:'装饰文字', section:'聊天 / 消息底部装饰', field:'', absent:'当前没有可预览的装饰文字。'},
  reasoning: {name:'标题栏', section:'聊天 / 思维链', field:'', absent:'当前聊天没有可见的思维链标题，可继续编辑。'},
  reasoningBody: {name:'思维链内容', section:'聊天 / 思维链', field:'', absent:'当前聊天没有展开的思维链，可继续编辑。'},
  reasoningActions: {name:'操作按钮', section:'聊天 / 思维链', field:'', absent:'展开一条思维后可预览实际按钮，编辑时的按钮也可预设。'},
  reasoningArt: {name:'自定义装饰', section:'聊天 / 思维链', field:'', absent:'当前没有符合应用范围的展开内容框，可继续编辑。'},
  swipeGroup: {name:'共用设置', section:'聊天 / 回复翻页', field:'', absent:'当前聊天没有可见的翻页控制，可继续编辑。'},
  swipeLeft: {name:SWIPE_BUTTONS.left,section:'聊天 / 回复翻页',field:'',swipeSide:'left',absent:'当前没有可见的左翻页按钮，可继续编辑。'},
  swipeRight: {name:SWIPE_BUTTONS.right,section:'聊天 / 回复翻页',field:'',swipeSide:'right',absent:'当前没有可见的右翻页按钮，可继续编辑。'},
  swipeCounter: {name:'翻页计数（如 1/3）',section:'聊天 / 回复翻页',field:'',absent:'当前没有可见的翻页计数，可继续编辑。'},
  messageButtons: {name:'编辑与更多',section:'聊天 / 消息按钮',field:'',absent:'可打开一段聊天预览消息按钮。'},
  statsScope: {name:'适用对象',section:'聊天 / 统计信息',field:''},
  ...Object.fromEntries(Object.entries(STAT_ITEMS).map(([id,{name}])=>[statObjectId(id),{
    name,section:'聊天 / 统计信息',field:'',stat:id,absent:'当前消息没有显示这项统计，可继续编辑。',
  }])),
  input: {name:'自定义文案', section:'聊天 / 消息输入区 / 输入框', field:'文案设置', absent:'当前页面没有可编辑的输入框。'},
  composer: {name:'样式与高度', section:'聊天 / 消息输入区 / 输入框', field:'', absent:'当前页面没有可编辑的输入框。'},
  sendTools: {name:'共用大小与间距', section:'聊天 / 消息输入区 / 发送按钮与工具', field:'大小与间距', absent:'当前页面没有显示这些按钮。'},
  sendFrame: {name:'外框', section:'聊天 / 消息输入区', field:'', absent:'当前页面没有显示消息输入区。'},
  sendArt: {name:'自定义装饰', section:'聊天 / 消息输入区', field:'', absent:'当前页面没有显示消息输入区。'},
  ...Object.fromEntries(Object.entries(SEND_BUTTONS).map(([id,name])=>[id,{
    name,section:'聊天 / 消息输入区 / 发送按钮与工具',field:'按钮图标',absent:'当前没有显示这个按钮，仍可选材。'
  }])),
};
const artAreas = {sendArt:undefined,footerArt:'footer',cardArt:'card',avatarArt:'avatar',avatarAttached:'avatar',reasoningArt:'reasoning'};
const inAvatar = section=>section === 'avatarArt' || section === 'avatarAttached';
const artSections = Object.keys(artAreas);
const imageSections = ['bodyPanel','sendIcons','sendArt','footerArt','cardArt','pageSurfaces','pageHeadContent','worldEntries','topIcons','chatWallpaper','avatarMaskAssets','avatarDecorAssets','reasoningStyle','reasoningActions','reasoningArt','swipeButtons','messageButtons'];
const isIconObject = id=>!!objects[id]?.topIconPage || Object.hasOwn(SEND_BUTTONS,id);
const inputProperties = ['composer','input'];
const toolFields = {size:'按钮大小',gap:'按钮间距',iconSize:'图标大小'};

export function installPcWorkbench(document) {
  if (document.getElementById('huijing-v2-workbench')) return;
  const view = document.defaultView;
  const host = document.createElement('div');
  host.id = 'huijing-v2-workbench';
  const shadow = host.attachShadow({mode:'open'});
  shadow.innerHTML = `<style>${styles}${birdWorkbenchStyles}${mobileWorkbenchStyles}${canvasPositionStyles}${workLibraryStyles}
${operationAppearanceStyles}${themeExportStyles}${sharedFieldsHelpStyles}</style>
    <div class="launcher"><button type="button" data-open aria-label="打开绘境 2.0"><span data-float-desktop-label>打开绘境 2.0</span><span data-float-butterfly aria-hidden="true" style="--hj-float-icon:url('${new URL('./materials/workbench/workshop-butterfly.svg',import.meta.url).href}')"></span></button><div id="huijing-float-quick" data-float-menu role="group" aria-label="绘境快捷操作" hidden><button type="button" data-float-open>打开工作台</button><button type="button" data-float-toggle></button><button type="button" data-float-quick hidden>主题快调</button></div><button type="button" data-open-work-library>作品库</button><button type="button" data-stop hidden>停用绘境美化</button><span data-closed-status role="status"></span></div>
    <section class="workbench" data-workbench-skin="bird" aria-label="绘境 2.0 工作台" hidden>
      <header class="bar">
        <div class="brand"><strong>绘境 · 美化工坊</strong><img src="${birdMark}" alt=""></div>
        <div class="workbench-document">
          <label class="work-name"><span>作品名称</span><input type="text" maxlength="80" data-work-name></label>
          <p class="work-notice" data-work-status role="status"><span data-work-save-state></span><span data-work-notice></span></p>
        </div>
        <div class="bar-actions">
        <div class="workbench-tools" role="group" aria-label="工作台工具">
          <div class="workbench-library-tools" role="group" aria-label="作品与素材">
            <button type="button" data-work-library-button aria-pressed="false">作品库</button>
            <button type="button" data-library aria-pressed="false">素材库</button>
          </div>
          <button type="button" data-workbench-layers aria-pressed="false">图层</button>
        </div>
        <div class="workbench-bar-secondary" role="group" aria-label="更多工作台操作">
          <div class="workbench-file-control" data-pc-file-control>
            <button type="button" data-pc-file-button aria-expanded="false" aria-controls="pc-workbench-files">导入与导出</button>
            <div class="workbench-file-panel" id="pc-workbench-files" data-pc-file-panel role="group" aria-label="导入与导出" popover="manual" hidden>
              <button type="button" data-import><span class="workbench-file-icon" aria-hidden="true">⇥</span>导入工程</button>
              <button type="button" data-export title="可导回绘境继续编辑" aria-description="可导回绘境继续编辑"><span class="workbench-file-icon" aria-hidden="true">⇤</span>导出可编辑工程</button>
              <button type="button" data-export-theme title="可从酒馆的主题设置导入" aria-description="可从酒馆的主题设置导入"><span class="workbench-file-icon" aria-hidden="true">↗</span>导出酒馆主题</button>
            </div>
          </div>
          <input type="file" accept=".json,application/json" data-file hidden>
          ${pcTutorialCoursesMarkup}
          <button type="button" data-workbench-settings-button aria-pressed="false">工作台设置</button>
          <button type="button" data-close>退出工作台</button>
        </div>
        <div class="workbench-bar-write" role="group" aria-label="保存与应用">
          <button type="button" data-save>保存</button>
          <button type="button" data-apply>应用到酒馆</button>
        </div>
      </div></header>
      ${mobileHeaderMarkup(birdMark)}
      <div data-pc-tour-slot hidden></div>
      <div class="columns">
        <nav class="directory" aria-label="编辑目录">
          <header class="directory-heading"><h2>编辑目录</h2><input type="search" data-directory-search aria-label="查找设置" placeholder="查找设置"><p role="status" data-directory-search-status></p></header>
          <div class="tree"><details open><summary>共用外观</summary><div class="subtree">
            <details open><summary>页面默认样式</summary><div class="subtree">
              <button type="button" data-object="sharedText">字体与文字颜色</button>
              <button type="button" data-object="sharedPanel">共用背景板</button>
              <button type="button" data-object="sharedTitles">各页面标题</button>
              <button type="button" data-object="sharedButtons">按钮样式</button>
              <button type="button" data-object="sharedDeleteButtons">删除按钮样式</button>
              <div class="directory-fields-row"><button type="button" data-object="sharedFields">输入框与下拉框</button>${sharedFieldsHelpButton('directory')}</div>
              <button type="button" data-object="sharedGlass">玻璃效果</button>
            </div></details>
            <button type="button" data-object="operationNotices">操作通知</button>
          </div></details>
          <details open><summary>酒馆顶栏</summary><div class="subtree">
            <button type="button" data-object="${topbarAppearanceObject}">顶栏样式</button>
            <details open><summary>图标</summary><div class="subtree">
              ${Object.entries(TOPBAR_ICONS).map(([page,name])=>`<button type="button" data-object="${topIconObjectId(page)}">${name}</button>`).join('')}
            </div></details>
          </div></details>
          <details open><summary>首页</summary><div class="subtree">
            <details open><summary>酒馆标志、版本与按钮</summary><div class="subtree">
              ${homeHeadDirectory(true)}
              ${Object.entries(HOME_OBJECTS).map(([id,{name}])=>`<button type="button" data-object="${id}"${id === 'gear' ? ' data-gear-choice' : ''}>${name}</button>`).join('')}
            </div></details>
            <details open><summary>新增一块顶部装饰区域</summary><div class="subtree">${homeHeadDirectory()}<button type="button" data-object="${homeLayerChoice}">图层</button></div></details>
            <details open><summary>最近聊天</summary><div class="subtree">
              <button type="button" data-object="homeRecentMaterial">玻璃效果</button>
            </div></details>
          </div></details>
          <details open><summary>聊天</summary><div class="subtree">
            <button type="button" data-object="chatWallpaper">聊天背景</button>
            <button type="button" data-object="chatWidth">聊天与输入区宽度</button>
            <details open><summary>整条消息</summary><div class="subtree">
              <button type="button" data-object="cardLayout">卡片样式</button>
              <button type="button" data-object="cardArt">自定义装饰</button>
            </div></details>
            <details open><summary>头像区</summary><div class="subtree">
              <button type="button" data-object="avatarArea">头像区高度与整体缩放</button>
              <details open><summary>头像</summary><div class="subtree">
                <button type="button" data-object="avatarPhoto">头像尺寸与位置</button>
                <button type="button" data-object="avatarFraming">取景与效果</button>
                <button type="button" data-object="avatarAttached">随头像移动的装饰</button>
              </div></details>
              <details open><summary>名字与时间</summary><div class="subtree">
                <button type="button" data-object="metadataScope">适用对象</button>
                <button type="button" data-object="metadataName">名字</button>
                <button type="button" data-object="metadataTime">时间</button>
                <button type="button" data-object="metadataLayout">文字排列</button>
              </div></details>
              <button type="button" data-object="avatarText">装饰文字</button>
              <button type="button" data-object="avatarArt">图片与形状</button>
            </div></details>
            <details open><summary>正文</summary><div class="subtree">
              <button type="button" data-object="body" data-directory-keywords="对白颜色 引号">文字与排版</button>
            </div></details>
            <details open><summary>思维链</summary><div class="subtree">
              <button type="button" data-object="reasoning">标题栏</button>
              <button type="button" data-object="reasoningBody">思维链内容</button>
              <button type="button" data-object="reasoningActions">操作按钮</button>
              <button type="button" data-object="reasoningArt">自定义装饰</button>
            </div></details>
            <details open><summary>消息底部装饰</summary><div class="subtree">
              <button type="button" data-object="footerText">装饰文字</button>
              <button type="button" data-object="footerArt">图片与形状</button>
            </div></details>
            <details open><summary>回复翻页</summary><div class="subtree">
              <button type="button" data-object="swipeGroup">共用设置</button>
              <button type="button" data-object="swipeLeft">${SWIPE_BUTTONS.left}</button>
              <button type="button" data-object="swipeRight">${SWIPE_BUTTONS.right}</button>
              <button type="button" data-object="swipeCounter">翻页计数（如 1/3）</button>
            </div></details>
            <details open><summary>消息按钮</summary><div class="subtree">
              <button type="button" data-object="messageButtons">编辑与更多</button>
            </div></details>
            <details open><summary>统计信息</summary><div class="subtree">
              <button type="button" data-object="statsScope">适用对象</button>
              ${Object.entries(STAT_ITEMS).map(([id,{name}])=>`<button type="button" data-object="${statObjectId(id)}">${name}</button>`).join('')}
            </div></details>
            <details open><summary>消息输入区</summary><div class="subtree">
              <button type="button" data-object="sendFrame">外框</button>
              <details open><summary>输入框</summary><div class="subtree">
                <button type="button" data-object="composer">样式与高度</button>
                <button type="button" data-object="input">自定义文案</button>
              </div></details>
              <details open><summary>发送按钮与工具</summary><div class="subtree">
                <button type="button" data-object="sendTools">共用大小与间距</button>
                ${Object.entries(SEND_BUTTONS).map(([id,name])=>`<button type="button" data-object="${id}">${name}</button>`).join('')}
              </div></details>
              <button type="button" data-object="sendArt">自定义装饰</button>
            </div></details>
          </div></details>
          ${pageAppearanceDirectory}</div>
        </nav>
        <section class="preview" aria-label="酒馆预览">
          <header class="preview-bar"><h2>酒馆预览</h2><div class="switches">
            <button type="button" data-undo disabled>撤销</button>
            <div class="segment" role="group" aria-label="预览宽度">
              <button type="button" data-width="desktop" aria-pressed="true">桌面</button><button type="button" data-width="phone" aria-pressed="false">模拟手机宽度</button>
            </div>
            <div class="segment" role="group" aria-label="交互模式">
              <button type="button" data-mode="edit" aria-pressed="true">编辑</button><button type="button" data-mode="experience" aria-pressed="false">体验</button>
            </div>
          </div></header>
          <div class="preview-stage"><div class="preview-slot" data-width="desktop"></div></div>
          <footer class="preview-status"><span data-preview-mode-help></span><output data-preview-width aria-label="实际预览宽度"></output></footer>
        </section>
        ${mobileWorkbenchMarkup}
        <aside class="inspector" aria-label="属性">
          ${assetPanelMarkup}
          ${layerPanelMarkup}
          ${workLibraryMarkup}
          ${workbenchSettingsMarkup}
          <div data-no-selection><h2>属性</h2><p class="subtle">在预览或目录里选择要编辑的对象。</p><button type="button" data-home-work-library>打开作品库</button></div>
          <div data-properties hidden>
            <p class="crumb" data-property-crumb></p><div class="property-title"><h2 data-property-heading tabindex="-1"></h2>${sharedFieldsHelpButton('property')}</div>
            <p class="subtle" data-scope-message hidden></p>
            <div class="segment input-properties" role="group" aria-label="输入框属性" data-input-properties hidden>
              <button type="button" data-input-property="composer" aria-pressed="false">样式与高度</button>
              <button type="button" data-input-property="input" aria-pressed="false">自定义文案</button>
            </div>
            ${canvasPositionMarkup}
            <section class="section"><h3 data-field-heading></h3>
              <div data-standard-color-slot><div class="field" data-color-field><span>颜色</span>
                <input type="color" aria-label="选择图标颜色">
                <input type="text" maxlength="7" placeholder="#RRGGBB" aria-label="图标颜色 HEX" spellcheck="false" autocomplete="off">
              </div></div>
              <div data-copy-field hidden>
                <label class="field" data-copy-enabled-row>启用自定义文案<select data-copy-enabled><option value="off">关闭</option><option value="on">启用</option></select></label>
                <div class="copy-fields" data-copy-extra hidden>
                  <label class="field">平时的文案<textarea maxlength="300" rows="2" data-placeholder-copy></textarea></label>
                  <label class="field">生成回复时的文案<textarea maxlength="300" rows="2" data-copy-generating></textarea></label>
                  <p class="subtle">生成回复时的文案留空时，沿用平时的文案。</p>
                  <div class="field"><span>文字颜色</span><div class="copy-color">
                    <input type="color" aria-label="选择文案文字颜色" data-copy-picker>
                    <input type="text" maxlength="7" placeholder="沿用酒馆提示文字颜色" aria-label="文案文字颜色 HEX" data-copy-color spellcheck="false">
                  </div></div>
                  <label class="field">字号<span class="copy-size"><input type="number" min="8" max="60" step="1" placeholder="沿用酒馆提示字号" data-copy-size> px</span></label>
                </div>
              </div>
              ${composerEditorMarkup}
              ${sendFrameMarkup}
              ${sharedPanelMarkup}
              ${operationAppearanceMarkup}
              ${sharedTitlesMarkup}
              ${sharedButtonsMarkup}
              <div data-shared-delete-buttons hidden>
                <p class="subtle">设置页、预设、世界书等的删除按钮可以共用这一套样式。未设置的项目沿用酒馆。</p>
                ${sharedButtonsMarkup}
              </div>
              <div class="shared-fields-effect" data-shared-fields-effect hidden>
                <button type="button" data-shared-fields-view>查看效果</button>
                <p class="subtle" role="status" data-shared-fields-effect-status></p>
              </div>
              ${sharedFieldsMarkup}
              ${sharedGlassMarkup}
              ${sharedTextMarkup}
              ${pageAppearanceMarkup}
              ${pageHeadNativeMarkup}
              ${pageHeadContentMarkup}
              ${pageHeadWordsMarkup}
              ${pageHeadArtMarkup}
              ${worldEntriesMarkup}
              ${worldEntryDetailsMarkup}
              ${presetContentMarkup}
              ${settingsPanelsMarkup}
              ${topbarAppearanceMarkup}
              ${homeNativeMarkup}
              ${avatarEditorMarkup}
              ${reasoningEditorMarkup()}
              ${reasoningActionsMarkup}
              ${swipeGroupMarkup}
              ${swipeButtonsMarkup}
              ${swipeCounterMarkup}
              ${messageButtonsMarkup}
              ${nativeStatsMarkup}
              <div class="composer-fields" data-chat-wallpaper hidden>
                <label class="field">聊天背景<select data-wallpaper-mode>
                  <option value="native">跟随酒馆背景</option><option value="solid">纯色</option><option value="image">方案壁纸</option>
                </select></label>
                <label class="field" data-wallpaper-color-row hidden>背景颜色<input type="color" data-wallpaper-color></label>
                <div class="field" data-wallpaper-choice hidden><span data-wallpaper-name>方案壁纸</span>
                  <button type="button" data-wallpaper-choose>选择图片</button>
                </div>
                <p role="status" data-wallpaper-status hidden></p>
                <label class="field">壁纸特效<select data-wallpaper-weather>
                  ${Object.entries(WEATHER_KINDS).map(([id,label])=>'<option value="'+id+'">'+label+'</option>').join('')}
                </select></label>
                <label class="field" data-wallpaper-density-row hidden><span>密度</span><input type="range" aria-label="密度" min="20" max="100" step="10" data-wallpaper-density><output></output></label>
                <label class="field" data-wallpaper-speed-row hidden>速度<input type="range" aria-label="壁纸特效速度" min="40" max="160" step="10" data-wallpaper-speed><output></output></label>
              </div>
              <div class="composer-fields" data-home-recent-glass hidden>${localMaterialMarkup('recent','材质','',{
                sourceLabel:'玻璃样式来源',nativePlaceholder:true,showLegend:false,
              })}</div>
              <div class="composer-fields" data-page-toolbar hidden>
                <label class="field"><span data-page-toolbar-label></span><select data-page-toolbar-mode>
                  <option value="">酒馆默认排版</option><option value="compact">工坊排版</option>
                </select></label>
                <p class="subtle" data-page-toolbar-description></p>
              </div>
              ${sendArtMarkup}
              ${chatLayoutMarkup}
              ${cardLayoutMarkup}
              ${bodyTextMarkup}
              ${footerTextMarkup}
              ${avatarTextMarkup}
              ${metadataEditorMarkup}
              <div class="send-tool-fields" data-send-tool-fields hidden>
                ${Object.entries(toolFields).map(([key,label])=>`<label class="field">${label}<span class="composer-value">
                  <input type="number" data-send-tool-value="${key}" min="${SEND_TOOL_SIZES[key][0]}" max="${SEND_TOOL_SIZES[key][1]}" step="1" placeholder="沿用酒馆${label}"> px
                </span></label>`).join('')}
                <p class="subtle">间距只改变同侧并排显示的这组按钮。</p>
              </div>
              <div data-send-icon-fields hidden>
                <label class="field"><span data-icon-mode-label>显示方式</span><select data-send-icon-mode>
                  <option value="default">酒馆默认</option><option value="replace">更换图标或图片</option>
                </select></label>
                <div data-send-icon-replacement hidden>
                  <p data-send-icon-current></p>
                  <div class="segment">
                    <button type="button" data-send-icon-choose>选择素材</button>
                    <button type="button" data-top-icon-upload hidden>上传图片</button>
                  </div>
                </div>
              </div>
              <div data-standard-color-reset><button type="button" data-inherit>沿用酒馆颜色</button></div><p role="status" data-property-status></p>
            </section>
          </div>
        </aside>
      </div>
    </section>
    <dialog class="discard-dialog" aria-labelledby="discard-title"><form method="dialog">
      <h2 id="discard-title">尚有修改未保存</h2><p data-discard-description></p>
      <div class="bar-actions"><button value="stay" autofocus>继续编辑</button><button value="discard" data-discard-label>放弃修改并退出</button></div>
    </form></dialog>
    <dialog class="discard-dialog" data-save-work-dialog aria-labelledby="save-work-title"><form method="dialog">
      <h2 id="save-work-title">保存到作品库</h2>
      <label class="field">作品名称<input type="text" data-save-work-name maxlength="80" required autofocus></label>
      <div class="bar-actions"><button type="button" data-save-work-cancel>取消</button><button type="submit" value="save">保存</button></div>
    </form></dialog>
    <dialog class="discard-dialog" data-avatar-scale-confirm aria-labelledby="avatar-scale-confirm-title" aria-describedby="avatar-scale-confirm-detail"><form method="dialog">
      <h2 id="avatar-scale-confirm-title">关闭头像区缩放？</h2>
      <p id="avatar-scale-confirm-detail">关闭后会恢复开启前的头像区设置，撤回缩放期间对头像区的修改。</p>
      <div class="bar-actions"><button value="stay" autofocus>继续编辑</button><button value="restore">关闭并恢复</button></div>
    </form></dialog><div data-avatar-material-drop aria-hidden="true" hidden></div>${artCropMarkup}${canvasPositionOverlay}${workLibraryConfirm}${themeExportMarkup}${sharedFieldsHelpMarkup}`;
  shadow.querySelector('style').textContent += pcTutorialStyle;
  const tutorialMarkup = document.createElement('template');
  tutorialMarkup.innerHTML = pcTutorialMarkup;
  shadow.append(tutorialMarkup.content);
  document.body.append(host);
  const find = selector => shadow.querySelector(selector);
  const launcher = find('[data-open]');
  const stop = find('[data-stop]');
  const workbench = find('.workbench');
  const pcFileControl = find('[data-pc-file-control]');
  const pcFileButton = find('[data-pc-file-button]');
  const pcFilePanel = find('[data-pc-file-panel]');
  const workName = find('[data-work-name]');
  const tutorialEntry = find('[data-start-pc-tutorial]');
  const tutorialCourseControl = find('[data-pc-tutorial-entry]');
  const mobileCourseToggle = find('[data-mobile-tutorial-toggle]');
  const mobileTutorialEntry = find('[data-start-mobile-tutorial]');
  const mobileReadingEntry = find('[data-start-mobile-reading]');
  const tutorialCourses = find('#pc-tutorial-courses');
  const tutorialDirectory = find('.directory');
  const tutorialSearch = find('[data-directory-search]');
  const fileField = find('[data-file]');
  const notice = find('[data-work-notice]');
  const saveState = find('[data-work-save-state]');
  const themeExport = createThemeExportDialog(document,shadow,{download:downloadJson});
  const closedNotice = find('[data-closed-status]');
  let closedNoticeTimeout;
  function reportClosed(text,dismiss=false) {
    view.clearTimeout(closedNoticeTimeout);
    closedNotice.textContent = text;
    if (dismiss) closedNoticeTimeout = view.setTimeout(()=>{
      if (closedNotice.textContent === text) closedNotice.textContent = '';
    },3000);
  }
  const dialog = find('.discard-dialog');
  const saveDialog = find('[data-save-work-dialog]');
  const saveName = find('[data-save-work-name]');
  find('[data-save-work-cancel]').addEventListener('click',()=>saveDialog.close('cancel'));
  const avatarScaleConfirm = find('[data-avatar-scale-confirm]');
  const avatarScaleToggle = find('[data-avatar-scale-toggle]');
  avatarScaleConfirm.addEventListener('keydown',event=>{if (event.key === 'Escape' && !event.isComposing) event.stopPropagation();});
  const slot = find('.preview-slot');
  const previewStage = find('.preview-stage');
  const choices = [...shadow.querySelectorAll('[data-object]')];
  const undo = find('[data-undo]');
  const saveButton = find('[data-save]');
  const inherit = find('[data-inherit]');
  const colorField = find('[data-color-field]');
  const hex = find('[data-color-field] input[type=text]');
  const copy = find('[data-placeholder-copy]');
  const copyEnabled = find('[data-copy-enabled]');
  const copyGenerating = find('[data-copy-generating]');
  const copyPicker = find('[data-copy-picker]');
  const copyColor = find('[data-copy-color]');
  const copySize = find('[data-copy-size]');
  const picker = find('[data-color-field] input[type=color]');
  const status = find('[data-property-status]');
  const libraryButton = find('[data-library]');
  const layersButton = find('[data-workbench-layers]');
  const chooseIcon = find('[data-send-icon-choose]');
  const uploadIcon = find('[data-top-icon-upload]');
  const iconMode = find('[data-send-icon-mode]');
  const sendTools = [...shadow.querySelectorAll('[data-send-tool-value]')];
  const responsive = view.matchMedia(`(min-width: ${MIN_DESKTOP}px)`);
  const workStorage = createWorkStorage(view.indexedDB);
  const fontInputs = [...shadow.querySelectorAll([
    '[data-composer-value="font"]','[data-shared-text-value="font"]','[data-body-text-value="font"]',
    '[data-footer-text-value="font"]','[data-metadata-value="font"]','[data-home-value="font"]',
    '[data-head-subtitle-value="font"]','[data-head-content-title="font"]','[data-head-word-value="font"]',
    '[data-reasoning-value="font"]','[data-swipe-button-value="font"]','[data-swipe-counter-value$=".font"]','[data-stat-value$=".font"]',
  ].join(','))];
  let fontChoices = {}, fontChoiceKey = '', fontsRequest = 0;
  let fontFeedbackQueued = false;
  function refreshFontChoices() {
    const revision = ++fontsRequest;
    void assetPanel.fontRecords().then(records=>{
      if (revision !== fontsRequest) return;
      fontChoices = Object.fromEntries(records.map(({revision,name,faces})=>[workFontId(revision),{name,faces}]));
      syncProperties();
    }).catch(()=>{});
  }
  function syncFontChoices() {
    const refs = draft.get('fontRefs');
    const options = {...fontChoices,...refs};
    const next = JSON.stringify(Object.entries(options).map(([id,{name}])=>[id,name,Object.hasOwn(fontChoices,id)]));
    if (next === fontChoiceKey) return;
    fontChoiceKey = next;
    for (const input of fontInputs) {
      const selected = input.value;
      input.querySelector('[data-work-external-fonts]')?.remove();
      if (!Object.keys(options).length) continue;
      const group = document.createElement('optgroup');
      group.label = '外链字体';group.dataset.workExternalFonts = '';
      for (const [id,{name}] of Object.entries(options)) {
        const option = document.createElement('option');
        option.value = id;option.textContent = name+(Object.hasOwn(fontChoices,id) ? '' : '（作品内）');
        group.append(option);
      }
      input.append(group);input.value = selected;
    }
  }
  function syncFontFeedback() {
    fontFeedbackQueued = false;
    if (!mounted) return;
    for (const input of fontInputs) {
      let note = input.parentElement.nextElementSibling;
      const state = isExternalFontId(input.value) ? paint.fontStatus(input.value) : 'idle';
      const message = state === 'loading' ? '外链字体加载中…' : state === 'error' ? '外链字体无法加载，沿用可用字体。' : '';
      if (!note?.hasAttribute('data-external-font-status')) {
        if (!message) continue;
        note = document.createElement('p');
        note.className = 'subtle';note.dataset.externalFontStatus = '';
        note.setAttribute('role','status');input.parentElement.after(note);
      }
      note.hidden = !message;
      if (note.textContent !== message) note.textContent = message;
    }
  }
  const operationAppearance = createOperationAppearanceEditor(shadow,{
    update(id,next) {
      if (!mounted || !isEdit || busy || workLibrary.preview || selection !== id) return '';
      try {
        draft.commit(id,next && normalizeOperationAppearance(id,next));
        renderWork();
        syncProperties();
        return '';
      } catch(error) {
        syncProperties();
        return error.message;
      }
    },
  });
  const paint = createTavernPaint(document,()=>{ if (mounted) syncProperties(); });
  let statsRole = 'ai';
  const statsItem = ()=>selection === 'statsScope' ? 'scope' : objects[selection]?.stat;
  const selectedStatsRole = ()=>statRole(draft.get('nativeStats'),statsRole === 'user');
  const statsEditor = createNativeStatsEditor(shadow,{
    update(id,role,key,value) {
      if (!isEdit || busy || statsItem() !== id || selectedStatsRole() !== role) return '';
      try {
        draft.commit('nativeStats',editNativeStats(draft.get('nativeStats'),role,id,key,value));
        renderWork();syncProperties();
        return '';
      } catch (error) {return error.message;}
    },
    selectRole(role) {
      if (!isEdit || busy || selection !== 'statsScope') return;
      statsRole = role;syncProperties();
    },
  });
  let messageRole = 'ai';
  const selectedMessageRole = ()=>messageButtonRole(draft.get('messageButtons'),messageRole === 'user');
  function commitMessageButtons(next) {
    validateImageBudget('messageButtons',next);
    draft.commit('messageButtons',next);
    renderWork();
    syncProperties();
  }
  const messageButtonsEditor = createMessageButtonsEditor(shadow,{
    update(role,id,key,value) {
      if (!isEdit || busy || selection !== 'messageButtons' || role !== selectedMessageRole()) return '';
      try {
        if (key === 'scope' || key === 'mode') assetPanel.closeTarget('messageButtons');
        commitMessageButtons(editMessageButton(draft.get('messageButtons'),role,id,key,value));
        return '';
      } catch (error) {return error.message;}
    },
    selectRole(role) {
      if (!isEdit || busy || selection !== 'messageButtons') return;
      assetPanel.closeTarget('messageButtons');
      messageRole = role;
      syncProperties();
    },
    choose(role,id,control) {
      const value = draft.get('messageButtons');
      if (!isEdit || busy || selection !== 'messageButtons' || selectedMessageRole() !== role || value?.roles?.[role]?.[id]?.mode !== 'material') return;
      const existing = value?.buttons?.[role+'-'+id];
      assetPanel.open({section:'messageButtons',messageAction:id,role},control,existing?.kind === 'image' ? 'images' : 'icons',
        {label:'编辑与更多 / '+MESSAGE_BUTTONS[id]});
    },
    remove(role,id) {
      if (!isEdit || busy || selection !== 'messageButtons' || selectedMessageRole() !== role) return;
      assetPanel.closeTarget('messageButtons');
      commitMessageButtons(replaceMessageButton(draft.get('messageButtons'),role,id,null));
    },
  });
  const swipeCounterEditor = createSwipeCounterEditor(shadow,(key,value)=>{
    if (!isEdit || busy || selection !== 'swipeCounter') return '';
    try {
      draft.commit('swipeCounter',editSwipeCounter(draft.get('swipeCounter'),key,value));
      renderWork();
      syncProperties();
      return '';
    } catch (error) { return error.message; }
  });
  const swipeGroupEditor = createSwipeGroupEditor(shadow,(key,value)=>{
    if (!isEdit || busy || selection !== 'swipeGroup') return '';
    try {
      draft.commit('swipeGroup',editSwipeGroup(draft.get('swipeGroup'),key,value));
      renderWork();
      syncProperties();
      return '';
    } catch (error) { return error.message; }
  });
  function commitSwipeButtons(next) {
    validateImageBudget('swipeButtons',next);
    draft.commit('swipeButtons',next);
    renderWork();
    syncProperties();
  }
  const swipeButtonsEditor = createSwipeButtonsEditor(shadow,{
    update(side,key,value) {
      if (!isEdit || busy || objects[selection]?.swipeSide !== side) return '';
      try {
        if (key === 'mode') assetPanel.closeTarget(selection);
        commitSwipeButtons(editSwipeButton(draft.get('swipeButtons'),side,key,value));
        return '';
      } catch (error) { return error.message; }
    },
    choose(side,control) {
      if (isEdit && !busy && objects[selection]?.swipeSide === side && draft.get('swipeButtons')?.style?.[side]?.mode === 'material') {
        const existing = draft.get('swipeButtons')?.buttons?.[side];
        assetPanel.open({section:selection,swipeSide:side},control,existing?.kind === 'image' ? 'images' : 'icons',
          {label:'回复翻页 / '+SWIPE_BUTTONS[side]});
      }
    },
    remove(side) {
      if (isEdit && !busy && objects[selection]?.swipeSide === side) {
        assetPanel.closeTarget(selection);
        commitSwipeButtons(replaceSwipeButton(draft.get('swipeButtons'),side,null));
      }
    },
  });
  const reasoningSection = ()=>selection === 'reasoning' ? 'title' : selection === 'reasoningBody' ? 'body' : '';
  function commitReasoning(next,resetLegacy=false) {
    validateImageBudget('reasoningStyle',next);
    draft.commitChanges({reasoningStyle:next,...(resetLegacy ? {reasoning:null} : {})});
    renderWork();
    syncProperties();
  }
  const reasoningEditor = createReasoningStyleEditor(shadow,{
    update(section,field,value) {
      if (!isEdit || busy || reasoningSection() !== section) return '';
      try {
        const resetLegacy = section === 'title' && ['color','colorSource'].includes(field) && value === undefined;
        commitReasoning(editReasoningStyle(draft.get('reasoningStyle'),section,field,value),resetLegacy);
        return '';
      }
      catch (error) { return error.message; }
    },
    pick(control) {
      if (!isEdit || busy || selection !== 'reasoning' || draft.get('reasoningStyle')?.title?.background?.mode !== 'image') return;
      assetPanel.open({section:selection,reasoningImage:true},control,'images',{imagesOnly:true,label:'思维链 / 标题背景'});
    },
    remove() {
      if (!isEdit || busy || selection !== 'reasoning') return;
      commitReasoning(editReasoningStyle(draft.get('reasoningStyle'),'title','background.asset',undefined));
    },
  });
  function commitReasoningActions(next,materialId) {
    validateImageBudget('reasoningActions',next);
    if (materialId) reasoningActionsEditor.finish(materialId);
    draft.commit('reasoningActions',next);
    renderWork();
    syncProperties();
  }
  const reasoningActionsEditor = createReasoningActionsEditor(shadow,{
    changed:syncProperties,
    closePicker:()=>assetPanel.closeTarget('reasoningActions'),
    pick(id,control) {
      if (!isEdit || busy || selection !== 'reasoningActions' || !reasoningActionsEditor.replacing(id)) return;
      const existing = draft.get('reasoningActions')?.buttons[id];
      assetPanel.open({section:selection,reasoningAction:id},control,existing?.kind === 'image' ? 'images' : 'icons',
        {label:'思维链 / '+REASONING_ACTIONS[id].name});
    },
    replace(id,asset) {
      if (!isEdit || busy || selection !== 'reasoningActions') return;
      commitReasoningActions(replaceReasoningActionIcon(draft.get('reasoningActions'),id,asset),id);
    },
    reset(id) {
      if (isEdit && !busy && selection === 'reasoningActions') commitReasoningActions(resetReasoningAction(draft.get('reasoningActions'),id));
    },
    update(id,key,value) {
      if (!isEdit || busy || selection !== 'reasoningActions') return '';
      try { commitReasoningActions(editReasoningAction(draft.get('reasoningActions'),id,key,value));return ''; }
      catch (error) { return error.message; }
    },
  });
  const floralFrameId = 'reading-floral-frame';
  const isFloralFrame = layer=>layer.kind === 'image' && (layer.id === 'mobile-floral-avatar-frame' || draft.get('floralMobileFinish') === true && layer.id === floralFrameId);
  const floralFrame = ()=>avatarDraftValue('avatarDecor')?.attached?.layers.find(isFloralFrame);
  const floralFrameControls = find('[data-avatar-floral-frame]');
  const floralFrameVisible = find('[data-avatar-floral-visible]');
  const floralFrameChoose = find('[data-avatar-floral-choose]');
  function saveFloralFrame(previous,layer,included) {
    const scaled = !!draft.get('avatarScale');
    const oldLayers = previous?.attached?.layers ?? [];
    const next = oldLayers.some(item=>item.id === layer.id)
      ? oldLayers.map(item=>item.id === layer.id ? layer : item) : [...oldLayers,layer];
    const attached = updateAttached(previous?.attached,next,scaled);
    commitAvatarDecor(normalizeAvatarDecor({...previous,attached},scaled),false,included);
    renderWork();
    syncProperties();
  }
  floralFrameVisible.addEventListener('change',()=>{
    const frame = floralFrame();
    if (selection !== 'avatarFraming' || !isEdit || busy || !frame) return;
    saveFloralFrame(avatarDraftValue('avatarDecor'),{...frame,visible:floralFrameVisible.value === 'on'});
  });
  floralFrameChoose.addEventListener('click',()=>{
    if (selection !== 'avatarFraming' || !isEdit || busy || (!floralFrame() && !tutorialReturn?.phoneReading)) return;
    assetPanel.open({section:selection,floralFrame:true,...readingTutorialImage('frame','花窗相框')},floralFrameChoose,'images',
      {imagesOnly:true,label:floralFrame() ? '更换相框图片' : '添加花窗相框'});
  });
  let avatarRole = 'ai';
  let metadataRole = 'ai';
  function avatarDraftValue(id,previewValue=false) {
    const scale = previewValue ? draft.current('avatarScale') : draft.get('avatarScale');
    return scale ? scale.working[id] : previewValue ? draft.current(id) : draft.get(id);
  }
  function avatarScaleReference() {
    const node = preview.targetFor('avatarArea')?.closest(CHAT_CARD);
    if (!node) return 0;
    const style = view.getComputedStyle(node);
    const width = node.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    return Number.isFinite(width) && width > 0 ? Math.round(width*100)/100 : 0;
  }
  function avatarScaleBases() {
    const result = {};
    const root = document.documentElement;
    const owned = !root.hasAttribute(AVATAR_MEASUREMENT);
    if (owned) root.setAttribute(AVATAR_MEASUREMENT,'');
    try {
      for (const id of ['ai','user']) {
        const card = [...document.querySelectorAll(CHAT_CARD+'[is_user="'+String(id === 'user')+'"]')]
          .find(node=>node.getClientRects().length);
        if (!card) continue;
        const wrapper = card.querySelector(':scope > .mesAvatarWrapper');
        const avatar = wrapper?.querySelector(':scope > .avatar');
        const header = card.querySelector(':scope > .mes_block > .ch_name');
        const name = header?.querySelector('.name_text');
        const time = header?.querySelector('.timestamp');
        if (!avatar || !header || !name || !time) continue;
        const style = view.getComputedStyle(avatar);
        const base = {width:parseFloat(style.width),height:parseFloat(style.height),header:header.getBoundingClientRect().height,
          name:parseFloat(view.getComputedStyle(name).fontSize),
          time:parseFloat(view.getComputedStyle(time).fontSize)};
        if (Object.values(base).every(value=>Number.isFinite(value) && value >= 1 && value <= 2000))
          result[id] = base;
      }
    } finally {
      if (owned) root.removeAttribute(AVATAR_MEASUREMENT);
    }
    return result;
  }
  function cancelAvatarPreview(id) {
    draft.cancelPreview(draft.get('avatarScale') ? 'avatarScale' : id);
  }
  const avatarEditors = createAvatarEditors(shadow,{
    toggleScale() {
      if (selection !== 'avatarArea' || !isEdit || busy) return;
      const scale = draft.get('avatarScale');
      if (scale) {
        if (avatarScaleConfirm.open) return;
        const current = draft;
        avatarScaleConfirm.returnValue = 'stay';
        avatarScaleConfirm.addEventListener('close',()=>{
          if (!opened || !mounted || !isEdit || busy || draft !== current || selection !== 'avatarArea' || draft.get('avatarScale') !== scale) return;
          if (avatarScaleConfirm.returnValue === 'restore') {
            commitAvatar('avatarScale',null);
            find('[data-avatar-area] [data-avatar-status]').textContent = '';
            presentEditor();
          }
          avatarScaleToggle.focus({preventScroll:true});
        },{once:true});
        avatarScaleConfirm.showModal();
        return;
      } else {
        const width = avatarScaleReference();
        if (width < AVATAR_DESIGN_WIDTH[0] || width > AVATAR_DESIGN_WIDTH[1]) return;
        const decor = draft.get('avatarDecor');
        const boxes = Object.fromEntries(['ai','user'].map(role=>[role,paint.avatarAttached.geometry(null,null,role,false)]));
        try {
          draft.commit('avatarScale',startAvatarScale(width,draft.get('avatarArea'),draft.get('avatarPhoto'),avatarScaleBases(),decor,boxes,
            draft.get('metadata'),paint.metadata.geometry));
        }
        catch (error) { find('[data-avatar-area] [data-avatar-status]').textContent = error.message; return; }
      }
      find('[data-avatar-area] [data-avatar-status]').textContent = '';
      renderWork();
      presentEditor();
    },
    changeTextScale(textScale) {
      const active = draft.get('avatarScale');
      if (!active || selection !== 'avatarArea' || !isEdit || busy) return;
      draft.commit('avatarScale',normalizeAvatarScale({...active,textScale}));
      renderWork();
      syncProperties();
    },
    changeRole(role) {
      if (!['avatarPhoto','avatarFraming'].includes(selection) || !isEdit || busy) return;
      assetPanel.closeTarget('avatarFraming');
      cancelAvatarPreview('avatarPhoto');
      avatarRole = role;
      renderWork();
      presentEditor();
    },
    uploadMask(control) {
      if (selection !== 'avatarFraming' || !isEdit || busy) return;
      const current = avatarDraftValue('avatarPhoto');
      const role = current?.mode === 'separate' ? avatarRole : 'common';
      if (current?.[role]?.framing?.mask?.kind !== 'custom') return;
      const target = {section:'avatarFraming',maskRole:role};
      assetPanel.openUpload(target,control,'头像 / 自定义遮罩',async(file,{valid})=>{
        const image = await prepareAvatarMask(file,valid);
        return image && {image};
      });
    },
    update: applyAvatarEdit,
  });
  function applyAvatarEdit(id,key,value,tracking,attachment) {
      if (selection !== id || !isEdit || busy) return '';
      const target = id === 'avatarFraming' ? 'avatarPhoto' : id;
      const scale = draft.get('avatarScale');
      const settings = {mode:'common',...avatarDraftValue(target)};
      if (key === 'mode') settings.mode = value;
      else if (id === 'avatarArea') {
        if (value === undefined) delete settings[key];
        else settings[key] = value;
      } else {
        const role = settings.mode === 'separate' ? avatarRole : 'common';
        const photo = {...settings[role]};
        if (id === 'avatarFraming') {
          const framing = {...photo.framing};
          if (key === 'maskKind') {
            assetPanel.closeTarget('avatarFraming');
            framing.mask = {...framing.mask,kind:value};
          } else if (key === 'maskAsset') {
            framing.mask = {...framing.mask,kind:'custom'};
            if (value === undefined) delete framing.mask.asset;
            else framing.mask.asset = value;
          } else if (/^(transition|reflection|fx)[A-Z]/u.test(key)) {
            const [,group,initial,suffix] = /^(transition|reflection|fx)([A-Z])(.*)$/u.exec(key);
            const field = initial.toLowerCase()+suffix;
            const settings = {...framing[group]};
            if (value === undefined) delete settings[field];
            else settings[field] = value;
            if (Object.keys(settings).length) framing[group] = settings;
            else delete framing[group];
          } else if (value === undefined) delete framing[key];
          else framing[key] = value;
          if (Object.keys(framing).length) photo.framing = framing;
          else delete photo.framing;
        } else if (value === undefined) delete photo[key];
        else photo[key] = value;
        settings[role] = photo;
      }
      try {
        const parsed = id === 'avatarArea' ? normalizeAvatarArea(settings) : normalizeAvatarPhoto(settings,!!scale);
        let next = parsed.mode === 'common' && Object.keys(parsed).length === 1 ? null : parsed;
        const section = scale ? 'avatarScale' : target;
        if (scale) {
          const working = {...scale.working};
          if (next) working[target] = next;
          else delete working[target];
          next = normalizeAvatarScale({...scale,working});
        }
        if (tracking) draft.preview(section,next);
        else if (section === 'avatarPhoto' || section === 'avatarScale') commitAvatar(section,next,attachment);
        else draft.commit(section,next);
        renderWork();
        syncProperties();
        return '';
      } catch(error) {
        cancelAvatarPreview(target);
        renderWork();
        syncProperties();
        return error.message;
      }
  }
  function commitAvatar(section,next,attachment) {
    const imageTable = draft.get('avatarMaskAssets');
    const existing = imageTable?.images ?? {};
    const images = {...existing,...attachment};
    const refs = avatarMaskReferences(section === 'avatarPhoto' ? next : draft.get('avatarPhoto'),
      section === 'avatarScale' ? next : draft.get('avatarScale'));
    for (const id of Object.keys(images)) if (!refs.has(id)) delete images[id];
    const assets = refs.size ? normalizeAvatarMaskAssets({images},refs) : null;
    const decor = retainedAvatarDecorAssets(draft.get('avatarDecor'),section === 'avatarScale' ? next : draft.get('avatarScale'));
    validateImageBudget('avatarMaskAssets',assets,'avatarDecorAssets',decor);
    draft.commitChanges({[section]:next,avatarMaskAssets:assets,avatarDecorAssets:decor});
  }

  function retainedAvatarDecorAssets(decor,scale,included={}) {
    const images = {...draft.get('avatarDecorAssets')?.images,...included};
    const refs = avatarDecorReferences(decor,scale);
    for (const id of Object.keys(images)) if (!refs.has(id)) delete images[id];
    return refs.size ? normalizeAvatarDecorAssets({images},refs) : null;
  }
  function commitAvatarDecor(next,tracking,included) {
    const scale = draft.get('avatarScale');
    const working = scale && {...scale.working};
    if (scale) {
      if (next) working.avatarDecor = next;
      else delete working.avatarDecor;
    }
    const section = scale ? 'avatarScale' : 'avatarDecor';
    const value = scale ? normalizeAvatarScale({...scale,working}) : next;
    if (tracking) { draft.preview(section,value); return; }
    const assets = retainedAvatarDecorAssets(scale ? draft.get('avatarDecor') : next,scale ? value : null,included);
    validateImageBudget('avatarDecorAssets',assets);
    draft.commitChanges({[section]:value,avatarDecorAssets:assets});
  }
  function nativeMetadataStyle(key,role) {
    const actual = Array.from(document.querySelectorAll(METADATA_TARGETS[key])).find(node=>
      node.closest('.mes')?.getAttribute('is_user') === String(role === 'user') && node.getClientRects().length);
    return actual ? view.getComputedStyle(actual) : null;
  }
  function finalizeMetadata(settings,tracking=false) {
    const scale = draft.get('avatarScale');
    const parsed = scale ? designedMetadata(settings,paint.metadata.geometry,true,scale.width) : normalizeMetadata(settings);
    const metadata = parsed.mode === 'separate' || Object.keys(parsed).length>1 ? parsed : null;
    const target = scale ? 'avatarScale' : 'metadata';
    let next = metadata;
    if (scale) {
      const working = {...scale.working};
      if (metadata) working.metadata = metadata;
      else delete working.metadata;
      next = normalizeAvatarScale({...scale,working});
    }
    if (tracking) draft.preview(target,next);
    else draft.commit(target,next);
    renderWork();
    syncProperties();
  }
  const metadataEditor = createMetadataEditor(shadow,{
    setMode(mode) {
      if (selection !== 'metadataScope' || !isEdit || busy) return;
      try { finalizeMetadata({...avatarDraftValue('metadata'),mode}); }
      catch(error) { return error.message; }
    },
    setRole(role) {
      if (selection !== 'metadataScope' || !isEdit || busy) return;
      metadataRole = role;
      presentEditor();
    },
    readColor(key,role) { return plainHex(nativeMetadataStyle(key,role)?.color ?? '') || undefined; },
    readSize(key,role) { return nativeMetadataStyle(key,role)?.fontSize; },
    updateLayout(key,value) {
      if (selection !== 'metadataLayout' || !isEdit || busy) return '';
      const next = {mode:'common',...avatarDraftValue('metadata')};
      const role = next.mode === 'separate' ? metadataRole : 'common';
      const group = {...next[role]}, layout = {...group.layout};
      if (value === undefined) delete layout[key];
      else layout[key] = value;
      next[role] = {...group,layout};
      try { finalizeMetadata(next); }
      catch(error) { return error.message; }
      return '';
    },
    update(field,value,tracking) {
      if (!['metadataName','metadataTime'].includes(selection) || !isEdit || busy) return '';
      const key = selection === 'metadataName' ? 'name' : 'time';
      const next = {mode:'common',...avatarDraftValue('metadata')};
      const role = next.mode === 'separate' ? metadataRole : 'common';
      const group = {...next[role]}, item = {...group[key]};
      if (value === undefined) delete item[field];
      else item[field] = value;
      if (field === 'width') delete item.widthUnit;
      if (field === 'width' && role === 'common' && next.widths) {
        const widths = {};
        for (const [actor,metadata] of Object.entries(next.widths)) {
          const other = {...metadata};delete other[key];
          if (Object.keys(other).length) widths[actor] = other;
        }
        next.widths = widths;
      }
      group[key] = item;
      next[role] = group;
      try { finalizeMetadata(next,tracking); }
      catch(error) { cancelAvatarPreview('metadata');renderWork();syncProperties();return error.message; }
      return '';
    },
  });
  const wallpaperMode = find('[data-wallpaper-mode]');
  const wallpaperChoose = find('[data-wallpaper-choose]');
  const wallpaperColor = find('[data-wallpaper-color]');
  const weatherKind=find('[data-wallpaper-weather]');
  const weatherFields=Object.fromEntries(Object.keys(WEATHER_CONTROLS).map(key=>[key,find('[data-wallpaper-'+key+']')]));
  function commitWallpaperWeather(value){
    if(!isEdit||busy||selection!=='chatWallpaper')return;
    const previous=draft.get('chatWallpaper')??{mode:'native',images:{}};
    const next={...previous,weather:normalizeWallpaperWeather(value)};
    if(value.kind==='none')delete next.weather;
    draft.commit('chatWallpaper',next.mode==='native'&&!next.asset&&!next.color&&!next.weather?null:next);
    renderWork();syncProperties();
  }
  weatherKind.addEventListener('change',()=>commitWallpaperWeather({kind:weatherKind.value}));
  for(const [key,input] of Object.entries(weatherFields)){
    input.addEventListener('input',()=>{input.nextElementSibling.textContent=input.value+'%';});
    input.addEventListener('change',()=>{
      const kind=weatherKind.value;
      if(kind!=='none')commitWallpaperWeather({...draft.get('chatWallpaper')?.weather,kind,[key]:Number(input.value)});
    });
  }
  wallpaperMode.addEventListener('change',()=>{
    if (!isEdit || busy || selection !== 'chatWallpaper') return;
    assetPanel.close();
    const previous = draft.get('chatWallpaper');
    const mode = wallpaperMode.value;
    draft.commit('chatWallpaper',mode !== 'native' || previous?.asset || previous?.color || previous?.weather ? {images:{},...previous,mode} : null);
    renderWork();
    syncProperties();
  });
  wallpaperColor.addEventListener('change',()=>{
    const previous = draft.get('chatWallpaper');
    if (!isEdit || busy || selection !== 'chatWallpaper' || previous?.mode !== 'solid') return;
    draft.commit('chatWallpaper',{...previous,color:wallpaperColor.value});
    renderWork();
    syncProperties();
  });
  wallpaperChoose.addEventListener('click',()=>{
    if (!isEdit || busy || selection !== 'chatWallpaper' || draft.get('chatWallpaper')?.mode !== 'image') return;
    assetPanel.open({section:selection,wallpaper:true},wallpaperChoose,'images',{imagesOnly:true,label:'聊天背景 / 方案壁纸'});
  });
  const homeNativeEditor = createHomeNativeEditor(shadow,{
    readColor(id,key) {
      const selector = HOME_OBJECTS[id].selector;
      const node = document.querySelector(id === 'homeVersion' ? selector : selector+' > i');
      const color = node && plainHex(view.getComputedStyle(node,key === 'initialColor' ? '::first-letter' : null).color);
      return color || undefined;
    },
    update(id,key,value,tracking) {
      if (!isEdit || busy || selection !== id || !objects[id]?.homeNative) return '';
      const settings = {...draft.get('homeNative')};
      const entry = {...settings[id]};
      if (value === undefined) delete entry[key];
      else entry[key] = value;
      settings[id] = entry;
      try {
        const parsed = normalizeHomeNative(settings);
        const next = Object.keys(parsed).length ? parsed : null;
        if (tracking) draft.preview('homeNative',next);
        else draft.commit('homeNative',next);
        renderWork();
        syncProperties();
        return '';
      } catch(error) {
        draft.cancelPreview('homeNative');
        renderWork();
        syncProperties();
        return error.message;
      }
    },
  });
  const composerEditor = createComposerEditor(shadow,updateComposer);
  const sendFrameEditor = createSendFrameEditor(shadow,updateSendFrame);
  const glassEditor = createGlassEditor(shadow,view,{
    current:key=>draft.get(key),
    update(key,value,tracking) {
      if (tracking) draft.preview(key,value);
      else draft.commit(key,value);
      renderWork();
      syncProperties();
    },
  });
  const recentGlassEditor = createGlassEditor(shadow,view,{
    region:'recent',key:'homeRecentMaterial',regionLabel:'最近聊天卡片',shared:false,
    current:key=>draft.get(key),
    update(key,value,tracking) {
      if (selection !== key || !isEdit || busy) return;
      if (tracking) draft.preview(key,value);
      else draft.commit(key,value);
      renderWork();
      syncProperties();
    },
    cancel(key) {
      draft.cancelPreview(key);
      renderWork();
      syncProperties();
    },
  });
  let works = {...EMPTY_WORK_STATE};
  let opened = false, mounted = false, draft, isEdit = true, selection = '', busy = true;
  let tutorialReturn;
  let avatarMoveGroup;
  let editingBaseline = null, baselineSaved = false, dirtyCache;
  let recoveryTimer, recoveryWrite = Promise.resolve(), recoveredDraft, pendingRecovery;
  let inputSelection = 'input';
  let pendingIcon = '';
  const selectedArtwork = Object.fromEntries(artSections.map(section=>[section,'']));
  const selectedText = {footerText:'',avatarText:''};
  const textEditors = Object.fromEntries(Object.keys(selectedText).map(section=>[section,makeTextEditor(section)]));
  const footerTextEditor = textEditors.footerText;
  function makeTextEditor(section) {
    const avatar = section === 'avatarText';
    const items = (preview=false)=>avatar ? avatarDraftValue('avatarDecor',preview)?.text ?? [] :
      (preview ? draft.current(section) : draft.get(section)) ?? [];
    function cancel() {
      draft.cancelPreview(avatar ? avatarDecorSection() : section);
      renderWork();
      syncProperties();
    }
    function commitText(next,id,tracking=false) {
      const previous = selectedText[section];
      if (avatar) commitAvatarDecor(updateAvatarDecor(avatarDraftValue('avatarDecor'),'text',next,!!draft.get('avatarScale')),tracking);
      else {
        const parsed = normalizeFooterText(next);
        const value = parsed.length ? parsed : null;
        if (tracking) draft.preview(section,value);
        else draft.commit(section,value);
      }
      selectedText[section] = id;
      renderWork();
      if (id !== previous) preview.present(isEdit,selection);
      syncProperties();
    }
    function action(callback) {
      try { callback();editor.reset(); }
      catch(error) { cancel();editor.notify(error.message); }
    }
    const editor = createFooterTextEditor(document,shadow,{
    select(id) {
      if (selectedText[section] !== id) editor.reset();
      selectedText[section] = id;
      presentEditor();
    },
    add() {
      action(()=>{
        const item = createFooterText();
        commitText([...items(),item],item.id);
        editor.focusContent();
      });
    },
    copy(id) {
      action(()=>{
        const current = items();
        const item = current.find(caption=>caption.id === id);
        if (!item) return;
        const copy = {...item,id:uniqueId()};
        commitText([...current,copy],copy.id);
        editor.focusContent();
      });
    },
    remove(id) {
      action(()=>{
        const current = items();
        const index = current.findIndex(item=>item.id === id);
        if (index<0) return;
        const remaining = current.filter(item=>item.id !== id);
        const next = remaining[Math.min(index,remaining.length-1)]?.id ?? '';
        commitText(remaining,next);
        editor.focusCurrent(next);
      });
    },
    edit(id,key,value,tracking) {
      try {
        const next = items().map(item=>{
          if (item.id !== id) return item;
          const caption = {...item};
          if (value === undefined) delete caption[key];
          else caption[key] = value;
          return caption;
        });
        commitText(next,id,tracking);
      } catch(error) { cancel(); return error.message; }
      return '';
    },
    cancel,
    },{avatar});
    return editor;
  }
  const chatLayoutEditor = createChatLayoutEditor(shadow,{
    update(key,value,tracking) {
      const id = key.startsWith('chat') ? 'chatWidth' : 'cardLayout';
      try {
        const settings = {...draft.get(id)};
        if (key === 'chatMode' || key === 'cardMode') {
          if (value === undefined) delete settings.mode;
          else settings.mode = value;
        } else if (value === undefined) delete settings[key === 'chatMax' ? 'max' : key];
        else settings[key === 'chatMax' ? 'max' : key] = value;
        const next = id === 'chatWidth' ? normalizeChatWidth(settings) : normalizeCardLayout(settings);
        const empty = id === 'chatWidth' ? next.mode === 'native' && next.max === undefined : !Object.keys(next).length;
        if (tracking) draft.preview(id,empty ? null : next);
        else draft.commit(id,empty ? null : next);
        renderWork();
        syncProperties();
      } catch(error) {
        draft.cancelPreview(id);
        renderWork();
        syncProperties();
        return error.message;
      }
      return '';
    },
    cancel(key) {
      draft.cancelPreview(key.startsWith('chat') ? 'chatWidth' : 'cardLayout');
      renderWork();
      syncProperties();
    },
  });
  const cardAppearanceEditor = createCardAppearanceEditor(shadow,{
    update(key,value,tracking) {
      const settings = {...draft.get('cardAppearance')};
      const section = key.startsWith('base') ? 'base' : key.startsWith('border') ? 'border' : '';
      const fields = section ? {...settings[section]} : settings;
      const field = section ? key[section.length].toLowerCase()+key.slice(section.length+1) : key;
      if (value === undefined) delete fields[field];
      else fields[field] = value;
      if (section) settings[section] = fields;
      try { commitCardAppearance(settings,tracking); }
      catch(error) { cancelCardAppearance(); return error.message; }
      return '';
    },
    cancel:cancelCardAppearance,
  });
  const cardGlassEditor = createGlassEditor(shadow,view,{
    region:'card',key:'cardAppearance',shared:false,regionLabel:'卡片',
    current:()=>draft.get('cardAppearance')?.material,
    update(_key,material,tracking) {
      const settings = {...draft.get('cardAppearance')};
      if (material) settings.material = material;
      else delete settings.material;
      commitCardAppearance(settings,tracking);
    },
    cancel:cancelCardAppearance,
  });
  const bodyTextEditor = createBodyTextEditor(shadow,{
    pickPanelArt(slot,control) {
      if (isEdit && !busy && selection === 'body' && draft.get('bodyPanel')?.enabled)
        assetPanel.open({section:selection,bodyArtSlot:slot,...(slot === 'corner' ? tutorialReturn?.phoneReading ? readingTutorialImage('body-book','正文右下书花') : readingTutorialImage('body-leaves','正文角叶') : {})},control,'images',{imagesOnly:true,label:'正文底纹 / '+BODY_ART_SLOTS[slot]});
    },
    removePanelArt(slot) {
      if (isEdit && !busy && selection === 'body' && draft.get('bodyPanel')?.enabled)
        commitBodyPanelArt(replaceBodyPanelArt(draft.get('bodyPanel').artwork,slot,null));
    },
    update(key,value,tracking) {
      const settings = {...draft.get('bodyText')};
      if (value === undefined) delete settings[key];
      else settings[key] = value;
      try {
        const next = normalizeBodyText(settings);
        const value = Object.keys(next).length ? next : null;
        if (tracking) draft.preview('bodyText',value);
        else draft.commit('bodyText',value);
        renderWork();
        syncProperties();
      } catch(error) { cancelBodyText(); return error.message; }
      return '';
    },
    cancel:cancelBodyText,
    updatePanel(key,value,tracking) {
      const current = {...(draft.get('bodyPanel') ?? {enabled:false})};
      if (key === 'veil') {
        current.artwork = {...current.artwork};
        if (value === undefined) delete current.artwork.veil;
        else current.artwork.veil = value;
      } else if (value === undefined) delete current[key];
      else current[key] = value;
      try {
        const next = normalizeBodyPanel(current);
        const value = next.enabled || Object.keys(next).length > 1 ? next : null;
        if (tracking) draft.preview('bodyPanel',value);
        else draft.commit('bodyPanel',value);
        renderWork();
        syncProperties();
      } catch(error) { cancelBodyPanel(); return error.message; }
      return '';
    },
    cancelPanel:cancelBodyPanel,
  });
  function commitBodyPanelArt(artwork) {
    const panel = {...draft.get('bodyPanel')};
    if (artwork) panel.artwork = artwork;
    else delete panel.artwork;
    const next = normalizeBodyPanel(panel);
    validateImageBudget('bodyPanel',next);
    draft.commit('bodyPanel',next);
    renderWork();
    syncProperties();
  }
  function cancelBodyText() {
    draft.cancelPreview('bodyText');
    renderWork();
    syncProperties();
  }
  function cancelBodyPanel() {
    draft.cancelPreview('bodyPanel');
    renderWork();
    syncProperties();
  }
  function commitCardAppearance(settings,tracking) {
    const next = normalizeCardAppearance(settings);
    const value = Object.keys(next).length ? next : null;
    if (tracking) draft.preview('cardAppearance',value);
    else draft.commit('cardAppearance',value);
    renderWork();
    syncProperties();
  }
  function cancelCardAppearance() {
    draft.cancelPreview('cardAppearance');
    renderWork();
    syncProperties();
  }
  const isArt = section=>Object.hasOwn(selectedArtwork,section);
  const artOptions = section=>({area:artAreas[section],attached:section === 'avatarAttached'});
  const avatarDecorSection = ()=>draft.get('avatarScale') ? 'avatarScale' : 'avatarDecor';
  const artRevision = section=>inAvatar(section) ? avatarDraftValue('avatarDecor') : draft.get(section);
  function attachedRole(layer) {
    if (['ai','user'].includes(layer?.scope)) return layer.scope;
    const selectedCard = preview.targetFor('avatarAttached')?.closest('.mes');
    return selectedCard ? selectedCard.getAttribute('is_user') === 'true' ? 'user' : 'ai' : avatarRole;
  }
  function artValue(section,previewValue=false) {
    if (!inAvatar(section)) return previewValue ? draft.current(section) : draft.get(section);
    const scene = avatarDraftValue('avatarDecor',previewValue);
    const layers = section === 'avatarArt' ? scene?.art : scene?.attached?.layers.filter(layer=>!isFloralFrame(layer));
    if (!layers?.length) return null;
    const images = draft.get('avatarDecorAssets')?.images;
    return {layers,images:Object.fromEntries(layers.filter(layer=>layer.kind === 'image').map(layer=>[layer.asset,images[layer.asset]]))};
  }
  const listArtwork = (section,current,change)=>reshapeArt(current,change,current?.images,artOptions(section));
  const artGeometry = section=>{
    if (section === 'sendArt') return paint.art.geometry();
    const layer = artValue(section)?.layers.find(item=>item.id === selectedArtwork[section]);
    if (section === 'avatarAttached') {
      const target = preview.targetFor(section);
      return paint.avatarAttached.geometry(layer,target,attachedRole(layer)) ?? (layer?.scope === 'both' && paint.avatarAttached.geometry(layer,target));
    }
    const renderer = section === 'avatarArt' ? paint.avatarDecor : section === 'footerArt' ? paint.footer : paint[section];
    return renderer.geometry(layer,preview.targetFor(section));
  };
  const sharedTextEditor = createSharedTextEditor(shadow,{
    update(key,value,tracking) {
      const next = {...draft.get('sharedText')};
      if (value === undefined) delete next[key];
      else next[key] = value;
      let parsed;
      try { parsed = normalizeSharedText(next); }
      catch(error) {
        draft.cancelPreview('sharedText');
        renderWork();
        syncProperties();
        return error.message;
      }
      const edited = Object.keys(parsed).length ? parsed : null;
      if (tracking) draft.preview('sharedText',edited);
      else draft.commit('sharedText',edited);
      renderWork();
      syncProperties();
      return '';
    },
    cancel() {
      draft.cancelPreview('sharedText');
      renderWork();
      syncProperties();
    },
  });
  function editSharedAppearance(section,normalize) {
    return (key,value,tracking)=>{
      const next = {...draft.get(section)};
      if (value === undefined) delete next[key];
      else next[key] = value;
      let parsed;
      try { parsed = normalize(next); }
      catch(error) {
        draft.cancelPreview(section);
        renderWork();
        syncProperties();
        return error.message;
      }
      const edited = Object.keys(parsed).length ? parsed : null;
      if (tracking) draft.preview(section,edited);
      else draft.commit(section,edited);
      renderWork();
      syncProperties();
      return '';
    };
  }
  const sharedPanelEditor = createSharedPanelEditor(shadow,editSharedAppearance('sharedPanel',normalizeSharedPanel));
  const sharedTitlesEditor = createSharedTitlesEditor(shadow,editSharedAppearance('sharedTitles',normalizeSharedTitles));
  const sharedFieldsEditor = createSharedFieldsEditor(shadow,editSharedAppearance('sharedFields',normalizeSharedFields));
  const sharedButtonsEditor = createSharedButtonsEditor(shadow,editSharedAppearance('sharedButtons',normalizeSharedButtons));
  const sharedDeleteRoot = find('[data-shared-delete-buttons]');
  const sharedDeleteEditor = createSharedButtonsEditor(shadow,editSharedAppearance('sharedDeleteButtons',normalizeSharedButtons),sharedDeleteRoot);
  sharedDeleteRoot.querySelector('[data-shared-buttons-fields]').hidden = false;
  function cancelPageAppearance() {
    draft.cancelPreview('pageAppearance');
    renderWork();
    syncProperties();
  }
  const pageAppearanceEditor = createPageAppearanceEditor(shadow,{
    updateFieldShadow(shadow) {
      const item = pageObjects[selection];
      if (item?.page !== 'settings' || item.group !== 'fields' || !isEdit || busy) return;
      const appearance = draft.get('pageAppearance') ?? {};
      const next = normalizePageAppearance({...appearance,settings:{...appearance.settings,fieldShadow:{values:{shadow}}}});
      draft.commit('pageAppearance',Object.keys(next).length ? next : null);
      renderWork();
      syncProperties();
    },
    update(key,value,tracking) {
      const item = pageObjects[selection];
      if (!item || !isEdit || busy) return '';
      const {page,group} = item;
      const appearance = draft.get('pageAppearance') ?? {};
      const existing = appearance[page]?.[group];
      if (key !== 'mode' && existing?.mode !== 'custom') return '';
      const values = {...existing?.values};
      if (key !== 'mode') {
        if (value === undefined) delete values[key];
        else values[key] = value;
      }
      try {
        const next = normalizePageAppearance({...appearance,[page]:{...appearance[page],[group]:{
          mode:key === 'mode' ? value : existing?.mode,values,
        }}});
        const edited = Object.keys(next).length ? next : null;
        if (tracking) draft.preview('pageAppearance',edited);
        else draft.commit('pageAppearance',edited);
        renderWork();
        syncProperties();
        return '';
      } catch (error) {
        cancelPageAppearance();
        return error.message;
      }
    },
    cancel:cancelPageAppearance,
  });
  const pageSurfacesEditor = createPageSurfacesEditor(shadow,view,{
    currentMaterial:()=>draft.get('pageSurfaces')?.pages[pageObjects[selection]?.page]?.material,
    cancel() {
      draft.cancelPreview('pageSurfaces');
      renderWork();
      syncProperties();
    },
    glassChange(value,tracking) {
      const item = pageObjects[selection];
      if (item?.group !== 'glass' || !isEdit || busy) return;
      commitPageSurfaces(editPageSurface(draft.get('pageSurfaces'),item.page,'material',value),tracking);
    },
    imageChange(key,value) {
      const item = pageObjects[selection];
      if (item?.group !== 'panel' || !isEdit || busy) return '';
      const current = draft.get('pageSurfaces');
      try {
        const image = {...current?.pages[item.page]?.image};
        if (key === 'remove') commitPageSurfaces(replacePageImage(current,item.page,null));
        else {
          if (key !== 'mode' && !image.asset) return '';
          if (value === undefined) delete image[key];
          else image[key] = value;
          commitPageSurfaces(editPageSurface(current,item.page,'image',image));
        }
        return '';
      } catch (error) { return error.message; }
    },
    chooseImage(control) {
      const item = pageObjects[selection];
      if (item?.group !== 'panel' || !isEdit || busy || draft.get('pageSurfaces')?.pages[item.page]?.image?.mode !== 'image') return;
      assetPanel.open({section:selection,page:item.page},control,'images',{imagesOnly:true,label:item.section+' / 页面背景'});
    },
  });
  const settingsPanelsEditor = createSettingsPanelsEditor(shadow,{
    update(group,key,value,tracking) {
      if (!pageObjects[selection]?.settingsPanels || !isEdit || busy) return '';
      const current = draft.get('pageSurfaces');
      const section = {...current?.pages.settings?.section};
      if (group === 'source') section.source = value;
      else {
        section.values = {...section.values};
        if (value === undefined) delete section.values[key];
        else section.values[key] = value;
      }
      try {
        commitPageSurfaces(editPageSurface(current,'settings','section',section),tracking);
        return '';
      } catch(error) {
        draft.cancelPreview('pageSurfaces');
        renderWork();
        syncProperties();
        return error.message;
      }
    },
    imageChange(key,value) {
      if (!pageObjects[selection]?.settingsPanels || !isEdit || busy) return '';
      const current = draft.get('pageSurfaces');
      try {
        if (key === 'remove') commitPageSurfaces(replaceSettingsPanelImage(current,null));
        else {
          const section = {...current?.pages.settings?.section};
          const image = {...section.image};
          if (key !== 'mode' && !image.asset) return '';
          if (value === undefined) delete image[key];
          else image[key] = value;
          commitPageSurfaces(editPageSurface(current,'settings','section',{...section,image}));
        }
        return '';
      } catch(error) { return error.message; }
    },
    chooseImage(control) {
      if (!pageObjects[selection]?.settingsPanels || !isEdit || busy ||
          draft.get('pageSurfaces')?.pages.settings?.section?.image?.mode !== 'image') return;
      assetPanel.open({section:selection,page:'settings',settingsPanel:true},control,'images',{imagesOnly:true,label:'设置面板背景图'});
    },
  });
  const worldEntriesEditor = createWorldEntriesEditor(shadow,{
    update(group,nested,key,value,tracking) {
      const item = pageObjects[selection];
      if (!item?.worldEntry || !isEdit || busy || (group === 'card') !== (item.group === 'worldEntry')) return '';
      const current = draft.get('worldEntries');
      const next = {...current?.[group]};
      const target = nested ? (next[nested] = {...next[nested]}) : next;
      if (value === undefined) delete target[key];
      else target[key] = value;
      try {
        commitWorldEntries(editWorldEntries(current,group,next),tracking);
        return '';
      } catch(error) {
        draft.cancelPreview('worldEntries');
        renderWork();
        syncProperties();
        return error.message;
      }
    },
    imageChange(key,value) {
      const item = pageObjects[selection];
      if (item?.group !== 'worldEntry' || !isEdit || busy) return '';
      const current = draft.get('worldEntries');
      try {
        if (key === 'remove') commitWorldEntries(replaceWorldEntryImage(current,null));
        else {
          const card = {...current?.card};
          const image = {...card.image};
          if (key !== 'mode' && !image.asset) return '';
          if (value === undefined) delete image[key];
          else image[key] = value;
          commitWorldEntries(editWorldEntries(current,'card',{...card,image}));
        }
        return '';
      } catch(error) { return error.message; }
    },
    chooseImage(control) {
      if (pageObjects[selection]?.group !== 'worldEntry' || !isEdit || busy ||
          draft.get('worldEntries')?.card?.image?.mode !== 'image') return;
      assetPanel.open({section:selection,worldEntry:true},control,'images',{imagesOnly:true,label:'世界书条目卡片背景图'});
    },
  });
  const worldEntryDetailsEditor = createWorldEntryDetailsEditor(shadow,(group,key,value,tracking)=>{
    const item = pageObjects[selection];
    if (!item?.worldEntry || worldEntryDetailGroups[item.group] !== group || !isEdit || busy) return '';
    const current = draft.get('worldEntries');
    const next = {...current?.[group]};
    if (value === undefined) delete next[key];
    else next[key] = value;
    try {
      commitWorldEntries(editWorldEntries(current,group,group === 'disabled' ? value : next),tracking);
      return '';
    } catch(error) {
      draft.cancelPreview('worldEntries');
      renderWork();
      syncProperties();
      return error.message;
    }
  });
  const presetContentEditor = createPresetContentEditor(shadow,{
    update(group,key,value,tracking) {
      const item = pageObjects[selection];
      if (item?.group !== (group === 'entry' ? 'presetEntry' : 'presetSlider') || !isEdit || busy) return '';
      const next = {...draft.get('presetContent')};
      if (group === 'slider') next.slider = value;
      else {
        const entry = {...next.entry};
        if (key === 'source') entry.source = value;
        else {
          entry.values = {...entry.values};
          if (value === undefined) delete entry.values[key];
          else entry.values[key] = value;
        }
        next.entry = entry;
      }
      try {
        const value = normalizePresetContent(next);
        const edited = Object.keys(value).length ? value : null;
        if (tracking) draft.preview('presetContent',edited);
        else draft.commit('presetContent',edited);
        renderWork();
        syncProperties();
        return '';
      } catch(error) {
        draft.cancelPreview('presetContent');
        renderWork();
        syncProperties();
        return error.message;
      }
    },
    jump(group) {
      const id = pageObjectId('presets',group);
      const choice = choices.find(button=>button.dataset.object === id);
      if (!choice) return;
      for (let parent = choice.parentElement; parent; parent = parent.parentElement)
        if (parent.tagName === 'DETAILS') parent.open = true;
      choice.focus({preventScroll:true});
      choice.click();
      choice.focus({preventScroll:true});
    },
  });
  const toolbarMode = find('[data-page-toolbar-mode]');
  toolbarMode.addEventListener('change',()=>{
    const item = pageObjects[selection];
    if (!item?.toolbar || !isEdit || busy) return;
    const next = {...draft.get('pageToolbars')};
    if (toolbarMode.value) next[item.page] = toolbarMode.value;
    else delete next[item.page];
    const modes = normalizePageToolbars(next);
    draft.commit('pageToolbars',Object.keys(modes).length ? modes : null);
    renderWork();
    syncProperties();
  });
  function cancelTopbarPreview() {
    draft.cancelPreview('topbarAppearance');
    draft.cancelPreview('topbarIsland');
    renderWork();
    syncProperties();
  }
  const currentTopbarSettings = () => {
    const island = draft.get('topbarIsland');
    return island?.enabled ? island.appearance : draft.get('topbarAppearance');
  };
  function updateIsland(patch,tracking=false) {
    const next = normalizeTopbarIsland({enabled:false,...draft.get('topbarIsland'),...patch});
    if (tracking) draft.preview('topbarIsland',next);
    else draft.commit('topbarIsland',next.enabled || next.appearance || next.ball ? next : null);
  }
  const topbarAppearanceEditor = createTopbarAppearanceEditor(shadow,view,{
    currentMaterial:()=>currentTopbarSettings()?.material,
    cancel:cancelTopbarPreview,
    resetPosition:()=>paint.resetIslandPosition(),
    setMode(enabled) {
      if (selection !== topbarAppearanceObject || !isEdit || busy) return;
      draft.cancelPreview('topbarAppearance');
      draft.cancelPreview('topbarIsland');
      updateIsland({enabled});
      topbarAppearanceEditor.reset();
      renderWork();
      presentEditor();
    },
    updateBall(key,value,tracking) {
      if (selection !== topbarAppearanceObject || !isEdit || busy || !draft.get('topbarIsland')?.enabled) return '';
      const ball = {...draft.get('topbarIsland').ball};
      if (value) ball[key] = value;
      else delete ball[key];
      try {
        updateIsland({ball},tracking);
        renderWork();
        syncProperties();
        return '';
      } catch(error) {
        cancelTopbarPreview();
        return error.message;
      }
    },
    update(key,value,tracking) {
      if (selection !== topbarAppearanceObject || !isEdit || busy) return '';
      const settings = {...currentTopbarSettings()};
      if (value == null) delete settings[key];
      else settings[key] = value;
      try {
        const parsed = normalizeTopbarAppearance(settings);
        const next = Object.keys(parsed).length ? parsed : null;
        if (draft.get('topbarIsland')?.enabled) updateIsland({appearance:next ?? undefined},tracking);
        else if (tracking) draft.preview('topbarAppearance',next);
        else draft.commit('topbarAppearance',next);
        renderWork();
        syncProperties();
        return '';
      } catch(error) {
        cancelTopbarPreview();
        return error.message;
      }
    },
  });
  const pageHeadEditor = createPageHeadNativeEditor(shadow,(group,key,value,tracking)=>{
    const item = pageObjects[selection];
    if (!item?.header || !isEdit || busy) return '';
    const current = draft.get('pageHeaderAppearance');
    const entry = {...current?.[item.page]};
    if (group === 'layout') entry.modifyLayout = value;
    else {
      entry.modifyLayout ??= false;
      const old = group === 'decoration' ? entry.decoration : entry.subtitle?.[group];
      const next = {...old};
      if (value === undefined) delete next[key];
      else next[key] = value;
      if (group === 'decoration') entry.decoration = next;
      else entry.subtitle = {...entry.subtitle,[group]:next};
    }
    try {
      const parsed = normalizePageHeaderAppearance({...current,[item.page]:entry});
      const next = Object.keys(parsed).length ? parsed : null;
      if (tracking) draft.preview('pageHeaderAppearance',next);
      else draft.commit('pageHeaderAppearance',next);
      renderWork();
      syncProperties();
      return '';
    } catch(error) {
      draft.cancelPreview('pageHeaderAppearance');
      renderWork();
      syncProperties();
      return error.message;
    }
  });
  const headContentEditor = createPageHeadContentEditor(shadow,{
    update(group,key,value,tracking) {
      const item = pageObjects[selection];
      const section = {homePlacement:'placement',newTitle:'title',mainImage:'image',headHeight:'geometry',headSpacing:'geometry'}[item?.group];
      if (!item?.headContent || !isEdit || busy || group !== section && !(section==='title' && group==='titleDisplay')) return '';
      const before = draft.get('pageHeadContent');
      try {
        if (group==='titleDisplay') {
          if (!['native','both','new'].includes(value)) return '';
          commitHeadContent(editPageHeadContent(before,item.page,group,value));
          return '';
        }
        const previous = before?.pages[item.page]?.[group];
        if (group === 'image' && !previous) return '';
        if (group === 'geometry' && key === 'mode' && value === 'ratio') {
          const sizing = paint.pageHeadGeometryState(item.page);
          if (!sizing?.mainImage || sizing.decoration) return '主图可用且没有可见装饰时，才能按宽高比自动计算。';
        }
        const next = {...previous};
        if (value === undefined) delete next[key];
        else next[key] = value;
        if (group === 'geometry' && key === 'height' && next.mode === undefined) next.mode = 'fixed';
        commitHeadContent(key === 'remove' ? replacePageHeadImage(before,item.page,null) : editPageHeadContent(before,item.page,group,next),tracking);
        return '';
      } catch(error) {
        draft.cancelPreview('pageHeadContent');
        renderWork();
        syncProperties();
        return error.message;
      }
    },
    choose(control) {
      const item = pageObjects[selection];
      if (item?.group !== 'mainImage' || !isEdit || busy) return;
      assetPanel.open({section:selection,head:item.page},control,'images',{imagesOnly:true,label:item.section+' / 顶部主图'});
    },
  });
  const artCrop = createArtCrop(document,shadow);
  const headSelections = new Map();
  const isHeadLayerGroup = group=>group === 'headWords' || group === 'headArt';
  const isHeadWord = layer=>layer.kind === 'text';
  const headContent = ()=>draft.get('pageHeadContent');
  const headLayers = (content,page)=>content?.pages[page]?.layers ?? [];
  const filterHeadLayers = (layers,group)=>layers.filter(layer=>isHeadWord(layer) === (group === 'headWords'));
  function headLayerGeometry(page) {
    const host = document.querySelector(PAGE_HEAD_HOSTS[page]);
    const region = host?.querySelector(':scope > [data-huijing-v2-page-head] > [data-huijing-v2-page-head-surface]');
    const width = region?.clientWidth;
    const height = headContent()?.pages[page]?.geometry?.height ?? PAGE_HEAD_IMAGE_PX;
    return width ? {width,height,ratio:width/height} : undefined;
  }
  function selectHeadLayer(id) {
    headSelections.set(selection,id);
    syncProperties();
  }
  function cancelHeadPreview() {
    draft.cancelPreview('pageHeadContent');
    renderWork();
    syncProperties();
  }
  function changeHeadLayers(transform,tracking=false) {
    const item = pageObjects[selection];
    if (!isHeadLayerGroup(item?.group) || !isEdit || busy) return '';
    const content = headContent();
    try {
      const next = transform(headLayers(content,item.page));
      if (next) commitHeadContent(editPageHeadContent(content,item.page,'layers',next),tracking);
      return '';
    } catch(error) {
      cancelHeadPreview();
      return error.message;
    }
  }
  function addHeadLayer(layer,focus) {
    const message = changeHeadLayers(layers=>[...layers,layer]);
    if (message) return message;
    selectHeadLayer(layer.id);
    focus(layer.id);
    return '';
  }
  function copyHeadLayer(id,focus) {
    const item = pageObjects[selection];
    const source = headLayers(headContent(),item.page).find(layer=>layer.id === id);
    if (!source) return '';
    const duplicate = {...source,id:uniqueId()};
    if (!isHeadWord(source)) duplicate.name = source.name.slice(0,77)+' 副本';
    return addHeadLayer(duplicate,focus);
  }
  function removeHeadLayer(id,focus) {
    const result = changeHeadLayers(layers=>layers.filter(layer=>layer.id !== id));
    if (!result) focus(headSelections.get(selection));
  }
  const headWords = createPageHeadWordsEditor(document,shadow,{
    select:selectHeadLayer,
    add() { headWords.notify(addHeadLayer(createPageHeadWord(),headWords.focus)); },
    copy(id) { headWords.notify(copyHeadLayer(id,headWords.focus)); },
    remove(id) { removeHeadLayer(id,headWords.focus); },
    edit(id,key,value,tracking) {
      return changeHeadLayers(layers=>layers.map(layer=>{
        if (layer.id !== id) return layer;
        const changed = {...layer,[key]:value};
        if (value === undefined) delete changed[key];
        return changed;
      }),tracking);
    },
  });
  function addArtworkShape(shape) {
    if (pageObjects[selection]?.group === 'headArt') {
      const layer = {...createShapeLayer(shape),side:'left',vertical:'top',x:0,y:0};
      headArtwork.notify(addHeadLayer(layer,headArtwork.focusLayer));
      return;
    }
    if (!isArt(selection)) return;
    artAction(()=>{
      const layer = createShapeLayer(shape);
      if (artAreas[selection]) Object.assign(layer,{scope:'both',side:'left',vertical:'top',x:0,y:0});
      commitArt(listArtwork(selection,artValue(selection),layers=>[...layers,layer]),layer.id);
      artEditor.focusLayer(layer.id);
    });
  }
  function shapeDestinations() {
    return [...artSections,...Object.keys(pageObjects).filter(section=>pageObjects[section].group === 'headArt')]
      .filter(section=>{
        const page = pageObjects[section]?.page;
        const layers = page ? headLayers(headContent(),page).filter(layer=>layer.kind !== 'text') : artValue(section)?.layers ?? [];
        return layers.length < ART_LIMIT;
      }).map(id=>({id,label:objects[id].section+' / '+objects[id].name}));
  }
  const headArtwork = createSendArtEditor(document,shadow,{
    select:selectHeadLayer,
    addShape:addArtworkShape,
    chooseImage(id,control) {
      const item = pageObjects[selection];
      if (item?.group !== 'headArt' || !isEdit || busy) return;
      assetPanel.open({section:selection,headArt:item.page,layer:id},control,'images',
        {imagesOnly:true,allowShapes:!id,label:id ? '更换页头装饰图片' : '添加页头装饰'});
    },
    copy(id) { headArtwork.notify(copyHeadLayer(id,headArtwork.focusLayer)); },
    remove(id) {
      removeHeadLayer(id,next=>{
        if (next) headArtwork.focusLayer(next);
        else find('[data-page-head-art-fields] [data-art-add]').focus({preventScroll:true});
      });
    },
    edit(id,key,value,tracking) {
      if (key === 'name' && tracking) return '';
      return changeHeadLayers(layers=>layers.map(layer=>layer.id === id
        ? editArtLayer(layer,key,value,headLayerGeometry(pageObjects[selection].page),{head:true}) : layer),tracking);
    },
    cancelPreview:cancelHeadPreview,
    async crop(id,control) {
      const current = draft, section = selection;
      const page = pageObjects[section]?.page;
      const before = headContent();
      const layer = headLayers(before,page).find(item=>item.id === id && item.kind === 'image');
      if (!layer) return;
      const asset = before.images[layer.asset];
      const active = ()=>opened && mounted && isEdit && !busy && draft === current && selection === section && headSelections.get(section) === id;
      headArtwork.notify();
      try {
        const result = await artCrop.open(asset.image);
        if (!result || !active() || headContent() !== before) return;
        const {content} = putPageHeadArtImage(before,page,{name:asset.name,image:result.image},result.ratio,id);
        commitHeadContent(content);
      } catch(error) {
        if (active()) headArtwork.notify(error.message);
      } finally {
        if (active() && control.getClientRects().length) control.focus({preventScroll:true});
      }
    },
  },{head:true});
  const artEditor = createSendArtEditor(document,shadow,{
    select(id) { selectedArtwork[selection] = id; presentEditor(); },
    addShape:addArtworkShape,
    chooseImage(id,control) {
      const example = selection === 'avatarArt' ? readingTutorialImage('banner','仰脸小猫横幅') :
        selection === 'avatarAttached' ? readingTutorialImage('frame','花窗相框') : {};
      assetPanel.open({section:selection,layer:id,...example},control,'images',{imagesOnly:true,allowShapes:!id,label:id ? '更换装饰图片' : '添加装饰'});
    },
    uploadImage(control) {
      if (selection !== 'avatarArt' || !isEdit || busy) return;
      assetPanel.openUpload({section:'avatarArt',layer:null},control,'头像区 / 上传并插入');
    },
    copy(id) {
      artAction(()=>{
        const current = artValue(selection);
        const layer = current?.layers.find(item=>item.id === id);
        if (!layer) return;
        const duplicate = {...layer,id:uniqueId(),name:layer.name.slice(0,77)+' 副本'};
        const copied = selection === 'avatarAttached' ? {oldId:id,newId:duplicate.id} : undefined;
        commitArt(listArtwork(selection,current,layers=>[...layers,duplicate]),duplicate.id,false,{copied});
        artEditor.focusLayer(duplicate.id);
      });
    },
    remove(id) {
      artAction(()=>{
        const current = artValue(selection);
        const index = current?.layers.findIndex(layer=>layer.id === id) ?? -1;
        if (index < 0) return;
        const next = listArtwork(selection,current,layers=>layers.filter(layer=>layer.id !== id));
        const nextId = next?.layers[Math.min(index,next.layers.length-1)]?.id ?? '';
        commitArt(next,nextId);
        if (nextId) artEditor.focusLayer(nextId);
        else find('[data-art-add]').focus({preventScroll:true});
      });
    },
    move(id,direction,target) {
      artAction(()=>{
        const current = artValue(selection);
        if (selection === 'avatarAttached') {
          const scene = avatarDraftValue('avatarDecor')?.attached;
          if (!scene) return;
          const editableOrder = scene.order.filter(key=>!scene.layers.some(layer=>layer.id === key && isFloralFrame(layer)));
          const moved = moveAttached(editableOrder,id,direction,target);
          const order = scene.order.map(key=>editableOrder.includes(key) ? moved.shift() : key);
          commitArt(current,id,false,{order});
        } else commitArt(listArtwork(selection,current,layers=>moveArtLayer(layers,id,direction)),id);
        artEditor.focusLayer(id);
      });
    },
    edit(id,key,value,tracking) {
      try {
        const current = artValue(selection);
        const layer = current?.layers.find(item=>item.id === id);
        if (!layer) return '';
        if (key === 'name' && tracking) return '';
        const attached = selection === 'avatarAttached' ? avatarDraftValue('avatarDecor')?.attached : null;
        const displayed = attached ? attachedForRole(attached,layer,attachedRole(layer)) : layer;
        const edited = editArtLayer(displayed,key,value,artGeometry(selection),artOptions(selection));
        const change = attached ? preserveAttachedEdit(layer,displayed,edited) : {layer:edited,changed:[]};
        const next = listArtwork(selection,current,layers=>layers.map(item=>item.id === id ? change.layer : item));
        commitArt(next,id,tracking,{override:{id,keys:change.changed}});
      } catch(error) { return error.message; }
      return '';
    },
    cancelPreview() {
      draft.cancelPreview(inAvatar(selection) ? avatarDecorSection() : selection);
      renderWork();
      syncProperties();
    },
    async crop(id,control) {
      const current = draft, section = selection;
      const art = artValue(section), revision = artRevision(section);
      const layer = art?.layers.find(item=>item.id === id && item.kind === 'image');
      if (!layer) return;
      const asset = art.images[layer.asset];
      artEditor.notify();
      try {
        const result = await artCrop.open(asset.image);
        if (!result || !opened || !mounted || !isEdit || busy || current !== draft || selection !== section ||
            selectedArtwork[section] !== id || artRevision(section) !== revision) return;
        const replaced = putArtImage(art,{name:asset.name,image:result.image},result.ratio,id,uniqueId,artOptions(section));
        commitArt(replaced.art,id);
      } catch(error) { if (current === draft && selection === section && selectedArtwork[section] === id) artEditor.notify(error.message); }
      finally {
        if (current === draft && selection === section && selectedArtwork[section] === id && control.getClientRects().length)
          control.focus({preventScroll:true});
      }
    },
  });
  const avatarDropGuide = find('[data-avatar-material-drop]');
  function canDropAvatarMaterial(target) {
    return opened && mounted && isEdit && !busy && responsive.matches && !workLibrary.preview && !avatarScaleConfirm.open &&
      (!target || target.section === 'avatarArt' && !target.layer && selection === 'avatarArt') &&
      (avatarDraftValue('avatarDecor')?.art?.length ?? 0) < ART_LIMIT && !!document.querySelector(AVATAR_DECOR_CARDS);
  }
  function avatarMaterialTarget(event) {
    const real = event.target.closest?.(AVATAR_DECOR_CARDS);
    if (!real || real.matches('.selected') || !real.getClientRects().length) return null;
    const box = slot.getBoundingClientRect(), {clientX,clientY} = event;
    if (clientX < box.left || clientX >= box.right || clientY < box.top || clientY >= box.bottom) return null;
    const region = avatarRegion(real,view);
    if (!region) return null;
    const point = {x:clientX-region.x,y:clientY-region.y};
    if (!pointInAvatarRegion(point,region)) return null;
    const current = draft, scale = current.get('avatarScale'), revision = artRevision('avatarArt');
    const from = selection;
    const stillMatches = ()=>{
      if (draft !== current || artRevision('avatarArt') !== revision || current.get('avatarScale') !== scale ||
          selection !== from || !real.isConnected || real.matches('.selected')) return false;
      const frame = slot.getBoundingClientRect();
      if (['x','y','width','height'].some(key=>Math.abs(frame[key]-box[key]) >= .5) ||
          clientX < frame.left || clientX >= frame.right || clientY < frame.top || clientY >= frame.bottom) return false;
      const latest = avatarRegion(real,view);
      return latest && ['x','y','width','height'].every(key=>Math.abs(latest[key]-region[key]) < .5) && pointInAvatarRegion(point,latest);
    };
    return {card:real,region,box,offsets:avatarDropOffsets(point,region,scale?.width),stillMatches};
  }
  function showAvatarMaterialTarget(target) {
    avatarDropGuide.hidden = !target;
    if (!target) return;
    const {region,box} = target;
    Object.assign(avatarDropGuide.style,{left:region.x+'px',top:region.y+'px',width:region.width+'px',height:region.height+'px'});
    const left = Math.max(0,box.left-region.x), right = Math.min(region.width,box.right-region.x);
    const top = Math.max(0,box.top-region.y), bottom = Math.min(region.height,box.bottom-region.y);
    const x = Math.max(left,Math.min(right,region.notch?.x ?? right));
    const y = Math.max(top,Math.min(bottom,region.notch?.y ?? bottom));
    avatarDropGuide.style.clipPath = `polygon(${left}px ${top}px,${right}px ${top}px,${right}px ${y}px,${x}px ${y}px,${x}px ${bottom}px,${left}px ${bottom}px)`;
  }
  async function placeAvatarMaterial(drop,asset,valid) {
    const active = ()=>valid() && canDropAvatarMaterial() && drop.stillMatches();
    if (!active()) return false;
    const current = artValue('avatarArt');
    let layer, result;
    if (asset.kind==='shape') {
      layer = {...createShapeLayer(asset.id),scope:'both',...drop.offsets};
      result = listArtwork('avatarArt',current,layers=>[...layers,layer]);
    } else if (asset.kind==='image') {
      const info = await inspectImageBlob(dataUrlToBlob(asset.image));
      if (!active()) return false;
      const added = putArtImage(current,asset,info.width/info.height,undefined,uniqueId,artOptions('avatarArt'));
      layer = {...added.layer,...drop.offsets};
      result = listArtwork('avatarArt',added.art,layers=>layers.map(item=>item.id===layer.id ? layer : item));
    } else return false;
    const decor = updateAvatarDecor(avatarDraftValue('avatarDecor'),'art',result.layers,!!draft.get('avatarScale'));
    commitAvatarDecor(decor,false,result.images);
    selectedArtwork.avatarArt = layer.id;
    renderWork();
    return {afterClose() {
      selectObject('avatarArt',paint.avatarDecor.layer(layer.id,drop.card));
      artEditor.focusLayer(layer.id);
    }};
  }
  const assetPanel = createAssetPanel(document,shadow,{
    canBatch:()=>responsive.matches && workbench.dataset.workbenchSkin === 'bird',
    canPlaceShape:()=>isEdit && !busy,
    shapeDestinations,
    preferredShapeDestination:()=>selection,
    canDrop:canDropAvatarMaterial,
    dropTarget:avatarMaterialTarget,
    showDrop:showAvatarMaterialTarget,
    onFontsChanged:refreshFontChoices,
    async choose(target,asset,valid) {
      if (target?.avatarDrop) return placeAvatarMaterial(target.avatarDrop,asset,valid);
      const section = target?.section;
      if (asset.kind === 'shape') {
        const destination = target.shapeSection || section;
        const current = draft;
        const active = ()=>opened && mounted && isEdit && !busy && draft === current && (target.shapeSection || selection === section);
        if (!active() || !valid() || target.layer || !shapeDestinations().some(item=>item.id === destination)) return false;
        return {afterClose() {
          if (!active()) return;
          selectObject(destination);
          if (pageObjects[destination]) void preview.openPage(pageObjects[destination].page);
          addArtworkShape(asset.id);
        }};
      }
      if (target?.messageAction) {
        const {messageAction:id,role} = target, current = draft, before = current.get('messageButtons');
        const active = ()=>opened && mounted && isEdit && !busy && selection === section && draft === current &&
          current.get('messageButtons') === before && selectedMessageRole() === role && before?.roles?.[role]?.[id]?.mode === 'material';
        if (!active()) return false;
        if (asset.kind === 'image') await verifyWorkImages({images:{candidate:asset}});
        if (!valid() || !active()) return false;
        commitMessageButtons(replaceMessageButton(before,role,id,asset));
        return true;
      }
      if (target?.swipeSide) {
        const side = target.swipeSide, current = draft, before = current.get('swipeButtons');
        const active = ()=>opened && mounted && isEdit && !busy && selection === section && draft === current &&
          current.get('swipeButtons') === before && objects[selection]?.swipeSide === side && before?.style?.[side]?.mode === 'material';
        if (!active()) return false;
        if (asset.kind === 'image') await verifyWorkImages({images:{candidate:asset}});
        if (!valid() || !active()) return false;
        commitSwipeButtons(replaceSwipeButton(before,side,asset));
        return true;
      }
      if (target?.reasoningAction) {
        const id = target.reasoningAction, current = draft, before = current.get('reasoningActions');
        const active = ()=>opened && mounted && isEdit && !busy && selection === section && draft === current &&
          current.get('reasoningActions') === before && reasoningActionsEditor.replacing(id);
        if (!active()) return false;
        if (asset.kind === 'image') await verifyWorkImages({images:{candidate:asset}});
        if (!valid() || !active()) return false;
        commitReasoningActions(replaceReasoningActionIcon(before,id,asset),id);
        return true;
      }
      if (target?.bodyArtSlot) {
        const current = draft, before = current.get('bodyPanel');
        const active = ()=>opened && mounted && isEdit && !busy && selection === 'body' && draft === current &&
          current.get('bodyPanel') === before && before?.enabled;
        if (!active() || asset.kind !== 'image') return false;
        await verifyWorkImages({images:{candidate:asset}});
        if (!valid() || !active()) return false;
        commitBodyPanelArt(replaceBodyPanelArt(before.artwork,target.bodyArtSlot,asset));
        return true;
      }
      if (target?.reasoningImage) {
        const current = draft, before = current.get('reasoningStyle');
        const active = ()=>opened && mounted && isEdit && !busy && selection === section && draft === current &&
          current.get('reasoningStyle') === before && before?.title?.background?.mode === 'image';
        if (!active() || asset.kind !== 'image') return false;
        await verifyWorkImages({images:{candidate:asset}});
        if (!valid() || !active()) return false;
        commitReasoning(replaceReasoningImage(before,asset));
        return true;
      }
      if (target?.maskRole) {
        const current = draft, scale = draft.get('avatarScale'), before = avatarDraftValue('avatarPhoto');
        const targetRole = before?.mode === 'separate' ? avatarRole : 'common';
        const active = ()=>opened && mounted && isEdit && !busy && selection === section && draft === current &&
          draft.get('avatarScale') === scale && avatarDraftValue('avatarPhoto') === before &&
          (before?.mode !== 'separate' || avatarRole === targetRole);
        if (!active() || asset.kind !== 'image' || target.maskRole !== targetRole || before?.[targetRole]?.framing?.mask?.kind !== 'custom') return false;
        const image = await prepareAvatarMask(dataUrlToBlob(asset.image),()=>valid() && active());
        if (!image || !valid() || !active()) return false;
        const id = Object.entries(draft.get('avatarMaskAssets')?.images ?? {}).find(([,entry])=>entry.image === image)?.[0] ?? uniqueId();
        const error = applyAvatarEdit(section,'maskAsset',id,false,{[id]:{name:asset.name,image}});
        if (error) throw Error(error);
        return true;
      }
      if (target?.wallpaper) {
        const active = ()=>opened && mounted && isEdit && !busy && selection === section && draft.get('chatWallpaper')?.mode === 'image';
        if (!active() || asset.kind !== 'image') return false;
        const current = draft, before = current.get('chatWallpaper');
        await verifyWorkImages({images:{candidate:asset}});
        if (!valid() || !active() || draft !== current || current.get('chatWallpaper') !== before) return false;
        const next = replaceChatWallpaper(before,asset);
        validateImageBudget('chatWallpaper',next);
        draft.commit('chatWallpaper',next);
        renderWork();
        syncProperties();
        return true;
      }
      if (target?.topIcon) {
        const active = ()=>opened && mounted && isEdit && !busy && selection === section && objects[selection]?.topIconPage === target.topIcon &&
          (pendingIcon === section || !!draft.get('topIcons')?.buttons[target.topIcon]);
        if (!active()) return false;
        const current = draft, before = current.get('topIcons');
        if (asset.kind === 'image') await verifyWorkImages({images:{candidate:asset}});
        if (!valid() || !active() || draft !== current || current.get('topIcons') !== before) return false;
        commitTopIcon(target.topIcon,asset);
        return true;
      }
      if (target?.worldEntry) {
        const active = ()=>opened && mounted && isEdit && !busy && selection === section;
        if (!active() || asset.kind !== 'image') return false;
        const current = draft, before = current.get('worldEntries');
        if (before?.card?.image?.mode !== 'image') return false;
        await verifyWorkImages({images:{candidate:asset}});
        if (!valid() || !active() || draft !== current || current.get('worldEntries') !== before) return false;
        commitWorldEntries(replaceWorldEntryImage(before,asset));
        return true;
      }
      if (target?.headArt) {
        const isActive = ()=>opened && mounted && isEdit && !busy && selection === section && (!target.layer || headSelections.get(section) === target.layer);
        if (!isActive() || asset.kind !== 'image') return false;
        const current = draft, before = headContent();
        await verifyWorkImages({images:{candidate:asset}});
        const info = await inspectImageBlob(dataUrlToBlob(asset.image));
        if (!valid() || !isActive() || draft !== current || headContent() !== before) return false;
        const {content,layer} = putPageHeadArtImage(before,target.headArt,asset,info.width/info.height,target.layer);
        commitHeadContent(content);
        selectHeadLayer(layer.id);
        return true;
      }
      if (target?.head) {
        if (!opened || !mounted || !isEdit || busy || selection !== section || asset.kind !== 'image') return false;
        const current = draft;
        const previous = current.get('pageHeadContent');
        await verifyWorkImages({images:{candidate:asset}});
        if (!valid() || !opened || !mounted || !isEdit || busy || selection !== section || draft !== current ||
            previous !== current.get('pageHeadContent')) return false;
        commitHeadContent(replacePageHeadImage(previous,target.head,asset));
        return true;
      }
      if (target?.page) {
        if (!opened || !mounted || !isEdit || busy || selection !== section || asset.kind !== 'image') return false;
        const current = draft;
        const previous = current.get('pageSurfaces');
        const entry = previous?.pages[target.page];
        const image = target.settingsPanel ? entry?.section?.image : entry?.image;
        if (image?.mode !== 'image') return false;
        await verifyWorkImages({images:{candidate:asset}});
        if (!valid() || !opened || !mounted || !isEdit || busy || selection !== section || draft !== current ||
            previous !== current.get('pageSurfaces')) return false;
        commitPageSurfaces(target.settingsPanel ? replaceSettingsPanelImage(previous,asset) : replacePageImage(previous,target.page,asset));
        return true;
      }
      if (target?.floralFrame) {
        const current = draft, previous = avatarDraftValue('avatarDecor'), frame = floralFrame();
        const active = ()=>opened && mounted && isEdit && !busy && draft === current && selection === 'avatarFraming' &&
          avatarDraftValue('avatarDecor') === previous && (frame || tutorialReturn?.phoneReading);
        if (!active() || asset.kind !== 'image') return false;
        const info = await inspectImageBlob(dataUrlToBlob(asset.image));
        if (!valid() || !active()) return false;
        const images = draft.get('avatarDecorAssets')?.images ?? {};
        const imageId = Object.keys(images).find(id=>images[id].image === asset.image) ?? uniqueId();
        const layer = frame ? {...frame,asset:imageId,visible:true} : {
          id:'mobile-floral-avatar-frame',name:'花窗相框',scope:'both',kind:'image',asset:imageId,
          side:'left',vertical:'top',x:0,y:0,width:100,widthUnit:'percent',rotation:0,offsetUnit:'px',opacity:100,cover:false,
          imageSizing:{mode:'manual',fit:'fill',height:100,heightUnit:'percent',ratio:info.width/info.height,
            lockRatio:false,driver:'width',focalX:50,focalY:50},
        };
        if (frame?.imageSizing.lockRatio) layer.imageSizing = {...frame.imageSizing,ratio:info.width/info.height};
        saveFloralFrame(previous,layer,{[imageId]:images[imageId] ?? {name:asset.name,image:asset.image}});
        return true;
      }
      if (isArt(section)) {
        if (!opened || !mounted || !isEdit || busy || selection !== section || asset.kind !== 'image') return false;
        const current = draft;
        const before = artValue(section), revision = artRevision(section);
        const info = await inspectImageBlob(dataUrlToBlob(asset.image));
        if (!valid() || selection !== section || draft !== current || artRevision(section) !== revision ||
            target.layer && selectedArtwork[section] !== target.layer) return false;
        const {art,layer} = putArtImage(before,asset,info.width/info.height,target.layer,uniqueId,artOptions(section));
        commitArt(art,layer.id);
        return true;
      }
      if (!opened || !mounted || !isEdit || busy || selection !== target) return false;
      commitSendIcon(asset);
      return true;
    },
    onOpen({fullscreen}={}) {
      if (!fullscreen) {
        workLibrary.close();
        positionTools.close();
        mobile.show('inspector');
        environment.close();
        closeLayers();
        find('[data-properties]').hidden = find('[data-no-selection]').hidden = true;
      }
      libraryButton.setAttribute('aria-pressed','true');
    },
    onClose() {
      libraryButton.setAttribute('aria-pressed','false');
      presentEditor();
    },
  });

  const getLayerValue = section=>draft.get(section);
  function layerMoveBudget() {
    let used;
    return (extra,limit)=>{
      used ??= imageSections.flatMap(key=>Object.values(draft.get(key)?.images ?? {}))
        .reduce((sum,asset)=>sum+imageBytes(asset.image),0);
      return used+extra <= limit;
    };
  }
  const layers = createLayerPanel(document,shadow,{
    editing:()=>isEdit && !busy,
    rows:group=>layerRows(group,getLayerValue,avatarDraftValue('avatarDecor'),avatarDraftValue('metadata')).map(part=>({...part,
      rows:part.rows.map(entry=>group === 'avatarAttached' && entry.id === floralFrame()?.id
        ? {...entry,object:'avatarFraming',kind:'头像框'} : entry)})),
    targets:(group,entry)=>layerMoveTargets(group,entry,getLayerValue,layerMoveBudget()),
    move(group,entry,target) {
      const changes = moveLayerToGroup(group,entry,target,getLayerValue,{hasImageSpace:layerMoveBudget()});
      const overrides = {...draft.snapshot(),...changes};
      for (const key of Object.keys(changes)) if (overrides[key] === null) delete overrides[key];
      const parsed = normalizeWork({name:DEFAULT_WORK_NAME,overrides});
      draft.commitChanges(Object.fromEntries(Object.keys(changes).map(key=>[key,parsed.overrides[key] ?? null])));
      renderWork();
      presentEditor();
    },
    change(group,entry,action) {
      const change = editLayerGroup(group,entry,action,getLayerValue,avatarDraftValue('avatarDecor'));
      if (!change) return;
      const {key,value} = change;
      if (key === 'avatarDecor') commitAvatarDecor(normalizeAvatarDecor(value,!!draft.get('avatarScale')));
      else {
        const overrides = {...draft.snapshot(),[key]:value};
        if (value === null) delete overrides[key];
        const parsed = normalizeWork({name:DEFAULT_WORK_NAME,overrides});
        draft.commit(key,parsed.overrides[key] ?? null);
      }
      renderWork();
      presentEditor();
    },
    select(entry) {
      const id = entry.object;
      if (entry.id) {
        if (isArt(id)) selectedArtwork[id] = entry.id;
        if (Object.hasOwn(selectedText,id)) selectedText[id] = entry.id;
        if (isHeadLayerGroup(pageObjects[id]?.group)) headSelections.set(id,entry.id);
      }
      selectObject(id);
      if (pageObjects[id]) void preview.openPage(pageObjects[id].page);
      find('[data-property-heading]').focus({preventScroll:true});
    },
    moveTogether:beginAvatarMoveTogether,
    close(restore) { closeLayers(restore);presentEditor(); },
  });
  function closeLayers(restore=false) {
    const active = layers.active;
    layers.close(restore);
    layersButton.setAttribute('aria-pressed','false');
    if (active && mobile.section === 'layers') mobile.show('inspector');
  }
  function openLayers(group,control) {
    if (busy) return;
    workLibrary.close();
    positionTools.close();
    environment.close();
    assetPanel.close();
    artCrop.close();
    mobile.show('layers');
    layers.open(group,control);
    layersButton.setAttribute('aria-pressed','true');
    presentEditor();
  }

  const fieldEffectBox = find('[data-shared-fields-effect]');
  const fieldEffectView = find('[data-shared-fields-view]');
  const fieldEffectStatus = find('[data-shared-fields-effect-status]');
  const fieldHelp = find('#shared-fields-help');
  const fieldHelpForProperty = find('[data-shared-fields-info="property"]');
  let fieldEffectRun=0, fieldEffectPending=false, fieldEffectMissing=false, fieldEffectPage='', fieldHelpTrigger;
  for (const button of shadow.querySelectorAll('[data-shared-fields-info]')) button.addEventListener('click',()=>{
    if (fieldHelp.open) return;
    fieldHelpTrigger=button;
    fieldHelp.showModal();
  });
  fieldHelp.addEventListener('close',()=>{
    if (opened && fieldHelpTrigger?.getClientRects().length) fieldHelpTrigger.focus({preventScroll:true});
    fieldHelpTrigger=null;
  });
  fieldHelp.addEventListener('keydown',event=>{if (event.key === 'Escape' && !event.isComposing) event.stopPropagation();});
  const preview = createTavernPreview(document,{
    avatarRole:()=>avatarDraftValue('avatarPhoto')?.mode === 'separate' ? avatarRole : null,
    onSelect: (id,node) => {
      const selectedId = id === 'input' ? inputSelection : id;
      const isOperation = ['extensionManager','regexEditor','operationNotices'].includes(selectedId);
      if (isOperation) {
        const entry = choices.find(choice=>choice.dataset.object === selectedId);
        for (let group=entry?.parentElement; group; group=group.parentElement)
          if (group.matches('details')) group.open=true;
        selectObject(selectedId,node);
        if (!mobile.active) entry?.scrollIntoView({block:'nearest',inline:'nearest'});
      } else selectObject(selectedId,node);
    },
    statsRole:()=>selectedStatsRole() === 'common' ? undefined : selectedStatsRole(),
    onTargetsChange: () => syncProperties(),
    onFieldExampleHidden:()=>clearFieldEffect('示例控件已收起，可以重新查看效果。'),
    artLayer:()=>paint.art.layer(selectedArtwork.sendArt),
    scopedArtLayer:section=>selectedArtwork[section],
    footerArtAt:event=>paint.footer.pick(event),
    cardArtAt:event=>paint.cardArt.pick(event),
    reasoningArtAt:event=>paint.reasoningArt.pick(event),
    artAt:event=>paint.art.layer(paint.art.pick(event)),
    footerEntry:()=>selectedText.footerText,
    avatarTextEntry:()=>selectedText.avatarText,
    avatarDecorAt:event=>paint.avatarDecor.pick(event),
    avatarAttachedAt:(event,onPhoto)=>paint.avatarAttached.pick(event,onPhoto),
    isAvatarFrameLayer:id=>id === floralFrame()?.id,
    metadataRole:()=>avatarDraftValue('metadata')?.mode === 'separate' ? metadataRole : null,
    metadataCaptionAt:event=>paint.metadata.pickCaption(event),
  });
  function presentFieldEffect(message='') {
    fieldEffectView.textContent=fieldEffectPending || fieldEffectPage ? '取消查看' : '查看效果';
    fieldEffectStatus.textContent=message;
  }
  function clearFieldEffect(message) {
    fieldEffectRun++;
    fieldEffectPending=false;
    fieldEffectMissing=false;
    fieldEffectPage='';
    preview.clearFieldExample();
    presentFieldEffect(message);
  }
  const usesSharedFields = id=>draft?.current('pageAppearance')?.[id]?.fields?.mode !== 'custom';
  fieldEffectView.addEventListener('click',async()=>{
    if (selection !== 'sharedFields' || !mounted || !responsive.matches || busy || workLibrary.preview) return;
    if (fieldEffectPage || fieldEffectPending) { clearFieldEffect(); return; }
    const run=++fieldEffectRun;
    fieldEffectPending=true;
    fieldEffectMissing=false;
    presentFieldEffect('正在查找沿用共用外观的控件…');
    const stillActive=()=>run===fieldEffectRun && mounted && responsive.matches && selection==='sharedFields';
    const pageIds=Object.keys(TAVERN_PAGES);
    const alreadyOpen=pageIds.filter(tutorialPageOpen);
    const independent=alreadyOpen.find(id=>!usesSharedFields(id)) ?? (!alreadyOpen.some(usesSharedFields) && !usesSharedFields('presets') ? 'presets' : null);
    const candidates=[...new Set([...alreadyOpen,'presets','settings',...pageIds])];
    for (const id of candidates) {
      if (!usesSharedFields(id) || !document.querySelector(TAVERN_PAGES[id].root) || !document.querySelector(TAVERN_PAGES[id].opener)) continue;
      const wasOpen=tutorialPageOpen(id);
      if (!wasOpen) {
        if (tutorialReturn?.basic) tutorialReturn.fieldEffectPage=id;
        await preview.openPage(id);
      }
      if (!stillActive()) return;
      if (!usesSharedFields(id) || !preview.showPageFieldExample(id)) {
        if (!wasOpen && tutorialPageOpen(id)) await preview.closePage(id);
        if (!stillActive()) return;
        continue;
      }
      fieldEffectPending=false;
      fieldEffectPage=id;
      const skipped=independent ? `「${TAVERN_PAGES[independent].name}」页已独立设置。` : '';
      presentFieldEffect(`${skipped}已在「${TAVERN_PAGES[id].name}」页标出示例控件。`);
      return;
    }
    const skipped=independent ? `「${TAVERN_PAGES[independent].name}」页已独立设置。` : '';
    clearFieldEffect(`${skipped}暂未找到可标出的共用控件。仍可修改颜色。`);
    fieldEffectMissing=true;
  });
  const resizeObserver = new view.ResizeObserver(updateLayout);
  let wallpaperTarget;
  const wallpaperObserver = new view.ResizeObserver(syncWallpaperOpening);
  function syncWallpaperOpening() {
    if (!mounted || !wallpaperTarget) return;
    const showBackground = workbench.hasAttribute('data-workbench-show-tavern-background');
    const opening = chatWallpaperOpening(workbench.getBoundingClientRect(),(showBackground ? previewStage : wallpaperTarget).getBoundingClientRect());
    if (opening && workbench.style.getPropertyValue('--huijing-v2-chat-opening') !== opening)
      workbench.style.setProperty('--huijing-v2-chat-opening',opening);
    workbench.toggleAttribute('data-chat-opening',!!opening);
  }
  function stopWallpaperOpening() {
    wallpaperObserver.disconnect();
    wallpaperTarget = null;
    workbench.removeAttribute('data-chat-opening');
    workbench.style.removeProperty('--huijing-v2-chat-opening');
  }
  let positionFrame = '';
  function updateLayout() {
    if (!mounted) return;
    const {left,top,width,height} = slot.getBoundingClientRect();
    const frame = [left,top,width,height].join('/');
    if (positionTools.dragging && frame !== positionFrame) positionTools.close();
    positionFrame = frame;
    positionTools.refresh();
    const readout = find('[data-preview-width]'), label = width > 0 ? Math.round(width)+' px' : '';
    if (readout.textContent !== label) readout.textContent = label;
    preview.layout({left,top,width,height});
    const pageGlassChanged = paint.layout(width,{left,top,width,height});
    syncWallpaperOpening();
    if (isArt(selection) || selection === topbarAppearanceObject ||
        pageGlassChanged && (pageObjects[selection]?.group === 'glass' || selection === 'homeRecentMaterial')) syncProperties();
  }
  function syncProperties() {
    if (!mounted) return;
    syncWorkStatus();
    if (fieldEffectPage && !usesSharedFields(fieldEffectPage))
      clearFieldEffect(`「${TAVERN_PAGES[fieldEffectPage].name}」页已独立设置，可以重新查看共用效果。`);
    fieldHelpForProperty.hidden=selection !== 'sharedFields';
    fieldEffectBox.hidden=selection !== 'sharedFields' || !responsive.matches;
    fieldEffectView.disabled=busy || !!workLibrary.preview;
    assetPanel.syncDrag();
    undo.disabled = busy || !!workLibrary.preview || !isEdit || !draft.canUndo;
    positionTools.refresh();
    layers.present();
    syncFontChoices();
    if (!fontFeedbackQueued) {
      fontFeedbackQueued = true;
      queueMicrotask(syncFontFeedback);
    }
    const item = objects[selection];
    if (!item) return;
    const editing = isEdit;
    const available = ['extensionManager','regexEditor','operationNotices'].includes(selection) || selection === 'sharedFields' || selection === 'sharedButtons' || selection === 'sharedDeleteButtons' || selection === 'sharedPanel' || selection === 'sharedText' || selection === 'sharedGlass' || selection === 'chatWidth' || selection === 'metadataScope' || selection === 'metadataLayout' && !!paint.metadata.geometry(metadataRole,'header') || preview.available(selection);
    operationAppearance.present(selection,draft.current(selection),editing && !busy && !workLibrary.preview);
    const chosen = isArt(selection) ? artValue(selection,true) : selection === 'avatarText' ? avatarDraftValue('avatarDecor',true)?.text : draft.current(selection);
    reasoningEditor.present(reasoningSection(),draft.current('reasoningStyle'),editing && !busy,paint.reasoningImageStatus(),draft.current('reasoning'));
    reasoningActionsEditor.present(selection === 'reasoningActions',draft.current('reasoningActions'),editing && !busy,paint.reasoningActionIconStatus);
    swipeGroupEditor.present(selection === 'swipeGroup',draft.current('swipeGroup'),editing && !busy);
    swipeButtonsEditor.present(item.swipeSide,draft.current('swipeButtons'),editing && !busy,paint.swipeButtonIconStatus);
    swipeCounterEditor.present(selection === 'swipeCounter',draft.current('swipeCounter'),editing && !busy);
    messageButtonsEditor.present(selection === 'messageButtons',draft.current('messageButtons'),selectedMessageRole(),editing && !busy,paint.messageButtonIconStatus);
    statsEditor.present(statsItem(),draft.current('nativeStats'),selectedStatsRole(),editing && !busy);
    if (selection === 'body') bodyTextEditor.present(draft.current('bodyText'),draft.current('bodyPanel'),editing && !busy);
    const current = item.storesColor ? chosen ?? plainHex(paint.readColor(selection,preview.targetFor(selection))) : '';
    hex.disabled = picker.disabled = !editing;
    if (selection === 'input') {
      copyEnabled.value = chosen?.enabled ? 'on' : 'off';
      find('[data-copy-extra]').hidden = !chosen?.enabled;
      for (const [control,key] of [[copy,'idle'],[copyGenerating,'generating'],[copyColor,'color'],[copySize,'size']]) {
        control.disabled = !editing;
        if (shadow.activeElement !== control) control.value = chosen?.[key] ?? '';
      }
      copyEnabled.disabled = copyPicker.disabled = !editing;
      copyPicker.value = chosen?.color || plainHex(paint.readInputColor()) || '#000000';
    }
    inherit.disabled = !editing || draft.get(selection) === null;
    if (shadow.activeElement !== hex) hex.value = current;
    if (editColor(current)) picker.value = current;
    const scope = find('[data-scope-message]');
    const message = !available ? item.absent : selection === 'body' ? '适用于这个作品的所有消息正文。'
      : selection === 'input' ? '输入框为空时显示，断线或出现特殊状态时，沿用酒馆自己的提示文案。' : '';
    scope.hidden = !message;
    if (scope.textContent !== message) scope.textContent = message;
    if (['avatarArea','avatarPhoto','avatarFraming'].includes(selection)) {
      const frame = selection === 'avatarFraming' ? floralFrame() : null;
      floralFrameControls.hidden = !frame && !(selection === 'avatarFraming' && tutorialReturn?.phoneReading);
      find('[data-avatar-floral-visibility]').hidden = !frame;
      floralFrameVisible.value = frame?.visible === false ? 'off' : 'on';
      floralFrameVisible.disabled = floralFrameChoose.disabled = !editing || busy;
      floralFrameChoose.textContent = frame ? '更换相框图片' : '添加花窗相框';
      avatarEditors.present(selection,avatarDraftValue(selection === 'avatarFraming' ? 'avatarPhoto' : selection,true),avatarRole,editing && !busy,
        draft.current('avatarScale'),selection === 'avatarArea' ? avatarScaleReference() : 0,draft.get('avatarMaskAssets')?.images);
      status.textContent = '';
      return;
    }
    if (['metadataScope','metadataName','metadataTime','metadataLayout'].includes(selection)) {
      metadataEditor.present(selection,avatarDraftValue('metadata',true),metadataRole,editing && !busy,!!draft.get('avatarScale'),avatarDraftValue('avatarDecor',true)?.text);
      status.textContent = '';
      return;
    }
    if (selection === 'chatWallpaper') {
      const showAsset = chosen?.mode === 'image';
      const asset = chosen?.images?.[chosen.asset];
      const feedback = find('[data-wallpaper-status]');
      wallpaperMode.disabled = wallpaperChoose.disabled = wallpaperColor.disabled = !editing || busy;
      wallpaperMode.value = chosen?.mode ?? 'native';
      const currentWeather=chosen?.weather??{kind:'none'};
      weatherKind.disabled=!editing||busy;
      weatherKind.value=currentWeather.kind;
      for(const [key,input] of Object.entries(weatherFields)){
        input.disabled=weatherKind.disabled;
        input.parentElement.hidden=currentWeather.kind==='none';
        input.value=currentWeather[key]??(key==='density'?50:100);
        input.nextElementSibling.textContent=input.value+'%';
      }
      const densityLabel=weatherDensityLabel(currentWeather.kind);
      weatherFields.density.previousElementSibling.textContent=densityLabel;
      weatherFields.density.setAttribute('aria-label',densityLabel);
      find('[data-wallpaper-color-row]').hidden = chosen?.mode !== 'solid';
      wallpaperColor.value = chosen?.color ?? CHAT_SOLID_DEFAULT;
      find('[data-wallpaper-choice]').hidden = !showAsset;
      find('[data-wallpaper-name]').textContent = asset?.name ?? '方案壁纸';
      wallpaperChoose.textContent = asset ? '更换图片' : '选择图片';
      const state = paint.wallpaperStatus();
      feedback.hidden = !showAsset || !asset || !['loading','failed'].includes(state);
      feedback.textContent = state === 'failed' ? '图片加载失败，当前使用酒馆背景。' : '正在读取图片。';
      status.textContent = '';
      return;
    }
    if (item.homeNative) {
      homeNativeEditor.present(selection,draft.current('homeNative')?.[selection],editing && !busy);
      if (!item.storesColor) {
        status.textContent = '';
        return;
      }
    }
    if (item.page) {
      if (item.toolbar) {
        toolbarMode.value = draft.current('pageToolbars')?.[item.page] ?? '';
        toolbarMode.disabled = !editing || busy;
        find('[data-page-toolbar-label]').textContent = item.name;
        find('[data-page-toolbar-description]').textContent = item.page === 'characters'
          ? '角色页较窄时，操作按钮、排序与搜索、收藏与标签按区排列。'
          : '扩展页较窄时，更新通知单独一行，管理和安装按钮等宽排列。';
        status.textContent = '';
        return;
      }
      if (item.settingsPanels) {
        const surfaces = draft.current('pageSurfaces');
        settingsPanelsEditor.present(surfaces?.pages.settings?.section,surfaces?.images,editing && !busy);
        status.textContent = '';
        return;
      }
      if (item.presetContent) {
        presetContentEditor.present(item.group,draft.current('presetContent'),editing && !busy);
        status.textContent = '';
        return;
      }
      if (item.worldEntry) {
        const settings = draft.current('worldEntries');
        if (worldEntryDetailGroups[item.group]) worldEntryDetailsEditor.present(item.group,settings,editing && !busy);
        else worldEntriesEditor.present(item.group,settings,editing && !busy);
        status.textContent = '';
        return;
      }
      if (item.headContent) {
        const content = draft.current('pageHeadContent');
        if (isHeadLayerGroup(item.group)) {
          const layers = filterHeadLayers(headLayers(content,item.page),item.group);
          const last = headSelections.get(selection);
          const id = layers.some(layer=>layer.id === last) ? last : layers.at(-1)?.id;
          headSelections.set(selection,id);
          if (item.group === 'headWords') headWords.present(layers,id,editing && !busy);
          else headArtwork.present({layers},id,editing && !busy,headLayerGeometry(item.page));
        } else headContentEditor.present(item,content?.pages[item.page],content?.images,editing && !busy,
          paint.pageHeadGeometryState(item.page),paint.pageHeadPrimaryHidden(item.page));
        status.textContent = '';
        return;
      }
      if (item.header) {
        pageHeadEditor.present(item,draft.current('pageHeaderAppearance')?.[item.page],editing && !busy,paint.pageHeadPrimaryHidden(item.page));
        status.textContent = '';
        return;
      }
      const surfaces = draft.current('pageSurfaces');
      const entry = surfaces?.pages[item.page];
      const sharedGlass = draft.current('sharedGlass');
      const editable = editing && !busy;
      const switched = pageAppearanceEditor.present(item,draft.current('pageAppearance')?.[item.page]?.[item.group],editable,
        usesPageGlass(entry?.material,sharedGlass),draft.current('pageAppearance')?.settings?.fieldShadow?.values?.shadow);
      pageSurfacesEditor.present(item.group,entry,surfaces?.images,sharedGlass,editable,switched,paint.pageLiquidAllowed());
      status.textContent = '';
      return;
    }
    if (selection === topbarAppearanceObject) {
      const island = draft.current('topbarIsland');
      const appearance = island?.enabled ? island.appearance : draft.current('topbarAppearance');
      topbarAppearanceEditor.present(appearance,draft.current('sharedGlass'),editing && !busy,paint.topbarLiquidAllowed(),island);
      status.textContent = '';
      return;
    }
    if (selection === 'homeRecentMaterial') {
      recentGlassEditor.present(draft.current('sharedGlass'),chosen,editing && !busy,false,paint.pageLiquidAllowed());
      status.textContent = '';
      return;
    }
    if (selection === 'sharedGlass' || selection === 'sendFrame') {
      glassEditor.present(draft.current('sharedGlass'),draft.current('sendMaterial'),editing && !busy);
    }
    if (selection === 'sharedFields') {
      sharedFieldsEditor.present(chosen,editing && !busy);
      status.textContent = '';
      return;
    }
    if (selection === 'sharedButtons' || selection === 'sharedDeleteButtons') {
      (selection === 'sharedButtons' ? sharedButtonsEditor : sharedDeleteEditor).present(chosen,editing && !busy);
      status.textContent = '';
      return;
    }
    if (selection === 'sharedTitles') {
      sharedTitlesEditor.present(chosen,editing && !busy);
      status.textContent = '';
      return;
    }
    if (['extensionManager','regexEditor','operationNotices'].includes(selection)) {
      status.textContent = '';
      return;
    }
    if (selection === 'sharedPanel') {
      sharedPanelEditor.present(chosen,editing && !busy);
      status.textContent = '';
      return;
    }
    if (selection === 'sharedText') {
      sharedTextEditor.present(chosen,editing && !busy);
      status.textContent = '';
      return;
    }
    if (selection === 'composer') {
      composerEditor.present(chosen,editing);
      status.textContent = '';
      return;
    }
    if (selection === 'sendFrame') {
      const material = resolveSendMaterial(draft.current('sendMaterial'),draft.current('sharedGlass'));
      sendFrameEditor.present(chosen,editing,!!material && material.type !== 'none');
      status.textContent = '';
      return;
    }
    if (isArt(selection)) {
      syncArtSelection();
      const options = artOptions(selection);
      const attached = selection === 'avatarAttached' ? avatarDraftValue('avatarDecor',true)?.attached : null;
      const display = attached && chosen ? {...chosen,layers:chosen.layers.map(layer=>attachedForRole(attached,layer,attachedRole(layer)))} : chosen;
      if (selection === 'avatarAttached') Object.assign(options,{attachedOrder:attached?.order.filter(id=>id === AVATAR_IN_ORDER || chosen?.layers.some(layer=>layer.id === id)) ?? [AVATAR_IN_ORDER],fixedPixels:!!draft.get('avatarScale')});
      if (selection === 'avatarArt') options.uploadAndInsert = true;
      artEditor.present(display,selectedArtwork[selection],editing && !busy,artGeometry(selection),options);
      status.textContent = artAreas[selection] && selectedArtwork[selection] && !available ? item.absent : '';
      return;
    }
    if (Object.hasOwn(textEditors,selection)) {
      syncTextSelection(chosen);
      textEditors[selection].present(chosen,selectedText[selection],editing && !busy);
      status.textContent = '';
      return;
    }
    if (selection === 'sharedGlass') {
      status.textContent = '';
      return;
    }
    if (selection === 'chatWidth' || selection === 'cardLayout') {
      chatLayoutEditor.present(draft.current('chatWidth'),draft.current('cardLayout'),editing && !busy);
      if (selection === 'cardLayout') {
        const shared = draft.current('sharedGlass');
        const appearance = draft.current('cardAppearance');
        cardAppearanceEditor.present(appearance,shared,editing && !busy);
        cardGlassEditor.present(shared,appearance?.material,editing && !busy);
      }
      status.textContent = '';
      return;
    }
    if (selection === 'sendTools') {
      for (const control of sendTools) {
        control.disabled = !editing;
        if (shadow.activeElement !== control) control.value = chosen?.[control.dataset.sendToolValue] ?? '';
      }
      if (!sendTools.some(control=>control.hasAttribute('aria-invalid'))) status.textContent = '';
      return;
    }
    if (isIconObject(selection)) {
      const top = item.topIconPage;
      const icons = draft.get(top ? 'topIcons' : 'sendIcons');
      const chosenIcon = icons?.buttons[top ?? selection];
      const asset = chosenIcon && (chosenIcon.kind === 'icon' ? BUILTIN_ICONS[chosenIcon.id] : icons.images[chosenIcon.id]);
      const replacing = !!chosenIcon || pendingIcon === selection;
      find('[data-send-icon-current]').textContent = asset ? '当前素材：'+asset.name : '选定素材前继续显示酒馆图标。';
      find('[data-send-icon-replacement]').hidden = !replacing;
      find('[data-icon-mode-label]').textContent = top ? '图标' : '显示方式';
      iconMode.options[0].textContent = top ? '酒馆原生图标' : '酒馆默认';
      iconMode.options[1].textContent = top ? '自定义图标' : '更换图标或图片';
      chooseIcon.textContent = top ? '从素材库选择' : asset ? '更换素材' : '选择素材';
      uploadIcon.hidden = !top;
      uploadIcon.disabled = chooseIcon.disabled = !editing || busy;
      iconMode.value = replacing ? 'replace' : 'default';
      iconMode.disabled = !editing || busy;
      status.textContent = '';
      return;
    }
    if (hex.hasAttribute('aria-invalid') && item.storesColor ||
        selection === 'input' && [copyColor,copySize].some(control=>control.hasAttribute('aria-invalid'))) return;
    status.textContent = item.storesColor ? (chosen === null ? '沿用酒馆颜色' : '使用自定义颜色')
      : chosen?.enabled ? '' : '沿用酒馆提示';
  }
  function presentEditor(node) {
    const help = find('[data-preview-mode-help]');
    const modeDescription = workLibrary.preview ? '正在临时预览作品。' : isEdit ? '点选画面中的对象，或从目录选择。' : '可直接操作酒馆。';
    if (help.textContent !== modeDescription) help.textContent = modeDescription;
    workbench.querySelectorAll('button[data-mode]').forEach(button => button.setAttribute('aria-pressed',String((button.dataset.mode === 'edit') === isEdit)));
    for (const choice of choices) {
      if (choice.dataset.object === selection) choice.setAttribute('aria-current','location');
      else choice.removeAttribute('aria-current');
    }
    const item = objects[selection];
    const alternatePanel = assetPanel.active || layers.active || environment.active || workLibrary.active;
    find('[data-no-selection]').hidden = !!item || alternatePanel;
    find('[data-properties]').hidden = !item || alternatePanel;
    const inputGroup = find('[data-input-properties]');
    inputGroup.hidden = !inputProperties.includes(selection);
    for (const button of inputGroup.querySelectorAll('button')) {
      button.setAttribute('aria-pressed',String(button.dataset.inputProperty === selection));
    }
    if (item) {
      find('[data-property-crumb]').textContent = item.section;
      find('[data-property-heading]').textContent = item.name;
      find('[data-field-heading]').textContent = item.field;
      find('[data-field-heading]').hidden = !item.field || selection === 'body' || selection === 'gear';
      const bodyColor = selection === 'body';
      const homeGear = selection === 'gear';
      const colorSlot = find(bodyColor ? '[data-body-color-slot]' : homeGear ? '[data-home-gear-color]' : '[data-standard-color-slot]');
      const resetSlot = bodyColor || homeGear ? colorSlot : find('[data-standard-color-reset]');
      if (colorField.parentNode !== colorSlot) colorSlot.prepend(colorField);
      if (inherit.parentNode !== resetSlot) resetSlot.append(inherit);
      colorField.querySelector('span').textContent = bodyColor || homeGear ? item.field : '颜色';
      colorField.hidden = !item.storesColor;
      find('[data-home-native]').hidden = !item.homeNative;
      if (!['avatarArea','avatarPhoto','avatarFraming'].includes(selection)) avatarEditors.hide();
      find('[data-chat-wallpaper]').hidden = selection !== 'chatWallpaper';
      find('[data-home-recent-glass]').hidden = selection !== 'homeRecentMaterial';
      find('[data-copy-field]').hidden = selection !== 'input';
      find('[data-composer-fields]').hidden = selection !== 'composer';
      find('[data-send-frame-fields]').hidden = selection !== 'sendFrame';
      find('[data-shared-fields]').hidden = selection !== 'sharedFields';
      find('[data-shared-buttons-fields]').hidden = selection !== 'sharedButtons';
      sharedDeleteRoot.hidden = selection !== 'sharedDeleteButtons';
      find('[data-shared-titles-fields]').hidden = selection !== 'sharedTitles';
      find('[data-shared-panel-fields]').hidden = selection !== 'sharedPanel';
      find('[data-shared-text-fields]').hidden = selection !== 'sharedText';
      find('[data-page-appearance]').hidden = !item.page || !!item.header || !!item.headContent || !!item.worldEntry || !!item.presetContent || !!item.settingsPanels || !!item.toolbar;
      find('[data-page-toolbar]').hidden = !item.toolbar;
      find('[data-topbar-appearance]').hidden = selection !== topbarAppearanceObject;
      find('[data-settings-panels]').hidden = !item.settingsPanels;
      find('[data-preset-content]').hidden = !item.presetContent;
      find('[data-world-entry-fields]').hidden = !item.worldEntry || !!worldEntryDetailGroups[item.group];
      find('[data-world-entry-details]').hidden = !worldEntryDetailGroups[item.group];
      find('[data-page-head-native]').hidden = !item.header;
      find('[data-page-head-content]').hidden = !item.headContent || isHeadLayerGroup(item.group);
      find('[data-page-head-words]').hidden = item.group !== 'headWords';
      find('[data-page-head-art-fields]').hidden = item.group !== 'headArt';
      find('[data-shared-glass]').hidden = selection !== 'sharedGlass';
      find('[data-send-art-fields]').hidden = !isArt(selection);
      find('[data-chat-layout]').hidden = selection !== 'chatWidth';
      find('[data-card-layout]').hidden = selection !== 'cardLayout';
      find('[data-body-text-fields]').hidden = selection !== 'body';
      find('[data-footer-text-fields]').hidden = selection !== 'footerText';
      find('[data-avatar-text-fields]').hidden = selection !== 'avatarText';
      find('[data-metadata-scope]').hidden = selection !== 'metadataScope';
      find('[data-metadata-item]').hidden = !['metadataName','metadataTime'].includes(selection);
      find('[data-metadata-layout]').hidden = selection !== 'metadataLayout';
      find('[data-send-tool-fields]').hidden = selection !== 'sendTools';
      find('[data-send-icon-fields]').hidden = !isIconObject(selection);
      inherit.hidden = !item.storesColor;
      picker.setAttribute('aria-label','选择'+item.field);
      hex.setAttribute('aria-label',item.field+' HEX');
      inherit.textContent = item.storesColor ? '沿用酒馆颜色' : '沿用酒馆提示';
    }
    if (isArt(selection)) syncArtSelection();
    if (Object.hasOwn(textEditors,selection)) syncTextSelection(selection === 'avatarText' ? avatarDraftValue('avatarDecor',true)?.text : draft.current('footerText'));
    syncLibraryProtection();
    const focusMobile=mobile.active && isEdit && !workLibrary.preview && (
      ['avatarArea','avatarPhoto','avatarFraming','avatarText','cardLayout','cardArt','body','metadataName','metadataTime','metadataLayout','messageButtons'].includes(selection) ||
      inAvatar(selection));
    preview.mobileLayout(mobile.active,focusMobile);
    preview.present(isEdit && !workLibrary.preview,selection,node);
    syncProperties();
  }
  function selectObject(id,node,{focusHeading=true}={}) {
    const objectChanged = id !== selection;
    if (objectChanged && selection === 'sharedFields') clearFieldEffect();
    workLibrary.close();
    positionTools.close();
    environment.close();
    closeLayers();
    assetPanel.close();
    artCrop.close();
    const avatarChoice = ['avatarPhoto','avatarFraming','avatarAttached'].includes(id);
    const nextAvatarRole = avatarChoice && node ? node.closest('.mes')?.getAttribute('is_user') === 'true' ? 'user' : 'ai' : avatarRole;
    if ((id !== selection || nextAvatarRole !== avatarRole) && ['avatarPhoto','avatarFraming'].includes(selection) &&
        avatarDraftValue('avatarPhoto',true) !== avatarDraftValue('avatarPhoto')) {
      cancelAvatarPreview('avatarPhoto');
      renderWork();
    }
    if (id !== selection) {
      pendingIcon = '';
      if (['metadataName','metadataTime'].includes(selection) && avatarDraftValue('metadata',true) !== avatarDraftValue('metadata')) {
        cancelAvatarPreview('metadata');renderWork();
      }
      if ((selection === 'avatarText' || inAvatar(selection)) && avatarDraftValue('avatarDecor',true) !== avatarDraftValue('avatarDecor')) {
        draft.cancelPreview(avatarDecorSection());
        renderWork();
      }
      if (selection === topbarAppearanceObject && ['topbarAppearance','topbarIsland'].some(key=>draft.current(key) !== draft.get(key))) cancelTopbarPreview();
      if (objects[selection]?.homeNative && draft.current('homeNative') !== draft.get('homeNative')) {
        draft.cancelPreview('homeNative');
        renderWork();
      }
      if (selection === 'homeRecentMaterial' && draft.current(selection) !== draft.get(selection)) {
        draft.cancelPreview(selection);
        renderWork();
      }
      if (pageObjects[selection]) for (const section of ['pageAppearance','pageSurfaces','pageHeaderAppearance','pageHeadContent','worldEntries','presetContent']) {
        if (draft.current(section) === draft.get(section)) continue;
        draft.cancelPreview(section);
        renderWork();
      }
    }
    isEdit = true;
    selection = id;
    tutorialReturn?.sharedExample?.reset();
    mobile.show('inspector',false,{resetScroll:objectChanged});
    if (avatarChoice) avatarRole = nextAvatarRole;
    if (id === 'messageButtons' && node) messageRole = node.closest('.mes')?.getAttribute('is_user') === 'true' ? 'user' : 'ai';
    if (objects[id]?.stat && node) statsRole = node.closest('.mes')?.getAttribute('is_user') === 'true' ? 'user' : 'ai';
    if (['metadataName','metadataTime'].includes(id) && node) metadataRole = node.closest('.mes')?.getAttribute('is_user') === 'true' ? 'user' : 'ai';
    if (isArt(id) && node?.dataset.huijingArtLayer) selectedArtwork[id] = node.dataset.huijingArtLayer;
    if (id === 'footerText' && node?.dataset.huijingV2FooterTextId) selectedText.footerText = node.dataset.huijingV2FooterTextId;
    if (id === 'avatarText' && node?.dataset.huijingV2AvatarTextId) selectedText.avatarText = node.dataset.huijingV2AvatarTextId;
    if (inputProperties.includes(id)) inputSelection = id;
    hex.removeAttribute('aria-invalid');
    copyColor.removeAttribute('aria-invalid');
    copySize.removeAttribute('aria-invalid');
    composerEditor.reset();
    sendFrameEditor.reset();
    glassEditor.reset();
    artEditor.reset();
    chatLayoutEditor.reset();
    cardAppearanceEditor.reset();
    cardGlassEditor.reset();
    sharedTextEditor.reset();
    sharedPanelEditor.reset();
    sharedTitlesEditor.reset();
    sharedButtonsEditor.reset();
    sharedDeleteEditor.reset();
    sharedFieldsEditor.reset();
    pageAppearanceEditor.reset();
    pageSurfacesEditor.reset();
    settingsPanelsEditor.reset();
    pageHeadEditor.reset();
    headContentEditor.reset();
    worldEntriesEditor.reset();
    worldEntryDetailsEditor.reset();
    presetContentEditor.reset();
    topbarAppearanceEditor.reset();
    homeNativeEditor.reset();
    avatarEditors.reset();
    metadataEditor.reset();
    recentGlassEditor.reset();
    bodyTextEditor.reset();
    footerTextEditor.reset();
    textEditors.avatarText.reset();
    for (const field of sendTools) field.removeAttribute('aria-invalid');
    presentEditor(node);
    if (objectChanged && mobile.active && (avatarChoice || id === 'avatarArea' || inAvatar(id))) {
      view.requestAnimationFrame(()=>{
        if (!opened || !mounted || !mobile.active || !isEdit || selection !== id) return;
        const card=node?.closest(CHAT_CARD) || preview.targetFor('avatarPhoto')?.closest(CHAT_CARD);
        const chat=card?.closest('#chat');
        if (!chat) return;
        // Reveal the start of the selected message, not the composer or the document.
        const cardTop=card.getBoundingClientRect().top, bounds=chat.getBoundingClientRect();
        if (cardTop < bounds.top || cardTop > bounds.bottom-70) chat.scrollTop+=cardTop-bounds.top;
      });
    }
    if (focusHeading) find('[data-property-heading]').focus({preventScroll:true});
  }
  function commit(next) {
    draft.commit(selection,next);
    renderWork();
    syncProperties();
  }
  function commitSendIcon(asset) {
    const next = replaceSendIcon(draft.get('sendIcons'),selection,asset);
    validateImageBudget('sendIcons',next);
    pendingIcon = '';
    draft.commit('sendIcons',next);
    renderWork();
    syncProperties();
  }
  function commitTopIcon(page,asset) {
    const next = replaceTopIcon(draft.get('topIcons'),page,asset);
    validateImageBudget('topIcons',next);
    pendingIcon = '';
    draft.commit('topIcons',next);
    renderWork();
    syncProperties();
  }
  function artAction(action) {
    try { action(); artEditor.notify(); }
    catch(error) { artEditor.notify(error.message); }
  }
  function commitArt(next,id,tracking=false,{order,copied,override}={}) {
    const section = selection;
    if (inAvatar(section)) {
      const current = avatarDraftValue('avatarDecor'), scaled = !!draft.get('avatarScale');
      const layers = next?.layers ?? [];
      let decor;
      if (section === 'avatarAttached') {
        const attached = updateAttached(current?.attached,[...layers,...current?.attached?.layers.filter(isFloralFrame) ?? []],scaled,order,copied,override);
        decor = normalizeAvatarDecor({...current,attached},scaled);
        if (!decor.order.length && !decor.attached) decor = null;
      } else decor = updateAvatarDecor(current,'art',layers,scaled);
      commitAvatarDecor(decor,tracking,next?.images);
    } else {
      validateImageBudget(section,next);
      if (tracking) draft.preview(section,next);
      else draft.commit(section,next);
    }
    selectedArtwork[section] = id;
    renderWork();
    preview.present(isEdit,section);
  }
  function validateImageBudget(section,next,second,other) {
    ensureWorkImageBudget(...imageSections.map(key=>{
      const value = key === section ? next : key === second ? other : draft.get(key);
      return key === 'bodyPanel' ? value?.artwork : value;
    }));
  }
  function commitPageSurfaces(next,tracking=false) {
    validateImageBudget('pageSurfaces',next);
    if (tracking) draft.preview('pageSurfaces',next);
    else draft.commit('pageSurfaces',next);
    renderWork();
    syncProperties();
  }
  function commitHeadContent(next,tracking=false) {
    validateImageBudget('pageHeadContent',next);
    if (tracking) draft.preview('pageHeadContent',next);
    else draft.commit('pageHeadContent',next);
    renderWork();
    syncProperties();
  }
  function commitWorldEntries(next,tracking=false) {
    validateImageBudget('worldEntries',next);
    if (tracking) draft.preview('worldEntries',next);
    else draft.commit('worldEntries',next);
    renderWork();
    syncProperties();
  }
  function syncArtSelection() {
    const art = artValue(selection,true);
    if (!art?.layers.some(layer=>layer.id === selectedArtwork[selection]))
      selectedArtwork[selection] = art?.layers.at(-1)?.id ?? '';
  }
  function syncTextSelection(items) {
    if (!items?.some(item=>item.id === selectedText[selection])) selectedText[selection] = items?.[0]?.id ?? '';
  }
  function syncViewport() {
    launcher.disabled = busy;
    workbench.hidden = !opened;
    mobile.sync(opened);
    workLibrary.syncLayout();
    if (tutorialReturn && tutorialReturn.phone === responsive.matches) finishTutorial();
    tutorialCourseControl.hidden = !responsive.matches;
    if (!responsive.matches) {
      clearFieldEffect();
      fieldEffectBox.hidden=true;
      closeTutorialCourses();
      closePcFileMenu();
    }
    if (responsive.matches && selection === 'sharedFields') fieldEffectBox.hidden=false;
    if (mobile.active && layers.active) mobile.show('layers');
    syncEnvironment();
    if (!opened) return;
    if (mounted) { presentEditor();updateLayout();return; }
    mounted = preview.start();
    if (!mounted) { close(); return; }
    wallpaperTarget = document.querySelector(CHAT_WALLPAPER_TARGET);
    if (wallpaperTarget) wallpaperObserver.observe(wallpaperTarget);
    renderWork();
    presentEditor();
    updateLayout();
    (choices.find(button => button.dataset.object === selection) ?? choices[0]).focus({preventScroll:true});
  }
  function close() {
    if (!opened) return;
    clearFieldEffect();
    fieldHelp.close();
    closeTutorialCourses();
    closePcFileMenu();
    if (tutorialReturn) finishTutorial();
    avatarScaleConfirm.close('stay');
    themeExport.close();
    workLibrary.close();
    positionTools.close();
    environment.close();
    closeLayers();
    assetPanel.close();
    artCrop.close();
    preview.stop();
    mounted = opened = false;
    stopWallpaperOpening();
    workbench.hidden = true;
    mobile.sync(false);
    renderWork();
    if (!launcher.disabled) environment.focusEntry();
  }

  function renderWork() {
    const previewing = opened && mounted;
    const bounds = previewing ? slot.getBoundingClientRect() : undefined;
    if (previewing || works.applied) quick.setWorkbenchActive(true);
    paint.render(previewing ? workLibrary.preview?.work.overrides ?? draft.snapshot() : works.applied?.overrides,bounds?.width ?? 0,bounds);
    paint.layout();
    if (!previewing && !works.applied) quick.setWorkbenchActive(false);
    stop.hidden = !works.applied;
    syncEnvironment();
  }
  const effectiveWorkName = ()=>workName.value.trim() || DEFAULT_WORK_NAME;
  function workSnapshot(options) {
    return normalizeWork({name:effectiveWorkName(),overrides:draft.snapshot(options)});
  }
  function loadDraft(work) {
    clearFieldEffect();
    const snapshot = work ?? {name:DEFAULT_WORK_NAME,overrides:{}};
    avatarMoveGroup = undefined;
    draft = createSampleDraft(snapshot.overrides,id=>fontChoices[id]);
    reasoningActionsEditor.clear();
    for (const section of artSections) selectedArtwork[section] = '';
    selectedText.footerText = selectedText.avatarText = '';
    metadataRole = 'ai';
    pendingIcon = '';
    workName.value = snapshot.name;
    hex.removeAttribute('aria-invalid');
    copyColor.removeAttribute('aria-invalid');
    copySize.removeAttribute('aria-invalid');
    composerEditor.reset();
    sendFrameEditor.reset();
    glassEditor.reset();
    artEditor.reset();
    chatLayoutEditor.reset();
    cardAppearanceEditor.reset();
    cardGlassEditor.reset();
    sharedTextEditor.reset();
    sharedPanelEditor.reset();
    sharedTitlesEditor.reset();
    sharedButtonsEditor.reset();
    sharedDeleteEditor.reset();
    sharedFieldsEditor.reset();
    pageAppearanceEditor.reset();
    pageSurfacesEditor.reset();
    settingsPanelsEditor.reset();
    pageHeadEditor.reset();
    headContentEditor.reset();
    worldEntriesEditor.reset();
    worldEntryDetailsEditor.reset();
    presetContentEditor.reset();
    topbarAppearanceEditor.reset();
    homeNativeEditor.reset();
    avatarEditors.reset();
    metadataEditor.reset();
    recentGlassEditor.reset();
    bodyTextEditor.reset();
    footerTextEditor.reset();
    textEditors.avatarText.reset();
    for (const field of sendTools) field.removeAttribute('aria-invalid');
  }
  function hasUnsavedWork() {
    if (effectiveWorkName() !== editingBaseline?.name) return true;
    if (dirtyCache?.draft !== draft || dirtyCache.revision !== draft.revision || dirtyCache.baseline !== editingBaseline) {
      let changed;
      try {
        const committed = normalizeWork({name:DEFAULT_WORK_NAME,overrides:draft.snapshot({includePreview:false})});
        changed = !sameWorkValue(committed.overrides,editingBaseline.overrides);
      } catch { changed = true; }
      dirtyCache = {draft,revision:draft.revision,baseline:editingBaseline,changed};
    }
    return dirtyCache.changed;
  }
  function recoveryStamp() {
    return {draft,revision:draft.revision,name:effectiveWorkName()};
  }
  const recoverableOverrides = ()=>draft.snapshot({includePreview:false});
  function rememberRecovery(stamp=recoveryStamp(),overrides=recoverableOverrides()) {
    recoveredDraft={...stamp,overrides};
  }
  const matchesRecovery = (stamp,other)=>stamp?.draft === other?.draft && stamp?.revision === other?.revision && stamp?.name === other?.name;
  function clearRecoveryTimer() {
    if (recoveryTimer) view.clearTimeout(recoveryTimer);
    recoveryTimer = pendingRecovery = undefined;
  }
  function autoRecover() {
    void persistRecovery().catch(error=>{
      if (opened && !tutorialReturn) notice.textContent = '未能自动保留草稿。'+error.message;
    });
  }
  function queueRecovery(force=false) {
    if (!opened || !draft || tutorialReturn) return;
    const stamp = recoveryStamp();
    if (!force && matchesRecovery(stamp,pendingRecovery)) return;
    clearRecoveryTimer();
    if (matchesRecovery(stamp,recoveredDraft)) return;
    if (force) { autoRecover();return; }
    pendingRecovery = stamp;
    recoveryTimer = view.setTimeout(autoRecover,180);
  }
  function persistRecovery() {
    if (!opened || !draft || tutorialReturn) return recoveryWrite;
    clearRecoveryTimer();
    const stamp = recoveryStamp();
    const task = recoveryWrite.catch(()=>{}).then(async ()=>{
      if (matchesRecovery(stamp,recoveredDraft) || tutorialReturn || !opened || draft !== stamp.draft) return;
      const latest=recoveryStamp(), overrides=recoverableOverrides();
      const previous=recoveredDraft?.overrides ?? {};
      const keys=new Set([...Object.keys(previous),...Object.keys(overrides)]);
      const changes=Object.fromEntries([...keys].filter(key=>previous[key] !== overrides[key])
        .map(key=>[key,overrides[key] ?? null]));
      const changedName=latest.name === recoveredDraft?.name ? null : latest.name;
      if (changedName || Object.keys(changes).length) {
        await workStorage.writeRecovery(works.recoveryId ?? null,changedName,changes);
        works={...works,resume:{name:latest.name,overrides}};
      }
      rememberRecovery(latest,overrides);
    });
    recoveryWrite = task;
    return task;
  }
  async function drainRecovery() {
    clearRecoveryTimer();
    await recoveryWrite.catch(()=>{});
  }
  function syncWorkStatus() {
    if (!draft || !editingBaseline) return;
    mobile.setTitle(effectiveWorkName());
    const dirty = !tutorialReturn && hasUnsavedWork();
    const savedLabel = mobile.active ? '已保存' : '已保存「'+editingBaseline.name+'」。';
    const text = tutorialReturn ? '教程练习' : dirty ? '有未保存的修改' : baselineSaved ? savedLabel :
      editingBaseline.name === DEFAULT_WORK_NAME && !Object.keys(editingBaseline.overrides).length ? '尚未保存作品' : mobile.active ? '草稿' : '暂无未保存的修改';
    if (saveState.textContent !== text) saveState.textContent = text;
    saveState.toggleAttribute('data-unsaved',dirty);
    saveState.toggleAttribute('data-tutorial-status',!!tutorialReturn);
    saveButton.toggleAttribute('data-mobile-dirty',dirty);
    if (!busy && !tutorialReturn) queueRecovery();
  }
  function allowDiscard(importing,message) {
    if (!hasUnsavedWork()) return Promise.resolve(true);
    const resume = works.resume?.name || DEFAULT_WORK_NAME;
    const applied = works.applied?.name;
    find('[data-discard-description]').textContent = message ?? (importing
      ? '导入将替换当前正在编辑的内容。已保存和已应用的作品都保留。'
      : `下次打开会恢复「${resume}」。${applied ? '酒馆继续使用已应用的「'+applied+'」。' : '退出后酒馆沿用原主题。'}`);
    find('[data-discard-label]').textContent = message ? '放弃修改并继续' : importing ? '放弃修改并导入' : '放弃修改并退出';
    dialog.returnValue = 'stay';
    return new Promise(resolve => {
      dialog.addEventListener('close',() => resolve(dialog.returnValue === 'discard'),{once:true});
      dialog.showModal();
    });
  }
  async function requestClose() {
    if (busy || dialog.open || saveDialog.open) return;
    if (tutorialReturn) { finishTutorial(); return; }
    positionTools.close();
    assetPanel.close();
    artCrop.close();
    setBusy(true);
    try {
      await persistRecovery();
      close();
    } catch (error) { notice.textContent = '未能保留草稿。请重试。'+error.message; }
    finally { setBusy(false); }
  }
  function askWorkName(initial,copy) {
    find('#save-work-title').textContent = copy ? '另存为新作品' : '保存到作品库';
    saveName.value = initial;
    saveName.setCustomValidity('');
    saveDialog.returnValue = 'cancel';
    return new Promise(resolve=>{
      saveDialog.addEventListener('close',()=>{
        const name = saveDialog.returnValue === 'save' ? saveName.value.trim() : '';
        resolve(name || null);
      },{once:true});
      saveDialog.showModal();
      saveName.select();
    });
  }
  saveName.addEventListener('input',()=>saveName.setCustomValidity(saveName.value.trim() ? '' : '请输入作品名称。'));
  async function saveToLibrary(copy=false) {
    if (busy || dialog.open || saveDialog.open || workLibrary.preview || tutorialReturn) return null;
    positionTools.close();
    assetPanel.close();
    if (!copy) workLibrary.close();
    const source = copy ? null : works.editing;
    const name = source ? effectiveWorkName() : await askWorkName(effectiveWorkName(),copy);
    if (!name || !opened || busy || tutorialReturn) return null;
    setBusy(true);
    notice.textContent = '正在保存作品…';
    try {
      await drainRecovery();
      const work = {...workSnapshot({includePreview:false}),name};
      const result = await workStorage.saveCurrent(work,source);
      works = result.state;
      editingBaseline = works.baseline;
      baselineSaved = true;
      workName.value = name;
      rememberRecovery();
      notice.textContent = '已保存到作品库。';
      return result.entry;
    } catch (error) {
      notice.textContent = '作品未保存，当前修改已保留。'+error.message;
      return null;
    } finally { setBusy(false); }
  }
  function setBusy(value) {
    busy = value;
    if (value) { positionTools.close();artCrop.close(); }
    launcher.disabled = busy;
    stop.disabled = busy;
    workbench.querySelector('.columns').inert = busy;
    for (const control of shadow.querySelectorAll('[data-save],[data-apply],[data-import],[data-export],[data-export-theme],[data-library],[data-workbench-layers],[data-workbench-settings-button],[data-work-library-button],[data-open-work-library],[data-close]'))
      control.disabled = busy;
    syncLibraryProtection();
    syncProperties();
    syncEnvironment();
  }
  async function write(action) {
    if (busy || dialog.open || workLibrary.preview || tutorialReturn) return;
    positionTools.close();
    assetPanel.close();
    const external = action === 'stop' || action === 'enable';
    const message = external ? closedNotice : notice;
    let work, applied = false;
    try { if (!external) work = workSnapshot(); }
    catch (error) { message.textContent = error.message; return; }
    setBusy(true);
    const pendingMessage = {apply:'正在应用到酒馆…',stop:'正在停用绘境美化…',enable:'正在启用上次美化…'}[action];
    if (external) reportClosed(pendingMessage);
    else message.textContent = pendingMessage;
    try {
      if (action === 'apply') await persistRecovery();
      works = await workStorage.write(action === 'apply' ? 'applyLibrary' : action,work);
      if (action === 'apply') {
        close();
        applied = true;
        reportClosed('已应用「'+work.name+'」。',true);
      } else {
        renderWork();
        reportClosed(action === 'enable' ? '已启用「'+works.applied.name+'」。' : '已停用绘境美化。',true);
      }
    } catch (error) { message.textContent = '操作失败，原状态已保留。'+error.message; }
    finally {
      setBusy(false);
      if (applied && !launcher.disabled) environment.focusEntry();
    }
  }
  function downloadJson(filename,contents) {
    const url = view.URL.createObjectURL(new view.Blob([contents],{type:'application/json'}));
    const download = document.createElement('a');
    download.href = url;
    download.download = filename;
    shadow.append(download);
    download.click();
    download.remove();
    view.setTimeout(() => view.URL.revokeObjectURL(url),1000);
  }
  function exportWork() {
    if (busy || workLibrary.preview || tutorialReturn) return;
    positionTools.close();
    assetPanel.close();
    try {
      const work = workSnapshot();
      downloadJson(workFilename(work.name),writeWorkFile(work));
      notice.textContent = '已导出可编辑工程。';
    } catch (error) { notice.textContent = '导出失败。'+error.message; }
  }
  async function importWork() {
    const file = fileField.files?.[0];
    fileField.value = '';
    if (!file || busy || dialog.open || workLibrary.preview || tutorialReturn) return;
    positionTools.close();
    environment.close();
    closeLayers();
    assetPanel.close();
    presentEditor();
    setBusy(true);
    let work;
    try {
      if (file.size > MAX_WORK_BYTES) throw Error('可编辑工程文件过大。');
      work = readWorkFile(await file.text());
      for (const section of imageSections) {
        if (section === 'avatarMaskAssets') await verifyAvatarMaskAssets(work.overrides[section]);
        else await verifyWorkImages(section === 'bodyPanel' ? work.overrides.bodyPanel?.artwork : work.overrides[section]);
      }
    } catch (error) {
      work = null;
      notice.textContent = '导入失败。'+error.message;
    }
    finally { setBusy(false); }
    if (!work || !opened || tutorialReturn || !await allowDiscard(true) || !opened || busy || tutorialReturn) return;
    setBusy(true);
    try {
      await drainRecovery();
      works = await workStorage.write('start',work);
      loadDraft(work);
      editingBaseline = works.baseline;
      baselineSaved = false;
      rememberRecovery();
      renderWork();
      presentEditor();
      notice.textContent = '已导入「'+work.name+'」，可继续编辑。';
    } catch (error) { notice.textContent = '导入失败。'+error.message; }
    finally { setBusy(false); }
  }

  const environment = createWorkbenchEnvironment(document,shadow,{
    open:openWorkbench,
    stop:()=>write('stop'),
    onBackgroundChange:syncWallpaperOpening,
    settingsAnchor:control=>mobile.actionAnchor(control),
    onClose(restore) { environment.close(restore);presentEditor(); },
  });
  attachDirectorySearch(find('.directory'));
  const builtinWorks = createBuiltinWorks();
  const workLibrary = createWorkLibrary(document,shadow,{
    storage:workStorage.library,
    builtins:builtinWorks,
    saveCopy:()=>saveToLibrary(true),
    canSaveCopy:()=>!!works.editing,
    onRemove(entry) {
      if (works.editing?.id === entry.id) works = {...works,editing:null};
      baselineSaved = !!works.editing;
    },
    useWork:useLibraryWork,
    onChange() { if (opened && mounted) { renderWork();presentEditor(); } },
  });
  const mobile = createMobileWorkbench(shadow,view,{
    desktop:responsive,
    nudgeDefault(input) {
      const titleValue=input.dataset.sharedTitleValue;
      const activePage=selection?.startsWith('page:') ? selection.split(':')[1] : null;
      const openedPage=activePage ?? Object.keys(TAVERN_PAGES).find(id=>document.querySelector(TAVERN_PAGES[id].root)?.classList.contains('openDrawer'));
      if (titleValue) {
        const pairs=PAGE_TITLES[openedPage] ?? [];
        const visible=node=>!!node?.getClientRects().length;
        const selectedTitle=preview.targetFor(selection);
        const row=pairs.find(([box,text=''])=>visible(selectedTitle) && selectedTitle.matches(box+text)) ??
          pairs.find(([box,text=''])=>[...document.querySelectorAll(box+text)].some(visible));
        const title=visible(selectedTitle) && row && selectedTitle.matches(row.join('')) ? selectedTitle :
          row && [...document.querySelectorAll(row.join(''))].find(visible);
        const target=titleValue === 'radius' ? title?.closest(row[0]) : title;
        const style=target && view.getComputedStyle(target);
        if (titleValue === 'radius') return Number.parseFloat(style?.borderTopLeftRadius) || 0;
        const scale=Number.parseFloat(style?.getPropertyValue('--fontScale')) || 1;
        return (Number.parseFloat(style?.fontSize) || 16*scale)/scale;
      }
      if (input.dataset.sharedFieldValue === 'radius') {
        const pageRoot=openedPage && document.querySelector(TAVERN_PAGES[openedPage].root);
        const target=document.querySelector('[data-huijing-v2-field-example]') ??
          [...(pageRoot?.querySelectorAll(SHARED_NATIVE_FIELD) ?? [])].find(node=>node.getClientRects().length);
        return target ? Number.parseFloat(view.getComputedStyle(target).borderTopLeftRadius) || 0 : 0;
      }
      const key=input.dataset.avatarValue ?? input.dataset.bodyTextValue;
      const card=preview.targetFor('avatarPhoto')?.closest(CHAT_CARD);
      const avatar=card?.querySelector('.mesAvatarWrapper .avatar');
      const box=avatar?.getBoundingClientRect();
      const liveStyle=avatar && view.getComputedStyle(avatar);
      if (key === 'widthPx' || key === 'height') return box?.[key === 'widthPx' ? 'width' : 'height'] || 52;
      if (key === 'widthPercent') return box && card?.clientWidth ? box.width/card.clientWidth*100 : undefined;
      if (key === 'radius') return Number.parseFloat(liveStyle?.borderTopLeftRadius) || 0;
      if (key === 'common' || key === 'ai' || key === 'user') return preview.targetFor('avatarArea')?.getBoundingClientRect().height || 0;
      if (key === 'scale' || key === 'brightness' || key === 'contrast' || key === 'saturation' || key === 'zoom') return 100;
      if (key === 'size' || key === 'lineHeight') {
        const body=preview.targetFor('body');
        const style=body && view.getComputedStyle(body);
        const size=Number.parseFloat(style?.fontSize) || 16;
        return key === 'size' ? size : (Number.parseFloat(style?.lineHeight)/size || 1.4);
      }
    },
    readShare:()=>environment.mobileShare,
    saveShare:value=>environment.saveMobileShare(value),
    focusDesktop() {
      const choice = choices.find(item=>item.dataset.object === selection && item.getClientRects().length);
      (choice ?? find('[data-directory-search]')).focus({preventScroll:true});
    },
    onViewportMove:updateLayout,
    onRename(name) {
      workName.value = name;
      syncWorkStatus();
    },
    onSelectPanel(panel,control) {
      if (busy || dialog.open) return false;
      if (panel === 'layers') {
        if (!layers.active) openLayers(layerGroupFor(selection,objects[selection]?.section),control);
        return false;
      }
      positionTools.close();
      artCrop.close();
      workLibrary.close();
      assetPanel.close();
      environment.close();
      closeLayers();
      presentEditor();
    },
  });
  const movableArt = ['sendArt','cardArt','footerArt','avatarArt','reasoningArt'];
  function canvasLayerId(section) {
    if (isHeadLayerGroup(pageObjects[section]?.group)) return headSelections.get(section);
    return Object.hasOwn(selectedText,section) ? selectedText[section] : selectedArtwork[section];
  }
  function avatarGroupNode(surface,entry) {
    const field = entry.object === 'avatarText' ? 'huijingV2AvatarTextId' : 'huijingArtLayer';
    return [...surface.children].find(node=>node.dataset[field] === entry.id);
  }
  function avatarGroupVisibility(node,region,frame,notch) {
    if (!node || view.getComputedStyle(node).visibility !== 'visible') return 0;
    const box = node.getBoundingClientRect();
    const left = Math.max(box.left,frame.left,region.left), right = Math.min(box.right,frame.right,region.right);
    const top = Math.max(box.top,frame.top,region.top), bottom = Math.min(box.bottom,frame.bottom,region.bottom);
    if (right <= left || bottom <= top || !(box.width > 0 && box.height > 0)) return 0;
    const width = right-left, height = bottom-top;
    const hidden = notch ? Math.max(0,right-Math.max(left,notch.x))*Math.max(0,bottom-Math.max(top,notch.y)) : 0;
    return (width*height-hidden)/(box.width*box.height);
  }
  function beginAvatarMoveTogether(entries) {
    if (new Set(entries.map(entry=>entry.scope ?? 'both')).size !== 1) return '请选择适用对象相同的图层。';
    const frame = slot.getBoundingClientRect();
    const selector = AVATAR_DECOR_CARDS+' > [data-huijing-v2-avatar-decor]';
    let surface, best = 0;
    for (const candidate of [...document.querySelectorAll(selector)].reverse()) {
      const region = candidate.getBoundingClientRect();
      if (region.bottom <= frame.top || region.top >= frame.bottom) continue;
      const {avatarNotchX:x,avatarNotchY:y} = candidate.dataset;
      const notch = x === undefined ? null : {x:region.left+Number(x),y:region.top+Number(y)};
      const visible = Math.min(...entries.map(entry=>avatarGroupVisibility(avatarGroupNode(candidate,entry),region,frame,notch)));
      if (visible <= best) continue;
      surface = candidate;
      best = visible;
      if (best >= 1) break;
    }
    if (!surface) return '请先在预览中显示这些图层。';
    const [entry] = entries;
    selectObject(entry.object,avatarGroupNode(surface,entry));
    avatarMoveGroup = {entries,surface};
    positionTools.arm();
  }
  function avatarGroupCanvasContext() {
    const {entries,surface} = avatarMoveGroup;
    const current = avatarDraftValue('avatarDecor');
    const region = surface.getBoundingClientRect(), frame = slot.getBoundingClientRect();
    const members = entries.map(entry=>{
      const list = entry.object === 'avatarText' ? 'text' : 'art';
      const layer = current?.[list].find(item=>item.id === entry.id);
      return {list,layer:layer && {...layer,x:layer.x ?? 0,y:layer.y ?? 0},
        kind:list === 'text' ? 'words' : 'art',node:avatarGroupNode(surface,entry)};
    });
    if (!(region.width > 0 && region.height > 0 && frame.height >= 44) ||
        members.some(member=>!member.layer || !member.node?.getClientRects().length))
      return {together:true,reason:'请先在预览中显示这些图层。'};
    const boxes = members.map(member=>member.node.getBoundingClientRect());
    const box = {left:Math.min(...boxes.map(box=>box.left)),right:Math.max(...boxes.map(box=>box.right)),
      top:Math.min(...boxes.map(box=>box.top)),bottom:Math.max(...boxes.map(box=>box.bottom))};
    const design = draft.get('avatarScale')?.width;
    return {target:{draft,section:selection,owner:avatarDecorSection(),group:avatarMoveGroup,current,members,box,region,frame,
      visibleSurface:surface,node:members[0].node,alignRegion:region,units:{scale:design ? region.width/design : 1}}};
  }
  const currentCanvasTarget = target=>target.draft === draft && target.section === selection && isEdit && !busy &&
    (target.group ? target.group === avatarMoveGroup && target.members.every(member=>member.node.isConnected) :
      target.id === canvasLayerId(selection) && target.node.isConnected);
  function canvasContext() {
    if (!opened || !mounted || busy || !isEdit || environment.active || workLibrary.active || assetPanel.active || layers.active) return null;
    if (avatarMoveGroup) return avatarGroupCanvasContext();
    const section = selection, page = pageObjects[section];
    const head = isHeadLayerGroup(page?.group), avatarWord = section === 'avatarText';
    if (!head && !avatarWord && !movableArt.includes(section))
      return section === 'avatarAttached' ? {reason:'随头像移动的装饰可在属性里调整位置。'} : null;
    const current = head ? draft.get('pageHeadContent') : avatarWord ? avatarDraftValue('avatarDecor') : artValue(section);
    const collection = head ? current?.pages[page.page]?.layers : avatarWord ? current?.text : current?.layers;
    const id = canvasLayerId(section);
    const layer = collection?.find(item=>item.id === id);
    if (!layer || layer.visible === false || layer.opacity === 0)
      return {reason:'选中画面中可见的图层后可调整位置。'};
    if (layer.cover) return {reason:'铺满区域的图片按区域边缘放置。'};
    const artwork = !avatarWord && layer.kind !== 'text';
    const node = head ? Array.from(document.querySelectorAll(PAGE_HEAD_HOSTS[page.page]+' [data-huijing-v2-page-head-decor] > *'))
      .find(node=>(artwork ? node.dataset.huijingArtLayer : node.dataset.huijingV2PageHeadWord) === id) :
      preview.targetFor(section);
    if (avatarWord && node?.dataset.huijingV2AvatarTextId === id && !node.parentElement.matches('[data-huijing-v2-avatar-decor]'))
      return {reason:'这段装饰文字的位置随名字与时间排列。'};
    if (!node?.getClientRects().length || view.getComputedStyle(node).visibility !== 'visible' ||
        !head && (artwork ? node.dataset.huijingArtLayer !== id : node.dataset.huijingV2AvatarTextId !== id))
      return {reason:'打开这个区域并显示选中的图层后可调整。'};
    const surface = node.parentElement, region = surface.getBoundingClientRect(), box = node.getBoundingClientRect(),
      frame = slot.getBoundingClientRect();
    const visibleSurface = section === 'footerArt' ? node.closest('[data-huijing-v2-footer-text]') ?? surface : surface;
    if (!(region.width > 0 && region.height > 0 && frame.height >= 44 && box.width > 0 && box.height > 0))
      return {reason:'当前没有可用的画布位置。'};
    const avatar = avatarWord || section === 'avatarArt';
    const design = avatar && draft.get('avatarScale')?.width, scale = design ? region.width/design : 1;
    const notch = surface.hasAttribute('data-avatar-notch-x') ?
      {x:Number(surface.dataset.avatarNotchX),y:Number(surface.dataset.avatarNotchY)} : null;
    return {target:{draft,section,page:page?.page,head,avatarWord,id,layer,current,collection,node,box,region,frame,visibleSurface,
      owner:head ? 'pageHeadContent' : avatar ? avatarDecorSection() : section,
      units:{kind:artwork ? 'art' : 'words',scale,...!artwork && {limits:{x:[-100,100],y:head ? [-400,600] : [-400,400]}}},
      alignRegion:canvasAlignmentRegion(region,box,notch),
    }};
  }
  function renderCanvasPosition() {
    renderWork();
    syncProperties();
  }
  const positionTools = createCanvasPosition(shadow,view,{
    current:canvasContext,
    sameTarget:currentCanvasTarget,
    snap:()=>environment.snap,
    finishTogether() { avatarMoveGroup = undefined; },
    apply(target,offset,tracking) {
      if (!currentCanvasTarget(target)) return;
      if (target.members) {
        const {current,members} = target;
        const next = {...current};
        for (const list of ['text','art']) next[list] = current[list].map(layer=>{
          const index = members.findIndex(member=>member.list === list && member.layer.id === layer.id);
          return index < 0 ? layer : {...layer,...offset[index]};
        });
        if (members.some(({layer},index)=>layer.x !== offset[index].x || layer.y !== offset[index].y))
          commitAvatarDecor(normalizeAvatarDecor(next,!!draft.get('avatarScale')),tracking);
        else draft.cancelPreview(target.owner);
        renderCanvasPosition();
        return;
      }
      const {owner,layer,current,collection,id} = target;
      if (offset.x === layer.x && offset.y === layer.y) {
        draft.cancelPreview(owner);
        renderCanvasPosition();
        return;
      }
      const next = collection.map(item=>item.id === id ? {...layer,...offset} : item);
      if (target.head) {
        if (!tracking) { commitHeadContent(editPageHeadContent(current,target.page,'layers',next));return; }
        draft.preview(owner,{...current,pages:{...current.pages,[target.page]:{...current.pages[target.page],layers:next}}});
      } else if (target.avatarWord) {
        commitAvatarDecor(updateAvatarDecor(current,'text',next,!!draft.get('avatarScale')),tracking);
      } else if (!tracking || target.section === 'avatarArt') {
        commitArt({...current,layers:next},id,tracking);
        syncProperties();
        return;
      } else draft.preview(owner,{...current,layers:next});
      renderCanvasPosition();
    },
    cancel(target) {
      if (target.draft !== draft) return;
      draft.cancelPreview(target.owner);
      renderCanvasPosition();
    },
  });
  function syncEnvironment() {
    environment.sync({opened,applied:!!works.applied,ready:!launcher.disabled,busy});
    syncFloatingMenu();
  }

  function syncLibraryProtection() {
    const active = !!workLibrary.preview;
    mobile.setDisabled(busy,active);
    for (const control of shadow.querySelectorAll('[data-save],[data-apply],[data-import],[data-export],[data-export-theme]'))
      control.disabled = busy || active || !!tutorialReturn;
    for (const control of shadow.querySelectorAll('[data-work-name],[data-mode]'))
      control.disabled = busy || active;
    for (const control of shadow.querySelectorAll('[data-work-library-button],[data-workbench-settings-button]'))
      control.disabled = busy || !!tutorialReturn;
    find('[data-close]').disabled = busy;
    tutorialEntry.disabled = mobileCourseToggle.disabled = mobileTutorialEntry.disabled = mobileReadingEntry.disabled = busy || active || !!tutorialReturn;
    pcFileButton.disabled = busy || active || !!tutorialReturn;
    if (pcFileButton.disabled) closePcFileMenu();
    find('[data-work-library-button]').setAttribute('aria-pressed',String(workLibrary.active));
  }
  function openWorkLibrary(control) {
    if (busy || tutorialReturn) return;
    positionTools.close();
    assetPanel.close();
    closeLayers();
    environment.close();
    artCrop.close();
    mobile.show('inspector');
    workLibrary.open(control);
  }

  async function useLibraryWork(action,work,source,active) {
    if (!opened || !mounted || busy || dialog.open || tutorialReturn) return false;
    const label = work?.name;
    const description = label ? '继续编辑「'+label+'」会替换工作台里的当前草稿。库内作品继续保留。'
      : '从空白开始会替换工作台里的当前草稿。库内作品继续保留。';
    if ((action === 'edit' && !await allowDiscard(false,description)) || !active() || !opened || busy || tutorialReturn) return false;
    setBusy(true);
    try {
      if (action === 'apply') await persistRecovery();
      else await drainRecovery();
      works = source?.revision ? await workStorage.library.use(source,action === 'edit' ? 'resume' : 'apply') :
        await workStorage.write(action === 'edit' ? 'start' : 'applyLibrary',work ?? {name:DEFAULT_WORK_NAME,overrides:{}});
      if (action === 'edit') {
        loadDraft(works.resume);
        editingBaseline = works.baseline;
        baselineSaved = !!works.editing;
        rememberRecovery();
        isEdit = true;
        selection = '';
        notice.textContent = label ? '正在编辑「'+label+'」。' : '';
      } else {
        close();
        reportClosed('已应用「'+work.name+'」。',true);
      }
      return true;
    } finally {
      setBusy(false);
      if (!opened && !launcher.disabled) environment.focusEntry();
    }
  }

  function openWorkbench() {
    if (busy || opened) return;
    const capped = works.applied?.overrides.chatWidth?.mode === 'shared';
    const nativeWidth = document.querySelector(capped ? '#sheld' : '#chat')?.getBoundingClientRect().width;
    slot.style.setProperty('--desktop-preview-width',desktopPreviewWidth(nativeWidth)+'px');
    opened = true;
    mobile.show('directory');
    syncEnvironment();
    selection = '';
    isEdit = true;
    hex.removeAttribute('aria-invalid');
    editingBaseline = works.baseline ?? works.resume ?? {name:DEFAULT_WORK_NAME,overrides:{}};
    baselineSaved = !!works.editing;
    loadDraft(works.resume ?? editingBaseline);
    rememberRecovery();
    refreshFontChoices();
    notice.textContent = responsive.matches && works.applied ? '酒馆当前应用「'+works.applied.name+'」。' : '';
    syncViewport();
  }
  const tutorial = createPcTutorial(document,find('[data-pc-tutorial]'),{
    tourSlot:find('[data-pc-tour-slot]'),
    hasChat:()=>preview.available('body'),
    isEditing:()=>isEdit,
    onChooseChat({mobile:mobileLesson}) {
      const previousMode = isEdit;
      const practice = tutorialReturn;
      const hadCharacterDrawer = tutorialPageOpen('characters');
      const stillChoosing = ()=>tutorialReturn === practice && !!practice && opened && mounted;
      if (isEdit) setWorkbenchMode(false);
      const opening = (async()=>{
        if (tutorialPageOpen('presets')) await preview.closePage('presets');
        if (mobileLesson && !hadCharacterDrawer && stillChoosing()) await preview.openPage('characters');
      })();
      return async ()=>{
        await opening;
        if (!stillChoosing()) return;
        // Finish the native operation before switching back into editor mode.
        // Presenting the editor earlier can discard a queued close request.
        if (!hadCharacterDrawer && tutorialPageOpen('characters')) await preview.closePage('characters');
        if (stillChoosing() && isEdit !== previousMode) setWorkbenchMode(previousMode);
      };
    },
    onExit:finishTutorial,
  });
  function setTutorialWidth(width) {
    slot.dataset.width = width;
    for (const button of workbench.querySelectorAll('button[data-width]'))
      button.setAttribute('aria-pressed',String(button.dataset.width === width));
  }
  function closeTutorialCourses(restoreFocus=false) {
    if (tutorialCourses.hidden) return;
    tutorialCourses.hidden = true;
    tutorialCourses.hidePopover();
    tutorialEntry.setAttribute('aria-expanded','false');
    if (restoreFocus && !tutorialCourseControl.hidden) tutorialEntry.focus({preventScroll:true});
  }
  function closePcFileMenu(restoreFocus=false) {
    if (pcFilePanel.hidden) return;
    pcFilePanel.hidden = true;
    pcFilePanel.hidePopover();
    pcFileButton.setAttribute('aria-expanded','false');
    if (restoreFocus && !pcFileButton.disabled && responsive.matches) pcFileButton.focus({preventScroll:true});
  }
  function positionPcMenu(panel,trigger) {
    const bounds = trigger.getBoundingClientRect();
    panel.style.top = `${bounds.bottom + 6}px`;
    panel.style.right = `${Math.max(8,view.innerWidth - bounds.right)}px`;
  }
  function openPcMenu(panel,trigger) {
    positionPcMenu(panel,trigger);
    panel.hidden = false;
    panel.showPopover();
    trigger.setAttribute('aria-expanded','true');
  }
  function setTutorialSearch(query) {
    if (tutorialSearch.value === query) return;
    tutorialSearch.value = query;
    tutorialSearch.dispatchEvent(new view.Event('input',{bubbles:true}));
  }
  function tutorialDirectoryTarget(id) {
    const button = choices.find(choice=>choice.dataset.object === id);
    return {
      target:()=>button,
      reveal() {
        if (button.hidden) setTutorialSearch('');
        for (let branch = button.closest('details'); branch; branch = branch.parentElement.closest('details')) branch.open = true;
      },
    };
  }
  function finishTutorial() {
    if (!tutorialReturn) return;
    tutorial.stop();
    tutorialReturn.sharedExample?.dispose();
    const previous = tutorialReturn;
    tutorialReturn = null;
    positionTools.close();
    environment.close();
    closeLayers();
    assetPanel.close();
    artCrop.close();
    loadDraft({name:previous.name,overrides:{}});
    draft = previous.draft;
    editingBaseline = previous.editingBaseline;
    baselineSaved = previous.baselineSaved;
    ({selection,isEdit,avatarRole,metadataRole,inputSelection,messageRole,statsRole,pendingIcon} = previous);
    Object.assign(selectedArtwork,previous.artwork);
    Object.assign(selectedText,previous.text);
    setTutorialSearch('');
    for (const [branch,wasOpen] of previous.directoryDetails) branch.open = wasOpen;
    setTutorialSearch(previous.search);
    for (const [element,wasOpen] of previous.details) if (element.isConnected) element.open = wasOpen;
    setTutorialWidth(previous.width);
    notice.textContent = previous.notice;
    renderWork();
    presentEditor();
    if (previous.phone) mobile.show(previous.mobileSection);
    updateLayout();
    tutorialDirectory.scrollTop = previous.directoryScroll;
    if (previous.chat?.isConnected) previous.chat.scrollTop=previous.chatScrollTop;
    setBusy(true);
    void restoreTutorialPages(previous.pages).finally(()=>{
      setBusy(false);
      if (opened && mounted && responsive.matches && !tutorialEntry.disabled && tutorialEntry.getClientRects().length)
        tutorialEntry.focus({preventScroll:true});
    });
  }
  const tutorialPageIds = Object.keys(TAVERN_PAGES);
  const tutorialPageOpen = id=>!!document.querySelector(TAVERN_PAGES[id].root)?.classList.contains('openDrawer');
  async function restoreTutorialPages(original) {
    await preview.waitForPageNavigation();
    for (const id of tutorialPageIds) {
      if (!opened || tutorialReturn) return;
      if (!original.has(id) && tutorialPageOpen(id)) await preview.closePage(id);
    }
    for (const id of original) {
      if (!opened || tutorialReturn) return;
      if (!tutorialPageOpen(id)) await preview.openPage(id);
    }
  }
  function readingTutorialImage(key,name) {
    if (!(tutorialReturn?.basic || tutorialReturn?.phoneReading) || tutorial.exampleImage !== key) return {};
    const file=key+'.png', folder=tutorialReturn.phoneReading ? 'floral-reference' : 'desktop-portrait';
    const url=new URL('./materials/builtin-works/images/reading/'+folder+'/'+file,import.meta.url).href;
    return {practiceImage:{kind:'image',id:'tutorial-reading-'+key,name,file,url,image:url}};
  }
  function tutorialDirectoryGroup(label) {
    return [...find('.tree').children].map(branch=>branch.querySelector(':scope > summary'))
      .find(summary=>summary?.textContent.trim() === label);
  }
  function tutorialMetadataOrigin(key) {
    const id=key === 'name' ? 'metadataName' : 'metadataTime';
    if (selection !== id || !isEdit) return null;
    const settings=avatarDraftValue('metadata');
    const area=metadataItem(settings,metadataRole,key)?.region ?? 'header';
    if (area !== 'header') return null;
    const card=preview.targetFor(id)?.closest(CHAT_CARD);
    const frame=slot.getBoundingClientRect();
    const geometry=card && metadataGeometry(card,view,'header');
    if (!geometry || geometry.top < frame.top+8 || geometry.top > frame.bottom-24) return null;
    const right=Math.min(frame.right-14,geometry.left+geometry.width);
    const left=Math.max(frame.left+12,right-83);
    return right-left >= 60 ? {top:geometry.top,left,width:right-left} : null;
  }
  function basicSharedExample() {
    const practice=tutorialReturn;
    const title=['#respective-presets-block .standoutHeader','#range_block_openai .standoutHeader'];
    const targets={
      sharedText:['#range_block_openai label:not(.menu_button)', '#respective-presets-block .standoutHeader strong span'],
      sharedPanel:[],
      sharedTitles:title,
      sharedButtons:['#respective-presets-block [data-preset-manager-import]', '#import_oai_preset', '#respective-presets-block [data-preset-manager-export]', '#export_oai_preset'],
    };
    let section='', pending=false, openedHere=false, failed='', tint=null, run=0;
    const root=()=>document.querySelector(TAVERN_PAGES.presets.root);
    function dispose() {
      tint?.remove(); tint=null;
      section='';pending=false;failed='';run++;
    }
    function close() {
      const closePage=openedHere;
      openedHere=false;
      dispose();
      if (closePage) void Promise.resolve(preview.waitForPageNavigation()).then(()=>{
        if (tutorialReturn === practice && !section && tutorialPageOpen('presets')) return preview.closePage('presets');
      });
    }
    async function toggle(id) {
      if (section === id) {close();return;}
      const token=++run;
      section=id;pending=true;failed='';
      openedHere=!tutorialPageOpen('presets');
      if (openedHere) await preview.openPage('presets');
      if (tutorialReturn !== practice || token !== run) return;
      pending=false;
      if (!tutorialPageOpen('presets')) {section='';failed='未能打开预设面板，可以重试。';return;}
      if (id === 'sharedText' && !draft.get('sharedPanel')?.background) {
        tint=document.createElement('style');
        tint.textContent='#left-nav-panel#left-nav-panel{background-color:#fdfaf9!important}';
        document.head.append(tint);
      }
    }
    function nextTarget(id) {
      const drawer=root();
      if (!drawer?.classList.contains('openDrawer')) return null;
      if (id === 'sharedPanel') return drawer;
      for (const selector of targets[id]) {
        const node=[...drawer.querySelectorAll(selector)].find(node=>{
          const rect=node.getBoundingClientRect(), css=view.getComputedStyle(node);
          const box=drawer.getBoundingClientRect();
          return rect.width > 10 && rect.height > 10 && css.visibility === 'visible' && rect.bottom > box.top && rect.top < box.bottom;
        });
        if (node) return node;
      }
      return null;
    }
    return {close,dispose,reset:()=>{ if (section && selection !== section) close(); },for(id) {
      if (section === id && !pending && !tutorialPageOpen('presets')) {openedHere=false;dispose();}
      if (selection !== id || !isEdit) return null;
      const active=section === id && !pending;
      const target=active ? nextTarget(id) : null;
      return {active,pending:section === id && pending,target,
        status:failed || (active && !target ? '当前预设页没有可标出的示例控件。' : ''),
        toggle:()=>void toggle(id)};
    }};
  }
  const tutorialFinishCopy = '点「完成引导」，回到原草稿。练习不会存进作品库。做自己的作品时，点顶部「保存」，第一次填写名称。下次从作品库点「继续编辑」。';
  function tutorialSteps() {
    const guide = (title,copy,selector,arrowEdge) => ({title,copy,target:()=>find(selector),arrowEdge});
    const directoryGroup = (label,title,copy)=>({title,copy,chapter:'编辑目录',arrowEdge:'right',target:()=>tutorialDirectoryGroup(label)});
    return [
      guide('左侧 · 编辑目录','按区域找要改的地方，例如头像、正文和消息输入区。先用示例作品熟悉工作台，结束后回到原作品。','.directory-heading','right'),
      {...guide('中间 · 酒馆预览','这里会实时显示修改后的样子。','.preview-slot','top'),outlineOnly:true},
      {title:'右侧 · 属性',copy:'选中一个区域后，这里会显示它的设置，例如颜色、尺寸和位置。',arrowEdge:'left',
        target:()=>find('[data-no-selection]').hidden ? find('.property-title') : find('[data-no-selection] h2'),
        enter:()=>selectObject(preview.available('avatarPhoto') ? 'avatarPhoto' : '',undefined,{focusHeading:false})},
      guide('桌面与模拟手机宽度','切换宽度，可以看同一套美化在桌面和窄屏下的排版。','[aria-label="预览宽度"]','bottom'),
      guide('编辑与体验','编辑｜点预览里想改的地方，右侧会打开对应设置。\n体验｜可以照常操作酒馆。','[aria-label="交互模式"]','bottom'),
      guide('作品库与素材库','作品库：从空白开始，或继续编辑已有作品。做自己的作品时，点顶部「保存」，第一次填写名称。\n素材库：查找做美化用的图片和图标等素材。','.workbench-library-tools','top'),
      guide('撤销','撤回刚才的修改。','[data-undo]','bottom'),
      directoryGroup('共用外观','共用外观','共用外观是给酒馆各个页面设置默认外观的地方。页面也可以单独设置。'),
      directoryGroup('酒馆顶栏','酒馆顶栏','酒馆顶栏是预览上方的一排入口。这里可以改顶栏的背景、间距和每个图标。'),
      directoryGroup('首页','首页','首页是打开聊天前的界面。这里可以改酒馆标志、首页装饰和最近聊天卡片。'),
      directoryGroup('聊天','聊天','这里管理头像区、正文、思维链、消息底部和消息输入区。'),
      directoryGroup('页面 · 预设','各个页面','预设、设置、世界书等页面，可以在各自的目录里改背景、标题和内容。'),
    ];
  }
  const plainBodySample=()=>{
    const body=preview.targetFor('body');
    const node=body?.matches('.mes_text') ? body : body?.querySelector('.mes_text');
    return node ? {node,customInk:!!draft.current('body')} : null;
  };
  function basicTutorialSteps() {
    const configure = (id,title,copy,target,{chapter='卡片与头像区',requiresChat=true,intro='',...options}={})=>{
      const directory=tutorialDirectoryTarget(id);
      const path=`${objects[id].section} / ${objects[id].name}`.replaceAll(' / ',' → ');
      return {
        title,chapter,requiresChat,followTarget:true,...options,
        copy:()=>selection === id ? (typeof copy === 'function' ? copy() : copy) : `${intro}在左侧目录打开「${path}」。`,
        target:()=>selection === id ? target() : directory.target(),
        reveal:()=>{ if (selection !== id) directory.reveal(); },
      };
    };
    const control = selector=>()=>find(selector);
    const color = selector=>()=>find(selector).closest('.composer-color');
    const section = selector=>()=>find(selector).closest('fieldset') ?? find(selector);
    const withColor = (id,title,selector,copy,example,options={})=>configure(id,title,copy,color(selector),{
      ...options,sampleColor:()=>selection === id ? example : '',
    });
    const sharedExample=tutorialReturn.sharedExample=basicSharedExample();
    const sharedColor = (id,title,selector,copy,example)=>withColor(id,title,selector,
      copy,example,{
        chapter:'共用外观',requiresChat:false,effect:()=>sharedExample.for(id),leave:sharedExample.close,
      });
    const closeSharedPreview=()=>{
      const current=tutorialReturn;
      const page=current?.fieldEffectPage;
      if (!page || current.pages.has(page)) return;
      void Promise.resolve(preview.waitForPageNavigation()).then(()=>{
        if (tutorialReturn === current && tutorialPageOpen(page)) return preview.closePage(page);
      });
    };
    const exampleInLibrary = key=>{
      const builtin=find('[data-material-source="builtin"]');
      return builtin.getAttribute('aria-pressed') === 'true' ? find(`[data-material-id="tutorial-reading-${key}"]`) : builtin;
    };
    const avatarArtPanel='[data-send-art-fields]';
    const bannerExists=()=>!!artValue('avatarArt')?.layers.length;
    const bodyPanelOpen=()=>!!draft.get('bodyPanel')?.enabled;
    const hasBodyColor=()=>!!draft.get('body');
    const metadataPositioned=key=>metadataItem(avatarDraftValue('metadata'),metadataRole,key)?.y !== undefined;
    const metadataStep=(key,title,copy,example)=>{
      const id=key === 'name' ? 'metadataName' : 'metadataTime';
      return configure(id,title,copy,()=>metadataPositioned(key) ? find('[data-metadata-item] [data-metadata-picker]').closest('.composer-color') :
        find('[data-metadata-item] [data-metadata-value="flow"]').closest('fieldset'),{
        chapter:'名字与时间',sampleColor:()=>selection === id ? example : '',origin:()=>tutorialMetadataOrigin(key),
      });
    };
    const bottomChapter='消息底部与输入区';
    const hasSendBackground=()=>!!draft.get('sendFrame')?.color;
    const hasCustomSendBorder=()=>draft.get('sendFrame')?.borderColorMode === 'solid';
    const imagePanelOptions=(sectionId,exampleImage)=>({exampleImage,leave:()=>assetPanel.closeTarget(sectionId)});
    return [
      {title:'《少女之书（二）》桌面版',chapter:'成品预览',
        result:new URL('./materials/tutorial/reading-desktop-result.png',import.meta.url).href,
        copy:'跟着示例，从空白做出一页聊天美化，练习头像、正文和输入区的布局与配色。这是一份练习稿，结束后回到原作品。'},
      {title:'页面的默认外观',chapter:'共用外观',
        copy:'「共用外观」先给多个页面设一套默认样式，需要时再单独改某一页。',
        target:()=>tutorialDirectoryGroup('共用外观')},
      sharedColor('sharedText','默认文字颜色','[data-shared-text-picker="color"]',
        '把示例色值填进「默认文字颜色」旁的色值框，按 Tab 确认。后面的颜色都可以这样改。点「查看效果」，在预设面板里看文字颜色的变化。','#52393A'),
      sharedColor('sharedPanel','共用背景板','[data-shared-panel-picker="background"]',
        '填入示例色值，再点「查看效果」，看看预设面板的背景颜色。','#FDFAF9'),
      sharedColor('sharedTitles','各页面标题','[data-shared-title-picker="background"]',
        '在「文本框」里改「底色」，给页面标题背后的色块换色。','#F2E7E9'),
      sharedColor('sharedButtons','按钮样式','[data-shared-button-picker="background"]',
        '「底色」改的是设置面板里的按钮背景。','#FCF5F5'),
      configure('sharedFields','输入框与下拉框',()=>fieldEffectPage ?
        '填入示例「背景色」，看看刚才标出的控件怎么变。' : fieldEffectMissing ?
        '填入示例「背景色」，给输入框和下拉框换底色。' :
        '点右侧属性里的「查看效果」，先看这项设置会改到哪些输入框和下拉框。',
      ()=>fieldEffectPage || fieldEffectMissing ? color('[data-shared-field-picker="background"]')() : fieldEffectView,{
        chapter:'共用外观',requiresChat:false,sampleColor:()=>selection === 'sharedFields' ? '#FFFDFC' : '',
        leave:()=>{ clearFieldEffect(); closeSharedPreview(); },
      }),
      withColor('cardLayout','消息卡片','[data-card-picker="baseColor"]',
        '消息卡片包住头像和正文。这里把「底色」设成暖白，再在「边框」里把「圆角」设为 20 px。','#FDF9F5',{
        intro:'消息卡片包住头像和正文。',
      }),
      configure('avatarArea','头像区高度','「头像区总高度」可设为 270 px，给下一步的横幅留出位置。',
        control('[data-avatar-area] [data-avatar-value="common"]')),
      configure('avatarArt','放入头像区横幅',()=>assetPanel.active ?
        '在素材库的「内置」里，把「仰脸小猫横幅」拖到预览中的头像区。' : bannerExists() ?
        '横幅已放入，位置跟着拖入的落点。先在「调整尺寸」关闭「锁定比例」，将宽度设为 100%、高度设为 190 px。再到「位置」，把横向选为「左边」、纵向选为「上边」，「距左边」和「距上边」都填 0，横幅就会贴齐左上角。' :
        '点「从素材库选」，下一步把横幅拖到预览中的头像区。',
      ()=>assetPanel.active ? exampleInLibrary('banner') : bannerExists() ? find(avatarArtPanel+' [data-art-image-size]') : find(avatarArtPanel+' [data-art-add]'),
      imagePanelOptions('avatarArt','banner')),
      configure('avatarPhoto','小圆头像',
        '头像用「普通显示」。把「头像比例」设为「自由比例」后，「头像宽度」和「头像高度」都可以设为 88 px。圆角设为 44 px，开启「贴齐头像区底部」，头像就会留在横幅下方。',
        section('[data-avatar-photo] [data-avatar-value="widthPx"]')),
      metadataStep('name','名字位置与颜色',
        '名字在头像区下方。「文字摆放」设为「叠在当前区域上」，预览里的虚线标着「上下移动」的 0。示例可填 192 px。「文字样式」中可用 24 px 的字号和深棕色，让名字在浅底上清楚可见。','#52393A'),
      metadataStep('time','时间位置与颜色',
        '时间在名字下方。「文字摆放」也用「叠在当前区域上」，示例可填 224 px。「文字样式」中可用 15 px 的字号和稍浅的棕粉色。','#87646B'),
      configure('body','正文文字与排版',()=>hasBodyColor() ?
        '看看预览里的「示例正文」是否变成深棕色。带引号的对白由「对白颜色」单独设置，斜体旁白可能保留酒馆原来的颜色。「字号」可设为 18 px，「行高」可设为 1.5。' : '把示例色值填进「文字颜色」，预览里以「示例正文：」开头的那一行会变成深棕色。带引号的对白可用「对白颜色」单独设置，斜体旁白可能保留酒馆原来的颜色。',
      ()=>hasBodyColor() ? find('[data-body-text-value="lineHeight"]').closest('fieldset') : colorField,{
        chapter:'正文',intro:'正文是消息的阅读区。',plainBodySample:()=>selection === 'body' ? plainBodySample() : null,sampleColor:()=>selection === 'body' && !hasBodyColor() ? '#52393A' : '',
      }),
      configure('body','正文背景卡片',()=>assetPanel.active ?
        '在「内置」里点击「正文角叶」，就会放到正文背景卡片的右下角。' :
        bodyPanelOpen() ? '「底色」可以设成浅暖白。在「正文底纹」的「右下角」选择图片，可以放进原作的角叶。' :
        '开启「显示背景卡片」，给正文加一层底色。',
      ()=>assetPanel.active ? exampleInLibrary('body-leaves') : bodyPanelOpen() ?
        find('[data-body-panel-picker="color"]').closest('fieldset') : find('[data-body-panel-value="enabled"]'),{
        chapter:'正文',...imagePanelOptions('body','body-leaves'),sampleColor:()=>selection === 'body' && bodyPanelOpen() && !assetPanel.active ? '#FFFCF9' : '',
      }),
      configure('messageButtons','消息底部的按钮',
        '消息底部可以放「编辑」和「更多」。分别把这两个按钮的「所在区域」选为「消息底部」。',
        section('[data-action-group="edit"] [name="region"]'),{chapter:bottomChapter,intro:'消息底部可以放操作按钮。'}),
      configure('sendFrame','消息输入区外框',
        '消息输入区在聊天画面最下方。「底色」为整条输入区铺底。「边框颜色」选「自定义颜色」后会出现「色号」，可用浅粉色和 1 px 的边框。',
        ()=>!hasSendBackground() ? color('[data-send-frame-picker="color"]')() : hasCustomSendBorder() ?
          color('[data-send-frame-picker="borderColor"]')() : find('[data-send-frame-value="borderColorMode"]'),{
          chapter:bottomChapter,sampleColor:()=>selection === 'sendFrame' ? hasSendBackground() ? '#EAB8C3' : '#FDF9F5' : '',
        }),
      {title:'体验当前美化',chapter:'体验与完成',copy:'切到「体验」，可以边看现在的美化效果，边照常操作酒馆。',target:()=>find('[data-mode="experience"]')},
      {title:'引导结束',chapter:'体验与完成',copy:tutorialFinishCopy},
    ];
  }
  function mobileTutorialSteps(reading=false) {
    const directoryButton=find('[data-mobile-panel="directory"]');
    const propertyButton=find('[data-mobile-panel="inspector"]');
    const editButton=find('[data-mode="edit"]');
    const experienceButton=find('[data-mode="experience"]');
    const change = (id,title,path,copy,field,exampleImage)=>{
      const directory=tutorialDirectoryTarget(id);
      return {title,outlineOnly:true,requiresChat:true,exampleImage,
        enter(){
          mobile.show(selection === id ? 'inspector' : 'directory');
          directory.reveal();
        },
        leave:()=>assetPanel.closeTarget(id),
        reveal(){if (mobile.section === 'directory') directory.reveal();},
        copy:()=>selection === id && mobile.section === 'inspector' && isEdit ? (typeof copy === 'function' ? copy() : copy) :
          !isEdit ? '先点下方的「编辑」，再到目录找这项设置。' : '在「目录」点'+path+'。下半屏会切到属性。',
        target:()=>!isEdit ? editButton : selection === id && mobile.section === 'inspector' ?
          (typeof field === 'function' ? field() : find(field)) : mobile.section === 'directory' ? directory.target() :
          selection === id ? propertyButton : directoryButton,
      };
    };
    const chatStep={title:'打开一段聊天',requiresChat:true,outlineOnly:true,
      copy:'接下来用预览区里的消息练习。',target:()=>slot};
    const experience={title:'看看读起来怎么样',requiresChat:true,outlineOnly:true,
      copy:'点下方的「体验」，滑动看看正文。想继续调，再切回「编辑」。',target:()=>experienceButton};
    const finish={title:'练习完成',copy:tutorialFinishCopy};
    if (reading) {
      const art='[data-send-art-fields] ';
      const asset=key=>find('[data-material-source="builtin"]').getAttribute('aria-pressed') === 'true' ?
        find('[data-material-id="tutorial-reading-'+key+'"]') : find('[data-material-source="builtin"]');
      const hasFrame=()=>!!floralFrame();
      const avatarDisplay=()=>find('[data-avatar-photo] [data-avatar-value="display"]');
      const bodyBg=()=>!!draft.get('bodyPanel')?.enabled;
      const hasBodyCorner=()=>bodyBg() && !!draft.get('bodyPanel').artwork?.slots?.corner;
      return [
        {title:'跟做《少女之书（一）》',copy:'从空白做一页手机聊天美化：给头像套上花窗，再调整名字、正文和输入区。这是一份练习稿，结束后回到原作品。'},
        chatStep,
        change('cardLayout','消息卡片底色','「聊天 / 整条消息 / 卡片样式」',
          '把「底色」填成 #FCFBFA，头像和正文背后的整张消息卡片都会换色。再把「边框」里的「圆角」设为 10 px。','[data-card-look="baseColor"]'),
        change('avatarArea','给花窗留出位置','「聊天 / 头像区 / 头像区高度与整体缩放」',
          '把「头像区总高度」设为 221 px，给下一步的花窗相框留出空间。','[data-avatar-area] [data-avatar-value="common"]'),
        change('avatarPhoto','让头像铺满顶部','「聊天 / 头像区 / 头像 / 头像尺寸与位置」',
          ()=>avatarDisplay().value === 'fill' ?
            '到预览区的消息顶部确认头像已铺满，再点「下一步」。没看到头像时，可在「体验」里滑到消息顶部。' :
            '把「显示方式」选为「铺满卡片顶部」。',
          avatarDisplay),
        change('avatarFraming','套上花窗相框','「聊天 / 头像区 / 头像 / 取景与效果」',
          ()=>assetPanel.active ? '在素材库的「内置」点「花窗相框」，不用拖。' : !hasFrame() ?
            '在「头像框」里点「添加花窗相框」，再从素材库选图。' : '花窗相框已加到头像上，可以点「下一步」。',
          ()=>assetPanel.active ? asset('frame') : find(hasFrame() ? '[data-avatar-floral-visible]' : '[data-avatar-floral-choose]'),'frame'),
        change('metadataLayout','名字和时间排在头像下','「聊天 / 头像区 / 名字与时间 / 文字排列」',
          '先把「排列方式」选为「名字与时间横排」，再到下方出现的「名字与时间位置」，选择「接在铺满头像下方」。',
          ()=>find('[data-metadata-row-position]').hidden
            ? find('[data-metadata-layout] [data-metadata-value="arrangement"]')
            : find('[data-metadata-value="belowAvatar"]')),
        {...change('body','正文用深棕色','「聊天 / 正文 / 文字与排版」',
          '把「文字颜色」填成 #583B3D，预览区里以「示例正文：」开头的那一行会变成深棕色。再把「字号」设为 14、「行高」设为 1.7。',
          ()=>find('[data-body-color-slot] input[type="text"]') ?? find('[data-body-text-value="size"]')),plainBodySample},
        change('body','给正文加底色','「聊天 / 正文 / 文字与排版」',
          ()=>bodyBg() ? '把「底色」填成 #FFFEFD，只给正文背后这块换色。改完再去加右下角装饰。' :
            '先开启「显示背景卡片」。它只在正文背后加一层底板，不改整张消息卡片。',
          ()=>find(bodyBg() ? '[data-body-panel-value="color"]' : '[data-body-panel-value="enabled"]')),
        change('body','给正文加右下角装饰','「聊天 / 正文 / 文字与排版」',
          ()=>assetPanel.active ? '在「内置」点「正文右下书花」，把它加到正文右下角。' : !bodyBg() ?
            '先开启「显示背景卡片」，再在「正文底纹」的「右下角」点「选择图片」。' : hasBodyCorner() ?
            '右下角装饰已添加，可以点「下一步」。' : '在「正文底纹」的「右下角」点「选择图片」。',
          ()=>assetPanel.active ? asset('body-book') : hasBodyCorner() ? null :
            find(bodyBg() ? '[data-body-art-pick="corner"]' : '[data-body-panel-value="enabled"]'),'body-book'),
        change('sendFrame','给消息输入区收尾','「聊天 / 消息输入区 / 外框」',
          '把「底色」填成 #FAF9F8，「圆角」设为 9 px。这里改的是底部输入框和按钮背后的整条底板，不是输入框本身。',
          '[data-send-frame-value="color"]'),
        experience,finish,
      ];
    }
    return [
      {title:'认识工作台',outlineOnly:true,copy:'上半屏看酒馆，下半屏用「目录」找设置，在「属性」里修改。点顶栏的小鸟打开素材库。这是一份练习稿，结束后回到原作品。',target:()=>find('[data-mobile-assets]')},
      chatStep,
      change('cardLayout','给消息卡片换底色','「聊天 / 整条消息 / 卡片样式」',
        '在下方把「底色」填成 #FDF9F5，点输入框外确认。预览区的整张消息卡片会换成浅色。','[data-card-look="baseColor"]'),
      change('body','把正文调大一点','「聊天 / 正文 / 文字与排版」',
        '把「字号」设为 18，看看上半屏的消息正文怎么变。','[data-body-text-value="size"]'),
      experience,finish,
    ];
  }
  async function startTutorial(course) {
    const phoneReading=course === 'mobile-reading', phone=phoneReading || course === 'mobile', rightLayout=()=>phone !== responsive.matches;
    if (!mounted || !rightLayout() || busy || tutorialReturn || dialog.open || workLibrary.preview) return;
    const basic = course === 'basic';
    closeTutorialCourses();
    themeExport.close();
    setBusy(true);
    try {
      await persistRecovery();
      const work = phone ? {name:phoneReading ? '少女之书（一）· 引导' : '手机美化 · 引导',overrides:{}} : basic ? {name:'少女之书（二）· 引导',overrides:{}} :
        {...await builtinWorks.find(item=>item.id==='reading-desktop-portrait').load(),name:'少女之书（二）· 示例'};
      if (!mounted || !rightLayout()) return;
      const chat = document.querySelector('#chat');
      const firstAvatar = document.querySelector(CHAT_AVATAR);
      const search = tutorialSearch.value, directoryScroll = tutorialDirectory.scrollTop;
      setTutorialSearch('');
      tutorialReturn = {basic,phone,phoneReading,mobileSection:mobile.section,pages:new Set(tutorialPageIds.filter(tutorialPageOpen)),
        draft,editingBaseline,baselineSaved,selection,isEdit,avatarRole,metadataRole,inputSelection,messageRole,statsRole,pendingIcon,
        name:workName.value,width:slot.dataset.width,notice:notice.textContent,artwork:{...selectedArtwork},text:{...selectedText},chat,chatScrollTop:chat?.scrollTop,
        search,directoryScroll,directoryDetails:[...tutorialDirectory.querySelectorAll('details')].map(element=>[element,element.open]),
        details:[...document.querySelectorAll('#chat details.mes_reasoning_details')].map(element=>[element,element.open])};
      workLibrary.close();
      positionTools.close();
      environment.close();
      closeLayers();
      assetPanel.close();
      artCrop.close();
      isEdit=true;
      selection='';
      avatarRole=firstAvatar?.closest(CHAT_CARD)?.getAttribute('is_user') === 'true' ? 'user' : 'ai';
      editingBaseline=work;
      baselineSaved=false;
      loadDraft(editingBaseline);
      setTutorialWidth(phone ? 'phone' : 'desktop');
      if (phone) mobile.show('directory');
      notice.textContent='';
      renderWork();
      presentEditor();
      updateLayout();
      tutorial.start(phone ? mobileTutorialSteps(phoneReading) : basic ? basicTutorialSteps() : tutorialSteps(),{tour:!phone && !basic,mobile:phone});
    } catch(error) {
      if (tutorialReturn) finishTutorial();
      notice.textContent='新手教程未能打开。'+error.message;
    } finally { setBusy(false); }
  }
  mobileTutorialEntry.addEventListener('click',()=>void startTutorial('mobile'));
  mobileReadingEntry.addEventListener('click',()=>void startTutorial('mobile-reading'));
  tutorialEntry.addEventListener('click',()=>{
    closePcFileMenu();
    if (!tutorialCourses.hidden) { closeTutorialCourses(); return; }
    openPcMenu(tutorialCourses,tutorialEntry);
    tutorialCourses.querySelector('[data-pc-course]').focus({preventScroll:true});
  });
  for (const course of tutorialCourses.querySelectorAll('[data-pc-course]'))
    course.addEventListener('click',()=>void startTutorial(course.dataset.pcCourse));
  tutorialCourses.querySelector('[data-pc-course-close]').addEventListener('click',()=>closeTutorialCourses(true));
  tutorialCourseControl.addEventListener('keydown',event=>{
    if (!tutorialCourses.hidden && event.key === 'Escape') {
      event.stopPropagation();
      closeTutorialCourses(true);
    }
  });
  view.addEventListener('pointerdown',event=>{
    if (!tutorialCourses.hidden && !event.composedPath().includes(tutorialCourseControl)) closeTutorialCourses();
    if (!pcFilePanel.hidden && !event.composedPath().includes(pcFileControl)) closePcFileMenu();
  },true);
  pcFileButton.addEventListener('click',()=>{
    if (pcFileButton.disabled || tutorialReturn) return;
    if (!pcFilePanel.hidden) { closePcFileMenu(true); return; }
    closeTutorialCourses();
    openPcMenu(pcFilePanel,pcFileButton);
    pcFilePanel.querySelector('button:not(:disabled)')?.focus({preventScroll:true});
  });
  pcFileControl.addEventListener('keydown',event=>{
    if (event.key !== 'Escape' || event.isComposing || pcFilePanel.hidden) return;
    event.stopPropagation();
    closePcFileMenu(true);
  });
  pcFileControl.addEventListener('focusout',event=>{
    if (!pcFileControl.contains(event.relatedTarget)) closePcFileMenu();
  });
  const floatMenu = find('[data-float-menu]');
  const floatOpen = find('[data-float-open]');
  const floatToggle = find('[data-float-toggle]');
  const floatRoot = launcher.closest('.launcher');
  const floatQuick = find('[data-float-quick]');
  const quick = createThemeQuick(document,shadow,syncFloatingMenu);
  const mobileFloating = ()=>!responsive.matches && !floatRoot.hidden;
  let floatDrag, floatComposerObserver;
  function syncFloatingDrag() {
    if (!mobileFloating()) {
      if (!floatDrag) return;
      floatComposerObserver?.disconnect();
      floatComposerObserver = null;
      floatDrag.destroy();
      floatDrag = null;
      for (const key of ['left','right','top','bottom']) floatRoot.style.removeProperty(key);
      for (const key of ['data-floating-placed','data-floating-side','data-floating-below']) floatRoot.removeAttribute(key);
      return;
    }
    if (floatDrag) { floatDrag.sync();return; }
    const composer = document.getElementById('form_sheld');
    floatRoot.setAttribute('data-floating-placed','');
    floatDrag = installLauncherDrag({launcher:floatRoot,handle:launcher,touchTap:true,key:'huijing.workbench.v2.floating.position',
      region() {
        const viewport = view.visualViewport, top = viewport?.offsetTop ?? 0;
        const bottom = top+(viewport?.height || view.innerHeight);
        const box = composer?.getBoundingClientRect();
        return {bottom:box?.height && box.top > top+60 && box.top < bottom ? box.top : bottom};
      },
      defaultTop({top,height}) {
        const viewport = view.visualViewport;
        return Math.min(top,(viewport?.offsetTop ?? 0)+(viewport?.height || view.innerHeight)-height-68);
      },
      onDragStart:()=>closeFloatingMenu(),
      onPosition({left,top,width}) {
        const viewport = view.visualViewport, start = viewport?.offsetLeft ?? 0;
        const halfway = start+(viewport?.width || view.innerWidth)/2;
        floatRoot.dataset.floatingSide = left+width/2 < halfway ? 'left' : 'right';
        floatRoot.toggleAttribute('data-floating-below',top-(viewport?.offsetTop ?? 0) < 108);
      },
    });
    if (composer && view.ResizeObserver) {
      floatComposerObserver = new view.ResizeObserver(()=>floatDrag?.sync());
      floatComposerObserver.observe(composer);
    }
  }
  function closeFloatingMenu(restore=false) {
    if (floatMenu.hidden) return;
    floatMenu.hidden = true;
    launcher.setAttribute('aria-expanded','false');
    if (restore) launcher.focus({preventScroll:true});
  }
  function syncFloatingMenu() {
    syncFloatingDrag();
    const available=!floatRoot.hidden && (quick.available() || (mobileFloating() && !!(works.applied || works.canEnable)));
    floatQuick.hidden=!quick.available();
    floatToggle.hidden=!(works.applied || works.canEnable || quick.available() && quick.canPause());
    if (!available || opened || busy) closeFloatingMenu();
    if (available) {
      launcher.setAttribute('aria-controls',floatMenu.id);
      launcher.setAttribute('aria-expanded',String(!floatMenu.hidden));
    } else {
      launcher.removeAttribute('aria-controls');
      launcher.removeAttribute('aria-expanded');
    }
    launcher.setAttribute('aria-label',available ? '绘境快捷菜单' : '打开绘境 2.0');
    const label=works.applied ? '停用美化' : works.canEnable ? '启用上次美化' :
      quick.isPaused() ? '启用配套特效' : '暂停配套特效';
    if (floatToggle.textContent!==label) floatToggle.textContent=label;
  }
  launcher.addEventListener('click',()=>{
    if (!quick.available() && (!mobileFloating() || !(works.applied || works.canEnable))) { openWorkbench();return; }
    if (!floatMenu.hidden) { closeFloatingMenu(true);return; }
    floatMenu.hidden=false;
    launcher.setAttribute('aria-expanded','true');
    floatOpen.focus({preventScroll:true});
  });
  floatOpen.addEventListener('click',()=>{ closeFloatingMenu();openWorkbench(); });
  floatQuick.addEventListener('click',()=>{ closeFloatingMenu();quick.open(launcher); });
  floatToggle.addEventListener('click',()=>{
    closeFloatingMenu(true);
    if (works.applied || works.canEnable) void write(works.applied ? 'stop' : 'enable');
    else quick.toggle();
  });
  document.addEventListener('pointerdown',event=>{
    if (!floatMenu.hidden && !event.composedPath().includes(floatMenu) && !event.composedPath().includes(launcher))
      closeFloatingMenu();
  },true);
  for (const node of [floatMenu,launcher]) node.addEventListener('keydown',event=>{
    if (event.key!=='Escape' || floatMenu.hidden) return;
    event.preventDefault();event.stopPropagation();closeFloatingMenu(true);
  });
  workName.addEventListener('input',syncWorkStatus);
  find('[data-open-work-library]').addEventListener('click',()=>{
    openWorkbench();
    if (mounted) openWorkLibrary(mobile.actionAnchor(find('[data-work-library-button]')));
  });
  find('[data-home-work-library]').addEventListener('click',()=>openWorkLibrary(find('[data-home-work-library]')));
  find('[data-work-library-button]').addEventListener('click',event=>{
    if (workLibrary.active) workLibrary.close(true);
    else openWorkLibrary(mobile.actionAnchor(event.currentTarget));
  });
  // SillyTavern treats pointer-down events outside its drawers as a request to close them.
  for (const type of ['mousedown','touchstart']) workbench.addEventListener(type,event=>event.stopPropagation());
  choices.forEach(choice => choice.addEventListener('click',() => {
    const id = choice.dataset.object;
    if (id === homeLayerChoice) { openLayers('head:home',choice); return; }
    selectObject(id);
    if (pageObjects[id]) void preview.openPage(pageObjects[id].page);
  }));
  for (const button of shadow.querySelectorAll('[data-input-property]')) {
    button.addEventListener('click',()=>selectObject(button.dataset.inputProperty));
  }
  find('[data-close]').addEventListener('click',requestClose);
  find('[data-save]').addEventListener('click',()=>void saveToLibrary());
  view.addEventListener('pagehide',()=>queueRecovery(true));
  document.addEventListener('visibilitychange',()=>{ if (document.hidden) queueRecovery(true); });
  find('[data-apply]').addEventListener('click',() => write('apply'));
  stop.addEventListener('click',() => write('stop'));
  find('[data-import]').addEventListener('click',() => {
    if (tutorialReturn) return;
    closePcFileMenu(true);positionTools.close();environment.close();closeLayers();workLibrary.close();assetPanel.close();presentEditor();fileField.click();
  });
  fileField.addEventListener('change',importWork);
  find('[data-export]').addEventListener('click',()=>{ closePcFileMenu(true);exportWork(); });
  find('[data-export-theme]').addEventListener('click',event=>{
    if (busy || dialog.open || workLibrary.preview || tutorialReturn) return;
    const control = pcFilePanel.contains(event.currentTarget) ? pcFileButton : event.currentTarget;
    closePcFileMenu();
    positionTools.close();
    assetPanel.close();
    try { void themeExport.open(workSnapshot(),mobile.actionAnchor(control)); }
    catch (error) { notice.textContent = error.message; }
  });
  undo.addEventListener('click',() => { positionTools.close();layers.cancelMove();assetPanel.close();reasoningActionsEditor.clear();draft.undo();renderWork();presentEditor(); });
  find('[data-reset-mobile-share]').addEventListener('click',()=>{
    const saved = mobile.resetShare();
    find('[data-workbench-preference-status]').textContent = saved ? '已恢复默认比例。' : '未能保存手机工作台比例。';
  });
  find('[data-workbench-settings-button]').addEventListener('click',()=>{
    if (environment.active) environment.close(true);
    else {
      workLibrary.close();
      assetPanel.close();
      closeLayers();
      positionTools.close();
      artCrop.close();
      mobile.show('inspector');
      environment.show();
    }
    presentEditor();
  });
  layersButton.addEventListener('click',()=> {
    if (layers.active) { closeLayers(true);presentEditor(); }
    else openLayers(layerGroupFor(selection),layersButton);
  });
  const birdLibrary = find('[data-mobile-assets]');
  birdLibrary.addEventListener('click',()=>{
    if (busy || !mobile.active || workLibrary.preview) return;
    assetPanel.open(null,birdLibrary,'images',{fullscreen:true});
  });
  libraryButton.addEventListener('click',()=> {
    if (assetPanel.active) assetPanel.close(true);
    else assetPanel.open(null,mobile.actionAnchor(libraryButton));
  });
  chooseIcon.addEventListener('click',()=>{
    const page = objects[selection]?.topIconPage;
    const current = draft.get(page ? 'topIcons' : 'sendIcons')?.buttons[page ?? selection];
    assetPanel.open(page ? {section:selection,topIcon:page} : selection,chooseIcon,current?.kind === 'image' ? 'images' : 'icons',
      page ? {label:'酒馆顶栏 / '+TOPBAR_ICONS[page]} : undefined);
  });
  uploadIcon.addEventListener('click',()=>{
    const page = objects[selection]?.topIconPage;
    if (page) assetPanel.openUpload({section:selection,topIcon:page},uploadIcon,'酒馆顶栏 / '+TOPBAR_ICONS[page]);
  });
  iconMode.addEventListener('change',()=>{
    const page = objects[selection]?.topIconPage;
    if (iconMode.value === 'default') {
      if (page) {
        assetPanel.closeTarget(selection);
        commitTopIcon(page,null);
      }
      else commitSendIcon(null);
    }
    else {
      pendingIcon = selection;
      syncProperties();
    }
  });
  inherit.addEventListener('click',() => commit(null));
  picker.addEventListener('input',() => {
    draft.preview(selection,editColor(picker.value));
    renderWork();
    syncProperties();
  });
  picker.addEventListener('change',() => commit(editColor(picker.value)));
  hex.addEventListener('input',() => {
    hex.removeAttribute('aria-invalid');
    if (editColor(hex.value)) commit(editColor(hex.value));
  });
  function updateCopy(field,value,tracking = false) {
    const settings = {...(draft.get('input') ?? {enabled:false})};
    if (value === undefined) delete settings[field];
    else settings[field] = value;
    let next;
    try { next = normalizeInputCopy(settings); }
    catch (error) { status.textContent = error.message; return; }
    if (tracking) draft.preview('input',next);
    else draft.commit('input',next);
    renderWork();
    syncProperties();
  }
  copyEnabled.addEventListener('change',() => updateCopy('enabled',copyEnabled.value === 'on'));
  function updateComposer(key,value,tracking) {
    const composer = {...draft.get('composer')};
    const isBackground = ['enabled','backgroundColor','opacity','radius'].includes(key);
    const target = isBackground ? (composer.background = {...(composer.background ?? {enabled:false})}) : composer;
    const field = key === 'backgroundColor' ? 'color' : key;
    if (value === undefined) delete target[field];
    else target[field] = value;
    let next;
    try {
      const validated = normalizeComposer(composer);
      next = Object.keys(validated).length ? validated : null;
    } catch(error) { return error.message; }
    if (tracking) draft.preview('composer',next);
    else draft.commit('composer',next);
    renderWork();
    syncProperties();
  }
  function updateSendFrame(key,value,tracking) {
    const settings = {...draft.get('sendFrame')};
    if (value === undefined) delete settings[key];
    else settings[key] = value;
    let next;
    try {
      const valid=normalizeSendFrame(settings);
      next=Object.keys(valid).length ? valid : null;
    } catch(error) { return error.message; }
    if (tracking) draft.preview('sendFrame',next);
    else draft.commit('sendFrame',next);
    renderWork();
    syncProperties();
  }
  for (const control of sendTools) {
    function update(tracking) {
      const key = control.dataset.sendToolValue;
      const settings = {...draft.get('sendTools')};
      if (!control.value && !control.validity.badInput) delete settings[key];
      else settings[key] = control.validity.badInput ? NaN : Number(control.value);
      let next;
      try {
        const valid = normalizeSendTools(settings);
        next = Object.keys(valid).length ? valid : null;
      } catch(error) {
        control.setAttribute('aria-invalid','true');
        status.textContent = error.message;
        return;
      }
      control.removeAttribute('aria-invalid');
      if (tracking) draft.preview('sendTools',next);
      else draft.commit('sendTools',next);
      renderWork();
      syncProperties();
    }
    control.addEventListener('input',()=>update(true));
    control.addEventListener('change',()=>update(false));
  }
  for (const [control,key] of [[copy,'idle'],[copyGenerating,'generating']]) {
    control.addEventListener('input',() => updateCopy(key,control.value,true));
    control.addEventListener('change',() => updateCopy(key,control.value));
  }
  copyPicker.addEventListener('input',() => updateCopy('color',copyPicker.value,true));
  copyPicker.addEventListener('change',() => updateCopy('color',copyPicker.value));
  for (const [control,key,validate,hint] of [
    [copyColor,'color',editColor,'请输入六位 HEX 色号，留空沿用酒馆颜色。'],
    [copySize,'size',value=>Number.isInteger(Number(value)) && +value>=8 && +value<=60 ? +value : null,'字号应在 8–60 px，留空沿用酒馆字号。'],
  ]) {
    function update(tracking) {
      const value = control.value === '' && !control.validity.badInput ? undefined : validate(control.value);
      if (value === null) {
        control.setAttribute('aria-invalid','true');
        status.textContent = hint;
        return;
      }
      control.removeAttribute('aria-invalid');
      updateCopy(key,value,tracking);
    }
    control.addEventListener('input',() => update(true));
    control.addEventListener('change',() => update(false));
  }
  hex.addEventListener('change',() => {
    if (!editColor(hex.value)) {
      hex.setAttribute('aria-invalid','true');
      status.textContent = '请输入六位 HEX 色号';
    }
  });
  function setWorkbenchMode(editing) {
    positionTools.close();
    artCrop.close();
    if (!editing) tutorialReturn?.sharedExample?.close();
    pendingIcon = '';
    isEdit = editing;
    assetPanel.changeMode();
    presentEditor();
  }
  for (const button of workbench.querySelectorAll('button[data-mode]'))
    button.addEventListener('click',()=>setWorkbenchMode(button.dataset.mode === 'edit'));
  for (const button of workbench.querySelectorAll('button[data-width]')) button.addEventListener('click',() => {
    if (tutorialReturn && button.dataset.width === 'phone') finishTutorial();
    setTutorialWidth(button.dataset.width);
    updateLayout();
  });
  responsive.addEventListener('change',syncViewport);
  resizeObserver.observe(slot);
  view.addEventListener('resize',updateLayout);
  view.addEventListener('resize',()=>{
    if (!tutorialCourses.hidden) positionPcMenu(tutorialCourses,tutorialEntry);
    if (!pcFilePanel.hidden) positionPcMenu(pcFilePanel,pcFileButton);
  });
  syncViewport();
  syncEnvironment();
  workStorage.load().then(state => {
    works = state;
    renderWork();
  }).catch(error => { closedNotice.textContent = '作品存储未载入。'+error.message; })
    .finally(() => setBusy(false));
}
