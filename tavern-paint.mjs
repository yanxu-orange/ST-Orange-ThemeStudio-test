import {operationAppearanceCss} from './operation-appearance.mjs';
import {sharedFieldsCss} from './shared-fields.mjs';
import {createSelect2PortalPaint} from './select2-portals.mjs';
import {deleteButtonsCss,sharedButtonsCss} from './shared-buttons.mjs';
import {sharedTitlesCss} from './shared-titles.mjs';
import {RECENT_CHAT_CARD,sharedPanelCss} from './shared-panel.mjs';
import {createInputPlaceholder, inputCopyForState} from './input-placeholder.mjs';
import {editColor} from './work-model.mjs';
import {composerCss, createComposerFit} from './composer-style.mjs';
import {createToolGap, sendToolsCss} from './send-tools.mjs';
import {sendFrameCss} from './send-frame.mjs';
import {createSendIconPaint} from './send-icon-style.mjs';
import {createSendGlassPaint,createSurfaceGlassPaint} from './glass-material.mjs';
import {createInputArtPaint} from './send-art-paint.mjs';
import {chatLayoutCss} from './chat-layout.mjs';
import {CARD_SURFACE,cardAppearanceCss} from './card-appearance.mjs';
import {activeBodyFont,bodyTextCss} from './body-text.mjs';
import {createBodyArtSource} from './body-panel-art.mjs';
import {fontFaceCss,workFontFaceCss} from './font-library.mjs';
import {createWorkFontPaint} from './work-font-paint.mjs';
import {footerTextFonts} from './footer-text.mjs';
import {createFooterTextPaint,FOOTER_TEXT_NODE} from './footer-text-paint.mjs';
import {sharedFontFamily,sharedFontId,sharedTextCss} from './shared-text.mjs';
import {pageAppearanceRegions,settingsFoldArrowsCss} from './page-appearance.mjs';
import {TAVERN_PLAIN_POPUP,TAVERN_WELCOME} from './tavern-page-roots.mjs';
import {createCardArtPaint} from './card-art-paint.mjs';
import {allowsPageLiquidGlass,createPageSurfacesPaint,PAGE_GLASS_NARROW_WIDTH,usesPageGlass} from './page-surfaces-paint.mjs';
import {nativeTitleFonts,pageHeadNativeCss} from './page-head-native-paint.mjs';
import {visibleHeaderReplacement} from './page-head-native.mjs';
import {createPageHeadContentPaint,homeHeadOverlayCss} from './page-head-content-paint.mjs';
import {canReplaceNativePageTitle,headContentFont,pageWorkshopTitle} from './page-head-content.mjs';
import {createWorldEntriesPaint} from './world-entries-paint.mjs';
import {createPresetContentPaint} from './preset-content-paint.mjs';
import {pageToolbarLayoutCss} from './page-toolbar-layout.mjs';
import {createTopbarIconPaint} from './topbar-icons.mjs';
import {createTopbarAppearancePaint} from './topbar-appearance.mjs';
import {createTopbarIsland} from './topbar-island.mjs';
import {HOME_OBJECTS,homeNativeCss,homeVersionFont} from './home-native.mjs';
import {createChatWallpaperPaint} from './chat-wallpaper.mjs';
import {createFloralFullPortraits,floralMobileFinishCss} from './floral-mobile-finish.mjs';
import {chatAvatarCss,createWideBodyPaint} from './chat-avatar.mjs';
import {createAvatarMaskPaint} from './avatar-mask-paint.mjs';
import {createAvatarEffectsPaint} from './avatar-effects-paint.mjs';
import {createAvatarDecorPaint} from './avatar-decor-paint.mjs';
import {createAvatarAttachedPaint} from './avatar-attached-paint.mjs';
import {metadataFonts,metadataStyleCss} from './chat-metadata.mjs';
import {createMetadataPaint} from './chat-metadata-paint.mjs';
import {createReasoningStylePaint} from './reasoning-style-paint.mjs';
import {reasoningFonts} from './reasoning-style.mjs';
import {createReasoningActionsPaint} from './reasoning-actions-paint.mjs';
import {createReasoningArtPaint} from './reasoning-art-paint.mjs';
import {createSwipeGroupPaint} from './swipe-group-paint.mjs';
import {createSwipeButtonsPaint} from './swipe-buttons-paint.mjs';
import {swipeButtonFonts} from './swipe-buttons.mjs';
import {createSwipeCounterPaint} from './swipe-counter-paint.mjs';
import {swipeCounterFonts} from './swipe-counter.mjs';
import {createMessageButtonsPaint} from './message-buttons-paint.mjs';
import {createNativeStatsPaint} from './native-stats-paint.mjs';
import {statFonts} from './native-stats.mjs';

