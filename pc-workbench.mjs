import {applyFillOpacity} from './palette-fill.mjs';
import {installCommonTools,commonToolsMarkup} from './common-tools-editor.mjs';
import {copyName,copyArtwork} from './layer-copy.mjs';
import {openHostedStudio,addTextStudio,captionFontRefs} from './theme-text-studio.mjs';
import {quickDockPreferences} from './quick-dock-preferences.mjs';
import {createArtDock,artStyles} from './art-tools.mjs';
import {createCaptionDock,captionStyles,textStyle} from './caption-tools.mjs';
import {sizesCss} from './layout-sizes.mjs';
import {artworkKind} from './send-icon-assets.mjs';
import {brushable,brushImage,createImageBrush,installLayerBrush} from './image-brush.mjs';
import {pickSharedText,sharedTextParts,sharedTextHeight,sharedAvatarTextStart} from './shared-text-materials.mjs';
import {createArtImages} from './art-images.mjs';
import {workbenchWidths,mountWorkbenchPanels,panelSwitchStyles} from './workbench-width.mjs';
import {installEditorShortcuts} from './editor-shortcuts.mjs';
import {bodySideCanvasTargets,bodySideApplyCanvasDelta} from './body-side-canvas-target.mjs';
import {bodySideMarkup,createBodySideEditor} from './body-side-ornament.mjs';
import {avatarBackdropMarkup,backdropMoveLayout,createAvatarBackdropEditor} from './avatar-backdrop.mjs';
import {mobileOrientation,orientationDirectoryCopy,orientationBodyPreview,orientationBodyProperties} from './mobile-orientation.mjs';
import {installGroupResets} from './group-reset.mjs';
import {createMusicEditor,musicMarkup} from './theme-music.mjs';
import {actionStyles,bindWorkName,sections} from './workshop-actions.mjs';
import {drawerModes,drawerHints} from './drawer-layouts.mjs';
import {chatMixer} from './chat-mixer.mjs';
import {chatPlans} from './chat-plans.mjs';
import {typographyChanges} from './typography-layouts.mjs';
import {pickerStyle,installLayoutPicker} from './preset-layout-picker.mjs';
import {mobileView,MESSAGE_REGIONS} from './mobile-view.mjs';
import {normalizeIconAppearance,iconAppearanceMarkup,createIconAppearance} from './icon-appearance.mjs';
import {previewPan} from './preview-pan.mjs';
import {createRecentStyleEditor,normalizeRecentStyle,recentStyleMarkup} from './recent-chat.mjs';
import {installDesktopDirectory,directoryStyles} from './desktop-directory.mjs';
import {desktopFinish,bindDesktopPalette} from './desktop-properties.mjs';
import {butterflyDesktopStyles} from './desktop-butterfly.mjs';
import {desktopPropertyStyles,setupLayerHeading,setupPropertyHints} from './desktop-properties.mjs';
import {installDesktopLayout,desktopStyles,prepareDirectory,revealDirectory} from './desktop-layout.mjs';
import {createThemeQuick} from './theme-quick.mjs';
import {createPopupFitting} from './popup-fitting.mjs';
import {createOperationAppearanceEditor,normalizeOperationAppearance,operationAppearanceMarkup,operationAppearanceStyles} from './operation-appearance.mjs';
import {installLauncherDrag} from './island-drag.mjs';
import {createSharedFieldsEditor,sharedFieldsMarkup} from './shared-fields-editor.mjs';
import {sharedFieldsHelpButton,sharedFieldsHelpMarkup,sharedFieldsHelpStyles} from './shared-fields-help.mjs';
import {SHARED_NATIVE_FIELD,normalizeSharedFields} from './shared-fields.mjs';
import {buttonFieldsMarkup,createSharedButtonsEditor,sharedButtonsMarkup} from './shared-buttons-editor.mjs';
import {normalizeSharedButtons} from './shared-buttons.mjs';
import {createSharedTitlesEditor,sharedTitlesMarkup} from './shared-titles-editor.mjs';
import {PAGE_TITLES,normalizeSharedTitles} from './shared-titles.mjs';
import {createSharedPanelEditor,sharedPanelMarkup,resolvePanelTint} from './shared-panel-editor.mjs';
import {normalizeSharedPanel} from './shared-panel.mjs';
import {createSharedTextEditor,sharedTextMarkup} from './shared-text-editor.mjs';
import {tonePatch} from './theme-base.mjs';
import {normalizeSharedText} from './shared-text.mjs';
import {canInherit,pageSharedAppearanceKey,normalizePageAppearance,pageAppearanceValue,pagePanelSource} from './page-appearance.mjs';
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
import {normalizePresetContent,presetPinLabels} from './preset-content.mjs';
import {normalizePageToolbars} from './page-toolbar-layout.mjs';
import {TOPBAR_ICONS,replaceTopIcon,topIconObjectId} from './topbar-icons.mjs';
import {createTopbarAppearanceEditor,topbarAppearanceMarkup,topbarAppearanceObject} from './topbar-appearance-editor.mjs';
import {normalizeTopbarAppearance} from './topbar-appearance.mjs';
import {normalizeTopbarIsland} from './topbar-island.mjs';
import {HOME_OBJECTS,moveHomeButtons,normalizeHomeNative} from './home-native.mjs';
import {createHomeNativeEditor,homeNativeMarkup} from './home-native-editor.mjs';
import {focusControl,focusStyles,installDirectoryFocus} from './directory-focus.mjs';
import {createTavernPreview} from './tavern-preview.mjs';
import {TAVERN_PAGES,pageObjectId} from './tavern-page-roots.mjs';
import {BODY,createTavernPaint} from './tavern-paint.mjs';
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
import {groupFontChoices} from './shared-fonts.mjs';
import {isExternalFontId,workFontId} from './font-library.mjs';
import {createSampleDraft} from './sample-draft.mjs';
export {createSampleDraft} from './sample-draft.mjs';
import {createWorkStorage} from './work-storage.mjs';
import {composerEditorMarkup, createComposerEditor} from './composer-editor.mjs';
import {sendFrameMarkup, createSendFrameEditor} from './send-frame-editor.mjs';
import {assetPanelMarkup, createAssetPanel} from './asset-panel.mjs';
import {avatarMaskReferences,normalizeAvatarMaskAssets,prepareAvatarMask,verifyAvatarMaskAssets} from './avatar-mask.mjs';
import {readImagePixels,validImageUrl} from './image-sources.mjs';
import {resolveAvatarLayers,reconcileAvatarLayerStack,moveAvatarLayer,withAvatarLayerStack} from './avatar-layer-order.mjs';
import {avatarDecorReferences,normalizeAvatarDecor,normalizeAvatarDecorAssets,updateAvatarDecor} from './avatar-decor.mjs';
import {AVATAR_IN_ORDER,attachedForRole,moveAttached,normalizeAttached,preserveAttachedEdit,updateAttached} from './avatar-attached.mjs';
import {METADATA_TARGETS,designedMetadata,metadataItem,normalizeMetadata} from './chat-metadata.mjs';
import {metadataGeometry} from './chat-metadata-paint.mjs';
import {createMetadataEditor,metadataEditorMarkup} from './chat-metadata-editor.mjs';
import {BUILTIN_ICONS,SEND_BUTTONS,ensureWorkImageBudget,imageBytes,replaceSendIcon,verifyWorkImages,sameWorkImage,workImageEntry} from './send-icon-assets.mjs';
import {sharedMaterialChange} from './material-apply.mjs';
import {createGlassEditor,localMaterialMarkup,sharedGlassMarkup} from './glass-editor.mjs';
import {resolveSendMaterial} from './glass-material.mjs';
import {ART_LIMIT,createShapeLayer,moveArtLayer,putArtImage,reshapeArt} from './send-art-model.mjs';
import {createSendArtEditor,editArtLayer,pageHeadArtMarkup,sendArtMarkup} from './send-art-editor.mjs';
import {openGraphicStudio} from './graphic-open.mjs';
import {mountMaterialDock,dockDragAsset,prepareDockAsset} from './material-dock.mjs';
import {createMaterialExportRegistry} from './material-export-registry.mjs';
import {createWorkLibrary,workLibraryConfirm,workLibraryMarkup,workLibraryStyles} from './work-library.mjs';
import {practiceKey,chooseChapter,chapterWork} from './maiden-chapters.mjs';
import {bookCourse} from './maiden-lesson.mjs';
import {guideStyle} from './maiden-guide.mjs';
import {createPcTutorial,pcTutorialCoursesMarkup,pcTutorialMarkup,pcTutorialStyle} from './pc-tutorial.mjs';
import {createThemeExportDialog,themeExportMarkup,themeExportStyles} from './theme-export-dialog.mjs';
import {canvasAlignmentRegion,canvasPositionMarkup,canvasPositionOverlay,canvasPositionStyles,createCanvasPosition,storedCanvasPosition} from './canvas-position.mjs';
import {birdWorkbenchStyles} from './workbench-bird.mjs';
import {createMobileWorkbench,mobileHeaderMarkup,mobileWorkbenchMarkup,mobileWorkbenchStyles} from './workbench-mobile.mjs';
import {layoutSettings} from './layout-search.mjs';
import {attachDirectorySearch,birdMark,createWorkbenchEnvironment,workbenchSettingsMarkup} from './workbench-environment.mjs';
import {editorEnabled,saveEditorEnabled} from './workbench-editor-opt-in.mjs';
import {layerGroups,decorationGroup as layerArea,createLayerPanel,editLayerGroup,layerGroupFor,layerMoveTargets,layerPanelMarkup,layerRows,moveLayerToGroup} from './workbench-layers.mjs';
import {cropStyles,artCropMarkup,createArtCrop} from './send-art-crop.mjs';
import {blobToDataUrl,dataUrlToBlob,inspectImageBlob} from './image-processing.mjs';
import {uniqueId} from './unique-id.mjs';
import {cardLayoutMarkup,chatLayoutMarkup,createChatLayoutEditor} from './chat-layout-editor.mjs';
import {PC_PANEL_MIN_VIEWPORT,PC_PANEL_SIDES,pcPanelLane} from './pc-panel-layout.mjs';
import {CHAT_CARD,normalizeCardLayout,normalizeChatWidth} from './chat-layout.mjs';
import {AVATAR_DECOR_CARDS,avatarDropOffsets,avatarRegion,pointInAvatarRegion} from './avatar-decor-paint.mjs';
import {normalizeCardAppearance} from './card-appearance.mjs';
import {normalizeWallpaperWeather,weatherDensityLabel,WEATHER_CONTROLS,QUICK_WEATHER_KINDS,DEFAULT_PETAL_COLORS} from './wallpaper-weather.mjs';
import {CHAT_SOLID_DEFAULT,CHAT_WALLPAPER_TARGET,chatWallpaperOpening,replaceChatWallpaper} from './chat-wallpaper.mjs';
import {AVATAR_DESIGN_WIDTH,AVATAR_MEASUREMENT,CHAT_AVATAR,normalizeAvatarArea,normalizeAvatarPhoto,normalizeAvatarScale,startAvatarScale} from './chat-avatar.mjs';
import {editGridPosition as editGridControl,resetGridOffset} from './grid-inspector.mjs';
import {gridWithAvatar} from './layout-grid-seed.mjs';
import {avatarEditorMarkup,createAvatarEditors} from './chat-avatar-editor.mjs';
import {createCardAppearanceEditor} from './card-appearance-editor.mjs';
import {bodyTextMarkup,createBodyTextEditor} from './body-text-editor.mjs';
import {BODY_ART_SLOTS,replaceBodyPanelArt} from './body-panel-art.mjs';
import {editBodyPaper} from './body-paper.mjs';
import {normalizeGrid} from './message-grid.mjs';
import {bodyPaperTint} from './paper-texture.mjs';
import {BODY_PANEL_DEFAULTS} from './body-text.mjs';
import {normalizeBodyPanel,normalizeBodyText} from './body-text.mjs';
import {createFooterText,normalizeFooterText} from './footer-text.mjs';
import {avatarTextMarkup,createFooterTextEditor,footerTextMarkup} from './footer-text-editor.mjs';
import {newWork,DEFAULT_WORK_NAME, EMPTY_WORK_STATE, MAX_WORK_BYTES, SEND_TOOL_SIZES, editColor, normalizeComposer, normalizeInputCopy, normalizeSendFrame, normalizeSendTools, normalizeWork, readWorkFile, workFilename, writeWorkFile} from './work-model.mjs';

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
.launcher[data-mobile-launcher]{left:auto;right:max(10px,env(safe-area-inset-right,0px));top:calc(var(--hj-mobile-edge,100dvh) - max(68px,calc(env(safe-area-inset-bottom,0px) + 58px)));display:block}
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
.title-work-row{display:flex;align-items:center;justify-content:center;min-width:0;gap:2px}
.title-work-row .work-name{min-width:0}
.workbench .title-work-row [data-title-new]{min-width:28px;min-height:28px;font-size:18px;line-height:1;padding:0;flex:none;background:transparent;border-color:transparent}
.workbench .title-work-row [data-title-new]:hover{border-color:currentColor}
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
[data-open-ink]{width:100%;font-size:13px;color:var(--tone);background:var(--soft)}
[data-ink-sample]{margin:0 10px;padding:8px 12px;border:1px solid var(--rule,#ccd6e4);border-radius:8px}
[data-ink-options] .ink-families{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:0 10px}
.workbench .inspector .ink-families button{margin:0;display:flex;align-items:center;justify-content:center;gap:5px;min-height:34px;padding:3px;font-size:13px}
.ink-families i{width:11px;height:11px;border-radius:50%}
.ink-families button[aria-pressed=true]{background:#e8edff;color:#283c76;border-color:#6579aa}
[data-ink-manual]:not([hidden]),[data-ink-options]:not([hidden]){display:grid;gap:7px}
.field input[role="switch"]{appearance:none;position:relative;flex:none;width:36px;height:20px;margin:0;border:1px solid #9d9fba;border-radius:20px;background:#e3e4ef;cursor:pointer}
.field input[role="switch"]::before{content:"";position:absolute;inset:2px auto 2px 2px;aspect-ratio:1;border-radius:50%;background:#fff}
.field input[role="switch"]:checked{border-color:#6367a4;background:#6367a4}.field input[role="switch"]:checked::before{inset-inline-start:auto;inset-inline-end:2px}
.field input[role="switch"]:focus-visible{outline:2px solid #6367a4;outline-offset:2px}.field input[role="switch"]:disabled{opacity:.6;cursor:default}
.preview-slot{width:min(var(--desktop-preview-width,710px),100%);min-height:0;justify-self:center}.preview-slot[data-width=phone]{width:min(390px,100%)}
.section{border:1px solid #e3e4ef;border-radius:6px;overflow:hidden}.section h3{margin:0 0 5px;padding:8px 10px;background:#f1effa;font-size:14px}.field{padding:8px 10px;display:grid;grid-template-columns:minmax(0,1fr) 36px minmax(88px,.8fr);align-items:center;gap:6px}
.copy-fields .field,.field[data-copy-enabled-row]{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
.copy-fields textarea{min-height:58px;resize:vertical;width:100%;min-width:0}
.field select,.field textarea{padding:4px;border:1px solid #e3e4ef;border-radius:5px;background:#fff}.copy-fields input[type=number]{text-align:start}
[data-shared-return]:focus-visible{outline:2px solid #6c538d;outline-offset:2px}
button[data-shared-return]:not([hidden]){margin:0 0 10px;color:#49366e;font-size:13px;text-align:start}
.inspector [data-scope-message]{margin:0 0 10px}
.copy-fields .copy-color{display:grid;grid-template-columns:36px minmax(0,1fr);gap:5px}.copy-fields p{margin:4px 10px 8px}
.input-properties{margin:0 0 9px}.composer-fields fieldset{padding:3px 0 6px;border:0;margin:0;min-width:0}
[data-paper-swatch]{height:54px;border:1px solid #80859b3d;border-radius:6px;margin:3px 10px 6px}
.composer-fields fieldset+fieldset{border-top:1px solid #e3e4ef}
.composer-fields legend{float:left;width:100%;background:#f1effa;font-weight:700;padding:7px 10px;margin-bottom:2px}
.composer-fields .field{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
.composer-fields p{margin:4px 10px 8px}
.composer-value,.composer-color{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:5px;align-items:center}
.composer-color{grid-template-columns:36px minmax(0,1fr)}
.send-tool-fields .field{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.send-tool-fields p{margin:4px 10px 8px}
.composer-fields .field[data-send-frame-layout-row]{grid-template-columns:72px minmax(0,1fr)}
.composer-fields select{min-width:0}
.workbench:not([data-workbench-mobile]) .inspector [data-properties] [data-music-editor] label.field:has(>select[data-song=place]),
.workbench .inspector label:is([data-art-extend-group],[data-ink-toggle]) input[role="switch"]{
  justify-self:end;padding:0;width:42px;height:18px;min-height:18px;border-radius:12px;
  touch-action:pan-y;transition:background-color .16s,border-color .16s
}
.workbench .inspector label:is([data-art-extend-group],[data-ink-toggle]) input[role="switch"]::before{
  inset:1px auto auto 1px;width:14px;height:14px;box-shadow:0 1px 3px #16254c40;
  transform:translateX(var(--thumb-x,0px));transition:transform .16s ease-out
}
.workbench .inspector label:is([data-art-extend-group],[data-ink-toggle]) input[role="switch"]:checked{--thumb-x:24px}
.workbench .inspector label:is([data-art-extend-group],[data-ink-toggle]) input[role="switch"][data-sliding]::before{transition:none}
@media(prefers-reduced-motion:reduce){
  .workbench .inspector label:is([data-art-extend-group],[data-ink-toggle]) input[role="switch"]::before{transition:none}
}
.field input{width:100%;min-width:0;height:34px;padding:4px;border:1px solid #e3e4ef;border-radius:5px;background:white}.field input[aria-invalid=true]{border-color:#9c5265}
.section button{margin:4px 10px 10px}.section [role=status]{margin:3px 10px 10px}
.bar-actions :is([data-library],[data-workbench-layers])[aria-pressed=true]{background:#edeafb;font-weight:650}
[data-image-pick-actions]:not([hidden]){display:grid;gap:8px;margin:0 0 10px}
[data-direct-image]{justify-self:start;min-height:40px}
[data-linked-image]:not([hidden]){display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 8px;align-items:end}
[data-linked-image] label.field{display:grid;gap:4px;min-width:0;margin:0;padding:0;grid-template-columns:minmax(0,1fr)}
[data-linked-image] [data-linked-image-url]{width:100%;min-width:0;box-sizing:border-box;font-size:16px}
[data-linked-image] [data-keep-link]:not([hidden]){display:flex;grid-row:2;grid-column:1/-1;align-items:center;gap:7px;font-size:13px;min-height:32px}
[data-linked-image] [data-keep-link] input{width:18px!important;height:18px!important;min-width:18px!important;min-height:18px!important;margin:0!important;padding:0!important}
[data-linked-image] button{min-height:40px}
.material-head{display:flex;align-items:start;justify-content:space-between;gap:8px;margin-bottom:8px}
.material-fullscreen{box-sizing:border-box;position:fixed;inset:0;inline-size:100%;block-size:100dvh;max-inline-size:none;max-block-size:none;margin:0 auto;border:0;background:#f7f7fc;color:#2f335b;padding:max(14px,env(safe-area-inset-top,0px)) max(12px,env(safe-area-inset-right,0px)) max(14px,env(safe-area-inset-bottom,0px)) max(12px,env(safe-area-inset-left,0px));overflow:auto;overscroll-behavior:contain}
.material-fullscreen::backdrop{background:#f7f7fc}
.material-fullscreen .material-head{align-items:center;background:#f7f7fc;position:sticky;top:0;z-index:1}
.material-fullscreen .material-head h2{margin:4px 0;font-size:20px}
.material-fullscreen .material-head button{min-height:44px}
.material-fullscreen .asset-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.material-head h2{margin-bottom:4px}.material-head .crumb:empty{display:none}
.asset-grid:not(:has(>*)){display:block;color:#686584;font-size:13px}
.asset-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:10px 0}
.material-item{display:grid;justify-items:center;align-content:start;gap:5px;min-width:0;padding:8px 4px;border:1px solid #e3e4ef;border-radius:6px;font-size:12px;text-align:center;overflow-wrap:anywhere}
.material-item img{width:36px;height:36px;max-width:100%;object-fit:contain}
.material-item[draggable=true]{cursor:grab}
[data-avatar-material-drop]{position:fixed;z-index:10022;pointer-events:none;border:1px dashed #7767bb;background:#cfc6f53d}
button.material-item:hover{background:#f1effa;border-color:#aaa7d3}
.material-filters+.material-tools:not([hidden]){margin-top:8px}
label.material-item{cursor:pointer}
label.material-item[data-material-checked]{background:#edeafb;border-color:#6367a4}
.material-item input[type=checkbox]{justify-self:start;margin:0;accent-color:#6367a4}
[data-material-upload]:not([hidden]){display:flex;gap:6px;flex-wrap:wrap}
[data-material-upload]>button{flex:1 1 auto}
.material-item button{padding:2px 4px;font-size:11px}
[data-font-records]{display:grid;gap:8px;margin:8px 0}
[data-font-record]{border:1px solid #e3e4ef;border-radius:6px;padding:8px;overflow-wrap:anywhere}
[data-font-record] .bar-actions{margin-top:6px}
.font-catalog-sample{font-size:20px;margin:8px 0}
[data-font-face]{margin:8px 0}
[data-image-brush],[data-brush-hint]{grid-column:1/-1;min-width:0}
[data-image-brush][aria-pressed=true]{background:var(--tone,#315897);color:white}
[data-brush-hint]{display:block;padding:4px 10px}
@media(min-width:980px){[data-image-brush]{width:calc(100% - 20px);margin:0 10px 8px}}
[data-font-range] input{max-width:6em}
[data-material-remove]{border:1px solid #e3e4ef;border-radius:6px;padding:6px}
.layer-panel-heading,.workbench-layer-row>div{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
.layer-panel-heading{justify-content:space-between;margin-bottom:12px}
.layer-panel-heading h2{margin:0}
[data-layer-context-menu]{position:fixed;inset:auto;margin:0;z-index:10030;display:grid;max-width:min(330px,calc(100vw - 8px));max-height:calc(100vh - 8px);overflow:auto;gap:4px;padding:5px;border:1px solid #dedfed;border-radius:8px;background:var(--paper,#fff);box-shadow:0 8px 26px #20264b30;color:var(--ink,#202640)}
[data-layer-context-menu]>div{display:flex;gap:4px;flex-wrap:wrap}
[data-layer-context-menu] [data-layer-context-hits]{display:grid;gap:2px;padding-bottom:4px;border-bottom:1px solid #dedfed}
[data-layer-context-menu] [data-layer-context-hits]>div{padding:4px 7px;font-size:12px;color:#585e7a}
[data-layer-context-menu] button{text-align:left;min-height:31px;white-space:normal}
[data-layer-context-menu] button[aria-pressed=true]{background:#edeafb;color:#363d78}
[data-layer-context-menu] button.danger{color:#8a3745}
[data-layer-rows] h3{font-size:14px;background:#f1effa;padding:6px 8px;border-radius:5px}
.workbench-layer-row{display:grid;grid-template-columns:minmax(0,1fr);gap:4px;padding:6px 0;border-bottom:1px solid #e3e4ef}
.layer-bundle,[data-layer-tools]{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
.layer-bundle{padding:8px 0;border-bottom:1px solid #dedfed}
.layer-shift{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.layer-shift label{min-width:0}
.layer-shift input{box-sizing:border-box}
.layer-bundle strong{flex:1;min-width:0;overflow-wrap:anywhere}
.layer-bundle button{width:30px;min-height:32px;padding:0;display:grid;place-items:center;color:var(--blue);background:none;border:0}
:is([data-layer-naming],[data-bundle-shift]){max-width:min(100%,440px);padding:16px;border:1px solid #dedfed;border-radius:12px;margin:auto}
:is([data-layer-naming],[data-bundle-shift]) input{margin-top:10px}
.workbench-layer-row.layer-boundary{display:flex;align-items:center;gap:8px;min-height:40px;color:#686883;font-size:12px;border:none}
.layer-boundary::before,.layer-boundary::after{content:"";flex:1;border-top:1px dashed currentColor;opacity:.65}
.workbench-layer-row>button{text-align:left;min-width:0;overflow-wrap:anywhere}
.workbench .workbench-layer-row>button[data-layer-control$="|select"]:has(.layer-name){
  display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center;gap:0;white-space:nowrap;
  & small{grid-column:1/-1}
  & .layer-name{grid-column:2;display:flex;align-items:baseline;overflow:hidden}
  & .layer-name>span:first-child{overflow:hidden;text-overflow:ellipsis}
  & .layer-name>span:not(:first-child){font-size:.93em;flex:none}
  & .layer-copies{font-variant-east-asian:proportional-width;white-space:normal;max-width:calc(100% - 5em)}
  & .layer-copies>span{display:inline-block;white-space:nowrap}
}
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
.art-dimensions input,.art-dimensions select{min-height:32px}
.workbench .inspector:not([data-quick]) [data-properties] :is(.composer-value,.art-dimensions label>span):has(>input[type=number]):has(>span:not([hidden],:empty,.nudge-pair)):not(:has(>select:not([hidden]))){
  display:grid;grid-template-columns:minmax(0,1fr);align-items:center;min-width:0;gap:0;
  & > input[type=number]{grid-area:1/1;min-width:0;width:100%;padding-inline:7px 27px;appearance:textfield}
  & > input::-webkit-inner-spin-button{appearance:none}
  & > span:not(.nudge-pair){grid-area:1/1;justify-self:end;margin-right:7px;padding:0;pointer-events:none;border:0;background:none;color:#666b87;font-size:12px;line-height:1}
}
.art-dimensions input{width:100%}.art-dimensions select{max-width:46px;padding-inline:1px}
.anchor-row{display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:8px;padding:6px 10px}
.workbench:not([data-workbench-mobile]) [data-attachment-group]:has([data-attachment-add]){display:none}
.inspector .send-art-fields .anchor-row label.field{grid-template-columns:minmax(0,1fr);padding:0}
.art-axis{display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:8px 10px}
.send-art-fields .art-axis .field{padding:0;display:grid;grid-template-columns:1fr;gap:3px}
.art-avatar-marker{padding:5px 8px;border-block:1px solid #e3e4ef;color:#6367a4;font-weight:650;text-align:center}
.composer-fields .card-width-choices{padding:4px 10px 0;display:flex;gap:7px;flex-wrap:wrap}
.composer-fields .card-width-choices legend{float:none;background:none;padding:0;margin:0}
.card-width-choices label{display:flex;align-items:center;gap:4px}
.card-border-edges{display:flex;gap:5px 11px;flex-wrap:wrap;padding:5px 10px}
.card-border-edges label{display:flex;align-items:center;gap:3px}
.composer-fields .field[data-color-source-row]{grid-template-columns:minmax(0,1fr) minmax(150px,1.55fr)}
[data-footer-text-manage] textarea{min-width:0;width:100%;resize:vertical}
`;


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
    name,section:id === 'homeRecentTitle' ? '首页 / 最近聊天' : '首页 / 酒馆标志、版本与按钮',field:id === 'gear' ? '图标颜色' : '',
    homeNative:true,storesColor:id === 'gear',absent:'该对象当前未显示，可继续编辑。可在酒馆首页查看效果。',
  }])),
  ...Object.fromEntries(Object.entries(TOPBAR_ICONS).map(([page,name])=>[topIconObjectId(page),
    {name,field:'',section:'酒馆顶栏 / 图标',topIconPage:page,absent:'酒馆顶栏当前没有显示这个图标。'}])),
  [topbarAppearanceObject]:{name:'顶栏样式',field:'',section:'酒馆顶栏',absent:'酒馆顶栏当前未显示。'},
  music:{name:'音乐播放器',section:'绘境组件',field:''},
  homeRecentMaterial:{name:'最近聊天卡片',field:'',section:'首页 / 最近聊天',absent:'当前没有可见的最近聊天卡片，可继续编辑。'},
  sharedFields: {name:'输入框与下拉框', section:'共用外观 / 输入与选择', field:''},
  themeScrollbars:{name:'主题滚动条',section:'共用外观 / 页面外观',field:''},
  commonRange:{name:'参数滑块',section:'共用外观 / 输入与选择',field:'',controlKind:'range'},
  commonCheck:{name:'复选框',section:'共用外观 / 输入与选择',field:'',controlKind:'check'},
  commonRadio:{name:'单选框',section:'共用外观 / 输入与选择',field:'',controlKind:'radio'},
  commonFold:{name:'折叠箭头',section:'共用外观 / 按钮',field:'',controlKind:'foldArrows'},
  operationIcons:{name:'操作图标',section:'共用外观 / 按钮',field:''},
  sharedButtons: {name:'普通按钮', section:'共用外观 / 按钮', field:''},
  sharedDeleteButtons: {name:'删除按钮', section:'共用外观 / 按钮', field:''},
  sharedTitles: {name:'酒馆原标题', section:'共用外观 / 页面外观', field:'', absent:'在预览顶栏打开任一页面，即可查看标题效果。'},
  extensionManager:{name:'管理扩展弹窗',section:'页面 · 扩展',field:''},
  regexEditor:{name:'正则编辑弹窗',section:'页面 · 扩展',field:''},
  commonPopup:{name:'弹窗',section:'共用外观 / 交互反馈',field:''},
  operationNotices:{name:'操作通知',section:'共用外观 / 交互反馈',field:''},
  sharedPanel: {name:'页面背景与材质', section:'共用外观 / 页面外观', field:''},
  sharedText: {name:'字体与颜色', section:'共用外观 / 页面外观', field:''},
  sharedGlass: {name:'共用材质', section:'共用外观 / 页面外观', field:'共用材质'},

  chatWidth: {name:'聊天与输入区宽度', section:'聊天', field:''},
  chatWallpaper: {name:'壁纸与特效', section:'编辑目录', field:'', absent:'当前没有可显示的聊天区，可继续编辑。'},
  avatarArea: {name:'头像区高度与整体缩放', section:'聊天 / 头像区', field:'', absent:'打开一段聊天，可预览头像区。'},
  avatarPhoto: {name:'头像尺寸与位置', section:'聊天 / 头像区 / 头像', field:'', absent:'打开一段聊天，可预览头像。'},
  avatarFraming: {name:'取景/特效/形状', section:'聊天 / 头像区 / 头像', field:'', absent:'打开一段聊天，可预览头像。'},
bodySideOrnament:{name:'正文侧边装饰',section:'聊天 / 正文',field:'',absent:''},
  avatarBackdrop: {name:'头像区背景', section:'聊天 / 头像区', field:'', absent:''},
  avatarText: {name:'装饰文字', section:'聊天 / 头像区', field:'', absent:'当前没有可预览的头像区装饰文字。'},
  avatarArt: {name:'图片与形状', section:'聊天 / 头像区', field:'', absent:'当前没有可预览的头像区装饰。'},
  avatarAttached: {name:'头像框与挂饰', section:'聊天 / 头像区 / 头像', field:'', absent:'当前没有可预览的随头像装饰。'},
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
const imageSections = ['operationIcons','bodySideOrnament','avatarBackdrop','bodyPanel','sendIcons','sendArt','footerArt','cardArt','pageSurfaces','pageHeadContent','worldEntries','presetContent','topIcons','chatWallpaper','avatarMaskAssets','avatarDecorAssets','reasoningStyle','reasoningActions','reasoningArt','swipeButtons','messageButtons'];
const isIconObject = id=>!!objects[id]?.topIconPage || Object.hasOwn(SEND_BUTTONS,id);
const inputProperties = ['composer','input'];
const toolFields = {size:'按钮大小',gap:'按钮间距',iconSize:'图标大小'};

export function installPcWorkbench(document,{mobilePreview,siteImages,sharedAssetsPath,webSite}={}) {
  if (document.getElementById('huijing-v2-workbench')) return;
  const view = document.defaultView;
  const host = document.createElement('div');
  host.id = 'huijing-v2-workbench';
  const shadow = host.attachShadow({mode:'open'});
  // The website contains a preview. Only the tavern host can apply a theme.
  const inTavern = !webSite;
  let editorOn = !inTavern || editorEnabled(view.localStorage);
  function updateEditorEnabled(on){
    if(!inTavern || opened || !saveEditorEnabled(view.localStorage,on))return false;
    editorOn=on===true;syncEnvironment();return true;
  }
  const desktopTheme = webSite ? `<button type="button" data-pc-theme data-hj-pc-tool="theme" popovertarget="pc-theme-choices" aria-expanded="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor" stroke="none"/></svg>主题</button>
  <div id="pc-theme-choices" data-hj-palette-menu popover role="group" aria-label="工坊界面主题"></div>` : '';
  const fileControl = `<div class="workbench-file-control" data-pc-file-control>
            <button type="button" data-pc-file-button ${webSite?'data-hj-pc-tool="file"':''} aria-expanded="false" aria-controls="pc-workbench-files">工程</button>
            <div class="workbench-file-panel hj-project-menu" id="pc-workbench-files" data-pc-file-panel role="group" aria-label="工程" popover="manual" hidden>
              <div class="desk-file-heading">${sections.works}</div>
              <button type="button" data-new-work>新建作品</button>
              <button type="button" data-save-copy>另存为新作品</button>
              <button type="button" data-layout-launch aria-haspopup="dialog">布局库</button>
              <div class="desk-file-heading">${sections.files}</div>
              <button type="button" data-import>导入工程</button>
              <button type="button" data-export title="可导回绘境继续编辑" aria-description="可导回绘境继续编辑">下载工程</button>
              <button type="button" data-export-theme ${webSite?'data-hj-pc-tool="export"':''} title="可从酒馆的主题设置导入" aria-description="可从酒馆的主题设置导入">导出酒馆主题</button>
            </div>
          </div>`;
  shadow.innerHTML = `${webSite ? '<link rel="stylesheet" href="/site-navigation.css">' : ''}<style>${styles}${birdWorkbenchStyles}${mobileWorkbenchStyles}${canvasPositionStyles}${workLibraryStyles}
${focusStyles}${operationAppearanceStyles}${themeExportStyles}${sharedFieldsHelpStyles}
@media(min-width:1151px) and (max-width:1370px){
 .workbench[data-studio-tools]:not([data-workbench-mobile]) .bar[data-hj-web-toolbar]{grid-template-columns:auto minmax(0,1fr) auto!important;grid-template-areas:"brand tools tools" "secondary secondary write"!important;row-gap:4px}
}
.workbench [data-studios-dialog] form{gap:8px}
.workbench [data-studios-dialog] button{width:100%}
.workbench[data-studio-tools] .preview-status{flex-wrap:wrap} [data-shared-material-manager]{display:inline-block;margin:4px 0 8px;font-size:13px;color:#485d91}
.workbench[data-studio-tools] .preview-zoom{display:flex;align-items:center;flex-wrap:wrap;gap:4px;margin-inline-start:auto}
.workbench[data-studio-tools] :is([data-preview-snap],[data-preview-pan],[data-preview-messages])[aria-pressed=true]{background:#edeafb;border-color:#ddd9f0;color:#45467e}
.workbench[data-studio-tools] .preview-zoom button{min-height:26px;padding:2px 8px;font-size:12px}
.workbench[data-studio-tools] .preview-stage{grid-template-columns:minmax(0,1fr)}
.workbench[data-studio-tools] .preview-slot{width:var(--web-preview-width,min(var(--desktop-preview-width,710px),100%))}
.workbench[data-studio-tools] .preview-slot[data-width=phone]{width:var(--web-preview-width,min(390px,100%))}

.workbench[data-studio-tools][data-workbench-mobile] .preview-status{display:none}
.workbench[data-studio-tools][data-workbench-mobile] .preview-status>span{display:none}
/* The native preview sits above the workbench stacking context. */
.mobile-recovery-notice:not(:empty){
 position:fixed;top:calc(94px + env(safe-area-inset-top,0px));z-index:10022;
 left:50%;transform:translateX(-50%);pointer-events:none;max-width:calc(100% - 24px);
 width:max-content;padding:7px 13px;border-radius:12px;background:#303754;color:white;
 font-size:13px;line-height:1.5;text-align:center;
}
.workbench[data-studio-tools][data-workbench-mobile]{text-shadow:none}
.workbench[data-studio-tools][data-workbench-mobile] :is(.inspector,.directory) :is(button,select,input){text-shadow:none}
.workbench[data-studio-tools] .work-name [data-name-display]{display:block;text-align:start;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding-block:3px}
@media(min-width:980px){
 .workbench[data-studio-tools]:not([data-workbench-mobile]){text-shadow:none}
 .workbench[data-studio-tools]:not([data-workbench-mobile]) :is(.bar,.inspector) :is(button,input,select){text-shadow:none}
 .workbench[data-studio-tools]:not([data-workbench-mobile]) .bar{grid-template-columns:auto minmax(0,1fr) auto;grid-template-areas:"brand tools write" "secondary secondary secondary";column-gap:10px;row-gap:4px;padding:8px 16px;align-items:center}
 .workbench[data-studio-tools] .preview-bar[data-butterfly-row]{display:grid;grid-template-columns:minmax(0,1fr) minmax(70px,190px) minmax(0,1fr);align-items:center;gap:6px;padding:8px 16px;min-height:58px}
 .workbench[data-studio-tools] .preview-bar[data-butterfly-row]>h2{display:none}
 .workbench[data-studio-tools] .preview-bar[data-butterfly-row]>.switches{display:contents}
 .workbench[data-studio-tools] .preview-bar[data-butterfly-row] [aria-label="交互模式"]{grid-column:1;grid-row:1;justify-self:start}
 .workbench[data-studio-tools] .preview-bar[data-butterfly-row] [aria-label="预览宽度"]{grid-column:3;grid-row:1;justify-self:end}
 .workbench[data-studio-tools] .preview-bar .workbench-document{grid-column:2;grid-row:1;width:100%;max-width:190px;justify-self:center;padding:0;text-align:center}
 .workbench:not([data-workbench-mobile]) .work-notice [data-work-notice][data-brief]{
  position:fixed;inset:12px auto auto 50%;transform:translateX(-50%);z-index:10;pointer-events:none;
  width:max-content;max-width:min(420px,80vw);white-space:normal;overflow-wrap:anywhere;
  border-radius:10px;padding:7px 13px;background:var(--wb-ink,#32354d);color:var(--wb-surface,#fff);line-height:1.5;
 }
 .workbench:not([data-workbench-mobile]) .work-notice [data-work-notice][data-brief]::before{content:none}
 .workbench[data-studio-tools] .preview-bar .work-notice{margin:0;font-size:11px;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
 .workbench[data-studio-tools] .preview-bar .work-notice:has([data-recovery-note]) [data-work-save-state],
 .workbench[data-studio-tools] .preview-bar .work-notice [data-recovery-note]::before{display:none}
 .workbench[data-studio-tools] .preview-bar .work-name button:focus-visible{outline-offset:-2px}
 .workbench[data-studio-tools] .preview-bar .work-name{display:grid;grid-template-columns:minmax(0,1fr)}
 .workbench[data-studio-tools] .preview-bar .work-name>span{display:none}
 .workbench[data-studio-tools] .preview-bar .work-name :is(input,button){text-align:center;width:100%}
 .workbench[data-studio-tools] .preview-bar .work-name button:not(:hover){border-color:transparent;background:none}
 .workbench[data-studio-tools] .bar .workbench-bar-secondary{justify-content:flex-end;border:0;padding:0}
 .workbench[data-studio-tools] .bar .workbench-bar-write>:is([data-apply],[data-export-theme]:last-child){background:#6367a4;color:white;border-color:#6367a4}
 .workbench[data-studio-tools] .bar .workbench-bar-write>:is([data-apply],[data-export-theme]:last-child):hover:not(:disabled){background:#51558d}
 .workbench[data-studio-tools] .bar .workbench-bar-write{flex-wrap:wrap;justify-content:flex-end}
 .workbench[data-studio-tools] .bar .workbench-bar-write>button{font-size:12px;padding:4px 8px;min-height:30px}
 .workbench[data-studio-tools] .bar .workbench-library-tools>button{font-size:12px;padding:4px 8px;min-height:30px}
 .workbench[data-studio-tools] .bar .workbench-bar-write .workbench-file-control[hidden]{display:none}
 [data-pc-shared-library]:not([hidden]){display:flex;justify-content:flex-end;width:min(356px,36.5vw);margin-inline:50% 0;translate:-50% 0;padding-inline-end:4px;box-sizing:border-box}
 [data-pc-shared-library]>button{padding:3px 7px;min-height:27px;font-size:12px}
 [data-pc-shared-history]:not([hidden]){display:flex;flex:none;gap:4px;align-items:center}
 .workbench[data-studio-tools] .preview-status{gap:4px 8px;justify-content:flex-start}
 /* A mode change must not resize the preview, even when the footer wraps. */
 .workbench[data-studio-tools] .preview-status>:is([data-directory-focus],[data-preview-mode-help]){flex:0 0 122px;min-height:30px}
 .workbench[data-studio-tools] .preview-status>[data-preview-mode-help]{display:flex;align-items:center}
 .workbench[data-studio-tools] .preview-status>[data-preview-width]{margin-inline-start:auto}
 .workbench[data-studio-tools] .preview-status>.preview-zoom{flex:none;max-width:100%}
 .workbench[data-studio-tools] [data-preview-percent]{width:48px;padding-inline:2px;font-variant-numeric:tabular-nums}
 [data-pc-shared-history] button{font-size:12px;padding:2px 7px;min-height:26px;white-space:nowrap}
 [data-pc-shared-history] [data-undo]::before{content:"↶";margin-right:4px}
 [data-pc-shared-history] [data-redo]::before{content:"↷";margin-right:4px}
 .workbench[data-studio-tools][data-pc-layer-dock] .bar [data-workbench-layers]{font-size:13px;padding:5px 9px;border-color:transparent}
 .workbench[data-studio-tools][data-pc-layer-dock] .inspector:has(>[data-properties]:not([hidden])){display:flex;flex-direction:column;overflow:hidden;padding:0}
 .workbench[data-studio-tools][data-pc-layer-dock] .inspector>[data-properties]:not([hidden]){flex:1 1 0;min-height:0;overflow:auto;padding:12px 16px;overscroll-behavior:contain}
 .workbench[data-studio-tools] .inspector:has(>[data-layer-panel][data-docked]:not([hidden])){display:flex;flex-direction:column;overflow:hidden;padding:0}
 .workbench[data-studio-tools] [data-layer-panel][data-docked]{flex:0 1 auto;min-height:0;max-height:min(43%,310px);overflow:auto;overscroll-behavior:contain;padding:12px 16px;border-bottom:1px solid #e3e4ef}
 .workbench[data-studio-tools] [data-layer-panel][data-docked] [data-layer-close]{display:none}
 .workbench[data-studio-tools] [data-layer-panel][data-docked] .layer-panel-heading{margin-bottom:5px}
 .workbench[data-studio-tools] [data-layer-panel][data-docked] label.field:has(>select){grid-template-columns:auto minmax(0,1fr);font-size:13px}
 .workbench[data-studio-tools] [data-layer-panel][data-docked] select{min-width:0;width:100%;min-height:32px;padding:4px 6px}
 .workbench[data-studio-tools] [data-layer-panel][data-docked] .workbench-layer-row>button{font-size:13px}
 .workbench[data-pc-layer-dock] [data-properties]::before{content:"属性";display:block;margin-bottom:5px;font-size:13px;font-weight:650;color:#565a77}
 .workbench[data-studio-tools] [data-layer-panel][data-docked] [data-layer-help]{margin:3px 0 6px}
 .workbench[data-studio-tools] [data-layer-panel][data-docked] [role=status]:empty{display:none}
 .workbench[data-studio-tools] [data-layer-panel][data-docked] .workbench-layer-row[data-current-layer]>button[data-layer-control$="|select"]{background:#f1ecfa}
 .workbench [data-layer-panel] .workbench-layer-row[data-multi-current]>button[data-layer-control$="|select"]{background:#f1ecfa;box-shadow:inset 2px 0 #7767bb}
 .workbench[data-studio-tools] .inspector:has(>[data-layer-panel][data-docked]:not([hidden])) > :is([data-properties],[data-no-selection]){flex:1 1 0;min-height:0;overflow:auto;padding:12px 16px;overscroll-behavior:contain}
}
[data-image-brush] svg{margin-right:5px}
.workbench[data-workbench-mobile] .inspector .layer-panel-heading [data-layer-brush]:not([hidden]){
  order:0;display:grid;place-items:center;width:42px;min-height:42px;flex:none;padding:0;margin:0;color:inherit
}
[data-layer-brush][aria-pressed=true]{outline:2px solid currentColor;outline-offset:-3px}
[data-brush-source] [data-layer-control$="|select"]{outline:2px solid currentColor;outline-offset:-2px}
[data-layer-brush-info]{padding:4px 0;font-size:13px}
.workbench .inspector [data-caption-actions]{
 display:flex;align-items:stretch;gap:6px;grid-column:1/-1;min-width:0
}
.workbench .inspector [data-properties] .composer-fields fieldset [data-caption-actions]>button{
 flex:1 0 auto;width:auto;min-width:0;margin:0;padding:5px 3px;line-height:1.4;font:inherit;font-size:13px;font-weight:500;white-space:nowrap
}
.workbench[data-workbench-mobile] .inspector [data-caption-actions]:has([data-head-word-add]){clear:both}
.workbench[data-workbench-mobile] .inspector [data-caption-actions]>button{min-height:40px}
.workbench[data-pc-layer-dock] [data-properties] fieldset:has(> [data-caption-actions]) [data-caption-input]{padding:0 8px;box-sizing:border-box}
.workbench[data-pc-layer-dock] [data-properties] fieldset:has(> [data-caption-actions]) [data-caption-input] textarea{
 border:1px solid var(--rule,#dce0ec);border-radius:7px;padding:6px 8px;background:var(--wb-surface,#fff);color:inherit;font:inherit;line-height:1.5
}
.workbench[data-pc-layer-dock] [data-properties] [data-caption-actions]{margin:6px 8px 9px}
@container properties (max-width:259px){
 .workbench .inspector [data-properties] [data-caption-actions]{gap:4px;margin-inline:4px}
 .workbench .inspector [data-properties] .composer-fields fieldset [data-caption-actions]>button{font-size:12px;padding-inline:2px}
}
.workbench .inspector [data-caption-input]{grid-column:1/-1;min-width:0}
.workbench .inspector [data-caption-input] textarea{width:100%;box-sizing:border-box;line-height:1.5;max-height:38dvh;overflow:auto;resize:vertical}
.workbench .inspector [data-content-title]{display:flex;align-items:center;gap:4px;justify-content:space-between;width:100%;box-sizing:border-box}
.workbench .inspector [data-layer-buttons]:not([hidden]){display:inline-flex;flex:none;gap:4px;margin-left:auto}
.workbench .inspector [data-content-title] [data-layer-buttons] button{
  display:grid;place-items:center;width:32px;height:32px;min-width:0;margin:0;padding:0;border:0;border-radius:7px;color:inherit;background:transparent
}
.workbench[data-workbench-mobile] .inspector :is([data-head-word-selection],[data-caption-input]){
 grid-column:1/-1;min-width:0;width:100%;box-sizing:border-box
}
.workbench[data-workbench-mobile] .inspector [data-caption-input]{display:grid;grid-template-columns:minmax(0,1fr);gap:4px;clear:both}
.workbench[data-workbench-mobile] .inspector [data-caption-input] [data-content-title]{grid-area:1/1}
.workbench[data-workbench-mobile] .inspector [data-caption-input] textarea{
 grid-area:2/1;display:block;min-width:0;field-sizing:content;height:var(--caption-height,auto);min-height:44px;max-height:calc(3lh + 22px);
 padding:10px 8px;border:1px solid var(--line,#cdd3df);border-radius:6px;resize:none;overflow-y:auto
}
.workbench[data-workbench-mobile] .inspector [data-content-title] [data-layer-buttons] button{width:44px;height:44px}
.workbench .inspector [data-content-title] [data-layer-buttons] button:is(:hover,:focus-visible,:active){background:var(--wash,#e9effb)}
.workbench .inspector [data-content-title] [data-layer-buttons] button:last-child:is(:hover,:focus-visible,:active){color:#ac3549;background:#ffeef1}
${cropStyles}${captionStyles}${artStyles}${sizesCss}${desktopStyles}${desktopPropertyStyles}${pickerStyle}${butterflyDesktopStyles}${directoryStyles}${desktopFinish}${actionStyles}${panelSwitchStyles}
.workbench .columns[data-workbench-layout=two]{grid-template:"switch switch" auto "preview pane" minmax(0,1fr) / minmax(0,1fr) var(--adaptive-side-width)}
.workbench .columns[data-workbench-layout=two]>.preview{grid-area:preview;min-width:0}
.workbench .columns[data-workbench-layout=two]>:is(.directory,.inspector){grid-area:pane;min-width:0;border-inline:1px solid #e3e4ef;border-inline-end:0}
.workbench .columns[data-workbench-layout=two][data-workbench-pane=directory]>.inspector,
.workbench .columns[data-workbench-layout=two][data-workbench-pane=properties]>.directory{display:none}
.workbench:has(.columns[data-workbench-layout=two]) .bar{
 grid-template-columns:minmax(185px,auto) minmax(0,1fr) auto;grid-template-areas:"brand tools write" "secondary secondary secondary";
 min-height:0;gap:4px 10px;padding:6px 12px
}
.workbench:has(.columns[data-workbench-layout=two]) .bar :is(.workbench-bar-secondary,.workbench-tools,.workbench-bar-write){flex-wrap:wrap;min-width:0}
.workbench:has(.columns[data-workbench-layout=two]) .bar[data-hj-web-toolbar] .workbench-library-tools{display:contents}
.workbench:has(.columns[data-workbench-layout=two]) .bar .workbench-bar-secondary{border:0;padding:0}
.workbench .columns[data-workbench-layout=two] .preview-bar{display:flex;flex-direction:column;align-items:stretch;gap:4px;padding:5px 8px}
.workbench .columns[data-workbench-layout=two] .preview-bar>h2{display:none}
.workbench .columns[data-workbench-layout=two] .preview-bar .workbench-document{display:flex;align-items:center;gap:6px;padding:0;max-width:100%;flex:0 1 auto}
.workbench .columns[data-workbench-layout=two] .preview-bar .work-notice{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
/* The two sections share only the desktop website's left column. */
.workbench .directory[data-material-dock-directory]{
 display:flex;flex-direction:column;overflow:hidden;min-height:0;
 --dock-edge:var(--hair,#dbe6f6);--dock-bg:var(--wb-surface,white);
 --dock-tint:var(--wb-selected,#eff5ff);--dock-ink:var(--ink,#243f69);
}
.workbench .workbench-settings [data-quick-preferences] .field{display:flex;justify-content:space-between;margin:0}
.workbench .inspector [data-inline-tools]:not([hidden]){display:flex;align-items:center;gap:6px;margin:7px 0}
.workbench .inspector [data-inline-tools] button{margin:0;width:auto;min-height:30px;font-size:13px;color:var(--tone);padding:4px 9px}
.workbench .inspector [data-inline-tools] button[aria-pressed=true]{background:var(--tone);color:var(--paper,#fff)}
.directory [data-library-switch]{display:none}
.workbench .directory>.tree>button[data-object=chatWallpaper]{
 grid-column:1/-1;width:100%;text-align:center;min-height:36px;margin:0 0 6px;
 border:1px solid var(--rule,var(--hair,#dde1ee));border-radius:6px;background:var(--wb-surface,white);color:var(--ink)
}
.workbench[data-workbench-mobile] .directory>.tree>button[data-object=chatWallpaper]{
 min-height:44px;margin:0;border-radius:13px;background:var(--mobile-paper)
}
.workbench .directory>.tree>button[data-object=chatWallpaper]:is(:hover:enabled,[aria-current]){
 background:var(--blue,var(--tone));color:white
}
.directory[data-material-dock-directory]{
 &>.directory-heading{flex:none;padding:10px 12px}
 &>.directory-heading h2,& [data-theme-material-dock] h3{display:flex;align-items:center;justify-content:space-between;font-size:15px;margin:0;color:var(--dock-ink)}
 & [data-theme-material-dock] h3 [data-dock-studio]{width:auto;flex:none;white-space:nowrap;text-align:center;margin:0 6px 0 auto;padding:2px 8px;min-height:26px;border:1px solid var(--dock-edge);border-radius:6px;background:var(--dock-tint);color:var(--dock-ink);font-size:12px}
 &>.directory-heading{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:7px}
 &>.directory-heading>h2{display:none}
 &>.directory-heading [data-mix-launch]{grid-row:1;grid-column:auto;margin:0;min-width:0;padding:6px 3px;text-align:center;font-size:13px;min-height:34px}
 &>.directory-heading [data-mix-launch]{grid-column:1/-1}
 &>.directory-heading :is(input,[data-directory-search-status]){grid-column:1/-1;margin:0}
 & [data-library-switch]{grid-column:1/-1;grid-row:2;display:grid;grid-template-columns:1fr 1fr;background:var(--dock-tint);padding:3px;border-radius:9px;border:1px solid var(--dock-edge)}
 & [data-library-switch] button{margin:0;padding:6px 3px;min-width:0;min-height:32px;text-align:center;border:0;background:transparent;color:var(--dock-ink);font-size:13px}
 & [data-library-switch] button[aria-pressed=true]{background:var(--dock-bg);font-weight:700;box-shadow:0 1px 4px #23366422}
 &>.tree{flex:1;min-height:0;overflow:auto}
 &[data-left-panel=assets] :is([data-directory-search],[data-directory-search-status]),&[data-left-panel=assets]>.tree,&[data-left-panel=directory]>[data-theme-material-dock]{display:none}
 &>[data-theme-material-dock]{flex:1;min-height:0;display:flex;flex-direction:column;padding:8px 10px 0;background:var(--dock-bg);color:var(--dock-ink);container-type:inline-size}
 & [data-theme-material-dock] h3{margin:0 2px 7px;flex:none;font-size:0}
 & [data-theme-material-dock] h3 [data-dock-studio]{margin:0;width:100%;min-height:30px}
 & .material-dock{display:flex;flex:1;flex-direction:column;min-height:0;gap:6px;overflow:auto;padding-bottom:8px;--dock-line:var(--dock-edge)}
 & .material-dock>*{flex:none}
 & .material-dock :is(button,input,select){margin:0;font-size:12px;border-radius:6px;min-height:30px}
 & .material-dock button{text-align:center}
 & .material-dock :is(input,select){padding-inline:5px}
 & .material-dock .dock-organization select{min-width:0;flex:1}
 & .material-dock .dock-bar select{max-width:42%}
 & .material-dock :is([data-upload],[data-dock-favorites],form button){min-width:42px;padding-inline:5px}
 & .material-dock .dock-tabs{display:grid;position:relative;isolation:isolate;grid-template-columns:repeat(3,minmax(0,1fr));gap:0;padding:3px;background:var(--dock-tint);border-radius:8px}
 & .dock-tabs::before{content:"";position:absolute;inset:3px auto 3px 3px;width:calc((100% - 6px)/3);border-radius:6px;background:var(--dock-bg);box-shadow:0 1px 4px #31589726;z-index:-1}
 & .dock-tabs:has([data-source=personal][aria-checked=true])::before{transform:translateX(100%)}
 & .dock-tabs:has([data-source=workbench][aria-checked=true])::before{transform:translateX(200%)}
 & .material-dock .dock-tabs button{padding:0;min-height:28px;background:transparent;border:0;color:var(--wb-muted,#466389)}
 & .material-dock .dock-tabs button[aria-checked=true]{color:var(--blue,#315897);font-weight:650}
 & .material-dock .dock-tabs button:focus-visible{outline-offset:-2px}
 & .material-dock .dock-instruction{color:var(--wb-muted,#516582)}
 & .material-dock .dock-list{flex:1 0 98px;max-height:none;grid-template-columns:repeat(auto-fill,minmax(min(78px,100%),1fr));grid-auto-rows:max-content;gap:6px;scrollbar-width:thin}
 & .material-dock .dock-item{grid-template-rows:60px 15px;padding:5px;background:var(--wb-nav,#f8faff);line-height:1.35}
 & .material-dock .dock-item:is(:hover,[data-selected]){border-color:var(--blue,#315897);background:var(--dock-tint)}
 & .material-dock .dock-item:focus-visible{outline-offset:-2px}
 & .material-dock .dock-item img{min-width:0;min-height:0}
 & .material-dock .dock-item span{font-size:11px}
 & .dock-status{color:inherit}
}
@container (max-width:190px){
 .directory[data-material-dock-directory] .material-dock .dock-tabs button{font-size:11px}
 .directory[data-material-dock-directory] .material-dock .dock-bar select{max-width:42%;padding-inline:1px}
}
@media(prefers-reduced-motion:no-preference){
 .directory[data-material-dock-directory] .dock-tabs::before{transition:transform .16s ease-out}
}
.workbench .columns[data-workbench-layout=two] .preview-bar :is(.segment,.preview-guide-button,[data-preview-tone]){align-self:center}
.workbench .columns[data-workbench-layout=two] .preview-bar .segment button{min-height:33px}
.workbench .columns[data-workbench-layout=two] .inspector [data-layer-group]{width:100%;min-width:0}
.workbench .columns[data-workbench-layout=two] .inspector [data-layer-panel] label.field:has(>[data-layer-group]){grid-template-columns:auto minmax(0,1fr)}
.workbench .columns[data-workbench-layout=two] .preview-bar .switches{display:flex;flex-wrap:wrap;justify-content:flex-start;align-items:center;gap:4px}
.workbench .columns[data-workbench-layout=two] .preview-bar .switches>*{flex:0 1 auto;min-height:0}
.workbench .columns[data-workbench-layout=two] .preview-bar .preview-context{display:flex;align-items:center;flex-wrap:wrap;gap:4px}

/* Short two-column screens: reserve the pane switch's row for the side
   panel only. The native preview is fixed to the slot, so only its toolbars
   can scroll. Leave room for the footer (72px) and stage (121px). */
@media(max-height:560px){
 .workbench:has(.columns[data-workbench-layout=two]) .bar{
   grid-template-columns:auto minmax(0,1fr) auto;grid-template-areas:"brand secondary secondary" "tools tools write";
   padding:3px 8px;gap:2px 6px
 }
 .workbench:has(.columns[data-workbench-layout=two]) .bar .brand strong{font-size:17px}
 .workbench:has(.columns[data-workbench-layout=two]) .bar .brand img{display:none}
 .workbench:has(.columns[data-workbench-layout=two]) .bar .workbench-bar-secondary{justify-content:flex-end}
 .workbench:has(.columns[data-workbench-layout=two]) .bar button{padding:4px 7px;font-size:13px;min-height:34px}
 .workbench .columns[data-workbench-layout=two]{
   grid-template-areas:"preview switch" "preview pane";
   &>.preview{grid-template-rows:fit-content(max(48px,100% - 193px)) minmax(0,1fr) fit-content(72px);grid-template-columns:minmax(0,1fr)}
   & :is(.preview-bar,.preview-status){min-height:0;overflow:auto}
   & .preview-bar>:is(.workbench-document,.switches){flex-shrink:0}
   &>.directory[data-left-panel=directory]{overflow:auto}
   &>.directory[data-left-panel=directory]>.tree{flex:none;overflow:visible}
   & .preview-stage{padding-block:6px}
   & .preview-bar{padding-block:2px;gap:2px;flex-wrap:nowrap}
   @media(max-height:375px){& .preview-bar>.switches{order:-1}}
   & .preview-status{gap:3px 6px;padding-block:3px}
 }
}

@media(pointer:coarse){
 .workbench .columns[data-workbench-layout]:not([data-workbench-layout=one]) :is(.directory,.inspector,.preview-bar) :is(button,select,input:not([type=checkbox],[type=range],[type=file])){min-height:40px;touch-action:manipulation}
}</style>
    <div class="launcher"><button type="button" data-open aria-label="打开绘境 2.0"><span data-float-desktop-label>打开绘境 2.0</span><span data-float-butterfly aria-hidden="true" style="--hj-float-icon:url('${new URL('./materials/workbench/workshop-butterfly.svg',import.meta.url).href}')"></span></button><div id="huijing-float-quick" data-float-menu role="group" aria-label="绘境快捷操作" hidden><button type="button" data-float-open>打开工作台</button><button type="button" data-float-toggle></button><button type="button" data-float-quick hidden>主题快调</button></div><button type="button" data-open-work-library>作品库</button><button type="button" data-stop hidden>停用绘境美化</button><span data-closed-status role="status"></span></div>
    <section class="workbench" data-workbench-skin="bird" data-desktop-skin="butterfly" data-studio-tools aria-label="绘境 2.0 工作台" hidden>
      <header class="bar" ${webSite?'data-hj-web-toolbar':''}>
        <div class="brand"><strong>绘境 · 美化工坊</strong><img src="${birdMark}" alt=""></div>
        <div class="workbench-document">
          <div class="title-work-row"><label class="work-name"><span>作品名称</span><button type="button" data-name-display aria-label="重命名作品" title="点击重命名作品"></button><input type="text" maxlength="80" aria-label="作品名称" data-work-name hidden></label><button type="button" data-title-new aria-label="新建作品" title="新建作品">＋</button></div>
          <p class="work-notice" data-work-status role="status"><span data-work-save-state></span><span data-work-notice></span></p>
        </div>
        <div class="bar-actions">
        <div class="workbench-tools" role="group" aria-label="工作台工具">
          <div class="workbench-library-tools" role="group" aria-label="作品与素材">
            ${webSite?'<button type="button" data-open-studio="text">文字工作台</button><button type="button" data-open-studio="graphic">图像工作台</button><button type="button" data-open-studio="component">组件工作台</button>':''}
            <button type="button" data-work-library-button aria-pressed="false">作品库</button>
            ${inTavern?'<button type="button" data-library aria-pressed="false">素材库</button>':''}
          </div>
          <button type="button" data-workbench-layers aria-pressed="false">图层</button>
        </div>
        <div class="workbench-bar-secondary" role="group" aria-label="更多工作台操作">
          <input type="file" accept=".json,application/json" data-file hidden>
          ${inTavern?pcTutorialCoursesMarkup(false):''}
          <button type="button" data-workbench-settings-button aria-pressed="false">工作台设置</button>
          ${webSite?`${pcTutorialCoursesMarkup(true)}<button type="button" data-library data-hj-pc-tool="library" aria-pressed="false">管理素材</button>`:''}
          ${desktopTheme}
          ${inTavern ? '<button type="button" data-close>退出工作台</button>' : ''}
        </div>
        <div class="workbench-bar-write" role="group" aria-label="作品操作">
          ${fileControl}
          <button type="button" data-save ${webSite?'data-hj-pc-tool="save"':''}>保存</button>
          ${inTavern ? '<button type="button" data-apply>应用到酒馆</button>' : ''}
        </div>
      </div></header>
      ${mobileHeaderMarkup(birdMark,!!webSite)}
      <div data-pc-tour-slot hidden></div>
      <div class="columns">
        <nav class="directory" aria-label="编辑目录">
          <header class="directory-heading"><h2>编辑目录</h2><input type="search" data-directory-search aria-label="查找设置" placeholder="查找设置"><div data-layout-pair><button type="button" data-message-launch>消息卡片<wbr>布局</button><button type="button" data-mix-launch>首页与<wbr>功能页布局</button></div><p role="status" data-directory-search-status></p></header>
          <div class="tree"><button type="button" data-object="chatWallpaper" data-directory-keywords="共用壁纸与特效 换壁纸 更换壁纸 聊天背景 聊天壁纸 首页背景 背景图 飘雪 花瓣">壁纸与特效</button>
          <details open data-shared-appearance><summary>共用外观</summary><div class="subtree">
            <details open><summary>页面外观</summary><div class="subtree">
              <button type="button" data-object="sharedPanel" data-directory-keywords="共用材质 共用背景板 页面背景与边框 不透明度 透明度 玻璃 纸张 纸纹 宣纸 棉纸 珠光纸">页面背景与材质</button>
              <button type="button" data-object="sharedText" data-directory-keywords="字体与文字颜色 自动配色 自动文字配色 正文颜色 自动字色 参考色 文字色系 字重 文字阴影 阴影宽度">字体与颜色</button>
              <button type="button" data-object="sharedTitles" data-directory-keywords="各页面标题">酒馆原标题</button>
              <button type="button" data-object="themeScrollbars" data-directory-keywords="聊天区 功能页 内页 滚动条 显隐 隐藏">主题滚动条</button>
            </div></details>
            <details open><summary>按钮</summary><div class="subtree">
              <button type="button" data-object="sharedButtons" data-directory-keywords="页面按钮 工具按钮 按钮样式">普通按钮</button>
              <button type="button" data-object="sharedDeleteButtons" data-directory-keywords="删除按钮样式">删除按钮</button>
              <button type="button" data-object="operationIcons" data-directory-keywords="通用操作图标 工具图标 线条图标 细线图标 统一细线 保存 编辑 删除 复制 新增 导入 导出 刷新 撤销 关闭 固定 取消固定">操作图标</button>
              <button type="button" data-object="commonFold" data-directory-keywords="通用控件 展开与收起箭头 小箭头">折叠箭头</button>
            </div></details>
            <details open><summary>输入与选择</summary><div class="subtree">
              <div class="directory-fields-row"><button type="button" data-object="sharedFields">输入框与下拉框</button>${sharedFieldsHelpButton('directory')}</div>
              <button type="button" data-object="commonRange" data-directory-keywords="通用控件 滑动块 滑条">参数滑块</button>
              <button type="button" data-object="commonCheck" data-directory-keywords="通用控件 多选框 勾选 小方框">复选框</button>
              <button type="button" data-object="commonRadio" data-directory-keywords="通用控件 单选按钮 圆圈">单选框</button>
            </div></details>
            <details open><summary>交互反馈</summary><div class="subtree">
              <button type="button" data-object="commonPopup">弹窗</button>
              <button type="button" data-object="operationNotices">操作通知</button>
            </div></details>
          </div></details>
          <details open><summary>酒馆顶栏</summary><div class="subtree">
            <button type="button" data-object="${topbarAppearanceObject}">顶栏样式</button>
            <details open><summary>图标</summary><div class="subtree">
              ${Object.entries(TOPBAR_ICONS).map(([page,name])=>`<button type="button" data-object="${topIconObjectId(page)}" data-directory-keywords="顶栏图标">${name}</button>`).join('')}
            </div></details>
          </div></details>
          <details open><summary>绘境组件</summary><div class="subtree">
            <button type="button" data-object="music" data-directory-keywords="上一首 下一首 歌词 播放模式 首页 播放器 音乐 歌单 音源 悬浮 全局顶栏 顶栏播放器 输入框上方 首页标题下方 酒馆首页 顶部装饰区 页面顶部美化 新增一块顶部装饰区域 ${Object.values(TAVERN_PAGES).map(page=>page.name).join(" ")}">音乐播放器</button>
          </div></details>
          <details open><summary>首页</summary><div class="subtree">
            <details open><summary>酒馆标志、版本与按钮</summary><div class="subtree">
              ${homeHeadDirectory(true)}
              ${Object.entries(HOME_OBJECTS).filter(([id])=>id !== 'homeRecentTitle').map(([id,{name}])=>`<button type="button" data-object="${id}"${id === 'gear' ? ' data-gear-choice' : ''}>${name}</button>`).join('')}
            </div></details>
            <details open><summary>新增一块顶部装饰区域</summary><div class="subtree">${homeHeadDirectory()}</div></details>
            <details open><summary>最近聊天</summary><div class="subtree">
              <button type="button" data-object="homeRecentTitle">最近聊天标题</button>
              <button type="button" data-object="homeRecentMaterial" data-directory-keywords="布局 双列 排列 玻璃效果 材质 底色 边框 文字颜色">最近聊天卡片</button>
            </div></details>
          </div></details>
          <details open><summary>聊天</summary><div class="subtree">
            <button type="button" data-object="chatWidth" data-directory-keywords="PC 适配 预设与角色面板 左右分栏">聊天与输入区宽度</button>
            <details open><summary>整条消息</summary><div class="subtree">
              <button type="button" data-object="cardLayout">卡片样式</button>
              <button type="button" data-object="cardArt">自定义装饰</button>
            </div></details>
            <details open><summary>头像区</summary><div class="subtree">
              <button type="button" data-object="avatarArea">头像区高度与整体缩放</button>
              <details open><summary>头像</summary><div class="subtree">
                <button type="button" data-object="avatarPhoto">头像尺寸与位置</button>
                <button type="button" data-object="avatarFraming">取景/特效/形状</button>
                <button type="button" data-object="avatarAttached">头像框与挂饰</button>
              </div></details>
              <details open><summary>名字与时间</summary><div class="subtree">
                <button type="button" data-object="metadataScope">适用对象</button>
                <button type="button" data-object="metadataName" data-directory-keywords="昵称 角色名 用户名 姓名">名字</button>
                <button type="button" data-object="metadataTime" data-directory-keywords="时间戳 消息时间 发送时间">时间</button>
                <button type="button" data-object="metadataLayout">文字排列</button>
              </div></details>
              <button type="button" data-object="avatarText">装饰文字</button>
              <button type="button" data-object="avatarBackdrop">头像区背景</button>
              <button type="button" data-object="avatarArt">图片与形状</button>
            </div></details>
            <details open><summary>正文</summary><div class="subtree">
              <button type="button" data-object="body" data-directory-keywords="对白颜色 引号 文字与排版">消息正文排版</button>
<button type="button" data-object="bodySideOrnament" data-directory-keywords="正文 左侧 右侧 重复 星芒">正文侧边装饰</button>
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
                <button type="button" data-object="composer" data-directory-keywords="消息输入框 聊天输入框">样式与高度</button>
                <button type="button" data-object="input" data-directory-keywords="消息输入框 输入提示 占位文字">自定义文案</button>
              </div></details>
              <details open><summary>发送按钮与工具</summary><div class="subtree">
                <button type="button" data-object="sendTools">共用大小与间距</button>
                ${Object.entries(SEND_BUTTONS).map(([id,name])=>`<button type="button" data-object="${id}">${name}</button>`).join('')}
              </div></details>
              <button type="button" data-object="sendArt">自定义装饰</button>
            </div></details>
          </div></details>

          ${pageAppearanceDirectory}</div>
          ${webSite && siteImages ? '<section data-theme-material-dock hidden><h3>素材库<button type="button" data-dock-studio>图像工作台</button></h3></section>' : ''}
        </nav>
        <section class="preview" aria-label="酒馆预览">
          <header class="preview-bar"><h2>酒馆预览</h2><div class="switches">
            <button type="button" data-undo title="撤销" disabled>撤销</button>
            <button type="button" data-redo title="重做" disabled>重做</button>
            <div class="segment" role="group" aria-label="预览宽度">
              <button type="button" data-width="desktop" aria-pressed="true">桌面</button><button type="button" data-width="phone" aria-pressed="false">模拟手机宽度</button>
            </div>
            <div class="segment" role="group" aria-label="交互模式">
              <button type="button" data-mode="edit" aria-pressed="true" title="点选对象编辑，放大后按住空格拖动预览。">编辑</button><button type="button" data-mode="experience" aria-pressed="false">体验</button>
            </div>
          </div></header>
          <div class="preview-stage"><div class="preview-slot" data-width="desktop"></div></div>
          <footer class="preview-status"><div data-pc-shared-history role="group" aria-label="画布编辑记录" hidden></div>${focusControl}<span data-preview-mode-help></span><output data-preview-width aria-label="实际预览宽度"></output><div class="preview-zoom" role="group" aria-label="画布辅助"><button type="button" data-preview-messages aria-pressed="false" title="仅在编辑预览中隐藏酒馆顶栏和输入区">只看消息</button><button type="button" data-preview-pan aria-pressed="false" title="放大后按住空格拖动预览，或点这里持续拖动">拖动</button><button type="button" data-preview-snap aria-pressed="true" title="拖动时吸附边缘与中线">磁吸</button><button type="button" data-preview-smaller aria-label="缩小画面">−</button><button type="button" data-preview-percent aria-label="恢复 100% 缩放">100%</button><button type="button" data-preview-larger aria-label="放大画面">＋</button><button type="button" data-preview-fit>适合窗口</button></div></footer>
        </section>
        ${mobileWorkbenchMarkup}
        <aside class="inspector" aria-label="属性">
          ${assetPanelMarkup}
          ${layerPanelMarkup}
          ${workLibraryMarkup.replace("从空白开始","新建作品")}
          ${workbenchSettingsMarkup}
          <div data-no-selection><h2>属性</h2><p class="subtle">在预览或目录里选择要编辑的对象。</p><button type="button" data-home-work-library>打开作品库</button></div>
          <div data-properties hidden>
            <p class="crumb" data-property-crumb></p><div class="property-title"><h2 data-property-heading tabindex="-1"></h2>${sharedFieldsHelpButton('property')}</div>
            <p class="subtle" data-scope-message hidden></p>
            <div data-inline-tools hidden><button type="button" data-expand-quick></button></div>
            <button type="button" data-shared-return hidden></button>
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
                  <label class="field">字号<span class="composer-value"><input type="number" min="8" max="60" step="1" placeholder="沿用酒馆提示字号" data-copy-size> px</span></label>
                </div>
              </div>
              ${composerEditorMarkup}
              ${sendFrameMarkup}
              ${sharedGlassMarkup}
              ${sharedPanelMarkup}
              ${operationAppearanceMarkup}
              ${sharedTitlesMarkup}
              ${sharedButtonsMarkup}
              <div data-shared-delete-buttons hidden>
                <p class="subtle">设置页、预设、世界书等的删除按钮可以共用这一套样式。未设置的项目沿用酒馆。</p>
                ${buttonFieldsMarkup(true)}
              </div>
              <div class="shared-fields-effect" data-shared-fields-effect hidden>
                <button type="button" data-shared-fields-view>查看效果</button>
                <p class="subtle" role="status" data-shared-fields-effect-status></p>
              </div>
              ${sharedFieldsMarkup}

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
              ${musicMarkup}
              ${homeNativeMarkup}
              ${avatarEditorMarkup}
              ${reasoningEditorMarkup()}
              ${reasoningActionsMarkup}
              ${swipeGroupMarkup}
              ${swipeButtonsMarkup}
              ${swipeCounterMarkup}
              ${messageButtonsMarkup}
              ${commonToolsMarkup}
              ${nativeStatsMarkup}
              <div class="composer-fields" data-chat-wallpaper hidden>
                <button type="button" data-wallpaper-reveal hidden>收起功能页，查看壁纸</button>
                <label class="field">壁纸来源<select data-wallpaper-mode>
                  <option value="native">跟随酒馆背景</option><option value="solid">纯色壁纸</option><option value="image">方案壁纸</option>
                </select></label>
                <label class="field" data-wallpaper-color-row hidden>壁纸颜色<input type="color" data-wallpaper-color></label>
                <div class="field" data-wallpaper-choice hidden><span data-wallpaper-name>方案壁纸</span>
                  <button type="button" data-wallpaper-choose>选择图片</button>
                </div>
                <p role="status" data-wallpaper-status hidden></p>
                <label class="field">壁纸特效<select data-wallpaper-weather>
                  ${Object.entries(QUICK_WEATHER_KINDS).map(([id,label])=>'<option value="'+id+'">'+label+'</option>').join('')}
                </select></label>
                <label class="field" data-wallpaper-density-row hidden><span>密度</span><input type="range" aria-label="密度" min="20" max="100" step="10" data-wallpaper-density><output></output></label>
                <label class="field" data-wallpaper-speed-row hidden>速度<input type="range" aria-label="壁纸特效速度" min="40" max="160" step="10" data-wallpaper-speed><output></output></label>
                <label class="field" hidden>花朵样式<select data-petal-mode><option value="mixed">大小混合</option><option value="small">只要小花（花瓣）</option><option value="large">只要大花（整朵）</option></select></label>
                <label class="field" hidden>花朵不透明度<input type="range" aria-label="花朵不透明度" min="0" max="100" data-petal-opacity><output></output></label>
                <label class="field" hidden>花朵描边<select data-petal-outline><option value="on">有描边</option><option value="off">无描边</option></select></label>
                <div class="field" data-wallpaper-petal-colors hidden><span>花瓣颜色</span><span style="display:flex;gap:8px;align-items:center"><input type="color" aria-label="花瓣颜色一" data-wallpaper-petal="0"><input type="color" aria-label="花瓣颜色二" data-wallpaper-petal="1"></span></div>
              </div>
              <div class="composer-fields" data-home-recent-glass hidden>${recentStyleMarkup}<fieldset><legend>特殊效果</legend>${localMaterialMarkup('recent','材质','',{
                showLegend:false,
              })}</fieldset></div>
              <div class="composer-fields" data-page-toolbar hidden>
                <label class="field"><span data-page-toolbar-label></span><select data-page-toolbar-mode>

                </select></label>
                <p class="subtle" data-page-toolbar-description></p>
                <div data-character-layout hidden>
                  <label class="field">顶部顺序<select data-character-mode="characterTop"><option value="">收藏在前</option><option value="art">装饰在前</option></select></label>
                  <p class="subtle" data-character-note></p>
                  <label class="field">角色详情<select data-character-mode="characterDetail"><option value="">酒馆原样</option><option value="side">左图右操作</option><option value="cover">上图下操作</option></select></label>
                  <div data-character-demo hidden><button type="button" data-character-view="toolbar">看列表</button> <button type="button" data-character-view="multiline">看详情</button></div>
                </div>
              </div>
              ${sendArtMarkup}
              <div class="composer-fields" data-pc-panel-settings hidden>
                <label class="field">PC 面板布局<select data-pc-panel-layout>
                  <option value="side-gutters">左右分栏</option>
                  <option value="overlay">覆盖聊天</option>
                </select></label>
                <p class="subtle">左右分栏时，预设在左，角色在右。窗口窄于 900 px 时沿用酒馆布局。</p>
              </div>
              ${chatLayoutMarkup}
              ${cardLayoutMarkup}
              ${bodyTextMarkup}
              ${footerTextMarkup}
              ${avatarTextMarkup}
           ${avatarBackdropMarkup}
${bodySideMarkup}
              ${metadataEditorMarkup}
              <div class="send-tool-fields" data-send-tool-fields hidden>
                ${Object.entries(toolFields).map(([key,label])=>`<label class="field">${label}<span class="composer-value">
                  <input type="number" data-send-tool-value="${key}" min="${SEND_TOOL_SIZES[key][0]}" max="${SEND_TOOL_SIZES[key][1]}" step="1" placeholder="沿用酒馆${label}"> px
                </span></label>`).join('')}
                <p class="subtle">间距只改变同侧并排显示的这组按钮。</p>
              </div>
              <div class="composer-fields" data-send-icon-fields hidden>
                ${iconAppearanceMarkup}<fieldset><legend>更换素材</legend>
                <label class="field"><span data-icon-mode-label>外观样式</span><select data-send-icon-mode>
                  <option value="default">酒馆默认</option><option value="replace">更换图标或图片</option>
                </select></label>
                <div data-send-icon-replacement hidden>
                  <p data-send-icon-current></p>
                  <div class="segment">
                    <button type="button" data-send-icon-choose>选择素材</button>
                    <button type="button" data-top-icon-upload hidden>上传图片</button>
                  </div>
                </div></fieldset>
              </div>
              <p role="status" data-property-status></p>
            </section>
          </div>
        </aside>
      </div>
    </section>
    <dialog class="discard-dialog hj-work-dialog" aria-labelledby="discard-title"><form method="dialog">
      <h2 id="discard-title">尚有修改未保存</h2><p data-discard-description></p>
      <div class="bar-actions"><button value="stay" autofocus>继续编辑</button><button value="discard" data-discard-label>放弃修改并继续</button><button value="keep" data-keep-draft>保留草稿并继续</button></div>
    </form></dialog>
    <dialog class="discard-dialog" data-save-work-dialog aria-labelledby="save-work-title"><form method="dialog">
      <h2 id="save-work-title">保存到作品库</h2>
      <label>作品名称<input type="text" data-save-work-name maxlength="80" required autofocus></label>
      <div class="bar-actions"><button type="button" data-save-work-cancel>取消</button><button type="submit" value="save">保存</button></div>
    </form></dialog>
    <dialog class="discard-dialog" data-avatar-scale-confirm aria-labelledby="avatar-scale-confirm-title" aria-describedby="avatar-scale-confirm-detail"><form method="dialog">
      <h2 id="avatar-scale-confirm-title">关闭头像区缩放？</h2>
      <p id="avatar-scale-confirm-detail">关闭后会恢复开启前的头像区设置，撤回缩放期间对头像区的修改。</p>
      <div class="bar-actions"><button value="stay" autofocus>继续编辑</button><button value="restore">关闭并恢复</button></div>
    </form></dialog><div data-avatar-material-drop aria-hidden="true" hidden></div>${artCropMarkup}${canvasPositionOverlay}${workLibraryConfirm}${themeExportMarkup}${sharedFieldsHelpMarkup}`;
  shadow.querySelector('style').textContent += pcTutorialStyle+guideStyle;
  const tutorialMarkup = document.createElement('template');
  tutorialMarkup.innerHTML = pcTutorialMarkup;
  shadow.append(tutorialMarkup.content);
  document.body.append(host);
  const find = selector => shadow.querySelector(selector);
  const launcher = find('[data-open]');
  const stop = find('[data-stop]');
  const workbench = find('.workbench');
  let mixPreview;
  bindDesktopPalette(workbench,!!webSite);
  const sharedReturn=find('[data-shared-return]');
  prepareDirectory(find('.tree'));
  webSite?.connectPreview?.(find('.preview-bar'),mobilePreview);
  const pcFileControl = find('[data-pc-file-control]');
  const pcFileButton = find('[data-pc-file-button]');
  const pcFilePanel = find('[data-pc-file-panel]');
  const workName = find('[data-work-name]');
  const nameDisplay = find('[data-name-display]');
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
  const mobileRecoveryNotice=document.createElement('div');
  mobileRecoveryNotice.className='mobile-recovery-notice';
  mobileRecoveryNotice.setAttribute('role','status');
  shadow.append(mobileRecoveryNotice);
  let noticeTimer;
  function showNotice(text,brief=false,recovery=false){
    view.clearTimeout(noticeTimer);
    const mobileRecovery=recovery&&workbench.hasAttribute('data-workbench-mobile');
    mobileRecoveryNotice.toggleAttribute('data-recovery-note',mobileRecovery);
    mobileRecoveryNotice.textContent=mobileRecovery?text:'';
    notice.toggleAttribute('data-recovery-note',recovery&&!mobileRecovery);
    notice.toggleAttribute('data-brief',brief&&!!text);
    notice.textContent=mobileRecovery?'':text;
    if(brief&&text)noticeTimer=view.setTimeout(()=>showNotice(''),2400);
  }
  const saveState = find('[data-work-save-state]');
  const materialExportRegistry = createMaterialExportRegistry({indexedDB:view.indexedDB ?? null});
  const themeExport = createThemeExportDialog(document,shadow,{download:downloadJson,materialExportRegistry});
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
  const nameForSave=bindWorkName(saveDialog);
  const avatarScaleConfirm = find('[data-avatar-scale-confirm]');
  const avatarScaleToggle = find('[data-avatar-scale-toggle]');
  avatarScaleConfirm.addEventListener('keydown',event=>{if (event.key === 'Escape' && !event.isComposing) event.stopPropagation();});
  const slot = find('.preview-slot');
  const previewStage = find('.preview-stage');
  const captions=createCaptionDock(previewStage,showNotice,()=>quickDocks?.collapse('text'),find('[data-inline-tools]'));
  // Older mobile browsers size textarea by rows, including after switching layers.
  let fitMobileCaption;
  if(!CSS.supports('field-sizing','content')){
    fitMobileCaption=()=>{
      for(const field of shadow.querySelectorAll('[data-workbench-mobile] [data-caption-input] textarea')){
        if(!field.clientWidth)continue;
        field.style.setProperty('--caption-height','0px');
        field.style.setProperty('--caption-height',(field.scrollHeight+2)+'px');
      }
    };
    for(const field of shadow.querySelectorAll('[data-caption-input] textarea')){
      field.addEventListener('input',fitMobileCaption);
      let width;
      new ResizeObserver(([entry])=>{
        if(width===entry.contentRect.width)return;
        width=entry.contentRect.width;
        fitMobileCaption();
      }).observe(field.parentElement);
    }
  }
  const choices = [...shadow.querySelectorAll('[data-object]')];
  const undo = find('[data-undo]'), redo = find('[data-redo]');
  const saveButton = find('[data-save]');
  const bodyColorMode = find('[data-body-color-mode]');
  const openInk = find('[data-open-ink]');
  openInk.onclick=()=>selectObject('sharedText',null,{fromSharedEntry:'body'});
  const bodyColorSlot = find('[data-body-color-slot]');
  const bodyColorPair = document.createElement('span');
  bodyColorPair.className='composer-color';
  const colorSource = {
    body:{mode:bodyColorMode,slot:bodyColorSlot},
    gear:{mode:find('[data-gear-color-mode]'),slot:find('[data-gear-color-slot]')},
  };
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
  const widths = workbenchWidths(view);
  const responsive = webSite ? widths.panels : view.matchMedia(`(min-width: ${MIN_DESKTOP}px)`);
  const adaptivePane = webSite && mountWorkbenchPanels({
    widths, workspace:find('.columns'), bar:find('.columns'),
    panels:{directory:find('.directory'),properties:find('.inspector')},
    names:{directory:'编辑目录',properties:'图层与属性'},
  });
  installDesktopLayout(workbench,responsive);
  // Give literal units the same structure as live units once, across viewport changes.
  for(const input of workbench.querySelectorAll('[data-properties] .composer-value > input[type=number]')){
    for(const node of [...input.parentElement.childNodes]){
      if(node.nodeType!==3 || !node.textContent.trim())continue;
      const unit=document.createElement('span');
      node.replaceWith(unit);
      unit.append(node);
    }
  }
  setupPropertyHints(workbench,responsive);
  const syncLayerHeading=setupLayerHeading(workbench,responsive);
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
    const apply=records=>{
      if (revision !== fontsRequest) return;
      fontChoices = Object.fromEntries(records.map(({revision,name,faces})=>[workFontId(revision),{name,faces}]));
      syncProperties();
    };
    void assetPanel.fontRecords(apply).then(apply).catch(()=>{});
  }
  function syncFontChoices() {
    const refs = draft.get('fontRefs');
    const options = {...fontChoices,...refs};
    const next = JSON.stringify(Object.entries(options).map(([id,{name}])=>[id,name,Object.hasOwn(fontChoices,id)]));
    if (next === fontChoiceKey) return;
    fontChoiceKey = next;
    for (const input of fontInputs) {
      const selected = input.value;
      input.querySelectorAll('[data-work-external-fonts]').forEach(option=>option.remove());
      for (const [id,{name}] of Object.entries(options)) {
        const option = document.createElement('option');
        option.value = id;option.textContent = name+(Object.hasOwn(fontChoices,id) ? '' : '（作品内）');
        option.dataset.workExternalFonts='';
        input.append(option);
      }
      input.value = selected;
      groupFontChoices(input);
    }
  }
  function syncFontFeedback() {
    fontFeedbackQueued = false;
    if (!mounted) return;
    for (const input of fontInputs) {
      const field = input.closest('label') ?? input.parentElement;
      let note = field.nextElementSibling;
      const state = isExternalFontId(input.value) ? paint.fontStatus(input.value) : 'idle';
      const message = state === 'loading' ? '外链字体加载中…' : state === 'error' ? '外链字体无法加载，沿用可用字体。' : '';
      if (!note?.hasAttribute('data-external-font-status')) {
        if (!message) continue;
        note = document.createElement('p');
        note.className = 'subtle';note.dataset.externalFontStatus = '';
        note.setAttribute('role','status');field.after(note);
      }
      note.hidden = !message;
      if (note.textContent !== message) note.textContent = message;
    }
  }
  const popupFitting=createPopupFitting(find('[data-operation-editor=commonPopup]'),slot);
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
  const paint = createTavernPaint(document,()=>{ if (mounted) syncProperties(); },inTavern);
  let statsRole = 'ai';
  const statsItem = ()=>selection === 'statsScope' ? 'scope' : objects[selection]?.stat;
  const selectedStatsRole = ()=>statRole(draft.get('nativeStats'),statsRole === 'user');
  const statsEditor = createNativeStatsEditor(shadow,{
    update(id,role,key,value) {
      if (!isEdit || busy || statsItem() !== id || selectedStatsRole() !== role) return '';
      try {
        const grid=editGridControl(draft.get('messageGrid'),id,role,key,value);
        if(grid)draft.commit('messageGrid',grid);
        else draft.commit('nativeStats',editNativeStats(draft.get('nativeStats'),role,id,key,value));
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
        const grid=editGridControl(draft.get('messageGrid'),id,role,key,value);
        if(grid){
          draft.commit('messageGrid',grid);
          renderWork();
          syncProperties();
          return '';
        }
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
        {directImage:true,externalImage:true,label:'编辑与更多 / '+MESSAGE_BUTTONS[id]});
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
  function positionLatestSwipe(id){
      // The latest bubble alone has paging controls. Wait for both the
      // narrow iframe and the phone sheet to finish laying out before scrolling.
      view.requestAnimationFrame(()=>view.requestAnimationFrame(()=>{
        if(!opened||!mounted||!isEdit||selection!==id)return;
        const chat=(mobilePreview?.document()??document).querySelector('#chat[data-hj-page="chat"]');
        if(!chat)return;
        chat.scrollTop=chat.scrollHeight;
        const name={swipeLeft:'.swipe_left',swipeRight:'.swipe_right',swipeCounter:'.swipes-counter',swipeGroup:'[data-huijing-v2-swipe-group]'};
        const control=chat.querySelector('.last_mes '+name[id]);
        if(control?.getClientRects().length){
          const bounds=chat.getBoundingClientRect(),box=control.getBoundingClientRect();
          if(box.top<bounds.top)chat.scrollTop+=(box.top-bounds.top-16)/(bounds.height/chat.offsetHeight||1);
        }
        syncProperties();
      }));
  }
  const swipeGroupEditor = createSwipeGroupEditor(shadow,(key,value)=>{
    if (!isEdit || busy || selection !== 'swipeGroup') return '';
    try {
      draft.commit('swipeGroup',editSwipeGroup(draft.get('swipeGroup'),key,value));
      renderWork();
      if(webSite?.sampleScene && (key==='region'||key==='arrangement'))positionLatestSwipe('swipeGroup');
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
          {directImage:true,externalImage:true,label:'回复翻页 / '+SWIPE_BUTTONS[side]});
      }
    },
    remove(side) {
      if (isEdit && !busy && objects[selection]?.swipeSide === side) {
        assetPanel.closeTarget(selection);
        commitSwipeButtons(replaceSwipeButton(draft.get('swipeButtons'),side,null));
      }
    },
  });
  let reasoningBackgroundPicked=false;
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
      assetPanel.open({section:selection,reasoningImage:true,practiceImage:tutorialReturn?.guide?.practiceImage},control,'images',{imagesOnly:true,directImage:true,externalImage:true,label:'思维链 / 标题背景'});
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
        {directImage:true,externalImage:true,label:'思维链 / '+REASONING_ACTIONS[id].name});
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
    commitAvatarDecor(normalizeAvatarDecor(reconcileAvatarLayerStack(previous,{...previous,attached}),scaled),false,included);
    renderWork();
    syncProperties();
  }
  floralFrameVisible.addEventListener('change',()=>{
    const frame = floralFrame();
    if (selection !== 'avatarAttached' || !isEdit || busy || !frame) return;
    saveFloralFrame(avatarDraftValue('avatarDecor'),{...frame,visible:floralFrameVisible.value === 'on'});
  });
  floralFrameChoose.addEventListener('click',()=>{
    if (selection !== 'avatarAttached' || !isEdit || busy || !floralFrame()) return;
    assetPanel.open({section:selection,floralFrame:true},floralFrameChoose,'images',
      {imagesOnly:true,directImage:true,externalImage:true,label:floralFrame() ? '更换相框图片' : '添加花窗相框'});
  });
  const attachmentControls = ['frame-upload','frame-library','attachment-add'].map(key=>find('[data-'+key+']'));
  for (const control of attachmentControls) control.onclick=()=>{
    if (selection !== 'avatarAttached' || !isEdit || busy) return;
    const other = control.hasAttribute('data-attachment-add');
    const target = {section:selection,layer:null,avatarFrame:!other};
    if (control.hasAttribute('data-frame-upload')) {
      assetPanel.openDirectUpload(target,control,'自定义头像框');
      return;
    }
    assetPanel.open(target,control,'images',{imagesOnly:true,allowShapes:other,directImage:true,
      externalImage:true,label:other?'跟随头像的其他装饰':'自定义头像框'});
  };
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
      if (!['avatarPhoto','avatarFraming','avatarAttached'].includes(selection) || !isEdit || busy) return;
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
      assetPanel.open(target,control,'images',{imagesOnly:true,directImage:true,externalImage:true,label:'头像 / 自定义遮罩'});
    },
    update: applyAvatarEdit,
    resetGroup(id,keys) {
      if (!avatarEditActive(id,keys) || !isEdit || busy) return '';
      const target = id === 'avatarFraming' ? 'avatarPhoto' : id;
      const settings = {mode:'common',...avatarDraftValue(target)};
      const role = settings.mode === 'separate' ? avatarRole : 'common';
      const photo = {...settings[role]};
      const values = id === 'avatarArea' ? settings : id === 'avatarFraming' ? {...photo.framing} : photo;
      if (keys.includes('mask')) assetPanel.closeTarget('avatarFraming');
      for (const key of keys) {
        if (key === 'mode') settings.mode = 'common';
        else delete values[key];
      }
      if (id === 'avatarFraming') photo.framing = values;
      if (id !== 'avatarArea') settings[role] = photo;
      return saveAvatarSettings(id,target,settings,draft.get('avatarScale'));
    },
  });
  function avatarEditActive(id,keys) {
    if (id === 'avatarFraming' && keys.every(key=>key === 'frame' || key === 'frameColor')) {
      return selection === 'avatarAttached';
    }
    return selection === id;
  }
  function applyAvatarEdit(id,key,value,tracking,attachment) {
      if (!avatarEditActive(id,[key]) || !isEdit || busy) return '';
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
      return saveAvatarSettings(id,target,settings,scale,tracking,attachment);
  }
  function saveAvatarSettings(id,target,settings,scale,tracking=false,attachment) {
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
        else if(draft.get('messageGrid'))draft.commitChanges({avatarArea:next,messageGrid:gridWithAvatar({messageGrid:draft.get('messageGrid'),avatarArea:next})});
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
    const patch={[section]:next,avatarMaskAssets:assets,avatarDecorAssets:decor};
    if(section==='avatarPhoto'&&draft.get('messageGrid'))patch.messageGrid=gridWithAvatar({messageGrid:draft.get('messageGrid'),avatarPhoto:next});
    draft.commitChanges(patch);
  }

  function retainedAvatarDecorAssets(decor,scale,included={}) {
    const images = {...draft.get('avatarDecorAssets')?.images,...included};
    const refs = avatarDecorReferences(decor,scale);
    for (const id of Object.keys(images)) if (!refs.has(id)) delete images[id];
    return refs.size ? normalizeAvatarDecorAssets({images},refs) : null;
  }
  function commitAvatarDecor(next,tracking,included,fontRefs) {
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
    draft.commitChanges({[section]:value,avatarDecorAssets:assets,...fontRefs&&{fontRefs}});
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
      if (selection !== 'metadataLayout' || !isEdit || busy || draft.get('messageGrid')) return '';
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
      const grid=draft.get('messageGrid');
      if(grid&&['x','y','region','size'].includes(field)){
        try {
          if(field==='size'&&(!Number.isFinite(value)||value<0||value>64))throw Error('字号须在 0 至 64 px 之间。');
          const changed=field==='size'?{...grid,[key+'FS']:value}:editGridControl(grid,key==='name'?'name':'timestamp',role,field,value);
          draft.commit('messageGrid',changed);
          renderWork();
          syncProperties();
        }catch(error){syncProperties();return error.message;}
        return '';
      }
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
  const petalStyle={flowerMode:find('[data-petal-mode]'),opacity:find('[data-petal-opacity]'),outline:find('[data-petal-outline]')};
  petalStyle.opacity.oninput=()=>{petalStyle.opacity.nextElementSibling.textContent=petalStyle.opacity.value+'%';};
  for(const [key,input] of Object.entries(petalStyle))input.onchange=()=>{
    const current=draft.get('chatWallpaper')?.weather;
    if(current?.kind==='petals')commitWallpaperWeather({...current,[key]:key==='opacity'?Number(input.value):key==='outline'?input.value==='on':input.value});
  };
  const petalColors=[0,1].map(i=>find('[data-wallpaper-petal=\"'+i+'\"]'));
  weatherKind.addEventListener('change',()=>commitWallpaperWeather({kind:weatherKind.value}));
  for(const [i,input] of petalColors.entries())input.addEventListener('change',()=>{
    const current=draft.get('chatWallpaper')?.weather;
    if(current?.kind!=='petals')return;
    const colors=[...(current.colors??DEFAULT_PETAL_COLORS)];colors[i]=input.value;
    commitWallpaperWeather({...current,colors});
  });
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
    assetPanel.open({section:selection,wallpaper:true},wallpaperChoose,'images',{imagesOnly:true,directImage:true,externalImage:true,label:'聊天背景 / 方案壁纸'});
  });
  let pendingMusicPlace;
  function previewMusicPlace(place='home'){
    if(!webSite||tutorialReturn)return;
    const page=place.startsWith('head:')&&place.slice(5);
    const scene=place==='input'?'chat':'home';
    if(mobile.active)phoneView.scene(scene);
    if(page&&page!=='home'){
      void preview.openPage(page);
      mobilePreview?.openPage(page);
    }else find('[data-demo-page="'+scene+'"]')?.click();
  }
  const presentMusic=createMusicEditor(shadow,value=>{
    if(!isEdit||busy||selection!=='music'||workLibrary.preview)return;
    const moved=value?.place!==draft.current('music')?.place;
    pendingMusicPlace=undefined;
    draft.commit('music',value);
    renderWork();presentEditor();
    if(moved&&value)previewMusicPlace(value.place);
  },place=>{
    // Choosing a location in an empty work must not create an undo entry.
    pendingMusicPlace=place;
    syncProperties();
  });
  const homeNativeEditor = createHomeNativeEditor(shadow,{
    readColor(id,key) {
      const selector = HOME_OBJECTS[id].selector;
      const node = document.querySelector(id === 'homeVersion' || id === 'homeRecentTitle' ? selector : selector+' > i');
      const color = node && plainHex(view.getComputedStyle(node,key === 'initialColor' ? '::first-letter' : null).color);
      return color || undefined;
    },
    update(id,key,value,tracking,grouped) {
      if (!isEdit || busy || selection !== id || !objects[id]?.homeNative) return '';
      const settings = {...draft.get('homeNative')};
      const entry = {...settings[id]};
      if (value === undefined) delete entry[key];
      else entry[key] = value;
      settings[id] = entry;
      try {
        const parsed = grouped ? moveHomeButtons(draft.get('homeNative'),id,key,value) : normalizeHomeNative(settings);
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
    cancel(key){
      draft.cancelPreview(key);
      renderWork();
      syncProperties();
    },
    current:key=>draft.get(key),
    update(key,value,tracking) {
      if (tracking) draft.preview(key,value);
      else if(key==='sharedGlass')draft.commitChanges(sharedMaterialChange(k=>draft.get(k),value));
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
  let sharedReturnTarget;
  let tutorialReturn;
  let avatarMoveGroup, layerSelection;
  let editingBaseline = null, baselineSaved = false, dirtyCache;
  let recoveryTimer, recoveryWrite = Promise.resolve(), recoveredDraft, pendingRecovery;
  let inputSelection = 'input';
  let pendingIcon = '', pendingColor = '';
  const selectedArtwork = Object.fromEntries(artSections.map(section=>[section,'']));
  let clippedSharedAvatar='';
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
    function commitText(next,id,tracking=false,fontRefs) {
      const previous = selectedText[section];
      if (avatar) commitAvatarDecor(updateAvatarDecor(avatarDraftValue('avatarDecor'),'text',next,!!draft.get('avatarScale')),tracking,undefined,fontRefs);
      else {
        const parsed = normalizeFooterText(next);
        const value = parsed.length ? parsed : null;
        if (tracking) draft.preview(section,value);
        else if(fontRefs) draft.commitChanges({[section]:value,fontRefs});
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
    const controls = {
    select(id) {
      if(captions.paint(section,id))return;
      if (selectedText[section] !== id) editor.reset();
      selectedText[section] = id;
      presentEditor();
    },
    add() {
      action(()=>{
        const item = createFooterText();
        if(webSite&&avatar&&!tutorialReturn){
          const scene=(mobilePreview?.active()?mobilePreview.document():null)??document;
          const origin=sharedAvatarTextStart(scene,AVATAR_DECOR_CARDS,avatarRegion,[{content:'文字示例',style:{}}],draft.get('avatarScale')?.width);
          item.x=origin.x;item.y=origin.y;
        }
        if(avatar&&!items().length&&tutorialReturn?.guide?.practiceText){
          Object.assign(item,tutorialReturn.guide.practiceText,{id:item.id});
        }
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
        showNotice('已复制并选中文案。',true);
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
    };
    const editor = createFooterTextEditor(document,shadow,controls,{avatar});
    editor.style=(patch,id,source)=>action(()=>{
      const target=id??selectedText[section];
      if(!items().some(item=>item.id===target))return;
      commitText(items().map(item=>item.id!==target?item:source?textStyle(item,source):{...item,...patch}),target);
    });
    editor.layerAction=(id,action)=>controls[action==='delete'?'remove':action]?.(id);
    if(webSite){
      const panel=shadow.querySelector(avatar?'[data-avatar-text-fields]':'[data-footer-text-fields]');
      const original=panel.querySelector('[data-footer-text-add]');
      const choose=document.createElement('button');choose.type='button';choose.textContent='从素材库添加';choose.dataset.sharedTextPick='';
      original.after(choose);
      addTextStudio(choose,()=>items().find(t=>t.id===selectedText[section]),()=>draft.get('fontRefs'),captureTextTarget);
      choose.onclick=()=>{const active=captureTextTarget();return pickSharedText(document,choose,asset=>{
        if(!active())return '原编辑位置已变更，请重新选择。';
        if(!isEdit||busy||selection!==section)return '请回到正在编辑的装饰文字。';
        const parts=sharedTextParts(asset);let shift=0;
        if(!parts.length)return '这件素材还没有显示文字。请回文字工作台填写并保存。';
        const offset=avatar?sharedAvatarTextStart((mobilePreview?.active()?mobilePreview.document():null)??document,AVATAR_DECOR_CARDS,avatarRegion,parts,draft.get('avatarScale')?.width):null;
        const bundle=parts.length>1?{id:uniqueId(),name:asset.name}:null;
        const imported=parts.map(({content,style,gapBefore=0})=>{
          shift+=gapBefore;
          const item={...createFooterText(),...style,content,...(bundle?{bundle}:{})};
          if(!avatar&&gapBefore)item.gapBefore=gapBefore;
          if(offset){item.x=offset.x;item.y=offset.y+shift;if(offset.width){item.widthMode='custom';item.width=offset.width;}}
          shift+=Math.round(sharedTextHeight(content,style));
          return item;
        });
        if(!imported.some(item=>item.content.trim()))return '这件素材还没有显示文字。请回文字工作台填写并保存。';
        if(offset)clippedSharedAvatar='';
        commitText([...items(),...imported],imported[0].id,false,captionFontRefs(asset,draft.get('fontRefs'),message=>document.defaultView.confirm(message)));
        if(offset){
          syncSharedAvatarPlacementNotice();
          const anchor=imported[0].id;
          requestAnimationFrame(()=>requestAnimationFrame(()=>{
            if(selection!=='avatarText'||selectedText.avatarText!==anchor)return;
            const scene=(mobilePreview?.active()?mobilePreview.document():null)??document;
            const activeIds=new Set(imported.map(x=>x.id));
            const nodes=[...scene.querySelectorAll('[data-huijing-v2-avatar-text-id]')].filter(node=>activeIds.has(node.dataset.huijingV2AvatarTextId));
            let measured=false,truncated=false;
            for(const node of nodes){
              const t=node.getBoundingClientRect(),root=node.parentElement,a=root.getBoundingClientRect(),zoom=root.currentCSSZoom||1;
              if(!a.width||!t.width)continue;
              measured=true;
              const right=root.dataset.avatarNotchX===undefined?a.right:a.left+Number(root.dataset.avatarNotchX)*zoom;
              const bottom=root.dataset.avatarNotchY===undefined?a.bottom:a.top+Number(root.dataset.avatarNotchY)*zoom;
              if(t.top<a.top-1||t.left<a.left-1||t.right>a.right+1||t.bottom>a.bottom+1||(t.right>right+1&&t.bottom>bottom+1)){
                truncated=true;break;
              }
            }
            if(measured)clippedSharedAvatar=truncated?anchor:'';
            syncSharedAvatarPlacementNotice();
          }));
        }


        return '';
      },draft.get('fontRefs'));};
    }
    return editor;
  }
  const pcPanelLayout = find('[data-pc-panel-layout]');
  pcPanelLayout.addEventListener('change',()=>{
    if (!isEdit || busy || workLibrary.preview || selection !== 'chatWidth') return;
    draft.commit('pcPanelLayout',pcPanelLayout.value === PC_PANEL_SIDES ? null : 'overlay');
    renderWork();presentEditor();
  });
  // A grid owns its own inter-message spacing. Keep the ordinary card value
  // intact for the author to return to when leaving the grid.
  function layoutSection(key){
    if(key==='gap'&&draft.get('messageGrid'))return 'messageGrid';
    return key.startsWith('chat')?'chatWidth':'cardLayout';
  }
  function updateChatLayout(key,value,tracking){
      const id = layoutSection(key);
      if(id==='messageGrid'){
        const grid=draft.get(id);
        if(value===undefined)draft.cancelPreview(id);
        else if(tracking)draft.preview(id,{...grid,space:value});
        else draft.commit(id,{...grid,space:value});
        renderWork();
        syncProperties();
        return '';
      }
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
  }
  const chatLayoutEditor = createChatLayoutEditor(shadow,{
    update:updateChatLayout,
    cancel(key) {
      draft.cancelPreview(layoutSection(key));
      renderWork();
      syncProperties();
    },
  });
  workbench.addEventListener('huijing-fill-cancel',()=>{
    if(!mounted||!draft)return;
    draft.discardPreview();
    renderWork();
    syncProperties();
  });
  const cardAppearanceEditor = createCardAppearanceEditor(shadow,{
    update(key,value,tracking,opacity) {
      const settings = {...draft.get('cardAppearance')};
      const section = key.startsWith('base') ? 'base' : key.startsWith('border') ? 'border' : '';
      const fields = section ? {...settings[section]} : settings;
      const field = section ? key[section.length].toLowerCase()+key.slice(section.length+1) : key;
      if (value === undefined) delete fields[field];
      else fields[field] = value;
      if(key==='baseColor'&&opacity!==undefined){
        if(opacity===null)delete fields.opacity;else fields.opacity=opacity;
      }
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
  // The paper and the background controls edit a single visible fill.
  const bodyFillId=()=>draft.get('bodyPanel')?.enabled?'bodyPanel':'messageGrid';
  function cancelBodyFill(){
    draft.cancelPreview(bodyFillId());
    renderWork();
    syncProperties();
  }
  const bodyTextEditor = createBodyTextEditor(shadow,{
    cancelBodyFill,
    updateBodyFill(color,opacity,tracking) {
      const id=bodyFillId(), previous=draft.get(id);
      if(!previous)return '';
      const panel=id==='bodyPanel', current={...previous};
      if(color!==undefined)current[panel?'color':'bodyColor']=color;
      if(opacity!==undefined)current[panel?'opacity':'ba']=opacity;
      try {
        const next=panel?normalizeBodyPanel(current):normalizeGrid(current);
        if(tracking)draft.preview(id,next);
        else draft.commit(id,next);
        renderWork();
        syncProperties();
      }catch(error){cancelBodyFill();return error.message;}
      return '';
    },
    readDialogueColor() {
      const body = preview.targetFor('body') ?? document.querySelector(BODY);
      const quote = body?.querySelector('q');
      const color = quote && plainHex(view.getComputedStyle(quote).color);
      return color || plainHex(view.getComputedStyle(document.body).getPropertyValue('--SmartThemeQuoteColor').trim()) || undefined;
    },
    pickPanelArt(slot,control) {
      if (isEdit && !busy && selection === 'body' && draft.get('bodyPanel')?.enabled)
        assetPanel.open({section:selection,bodyArtSlot:slot,practiceImage:slot==="corner"?tutorialReturn?.guide?.practiceImage:undefined},control,'images',{imagesOnly:true,directImage:true,externalImage:true,label:'正文图案装饰 / '+BODY_ART_SLOTS[slot]});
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
    updatePaper(key,value,tracking) {
      const id=draft.get('messageGrid')?'messageGrid':'bodyPanel';
      try{
        const previous=draft.get(id);
        const next=key==='original'?{...previous}:editBodyPaper(previous,key,value);
        let panelPatch;
        if(key==='kind'||key==='original'){
          const panel=draft.get('bodyPanel');
          const usePanel=id==='bodyPanel'||panel?.enabled;
          const tint=bodyPaperTint(previous?.bodyPaper?.kind,next.bodyPaper?.kind,
            usePanel?panel?.color:previous.bodyColor,usePanel?undefined:previous.ba,
            usePanel?BODY_PANEL_DEFAULTS.color:'#e8effb',key==='original');
          if(tint.color){
            if(id==='bodyPanel')next.color=tint.color;
            else if(usePanel)panelPatch=normalizeBodyPanel({...panel,color:tint.color});
            else next.bodyColor=tint.color;
          }
          if(tint.opacity!==undefined)next.ba=tint.opacity;
        }
        const normalized=id==='bodyPanel'?normalizeBodyPanel(next):next;
        if(tracking)draft.preview(id,normalized);
        else if(panelPatch)draft.commitChanges({[id]:normalized,bodyPanel:panelPatch});
        else draft.commit(id,normalized);
        renderWork();
        syncProperties();
      }catch(error){draft.cancelPreview(id);renderWork();syncProperties();return error.message;}
    },
    cancelPaper(){
      draft.cancelPreview(draft.get('messageGrid')?'messageGrid':'bodyPanel');
      renderWork();
      syncProperties();
    },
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
    const bodySideEditor = createBodySideEditor(shadow,{
    pick:(slot,trigger)=>assetPanel.open({section:'bodySideOrnament',sidePicker:slot},trigger,'images',{imagesOnly:true,directImage:true,externalImage:true,label:'正文侧边装饰'}),
    current:()=>draft.get('bodySideOrnament'),
    activeKey:()=>draft,
    enabled:()=>selection==='bodySideOrnament'&&isEdit&&!busy&&!workLibrary.preview,
    commit(next){validateImageBudget('bodySideOrnament',next);draft.commit('bodySideOrnament',next);renderWork();syncProperties();},
  });
const avatarBackdropEditor = createAvatarBackdropEditor(shadow,{
    pick:trigger=>assetPanel.open({section:'avatarBackdrop',backdropPicker:true},trigger,'images',{imagesOnly:true,directImage:true,externalImage:true,label:'头像区背景'}),
    current:()=>draft.get('avatarBackdrop'),
    activeKey:()=>draft,
    enabled:()=>selection==='avatarBackdrop'&&isEdit&&!busy&&!workLibrary.preview,
    commit(next){validateImageBudget('avatarBackdrop',next);draft.commit('avatarBackdrop',next);renderWork();syncProperties();},
  });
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
  let avatarPhoneTarget;
  const artGeometry = section=>{
    if (section === 'sendArt') return paint.art.geometry();
    const layer = artValue(section)?.layers.find(item=>item.id === selectedArtwork[section]);
    if (section === 'avatarArt' && mobilePreview?.active())
      return mobilePreview.avatarGeometry(layer,avatarPhoneTarget);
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
    return (key,value,tracking,alpha)=>{
      const next = {...draft.get(section)};
      if (value === undefined) delete next[key];
      else next[key] = value;
      applyFillOpacity(next,alpha);
      if (section==='sharedPanel') resolvePanelTint(next,key,value,document,draft.current('baseTone'));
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
  const showIconAppearance=createIconAppearance(shadow,(key,value,tracking)=>{
    if(!isIconObject(selection)||!isEdit||busy||workLibrary.preview)return '';
    const next={...draft.get('iconAppearance')?.[selection]};
    if(value===undefined)delete next[key];else next[key]=value;

    return editSharedAppearance('iconAppearance',normalizeIconAppearance)(selection,next,tracking);
  },()=>{
    if(!objects[selection]?.topIconPage||!isEdit||busy||workLibrary.preview)return;
    editSharedAppearance('iconAppearance',normalizeIconAppearance)(selection,undefined,false);
  });
  const recentStyleEditor=createRecentStyleEditor(shadow,editSharedAppearance('homeRecentStyle',normalizeRecentStyle),()=>{
    if(!isEdit||busy||workLibrary.preview)return;
    draft.commit('homeRecentStyle',null);
    renderWork();syncProperties();
  });
  const sharedPanelEditor = createSharedPanelEditor(shadow,editSharedAppearance('sharedPanel',normalizeSharedPanel));
  const sharedTitlesEditor = createSharedTitlesEditor(shadow,editSharedAppearance('sharedTitles',normalizeSharedTitles));
  const sharedFieldsEditor = createSharedFieldsEditor(shadow,editSharedAppearance('sharedFields',normalizeSharedFields));
  const commonTools = installCommonTools(shadow,{
    get:key=>draft.current(key),
    write(key,next,tracking=false){
      const owner=objects[selection]?.controlKind?'commonControls':selection;
      if(!isEdit||busy||(owner!==key&&!(owner==='operationIcons'&&key==='sharedButtons')))return;
      if(key==='operationIcons')validateImageBudget(key,next);
      if(tracking)draft.preview(key,next);else draft.commit(key,next);
      renderWork();syncProperties();
    },
    choose(id,button,label){assetPanel.open({section:'operationIcons',operation:id},button,'icons',{directImage:true,externalImage:true,label:'操作图标 / '+label});}
  });
  const sharedButtonsEditor = createSharedButtonsEditor(shadow,editSharedAppearance('sharedButtons',value=>normalizeSharedButtons(value,true)));
  const sharedDeleteRoot = find('[data-shared-delete-buttons]');
  const sharedDeleteEditor = createSharedButtonsEditor(shadow,editSharedAppearance('sharedDeleteButtons',normalizeSharedButtons),sharedDeleteRoot);
  sharedDeleteRoot.querySelector('[data-shared-buttons-fields]').hidden = false;
  function cancelPageAppearance() {
    draft.cancelPreview('pageAppearance');
    renderWork();
    syncProperties();
  }
  // The panel and its material share one source and one undo step.
  function independentMaterial(material,shared) {
    if (material?.source==='custom' && material.mode!=='native') return material;
    const next={...material,mode:'regular',source:'custom'};
    if (material?.mode==='regular') return next;
    if (shared?.type==='paper') return {...next,mode:'paper',paper:next.paper??{...shared}};
    if (['liquid','frosted'].includes(shared?.type)) return {...next,mode:'glass',custom:next.custom??{...shared}};
    return next;
  }
  function setPageSource(page,source,appearance,existing) {
    const surfaces=draft.get('pageSurfaces');
    const old=surfaces?.pages[page]?.material;
    const shared=draft.get('sharedGlass');
    const material=source==='custom' && old?.source==='custom' && old.mode!=='native' ? old
      :source==='native' ? {...old,mode:'native',source:'custom'}
      :{...old,mode:shared?.type==='paper'?'paper':'glass',source:'shared'};
    const panel={values:existing?.values??{}};
    if(source==='custom')Object.assign(panel,{mode:'custom',inherit:true});
    const next=normalizePageAppearance({...appearance,[page]:{...appearance[page],panel}});
    draft.commitChanges({pageAppearance:Object.keys(next).length?next:null,
      pageSurfaces:editPageSurface(surfaces,page,'material',material)});
    renderWork();
    syncProperties();
  }
  const pageAppearanceEditor = createPageAppearanceEditor(shadow,{
    readArrows:page=>draft.current('pageAppearance')?.[page]?.foldArrows,
    applyArrows(pages){
      const item=pageObjects[selection], appearance=draft.get('pageAppearance');
      const current=appearance?.[item?.page]?.foldArrows;
      if(busy || !isEdit || item?.group!=='foldArrows' || current?.mode!=='custom')return false;
      const next={...appearance};
      for(const page of pages){
        const previous=appearance[page]?.foldArrows;
        const values={...current.values};
        delete values.shadow;
        if(previous?.mode==='custom' && previous.values.shadow)values.shadow=previous.values.shadow;
        next[page]={...appearance[page],foldArrows:{mode:'custom',...(current.inherit?{inherit:true}:{}),values}};
      }
      draft.commit('pageAppearance',normalizePageAppearance(next));
      renderWork();
      syncProperties();
      return true;
    },
    updateFieldShadow(shadow) {
      const item = pageObjects[selection];
      if (item?.page !== 'settings' || item.group !== 'fields' || !isEdit || busy) return;
      const appearance = draft.get('pageAppearance') ?? {};
      const next = normalizePageAppearance({...appearance,settings:{...appearance.settings,fieldShadow:{values:{shadow}}}});
      draft.commit('pageAppearance',Object.keys(next).length ? next : null);
      renderWork();
      syncProperties();
    },
    update(key,value,tracking,alpha) {
      const item = pageObjects[selection];
      if (!item || !isEdit || busy) return '';
      const {page,group} = item;
      const appearance = draft.get('pageAppearance') ?? {};
      const existing = appearance[page]?.[group];
      if(group==='panel' && key==='mode'){
        setPageSource(page,value,appearance,existing);
        return '';
      }
      const inherit = group==='panel' && key!=='mode' && existing?.mode!=='custom';
      if (!inherit && key !== 'mode' && existing?.mode !== 'custom') return '';
      const follows=canInherit(group)&&(existing?.inherit||existing?.mode!=='custom');
      const values = {...existing?.values};
      if (key !== 'mode') {
        if (value === undefined) delete values[key];
        else values[key] = value;
      }
      applyFillOpacity(values,alpha);
      if (group==='panel' && !follows)
        resolvePanelTint(values,key,value,document,draft.current('baseTone'));
      try {
        const next = normalizePageAppearance({...appearance,[page]:{...appearance[page],[group]:{
          mode:key === 'mode' ? value : 'custom',values,
          ...(follows||canInherit(group)&&!Object.keys(values).length?{inherit:true}:{}),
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
    currentMaterial:()=>independentMaterial(draft.get('pageSurfaces')?.pages[pageObjects[selection]?.page]?.material,draft.get('sharedGlass')),
    cancel() {
      draft.cancelPreview('pageSurfaces');
      renderWork();
      syncProperties();
    },
    glassChange(value,tracking) {
      const item = pageObjects[selection];
      if (item?.group !== 'panel' || !isEdit || busy) return;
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
      assetPanel.open({section:selection,page:item.page},control,'images',{imagesOnly:true,directImage:true,externalImage:true,label:item.section+' / 页面背景'});
    },
  });
  const settingsPanelsEditor = createSettingsPanelsEditor(shadow,{
    update(group,key,value,tracking,alpha) {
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
        applyFillOpacity(section.values,alpha);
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
      assetPanel.open({section:selection,page:'settings',settingsPanel:true},control,'images',{imagesOnly:true,directImage:true,externalImage:true,label:'设置面板背景图'});
    },
  });
  const worldEntriesEditor = createWorldEntriesEditor(shadow,{
    update(group,nested,key,value,tracking,alpha) {
      const item = pageObjects[selection];
      if (!item?.worldEntry || !isEdit || busy || (group === 'card') !== (item.group === 'worldEntry')) return '';
      const current = draft.get('worldEntries');
      const next = {...current?.[group]};
      const target = nested ? (next[nested] = {...next[nested]}) : next;
      if (value === undefined) delete target[key];
      else target[key] = value;
      try {
        applyFillOpacity(target,alpha);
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
      assetPanel.open({section:selection,worldEntry:true},control,'images',{imagesOnly:true,directImage:true,externalImage:true,label:'世界书条目卡片背景图'});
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
  find('[data-layout-launch]').addEventListener('click',()=>closePcFileMenu(true));
  function pickLayoutImage(trigger,accept,{label='页面顶部 / 主图',externalImage=true}={}) {
    if (!opened || !mounted || busy || !isEdit || workLibrary.preview) return;
    const current=draft;
    assetPanel.open({layoutImage:(asset)=>draft===current&&accept(asset)},trigger,'images',
      {imagesOnly:true,fullscreen:true,directImage:true,externalImage,label});
  }
  installLayoutPicker(workbench,{
    quickZoom(step){
      mobileZoom=step?Math.max(.25,Math.min(3,Math.round(mobileZoom*10+step)/10)):1;
      if(!step)pan.reset();
      updateLayout();return mobileZoom;
    },
    pickImage:pickLayoutImage,
    readHead:()=>draft.get('pageHeadContent'),
    currentPage:()=>pageObjects[selection]?.page,
    read:()=>draft.get('presetContent'),
    readExtra:page=>page==='settings'?(draft.get('pageHeaderAppearance')?.settings?.modifyLayout?'compact':''):draft.get('pageToolbars')?.[page]??'',
    readTypography:()=>draft.get('sharedText'),
    readWork:()=>draft.snapshot({includePreview:false}),
    applyChat(kind,plan){
      if(!isEdit||busy||workLibrary.preview||tutorialReturn)return;
      const section=chatPlans[kind];
      const patch=section.changes(name=>draft.get(name),plan);
      const overrides={...draft.snapshot({includePreview:false}),...patch};
      for(const key of Object.keys(patch))if(patch[key]===null)delete overrides[key];
      normalizeWork({name:DEFAULT_WORK_NAME,overrides});
      draft.commitChanges(patch);
      if(kind!=='bar')find('[data-demo-page="chat"][aria-pressed="false"]')?.click();
      renderWork();
      openDirectorySetting(section.target);
      syncProperties();
    },
    applyTypography(plan){
      if(!isEdit||busy||workLibrary.preview||tutorialReturn)return;
      draft.commitChanges(typographyChanges(name=>draft.get(name),plan));
      renderWork();
      openDirectorySetting('sharedText');
      syncProperties();
    },
    readText:page=>pageAppearanceValue({sharedText:draft.get('sharedText'),pageAppearance:draft.get('pageAppearance')},page,'text')??{},
    apply(page,head,preset,key,extra){
      if(!isEdit||busy||workLibrary.preview||tutorialReturn)return;
      const changes={};
      if(head){
        validateImageBudget('pageHeadContent',head.value);
        changes.pageHeadContent=head.value;
      }
      if(extra!==undefined&&page!=='settings'){
        const modes={...draft.get('pageToolbars')};
        if(extra)modes[page]=extra;else delete modes[page];
        changes.pageToolbars=Object.keys(modes).length?normalizePageToolbars(modes):null;
      }
      if(page==='settings'&&extra!==undefined){
        const current=draft.get('pageHeaderAppearance');
        const modifyLayout=!!extra;
        const headers=normalizePageHeaderAppearance({...current,[page]:{...current?.[page],modifyLayout}});
        changes.pageHeaderAppearance=Object.keys(headers).length?headers:null;
      }
      if(key){
        const next={...preset};
        changes.presetContent=Object.keys(next).length?next:null;
      }
      draft.commitChanges(changes);
      renderWork();
      const group=key?(key==='entry'?'presetEntry':key):head?.group??(extra===undefined?'text':page==='settings'?'titleLayout':'toolbar');
      openDirectorySetting(pageObjectId(page,group));
      const example=find('[data-bai-example-toggle]');
      if(key==='baiGroup' && example && !document.querySelector('[data-bai-example=group]'))example.click();
      syncProperties();
    }
  });
  webSite?.installBaiExample?.(find('[data-bai-preview]'),responsive,mobilePreview);
  const presetContentEditor = createPresetContentEditor(shadow,{
    choosePin(control,state) {
      if(pageObjects[selection]?.group !== 'presetPin' || !isEdit || busy || !Object.hasOwn(presetPinLabels,state))return;
      assetPanel.open({section:selection,presetPin:state},control,'icons',{directImage:true,externalImage:true,label:presetPinLabels[state]});
    },
    update(group,key,value,tracking,alpha) {
      const item = pageObjects[selection];
      if (item?.group !== ({entry:'presetEntry',slider:'presetSlider',images:'presetPin',switchStyle:'presetSwitch'}[group]??group) || !isEdit || busy) return '';
      const next = {...draft.get('presetContent')};
      if (group === 'slider') next.slider = value;
      else if(group==='baiGroup'&&key==='template')next.baiGroup=value;
      else if(group==='switchStyle' && key==='shape' && !value)delete next.switchStyle;
      else if(['range','check','baiGroup','baiLibrary','switchStyle','images'].includes(group)){
        if((group==='range'||group==='check')&&!next[group]&&value!==undefined)
          next.inheritControls=[...new Set([...(next.inheritControls??[]),group])];
        const style={...next[group]};
        if(value===undefined)delete style[key];else style[key]=value;
        if(key==='reset')delete next[group];else next[group]=style;
      }
      else if(key==='source'&&!value)delete next.entry;
      else {
        const entry = {...next.entry};
        if (key === 'source') entry.source = value;
        else {
          entry.values = {...entry.values};
          if (value === undefined) delete entry.values[key];
          else entry.values[key] = value;
        }
        applyFillOpacity(entry.values,alpha);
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
      openDirectorySetting(id);
      directoryIndex.target(choice).focus({preventScroll:true});
    },
  });
  const toolbarMode = find('[data-page-toolbar-mode]');
  function showCharacterExample(group){
    if(!webSite)return;
    document.dispatchEvent(new view.CustomEvent('huijing-characters-example',{detail:group}));
    mobilePreview?.openPage('characters',group);
  }
  for(const button of workbench.querySelectorAll('[data-character-view]'))
    button.onclick=()=>showCharacterExample(button.dataset.characterView);
  for(const field of [toolbarMode,...workbench.querySelectorAll('[data-character-mode]')])field.onchange=()=>{
    const item=pageObjects[selection];
    if(!item?.toolbar||!isEdit||busy||workLibrary.preview)return;
    const key=field.dataset.characterMode??item.page;
    const next={...draft.get('pageToolbars')};
    if(field.value)next[key]=field.value;else delete next[key];
    draft.commit('pageToolbars',Object.keys(next).length?normalizePageToolbars(next):null);
    if(item.page==='characters')showCharacterExample(key==='characterDetail'?'multiline':'toolbar');
    renderWork();
    syncProperties();
  };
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
  function updateHeadContent(item,group,key,value,tracking){
      const section = {homePlacement:'placement',newTitle:'title',mainImage:'image',headHeight:'geometry',headSpacing:'geometry'}[item?.group];
      if (!item?.headContent || !isEdit || busy || group !== section && !(section==='title' && group==='titleDisplay')) return '';
      const before = draft.get('pageHeadContent');
      try {
        if (group==='titleDisplay') {
          if (!['native','both','new','image'].includes(value)) return '';
          const content=editPageHeadContent(before,item.page,group,value);
          commitHeadContent(content);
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
  }
  const headContentEditor = createPageHeadContentEditor(shadow,{
    update:(...args)=>updateHeadContent(pageObjects[selection],...args),
    choose(control) {
      const item = pageObjects[selection];
      if (item?.group !== 'mainImage' || !isEdit || busy) return;
      assetPanel.open({section:selection,head:item.page},control,'images',{imagesOnly:true,directImage:true,externalImage:true,label:item.section+' / 顶部主图'});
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
    if(captions.paint(selection,id))return;
    headSelections.set(selection,id);
    syncProperties();
  }
  function cancelHeadPreview() {
    draft.cancelPreview('pageHeadContent');
    renderWork();
    syncProperties();
  }
  function changeHeadLayers(transform,tracking=false,fontRefs) {
    const item = pageObjects[selection];
    if (!isHeadLayerGroup(item?.group) || !isEdit || busy) return '';
    const content = headContent();
    try {
      const next = transform(headLayers(content,item.page));
      if (next) commitHeadContent(editPageHeadContent(content,item.page,'layers',next),tracking,fontRefs);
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
    const duplicate = isHeadWord(source)?{...source,id:uniqueId()}:copyArtwork(source,headLayers(headContent(),item.page),uniqueId(),false);
    const result=addHeadLayer(duplicate,focus);
    if(!result)showNotice('已复制并选中'+(duplicate.name?'「'+duplicate.name+'」':'文案')+'。',true);
    return result;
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
  if(webSite){
    const existing=shadow.querySelector('[data-head-word-add]');
    const choose=document.createElement('button');choose.type='button';choose.textContent='从素材库添加';choose.dataset.sharedTextPick='';
    existing.after(choose);
    addTextStudio(choose,()=>headLayers(headContent(),pageObjects[selection]?.page).find(t=>t.id===headSelections.get(selection)),()=>draft.get('fontRefs'),captureTextTarget);
    choose.onclick=()=>{const active=captureTextTarget();return pickSharedText(document,choose,asset=>{
        if(!active())return '原编辑位置已变更，请重新选择。';
      if(!isEdit||busy||pageObjects[selection]?.group!=='headWords')return '请回到正在编辑的页头文字。';
      let shift=0;
      const parts=sharedTextParts(asset),bundle=parts.length>1?{id:uniqueId(),name:asset.name}:null;
      const imported=parts.map(({content,style:{slant,...style},gapBefore=0})=>{
        shift+=gapBefore;
        const layer={...createPageHeadWord(),...style,...(slant?{slant}:{}),text:content,y:shift,...(bundle?{bundle}:{})};
        shift+=Math.round(sharedTextHeight(content,style));
        return layer;
      });
      if(!imported.some(item=>item.text.trim()))return '这件素材还没有显示文字。请回文字工作台填写并保存。';
      const refs=captionFontRefs(asset,draft.get('fontRefs'),message=>document.defaultView.confirm(message));
      const message=changeHeadLayers(layers=>[...layers,...imported],false,refs);
      if(message)return message;
      selectHeadLayer(imported[0].id);

      return '';
    },draft.get('fontRefs'));};
  }
  function addArtworkShape(shape,defaults={}) {
    if (pageObjects[selection]?.group === 'headArt') {
      const layer = {...createShapeLayer(shape),...defaults,side:'left',vertical:'top',x:0,y:0};
      headArtwork.notify(addHeadLayer(layer,headArtwork.focusLayer));
      return;
    }
    if (!isArt(selection)) return;
    artAction(()=>{
      const layer = {...createShapeLayer(shape),...defaults};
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
  async function artImageRatio(asset) {
    if (validImageUrl(asset.image) && Number.isFinite(asset.ratio) && asset.ratio > 0) return asset.ratio;
    const {width,height} = await inspectImageBlob(dataUrlToBlob(asset.image));
    return width/height;
  }
  async function openArtCrop(asset,active,saved) {
    if(saved)return artCrop.open(saved.source,saved);
    if (!validImageUrl(asset.image)) return artCrop.open(asset.image);
    let source;
    try {
      const file=await readImagePixels(asset.image,view,active);
      if (!file || !active()) return null;
      source=await blobToDataUrl(file);
    } catch {throw Error('无法从图床读取可裁剪的像素，可直接上传同一张图。');}
    return active() ? artCrop.open(source) : null;
  }
  const headArtwork = createSendArtEditor(document,shadow,{
    select:selectHeadLayer,
    addShape:addArtworkShape,
    chooseImage(id,control) {
      const item = pageObjects[selection];
      if (item?.group !== 'headArt' || !isEdit || busy) return;
      assetPanel.open({section:selection,headArt:item.page,layer:id},control,'images',
        {imagesOnly:true,allowShapes:!id,directImage:true,externalImage:true,label:id ? '更换页头装饰图片' : '添加页头装饰'});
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
        const result = await openArtCrop(asset,active,layer.crop);
        if (!result || !active() || headContent() !== before) return;
        const {content} = putPageHeadArtImage(before,page,{name:asset.name,image:result.image,crop:result.crop},result.ratio,id);
        commitHeadContent(content);
      } catch(error) {
        if (active()) headArtwork.notify(error.message);
      } finally {
        if (active() && control.getClientRects().length) control.focus({preventScroll:true});
      }
    },
  },{head:true});
  const brushButton=document.createElement('button');
  brushButton.type='button';brushButton.dataset.imageBrush='';
  let quickDocks;
  const artDock=createArtDock(previewStage,brushButton,()=>quickDocks?.collapse('art'));
  const brushHint=document.createElement('small');
  brushHint.dataset.brushHint='';
  find('[data-send-art-fields] [data-art-replace]').after(brushButton,brushHint);
  function brushSource(){
    if(!isEdit||busy||tutorialReturn||mixPreview||!opened||workLibrary.preview||!isArt(selection)||layerSelection?.keys.length>1)return;
    return readBrushLayer(selection,selectedArtwork[selection]);
  }
  function readBrushLayer(section,id){
    if(!isArt(section)||!id)return;
    const layer=artValue(section)?.layers.find(item=>item.id===id);
    if(!brushable(layer))return;
    const attached=section==='avatarAttached'?avatarDraftValue('avatarDecor')?.attached:null;
    return {work:draft,section,revision:artRevision(section),
      layer:attached?attachedForRole(attached,layer,attachedRole(layer)):layer};
  }
  function applyImageStyle(source,id,repeat,groups,section=selection){
    const current=artValue(section);
    const nextLayer=brushImage(source,current.layers.find(layer=>layer.id===id),groups);
    const next=listArtwork(section,current,layers=>layers.map(item=>item.id===id?nextLayer:item));
    const keys=[...(groups.includes('size')?['width','height']:[]),...(groups.includes('position')?['x','y']:[])];
    commitArt(next,repeat?source.id:id,false,{section,override:{id,keys}});
    presentEditor();
  }
  const brush=createImageBrush(brushButton,{read:brushSource,previewDocument:()=>mobilePreview?.document(),notify:showNotice,apply:applyImageStyle});
  const artEditor = createSendArtEditor(document,shadow,{
    select(id) { if(brush.paint(selection,id))return;selectedArtwork[selection] = id; presentEditor(); },
    addShape:addArtworkShape,
    chooseImage(id,control) {
      if(id&&tutorialReturn?.guide?.practiceImage){
        showNotice('请新增图片，保留已经添加的装饰。');return;
      }
      const example = {practiceImage:tutorialReturn?.guide?.practiceImage};
      assetPanel.open({section:selection,layer:id,...example},control,'images',{imagesOnly:true,allowShapes:!id,directImage:true,externalImage:true,label:id ? '更换图片' : '添加装饰'});
    },
    uploadImage(control) {
      if (!isEdit || busy) return;
      if(selection==='avatarAttached'){
        assetPanel.openDirectUpload({section:selection,layer:null},control,'头像框与挂饰');
        return;
      }
      if(selection!=='avatarArt')return;
      assetPanel.openUpload({section:'avatarArt',layer:null},control,'头像区 / 上传并插入');
    },
    copy(id) {
      artAction(()=>{
        const current = artValue(selection);
        const layer = current?.layers.find(item=>item.id === id);
        if (!layer) return;
        const duplicate = copyArtwork(layer,current.layers,uniqueId(),selection==='avatarAttached');
        const copied = selection === 'avatarAttached' ? {oldId:id,newId:duplicate.id} : undefined;
        commitArt(listArtwork(selection,current,layers=>[...layers,duplicate]),duplicate.id,false,{copied});
        artEditor.focusLayer(duplicate.id);
        showNotice('已复制并选中「'+duplicate.name+'」。',true);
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
          const decor = avatarDraftValue('avatarDecor');
          const scene = decor?.attached;
          if (!scene) return;
          const editableOrder = scene.order.filter(key=>!scene.layers.some(layer=>layer.id === key && isFloralFrame(layer)));
          const moved = moveAttached(editableOrder,id,direction,target);
          if(decor.stack){
            const from=editableOrder.indexOf(id),to=moved.indexOf(id);
            if(from!==to){
              const beside=moved[to+(to>from?-1:1)];
              const targetKey=beside===AVATAR_IN_ORDER?beside:'attached:'+beside;
              const order=moveAvatarLayer(decor,'attached:'+id,targetKey,to>from?'after':'before');
              commitAvatarDecor(withAvatarLayerStack(decor,order),false);
              renderWork();syncProperties();
            }
            artEditor.focusLayer(id);return;
          }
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
        commitArt(next,id,tracking,{override:{id,keys:change.changed},lightAvatar:selection==='avatarArt'&&(key==='extendToBody'||layer.extendToBody===true)});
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
        const result = await openArtCrop(asset,()=>opened && mounted && isEdit && !busy && current===draft &&
          selection===section && selectedArtwork[section]===id && artRevision(section)===revision,layer.crop);
        if (!result || !opened || !mounted || !isEdit || busy || current !== draft || selection !== section ||
            selectedArtwork[section] !== id || artRevision(section) !== revision) return;
        const replaced = putArtImage(art,{name:asset.name,image:result.image,crop:result.crop},result.ratio,id,uniqueId,artOptions(section));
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
  function phoneAvatarCard(card) {
    return !!card && card.ownerDocument !== document && mobilePreview?.document() === card.ownerDocument;
  }
  function avatarMaterialTarget(event) {
    const real = event.target.closest?.(AVATAR_DECOR_CARDS);
    if (!real || real.matches('.selected') || !real.getClientRects().length) return null;
    const phone = phoneAvatarCard(real);
    if (real.ownerDocument !== document && !phone || mobilePreview?.active() && !phone) return null;
    const shift = phone ? mobilePreview.frameRect() : {left:0,top:0};
    const box = slot.getBoundingClientRect();
    const ratio=phone ? mobilePreview.scale?.() || 1 : 1;
    const clientX=event.clientX*ratio+shift.left, clientY=event.clientY*ratio+shift.top;
    const regionFor = ()=>{
      const area=avatarRegion(real,real.ownerDocument.defaultView);
      if (!area) return null;
      const unit=ratio*(area.zoom||1);
      return {...area,x:area.x*ratio+shift.left,y:area.y*ratio+shift.top,width:area.width*unit,height:area.height*unit,unit,
        notch:area.notch && {x:area.notch.x*unit,y:area.notch.y*unit}};

    };
    if (clientX < box.left || clientX >= box.right || clientY < box.top || clientY >= box.bottom) return null;
    const region = regionFor();
    if (!region) return null;
    const point = {x:clientX-region.x,y:clientY-region.y};
    if (!pointInAvatarRegion(point,region)) return null;
    const current = draft, scale = current.get('avatarScale'), revision = artRevision('avatarArt');
    const from = selection;
    const stillMatches = ()=>{
      if (draft !== current || artRevision('avatarArt') !== revision || current.get('avatarScale') !== scale ||
          selection !== from || !real.isConnected || real.matches('.selected') || phone && !phoneAvatarCard(real)) return false;
      const frame = slot.getBoundingClientRect();
      if (['x','y','width','height'].some(key=>Math.abs(frame[key]-box[key]) >= .5) ||
          clientX < frame.left || clientX >= frame.right || clientY < frame.top || clientY >= frame.bottom) return false;
      const latest = regionFor();
      return latest && ['x','y','width','height'].every(key=>Math.abs(latest[key]-region[key]) < .5) && pointInAvatarRegion(point,latest);
    };
    return {card:real,region,box,offsets:avatarDropOffsets(point,region,scale?.width || region.width/region.unit),stillMatches};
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
      const ratio = await artImageRatio(asset);
      if (!active()) return false;
      const added = putArtImage(current,asset,ratio,undefined,uniqueId,artOptions('avatarArt'));
      layer = {...added.layer,...drop.offsets};
      result = listArtwork('avatarArt',added.art,layers=>layers.map(item=>item.id===layer.id ? layer : item));
    } else return false;
    const decor = updateAvatarDecor(avatarDraftValue('avatarDecor'),'art',result.layers,!!draft.get('avatarScale'));
    commitAvatarDecor(decor,false,result.images);
    selectedArtwork.avatarArt = layer.id;
    renderWork();
    return {afterClose() {
      if (phoneAvatarCard(drop.card)) {
        avatarPhoneTarget=drop.card;
        selectObject('avatarArt',mobilePreview.avatarLayer(layer.id,drop.card));
      } else selectObject('avatarArt',paint.avatarDecor.layer(layer.id,drop.card));
      artEditor.focusLayer(layer.id);
    }};
  }
  const materialDockSlot = find('[data-theme-material-dock]');
  function syncMaterialDock() {
    if(!materialDockSlot)return;
    materialDockSlot.hidden = !responsive.matches;
    materialDockSlot.parentElement.toggleAttribute('data-material-dock-directory',!materialDockSlot.hidden);
  }
  function dockEditable() {
    return opened && mounted && isEdit && !busy && !workLibrary.preview && !tutorialReturn;
  }
  function dockDestination(section) {
    return shapeDestinations().some(item=>item.id===section);
  }
  function dockOnSelected(asset) {
    if(!dockEditable() || !dockDestination(selection))return false;
    return insertDockPicture(selection,asset);
  }
  async function insertDockPicture(section,asset,hit) {
    const current=draft, head=pageObjects[section]?.group==='headArt' ? pageObjects[section].page : undefined;
    const revision=head ? headContent() : artRevision(section);
    const active=()=>dockEditable() && draft===current && dockDestination(section) &&
      (head ? headContent()===revision : artRevision(section)===revision) && (hit ? hit.node.isConnected : selection===section);
    if(!active())return false;
    const picture={...asset,kind:'image',...(asset.srcAssetId && {imageAssetId:asset.srcAssetId})};
    const ratio=await artImageRatio(picture);
    if(!active())return false;
    if(hit)selectObject(section,undefined,{focusHeading:false});
    const offsets = hit ? {side:'left',vertical:'top',x:hit.x,y:hit.y} : undefined;
    if(head) {
      const {content,layer}=putPageHeadArtImage(revision,head,picture,ratio);
      const next=offsets ? editPageHeadContent(content,head,'layers',headLayers(content,head).map(value=>value.id===layer.id?{...value,...offsets}:value)) : content;
      commitHeadContent(next);
      selectHeadLayer(layer.id);
    } else {
      const options=artOptions(section);
      if(options.attached)options.avatarBox=artGeometry(section)||undefined;
      const {art,layer}=putArtImage(artValue(section),picture,ratio,undefined,uniqueId,options);
      const next=offsets ? listArtwork(section,art,layers=>layers.map(value=>value.id===layer.id?{...value,...offsets}:value)) : art;
      commitArt(next,layer.id);
    }
    return true;
  }
  function dockCanvasHit(event) {
    if(!dockEditable() || !responsive.matches || !dockDragAsset(event))return;
    const x=event.clientX,y=event.clientY, target=event.target;
    const viewport=slot.getBoundingClientRect();
    if(x<viewport.left||x>=viewport.right||y<viewport.top||y>=viewport.bottom)return;
    const containsPoint=node=>{
      if(!node?.getClientRects().length || node.checkVisibility?.({visibilityProperty:true})===false)return false;
      const box=node.getBoundingClientRect();
      return x>=box.left&&x<box.right&&y>=box.top&&y<box.bottom;
    };
    const hitWithin=(owner,selector)=>[...owner.querySelectorAll(selector)].reverse().find(containsPoint);
    const panel='[data-huijing-v2-page-head]';
    const head=target.closest?.(panel) || hitWithin(target,panel);
    let section=head&&'page:'+head.dataset.huijingV2PageHead+':headArt';
    let node=head?.querySelector('[data-huijing-v2-page-head-surface]') || head;
    if(!section){
      const chat=target.closest?.('#chat');
      const card=target.closest?.(CHAT_CARD) || (chat&&hitWithin(chat,CHAT_CARD));
      const avatar=card&&avatarMaterialTarget({target:card,clientX:x,clientY:y});
      if(avatar && dockDestination('avatarArt')) {
        return {section:'avatarArt',node:avatar.card,region:avatar.region,x:avatar.offsets.x,y:avatar.offsets.y};
      }
      const scopes=[
        ['.mes_reasoning_details','reasoningArt',card],
        ['[data-huijing-v2-footer-text],.mes_footer','footerArt',card],
        ['#send_form','sendArt',target],
      ];
      for(const [selector,id,owner] of scopes){
        node=target.closest?.(selector) || owner&&hitWithin(owner,selector);
        if(containsPoint(node)){section=id;break;}
      }
      if(!section && card){section='cardArt';node=card;}
    }
    if(!node||!section||!dockDestination(section))return;
    const rect=node.getBoundingClientRect();
    if(x<rect.left||x>=rect.right||y<rect.top||y>=rect.bottom)return;
    return {section,node,x:Math.round((x-rect.left)/(node.offsetWidth&&rect.width/node.offsetWidth||1)),y:Math.round((y-rect.top)/(node.offsetHeight&&rect.height/node.offsetHeight||1))};
  }
  function showDockHit(hit) {
    if(!hit){showAvatarMaterialTarget(null);return;}
    const rect=hit.region || hit.node.getBoundingClientRect();
    avatarDropGuide.hidden=false;
    Object.assign(avatarDropGuide.style,{left:rect.x+'px',top:rect.y+'px',width:rect.width+'px',height:rect.height+'px',clipPath:'none'});
  }
  if(materialDockSlot) {
    const nav=materialDockSlot.parentElement;
    // Keep the two scroll containers mounted so searches and selections survive.
    const tabs=document.createElement('div');
    tabs.dataset.librarySwitch='';
    tabs.setAttribute('role','group');tabs.setAttribute('aria-label','左栏内容');
    nav.querySelector('.directory-heading').append(tabs);
    function showSections(next){
      nav.dataset.leftPanel=next;
      for(const tab of tabs.children)tab.setAttribute('aria-pressed',String(tab.dataset.leftTab===next));
    }
    for(const [key,title] of [['directory','编辑目录'],['assets','素材库']]){
      const tab=document.createElement('button');
      tab.type='button';tab.dataset.leftTab=key;tab.textContent=title;
      tab.onclick=()=>showSections(key);
      tabs.append(tab);
    }
    showSections('directory');
    const dock=mountMaterialDock(materialDockSlot,{view,siteImages,desktopPicker:true,instruction:'选中装饰区后点图，或拖到预览。',
      chooseHint:'先在目录打开要加图的区域，例如「头像区」的「图片与形状」。',
      canChoose:()=>dockEditable() && dockDestination(selection),
      captureDestination(){
        const work=draft,section=selection;
        return ()=>work===draft&&section===selection;
      },
      onChoose:dockOnSelected,onDrag:active=>{if(!active)showDockHit(null);}});
    const studioButton=materialDockSlot.querySelector('[data-dock-studio]');
    studioButton.addEventListener('click',async()=>{
      try{
        const saved=await openGraphicStudio(document);
        if(!saved||!materialDockSlot.isConnected)return;
        showSections('assets');
        if((await siteImages?.listGraphicScopes?.())?.get(saved)==='status'){
          showNotice('已保存到状态栏工坊。');return;
        }
        await dock.revealGraphic(saved);
      }catch(error){showNotice(error.message);}
    });
    responsive.addEventListener('change',syncMaterialDock);
    syncMaterialDock();
    document.addEventListener('dragover',event=>{
      if(!dockDragAsset(event))return;
      const hit=dockCanvasHit(event);
      showDockHit(hit);
      const bounds=slot.getBoundingClientRect();
      if(event.clientX>=bounds.left&&event.clientX<bounds.right&&event.clientY>=bounds.top&&event.clientY<bounds.bottom){
        event.preventDefault();
        event.dataTransfer.dropEffect='copy';
      }
    },true);
    document.addEventListener('drop',async event=>{
      const asset=dockDragAsset(event);
      if(!asset)return;
      const hit=dockCanvasHit(event);
      showDockHit(null);
      if(!hit)return;
      event.preventDefault();
      event.stopImmediatePropagation();
      const current=draft;
      try {
        const prepared=await prepareDockAsset(asset,{view,valid:()=>draft===current});
        if(prepared&&draft===current)await insertDockPicture(hit.section,prepared,hit);
      } catch(error) {showNotice(error.message);}
    },true);
  }
  const assetPanel = createAssetPanel(document,shadow,{
    siteImages,sharedAssetsPath,openSharedLibrary:webSite?.openSharedLibrary,
    canBatch:()=>responsive.matches && workbench.dataset.workbenchSkin === 'bird',
    canPlaceShape:()=>isEdit && !busy,
    shapeDestinations,
    preferredShapeDestination:()=>selection,
    canDrop:canDropAvatarMaterial,
    dropTarget:avatarMaterialTarget,
    dragDocuments:()=>[mobilePreview?.document()].filter(Boolean),
    showDrop:showAvatarMaterialTarget,
    onFontsChanged:refreshFontChoices,
    async choose(target,asset,valid) {
      if (target?.layoutImage) {
        if (asset.kind!=='image' || !valid()) return false;
        const {name,image,ratio}=asset;
        return target.layoutImage({name,image,...asset.srcAssetId&&{srcAssetId:asset.srcAssetId},...validImageUrl(image)&&ratio&&{ratio}});
      }
      if (target?.avatarDrop) return placeAvatarMaterial(target.avatarDrop,asset,valid);
      const section = target?.section;
      if(target?.backdropPicker||target?.sidePicker){
        if(asset.kind!=='image'||selection!==section||!valid())return false;
        return target.backdropPicker?avatarBackdropEditor.apply(asset,valid):bodySideEditor.apply(target.sidePicker,asset,valid);
      }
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
      if(target?.operation){
        const current=draft;
        if(asset.kind==='image')await verifyWorkImages({images:{candidate:asset}},{external:true});
        if(!valid()||draft!==current||!isEdit||busy||selection!==section||!opened||!mounted)return false;
        commonTools.replace(target.operation,asset);return true;
      }
      if (target?.messageAction) {
        const {messageAction:id,role} = target, current = draft, before = current.get('messageButtons');
        const active = ()=>opened && mounted && isEdit && !busy && selection === section && draft === current &&
          current.get('messageButtons') === before && selectedMessageRole() === role && before?.roles?.[role]?.[id]?.mode === 'material';
        if (!active()) return false;
        if (asset.kind === 'image') await verifyWorkImages({images:{candidate:asset}},{external:true});
        if (!valid() || !active()) return false;
        commitMessageButtons(replaceMessageButton(before,role,id,asset));
        return true;
      }
      if (target?.swipeSide) {
        const side = target.swipeSide, current = draft, before = current.get('swipeButtons');
        const active = ()=>opened && mounted && isEdit && !busy && selection === section && draft === current &&
          current.get('swipeButtons') === before && objects[selection]?.swipeSide === side && before?.style?.[side]?.mode === 'material';
        if (!active()) return false;
        if (asset.kind === 'image') await verifyWorkImages({images:{candidate:asset}},{external:true});
        if (!valid() || !active()) return false;
        commitSwipeButtons(replaceSwipeButton(before,side,asset));
        return true;
      }
      if (target?.reasoningAction) {
        const id = target.reasoningAction, current = draft, before = current.get('reasoningActions');
        const active = ()=>opened && mounted && isEdit && !busy && selection === section && draft === current &&
          current.get('reasoningActions') === before && reasoningActionsEditor.replacing(id);
        if (!active()) return false;
        if (asset.kind === 'image') await verifyWorkImages({images:{candidate:asset}},{external:true});
        if (!valid() || !active()) return false;
        commitReasoningActions(replaceReasoningActionIcon(before,id,asset),id);
        return true;
      }
      if (target?.bodyArtSlot) {
        const current = draft, before = current.get('bodyPanel');
        const active = ()=>opened && mounted && isEdit && !busy && selection === 'body' && draft === current &&
          current.get('bodyPanel') === before && before?.enabled;
        if (!active() || asset.kind !== 'image') return false;
        await verifyWorkImages({images:{candidate:asset}},{external:true});
        if (!valid() || !active()) return false;
        commitBodyPanelArt(replaceBodyPanelArt(before.artwork,target.bodyArtSlot,asset));
        return true;
      }
      if (target?.reasoningImage) {
        const current = draft, before = current.get('reasoningStyle');
        const active = ()=>opened && mounted && isEdit && !busy && selection === section && draft === current &&
          current.get('reasoningStyle') === before && before?.title?.background?.mode === 'image';
        if (!active() || asset.kind !== 'image') return false;
        await verifyWorkImages({images:{candidate:asset}},{external:true});
        if (!valid() || !active()) return false;
        const prepare=target.practiceImage?.id===asset.id && tutorialReturn?.guide?.prepareReasoning;
        commitReasoning(replaceReasoningImage(prepare ? prepare(before) : before,asset));
        return true;
      }
      if (target?.maskRole) {
        const current = draft, scale = draft.get('avatarScale'), before = avatarDraftValue('avatarPhoto');
        const targetRole = before?.mode === 'separate' ? avatarRole : 'common';
        const active = ()=>opened && mounted && isEdit && !busy && selection === section && draft === current &&
          draft.get('avatarScale') === scale && avatarDraftValue('avatarPhoto') === before &&
          (before?.mode !== 'separate' || avatarRole === targetRole);
        if (!active() || asset.kind !== 'image' || target.maskRole !== targetRole || before?.[targetRole]?.framing?.mask?.kind !== 'custom') return false;
        let file;
        try {file=await readImagePixels(asset.image,view,()=>valid()&&active());}
        catch {throw Error('无法读取此链接的遮罩像素。可直接上传同一张图再制作。');}
        const image=file && await prepareAvatarMask(file,()=>valid() && active());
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
        await verifyWorkImages({images:{candidate:asset}},{external:true});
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
        if (asset.kind === 'image') await verifyWorkImages({images:{candidate:asset}},{external:true});
        if (!valid() || !active() || draft !== current || current.get('topIcons') !== before) return false;
        commitTopIcon(target.topIcon,asset);
        return true;
      }
      if(target?.presetPin){
        const state=target.presetPin, current=draft, before=current.get('presetContent');
        const active=()=>opened&&mounted&&isEdit&&!busy&&selection===section&&draft===current&&
          current.get('presetContent')===before&&pageObjects[selection]?.group==='presetPin';
        if (asset.kind!=='image'||!Object.hasOwn(presetPinLabels,state)||!active())return false;
        await verifyWorkImages({images:{candidate:asset}},{external:true});
        if (!valid()||!active())return false;
        const next=normalizePresetContent({...before,images:{...before?.images,[state]:workImageEntry(asset)}});
        validateImageBudget('presetContent',next);
        draft.commit('presetContent',next);
        renderWork();
        syncProperties();
        return true;
      }
      if (target?.worldEntry) {
        const active = ()=>opened && mounted && isEdit && !busy && selection === section;
        if (!active() || asset.kind !== 'image') return false;
        const current = draft, before = current.get('worldEntries');
        if (before?.card?.image?.mode !== 'image') return false;
        await verifyWorkImages({images:{candidate:asset}},{external:true});
        if (!valid() || !active() || draft !== current || current.get('worldEntries') !== before) return false;
        commitWorldEntries(replaceWorldEntryImage(before,asset));
        return true;
      }
      if (target?.headArt) {
        const isActive = ()=>opened && mounted && isEdit && !busy && selection === section && (!target.layer || headSelections.get(section) === target.layer);
        if (!isActive() || asset.kind !== 'image') return false;
        const current = draft, before = headContent();
        await verifyWorkImages({images:{candidate:asset}},{external:true});
        const ratio = await artImageRatio(asset);
        if (!valid() || !isActive() || draft !== current || headContent() !== before) return false;
        const {content,layer} = putPageHeadArtImage(before,target.headArt,asset,ratio,target.layer);
        commitHeadContent(content);
        selectHeadLayer(layer.id);
        return true;
      }
      if (target?.head) {
        if (!opened || !mounted || !isEdit || busy || selection !== section || asset.kind !== 'image') return false;
        const current = draft;
        const previous = current.get('pageHeadContent');
        await verifyWorkImages({images:{candidate:asset}},{external:true});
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
        await verifyWorkImages({images:{candidate:asset}},{external:true});
        if (!valid() || !opened || !mounted || !isEdit || busy || selection !== section || draft !== current ||
            previous !== current.get('pageSurfaces')) return false;
        commitPageSurfaces(target.settingsPanel ? replaceSettingsPanelImage(previous,asset) : replacePageImage(previous,target.page,asset));
        return true;
      }
      if (target?.floralFrame) {
        const current = draft, previous = avatarDraftValue('avatarDecor'), frame = floralFrame();
        const active = ()=>opened && mounted && isEdit && !busy && draft === current && selection === 'avatarAttached' &&
          avatarDraftValue('avatarDecor') === previous && frame;
        if (!active() || asset.kind !== 'image') return false;
        const ratio = await artImageRatio(asset);
        if (!valid() || !active()) return false;
        const images = draft.get('avatarDecorAssets')?.images ?? {};
        const imageId = Object.keys(images).find(id=>sameWorkImage(images[id],asset)) ?? uniqueId();
        const layer = frame ? {...frame,asset:imageId,visible:true} : {
          id:'mobile-floral-avatar-frame',name:'花窗相框',scope:'both',kind:'image',asset:imageId,
          side:'left',vertical:'top',x:0,y:0,width:100,widthUnit:'percent',rotation:0,offsetUnit:'px',opacity:100,cover:false,
          imageSizing:{mode:'manual',fit:'fill',height:100,heightUnit:'percent',ratio,
            lockRatio:false,driver:'width',focalX:50,focalY:50},
        };
        if (frame?.imageSizing.lockRatio) layer.imageSizing = {...frame.imageSizing,ratio};
        saveFloralFrame(previous,layer,{[imageId]:images[imageId] ?? workImageEntry(asset)});
        return true;
      }
      if (isArt(section)) {
        if (!opened || !mounted || !isEdit || busy || selection !== section || asset.kind !== 'image') return false;
        const current = draft;
        const before = artValue(section), revision = artRevision(section);
        const ratio = await artImageRatio(asset);
        if (!valid() || selection !== section || draft !== current || artRevision(section) !== revision ||
            target.layer && selectedArtwork[section] !== target.layer) return false;
        const insert=target.practiceImage && !target.layer && tutorialReturn?.guide?.insertPractice;
        if(insert)return insert(asset,()=>valid()&&draft===current&&selection===section);
        const options=artOptions(section);
        if(options.attached && !target.layer)options.avatarBox=artGeometry(section) || undefined;
        const {art,layer} = putArtImage(before,asset,ratio,target.layer,uniqueId,options);
        if (options.attached && target.avatarFrame && !target.layer) {
          // Start centered like “按头像大小居中”, but let a single width or height
          // edit resize both axes. A non-square source fits inside the photo.
          const box = options.avatarBox;
          const units = draft.get('avatarScale') && box ? 'pixels' : 'percent';
          const centered = editArtLayer(layer,'fitFrame',units,box,options);
          centered.imageSizing.lockRatio = true;
          centered.imageSizing.driver = box && box.width > box.height*ratio ? 'height' : 'width';
          commitArt(listArtwork(section,art,layers=>layers.map(item=>item.id===layer.id?centered:item)),layer.id);
        } else commitArt(art,layer.id);
        if(target.layer && section==='avatarAttached' && ['ai','user'].includes(layer.scope)){
          view.requestAnimationFrame(()=>view.requestAnimationFrame(()=>{
            if(!opened||!mounted||!isEdit||selection!==section||selectedArtwork[section]!==layer.id)return;
            const chat=(mobilePreview?.document()??document).querySelector('#chat[data-hj-page="chat"]');
            if(!chat)return;
            const bounds=chat.getBoundingClientRect();
            const photos=[...chat.querySelectorAll('.mes[is_user="'+(layer.scope==='user')+'"] .mesAvatarWrapper > .avatar')]
              .filter(photo=>photo.getClientRects().length).map(photo=>photo.getBoundingClientRect());
            if(!photos.length||photos.some(photo=>photo.top>=bounds.top&&photo.bottom<=bounds.bottom))return;
            const nearest=photos.sort((a,b)=>Math.abs(a.top-bounds.top)-Math.abs(b.top-bounds.top))[0];
            chat.scrollTop+=(nearest.top-bounds.top-24)/(bounds.height/chat.offsetHeight||1);
          }));
        }
        return true;
      }
      if (!opened || !mounted || !isEdit || busy || selection !== (target?.sendPractice?section:target)) return false;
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
      if(mobile.active && mobile.section==='inspector' && (isArt(selection)||pageObjects[selection]?.group==='headArt'))
        mobile.show('inspector',false,{resetScroll:true});
    },
  });

  const getLayerValue = section=>draft.get(section);
  function decorationGroup(id){
    if(id!=='music')return layerArea(id);
    const place=draft.get('music')?.place;
    return place?.startsWith('head:')?place:'';
  }
  const relatedLayers=(id,fallback)=>id==='music'&&decorationGroup(id)||layerGroupFor(id,objects[id]?.section,fallback);
  // A sample row belongs to the tour alone. The draft and its history stay untouched.
  function currentLayerRows(group){
    if(tutorialReturn?.layerExample?.group===group)return tutorialReturn.layerExample.rows;
    return layerRows(group,getLayerValue,avatarDraftValue('avatarDecor'),avatarDraftValue('metadata'),{showAvatarStack:group==='avatarDecor'});
  }
  function selectedLayerEntries() {
    const group=layerSelection?.group??relatedLayers(selection,'');
    if(!group)return {group,entries:[]};
    const keys=layerSelection?.keys;
    const id=canvasLayerId(selection);
    return {group,entries:currentLayerRows(group).flatMap(part=>part.rows)
      .filter(entry=>keys ? keys.includes(entry.key) : entry.object===selection&&(!entry.id||entry.id===id))};
  }
  function selectDecoration(entry,event,visibleNode) {
    if(captions.paint(entry.object,entry.id)||brush.paint(entry.object,entry.id))return;
    const id=entry.object;
    const group=relatedLayers(id,'');
    const ctrlKey=event?.ctrlKey||event?.metaKey,shiftKey=event?.shiftKey;
    if(!entry.id||!group||tutorialReturn||!ctrlKey&&!shiftKey){
      layerSelection=undefined;
    } else {
      const rows=currentLayerRows(group).flatMap(part=>part.rows).filter(row=>row.id&&!row.pivot);
      const valid=rows.map(row=>row.key);
      const active=selectedLayerEntries();
      const old=active.group===group ? active.entries.map(row=>row.key) : [];
      const anchor=layerSelection?.group===group&&valid.includes(layerSelection.anchor)?layerSelection.anchor:old[0]??entry.key;
      let keys, nextAnchor=anchor;
      if(shiftKey){
        const i=valid.indexOf(anchor),j=valid.indexOf(entry.key);
        keys=valid.slice(Math.min(i,j),Math.max(i,j)+1);
        if(ctrlKey)keys=[...new Set([...old,...keys])];
      }else{
        keys=old.includes(entry.key)?old.filter(key=>key!==entry.key):[...old,entry.key];
        if(keys.includes(entry.key))nextAnchor=entry.key;
      }
      layerSelection=keys.length ? {group,keys,anchor:nextAnchor} : undefined;
      if (!keys.includes(entry.key)){
        entry=rows.find(row=>row.key===keys.at(-1));
        visibleNode=undefined;
      }
    }
    if(!entry){selectObject('');return;}
    if(entry.id){
      if (isArt(entry.object)) selectedArtwork[entry.object] = entry.id;
      if (Object.hasOwn(selectedText,entry.object)) selectedText[entry.object] = entry.id;
      if (isHeadLayerGroup(pageObjects[entry.object]?.group)) headSelections.set(entry.object,entry.id);
    }
    selectObject(entry.object,visibleNode,{keepLayers:!!layerSelection});
  }
  function layerMoveBudget() {
    let used;
    return (extra,limit)=>{
      used ??= imageSections.flatMap(key=>Object.values(draft.get(key)?.images ?? {}))
        .reduce((sum,asset)=>sum+imageBytes(asset.image),0);
      return used+extra <= limit;
    };
  }
  const layerPanel=find('[data-layer-panel]');
  const dockOnPc=()=>responsive.matches && !tutorialReturn;
  let dockSelection,manualGroup,collapsed=false,hadDecorations=false;
  function hasDecorations(key){
    if(!key)return false;
    return currentLayerRows(key)
      .some(part=>part.rows.some(entry=>!entry.pivot));
  }
  function browseLayers(key){
    if(!dockOnPc())return;
    dockSelection=selection;
    manualGroup=key;
    hadDecorations=hasDecorations(decorationGroup(selection));
    collapsed=false;
  }
  const layerBrush=installLayerBrush(layerPanel,brush,{
    read:entry=>readBrushLayer(entry.object,entry.id),
    apply:applyImageStyle,notify:showNotice
  });
  const layers = createLayerPanel(document,shadow,{
    layerBrush,
    editing:()=>isEdit && !busy && !workLibrary.preview,
    selected:entry=>isSelectedDockLayer(entry),
    selectedIds:key=>layerSelection?.group===key?layerSelection.keys:[],
    setChecked(group,entries,clicked) {
      if(!entries.length){
        if(layerSelection?.checked)layerSelection=undefined;
        positionTools.refresh();return;
      }
      const entry=clicked??entries.find(row=>row.object===selection&&row.id===canvasLayerId(selection))??entries.at(-1);
      layerSelection={group,keys:entries.map(row=>row.key),anchor:entry.key,checked:true};
      if(isArt(entry.object))selectedArtwork[entry.object]=entry.id;
      if(Object.hasOwn(selectedText,entry.object))selectedText[entry.object]=entry.id;
      if(isHeadLayerGroup(pageObjects[entry.object]?.group))headSelections.set(entry.object,entry.id);
      selectObject(entry.object,undefined,{keepLayers:true,keepLayerPanel:true,focusHeading:false});
      positionTools.refresh();
    },
    contextAllowed:()=>!(layerSelection?.keys.length>1),
    canManageArt:entry=>isArt(entry.object)||pageObjects[entry.object]?.group==='headArt',
    canManageText:entry=>!entry.linked&&(Object.hasOwn(textEditors,entry.object)||pageObjects[entry.object]?.group==='headWords'),
    manageText(entry,action){
      this.select(entry);
      if(Object.hasOwn(textEditors,entry.object))textEditors[entry.object].layerAction(entry.id,action);
      else if(action==='copy')headWords.notify(copyHeadLayer(entry.id,headWords.focus));
      else if(action==='delete')removeHeadLayer(entry.id,headWords.focus);
    },
    manageArt(entry,action){
      if((!mobile.active && !dockOnPc()) || !isEdit || busy || workLibrary.preview)return;
      this.select(entry);
      const editor=isArt(entry.object)?artEditor:headArtwork;
      if (editor.layerAction(entry.id,action) && mobile.active && hasDecorations(mobileDecorationGroup()))
        openLayers(mobileDecorationGroup(),find('[data-mobile-panel=layers]'));
    },
    browse:browseLayers,
    rows:group=>currentLayerRows(group).map(part=>({...part,
      rows:part.rows.map(entry=>entry.object === 'avatarAttached' && entry.id && entry.id === floralFrame()?.id
        ? {...entry,object:'avatarAttached',kind:'头像框'} : entry)})),
    targets:(group,entry)=>layerMoveTargets(group,entry,getLayerValue,layerMoveBudget()),
    move(group,entry,target) {
      const changes = moveLayerToGroup(group,entry,target,getLayerValue,{hasImageSpace:layerMoveBudget()});
      const overrides = {...draft.snapshot(),...changes};
      for (const key of Object.keys(changes)) if (overrides[key] === null) delete overrides[key];
      const parsed = normalizeWork({name:DEFAULT_WORK_NAME,overrides});
      draft.commitChanges(Object.fromEntries(Object.keys(changes).map(key=>[key,parsed.overrides[key] ?? null])));
      browseLayers(target);
      renderWork();
      presentEditor();
    },
    change(group,entry,action,range) {
      // Fold adjacent swaps into one undo entry, just like a multi-layer edit.
      const neighbors=action==='up' ? range?.slice(0,-1).reverse() : range?.slice(1);
      const entries=neighbors?.map(neighbor=>({...entry,[action==='up'?'above':'below']:neighbor.key}));
      this.update(group,entries??[entry],action);
    },
    update(group,entries,action){
      let change;
      const read=key=>change?.key===key?change.value:getLayerValue(key);
      for(const row of entries){
        const avatar=change?.key==='avatarDecor'?change.value:avatarDraftValue('avatarDecor');
        change=editLayerGroup(group,row,action,read,avatar);
        if(!change)return;
      }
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
    select(entry,event) {
      if(entry.key==='reasoning-background-image'){
        selectObject('reasoning',undefined,{reasoningBackdropSelected:true});
        if(webSite)find('[data-demo-page="chat"][aria-pressed="false"]')?.click();
        return;
      }
      const id=entry.object;
      if(id==='bodySideOrnament')selectedSideRail=entry.id;
      selectDecoration(entry,event);
      if (['avatarBackdrop','bodySideOrnament'].includes(id) && webSite) find('[data-demo-page="chat"]')?.click();
      if (pageObjects[id]) {
        void preview.openPage(pageObjects[id].page);
        mobilePreview?.openPage(pageObjects[id].page);
      }
    },
    moveTogether:beginAvatarMoveTogether,
    moveBundle(group,entries){
      if(new Set(entries.map(entry=>entry.scope??'both')).size!==1)return '请选择适用对象相同的图层。';
      if(entries.every(entry=>entry.canMoveTogether)&&!mobilePreview?.active())
        return beginAvatarMoveTogether(entries);
      const context=multiCanvasContext(entries);
      if(!context.target)return context.reason;
      this.setChecked(group,entries,entries[0]);
      positionTools.arm();
    },
    close(restore) { closeLayers(restore);presentEditor(); },
  });
  function isSelectedDockLayer(entry){
    if ((!mobile.active&&!dockOnPc())||entry.object!==selection)return false;
    if(entry.object==='bodySideOrnament')return selectedSideRail===entry.id;
    if(entry.key==='reasoning-background-image')return reasoningBackgroundPicked;
    if (!entry.id)return true;
    return Object.hasOwn(selectedText,selection) ? selectedText[selection]===entry.id :
      isHeadLayerGroup(pageObjects[selection]?.group) ? headSelections.get(selection)===entry.id :
      selectedArtwork[selection]===entry.id;
  }
  function syncPcLayerDock(alternate) {
    const docked=dockOnPc();
    workbench.toggleAttribute('data-pc-layer-dock',docked);
    if(!docked){
      if(layerPanel.hasAttribute('data-docked')){
        layerPanel.removeAttribute('data-docked');layers.close();
        dockSelection=manualGroup=undefined;collapsed=false;
        layersButton.setAttribute('aria-pressed','false');
      }
      return;
    }
    layerPanel.setAttribute('data-docked','');
    if(dockSelection!==selection || alternate){
      dockSelection=selection;manualGroup=undefined;collapsed=hadDecorations=false;
    }
    const key=selection==='reasoning'&&reasoningBackgroundAsset()?'reasoningArt':decorationGroup(selection);
    const populated=hasDecorations(key);
    // A new decoration takes priority over an unrelated group opened manually.
    if(populated!==hadDecorations){
      if(populated || manualGroup===key)manualGroup=undefined;
      collapsed=false;
    }
    hadDecorations=populated;
    const show=!alternate && !collapsed && (manualGroup || populated);
    if(!show){
      if(layers.active)layers.close();
    }else if(!layers.active)layers.open(manualGroup||key,layersButton,{focus:false});
    else layers.setGroup(manualGroup||key);
    layersButton.setAttribute('aria-pressed',String(!!show));
    layersButton.title=show?'收起图层':'打开图层管理';
  }
  function closeLayers(restore=false) {
    if(dockOnPc())return;
    const active = layers.active;
    layers.close(restore);
    layersButton.setAttribute('aria-pressed','false');
    if (active && mobile.section === 'layers') mobile.show('inspector');
  }
  function openLayers(group,control) {
    if (responsive.matches) adaptivePane?.show?.('properties');
    if (busy) return;
    workLibrary.close();
    positionTools.close();
    environment.close();
    assetPanel.close();
    artCrop.close();
    if(!dockOnPc())mobile.show('layers');
    layers.open(group,control);
    browseLayers(group);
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
  function directArtwork(id,node,event) {
    if(brush.active)return false;
    if (!opened || !mounted || !isEdit || busy || mobile.active || mixPreview || workLibrary.active ||
        pan.active || positionTools.dragging || layerSelection?.keys.length>1 || avatarMoveGroup) return false;
    const phone=node.ownerDocument!==document;
    if (phone!==!!mobilePreview?.active()) return false;
    const key=node.dataset.huijingArtLayer;
    const layer=artValue(id)?.layers.find(item=>item.id===key);
    if (!layer || layer.cover || layer.visible===false) return false;
    if (phone) avatarPhoneTarget=node.closest(CHAT_CARD);
    selectObject(id,node,{focusHeading:false});
    // Selecting a layer can open the tool row and resize the preview. Establish
    // that frame before capturing the pointer, not during the first movement.
    updateLayout();
    return positionTools.beginDirect(event,phone?mobilePreview.scale():1,key);
  }
  const preview = createTavernPreview(document,{
    directoryValues:previewValues,
    avatarRole:()=>avatarDraftValue('avatarPhoto')?.mode === 'separate' ? avatarRole : null,
    onSelect: (id,node,event) => {
      // The preview lives outside the inert columns during mobile orientation.
      if(mixPreview||tutorialReturn?.orientation)return;
      if(event?.type==='pointerdown')return directArtwork(id,node,event);
      if(event?.ctrlKey||event?.metaKey||event?.shiftKey){
        const group=relatedLayers(id,'');
        const layerId=node?.dataset.huijingArtLayer??node?.dataset.huijingV2AvatarTextId??node?.dataset.huijingV2FooterTextId??node?.dataset.huijingV2PageHeadWord;
        const entry=group&&currentLayerRows(group).flatMap(part=>part.rows).find(row=>row.object===id&&row.id===layerId);
        if(entry)selectDecoration(entry,event,node);
        return;
      }
      const selectedId = id === 'input' ? inputSelection : id;
      const isOperation = ['extensionManager','regexEditor','operationNotices','commonPopup'].includes(selectedId);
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
    pageHeadAt:paint.pageHeadAt,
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
  const directoryFocus=installDirectoryFocus(workbench,preview,()=>({
    id:selection,label:objects[selection]?.name,
    enabled:mounted&&opened&&isEdit&&!mixPreview&&!tutorialReturn&&!workLibrary.preview,
    properties:!find('[data-properties]').hidden,
    document:mobilePreview?.active()?mobilePreview.readyDocument():document
  }));
  mobilePreview?.onReady(directoryFocus.sync);
  if(inTavern)find('[data-wallpaper-reveal]').remove();
  else find('[data-wallpaper-reveal]').onclick=()=>{
    find('[data-demo-page][aria-pressed=true]')?.click();
    directoryFocus.select(selection);
  };
  const contextPixels=createArtImages(document);
  document.addEventListener('contextmenu',event=>{
    if(!editorOn||!dockOnPc()||!opened||!mounted||!isEdit||busy||workLibrary.active||assetPanel.active||environment.active||event.pointerType==='touch'||event.sourceCapabilities?.firesTouchEvents||
       !layers.contextEnabled||pan.active||positionTools.dragging||mixPreview||mobilePreview?.active())return;
    const box=slot.getBoundingClientRect(),x=event.clientX,y=event.clientY;
    if(x<box.left||x>box.right||y<box.top||y>box.bottom)return;
    const overlay=event.composedPath().find(node=>node.matches?.('[data-canvas-handle]'));
    let native=event.target;
    if(overlay){
      const previous=overlay.style.pointerEvents;
      try{overlay.style.pointerEvents='none';native=document.elementFromPoint(x,y);}
      finally{overlay.style.pointerEvents=previous;}
    }
    if(!native?.closest||native.closest('input,textarea,select,[contenteditable=true],a,button,summary,video,audio,iframe,[role=button]'))return;
    const sample={target:native,clientX:x,clientY:y,isTrusted:event.isTrusted};
    const scopes=[
      ['[data-huijing-v2-card-art] > img','cardArt'],
      ['[data-huijing-v2-avatar-decor] > img','avatarArt'],
      ['[data-huijing-v2-avatar-plane] > img','avatarAttached'],
      ['[data-huijing-v2-reasoning-art] > img','reasoningArt'],
      ['[data-huijing-v2-footer-art] > img','footerArt'],
      ['[data-huijing-v2-input-art] > img','sendArt'],
      ['[data-huijing-v2-avatar-decor] > [data-huijing-v2-avatar-text-id]','avatarText','huijingV2AvatarTextId'],
      ['[data-huijing-v2-footer-text-flow] > [data-huijing-v2-footer-text-id]','footerText','huijingV2FooterTextId'],
      ['[data-huijing-v2-page-head-decor] > img','headArt'],
      ['[data-huijing-v2-page-head-word]','headWords','huijingV2PageHeadWord'],
    ];
    const lists=new Map(), matches=new Map(), stash=[];
    const objects=new Map();
    for(const [selector,kind,key='huijingArtLayer'] of scopes)
      for(const node of document.querySelectorAll(selector)){
        const rect=node.getBoundingClientRect();
        if(x<rect.left||x>=rect.right||y<rect.top||y>=rect.bottom||!node.checkVisibility({opacityProperty:true,visibilityProperty:true}))continue;
        const head=node.closest('[data-huijing-v2-page-head]')?.dataset.huijingV2PageHead;
        const object=head&&['headArt','headWords'].includes(kind)?'page:'+head+':'+kind:kind;
        const group=decorationGroup(object),id=node.dataset[key];
        if(!group||!id)continue;
        if(!lists.has(group))lists.set(group,currentLayerRows(group).flatMap(part=>part.rows));
        const entry=lists.get(group).find(row=>row.object===object&&row.id===id&&row.shown&&!row.linked);
        if(!entry)continue;
        if(key==='huijingArtLayer'){
          if(!objects.has(object))objects.set(object,isArt(object)?artValue(object)?.layers:draft.get('pageHeadContent')?.pages[head]?.layers);
          const data=objects.get(object)?.find(layer=>layer.id===id);
          if(!data||!contextPixels.paintedAt(node,data,sample))continue;
        }else if(!node.textContent.trim())continue;
        stash.push([node,node.style.getPropertyValue('pointer-events'),node.style.getPropertyPriority('pointer-events')]);
        matches.set(node,entry);
      }
    // Let the browser sort recognized hits by painted stacking and enforce clipping
    // across different decoration regions, not simply sibling order.
    let entries;
    try{
      for(const [node] of stash)node.style.setProperty('pointer-events','auto','important');
      entries=[...new Set(document.elementsFromPoint(x,y).map(node=>matches.get(node)).filter(Boolean))];
    }finally{
      for(const [node,value,priority] of stash)node.style.setProperty('pointer-events',value,priority);
    }
    if(!entries.length)return;
    const group=decorationGroup(entries[0].object);
    if(!layers.active||layerPanel.querySelector('[data-layer-group]').value!==group)openLayers(group,layersButton);
    layers.openContext(event,entries);
  },true);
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
  let mobileZoom=1;
  const pan=previewPan(shadow,()=>{positionTools.close();updateLayout()},()=>opened&&mounted&&!busy&&responsive.matches&&!positionTools.dragging,{
    active:()=>mobile.active&&isEdit&&!tutorialReturn&&!busy&&!workLibrary.preview,
    zoom:value=>{mobileZoom=value}
  });
  const zoomByView={};
  let lastView;
  function sideView(values){
    // Quick Layout and Experience show the same project layout in desktop preview.
    return values?.pcPanelLayout!=='overlay' && !values?.topbarIsland?.enabled &&
      !mobile.active && slot.dataset.width==='desktop' && view.innerWidth>=PC_PANEL_MIN_VIEWPORT;
  }
  let displayedZoom=1, logicalPreviewWidth=0, desktopLane;
  function desktopFootprint(values) {
    if (!sideView(values)) return;
    const lane=pcPanelLane(view.innerWidth,values.chatWidth);
    const side=(view.innerWidth-lane)/2;
    // Retain the selected flank when collapsed so its toggle stays under the pointer.
    const quickPage=mixPreview&&find('.mix[data-desk]')?.dataset.quickPage;
    const left=quickPage==='presets'||document.querySelector('#left-nav-panel.openDrawer') ? side : 0;
    const right=quickPage==='characters'||document.querySelector('#right-nav-panel.openDrawer') ? side : 0;
    return {width:lane+left+right,lane,left,side};
  }
  function syncPreviewZoom() {

    // Keep the chat tools' footprint during experience and temporary previews.
    // visibility hides the controls from both pointer and keyboard navigation.
    const reserve=previewingChat()&&(!isEdit||!!workLibrary.preview);
    const hidden=!reserve&&!canFocusMessages();
    for(const tool of [messagesButton,find('.preview-zoom [data-long-preview]')]){
      if(!tool)continue;
      tool.hidden=hidden;
      tool.style.visibility=reserve?'hidden':'';
    }
    messagesButton.setAttribute('aria-pressed',String(messagesOnly));
    const css=view.getComputedStyle(previewStage);
    const available=previewStage.clientWidth-parseFloat(css.paddingLeft)-parseFloat(css.paddingRight);
    if (available<=0) return;
    const cap=Number.parseFloat(slot.style.getPropertyValue('--desktop-preview-width')) || 710;
    const key=mobile.active?'touch':slot.dataset.width;
    if(lastView!==key){pan.reset();mobileZoom=1;lastView=key}
    desktopLane=desktopFootprint(previewValues());
    logicalPreviewWidth=desktopLane?.width ?? (mobile.active ? available : slot.dataset.width==='phone' ? 390 : Math.min(available,cap));
    const max=4, fit=Math.min(max,available/logicalPreviewWidth);
    const zoomChoice=tutorialReturn?.book ? tutorialReturn.zoom : zoomByView[slot.dataset.width];
    const autoZoom=slot.dataset.width==='phone'?Math.min(1,fit):fit;
    displayedZoom=mobile.active ? mobileZoom : Math.min(max,(tutorialReturn&&!tutorialReturn.book) || mixPreview ? Math.min(1,fit) : zoomChoice==='fit'?fit:zoomChoice??autoZoom);
    const width=Math.min(available,logicalPreviewWidth*displayedZoom)+'px';
    if(slot.style.getPropertyValue('--web-preview-width')!==width)slot.style.setProperty('--web-preview-width',width);
    find('[data-preview-percent]').textContent=Math.round(displayedZoom*100)+'%';
    find('[data-preview-smaller]').disabled=displayedZoom<=.25;
    find('[data-preview-larger]').disabled=max-displayedZoom<.005;
  }
  let layoutRequest;
  const resizeObserver = new view.ResizeObserver(()=>{
    layoutRequest??=view.requestAnimationFrame(()=>{layoutRequest=undefined;updateLayout()});
  });
  let wallpaperTarget;
  const wallpaperObserver = new view.ResizeObserver(syncWallpaperOpening);
  function syncWallpaperOpening() {
    if (!mounted || !wallpaperTarget) return;
    const showBackground = workbench.hasAttribute('data-workbench-show-tavern-background');
    // The native chat grows and moves with zoom. Its background must stay inside the frame.
    const frame=slot.getBoundingClientRect();
    const target=showBackground ? frame : wallpaperTarget.getBoundingClientRect();
    const opening=chatWallpaperOpening(workbench.getBoundingClientRect(),{
      left:Math.max(frame.left,target.left),right:Math.min(frame.right,target.right),
      top:Math.max(frame.top,target.top),bottom:Math.min(frame.bottom,target.bottom),
    });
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
  const messagesButton=find('[data-preview-messages]');
  let messagesOnly=false;
  function previewingChat(){
    return !mobile.active&&!find('[data-demo-page="home"][aria-pressed="true"]');
  }
  function canFocusMessages(){
    return isEdit&&!workLibrary.preview&&!tutorialReturn&&!mixPreview&&previewingChat();
  }
  const focusMessages=()=>messagesOnly&&canFocusMessages();
  messagesButton.onclick=()=>{
    positionTools.close();
    messagesOnly=!messagesOnly;
    updateLayout();
  };
  let positionFrame = '';
  function previewBounds(bounds,values) {
    if (!bounds) return bounds;
    const zoom=(!tutorialReturn||tutorialReturn.book) && (mobile.active || !mobilePreview || slot.dataset.width!=='phone') ? displayedZoom : 1;
    const next={...pan.rect(bounds,logicalPreviewWidth*displayedZoom),zoom};
    if(mobile.active&&isEdit&&!workLibrary.preview&&!tutorialReturn)next.regions=phoneView.mask();
    if(!mobile.active){
      next.viewport??=bounds;
      if(focusMessages())next.regions=MESSAGE_REGIONS;
    }
    if(desktopLane)next.desktopLane=desktopLane;
    return next;
  }
  function previewValues() { return mixPreview ?? workLibrary.preview?.work.overrides ?? draft.snapshot(); }
  function layoutPhonePreview(bounds) {
    mobilePreview?.layout(bounds && slot.dataset.width==='phone' ? pan.rect(bounds,logicalPreviewWidth*displayedZoom) : bounds,!!bounds && opened && mounted && !mobile.active && slot.dataset.width === 'phone',displayedZoom,focusMessages()?MESSAGE_REGIONS:undefined);
  }
  webSite?.sampleScene?.onLayout?.(updateLayout);
  function updateLayout() {
    if (!mounted) return;
    syncPreviewZoom();
    const {left,top,width,height} = slot.getBoundingClientRect();
    popupFitting.layout();
    const frame = [left,top,width,height].join('/');
    if (positionTools.dragging && frame !== positionFrame) positionTools.close();
    positionFrame = frame;
    positionTools.refresh();
    const readout = find('[data-preview-width]'), label = width > 0 ? Math.round(width)+' px' : '';
    if (readout.textContent !== label) readout.textContent = label;
    preview.layout(previewBounds({left,top,width,height},previewValues()));
    phoneView.layout({left,top,width,height},mobile.active&&opened&&isEdit&&!busy&&!workLibrary.preview&&(!tutorialReturn||tutorialReturn.tools),mobileZoom,selection);
    layoutPhonePreview({left,top,width,height});
    directoryFocus.sync();
    const pageGlassChanged = paint.layout(width,{left,top,width,height});
    syncWallpaperOpening();
    if (isArt(selection) || selection === topbarAppearanceObject ||
        pageGlassChanged && (pageObjects[selection]?.group === 'panel' || selection === 'homeRecentMaterial')) syncProperties();
  }
  function resetMetadataGroup(keys,resetPaths){
    const settings=avatarDraftValue('metadata');
    const grid=draft.get('messageGrid');
    if(grid&&keys.includes('region')){
      const id=selection==='metadataName'?'name':'timestamp';
      const role=settings?.mode==='separate'?metadataRole:'common';
      const next=resetGridOffset(grid,id,role);
      return next?()=>commitGroupReset('messageGrid',next):undefined;
    }
    if(grid)keys=keys.filter(k=>k!=='size');
    if(!settings)return;
    if(selection==='metadataScope')return settings.mode==='separate'?()=>finalizeMetadata({...settings,mode:'common'}):undefined;
    const role=settings.mode==='separate'?metadataRole:'common';
    const key={metadataName:'name',metadataTime:'time',metadataLayout:'layout'}[selection];
    const next=resetPaths(settings[role]?.[key],keys);
    if(next)return ()=>finalizeMetadata({...settings,[role]:{...settings[role],[key]:next}});
  }
  function commitGroupReset(key,value,extra={}){
    // Validate the assembled work before writing a single undo record.
    const changes={...extra,[key]:value};
    const overrides={...draft.snapshot({includePreview:false}),...changes};
    for(const id of Object.keys(changes))if(overrides[id]==null)delete overrides[id];
    const checked=normalizeWork({name:DEFAULT_WORK_NAME,overrides}).overrides;
    draft.commitChanges(Object.fromEntries(Object.keys(changes).map(id=>[id,checked[id]??null])));
    pendingColor=null;
    renderWork();
    syncProperties();
  }
  const refreshGroupResets=installGroupResets(find('[data-properties]'),()=>{
    if(!mounted||!isEdit||busy||workLibrary.preview||mixPreview||!selection)return;
    return {selection,item:objects[selection],get:key=>draft.get(key),commit:commitGroupReset,
      metadata:resetMetadataGroup,messageRole:selectedMessageRole(),statsRole:selectedStatsRole(),
      topbar:topbarAppearanceObject,reasoning:reasoningSection()};
  },error=>showNotice('未能重置，已保留原设置。'+error.message));
  function syncProperties() {
    syncLayerHeading();
    if(brush.active)brush.sync(brushSource());
    if (!mounted) return;
    directoryFocus.sync();
    const guidance=materialDockSlot?.querySelector('.dock-instruction');
    if(guidance){
      const area={avatarAttached:'跟随头像',avatarArt:'头像区',cardArt:'消息卡片',footerArt:'消息底部',reasoningArt:'思维链',sendArt:'输入区'}[selection]
        ?? (pageObjects[selection]?.group==='headArt'?'页面顶部':'');
      const instruction=dockEditable()&&area&&dockDestination(selection)?'点图添加到「'+area+'」':'选中装饰区后点图，或拖到预览。';
      if(guidance.textContent!==instruction)guidance.textContent=instruction;
    }
    avatarBackdropEditor.present(selection==='avatarBackdrop');bodySideEditor.present(selection==='bodySideOrnament');
    refreshGroupResets();
    if(mobile.active){
      const key=mobileDecorationGroup();
      const available=isEdit&&!workLibrary.preview&&hasDecorations(key);
      if(layers.active&&!available&&!hasDecorations(find('[data-layer-group]').value)){
        closeLayers();
        return presentEditor();
      }
      find('[data-mobile-panel=layers]').hidden=!layers.active&&!available;
    }
    if(workbench.dataset.guideObject!==selection)workbench.dataset.guideObject=selection;
    syncWorkStatus();
    if (fieldEffectPage && !usesSharedFields(fieldEffectPage))
      clearFieldEffect(`「${TAVERN_PAGES[fieldEffectPage].name}」页已独立设置，可以重新查看共用效果。`);
    fieldHelpForProperty.hidden=selection !== 'sharedFields';
    fieldEffectBox.hidden=selection !== 'sharedFields' || !responsive.matches;
    fieldEffectView.disabled=busy || !!workLibrary.preview;
    assetPanel.syncDrag();
    const historyLocked = busy || !!workLibrary.preview || !isEdit;
    find('[data-layout-launch]').disabled=historyLocked||(!!tutorialReturn&&!tutorialReturn.guide?.layout)||assetPanel.active||workLibrary.active||environment.active;
    for(const b of workbench.querySelectorAll("[data-mix-launch],[data-message-launch]"))b.disabled=find("[data-layout-launch]").disabled;
    undo.disabled = !!mixPreview || historyLocked || !draft.canUndo;
    redo.disabled = !!mixPreview || historyLocked || !draft.canRedo;

    positionTools.refresh();
    if(dockOnPc())syncPcLayerDock(assetPanel.active || environment.active || workLibrary.active);
    layers.present();
    syncFontChoices();
    if (!fontFeedbackQueued) {
      fontFeedbackQueued = true;
      queueMicrotask(syncFontFeedback);
    }
    popupFitting.present(opened && isEdit && selection==='commonPopup' && !mixPreview && !workLibrary.active && !assetPanel.active && !environment.active && !tutorialReturn,draft.current('commonPopup'));
    const item = objects[selection];
    const docksEnabled=opened&&mounted&&editorOn&&!historyLocked&&!assetPanel.active&&!workLibrary.active&&!environment.active&&!mixPreview&&!tutorialReturn;
    const dockText=docksEnabled&&
      (Object.hasOwn(textEditors,selection)||item?.group==='headWords');
    captions.leave(dockText?selection:null);
    const dockArt=docksEnabled&&
      (isArt(selection)||item?.group==='headArt');
    if(!dockArt)artDock.hide();
    if(!dockArt&&!dockText)quickDocks?.inline(null);
    if (!item) return;
    const editing = isEdit;
    const available = ['themeScrollbars','commonRange','commonCheck','commonRadio','commonFold','operationIcons','homeFrame','chatWallpaper','extensionManager','regexEditor','operationNotices','commonPopup'].includes(selection) || selection === 'sharedFields' || selection === 'sharedButtons' || selection === 'sharedDeleteButtons' || selection === 'sharedPanel' || selection === 'sharedText' || selection === 'sharedGlass' || selection==='chatWidth' || selection === 'metadataScope' || selection === 'metadataLayout' && !!paint.metadata.geometry(metadataRole,'header') || preview.available(selection);
    commonTools.present(objects[selection]?.controlKind||selection,editing&&!busy&&!workLibrary.preview);
    operationAppearance.present(selection,draft.current(selection),editing && !busy && !workLibrary.preview);
    const chosen = isArt(selection) ? artValue(selection,true) : selection === 'avatarText' ? avatarDraftValue('avatarDecor',true)?.text : draft.current(selection);
    reasoningEditor.present(reasoningSection(),draft.current('reasoningStyle'),editing && !busy,paint.reasoningImageStatus(),draft.current('reasoning'));
    reasoningActionsEditor.present(selection === 'reasoningActions',draft.current('reasoningActions'),editing && !busy,paint.reasoningActionIconStatus);
    swipeGroupEditor.present(selection === 'swipeGroup',draft.current('swipeGroup'),editing && !busy);
    swipeButtonsEditor.present(item.swipeSide,draft.current('swipeButtons'),editing && !busy,paint.swipeButtonIconStatus);
    swipeCounterEditor.present(selection === 'swipeCounter',draft.current('swipeCounter'),editing && !busy);
    messageButtonsEditor.present(selection === 'messageButtons',draft.current('messageButtons'),selectedMessageRole(),editing && !busy,paint.messageButtonIconStatus,draft.current('messageGrid'),messageRole);
    statsEditor.present(statsItem(),draft.current('nativeStats'),selectedStatsRole(),editing && !busy,draft.current('messageGrid'),statsRole);
    if (selection === 'body') bodyTextEditor.present(draft.current('bodyText'),draft.current('bodyPanel'),editing && !busy && !workLibrary.preview,draft.current('messageGrid'));
    const colorControl = colorSource[selection];
    if (colorControl) {
      const custom = !!chosen || pendingColor === selection;
      colorControl.mode.value = custom ? 'custom' : 'follow';
      colorControl.mode.disabled = !editing || busy || !!workLibrary.preview;
      colorControl.slot.hidden = !custom;
      if(selection==='body'){
        const enabled=!!draft.current('sharedText')?.autoInk;
        bodyColorMode.options[0].textContent=enabled?'跟随自动配色':'跟随当前酒馆主题';
        const dialogueFollows=enabled && !chosen && !draft.current('bodyText')?.inheritInlineInk;
        find('[data-body-dialogue-mode]').options[0].textContent=dialogueFollows?'跟随自动配色':'跟随当前酒馆主题';
        openInk.textContent='共用外观 · 自动文字配色'+(enabled?'已开启':'已关闭')+'  ›';
        openInk.disabled=colorControl.mode.disabled;
      }
    }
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
    if (shadow.activeElement !== hex) hex.value = pendingColor === selection && !chosen ? '' : current;
    if (editColor(current)) picker.value = current;
    const scope = find('[data-scope-message]');
    // Swipe controls can be briefly detached while moving between the native
    // host and the footer. A transient measurement must not move form rows.
    const sampleSwipe=webSite?.sampleScene && ['swipeLeft','swipeRight','swipeCounter','swipeGroup'].includes(selection);
    const singleReply=sampleSwipe&&webSite.sampleScene.singleReply;
    const missing=sampleSwipe?selection==='swipeCounter'&&draft.current('swipeCounter')?.latest==='hide':!available;
    const overview=selection==='music'?'在酒馆中使用音乐播放器需启用绘境插件。'
      :selection==='chatWallpaper'?'首页和聊天共用，与「消息卡片布局」中的壁纸同步。'
      :['metadataName','metadataTime','metadataLayout'].includes(selection)?
        (avatarDraftValue('metadata',true)?.mode==='separate'?'当前修改范围：'+(metadataRole==='user'?'仅用户':'仅 AI'):'当前修改范围：AI 和用户')
      :['commonRange','commonCheck','commonRadio','commonFold','sharedButtons','sharedDeleteButtons','sharedTitles','sharedPanel','sharedFields'].includes(selection)?
        '影响沿用这项共用设置的页面，单独设置的页面保留原样。'
      :selection==='homeRecentMaterial'?'用于首页的所有最近聊天卡片。':'';
    const message = overview || (singleReply&&selection==='swipeLeft'?'单条回复只有下一页。可到「消息卡片布局」切换到多页，预览上一页按钮。':missing ? (isArt(selection) && chosen?.layers?.length
      ? '预览中看不到所选装饰。请检查图层是否显示，以及装饰的位置。' : item.absent) : selection === 'body' ? '适用于这个作品的所有消息正文。'
      : selection === 'input' ? '输入框为空时显示，断线或出现特殊状态时，沿用酒馆自己的提示文案。' : '');
    scope.hidden = !message || (mobile.active && isArt(selection) && !chosen?.layers?.length);
    if (scope.textContent !== message) scope.textContent = message;
    if (['avatarArea','avatarPhoto','avatarFraming','avatarAttached'].includes(selection)) {
      const frame = selection === 'avatarAttached' ? floralFrame() : null;
      for (const button of attachmentControls) button.disabled = !editing || busy || (chosen?.layers?.length ?? 0) >= ART_LIMIT;
      floralFrameControls.hidden = !frame;
      find('[data-avatar-floral-visibility]').hidden = !frame;
      floralFrameVisible.value = frame?.visible === false ? 'off' : 'on';
      floralFrameVisible.disabled = floralFrameChoose.disabled = !editing || busy;
      floralFrameChoose.textContent = frame ? '更换相框图片' : '添加花窗相框';
      avatarEditors.present(selection,avatarDraftValue(['avatarFraming','avatarAttached'].includes(selection) ? 'avatarPhoto' : selection,true),avatarRole,editing && !busy,
        draft.current('avatarScale'),selection === 'avatarArea' ? avatarScaleReference() : 0,draft.get('avatarMaskAssets')?.images,draft.current('messageGrid'));
      status.textContent = '';
      if (selection !== 'avatarAttached') return;
    }
    if (['metadataScope','metadataName','metadataTime','metadataLayout'].includes(selection)) {
      metadataEditor.present(selection,avatarDraftValue('metadata',true),metadataRole,editing && !busy,!!draft.get('avatarScale'),avatarDraftValue('avatarDecor',true)?.text,draft.current('messageGrid'));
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
      for(const input of Object.values(petalStyle)){
        input.parentElement.hidden=currentWeather.kind!=='petals';
        input.disabled=weatherKind.disabled;
      }
      petalStyle.flowerMode.value=currentWeather.flowerMode??'mixed';
      petalStyle.opacity.value=currentWeather.opacity??100;
      petalStyle.opacity.nextElementSibling.textContent=petalStyle.opacity.value+'%';
      petalStyle.outline.value=currentWeather.outline===false?'off':'on';
      find('[data-wallpaper-petal-colors]').hidden=currentWeather.kind!=='petals';
      for(const [i,input] of petalColors.entries()){
        input.value=currentWeather.colors?.[i]??DEFAULT_PETAL_COLORS[i];
        input.disabled=weatherKind.disabled;
      }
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
        const character=item.page==='characters';
        if(toolbarMode.dataset.page!==item.page){
          toolbarMode.dataset.page=item.page;
          toolbarMode.innerHTML='<option value="">酒馆原样</option>'+Object.entries(drawerModes[item.page]).map(([mode,label])=>'<option value="'+mode+'">'+label+'</option>').join('');
        }
        find('[data-character-layout]').hidden=!character;
        find('[data-character-demo]').hidden=!webSite;
        find('[data-character-note]').textContent=draft.current('pageHeadContent')?.pages?.characters?'角色名、统计和收藏入口都会保留。':'可在角色页的顶部装饰区添加图片或文字。没有装饰时不留空位。';
        for(const field of workbench.querySelectorAll('[data-character-mode]')){
          field.value=draft.current('pageToolbars')?.[field.dataset.characterMode]??'';
          field.disabled=!editing||busy;
        }
        toolbarMode.value = draft.current('pageToolbars')?.[item.page] ?? '';
        toolbarMode.disabled = !editing || busy;
        find('[data-page-toolbar-label]').textContent=character?'列表样式':'排列方式';
        find('[data-page-toolbar-description]').textContent=drawerHints[item.page];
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
          if (item.group === 'headWords') headWords.present(layers,id,editing && !busy,item.page,headLayers(content,item.page));
          else headArtwork.present({layers,images:content?.images},id,editing && !busy,headLayerGeometry(item.page));
          if(dockArt){
            const layer=layers.find(t=>t.id===id);
            if(quickDocks.inline(layer&&'art'))artDock.hide();
            else artDock.show(find('[data-page-head-art-fields]'),layer);
          }
          if(item.group==='headWords')fitMobileCaption?.();
          if(dockText)captions.show(find('[data-page-head-words]'),selection,layers.find(t=>t.id===id),(patch,target=id,source)=>{
            headSelections.set(selection,target);
            const error=changeHeadLayers(all=>all.map(t=>t.id!==target?t:source?textStyle(t,source):{...t,...patch}));
            if(error)showNotice(error,true);
          },quickDocks.inline(id&&'text'));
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
      const local=draft.current('pageAppearance')?.[item.page]?.[item.group];
      const panel=item.group==='panel';
      const source=panel?pagePanelSource(local,entry?.material):local?.mode;
      const independent=panel && source==='custom';
      const displayed=independent?{...entry,independent:true,material:local?.inherit ? entry?.material??{mode:'glass',source:'shared'} : independentMaterial(entry?.material,sharedGlass)}:entry;
      const switched = pageAppearanceEditor.present(item,panel?{mode:source,inherit:local?.inherit,values:local?.mode==='custom'?local.values:draft.current('sharedPanel')}:local,editable,
        usesPageGlass(entry?.material,sharedGlass),draft.current('pageAppearance')?.settings?.fieldShadow?.values?.shadow,
        draft.current('sharedPanel'),draft.current('commonControls')?.[item.group]??(pageSharedAppearanceKey(item.group)?draft.current(pageSharedAppearanceKey(item.group)):undefined));
      pageSurfacesEditor.present(item.group,displayed,surfaces?.images,sharedGlass,editable,switched,paint.pageLiquidAllowed());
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
    if(selection==='music'){presentMusic(draft.current('music'),editing&&!busy&&!workLibrary.preview,pendingMusicPlace,draft.current('topbarIsland'));status.textContent='';return;}
    if (selection === 'homeRecentMaterial') {
      recentStyleEditor.present(draft.current('homeRecentStyle'),editing && !busy && !workLibrary.preview,usesPageGlass(chosen,draft.current('sharedGlass')));
      recentGlassEditor.present(draft.current('sharedGlass'),chosen,editing && !busy,false,paint.pageLiquidAllowed());
      status.textContent = '';
      return;
    }
    if (selection === 'sharedPanel' || selection === 'sendFrame') {
      glassEditor.present(draft.current('sharedGlass'),draft.current('sendMaterial'),editing && !busy);
    }
    if (selection === 'sharedFields') {
      sharedFieldsEditor.present(chosen,editing && !busy);
      status.textContent = '';
      return;
    }
    if(objects[selection]?.controlKind||selection==='operationIcons'||selection==='themeScrollbars'){status.textContent='';return;}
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
    if (['extensionManager','regexEditor','operationNotices','commonPopup'].includes(selection)) {
      status.textContent = '';
      return;
    }
    if (selection === 'sharedPanel') {
      const materials=Object.values(draft.current('pageSurfaces')?.pages??{})
        .filter(page=>usesPageGlass(page.material,draft.current('sharedGlass'))).map(page=>page.material.source);
      const regular=![ 'liquid','frosted','paper' ].includes(draft.current('sharedGlass')?.type);
      find('[data-regular-background]').hidden=!regular;
      sharedPanelEditor.present(chosen,editing && !busy,regular?materials:[],draft.current('baseTone'));
      status.textContent = '';
      return;
    }
    if (selection === 'sharedText') {
      sharedTextEditor.present(chosen,editing && !busy,false,previewValues());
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
      if (selection === 'avatarArt'||selection==='avatarAttached') options.uploadAndInsert = true;
      brush.sync(brushSource());
      artEditor.present(display,selectedArtwork[selection],editing && !busy,artGeometry(selection),options);
      if(dockArt){
        const layer=display?.layers.find(t=>t.id===selectedArtwork[selection]);
        if(quickDocks.inline(layer&&'art'))artDock.hide();
        else artDock.show(find('[data-send-art-fields]'),layer);
      }
      status.textContent = '';
      return;
    }
    if (Object.hasOwn(textEditors,selection)) {
      syncTextSelection(chosen);
      textEditors[selection].present(chosen,selectedText[selection],editing && !busy);
      fitMobileCaption?.();
      if(dockText)captions.show(find(selection==='avatarText'?'[data-avatar-text-fields]':'[data-footer-text-fields]'),
        selection,chosen?.find(t=>t.id===selectedText[selection]),textEditors[selection].style,quickDocks.inline(selectedText[selection]&&'text'));
      status.textContent = '';
      return;
    }
    if (selection === 'sharedGlass') {
      status.textContent = '';
      return;
    }
    if (selection === 'chatWidth') {
      pcPanelLayout.value = draft.current('pcPanelLayout') ?? PC_PANEL_SIDES;
      pcPanelLayout.disabled = !editing || busy || !!workLibrary.preview;
    }
    if (selection === 'chatWidth' || selection === 'cardLayout') {
      chatLayoutEditor.present(draft.current('chatWidth'),draft.current('cardLayout'),editing && !busy,draft.current('messageGrid'));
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
      showIconAppearance(draft.current("iconAppearance")?.[selection],editing&&!busy&&!workLibrary.preview,artworkKind(chosenIcon)==="image",!!top);
      const asset = chosenIcon && (chosenIcon.kind === 'icon' ? BUILTIN_ICONS[chosenIcon.id] : icons.images[chosenIcon.id]);
      const replacing = !!chosenIcon || pendingIcon === selection;
      find('[data-send-icon-current]').textContent = asset ? '当前素材：'+asset.name : '选定素材前继续显示酒馆图标。';
      find('[data-send-icon-replacement]').hidden = !replacing;
      find('[data-icon-mode-label]').textContent = top ? '图标' : '外观样式';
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
    status.textContent = item.storesColor ? ''
      : chosen?.enabled ? '' : '沿用酒馆提示';
  }
  // Keep one set of controls and its drag state across editors and viewport changes.
  const positionPanel = find('[data-canvas-position]');
  const positionAnchor = document.createComment('canvas position');
  positionPanel.before(positionAnchor);
  const sharedAvatarNotice=document.createElement('p');
  sharedAvatarNotice.className='subtle';
  sharedAvatarNotice.dataset.sharedAvatarPlacementNote='';
  sharedAvatarNotice.setAttribute('role','status');
  sharedAvatarNotice.textContent='头像区较紧，文字可能未显示完整。可移动文字或调高头像区。';
  sharedAvatarNotice.hidden=true;
  positionPanel.querySelector('legend').after(sharedAvatarNotice);
  function syncSharedAvatarPlacementNotice(){sharedAvatarNotice.hidden=selection!=='avatarText'||!clippedSharedAvatar||selectedText.avatarText!==clippedSharedAvatar;}
  function placePositionPanel(item) {
    syncSharedAvatarPlacementNotice();

    const area = {avatarBackdrop:'头像区背景',avatarArt:'头像区',avatarText:'头像区',avatarAttached:'头像',cardArt:'消息卡片',
      reasoningArt:'思维链',footerArt:'消息底部',footerText:'消息底部',sendArt:'输入区'}[selection] ?? (isHeadLayerGroup(item.group)?'装饰区':'');
    const label=area?'素材位置 · '+area:'素材位置';
    const legend=positionPanel.querySelector('legend');
    if(legend.textContent!==label)legend.textContent=label;
    let anchor = positionAnchor;
    const artwork = item.group === 'headArt' ? '[data-page-head-art-fields]' :
      isArt(selection) ? '[data-send-art-fields]' : null;
    if (artwork) anchor = find(artwork+' [data-art-source]');
    else {
      const pane = item.group === 'headWords' ? '[data-page-head-words]' :
        selection === 'avatarText' ? '[data-avatar-text-fields]' : selection==='footerText'?'[data-footer-text-fields]':null;
      if (pane) anchor = find(pane+' .art-layer-list').closest('fieldset');
    }
    if (anchor.nextSibling !== positionPanel) anchor.after(positionPanel);
  }
  function presentEditor(node) {
    const help = find('[data-preview-mode-help]');
    const modeDescription = workLibrary.preview ? '正在临时预览作品。' : isEdit ? '' : '可直接操作酒馆。';
    help.hidden=!modeDescription;
    if (help.textContent !== modeDescription) help.textContent = modeDescription;
    workbench.querySelectorAll('button[data-mode]').forEach(button => button.setAttribute('aria-pressed',String((button.dataset.mode === 'edit') === isEdit)));
    for (const choice of choices) {
      if (choice.dataset.object === selection) choice.setAttribute('aria-current','location');
      else choice.removeAttribute('aria-current');
    }
    const item = objects[selection];
    const auxiliary = assetPanel.active || environment.active || workLibrary.active;
    syncPcLayerDock(auxiliary);
    const alternatePanel = auxiliary || (layers.active&&!dockOnPc());
    find('[data-no-selection]').hidden = !!item || alternatePanel;
    find('[data-properties]').hidden = !item || alternatePanel;
    sharedReturn.hidden = sharedReturnTarget!=='body' || selection!=='sharedText' || !isEdit || busy;
    if (!sharedReturn.hidden) sharedReturn.textContent='返回正文排版';
    if(!item)directoryIndex.render(null);
    if (item) {
      find('[data-property-crumb]').textContent = item.section;
      find('[data-property-heading]').textContent = item.name;
      directoryIndex.render(selection);
      placePositionPanel(item);
      find('[data-field-heading]').textContent = item.field;
      find('[data-field-heading]').hidden = !item.field || selection === 'body' || selection === 'gear' ||
        (responsive.matches && (selection === 'sendTools' || Object.hasOwn(SEND_BUTTONS,selection)));
      const bodyColor = selection === 'body';
      const colorSlot = colorSource[selection]?.slot ?? find('[data-standard-color-slot]');
      if (colorField.parentNode !== colorSlot) {
        // Body and dialogue share the same swatch + HEX layout. Other editors
        // keep their usual three separate cells and the same input listeners.
        if (bodyColor) {
          bodyColorPair.append(picker,hex);
          colorField.append(bodyColorPair);
        } else if (bodyColorPair.parentNode) bodyColorPair.replaceWith(picker,hex);
        colorSlot.prepend(colorField);
      }
      colorField.querySelector('span').textContent = colorSource[selection] ? '色号' : '颜色';
      colorField.hidden = !item.storesColor;
      find('[data-music-editor]').hidden=selection!=='music';
      find('[data-home-native]').hidden = !item.homeNative;
      if (!['avatarArea','avatarPhoto','avatarFraming','avatarAttached'].includes(selection)) avatarEditors.hide();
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
      find('[data-shared-glass]').hidden = selection !== 'sharedPanel';
      find('[data-send-art-fields]').hidden = !isArt(selection);
      find('[data-chat-layout]').hidden = selection !== 'chatWidth';
      find('[data-pc-panel-settings]').hidden = selection !== 'chatWidth' || !responsive.matches;
      find('[data-card-layout]').hidden = selection !== 'cardLayout';
      find('[data-body-text-fields]').hidden = selection !== 'body';
      find('[data-footer-text-fields]').hidden = selection !== 'footerText';
      find('[data-avatar-text-fields]').hidden = selection !== 'avatarText';
      find('[data-metadata-scope]').hidden = selection !== 'metadataScope';
      find('[data-metadata-item]').hidden = !['metadataName','metadataTime'].includes(selection);
      find('[data-metadata-layout]').hidden = selection !== 'metadataLayout';
      find('[data-send-tool-fields]').hidden = selection !== 'sendTools';
      find('[data-send-icon-fields]').hidden = !isIconObject(selection);
      picker.setAttribute('aria-label','选择'+item.field);
      hex.setAttribute('aria-label',item.field+' HEX');
    }
    if (isArt(selection)) syncArtSelection();
    if (Object.hasOwn(textEditors,selection)) syncTextSelection(selection === 'avatarText' ? avatarDraftValue('avatarDecor',true)?.text : draft.current('footerText'));
    syncLibraryProtection();
    preview.mobileLayout(mobile.active);
    if(mobile.active){
      phoneView.sync(isEdit,insertTarget(),busy||!!workLibrary.preview);
      if(!isEdit&&!workbench.hasAttribute('data-book-lesson')&&['add','view'].includes(mobile.section))mobile.show('directory');
      updateLayout();
    }
    avatarJump.hidden=!['avatarPhoto','avatarFraming','avatarAttached','avatarArea'].includes(selection) || (mobile.active && selection==='avatarAttached');
    avatarJump.textContent=selection==='avatarArea'?'返回头像尺寸与位置':'调整头像区高度与缩放 →';
    preview.present(isEdit && !workLibrary.preview,selection,node);
    mobilePreview?.present(isEdit && !workLibrary.preview,selection);
    syncProperties();
  }
  sharedReturn.onclick=()=>{
    if (!sharedReturn.hidden && sharedReturnTarget) openDirectorySetting(sharedReturnTarget);
  };
  function selectObject(id,node,{focusHeading=true,fromSharedEntry,keepLayers=false,keepLayerPanel=false,reasoningBackdropSelected=false,musicPlace}={}) {
    if(pageObjects[id]?.group==='glass')id=pageObjectId(pageObjects[id].page,'panel');
    if(id==='sharedGlass')id='sharedPanel';
    const wordId=node?.dataset.huijingV2AvatarTextId??node?.dataset.huijingV2FooterTextId??node?.dataset.huijingV2PageHeadWord;
    if(wordId&&captions.paint(id,wordId))return;
    if(brush.paint(id,node?.dataset.huijingArtLayer))return;
    directoryFocus.clear();
    if(!keepLayers)layerSelection=undefined;
    sharedReturnTarget=fromSharedEntry;
    const objectChanged = id !== selection;
    reasoningBackgroundPicked=id==='reasoning'&&reasoningBackdropSelected;
    if(dockOnPc()){manualGroup=undefined;collapsed=false;}
    if(objectChanged && isIconObject(selection))draft.cancelPreview('iconAppearance');
    if (objectChanged && selection === 'sharedFields') clearFieldEffect();
    workLibrary.close();
    positionTools.close();
    environment.close();
    if(!keepLayerPanel)closeLayers();
    assetPanel.close();
    artCrop.close();
    const avatarChoice = ['avatarPhoto','avatarFraming','avatarAttached'].includes(id);
    const nextAvatarRole = avatarChoice && node ? node.closest('.mes')?.getAttribute('is_user') === 'true' ? 'user' : 'ai' : avatarRole;
    if ((id !== selection || nextAvatarRole !== avatarRole) && ['avatarPhoto','avatarFraming','avatarAttached'].includes(selection) &&
        avatarDraftValue('avatarPhoto',true) !== avatarDraftValue('avatarPhoto')) {
      cancelAvatarPreview('avatarPhoto');
      renderWork();
    }
    if (id !== selection) {
      pendingIcon = '';
      pendingColor = '';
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
      if (selection === 'homeRecentMaterial' && (draft.current(selection) !== draft.get(selection) || draft.current('homeRecentStyle')!==draft.get('homeRecentStyle'))) {
        draft.cancelPreview('homeRecentStyle');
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
    pendingMusicPlace=musicPlace;
    if(id && responsive.matches)adaptivePane?.show?.('properties');
    // A page drawer can cover the home scene even when its tab is still pressed.
    if(webSite&&!node&&pageObjects[id]?.page==='home')find('[data-demo-page="home"]')?.click();
    if(mobile.active&&!tutorialReturn&&!node){
      const section=objects[id]?.section||'';
      if(section.startsWith('聊天'))phoneView.scene('chat');
      else if(section.startsWith('首页')||id.startsWith('page:home:'))phoneView.scene('home');
    }
    if(responsive.matches && id && !tutorialReturn){
      const entry=choices.find(item=>item.dataset.object===id);
      if(entry?.hidden && tutorialSearch.value){
        tutorialSearch.value='';
        tutorialSearch.dispatchEvent(new view.Event('input',{bubbles:true}));
      }
      revealDirectory(directoryIndex.target(entry));
    }
    if(!keepLayerPanel)mobile.show('inspector',false,{resetScroll:objectChanged});
    if (avatarChoice) avatarRole = nextAvatarRole;
    if (id === 'messageButtons' && node) messageRole = node.closest('.mes')?.getAttribute('is_user') === 'true' ? 'user' : 'ai';
    if (objects[id]?.stat && node) statsRole = node.closest('.mes')?.getAttribute('is_user') === 'true' ? 'user' : 'ai';
    if (['metadataName','metadataTime'].includes(id) && node) metadataRole = node.closest('.mes')?.getAttribute('is_user') === 'true' ? 'user' : 'ai';
    if (isArt(id) && node?.dataset.huijingArtLayer) selectedArtwork[id] = node.dataset.huijingArtLayer;
    if (isHeadLayerGroup(pageObjects[id]?.group) && (wordId || node?.dataset.huijingArtLayer))
      headSelections.set(id,wordId ?? node.dataset.huijingArtLayer);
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
    recentStyleEditor.reset();
    bodyTextEditor.reset();
    footerTextEditor.reset();
    textEditors.avatarText.reset();
    for (const field of sendTools) field.removeAttribute('aria-invalid');
    presentEditor(node);
    if(id==='music'&&!node&&!musicPlace)previewMusicPlace(draft.get('music')?.place);
    if(objectChanged && dockOnPc()){
      find('[data-properties]').scrollTop=0;
      const current=layerPanel.querySelector('[data-current-layer]');
      if(current && !layerPanel.hidden){
        const row=current.getBoundingClientRect(),area=layerPanel.getBoundingClientRect();
        if(row.top<area.top||row.bottom>area.bottom)layerPanel.scrollTop+=row.top-area.top-area.height/2+row.height/2;
      }
    }
    if (id === 'reasoningActions' && node && dockOnPc()) {
      const action=Object.keys(REASONING_ACTIONS).find(key=>node.classList.contains(REASONING_ACTIONS[key].className));
      const section=action && find('[data-reasoning-action-section="'+action+'"]');
      if(section){
        const pane=find('[data-properties]');
        pane.scrollTop+=section.getBoundingClientRect().top-pane.getBoundingClientRect().top-8;
      }
    }
    if(webSite?.sampleScene && !node && ['swipeLeft','swipeRight','swipeCounter','swipeGroup'].includes(id)){
      webSite.sampleScene.revealSwipe(id);
      if(mobile.active)updateLayout();
      positionLatestSwipe(id);
    }
    if (objectChanged && mobile.active && (avatarChoice || id === 'avatarArea' || inAvatar(id))) {
      view.requestAnimationFrame(()=>{
        if (!opened || !mounted || !mobile.active || !isEdit || selection !== id) return;
        const card=node?.closest(CHAT_CARD) || preview.targetFor(id)?.closest(CHAT_CARD) || preview.targetFor('avatarPhoto')?.closest(CHAT_CARD);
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
    if (colorSource[selection]) pendingColor = '';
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
  function commitArt(next,id,tracking=false,{order,copied,override,lightAvatar=false,section=selection}={}) {
    if (inAvatar(section)) {
      const current = avatarDraftValue('avatarDecor'), scaled = !!draft.get('avatarScale');
      const layers = next?.layers ?? [];
      let decor;
      if (section === 'avatarAttached') {
        const attached = updateAttached(current?.attached,[...layers,...current?.attached?.layers.filter(isFloralFrame) ?? []],scaled,order,copied,override);
        decor = normalizeAvatarDecor(reconcileAvatarLayerStack(current,{...current,attached}),scaled);
        if (!decor.order.length && !decor.attached) decor = null;
      } else decor = updateAvatarDecor(current,'art',layers,scaled);
      commitAvatarDecor(decor,tracking,next?.images);
    } else {
      validateImageBudget(section,next);
      if (tracking) draft.preview(section,next);
      else draft.commit(section,next);
    }
    selectedArtwork[section] = id;
    if(lightAvatar)renderOnlyAvatarArt();else renderWork();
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
  function commitHeadContent(next,tracking=false,fontRefs) {
    validateImageBudget('pageHeadContent',next);
    if (tracking) draft.preview('pageHeadContent',next);
    else draft.commitChanges({pageHeadContent:next,...fontRefs&&{fontRefs}});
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
  const desktopDoc = find('.workbench-document');
  const desktopDocAnchor = document.createComment('文件标题原位');
  desktopDoc.before(desktopDocAnchor);
  function syncSharedPcPositions() {

    const pc=responsive.matches;
    const history=find('[data-pc-shared-history]'), previewBar=find('.preview-bar');
    const save=find('[data-save]'), themeExportButton=find('[data-export-theme]');

    const desktopMode=find('[data-width="desktop"]'),phoneMode=find('[data-width="phone"]');
    history.hidden=!pc;
    const focus=find('[data-directory-focus]');
    if(pc){
      const help=find('[data-preview-mode-help]');
      if(focus.nextElementSibling!==help)help.before(focus);
    }else if(focus.previousElementSibling!==find('[data-scenes]'))find('[data-scenes]').after(focus);

    previewBar.toggleAttribute('data-butterfly-row',pc);
    if (!pc) {
      desktopDocAnchor.after(desktopDoc);
      desktopMode.textContent='桌面';
      phoneMode.textContent=mobilePreview ? '手机预览' : '模拟手机宽度';
      return;
    }
    const zoom=find('.preview-zoom');
    if(undo.parentNode!==history){zoom.before(history);history.append(undo,redo);}
    if(desktopDoc.parentNode!==previewBar)previewBar.prepend(desktopDoc);
    if(themeExportButton.parentNode!==save.parentNode)save.after(themeExportButton);
    desktopMode.textContent='PC';
    phoneMode.textContent='移动';
    phoneMode.title=mobilePreview?'手机预览':'模拟手机宽度';

  }
  function syncViewport() {
    launcher.disabled = busy;
    workbench.hidden = !opened;
    mobile.sync(opened);
    syncSharedPcPositions();
    if(mobile.active&&workLibrary.active)mobile.show('library');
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
    if (mobile.active && layerPanel.hasAttribute('data-docked'))syncPcLayerDock(false);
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
    directoryIndex.target(choices.find(button => button.dataset.object === selection) ?? choices[0]).focus({preventScroll:true});
  }
  function close() {
    if (!opened) return;
    find('.layout-directory')?.close();

    mixer.finish();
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
    directoryFocus.clear();
    preview.stop();
    messagesOnly=false;phoneView.hide();pan.reset();mobileZoom=1;
    popupFitting.present(false);
    captions.leave(null);
    artDock.hide();
    quickDocks?.inline(null);
    mounted = opened = false;
    stopWallpaperOpening();
    workbench.hidden = true;
    mobile.sync(false);
    renderWork();
    if (!launcher.disabled) environment.focusEntry();
  }

  function renderWork() {
    const previewing = opened && mounted;
    if(previewing)syncPreviewZoom();
    const bounds = previewing ? slot.getBoundingClientRect() : undefined;
    if (previewing || works.applied) quick?.setWorkbenchActive(true);
    const values = previewing ? previewValues() : works.applied?.overrides;
    for(const button of workbench.querySelectorAll('[data-preview-tone]')){
      const light=values?.baseTone==='light';
      button.textContent=light?'深底':'浅底';
      button.title='切换为'+(light?'深色':'浅色')+'作品，配色随主题导出';
      button.setAttribute('aria-label',button.title);
    }
    if (previewing) preview.layout(previewBounds(bounds,values));
    layoutPhonePreview(bounds);
    mobilePreview?.render(values);
    paint.render(values,bounds?.width ?? 0,bounds);
    paint.layout();
    if (!previewing && !works.applied) quick?.setWorkbenchActive(false);
    stop.hidden = !works.applied;
    syncEnvironment();
  }
  const effectiveWorkName = ()=>workName.value.trim() || DEFAULT_WORK_NAME;
  function workSnapshot(options) {
    return normalizeWork({name:effectiveWorkName(),overrides:draft.snapshot(options)});
  }
  function loadDraft(work) {
    dockSelection=manualGroup=undefined;collapsed=hadDecorations=false;
    clearFieldEffect();
    sharedReturnTarget=undefined;
    const snapshot = work ?? newWork();
    avatarMoveGroup = layerSelection = undefined;
    draft = createSampleDraft(snapshot.overrides,id=>fontChoices[id]);
    pendingColor = '';
    reasoningActionsEditor.clear();
    brush.cancel();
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
    recentStyleEditor.reset();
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
      if (opened && !tutorialReturn) showNotice('未能自动保留草稿。'+error.message);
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
      // A fresh work has defaults in memory but no stored checkpoint yet.
      const previous=works.resume ? recoveredDraft?.overrides ?? {} : {};
      const keys=new Set([...Object.keys(previous),...Object.keys(overrides)]);
      const changes=Object.fromEntries([...keys].filter(key=>previous[key] !== overrides[key])
        .map(key=>[key,overrides[key] ?? null]));
      const changedName=works.resume && latest.name === recoveredDraft?.name ? null : latest.name;
      if (changedName || Object.keys(changes).length) {
        const resume={name:latest.name,overrides};
        const result=await workStorage.writeRecovery(works.recoveryId ?? null,changedName,changes,{
          updated:works.recoveryUpdated,branch:works.branch,work:resume,editing:works.editing,
          baseline:editingBaseline,dirty:recoveryCandidate(),
        });
        if(result.branch&&!works.branch)showNotice('另一窗口有修改，草稿已分开保存',true,true);
        works={...works,recoveryUpdated:result.updated,branch:result.branch,resume};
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
    if(nameDisplay && nameDisplay.textContent!==effectiveWorkName())nameDisplay.textContent=effectiveWorkName();
    const dirty = !tutorialReturn && hasUnsavedWork();
    const savedLabel = mobile.active ? '已保存' : '已保存「'+editingBaseline.name+'」。';
    const text = tutorialReturn ? '教程练习' : dirty ? '有未保存的修改' : baselineSaved ? savedLabel :
      editingBaseline.name === DEFAULT_WORK_NAME && sameWorkValue(editingBaseline.overrides,newWork().overrides) ? '尚未保存作品' : mobile.active ? '草稿' : '暂无未保存的修改';
    if (saveState.textContent !== text) saveState.textContent = text;
    saveState.toggleAttribute('data-unsaved',dirty);
    saveState.toggleAttribute('data-tutorial-status',!!tutorialReturn);
    saveButton.toggleAttribute('data-mobile-dirty',dirty);
    if (!busy && !tutorialReturn) queueRecovery();
  }
  function recoveryCandidate() {
    return hasUnsavedWork() || !baselineSaved &&
      (effectiveWorkName() !== DEFAULT_WORK_NAME || !sameWorkValue(editingBaseline.overrides,newWork().overrides));
  }
  function chooseDraftTransition(destination) {
    const id=works.recoveryId ?? null;
    const transition=choice=>({id,choice});
    if (!recoveryCandidate()) return Promise.resolve(transition('discard'));
    if (dialog.open) return Promise.resolve(null);
    find('[data-discard-description]').textContent='继续'+destination+'前，可把「'+effectiveWorkName()+
      '」保留在作品库的「恢复草稿」。已保存的作品不受影响。';
    dialog.returnValue='stay';
    return new Promise(resolve=>{
      dialog.addEventListener('close',()=>{
        const choice=dialog.returnValue;
        resolve(choice==='keep'||choice==='discard' ? transition(choice) : null);
      },{once:true});
      dialog.showModal();
    });
  }
  async function prepareDraftTransition(transition) {
    if (transition.choice==='keep') await persistRecovery();
    else await drainRecovery();
    transition.updated=works.recoveryUpdated;transition.branch=works.branch;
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
    } catch (error) { showNotice('未能保留草稿。请重试。'+error.message); }
    finally { setBusy(false); }
  }
  async function saveToLibrary(copy=false) {
    if (busy || dialog.open || saveDialog.open || workLibrary.preview || tutorialReturn) return null;
    positionTools.close();
    assetPanel.close();
    if (!copy) workLibrary.close();
    const source = copy ? null : works.editing;
    const currentName=effectiveWorkName();
    const name=await nameForSave({name:currentName,existing:!!source,copy,untitled:currentName===DEFAULT_WORK_NAME});
    if (!name || !opened || busy || tutorialReturn) return null;
    setBusy(true);
    showNotice('正在保存作品…');
    try {
      await drainRecovery();
      const work = {...workSnapshot({includePreview:false}),name};
      const result = await workStorage.saveCurrent(work,source,{id:works.recoveryId ?? null,updated:works.recoveryUpdated,branch:works.branch});
      works = result.state;
      editingBaseline = works.baseline;
      baselineSaved = true;
      workName.value = result.entry.name;
      rememberRecovery();
      if(result.conflict)showNotice('原作已更新或移除，已另存副本',true,true);
      else showNotice(mobile.active?'已保存到作品库。':'',true);
      return result.entry;
    } catch (error) {
      showNotice('作品未保存，当前修改已保留。'+error.message);
      return null;
    } finally { setBusy(false); }
  }
  function setBusy(value) {
    busy = value;
    if (value) { positionTools.close();artCrop.close(); }
    if(mobile.active){
      phoneView.sync(isEdit,insertTarget(),busy||!!workLibrary.preview);
      updateLayout();
    }
    launcher.disabled = busy;
    stop.disabled = busy;
    workbench.querySelector('.columns').inert = busy || !!tutorialReturn?.orientation;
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
    const report = external ? text=>reportClosed(text) : showNotice;
    let work, applied = false;
    try { if (!external) work = workSnapshot(); }
    catch (error) { report(error.message); return; }
    setBusy(true);
    const pendingMessage = {apply:'正在应用到酒馆…',stop:'正在停用绘境美化…',enable:'正在启用上次美化…'}[action];
    report(pendingMessage);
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
    } catch (error) { report('操作失败，原状态已保留。'+error.message); }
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
      showNotice('已导出可编辑工程。',true);
    } catch (error) { showNotice('导出失败。'+error.message); }
  }
  async function importWork(file) {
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
        else await verifyWorkImages(section === 'bodyPanel' ? work.overrides.bodyPanel?.artwork : work.overrides[section],{external:true});
      }
    } catch (error) {
      work = null;
      showNotice('导入失败。'+error.message);
    }
    finally { setBusy(false); }
    if (!work || !opened || tutorialReturn) return;
    const transition=await chooseDraftTransition('导入作品');
    if (!transition || !opened || busy || tutorialReturn) return;
    setBusy(true);
    try {
      await prepareDraftTransition(transition);
      works = await workStorage.write('start',work,transition);
      loadDraft(work);
      editingBaseline = works.baseline;
      baselineSaved = false;
      rememberRecovery();
      renderWork();
      presentEditor();
      showNotice('已导入「'+work.name+'」，可继续编辑。',true);
    } catch (error) { showNotice('导入失败。'+error.message); }
    finally { setBusy(false); }
  }

  let settingsPanel,libraryPanel;
  function captureMobilePanel(){
    if(!mobile.active)return;
    const section=mobile.section;
    const pane=find(section==='directory'?'.directory':section==='view'||section==='add'?'.phone-options':'.inspector');
    return {section,chapter:mobile.chapter,group:find('[data-layer-group]').value,pane,top:pane.scrollTop};
  }
  function restoreMobilePanel(previous){
    if(previous.section==='layers') openLayers(previous.group,find('[data-mobile-panel=layers]'));
    else mobile.show(previous.section);
    if(previous.section==='directory'&&!workbench.hasAttribute('data-mobile-directory-search-open')) mobile.navigate(previous.chapter);
    previous.pane.scrollTop=previous.top;
  }
  function closeWorkbenchSettings(restore) {
    environment.close(restore);
    const previous=restore && mobile.active && settingsPanel;
    settingsPanel=undefined;
    presentEditor();
    if(previous)restoreMobilePanel(previous);
  }
  const environment = createWorkbenchEnvironment(document,shadow,{
    materialScopes:!!webSite,
    editorEnabled:()=>editorOn,
    quickOpen:inTavern?control=>quick?.open(control):null,
    open:openWorkbench,
    stop:()=>write('stop'),
    onBackgroundChange:syncWallpaperOpening,
    onScrollbarStyle:css=>mobilePreview?.setScrollbarStyle?.(css),
    onSnapChange(snap) { find('[data-preview-snap]')?.setAttribute('aria-pressed',String(snap)); },
    settingsAnchor:control=>mobile.actionAnchor(control),
    onClose:closeWorkbenchSettings,
  });
  const directoryIndex=installDesktopDirectory(find('.tree'),responsive,find('[data-properties]'),directory=>
    attachDirectorySearch(directory,layoutSettings,item=>{
      if(item.mode)mixer.open(false,item);
      else mixer.openGrid(item);
    }),openDirectorySetting);
  const workLibrary = createWorkLibrary(document,shadow,{
    canApply:inTavern,storage:workStorage.library,materialLinks:!!webSite,
    currentWork:()=>workSnapshot({includePreview:false}),
    requestName:(name,copy)=>nameForSave({name,copy,heading:copy?'复制作品':'重命名作品'}),
    async rename(entry,name) {
      const current=works.editing?.id===entry.id&&works.editing.revision===entry.revision;
      if(current)await persistRecovery();
      const saved=await workStorage.library.rename(entry,name);
      if(current && works.editing?.id===entry.id && works.editing.revision===entry.revision){
        const inherited=effectiveWorkName()===entry.name;
        editingBaseline={...editingBaseline,name:saved.name};
        works={...works,editing:{id:saved.id,revision:saved.revision},baseline:editingBaseline};
        if(inherited)workName.value=saved.name;
        syncWorkStatus();
      }
      return saved;
    },
    onClose(restore){
      const previous=libraryPanel;
      libraryPanel=undefined;
      if(restore && mobile.active && previous)restoreMobilePanel(previous);
      else if(mobile.section==='library')mobile.show('directory');
    },
    currentDraft:()=>opened && recoveryCandidate() ? {id:works.branch,name:effectiveWorkName(),updated:works.recoveryUpdated} : null,
    removeDraft:workStorage.removeDraft,
    useDraft:(entry,active)=>useLibraryWork('recover',{name:entry.name},entry,active),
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
      const reasoningValue = input.dataset.reasoningValue;
      if (reasoningValue === 'background.focalX' || reasoningValue === 'background.focalY') return 50;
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
      if (input.closest('[data-avatar-framing]')) {
        if (key==='x'||key==='y') return 50;
        if (key==='fadeStart') return 40;
      }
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
        if(layers.active){closeLayers();presentEditor()}
        else if(hasDecorations(mobileDecorationGroup())) openLayers(mobileDecorationGroup(),control);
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
  const avatarJump=document.createElement('button');
  avatarJump.type='button';
  avatarJump.dataset.avatarJump='';
  avatarJump.hidden=true;
  find('.object-options').after(avatarJump);
  avatarJump.onclick=()=>selectObject(selection==='avatarArea'?'avatarPhoto':'avatarArea');
  function mobileDecorationGroup(){
    // A page's ordinary fields and the reasoning toggle don't own its decorations.
    if(selection?.startsWith('page:'))return decorationGroup(selection);
    if(selection==='reasoning')return reasoningBackgroundAsset()?'reasoningArt':'';
    if(selection==='reasoningActions')return '';
    return relatedLayers(selection,'');
  }
  function insertTarget(){
    if(selection==='reasoning')return null;
    const group=mobileDecorationGroup();
    if(!group)return null;
    let art=group,text;
    if(group.startsWith('head:')){
      const base='page:'+group.slice(5)+':';
      art=base+'headArt';text=base+'headWords';
    }else if(group==='avatarDecor'){
      art=['avatarAttached','avatarFraming'].includes(selection)?'avatarAttached':'avatarArt';
      if(art==='avatarArt')text='avatarText';
    }else if(['footerText','footerArt'].includes(group)){
      art='footerArt';text='footerText';
    }
    if(!objects[art])return null;
    const music=group.startsWith('head:')?group:null;
    const existing=draft.get('music');
    return {art,music,musicLabel:!existing?'音乐播放器':existing.place===group?'编辑播放器':'移动播放器',text:objects[text]?text:null,label:art==='avatarAttached'?'跟随头像的装饰':layerGroups[group].split(' / ')[0]+(group.startsWith('head:')?'顶部':'')};
  }
  const phoneView=mobileView(shadow,{
    change(){updateLayout()},
    scale(step){
      if(!step)pan.reset();
      mobileZoom=step?Math.max(1,Math.min(4,mobileZoom+.25*step)):1;
      positionTools.close();updateLayout();
    },
    insert(kind,shape){
      const target=insertTarget();
      if(!target||busy||!isEdit||workLibrary.preview)return;
      if(kind==='music'&&target.music){
        selectObject('music',undefined,{musicPlace:target.music});
        if(!draft.get('music'))find('[data-song-add]').click();
        return;
      }
      if(kind==='text'){
        if(!target.text)return;
        selectObject(target.text);
        const add=[...shadow.querySelectorAll('[data-head-word-add],[data-footer-text-add]')].find(b=>b.getClientRects().length);
        add?.click();
        return;
      }
      selectObject(target.art);
      const editor=target.art.startsWith('page:')?headArtwork:artEditor;
      editor.insert(kind,shape,find('[data-mobile-panel=add]'));
    }
  });
  let selectedSideRail;
  const movableArt = ['sendArt','cardArt','footerArt','avatarArt','avatarAttached','reasoningArt'];
  function canvasLayerId(section) {
    if(section==='bodySideOrnament')return selectedSideRail;
    if (isHeadLayerGroup(pageObjects[section]?.group)) return headSelections.get(section);
    return Object.hasOwn(selectedText,section) ? selectedText[section] : selectedArtwork[section];
  }
  function avatarGroupNode(surface,entry) {
    const field = entry.object === 'avatarText' ? 'huijingV2AvatarTextId' : 'huijingArtLayer';
    const node=[...surface.children].find(node=>node.dataset[field] === entry.id);
    if(node)return node;
    const card=surface.closest('.mes[data-huijing-v2-avatar-stack]');
    return card&&[...card.querySelectorAll(':scope>[data-huijing-v2-avatar-window]>[data-huijing-v2-avatar-decor]> *')].find(each=>each.dataset[field]===entry.id);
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
    const selector = AVATAR_DECOR_CARDS+' > [data-huijing-v2-avatar-window] > [data-huijing-v2-avatar-decor]';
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
      visibleSurface:surface,node:members[0].node,alignRegion:region,units:{scale:design ? region.width/design : (surface.currentCSSZoom || 1)}}};
  }
  const currentCanvasTarget = target=>target.draft === draft && target.section === selection && isEdit && !busy &&
    (target.reasoningBackground ? reasoningBackgroundPicked&&reasoningBackgroundAsset()===target.asset&&target.node.isConnected :
      target.multi ? target.group===layerSelection&&target.members.every(member=>member.node.isConnected) :
      target.group ? target.group === avatarMoveGroup && target.members.every(member=>member.node.isConnected) :
      target.id === canvasLayerId(selection) && target.node.isConnected);
  function backdropCanvasContext() {
    const owner='avatarBackdrop', current=draft.get(owner);
    if (!current) return null;
    const layer=backdropMoveLayout(current);
    const phone=mobilePreview?.active() && mobilePreview.document();
    const source=phone || document, localView=source.defaultView;
    const rectOf=phone ? element=>mobilePreview.rectFor(element) : element=>element.getBoundingClientRect();
    const scale=phone ? mobilePreview.scale() || 1 : 1;
    const frame=slot.getBoundingClientRect();
    const cards=[...source.querySelectorAll(CHAT_CARD)].filter(card=>{
      if (current.scope!=='both' && card.getAttribute('is_user')!==String(current.scope==='user')) return false;
      if (card.matches('.selected') || !card.querySelector(':scope > .mes_block > .ch_name')) return false;
      const spacer=card.querySelector(':scope > .for_checkbox:empty');
      return spacer && localView.getComputedStyle(spacer,'::before').backgroundImage!=='none';
    });
    const preferred=!phone&&preview.targetFor('avatarArea')?.closest(CHAT_CARD);
    if (cards.includes(preferred)) {cards.splice(cards.indexOf(preferred),1);cards.unshift(preferred);}
    for (const card of cards) {
      const node=card.querySelector(':scope > .for_checkbox:empty'), bounds=rectOf(card);
      const css=localView.getComputedStyle(node,'::before');
      const rect=selector=>{const child=card.querySelector(selector);return child&&rectOf(child);};
      const heading=rect(':scope > .mes_block > .ch_name');
      const portrait=rect(':scope > .mesAvatarWrapper > .avatar');
      const body=rect(':scope > .mes_block > .mes_text');
      const anchorEdge=current.reveal ? heading?.bottom :
        Math.min(Math.max(heading?.bottom??bounds.top,portrait?.bottom??bounds.top),body?.top??bounds.bottom);
      const zoom=(card.currentCSSZoom||1)*scale;
      const computed=parseFloat(css.height)*zoom;
      const height=Number.isFinite(computed)?computed:anchorEdge-bounds.top;
      if (!Number.isFinite(height)||height<=0||bounds.width<=0)continue;
      const region={left:bounds.left,right:bounds.right,top:bounds.top,bottom:bounds.top+height,width:bounds.width,height};
      if (region.bottom<=frame.top||region.top>=frame.bottom||region.right<=frame.left||region.left>=frame.right)continue;
      const direction=layer.mode==='cover'?-1:1;
      const positionFor=(delta,snap,align)=>{
        const bound=n=>Math.max(0,Math.min(100,Math.round(n)));
        const withSnap=n=>snap?[0,50,100].find(point=>Math.abs(point-n)<=3)??n:n;
        if(layer.translated){
          const [horizontal,vertical]=align?.split('-')??[];
          return {position:align ? {
            x:{left:-1,centerX:0,right:1}[horizontal]*Math.round(region.width/zoom/2),
            y:{top:-1,centerY:0,bottom:1}[vertical]*Math.round(region.height/zoom/2)
          } : {x:Math.round(layer.x+delta.x/zoom),y:Math.round(layer.y+delta.y/zoom)},limited:{}};
        }
        if(align){
          const [horizontal,vertical]=align.split('-');
          return {position:{x:{left:0,centerX:50,right:100}[horizontal],y:{top:0,centerY:50,bottom:100}[vertical]},limited:{}};
        }
        return {position:{x:withSnap(bound(layer.x+direction*delta.x*100/region.width)),
          y:withSnap(bound(layer.y+direction*delta.y*100/region.height))},limited:{}};
      };
      return {target:{draft,section:owner,id:canvasLayerId(owner),owner,layer,node,current,box:region,region,frame,
        visibleSurface:card,getRect:element=>element===node?region:rectOf(element),alignRegion:region,units:{scale:zoom},positionFor}};
    }
    return null;
  }
  function reasoningBackgroundAsset(current=draft.get('reasoningStyle')){
    const bg=current?.title?.background;
    return bg?.mode==='image'&&current.images?.[bg.asset];
  }
  function reasoningCanvasContext(){
    if(!reasoningBackgroundPicked)return null;
    const owner='reasoningStyle',current=draft.get(owner),asset=reasoningBackgroundAsset(current);
    const img=asset&&paint.reasoningImageDimensions();
    if(!img)return null;
    const src=mobilePreview?.active()&&mobilePreview.document()||document;
    const getRect=src!==document?node=>mobilePreview.rectFor(node):node=>node.getBoundingClientRect();
    const frame=slot.getBoundingClientRect();
    const area=box=>Math.max(0,Math.min(box.right,frame.right)-Math.max(box.left,frame.left))*
      Math.max(0,Math.min(box.bottom,frame.bottom)-Math.max(box.top,frame.top));
    const seen=[...src.querySelectorAll('#chat .mes_reasoning_header')].map(node=>({node,box:getRect(node)}))
      .filter(({node,box})=>area(box)>0&&src.defaultView.getComputedStyle(node,'::before').backgroundImage!=='none')
      .sort((a,b)=>area(b.box)-area(a.box))[0];
    if(!seen)return null;
    const {node,box}=seen,background=current.title.background;
    const css=src.defaultView.getComputedStyle(node,'::before');
    const w=parseFloat(css.width),h=parseFloat(css.height);
    const width=w>0&&node.offsetWidth?w*(box.width/node.offsetWidth):box.width;
    const height=h>0&&node.offsetHeight?h*(box.height/node.offsetHeight):box.height;
    const scale=(background.fit==='contain'?Math.min:Math.max)(width/img.width,height/img.height);
    const excess={x:width-img.width*scale,y:height-img.height*scale};
    const original={x:background.focalX??50,y:background.focalY??50};
    const positionFor=delta=>{
      const position={...original};
      // Background position % multiplies the unused space (negative when cover clips).
      for(const axis of ['x','y'])if(Math.abs(excess[axis])>.5&&delta[axis])
        position[axis]=Math.max(0,Math.min(100,Math.round(original[axis]+100*delta[axis]/excess[axis])));
      return {position,limited:{}};
    };
    return {target:{draft,section:'reasoning',owner,current,asset,node,box,region:box,frame,getRect,
      visibleSurface:slot,alignRegion:box,units:{scale:1},reasoningBackground:original,positionFor}};
  }
  function sideRailCanvasContext(){
    const owner='bodySideOrnament',side=selectedSideRail;
    if(!side)return null;
    const phone=mobilePreview?.active()&&mobilePreview.document(),source=phone||document;
    const rectOf=phone?node=>mobilePreview.rectFor(node):node=>node.getBoundingClientRect();
    const frame=slot.getBoundingClientRect(),models=()=>({...draft.snapshot(),
      bodySideOrnament:draft.current(owner)});
    const findRail=()=>bodySideCanvasTargets(source,models(),{getRect:rectOf,frame,side,includeClipped:true});
    const [item]=findRail();
    if(!item)return null;
    const node=item.body,region=item.measure();
    const positionFor=(delta,snap,alignKey)=>{
      if(alignKey==='rail-default')return {position:{x:0,y:0},limited:{}};
      const horizontal=alignKey?.split('-')[0];
      const x=horizontal==='left'?region.left-item.box.left:
        horizontal==='right'?region.right-item.box.right:
        horizontal==='centerX'?(region.left+region.right-item.box.left-item.box.right)/2:delta.x;
      const next=bodySideApplyCanvasDelta(item,x);
      let outward=next?.offsets?.[side]??item.outward;
      if(!alignKey&&snap&&Math.abs(outward*item.scale)<=6&&Math.abs(x)>=3)outward=0;
      return {position:{x:outward,y:0},limited:{}};
    };
    return {target:{draft,section:owner,id:side,owner,node,box:item.box,region,frame,
      visibleSurface:slot,getRect:element=>element===node?(findRail().find(rail=>rail.body===node)?.box??item.box):element.getBoundingClientRect(),
      alignRegion:region,units:{scale:item.scale},positionFor,sideRail:item}};
  }
  function selectedLayerNode(section,id,artwork) {
    const selectors={
      avatarAttached:'[data-huijing-v2-avatar-plane] > [data-huijing-art-layer]',
      avatarArt:'[data-huijing-v2-avatar-decor] > [data-huijing-art-layer]',
      avatarText:'[data-huijing-v2-avatar-decor] > [data-huijing-v2-avatar-text-id]',
      sendArt:'[data-huijing-v2-input-art] > [data-huijing-art-layer]',
      cardArt:'[data-huijing-v2-card-art] > [data-huijing-art-layer]',
      reasoningArt:'[data-huijing-v2-reasoning-art] > [data-huijing-art-layer]',
      footerArt:'[data-huijing-v2-footer-art] > [data-huijing-art-layer]',
      footerText:'[data-huijing-v2-footer-text-id]',
    };
    const phone=mobilePreview?.active() && (section==='cardArt'||section==='avatarAttached');
    const source=phone?mobilePreview.document():document;
    const preferred=phone?null:preview.targetFor(section);
    const exact=node=>node&&(artwork?node.dataset.huijingArtLayer:node.dataset.huijingV2AvatarTextId??node.dataset.huijingV2FooterTextId)===id;
    if(exact(preferred))return preferred;
    const selector=selectors[section];
    if(!selector)return null;
    const activeCard=phone?avatarPhoneTarget:preview.targetFor(selection)?.closest(CHAT_CARD);
    const frame=slot.getBoundingClientRect();
    const nodes=[...source.querySelectorAll(selector)].filter(node=>{
      if(!exact(node)||!node.getClientRects().length)return false;
      const box=phone?mobilePreview.rectFor(node):node.getBoundingClientRect();
      return box.bottom>frame.top&&box.top<frame.bottom&&box.right>frame.left&&box.left<frame.right;
    });
    return activeCard&&nodes.find(node=>node.closest(CHAT_CARD)===activeCard)||nodes[0];
  }
  function multiCanvasContext(entries=selectedLayerEntries().entries) {
    if(entries.length<2)return {reason:'请重新选择图层。'};
    if(entries.some(entry=>entry.object==='avatarAttached')&&!entries.every(entry=>entry.object==='avatarAttached'))
      return {reason:'头像挂饰与其他区域的图层不能一起拖动。'};
    const contexts=entries.map(entry=>singleCanvasContext(entry.object,entry.id));
    for(const context of contexts)if(!context?.target)
      return {reason:context?.reason??'请先在预览中显示整组图层。'};
    const targets=contexts.map(context=>context.target);
    if(new Set(targets.map(target=>target.owner)).size!==1)return {reason:'请在同一画面区域内选择要一起移动的图层。'};
    const primary=targets.find(target=>target.section===selection&&target.id===canvasLayerId(selection))??targets[0];
    const members=targets.map(target=>({...target,kind:target.units.kind}));
    const {region,frame}=primary;
    const box={left:Math.min(...targets.map(t=>t.box.left)),right:Math.max(...targets.map(t=>t.box.right)),
      top:Math.min(...targets.map(t=>t.box.top)),bottom:Math.max(...targets.map(t=>t.box.bottom))};
    const positionFor=delta=>{
      const results=members.map(member=>storedCanvasPosition(member.layer,delta,member.region,member.units));
      if(results.some(result=>!result))return null;
      const limited={x:results.some(result=>result.limited.x),y:results.some(result=>result.limited.y)};
      return {position:limited.x||limited.y?null:results.map((result,index)=>
        members[index].avatarWord||members[index].footerWord ? {x:Math.round(result.position.x),y:Math.round(result.position.y)} : result.position),limited};
    };
    return {target:{...primary,section:selection,box,region,frame,members,multi:true,group:layerSelection,positionFor,
      visibleSurface:slot,getRect:node=>node===primary.node?box:node.getBoundingClientRect(),alignRegion:primary.alignRegion}};
  }
  function canvasContext() {
    if (!opened || !mounted || busy || !isEdit || environment.active || workLibrary.active || assetPanel.active || (layers.active&&!dockOnPc()&&!layerSelection?.checked)) return null;
    if (avatarMoveGroup) return avatarGroupCanvasContext();
    if (selection === 'avatarBackdrop') return backdropCanvasContext();
    if (selection === 'reasoning') return reasoningCanvasContext();
    if (selection === 'bodySideOrnament') return sideRailCanvasContext();
    if(layerSelection?.keys.length>1)return multiCanvasContext();
    return singleCanvasContext(selection,canvasLayerId(selection));
  }
  function singleCanvasContext(section,id){
    const page = pageObjects[section];
    const head = isHeadLayerGroup(page?.group), avatarWord = section === 'avatarText', footerWord=section==='footerText';
    if (!head && !avatarWord && !footerWord && !movableArt.includes(section))
      return null;
    const current = head ? draft.get('pageHeadContent') : avatarWord ? avatarDraftValue('avatarDecor') : artValue(section);
    const collection = head ? current?.pages[page.page]?.layers : avatarWord ? current?.text : footerWord?current:current?.layers;
    const layer = collection?.find(item=>item.id === id);
    const positionedLayer = (avatarWord||footerWord) && layer ? {...layer,x:layer.x ?? 0,y:layer.y ?? 0} : layer;
    if (!layer) return null;
    if (layer.visible === false || layer.opacity === 0)
      return {reason:'先添加或选中一个可见图层，再调整位置。'};
    if (layer.cover) return {reason:'铺满区域的图片按区域边缘放置。'};
    const artwork = !avatarWord && !footerWord && layer.kind !== 'text';
    const phoneAvatar = mobilePreview?.active() && section === 'avatarArt';
    const node = phoneAvatar ? mobilePreview.avatarLayer(id,avatarPhoneTarget) :
      head ? Array.from((mobilePreview?.active() ? mobilePreview.document() : document).querySelectorAll(PAGE_HEAD_HOSTS[page.page]+' [data-huijing-v2-page-head-decor] > *'))
      .find(node=>(artwork ? node.dataset.huijingArtLayer : node.dataset.huijingV2PageHeadWord) === id) :
      selectedLayerNode(section,id,artwork);
    if (avatarWord && node?.dataset.huijingV2AvatarTextId === id && !node.parentElement.matches('[data-huijing-v2-avatar-decor]'))
      return {reason:'这段装饰文字的位置随名字与时间排列。'};
    if (!node?.getClientRects().length || node.ownerDocument.defaultView.getComputedStyle(node).visibility !== 'visible' ||
        !head && (artwork ? node.dataset.huijingArtLayer !== id : node.dataset[footerWord?'huijingV2FooterTextId':'huijingV2AvatarTextId'] !== id))
      return {reason:'打开这个区域并显示选中的图层后可调整。'};
    const inPhone = node.ownerDocument!==document;
    const getRect = inPhone ? node=>mobilePreview.rectFor(node) : node=>node.getBoundingClientRect();
    const surface = node.parentElement, region = getRect(surface), box = getRect(node), frame = slot.getBoundingClientRect();
    if(section==='avatarAttached'){
      // A transformed portrait has a different coordinate system from the card.
      const matrix=new view.DOMMatrix(node.ownerDocument.defaultView.getComputedStyle(surface).transform);
      if(Math.abs(matrix.b)+Math.abs(matrix.c)>1e-5||matrix.a<=0||matrix.d<=0 ||
         draft.get('avatarScale')?.width || Math.abs(matrix.a-1)+Math.abs(matrix.d-1)>1e-5)
        return {reason:'头像旋转或缩放后，请用「左右移动」和「上下移动」调整头像框与挂饰。'};
    }
    const visibleSurface = section === 'avatarAttached' ? node.closest(CHAT_CARD) : section === 'footerArt' ? node.closest('[data-huijing-v2-footer-text]') ?? surface : surface;
    const surfaceRect=element=>{
      const base=getRect(element);
      if(section!=='avatarArt'||layer.extendToBody!==true||element!==visibleSurface)return base;
      const lower=phoneAvatar?mobilePreview.avatarSpillBounds(node):paint.avatarDecor.spillBounds(node);
      return lower?new DOMRect(base.left,Math.min(base.top,lower.top),base.width,Math.max(base.bottom,lower.bottom)-Math.min(base.top,lower.top)):base;
    };
    if (!(region.width > 0 && region.height > 0 && frame.height >= 44 && box.width > 0 && box.height > 0))
      return {reason:'当前没有可用的画布位置。'};
    const avatar = avatarWord || section === 'avatarArt';
    const design = avatar && draft.get('avatarScale')?.width, zoom = inPhone ? mobilePreview.scale?.() || 1 : (surface.currentCSSZoom || 1);
    const scale = design ? region.width/design : zoom;
    const notch = surface.hasAttribute('data-avatar-notch-x') ?
      {x:Number(surface.dataset.avatarNotchX)*zoom,y:Number(surface.dataset.avatarNotchY)*zoom} : null;
    return {target:{draft,section,page:page?.page,head,avatarWord,id,layer:positionedLayer,current,collection,node,box,region,frame,visibleSurface,getRect:surfaceRect,
      footerWord,owner:head ? 'pageHeadContent' : (avatar||section==='avatarAttached') ? avatarDecorSection() : section,
      units:{kind:artwork ? 'art' : 'words',scale,...!artwork && {limits:{x:[-100,100],y:head ? [-400,600] : [-400,400]}}},
      alignRegion:canvasAlignmentRegion(region,box,notch),
    }};
  }
  function renderCanvasPosition() {
    renderWork();
    syncProperties();
  }
  function renderOnlyAvatarArt(){
    const values=previewValues();
    paint.renderAvatarArt(values);
    mobilePreview?.renderAvatarArt(values);
    syncProperties();
  }
  function renderSideCanvasPosition(){
    const values=previewValues();
    paint.renderSide(values);
    mobilePreview?.renderSide(values);
    syncProperties();
  }
  const positionTools = createCanvasPosition(shadow,view,{
    current:canvasContext,
    showArtwork:target=>target.head && target.units.kind==='words' || !mobile.active && (inAvatar(target.section)||target.section==='cardArt'),
    sameTarget:currentCanvasTarget,
    panActive:()=>pan.active,
    pinch:pan.pinch,
    clickThrough(target,x,y,event) {
      const source=target.node.ownerDocument, targetView=source.defaultView;
      if(source!==document){
        const bounds=mobilePreview.frameRect(),scale=mobilePreview.scale()||1;
        x=(x-bounds.left)/scale;y=(y-bounds.top)/scale;
      }
      const element=source.elementFromPoint(x,y);
      if(!element||element===workbench||element===slot)return;
      if(target.reasoningBackground&&target.node.contains(element)&&
         !element.closest('button,a,input,textarea,[contenteditable],[data-huijing-art-layer]')){
        const details=target.node.closest('details.mes_reasoning_details[data-has-content="true"]');
        if(details&&!details.querySelector('.reasoning_edit_textarea')){details.open=!details.open;return;}
      }
      element.dispatchEvent(new targetView.MouseEvent('click',{bubbles:true,cancelable:true,composed:true,clientX:x,clientY:y,button:0,detail:1,view:targetView,ctrlKey:event?.ctrlKey,metaKey:event?.metaKey,shiftKey:event?.shiftKey}));
    },
    keyAllowed(event){
      const focus=event.composedPath()[0];
      return !focus?.closest?.('input,textarea,select,[contenteditable],[role="textbox"],[role="spinbutton"],[role="separator"],[role="slider"],[data-theme-material-dock] [role="radio"],[data-layer-control$="|sort"],dialog') &&
        !shadow.querySelector('dialog[open]')&&!document.querySelector('dialog[open]');
    },
    snap:()=>environment.snap,
    finishTogether() { avatarMoveGroup = undefined; },
    apply(target,offset,tracking) {
      if (!currentCanvasTarget(target)) return;
      if(target.reasoningBackground){
        const {owner,current,reasoningBackground:original}=target;
        const background={...current.title.background};
        if(offset.x!==original.x)background.focalX=offset.x;
        if(offset.y!==original.y)background.focalY=offset.y;
        if(offset.x===original.x&&offset.y===original.y)draft.cancelPreview(owner);
        else{
          const next={...current,title:{...current.title,background}};
          if(tracking)draft.preview(owner,next);
          else draft.commit(owner,next);
        }
        renderCanvasPosition();
        return;
      }
      if(target.sideRail){
        const {side,outward,current}=target.sideRail;
        if(offset.x===outward)draft.cancelPreview(target.owner);
        else{
          const next={...current,offsets:{...current.offsets,[side]:offset.x}};
          if(tracking)draft.preview(target.owner,next);
          else draft.commit(target.owner,next);
        }
        renderSideCanvasPosition();
        return;
      }
      if(target.multi){
        const {members,owner,current}=target;
        if(!members.some(({layer},i)=>layer.x!==offset[i].x||layer.y!==offset[i].y)){
          draft.cancelPreview(owner);renderCanvasPosition();return;
        }
        const update=(layers,section)=>layers.map(layer=>{
          const i=members.findIndex(member=>member.id===layer.id&&(!section||member.section===section));
          return i<0?layer:{...layer,...offset[i]};
        });
        if(target.head){
          commitHeadContent(editPageHeadContent(current,target.page,'layers',update(target.collection)),tracking);
          return;
        }
        if(target.section==='avatarAttached'){
          commitArt({...current,layers:update(target.collection)},target.id,tracking,{section:target.section});
          syncProperties();return;
        }
        if(members.some(member=>member.avatarWord||member.section==='avatarArt')){
          const decor=avatarDraftValue('avatarDecor');
          const scaled=!!draft.get('avatarScale');
          const next={...decor,art:update(decor.art,'avatarArt'),text:update(decor.text,'avatarText')};
          commitAvatarDecor(normalizeAvatarDecor(next,scaled),tracking);
        }else{
          const value=target.footerWord?normalizeFooterText(update(target.collection)):{...current,layers:update(target.collection)};
          if(tracking)draft.preview(owner,value);
          else draft.commit(owner,value);
        }
        renderCanvasPosition();return;
      }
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
      if(target.section === 'avatarBackdrop'){
        if(offset.x===layer.x&&offset.y===layer.y)draft.cancelPreview(owner);
        else {
          const next={...current,layout:{...layer,...offset}};
          if(tracking)draft.preview(owner,next);
          else draft.commit(owner,next);
        }
        renderCanvasPosition();
        return;
      }
      // Avatar caption coordinates use whole percentages and whole design pixels.
      if (target.avatarWord||target.footerWord) offset = {x: Math.round(offset.x), y: Math.round(offset.y)};
      if (!offset.imageSizing && offset.x === layer.x && offset.y === layer.y && (!offset.side || (offset.side===layer.side && offset.vertical===layer.vertical))) {
        draft.cancelPreview(owner);
        if(target.section==='avatarArt'&&layer.extendToBody)renderOnlyAvatarArt();else renderCanvasPosition();
        return;
      }
      const next = collection.map(item=>item.id === id ? {...layer,...offset} : item);
      if (target.head) {
        if (!tracking) { commitHeadContent(editPageHeadContent(current,target.page,'layers',next));return; }
        draft.preview(owner,{...current,pages:{...current.pages,[target.page]:{...current.pages[target.page],layers:next}}});
      } else if(target.footerWord){
        const value=normalizeFooterText(next);
        if(tracking)draft.preview(owner,value);
        else draft.commit(owner,value);
      } else if (target.avatarWord) {
        commitAvatarDecor(updateAvatarDecor(current,'text',next,!!draft.get('avatarScale')),tracking);
      } else if (!tracking || inAvatar(target.section)) {
        commitArt({...current,layers:next},id,tracking,{lightAvatar:target.section==='avatarArt'&&layer.extendToBody===true});
        syncProperties();
        return;
      } else draft.preview(owner,{...current,layers:next});
      renderCanvasPosition();
    },
    cancel(target) {
      if (target.draft !== draft) return;
      draft.cancelPreview(target.owner);
      if(target.sideRail)renderSideCanvasPosition();else if(target.section==='avatarArt'&&target.layer?.extendToBody)renderOnlyAvatarArt();else renderCanvasPosition();
    },
  });
  function syncEnvironment() {
    environment.sync({opened,applied:!!works.applied,ready:!launcher.disabled,busy});
    syncFloatingMenu();
  }

  function syncLibraryProtection() {
    const active = !!workLibrary.preview;
    mobile.setDisabled(busy,active);
    for (const control of shadow.querySelectorAll('[data-save],[data-apply],[data-import],[data-export],[data-export-theme],[data-new-work],[data-title-new],[data-save-copy]'))
      control.disabled = busy || active || !!tutorialReturn;
    for (const control of shadow.querySelectorAll('[data-work-name],[data-mode]'))
      control.disabled = busy || active;
    for (const control of shadow.querySelectorAll('[data-work-library-button],[data-workbench-settings-button]'))
      control.disabled = busy || !!tutorialReturn;
    const copy=find('[data-save-copy]');
    if(copy)copy.disabled=busy || active || !!tutorialReturn || !works.editing;
    if(inTavern)find('[data-close]').disabled = busy;
    for (const entry of [find('[data-directory-tutorial]'),tutorialEntry,mobileCourseToggle,mobileTutorialEntry,mobileReadingEntry])
      if (entry) entry.disabled = busy || active || !!tutorialReturn;
    pcFileButton.disabled = busy || active || !!tutorialReturn;
    if (pcFileButton.disabled) closePcFileMenu();
    find('[data-work-library-button]').setAttribute('aria-pressed',String(workLibrary.active));
  }
  function openWorkLibrary(control) {
    if (busy || tutorialReturn || workLibrary.active) return;
    if (!webSite && responsive.matches) adaptivePane?.show?.('properties');
    libraryPanel=environment.active?settingsPanel:captureMobilePanel();
    positionTools.close();
    assetPanel.close();
    closeLayers();
    environment.close();
    artCrop.close();
    mobile.show('library',false,{resetScroll:true});
    workLibrary.open(control);
  }

  async function useLibraryWork(action,work,source,active) {
    if (!opened || !mounted || busy || dialog.open || tutorialReturn) return false;
    if(!inTavern && action==='apply')return false;
    const label = work?.name;
    const editing = action==='edit'||action==='recover';
    const transition = editing ? await chooseDraftTransition(label ? '打开「'+label+'」' : '从空白开始') : undefined;
    if (editing && !transition || !active() || !opened || busy || tutorialReturn) return false;
    setBusy(true);
    try {
      if (!editing) await persistRecovery();
      else await prepareDraftTransition(transition);
      works = action==='recover' ? await workStorage.restoreDraft(source.id,transition) :
        source?.revision ? await workStorage.library.use(source,editing ? 'resume' : 'apply',transition) :
        await workStorage.write(editing ? 'start' : 'applyLibrary',work ?? newWork(),transition);
      if (editing) {
        libraryPanel=undefined;
        loadDraft(works.resume);
        editingBaseline = works.baseline;
        baselineSaved = !!works.editing;
        rememberRecovery();
        isEdit = true;
        selection = '';
        showNotice(label ? (action==='recover'?'已恢复草稿「':'正在编辑「')+label+'」。'+
          (works.restoredAsCopy?'原作品已有更新或已移除，保存时会另建一份。':'') : '',!works.restoredAsCopy);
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

  function switchIdentity() {
    // Before the first explicit save, only the monotonic recovery stamp exists.
    if (works.branch || (!works.recoveryId && !works.recoveryUpdated)) return null;
    return JSON.stringify([works.recoveryId,works.recoveryUpdated,works.editing?.id,works.editing?.revision]);
  }
  function openWorkbench(savedHistory) {
    if (!editorOn || busy || opened) return;
    quickDocks ??= quickDockPreferences(workbench,responsive,()=>{if(opened&&mounted)syncProperties()},showNotice);
    const capped = works.applied?.overrides.chatWidth?.mode === 'shared';
    const nativeWidth = document.querySelector(capped ? '#sheld' : '#chat')?.getBoundingClientRect().width;
    slot.style.setProperty('--desktop-preview-width',desktopPreviewWidth(nativeWidth)+'px');
    opened = true;
    mobile.show('directory');
    syncEnvironment();
    selection = '';
    isEdit = true;
    hex.removeAttribute('aria-invalid');
    editingBaseline = works.baseline ?? works.resume ?? newWork();
    baselineSaved = !!works.editing;
    loadDraft(works.resume ?? editingBaseline);
    if (savedHistory?.past) draft.resumeHistory(savedHistory);
    rememberRecovery();
    refreshFontChoices();
    showNotice(inTavern && responsive.matches && works.applied ? '酒馆当前应用「'+works.applied.name+'」。' : '');
    syncViewport();
  }
  const tutorial = createPcTutorial(document,find('[data-pc-tutorial]'),{
    tourSlot:find('[data-pc-tour-slot]'),
    onOrientationLayout(){mobile.present();updateLayout();},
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
  let sceneRevision=0;
  function focusMixPart(page,key){
    if(!webSite)return;
    const scene=mobilePreview?.document()??document;
    if(page==='presets'&&['entry','baiGroup'].includes(key)&&!document.querySelector('[data-bai-example=group]'))find('[data-bai-example-toggle]')?.click();
    if(key.startsWith('heading-')){
      const root=scene.querySelector(TAVERN_PAGES[page]?.root??'#chat');
      if(root)root.scrollTop=0;
      if(page==='presets')root?.querySelector('.scrollableInner')?.scrollTo(0,0);
    }
    const target=key.startsWith('heading-')?'[data-huijing-v2-page-head="'+page+'"]':{worldTools:'#world_popup > .flex-container:has(> #world_editor_select)',worldCards:'#world_popup_entries_list .world_entry',entry:'[data-bai-example=group]',baiGroup:'[data-bai-example=group]'}[key];
    if(target)scene.querySelector(target)?.scrollIntoView({block:['presets','worldbook'].includes(page)?'start':'center'});
  }
  // Bring the short line and the start of the long paragraph into view
  // when a tall cover would otherwise fill the entire sample chat.
  let releaseFooter;
  function revealSample(part){
    releaseFooter?.();
    if(!webSite)return;
    if(part==='footer'||part==='paging'||part==='input'){
      const revision=sceneRevision;
      view.requestAnimationFrame(()=>view.requestAnimationFrame(()=>{
        if(revision!==sceneRevision||!mixPreview)return;
        const chat=(mobilePreview?.document()??document).querySelector('#chat[data-hj-page="chat"]');
        if(!chat)return;
        // Native controls settle after the sample text and fonts. Follow their
        // final height only until the reader starts navigating the preview.
        const previous=chat.style.overflowAnchor;
        chat.style.overflowAnchor='none';
        const bottom=()=>{chat.scrollTop=chat.scrollHeight};
        // Reparenting buttons can briefly shrink scrollHeight inside a single
        // paint without changing the observed card's final bounding box.
        let frame,remaining=6;
        const settle=()=>{
          bottom();
          if(--remaining)frame=view.requestAnimationFrame(settle);
        };
        const observer=new view.ResizeObserver(bottom);
        const stop=()=>{
          observer.disconnect();
          view.cancelAnimationFrame(frame);
          chat.style.overflowAnchor=previous;
          for(const event of events)chat.removeEventListener(event,stop);
          releaseFooter=undefined;
        };
        const events=['wheel','touchstart','keydown','pointerdown'];
        releaseFooter?.();
        releaseFooter=stop;
        for(const event of events)chat.addEventListener(event,stop,{passive:true});
        observer.observe(chat);
        for(const card of chat.querySelectorAll('.mes'))observer.observe(card);
        settle();
      }));
      return;
    }
    if(part==='card'){
      const revision=sceneRevision;
      view.requestAnimationFrame(()=>view.requestAnimationFrame(()=>{
        if(revision!==sceneRevision||!mixPreview)return;
        const chat=(mobilePreview?.document()??document).querySelector('#chat');
        const card=chat?.querySelector('.mes[is_user="false"]');
        if(!card||!chat.offsetHeight)return;
        const box=chat.getBoundingClientRect();
        chat.scrollTop+=(card.getBoundingClientRect().top-box.top)/(box.height/chat.offsetHeight||1);
      }));
      return;
    }
    if(webSite.sampleScene?.index!==0)return;
    const revision=sceneRevision;
    view.requestAnimationFrame(()=>{
      if(revision!==sceneRevision||!mixPreview)return;
      const chat=(mobilePreview?.document()??document).querySelector('#chat[data-hj-page="chat"]');
      const first=chat?.querySelector('.mes[is_user="false"] .mes_text p');
      if(!first?.offsetWidth||!chat.offsetHeight)return;
      const bounds=chat.getBoundingClientRect(),scale=bounds.height/chat.offsetHeight;
      const top=(first.getBoundingClientRect().top-bounds.top)/scale;
      const space=Math.min(138,chat.clientHeight*.56);
      chat.scrollTop=Math.max(0,chat.scrollTop+top-chat.clientHeight+space);
    });
  }
  function layoutScene(page,key){
      releaseFooter?.();
      const revision=++sceneRevision;
      if(webSite)find('[data-demo-page="'+(page==='home'?'home':'chat')+'"]')?.click();
      const drawer=Object.hasOwn(TAVERN_PAGES,page);
      const group=key==='characterDetail'?'multiline':key==='worldCards'?'worldEntry':'toolbar';
      if(drawer&&webSite){
        document.dispatchEvent(new view.CustomEvent('huijing-'+(page==='worldbook'?'world':page)+'-example',{detail:group}));
        mobilePreview?.openPage(page,group);
      }
      void (async()=>{
        await preview.waitForPageNavigation();
        if(revision!==sceneRevision)return;
        if(inTavern)for(const id of tutorialPageIds){
          if(revision!==sceneRevision)return;
          if(id!==page&&tutorialPageOpen(id))await preview.closePage(id);
        }
        if(revision!==sceneRevision||!drawer)return;
        await preview.openPage(page);
        if(revision===sceneRevision)view.requestAnimationFrame(()=>{if(revision===sceneRevision)focusMixPart(page,key)});
      })();
    }
  const mixer=chatMixer(workbench,{
    gridHint:()=>tutorialReturn?.guide?.gridHint,
    fontChoices:()=>fontChoices,
    quickZoom(step){
      mobileZoom=step?Math.max(.25,Math.min(3,Math.round(mobileZoom*10+step)/10)):1;
      if(!step)pan.reset();
      updateLayout();return mobileZoom;
    },
    pickImage:pickLayoutImage,
    revealSample,
    focusHeading(page){
      const revision=sceneRevision;
      view.requestAnimationFrame(()=>{
        if(revision===sceneRevision&&mixPreview)focusMixPart(page,'heading-'+page);
      });
    },
    hasMessages:()=>!inTavern||[...document.querySelectorAll('#chat .mes[is_user]')].some(el=>el.getClientRects().length),
    samples:webSite?.sampleScene,
    jump:webSite && (role=>{
      const scene=mobilePreview?.document()??document;
      const chat=scene.querySelector('#chat');
      const message=chat?.querySelector('.mes[is_user="'+(role==='user')+'"]');
      if(!message)return;
      const scale=chat.getBoundingClientRect().height/chat.offsetHeight || 1;
      chat.scrollTop+=(message.getBoundingClientRect().top-chat.getBoundingClientRect().top)/scale;
    }),
    ready:()=>opened && mounted && !find('[data-layout-launch]').disabled,
    scene:layoutScene,quickDoc:()=>mobilePreview?.document()??document,
    capture:()=>({pages:new Set(tutorialPageIds.filter(tutorialPageOpen)),bai:!!document.querySelector('[data-bai-example=group]'),base:draft.snapshot({includePreview:false}),draft,revision:draft.revision,width:slot.dataset.width,
      home:!!find('[data-demo-page="home"][aria-pressed="true"]')}),
    current:s=>opened && s.draft===draft && s.revision===draft.revision && !busy,
    enter(s){
      positionTools.close();
      mixPreview=s.base;
      pan.reset();
      mobileZoom=1;
      if(s.home)find('[data-demo-page="chat"]').click();
      preview.present(inTavern,'');
      mobilePreview?.present(false,'');
      syncProperties();
    },
    width(width){setTutorialWidth(width);updateLayout();renderWork()},
    paint(values){validateImageBudget('pageHeadContent',values.pageHeadContent??null);mixPreview=values;renderWork()},
    apply(patch){
      if(!mixPreview&&patch.messageGrid){
        const {messageGrid,...extra}=patch;
        commitGroupReset('messageGrid',messageGrid,extra);
        find('[data-demo-page="chat"][aria-pressed="false"]')?.click();
      }else draft.commitChanges(patch);
      showNotice('已应用布局，可一次撤销。',true);
    },
    exit(s){
      mixPreview=undefined;mobileZoom=1;
      setTutorialWidth(s.width);
      releaseFooter?.();
      ++sceneRevision;
      if(webSite){
        find('[data-demo-page="'+(s.home?'home':'chat')+'"]')?.click();
        if(!s.bai&&document.querySelector('[data-bai-example=group]'))find('[data-bai-example-toggle]')?.click();
      }
      void restoreTutorialPages(s.pages);
      presentEditor();updateLayout();renderWork();
    }
  });

  for(const parent of [find('.preview-context'),find('[data-scenes] > div'),find('.mix header')].filter(Boolean)){
    const button=document.createElement('button');
    button.type='button';
    button.dataset.previewTone='';
    button.onclick=()=>{
      const next=previewValues().baseTone==='light'?'dark':'light';
      if(mixPreview)return mixer.tone(next);
      if(!opened||busy||workLibrary.preview)return;
      draft.commitChanges(tonePatch(previewValues(),next));
      syncProperties();renderWork();
    };
    parent.append(button);
  }

  function setTutorialWidth(width) {
    slot.dataset.width = width;
    for (const button of workbench.querySelectorAll('button[data-width]'))
      button.setAttribute('aria-pressed',String(button.dataset.width === width));
  }
  function closeTutorialCourses(restoreFocus=false) {
    if (!tutorialCourses || tutorialCourses.hidden) return;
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
  function finishTutorial() {
    if (!tutorialReturn) return;
    if(tutorialReturn.book){tutorialReturn.guide?.stop();mixer.finish()}else tutorial.stop();
    const previous = tutorialReturn;
    tutorialReturn = null;
    positionTools.close();
    environment.close();
    closeLayers();
    assetPanel.close();
    artCrop.close();
    loadDraft({...newWork(),name:previous.name});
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
    showNotice(previous.notice);
    renderWork();
    presentEditor();
    if (previous.phone) mobile.show(previous.mobileSection);
    if(previous.orientation||previous.book){
      mobile.navigate(previous.chapter);
      mobile.present();
    }
    if(previous.scene)find('[data-demo-page="'+previous.scene+'"][aria-pressed=false]')?.click();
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
  function tutorialBodyExample(showAttributes){
    find('[data-demo-page="chat"][aria-pressed="false"]')?.click();
    if(showAttributes)selectObject('body',null,{focusHeading:false});
    else {
      const branch=find('.tree [data-object=body]')?.closest('.tree > details');
      if(branch){if(mobile.active)mobile.navigate(branch);else branch.open=true}
    }
  }
  function tutorialSteps() {
    const guide = (title,copy,selector,arrowEdge) => ({title,copy,target:()=>find(selector),arrowEdge,orientationDesktop:true});
    return [
      {...guide('左侧 · 编辑目录',orientationDirectoryCopy,'.directory','right'),area:true},
      {...guide('中间 · 酒馆预览',orientationBodyPreview,'.preview-slot','top'),area:true,enter:()=>tutorialBodyExample(false)},
      {...guide('右侧 · 属性',orientationBodyProperties,'.inspector','left'),area:true,enter:()=>tutorialBodyExample(true)},
      guide('作品名称','点击预览上方的作品名，可以修改名称。','[data-name-display]','bottom'),
      guide('PC 与移动','切换预览宽度，查看同一套美化在电脑和手机上的排版。','[aria-label="预览宽度"]','bottom'),
      guide('编辑与体验','编辑｜在预览里点可编辑的对象，比如一枚图标，右侧会打开它的属性。要改整个区域、共用外观，或点不到想改的地方，就从左侧目录找。\n体验｜可以照常操作酒馆。','[aria-label="交互模式"]','bottom'),
      guide('撤销与重做','撤销刚才的修改，点「重做」可以恢复。','[data-pc-shared-history]','top'),
      guide('调整预览','放大后按住空格拖动画面，点「适合窗口」看全图。缩放不影响导出效果。\n结束教程后，可在预览下方设置「辅助高亮」。','.preview-zoom','top'),
      guide('保存','点击「保存」，作品会存入当前浏览器的作品库。','[data-save]','bottom'),
      guide('作品库','在这里找到已保存的作品，继续编辑。','[data-work-library-button]','bottom'),
      guide('工程','换设备时，先在「工程」里下载工程，再到新设备导入，继续编辑。','[data-pc-file-button]','bottom'),
      guide('导出酒馆主题','将导出的主题导入酒馆，就能使用这套美化。'+(inTavern?'也可以直接点「应用到酒馆」。':''),'[data-export-theme]','bottom'),
      guide(webSite?'管理素材':'素材库','查找图片、图标和字体。'+(webSite?.openSharedLibrary?'「图片」':'「图片」下的「我的」')+'里还有制作装饰图的图像工作台。','[data-library]','bottom'),
      guide('图层','给头像区、消息底部等区域添加装饰后，可以在图层里选中、隐藏或显示它们。','[data-workbench-layers]','bottom'),
      guide('快捷设计','「消息卡片布局」排消息卡片。「首页与功能页布局」可以批量调整页头，也可以单独设计某一页。','.directory-heading [data-mix-launch]','right'),
    ];
  }
  function mobileTutorialSteps() {
    return mobileOrientation({find,mobile,phoneView,assets:assetPanel,inTavern,shared:!!webSite?.openSharedLibrary,
      bodyExample:tutorialBodyExample,
      showLayers(){
        const group=mobileDecorationGroup();
        const word={...createFooterText(),content:'装饰文字',kind:'text'};
        const avatar={text:[word],order:['text:'+word.id]};
        const sample=key=>key==='pageHeadContent' ? editPageHeadContent(null,'home','layers',[createPageHeadWord()]) : null;
        tutorialReturn.layerExample={group,rows:layerRows(group,sample,avatar)};
        openLayers(group,find('[data-mobile-panel=layers]'));
      },
      hideLayers(){
        closeLayers();
        delete tutorialReturn.layerExample;
        presentEditor();
      },
      clearSelection(){selection='';presentEditor();},
      select:id=>selectObject(id,null,{focusHeading:false}),layout:show=>{tutorialReturn.tools=show;updateLayout();}});
  }
  function launchBook(phone,key,resumed,unit) {
    const select=id=>selectObject(id,null,{focusHeading:false});
    const refresh=()=>{renderWork();presentEditor();syncProperties()};
    const practice=tutorialReturn;
    let scene=0;
    const reveal=bottom=>{
      const token=++scene;
      view.requestAnimationFrame(()=>view.requestAnimationFrame(()=>{
        if(practice!==tutorialReturn||token!==scene)return;
        const chat=(mobilePreview?.document()??document).querySelector('#chat');
        if(!chat)return;
        if(bottom){chat.scrollTop=chat.scrollHeight;return}
        const message=chat.querySelector('.mes[is_user="false"]:has(.mes_reasoning_details)')??chat.querySelector('.mes[is_user="false"]');
        if(!message)return;
        const box=chat.getBoundingClientRect();
        chat.scrollTop+=(message.getBoundingClientRect().top-box.top)/(box.height/chat.offsetHeight||1);
      }));
    };
    const chat=async()=>{
      const token=++scene;
      if(webSite)find('[data-demo-page="chat"]')?.click();
      await preview.waitForPageNavigation();
      for(const id of tutorialPageIds){
        if(practice!==tutorialReturn||token!==scene)return;
        if(tutorialPageOpen(id))await preview.closePage(id);
      }
      if(practice===tutorialReturn&&token===scene)reveal(false);
    };
    const page=id=>{scene++;openDirectorySetting(id)};
    const h={
      workbench,slot:find('[data-pc-tour-slot]'),view,draft,find,phone,assets:assetPanel,
      previewDocument:()=>mobilePreview?.document(),artId:()=>selectedArtwork.avatarArt,selected:()=>selection,mode:iconMode,choose:chooseIcon,validate:validateImageBudget,refresh,select,mixer,
      visible:q=>[...shadow.querySelectorAll(q)].find(n=>n.getClientRects().length),
      layout(){syncProperties();updateLayout()},
      directory(){if(phone){mobile.show('directory');mobile.navigate(null)}presentEditor()},
      snapshot:()=>workSnapshot({includePreview:false}),entry:resumed?.entry,
      persist:data=>workStorage.writePractice(key,data),
      sampleSettings(){scene++;void preview.openPage('settings')},
      closePages(){void chat()},exit:finishTutorial,
      quill(id){
        selectedArtwork.avatarArt=id;
        select('avatarArt');
        view.requestAnimationFrame(()=>{
          if(tutorialReturn!==practice||selection!=='avatarArt')return;
          const node=preview.targetFor('avatarArt');
          const chat=node?.closest('#chat'),card=node?.closest('.mes');
          if(!chat||!card||!chat.offsetHeight)return;
          const box=chat.getBoundingClientRect();
          chat.scrollTop+=(card.getBoundingClientRect().top-box.top)/(box.height/chat.offsetHeight||1);
          positionTools.refresh();
        });
      },
      closeLayers(){closeLayers();presentEditor()},
      bottom:()=>reveal(true),reveal:()=>reveal(false),
      prepareIconPick(){selection='';presentEditor();if(phone){mobile.show('directory');mobile.navigate(null)}},
      iconTarget:()=>preview.targetFor('topIcon:presets'),topbar:()=>select('topIcon:presets'),
      openSetting:page,
      settings:()=>page('page:settings:mainImage'),chat(){select('body');void chat()},
      editing:()=>isEdit,edit:()=>setWorkbenchMode(true),
      async save(){
        const work=workSnapshot();
        h.entry=h.entry?await workStorage.library.overwrite(h.entry,work):await workStorage.library.add(work);
      },
      download(){const work=workSnapshot();downloadJson(workFilename(work.name),writeWorkFile(work))},
      exportTheme:control=>themeExport.open(workSnapshot(),control??h.slot),
      downloadTheme:control=>new Promise(resolve=>{
        const dialog=find('[data-theme-export-dialog]');
        if(dialog.open){resolve(false);return}
        let downloaded=false;
        dialog.addEventListener('close',()=>resolve(downloaded),{once:true});
        void themeExport.open(workSnapshot(),control??h.slot,{onDownload:()=>{downloaded=true}});
      })
    };
    void chat();
    return bookCourse(h,resumed?.key,unit);
  }
  async function startTutorial(course,unit,fresh=false) {
    const phoneReading=course === 'mobile-reading', phone=phoneReading || course === 'mobile', rightLayout=()=>phone !== responsive.matches;
    if (!mounted || !rightLayout() || busy || tutorialReturn || dialog.open || workLibrary.preview) return;
    const basic = course === 'basic';
    closeTutorialCourses();
    themeExport.close();
    if((basic||phoneReading)&&unit===undefined)return chooseChapter(workbench,workStorage,phone,(id,restart)=>startTutorial(course,id,restart));
    setBusy(true);
    try {
      await persistRecovery();
      const book=basic||phoneReading,key=practiceKey(phone,unit);
      const resumed=book&&!fresh?await workStorage.readPractice(key):null;
      const work=book?(resumed?.work?normalizeWork(resumed.work):unit?await chapterWork(newWork(),phone,unit):{...newWork(),name:'春日藏书 · 练习'}):
        course==='mobile'?{...newWork(),name:'教程练习'}:{name:'认识工作台 · 练习',overrides:{}};
      if (!mounted || !rightLayout()) return;
      const chat = document.querySelector('#chat');
      const firstAvatar = document.querySelector(CHAT_AVATAR);
      const search = tutorialSearch.value, directoryScroll = tutorialDirectory.scrollTop;
      setTutorialSearch('');
      tutorialReturn = {orientation:course==='mobile',chapter:mobile.chapter,scene:find('[data-demo-page][aria-pressed=true]')?.dataset.demoPage,book,phone,mobileSection:mobile.section,pages:new Set(tutorialPageIds.filter(tutorialPageOpen)),
        draft,editingBaseline,baselineSaved,selection,isEdit,avatarRole,metadataRole,inputSelection,messageRole,statsRole,pendingIcon,
        name:workName.value,width:slot.dataset.width,notice:notice.hasAttribute('data-brief')?'':notice.textContent,artwork:{...selectedArtwork},text:{...selectedText},chat,chatScrollTop:chat?.scrollTop,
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
      showNotice('');
      renderWork();
      presentEditor();
      updateLayout();
      if(book){tutorialReturn.guide=launchBook(phone,key,resumed,unit);syncProperties()}
      else tutorial.start(phone ? mobileTutorialSteps() : tutorialSteps(),{tour:!phone && !basic,mobile:phone});
    } catch(error) {
      if (tutorialReturn) finishTutorial();
      showNotice('新手教程未能打开。'+error.message);
    } finally { setBusy(false); }
  }
  function startWebsiteLesson(lesson){
    const course=lesson==='intro' ? (responsive.matches?'workbench':'mobile') : (responsive.matches?'basic':'mobile-reading');
    return startTutorial(course);
  }
  const openCoursePage=webSite?.installCourseHost(document,startWebsiteLesson);
  if(webSite){
    tutorialEntry.addEventListener('click',showWebsiteCourses);
    mobileCourseToggle.addEventListener('click',showWebsiteCourses);
  }else{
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
  }
  view.addEventListener('pointerdown',event=>{
    if (tutorialCourses && !tutorialCourses.hidden && !event.composedPath().includes(tutorialCourseControl)) closeTutorialCourses();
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
  const quick = inTavern ? createThemeQuick(document,shadow,syncFloatingMenu,{editorEnabled:()=>editorOn,setEditorEnabled:updateEditorEnabled}) : null;
  const mobileFloating = ()=>!responsive.matches && !floatRoot.hidden;
  let floatDrag, floatComposerObserver;
  const syncRabbitDock=()=>floatDrag?.sync();
  function syncFloatingDrag() {
    if (!mobileFloating()) {
      if (!floatDrag) return;
      floatComposerObserver?.disconnect();
      document.removeEventListener("huijing:snowrabbit-dock-geometry",syncRabbitDock);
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
        const composerEdge=box?.height && box.top > top+60 && box.top < bottom ? box.top : bottom;
        const rabbitDock=document.querySelector('html > :is([data-huijing-music-appearance="snowrabbit"],[data-huijing-music-layout="illustrated"])[data-huijing-music-visible]')?.getBoundingClientRect();
        return {bottom:rabbitDock?.height && rabbitDock.top>top+60 && rabbitDock.top<composerEdge ? rabbitDock.top : composerEdge};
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
    document.addEventListener("huijing:snowrabbit-dock-geometry",syncRabbitDock);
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
    const editorHere=editorOn && environment.floating;
    const available=!floatRoot.hidden && (quick || (mobileFloating() && !!(works.applied || works.canEnable)));
    floatOpen.hidden=!editorHere;
    find('[data-open-work-library]').hidden=!editorHere;
    floatQuick.hidden=!quick;
    floatToggle.hidden=!(works.applied || works.canEnable || quick?.available() && quick?.canPause());
    if (!available || opened || busy) closeFloatingMenu();
    if (available) {
      launcher.setAttribute('aria-controls',floatMenu.id);
      launcher.setAttribute('aria-expanded',String(!floatMenu.hidden));
    } else {
      launcher.removeAttribute('aria-controls');
      launcher.removeAttribute('aria-expanded');
    }
    launcher.setAttribute('aria-label',quick && !editorHere ? '主题快调' : available ? '绘境快捷菜单' : '打开绘境 2.0');
    const label=works.applied ? '停用美化' : works.canEnable ? '启用上次美化' :
      quick?.isPaused() ? '启用配套特效' : '暂停配套特效';
    if (floatToggle.textContent!==label) floatToggle.textContent=label;
  }
  launcher.addEventListener('click',()=>{
    if (quick && (!editorOn || !environment.floating)) { quick.open(launcher);return; }
    if (!quick && (!mobileFloating() || !(works.applied || works.canEnable))) { openWorkbench();return; }
    if (!floatMenu.hidden) { closeFloatingMenu(true);return; }
    floatMenu.hidden=false;
    launcher.setAttribute('aria-expanded','true');
    (floatOpen.hidden?floatQuick:floatOpen).focus({preventScroll:true});
  });
  floatOpen.addEventListener('click',()=>{ closeFloatingMenu();openWorkbench(); });
  floatQuick.addEventListener('click',()=>{ closeFloatingMenu();quick?.open(launcher); });
  floatToggle.addEventListener('click',()=>{
    closeFloatingMenu(true);
    if (works.applied || works.canEnable) void write(works.applied ? 'stop' : 'enable');
    else quick?.toggle();
  });
  document.addEventListener('pointerdown',event=>{
    if (!floatMenu.hidden && !event.composedPath().includes(floatMenu) && !event.composedPath().includes(launcher))
      closeFloatingMenu();
  },true);
  for (const node of [floatMenu,launcher]) node.addEventListener('keydown',event=>{
    if (event.key!=='Escape' || floatMenu.hidden) return;
    event.preventDefault();event.stopPropagation();closeFloatingMenu(true);
  });
  workName.addEventListener('input',()=>{if(workName.hidden)syncWorkStatus();});
  if(nameDisplay){
    let oldName='';
    nameDisplay.onclick=()=>{oldName=workName.value;nameDisplay.hidden=true;workName.hidden=false;workName.focus();workName.select();};
    const finish=(commit,focus)=>{if(workName.hidden)return;const next=workName.value.trim();
      workName.value=commit && next ? next : oldName;workName.hidden=true;nameDisplay.hidden=false;
      syncWorkStatus();if(focus)nameDisplay.focus({preventScroll:true});
    };
    workName.addEventListener('blur',()=>finish(true,false));
    workName.addEventListener('keydown',e=>{if(e.isComposing||e.keyCode===229)return;
      if(e.key==='Escape'||e.key==='Enter'){e.preventDefault();finish(e.key==='Enter',true);}
    });
  }
  {
    const snap=find('[data-preview-snap]');
    snap.onclick=()=>{positionTools.close();if(!environment.setSnap(!environment.snap))showNotice('未能保存磁吸设置。');};
    for(const add of shadow.querySelectorAll('[data-title-new]'))add.onclick=()=>find('[data-new-work]').click();
    find('[data-new-work]').onclick=async()=>{closePcFileMenu(true);mobile.closeMenu?.();if(await useLibraryWork('edit',null,null,()=>opened)){
      if(mobile.active){mobile.show('directory');mobile.navigate(null)}
      find('[data-message-launch]').click();
    }};
    find('[data-save-copy]').onclick=()=>{closePcFileMenu(true);mobile.closeMenu?.();void saveToLibrary(true);};
    const setZoom=n=>{if(mobile.active){mobileZoom=1;pan.reset();positionTools.close();updateLayout();return}if(n==null)pan.reset();const value=n==null?'fit':Math.min(4,Math.max(.25,n));if(tutorialReturn?.book)tutorialReturn.zoom=value;else zoomByView[slot.dataset.width]=value;positionTools.close();updateLayout();};
    find('[data-preview-smaller]').onclick=()=>setZoom(displayedZoom-.25);
    find('[data-preview-larger]').onclick=()=>setZoom(displayedZoom+.25);
    find('[data-preview-percent]').onclick=()=>setZoom(1);
    find('[data-preview-fit]').onclick=()=>setZoom();
  }
  find('[data-open-work-library]').addEventListener('click',()=>{
    openWorkbench();
    if (mounted) openWorkLibrary(mobile.actionAnchor(find('[data-work-library-button]')));
  });
  find('[data-home-work-library]').addEventListener('click',event=>{
    openWorkLibrary(event.currentTarget);
  });
  find('[data-work-library-button]').addEventListener('click',event=>{
    if (workLibrary.active) workLibrary.close(true);
    else openWorkLibrary(mobile.actionAnchor(event.currentTarget));
  });
  // SillyTavern treats pointer-down events outside its drawers as a request to close them.
  for (const type of ['mousedown','touchstart']) workbench.addEventListener(type,event=>event.stopPropagation());
  {
    const sizeChat=()=>(mobilePreview?.document()??document).querySelector('#chat');
    const sizeMessage=role=>sizeChat()?.querySelector('.mes[is_user="'+(role==='ai'?'false':'true')+'"]');
    function measure(key){
      const msg=sizeMessage(key);
      if(!msg)return key==='gap'||key==='padding'||key==='gutter'?0:54;
      const css=view.getComputedStyle(msg);
      if(key==='gap')return parseFloat(css.marginBottom)||0;
      if(key==='gutter')return Math.max(0,Math.round((sizeChat().clientWidth-msg.offsetWidth)/2));
      if(key==='padding')return parseFloat(css.paddingTop)||0;
      return msg.querySelector('.mesAvatarWrapper .avatar')?.offsetHeight||54;
    }
    mixer.attachSizes(pageObjects,{
      geometry:page=>paint.pageHeadGeometryState(page),
      measurePhoto(role,axis){
        const node=sizeMessage(role)?.querySelector('.mesAvatarWrapper .avatar');
        return (axis==='width'?node?.offsetWidth:node?.offsetHeight)||50;
      },
      focus(target){
        if(!opened||!mounted||!isEdit||!editorOn)return;
        // Measure the live tavern without switching drawers or loading sample scenes.
        if(inTavern)++sceneRevision;
        else if(target.startsWith('head:')){
          const page=target.slice(5);
          layoutScene(page,'heading-'+page);
        }else{
          if(find('[data-demo-page="chat"]')?.getAttribute('aria-pressed')!=='true'||document.querySelector('.openDrawer')||mobilePreview?.document()?.querySelector('.openDrawer'))
            layoutScene('chat','card');
          else ++sceneRevision;
        }
        const revision=sceneRevision;
        view.requestAnimationFrame(()=>view.requestAnimationFrame(()=>{
          if(!opened||!mounted||!isEdit||revision!==sceneRevision||!mixer.state()?.sizing)return;
          if(target.startsWith('head:')){
            const page=target.slice(5);
            focusMixPart(page,'heading-'+page);
          }else{
            const chat=sizeChat(),msg=sizeMessage(target==='footer'?'ai':target);
            if(chat&&msg&&chat.offsetHeight){
              if(target==='footer')chat.scrollTop=chat.scrollHeight;
              else{
                const box=chat.getBoundingClientRect();
                chat.scrollTop+=(msg.getBoundingClientRect().top-box.top)/(box.height/chat.offsetHeight||1);
              }
            }
          }
          mixer.refreshSizes();
        }));
      },
      measure,
      width(){
        const chat=sizeChat()?.clientWidth,card=sizeMessage('user')?.offsetWidth;
        return chat&&card?'聊天 '+chat+' · 卡片 '+card+' px':'尺寸单位 px';
      }
    });
  }
  function openDirectorySetting(id) {
    if(webSite&&!tutorialReturn&&objects[id]?.section?.startsWith('聊天')&&
        (pageObjects[selection]||find('[data-demo-page="home"][aria-pressed=true]')||document.querySelector('.openDrawer')||mobilePreview?.document()?.querySelector('.openDrawer')))
      find('[data-demo-page="chat"]')?.click();
    if(webSite && ['homeRecentMaterial','homeRecentTitle'].includes(id))find('[data-demo-page="home"]')?.click();
    selectObject(id);
    if(!tutorialReturn&&id===selection)directoryFocus.select(id);
    const {page,group}=pageObjects[id]??{};
    if(page){
      if(webSite&&page==='worldbook')document.dispatchEvent(new view.CustomEvent('huijing-world-example',{detail:group}));
      if(webSite&&page==='characters')document.dispatchEvent(new view.CustomEvent('huijing-characters-example',{detail:group}));
      if(webSite&&page==='extensions')document.dispatchEvent(new view.CustomEvent('huijing-extensions-example',{detail:group}));
      void preview.openPage(page);
      mobilePreview?.openPage(page,group);
    }
  }
  choices.forEach(choice => choice.addEventListener('click',() => {
    openDirectorySetting(tutorialReturn ? choice.dataset.object : directoryIndex.destination(choice));
  }));
  if(inTavern)find('[data-close]').addEventListener('click',requestClose);
  find('[data-save]').addEventListener('click',()=>void saveToLibrary());
  view.addEventListener('pagehide',()=>queueRecovery(true));
  document.addEventListener('visibilitychange',()=>{ if (document.hidden) queueRecovery(true); });
  if(inTavern)find('[data-apply]').addEventListener('click',() => write('apply'));
  stop.addEventListener('click',() => write('stop'));
  find('[data-import]').addEventListener('click',() => {
    if (tutorialReturn) return;
    closePcFileMenu(true);positionTools.close();environment.close();closeLayers();workLibrary.close();assetPanel.close();presentEditor();fileField.click();
  });
  fileField.addEventListener('change',()=>{
    const file=fileField.files?.[0];
    fileField.value='';
    void importWork(file);
  });
  find('[data-export]').addEventListener('click',()=>{ closePcFileMenu(true);exportWork(); });
  find('[data-export-theme]').addEventListener('click',event=>{
    if (busy || dialog.open || workLibrary.preview || tutorialReturn) return;
    const control = pcFilePanel.contains(event.currentTarget) ? pcFileButton : event.currentTarget;
    closePcFileMenu();
    positionTools.close();
    assetPanel.close();
    try { void themeExport.open(workSnapshot(),mobile.actionAnchor(control)); }
    catch (error) { showNotice(error.message); }
  });
  const keyboardMessageArt = new Set(['cardArt','reasoningArt','footerArt']);
  function keyboardLayerSelection() {
    if (typeof selectedLayerEntries === 'function') {
      const batch=selectedLayerEntries();
      if(batch?.entries?.length)return batch;
    }
    const group=decorationGroup(selection);
    if(!group)return null;
    const entries=currentLayerRows(group).flatMap(part=>part.rows).filter(isSelectedDockLayer);
    return {group,entries};
  }
  function clipboardContents(group) {
    if(group.startsWith('head:')){
      const content=headContent();
      return {layers:headLayers(content,group.slice(5)),images:content?.images};
    }
    if(group==='avatarDecor'){
      const decor=avatarDraftValue('avatarDecor');
      return {layers:[...decor?.art??[],...decor?.text??[],...decor?.attached?.layers??[]],
        images:draft.get('avatarDecorAssets')?.images,pixels:decor?.attached?.pixels};
    }
    if(group==='avatarAttached'){
      const art=artValue(group),decor=avatarDraftValue('avatarDecor')?.attached;
      return {...art,layers:art?.layers??[],pixels:decor?.pixels};
    }
    if(group==='footerText')return {layers:draft.get(group)??[]};
    return artValue(group)??{layers:[]};
  }
  function captureThemeLayers() {
    const selected=keyboardLayerSelection();
    if(!selected?.entries.length)return null;
    const {group,entries}=selected, content=clipboardContents(group);
    const decor=group==='avatarDecor'?avatarDraftValue('avatarDecor'):undefined;
    const ordered=decor?resolveAvatarLayers(decor).layers:[];
    const items=[...entries].reverse().map(entry=>{
      const base=decor?entry.object==='avatarText'?decor.text:
        entry.object==='avatarAttached'||entry.object==='avatarFraming'?decor.attached?.layers:decor.art:content.layers;
      const layer=base?.find(item=>item.id===entry.id);
      const asset=layer?.kind==='image'?content.images?.[layer.asset]:undefined;
      if(!layer||layer.kind==='image'&&!asset)return null;
      const pixels=Object.fromEntries(Object.entries(content.pixels??{}).filter(([,data])=>data[layer.id]).map(([role,data])=>[role,data[layer.id]]));
      return {entry,layer,asset,pixels,depth:ordered.find(item=>item.id===entry.key)?.depth};
    });
    if(items.some(item=>!item))return null;
    const refs=draft.get('fontRefs');
    const fontRefs=Object.fromEntries(items.filter(({layer})=>refs?.[layer.font]).map(({layer})=>[layer.font,refs[layer.font]]));
    const result=structuredClone({group,items,fontRefs,scaled:!!draft.get('avatarScale')});
    showNotice('已复制所选图层。');
    return result;
  }
  function pasteThemeLayers(snapshot) {
    const group=decorationGroup(selection)||manualGroup;
    const same=group===snapshot.group,head=group?.startsWith('head:');
    const cross=!same&&keyboardMessageArt.has(group)&&keyboardMessageArt.has(snapshot.group)&&snapshot.items.every(item=>item.entry.portable&&!item.entry.bundle);
    if(!group||!same&&!(head&&snapshot.group.startsWith('head:'))&&!cross){
      showNotice('请先打开相容的装饰区域，再粘贴这些图层。');return false;
    }
    try {
      const content=clipboardContents(group),images={...content.images},bundles=new Map();
      const fontRefs={...draft.get('fontRefs')};
      for(const [id,source] of Object.entries(snapshot.fontRefs)){
        if(fontRefs[id]&&JSON.stringify(fontRefs[id])!==JSON.stringify(source))throw Error('这张图层使用的字体在目标作品中有不同设置。');
        fontRefs[id]=source;
      }
      const namedLayers=[...content.layers];
      const copies=snapshot.items.map(({entry,layer,asset,pixels,depth})=>{
        const copy={...layer,id:uniqueId()};
        if(typeof copy.name==='string'){copy.name=copyName(copy.name,namedLayers);namedLayers.push(copy);}
        if(copy.bundle){
          if(!bundles.has(copy.bundle.id))bundles.set(copy.bundle.id,uniqueId());
          copy.bundle={...copy.bundle,id:bundles.get(copy.bundle.id)};
        }
        if(asset){
          const existing=Object.keys(images).find(id=>sameWorkImage(images[id],asset));
          copy.asset=existing??uniqueId();
          images[copy.asset]??=asset;
        }
        return {entry,copy,pixels,depth};
      });
      const appended=copies.map(item=>item.copy),last=copies.at(-1);
      if(head){
        const page=group.slice(5),current=headContent();
        commitHeadContent(editPageHeadContent(current,page,'layers',[...content.layers,...appended],images),false,fontRefs);
      }else if(group==='avatarDecor'){
        const scaled=!!draft.get('avatarScale'),before=avatarDraftValue('avatarDecor');
        const kind=entry=>entry.object==='avatarText'?'text':entry.object==='avatarArt'?'art':'attached';
        const additions=type=>copies.filter(({entry})=>kind(entry)===type);
        const free=type=>additions(type).map(({copy})=>copy);
        const linked=additions('attached'), attached=before?.attached;
        if(scaled!==snapshot.scaled&&linked.some(({pixels})=>Object.keys(pixels).length))
          throw Error('请选择相同头像缩放设置的作品，以保留头像图层的定位。');
        const positions=Object.fromEntries(Object.entries(attached?.pixels??{}).map(([role,values])=>[role,{...values}]));
        for(const {copy,pixels} of linked)for(const [role,values] of Object.entries(pixels))(positions[role]??={})[copy.id]=values;
        const next={...before,art:[...before?.art??[],...free('art')],text:[...before?.text??[],...free('text')]};
        if(linked.length)next.attached={layers:[...attached?.layers??[],...free('attached')],
          order:[...attached?.order??[AVATAR_IN_ORDER],...linked.map(({copy})=>copy.id)],...scaled&&{pixels:positions}};
        const plan=resolveAvatarLayers(before).order;
        const pivot=plan.indexOf(AVATAR_IN_ORDER);
        const keys=depth=>copies.filter(item=>(item.depth??'back')===depth).map(({entry,copy})=>kind(entry)+':'+copy.id);
        const ordered=[...plan.slice(0,pivot),...keys('back'),...plan.slice(pivot),...keys('front')];
        commitAvatarDecor(normalizeAvatarDecor(withAvatarLayerStack(next,ordered),scaled),false,images,fontRefs);
      }else if(group==='avatarAttached'){
        const scaled=!!draft.get('avatarScale');
        if(scaled!==snapshot.scaled&&copies.some(({pixels})=>Object.keys(pixels).length))
          throw Error('请选择相同头像缩放设置的作品，以保留头像图层的定位。');
        const before=avatarDraftValue('avatarDecor'),attached=before?.attached;
        const positions=Object.fromEntries(Object.entries(attached?.pixels??{}).map(([role,values])=>[role,{...values}]));
        for(const {copy,pixels} of copies)for(const [role,values] of Object.entries(pixels))(positions[role]??={})[copy.id]=values;
        const next={layers:[...attached?.layers??[],...appended],order:[...attached?.order??[AVATAR_IN_ORDER],...appended.map(item=>item.id)],
          ...scaled&&{pixels:positions}};
        commitAvatarDecor(normalizeAvatarDecor(reconcileAvatarLayerStack(before,{...before,attached:normalizeAttached(next,scaled)}),scaled),false,images,fontRefs);
      }else if(group==='footerText'){
        draft.commitChanges({[group]:normalizeFooterText([...content.layers,...appended]),fontRefs});
      }else{
        const value=reshapeArt(artValue(group),layers=>[...layers,...appended],images,artOptions(group));
        validateImageBudget(group,value);draft.commit(group,value);
      }
      const object=head ? pageObjectId(group.slice(5),last.copy.kind==='text'?'headWords':'headArt') : group==='avatarDecor'?(last.entry.object==='avatarFraming'?'avatarAttached':last.entry.object):group;
      if(Object.hasOwn(selectedText,object))selectedText[object]=last.copy.id;
      else if(head)headSelections.set(object,last.copy.id);
      else selectedArtwork[object]=last.copy.id;
      const copiedIds=new Set(copies.map(({copy})=>copy.id));
      const rows=currentLayerRows(group).flatMap(part=>part.rows).filter(row=>copiedIds.has(row.id));
      const anchor=rows.find(row=>row.id===last.copy.id)?.key;
      layerSelection=rows.length>1?{group,keys:rows.map(row=>row.key),anchor:anchor??rows[0].key}:undefined;
      renderWork();selectObject(object,undefined,{keepLayers:!!layerSelection});showNotice('已粘贴所选图层，可以撤销。');return true;
    }catch(error){showNotice(error.message);return false;}
  }
  installEditorShortcuts(document,{
    enabled(action){
      if(!['copy','paste','undo','redo'].includes(action))return false;
      return opened&&mounted&&responsive.matches&&isEdit&&!busy&&!tutorialReturn&&!workLibrary.preview&&
        !assetPanel.active&&!environment.active&&!positionTools.dragging&&
        !document.querySelector(':modal')&&!shadow.querySelector(':modal');
    },
    command:useHistory,
    copy:captureThemeLayers,paste:pasteThemeLayers,
  });
  function useHistory(action) {
    if (!isEdit || busy || workLibrary.preview || !(action === 'undo' ? draft.canUndo : draft.canRedo)) return;
    positionTools.close();layers.cancelMove();assetPanel.close();reasoningActionsEditor.clear();
    pendingColor = '';
    bodyTextEditor.resetColorSource();
    const oldPlace=draft.get('music')?.place;
    draft[action]();
    const place=draft.get('music')?.place;
    if(place!==oldPlace)pendingMusicPlace=undefined;
    renderWork();presentEditor();
    if(place&&place!==oldPlace)previewMusicPlace(place);
    tutorialReturn?.guide?.history(action);
    return true;
  }
  undo.addEventListener('click',()=>useHistory('undo'));
  redo.addEventListener('click',()=>useHistory('redo'));
  find('[data-reset-mobile-share]').addEventListener('click',()=>{
    const saved = mobile.resetShare();
    find('[data-workbench-preference-status]').textContent = saved ? '已重置工作台比例。' : '未能保存手机工作台比例。';
  });
  find('[data-workbench-settings-button]').addEventListener('click',()=>{
    if (environment.active) return closeWorkbenchSettings(true);
    settingsPanel=workLibrary.active?libraryPanel:captureMobilePanel();
    workLibrary.close();
    assetPanel.close();
    closeLayers();
    positionTools.close();
    artCrop.close();
    if (responsive.matches) adaptivePane?.show?.('properties');
    mobile.show('inspector',false,{resetScroll:true});
    environment.show();
    presentEditor();
  });
  layersButton.addEventListener('click',()=> {
    if (layers.active) {
      if(dockOnPc()){manualGroup=undefined;collapsed=true;}
      else closeLayers(true);
      presentEditor();
    }else openLayers(relatedLayers(selection),layersButton);
  });
  const birdLibrary = find('[data-mobile-assets]');
  function openWorkshopMaterials(trigger,fullscreen) {
    if (responsive.matches) adaptivePane?.show?.('properties');
    assetPanel.open(null,trigger,'images',{fullscreen});
  }
  function captureTextTarget(){
    const current=draft,section=selection;
    return ()=>opened&&mounted&&isEdit&&!busy&&draft===current&&selection===section;
  }
  function openLibraryEntry(trigger,fullscreen,focusMaterial) {
    if(webSite?.openSharedLibrary&&!tutorialReturn){
      if(busy||workLibrary.preview)return;
      if(assetPanel.active)assetPanel.close();
      webSite.openSharedLibrary(document,trigger,{
        workshop:'theme',focusMaterial,
        openCatalog:origin=>openWorkshopMaterials(origin,fullscreen),
        canPlaceLine:()=>isEdit&&!busy&&shapeDestinations().length>0,
        lineDestinations:shapeDestinations,preferredLineDestination:()=>selection,
        onClose:refreshFontChoices,
        placeLine(id,destination){
          if(!opened||!isEdit||busy||!shapeDestinations().some(item=>item.id===destination))
            throw Error('请选择可以放置线条的装饰区域。');
          return ()=>{
            selectObject(destination);
            if(pageObjects[destination])void preview.openPage(pageObjects[destination].page);
            addArtworkShape(id,webSite.commonLineDefaults);
          };
        }
      });
      return;
    }
    if(!fullscreen&&assetPanel.active)assetPanel.close(true);
    else openWorkshopMaterials(trigger,fullscreen);
  }
  if(webSite?.openSharedLibrary)libraryButton.setAttribute('aria-haspopup','dialog');
  birdLibrary.addEventListener('click',()=>{
    if(busy||!mobile.active||workLibrary.preview)return;
    openLibraryEntry(birdLibrary,true);
  });
  libraryButton.addEventListener('click',()=>openLibraryEntry(mobile.actionAnchor(libraryButton),false));
  chooseIcon.addEventListener('click',()=>{
    const page = objects[selection]?.topIconPage;
    const current = draft.get(page ? 'topIcons' : 'sendIcons')?.buttons[page ?? selection];
    const practiceImage=tutorialReturn?.guide?.practiceImage;
    assetPanel.open(page ? {section:selection,topIcon:page,practiceImage} : practiceImage?{section:selection,practiceImage,sendPractice:true}:selection,chooseIcon,practiceImage||current?.kind === 'image' ? 'images' : 'icons',
      {directImage:true,externalImage:true,...page&&{label:'酒馆顶栏 / '+TOPBAR_ICONS[page]}});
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
  for (const [id,control] of Object.entries(colorSource)) control.mode.addEventListener('change',()=>{
    if (selection !== id || !isEdit || busy || workLibrary.preview) return;
    hex.removeAttribute('aria-invalid');
    if (control.mode.value === 'follow') commit(null);
    else {
      pendingColor = id;
      syncProperties();
    }
  });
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
    pendingIcon = '';
    isEdit = editing;
    if(mobile.active){mobileZoom=1;pan.reset()}
    updateLayout();
    assetPanel.changeMode();
    presentEditor();
  }
  for (const button of workbench.querySelectorAll('button[data-mode]'))
    button.addEventListener('click',()=>setWorkbenchMode(button.dataset.mode === 'edit'));
  mobilePreview?.onSelect((id,node,event)=>{
    if (tutorialReturn?.orientation || mixPreview || !mobilePreview.active() || !opened || !mounted || !isEdit || !Object.hasOwn(objects,id)) return;
    // Preview DOM nodes can inform the selected role, but never become host elements.
    if(event?.type==='pointerdown')return directArtwork(id,node,event);
    if (isHeadLayerGroup(pageObjects[id]?.group)) {
      selectObject(id,node);
      return;
    }
    if ((inAvatar(id)||id==='cardArt') && node?.dataset.huijingArtLayer && phoneAvatarCard(node.closest(AVATAR_DECOR_CARDS))) {
      avatarPhoneTarget=node.closest(AVATAR_DECOR_CARDS);
      selectObject(id,node);
      return;
    }
    const role=node?.closest('.mes')?.getAttribute('is_user');
    const local=role===null || role===undefined ? undefined : preview.targetFor(id);
    selectObject(id,local);
  });
  mobilePreview?.onScroll(()=>{if (mobilePreview.active()) positionTools.refresh();});
  if (mobilePreview) find('[data-width=phone]').textContent='手机预览';
  for (const button of workbench.querySelectorAll('button[data-width]')) button.addEventListener('click',() => {
    // Changing preview width keeps the current exercise and its original draft.
    positionTools.close();
    avatarPhoneTarget=undefined;
    setTutorialWidth(button.dataset.width);
    updateLayout();
  });
  responsive.addEventListener('change',syncViewport);
  // Drawers can change without a resize, including while using Experience.
  const flankObserver=new view.MutationObserver(records=>{
    if(!opened || !desktopLane) return;
    if(records.some(r=>r.target.classList.contains('openDrawer') !== (r.oldValue||'').split(/\s+/).includes('openDrawer')))
      updateLayout();
  });
  for(const panel of document.querySelectorAll('#left-nav-panel,#right-nav-panel'))
    flankObserver.observe(panel,{attributes:true,attributeFilter:['class'],attributeOldValue:true});
  resizeObserver.observe(slot);
  resizeObserver.observe(previewStage);
  view.addEventListener('resize',updateLayout);
  view.addEventListener('resize',()=>{
    if (tutorialCourses && !tutorialCourses.hidden) positionPcMenu(tutorialCourses,tutorialEntry);
    if (!pcFilePanel.hidden) positionPcMenu(pcFilePanel,pcFileButton);
  });
  syncViewport();
  syncEnvironment();
  if(webSite){
    const studios=find('.workbench-library-tools');
    const trigger=document.createElement('button');
    trigger.type='button';trigger.dataset.studiosMenu='';trigger.setAttribute('aria-haspopup','dialog');
    trigger.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65"><path d="M3 4h7v7H3zM14 4h7v7h-7zM3 15h7v6H3zM14 15h7v6h-7z"/></svg>工作台';
    find('.mobile-dock').prepend(trigger);
    const menu=document.createElement('dialog');
    menu.className='hj-work-dialog';menu.dataset.studiosDialog='';menu.setAttribute('aria-label','切换工作台');
    menu.innerHTML='<form method="dialog"><h2>切换工作台</h2><button type="submit">关闭</button></form>';
    workbench.append(menu);
    trigger.onclick=()=>menu.showModal();
    const finished=(anchor,tab,saved)=>{
      if(!saved)return;
      if(saved.scope==='status'){showNotice('已保存到状态栏工坊。',true);return;}
      if(!webSite.openSharedLibrary){showNotice('已保存到素材库。');return;}
      const toast=document.createElement('div'),link=document.createElement('button');
      toast.className='mobile-recovery-notice';toast.setAttribute('role','status');
      link.type='button';link.textContent='查看成品';link.dataset.viewSaved='';
      link.style.cssText='pointer-events:auto;color:inherit;background:none;border:0;text-decoration:underline;min-height:36px;cursor:pointer';
      link.onclick=()=>{toast.remove();openLibraryEntry(anchor,false,{tab,id:saved.id})};
      toast.append('已保存到素材库。',link);shadow.querySelector('[data-view-saved]')?.parentElement.remove();shadow.append(toast);
      view.setTimeout(()=>{if(shadow.activeElement!==link)toast.remove();else link.onblur=()=>toast.remove()},8000);
    };
    const launch=async(kind,anchor)=>{
      if(kind==='graphic'){
        try{
          const saved=await openGraphicStudio(document,'','theme',{fromEditor:true});
          if(saved)finished(anchor,'images',{id:saved,scope:(await siteImages?.listGraphicScopes?.())?.get(saved)});
        }catch(error){showNotice(error.message)}
      }else openHostedStudio(anchor,kind,null,null,saved=>finished(anchor,'text',saved));
    };
    for(const entry of studios.querySelectorAll('[data-open-studio]')){
      entry.setAttribute('aria-haspopup','dialog');
      const item=entry.cloneNode(true);
      menu.querySelector('button[type=submit]').before(item);
      entry.onclick=()=>launch(entry.dataset.openStudio,entry);
      item.onclick=()=>{menu.close();launch(entry.dataset.openStudio,trigger)};
    }
    const prepare=async()=>{
      if(busy)throw Error('当前操作还没结束，请稍后切换。');
      if(!tutorialReturn && opened){
        await persistRecovery();
        if(webSite.editHistory)await draft.saveHistory(webSite.editHistory,switchIdentity());
      }
    };
    for(const host of [find('.workbench-bar-secondary'),find('[data-mobile-menu-tools]')]){
      const switcher=webSite.workshopSwitch(document,'theme',prepare,{inline:host.matches('[data-mobile-menu-tools]')});
      const help=document.createElement('a');
      help.href='/help/?workshop=theme';help.target='_blank';help.rel='noopener';help.textContent='公告与帮助';
      help.className='workshop-help';
      webSite.connectHelp?.(help,'theme',{tutorial:showWebsiteCourses});
      if(host.matches('[data-mobile-menu-tools]')){
        find('[data-mobile-menu-switch]').append(switcher);
        host.append(help);
      }else {
        help.dataset.hjPcTool='help';
        switcher.querySelector('button').dataset.hjPcTool='switch';
        host.append(help,switcher);
      }
    }
  }
  find('[data-directory-tutorial]').addEventListener('click',showWebsiteCourses);
  function showWebsiteCourses(){
    if(webSite){
      if(tutorialEntry.disabled)return;
      closePcFileMenu();
      return openCoursePage();
    }
    if(mobile.active){
      find('[data-mobile-more]').click();
      if(mobileCourseToggle.getAttribute('aria-expanded')!=='true')mobileCourseToggle.click();
      view.requestAnimationFrame(()=>mobileCourseToggle.scrollIntoView({block:'start'}));
    }else if(tutorialCourses.hidden) tutorialEntry.click();
  }
  async function openThemeFromWorks(){
    if(!opened || !mounted)return;
    const params=new URLSearchParams(view.location.search),id=params.get('work'),revision=Number(params.get('v'));
    const start=params.get('start'),fileId=params.get('openingFile');
    const lesson=params.get('lesson');
    if(!id && !fileId && (lesson==='intro' || lesson==='maiden')){
      params.delete('lesson');
      view.history.replaceState(view.history.state,'',view.location.pathname+(params.size?'?'+params:'')+view.location.hash);
      return startWebsiteLesson(lesson);
    }
    if(!id && (fileId || start==='new')){
      params.delete('start');params.delete('openingFile');
      view.history.replaceState(view.history.state,'',view.location.pathname+(params.size?'?'+params:'')+view.location.hash);
      if(fileId){
        try{
          const file=await webSite.takeOpeningFile(fileId);
          if(file)await importWork(file);
          else showNotice('暂存已过期，请从工程菜单重新导入。');
        }catch{showNotice('无法读取暂存文件，请从工程菜单重新导入。');}
      }
      else find('[data-new-work]').click();
      return;
    }
    if(params.get('localWorks')==='1')openWorkLibrary(mobile.actionAnchor(find('[data-work-library-button]')));
    if(!id)return;
    const clear=()=>{
      params.delete('work');params.delete('v');
      view.history.replaceState(view.history.state,'',view.location.pathname+(params.size?'?'+params:''));
    };
    if(!/^[a-z0-9-]{1,80}$/u.test(id)||!Number.isSafeInteger(revision)||revision<=0){clear();return;}
    if(works.editing?.id===id && works.editing.revision===revision){clear();return;}
    const message=text=>{showNotice(text);};
    if(hasUnsavedWork()){
      clear();message('当前主题有未保存的修改。保存或另存后，再从作品库打开另一件作品。');return;
    }
    const before=recoveryStamp();
    try{
      const source={id,revision};
      const work=await workStorage.library.load(id,revision);
      // Reuse the editor's normal resume action, including its revision check.
      if(matchesRecovery(before,recoveryStamp())&&!hasUnsavedWork())
        await useLibraryWork('edit',work,source,()=>matchesRecovery(before,recoveryStamp()));
    }catch{message('这件作品已更新、删除或无法读取，请从作品库重新选择。');}
    finally{clear();}
  }
  workStorage.load().then(async state => {
    works = state;
    renderWork();
    setBusy(false);
    if(webSite?.startOpen){
      const params=new URLSearchParams(view.location.search);
      const direct=['work','start','openingFile','lesson'].some(k=>params.has(k));
      openWorkbench(await webSite.editHistory?.take(direct?null:switchIdentity()));
      view.huijingSession?.register({
        save:()=>persistRecovery(),
        download(){
          const work=workSnapshot();
          downloadJson(workFilename(work.name),writeWorkFile(work));
        }
      });
      await openThemeFromWorks();
    }
  }).catch(error => { closedNotice.textContent = '作品存储未载入。'+error.message; })
    .finally(() => setBusy(false));
}