export const GEAR = HOME_OBJECTS.gear.selector;
export const BODY = '#chat > .mes > .mes_block > .mes_text';
export const REASONING = '#chat > .mes > .mes_block > .mes_reasoning_details[data-has-content="true"] > summary > .mes_reasoning_header_block > .mes_reasoning_header';
const COLOR_TARGETS = {gear:GEAR+' > .fa-gear', body:BODY, reasoning:REASONING+' > .mes_reasoning_header_title'};
const ACTIVE = 'data-huijing-v2-paint';
const SCOPE = 'html[' + ACTIVE + ']';

export function objectColorCss(id,color) {
  const selector = Object.hasOwn(COLOR_TARGETS,id) && COLOR_TARGETS[id];
  const safe = editColor(color);
  return selector && safe ? `${SCOPE} ${selector}{color:${safe}!important}` : '';
}

function workFontIds(values,pageText=pageAppearanceRegions(values,'text'),isReplaced) {
  const shared = sharedFontId(values.sharedText);
  const avatar = values.avatarScale ? values.avatarScale.working.avatarDecor : values.avatarDecor;
  const avatarMetadata = values.avatarScale ? values.avatarScale.working.metadata : values.metadata;
  const content = Object.entries(values.pageHeadContent?.pages ?? {}).flatMap(([id,page])=>[
    headContentFont(pageWorkshopTitle(page,id)),...(page.layers ?? []).filter(layer=>layer.kind === 'text').map(headContentFont),
  ]);
  return [shared,values.composer?.font,activeBodyFont(values.bodyText),homeVersionFont(values.homeNative?.homeVersion),
    ...footerTextFonts(values.footerText),...footerTextFonts(avatar?.text),...metadataFonts(avatarMetadata,shared),
    ...pageText.map(region=>sharedFontId(region.value)),...nativeTitleFonts(values.pageHeaderAppearance,isReplaced),...content,
    ...reasoningFonts(values.reasoningStyle),...swipeButtonFonts(values.swipeButtons),...swipeCounterFonts(values.swipeCounter),
    ...statFonts(values.nativeStats)];
}

export function activeWorkFontCss(values,replacements) {
  const pages = values.pageHeadContent?.pages;
  const isReplaced = page=>replacements ? visibleHeaderReplacement(page,pages?.[page]?.titleDisplay,replacements[page]) :
    canReplaceNativePageTitle(page) && pages?.[page]?.titleDisplay==='new' &&
    !!pageWorkshopTitle(pages[page]);
  return workFontFaceCss(values.fontRefs,...workFontIds(values,undefined,isReplaced));
}

export function createTavernPaint(document,onPreviewPaintChange) {
  const placeholder = createInputPlaceholder(document,SCOPE);
  const fitComposer = createComposerFit(document);
  let fontEpoch = 0;
  const remoteFonts = createWorkFontPaint(document,()=>{
    fitComposer(composer,++fontEpoch);
    onPreviewPaintChange?.();
  });
  const toolGap = createToolGap(document);
  const sendIcons = createSendIconPaint(document.defaultView,SCOPE);
  const topIcons = createTopbarIconPaint(document.defaultView,SCOPE);
  const sendGlass = createSendGlassPaint(document,SCOPE);
  const cardGlass = createSurfaceGlassPaint(document,SCOPE,{target:CARD_SURFACE,
    filterId:'huijing-v2-card-glass',detachedHighlight:true});
  const recentGlass = createSurfaceGlassPaint(document,SCOPE,{target:RECENT_CHAT_CARD,
    filterId:'huijing-v2-recent-glass',detachedHighlight:true,preserveNativeHover:true});
  const art = createInputArtPaint(document);
  const footer = createFooterTextPaint(document);
  const cardArt = createCardArtPaint(document);
  const reasoningArt = createReasoningArtPaint(document);
  const select2 = createSelect2PortalPaint(document,SCOPE);
  const pageSurfaces = createPageSurfacesPaint(document,SCOPE);
  const worldEntries = createWorldEntriesPaint(document,SCOPE);
  const presetContent = createPresetContentPaint(document,SCOPE);
  const root = document.documentElement;
  const view = document.defaultView;
  const swipeGroup = createSwipeGroupPaint(document,SCOPE);
  const swipeCounter = createSwipeCounterPaint(document,SCOPE);
  const nativeStats = createNativeStatsPaint(document,SCOPE);
  const messageButtons = createMessageButtonsPaint(document,SCOPE,()=>{
    render(current,frameWidth,frameBounds);
    onPreviewPaintChange?.();
  });
  const swipeButtons = createSwipeButtonsPaint(document,SCOPE,()=>{
    render(current,frameWidth,frameBounds);
    onPreviewPaintChange?.();
  });
  let paint, composer, current = {}, frameWidth = 0, frameBounds, pageLiquid, primaryTitleHidden=()=>false;
  const island = createTopbarIsland(document,onPreviewPaintChange);
  const topbar = createTopbarAppearancePaint(document,SCOPE,()=>render(current,frameWidth,frameBounds));
  const pageHead = createPageHeadContentPaint(document,()=>{
    render(current,frameWidth,frameBounds);
    onPreviewPaintChange?.();
  });
  const bodyArt = createBodyArtSource(view,()=>render(current,frameWidth,frameBounds));
  const avatarMasks = createAvatarMaskPaint(view,()=>render(current,frameWidth,frameBounds));
  const avatarEffects = createAvatarEffectsPaint(document);
  const floralPortraits = createFloralFullPortraits(document);
  const wideBody = createWideBodyPaint(document);
  const avatarDecor = createAvatarDecorPaint(document);
  const avatarAttached = createAvatarAttachedPaint(document);
  const metadata = createMetadataPaint(document);
  const reasoning = createReasoningStylePaint(document,()=>{
    render(current,frameWidth,frameBounds);
    onPreviewPaintChange?.();
  });
  const reasoningActions = createReasoningActionsPaint(view,SCOPE,()=>{
    render(current,frameWidth,frameBounds);
    onPreviewPaintChange?.();
  });
  const wallpaper = createChatWallpaperPaint(view,SCOPE,()=>{
    render(current,frameWidth,frameBounds);
    onPreviewPaintChange?.();
  });
  function render(values = {},previewWidth=0,bounds) {
    current = values;
    frameWidth = previewWidth;
    frameBounds = bounds;
    island.layout(bounds);
    island.render(values.topbarIsland,values.sharedGlass);
    pageLiquid = allowsPageLiquidGlass(view.innerWidth,frameWidth);
    const sharedFont = sharedFontId(values.sharedText);
    const footerFamily = sharedFontFamily(values.sharedText);
    const pageText = pageAppearanceRegions(values,'text');
    const pageTitles = pageAppearanceRegions(values,'titles');
    const buttonRegions = [...pageAppearanceRegions(values,'buttons'),{owner:TAVERN_PLAIN_POPUP,value:values.sharedButtons}];
    const fieldRegions = [...pageAppearanceRegions(values,'fields'),{owner:TAVERN_PLAIN_POPUP,value:values.sharedFields}]
      .filter(({value})=>value && Object.keys(value).length);
    composer = sharedFont && !values.composer?.font ? {...values.composer,font:sharedFont} : values.composer;
    const replacements = pageHead(values.pageHeadContent);
    const isReplaced = page=>visibleHeaderReplacement(page,values.pageHeadContent?.pages[page]?.titleDisplay,replacements[page]);
    primaryTitleHidden = isReplaced;
    const resolveAvatarMask = avatarMasks.begin(values.avatarMaskAssets?.images);
    const avatarScene = values.avatarScale ? values.avatarScale.working.avatarDecor : values.avatarDecor;
    const metadataSettings = values.avatarScale ? values.avatarScale.working.metadata : values.metadata;
    const fontIds = workFontIds(values,pageText,isReplaced);
    remoteFonts.render(values.fontRefs,fontIds);
    const css = [fontFaceCss(...fontIds),
      sharedTextCss(SCOPE,values.sharedText,[TAVERN_WELCOME]),...pageText.map(region=>sharedTextCss(SCOPE,region.value,[region.owner])),
      sharedPanelCss(SCOPE,values.sharedPanel,false,{recentGlass:usesPageGlass(values.homeRecentMaterial,values.sharedGlass)}),
      recentGlass(values.homeRecentMaterial,values.sharedGlass,pageLiquid),pageSurfaces(values,pageLiquid),
      ...pageTitles.map(region=>sharedTitlesCss(SCOPE,region.value,region.id)),
      pageHeadNativeCss(SCOPE,values.pageHeaderAppearance,isReplaced),pageToolbarLayoutCss(SCOPE,values.pageToolbars),
      ...buttonRegions.map(({owner,value})=>sharedButtonsCss(SCOPE,value,owner)),
      deleteButtonsCss(SCOPE,values.sharedDeleteButtons,values.pageAppearance?.settings?.deleteThemeButton),
      settingsFoldArrowsCss(SCOPE,values.pageAppearance?.settings?.foldArrows),
      ...fieldRegions.map(({owner,value})=>sharedFieldsCss(SCOPE,value,owner)),operationAppearanceCss(SCOPE,values),
      footerFamily && SCOPE+' '+FOOTER_TEXT_NODE+'{font-family:'+footerFamily+'}',
      ...Object.keys(COLOR_TARGETS).map(id => objectColorCss(id,id === 'reasoning' && values.reasoningStyle?.title?.colorSource ? null : values[id])),
      reasoning.render(SCOPE,values.reasoningStyle,values.sharedText,values.reasoning,values.avatarScale?.width),
      reasoningActions.render(values.reasoningActions),
      swipeGroup.render(values.swipeGroup,values.swipeButtons,values.swipeCounter),
      swipeButtons.render(values.swipeButtons,values.sharedText),
      swipeCounter.render(values.swipeCounter,values.sharedText,values.swipeGroup),
      messageButtons.render(values.messageButtons),
      nativeStats.render(values.nativeStats,values.sharedText),
      homeNativeCss(SCOPE,values.homeNative),
      values.pageHeadContent?.pages.home?.placement?.mode === 'overlay' && homeHeadOverlayCss(SCOPE),
      wallpaper.render(values.chatWallpaper),
      composerCss(SCOPE,composer,false),bodyTextCss(SCOPE,values.bodyText,values.bodyPanel,sharedFont,bodyArt(values.bodyPanel)),sendToolsCss(SCOPE,values.sendTools),sendFrameCss(SCOPE,values.sendFrame),
      sendIcons(values.sendIcons,values.sendTools),topIcons(values.topIcons),
      topbar.render(values.topbarIsland?.enabled ? undefined : values.topbarAppearance,values.sharedGlass),
      sendGlass(values.sendMaterial,values.sharedGlass),
      chatLayoutCss(SCOPE,values.chatWidth,values.cardLayout),cardAppearanceCss(SCOPE,values.cardAppearance),
      chatAvatarCss(SCOPE,values.avatarArea,values.avatarPhoto,values.cardLayout?.padding,values.avatarScale,
        resolveAvatarMask,values.bodyText?.flow),
      metadataStyleCss(SCOPE,metadataSettings,values.avatarScale,sharedFont),
      cardGlass(values.cardAppearance?.material,values.sharedGlass),floralMobileFinishCss(SCOPE,values)].filter(Boolean).join('\n');
    root.toggleAttribute(ACTIVE,!!(css || values.worldEntries || values.presetContent || inputCopyForState(values.input) || inputCopyForState(values.input,true)));
    if (css) {
      if (!paint) {
        paint = document.createElement('style');
        paint.dataset.huijingV2Color = '';
        document.head.append(paint);
      }
      if (paint.textContent !== css) paint.textContent = css;
    } else {
      paint?.remove();
      paint = null;
    }
    wideBody(values.bodyText?.flow === 'wide',values.avatarPhoto,values.avatarScale);
    reasoning.syncTypography();
    worldEntries.render(values);
    presetContent.render(values);
    select2.set(fieldRegions.map(({owner,value})=>({owner,fields:value})));
    placeholder.set(values.input);
    fitComposer(composer,fontEpoch);
    toolGap.set(values.sendTools?.gap !== undefined);
    art.render(values.sendArt);
    const mobileFloral=values.floralMobileFinish === true && view.innerWidth < 980;
    floralPortraits(mobileFloral);
    footer.render(values.footerText,values.footerArt,mobileFloral);
    cardArt.render(values.cardArt);
    reasoningArt.render(values.reasoningArt);
    avatarEffects.render(values.avatarPhoto,values.avatarScale,resolveAvatarMask);
    avatarDecor.render(values.avatarDecor,values.avatarDecorAssets?.images,values.avatarScale,footerFamily,metadataSettings);
    avatarAttached.render(values.avatarDecor,values.avatarScale,values.avatarDecorAssets?.images);
    metadata.render(values.metadata,values.avatarScale,avatarScene?.text,footerFamily,values.avatarPhoto);
    avatarMasks.end();
  }
  function layout(width=frameWidth,bounds=frameBounds) {
    frameWidth = width;
    frameBounds = bounds;
    island.layout(bounds);
    const changed = pageLiquid !== allowsPageLiquidGlass(view.innerWidth,frameWidth);
    if (changed) render(current,frameWidth,frameBounds);
    else {
      worldEntries.refresh();
      presetContent.refresh();
    }
    placeholder.reconcile();
    avatarEffects.refresh();
    avatarDecor.refresh();
    avatarAttached.refresh();
    metadata.refresh();
    reasoningActions.refresh();
    reasoningArt.refresh();
    swipeGroup.refresh();
    swipeButtons.refresh();
    swipeCounter.refresh();
    messageButtons.refresh();
    nativeStats.refresh();
    fitComposer(composer,fontEpoch);
    toolGap.refresh();
    return changed;
  }
  view.matchMedia?.('(max-width:'+PAGE_GLASS_NARROW_WIDTH+'px)').addEventListener('change',()=>layout());
  return {
    art,footer,cardArt,reasoningArt,avatarDecor,avatarAttached,metadata,render,layout,
    pageHeadGeometryState:pageHead.geometryState,
    pageHeadPrimaryHidden:page=>primaryTitleHidden(page),
    pageLiquidAllowed() { return pageLiquid; },
    wallpaperStatus: wallpaper.status,
    reasoningImageStatus: reasoning.status,
    reasoningActionIconStatus: reasoningActions.status,
    swipeButtonIconStatus: swipeButtons.status,
    messageButtonIconStatus: messageButtons.status,
    fontStatus:remoteFonts.status,
    topbarLiquidAllowed() { return current.topbarIsland?.enabled ? island.liquidAllowed() : topbar.liquidAllowed(); },
    resetIslandPosition: island.reset,
    readColor(id,node) {
      if (!Object.hasOwn(COLOR_TARGETS,id)) return '';
      const child = {gear:'.fa-gear',reasoning:'.mes_reasoning_header_title'}[id];
      const target = node ? child ? node.querySelector(child) : node : document.querySelector(COLOR_TARGETS[id]);
      return target ? document.defaultView.getComputedStyle(target).color : '';
    },
    readInputColor() { return placeholder.readColor(); },
  };
}
