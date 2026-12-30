import {cleanControls,cleanOperations} from './common-tools.mjs';
import {withoutBodyPaper} from './body-paper.mjs';
import {PAPER_STYLES} from './paper-texture.mjs';
import {preserveMaterialIdentities} from './material-export.mjs';
import {normalizeBodySideOrnament} from './body-side-ornament.mjs';
import {normalizeAvatarBackdrop} from './avatar-backdrop.mjs';
import {normalizeMusic} from './theme-music.mjs';
import {normalizeOperationAppearance} from './operation-appearance.mjs';
import {normalizeSharedFields} from './shared-fields.mjs';
import {normalizeSharedButtons} from './shared-buttons.mjs';
import {normalizeSharedTitles} from './shared-titles.mjs';
import {normalizeSharedPanel} from './shared-panel.mjs';
import {normalizeSharedText} from './shared-text.mjs';
import {ensureWorkImageBudget,isOriginalIconId,MAX_WORK_IMAGE_BYTES,normalizeSendIcons} from './send-icon-assets.mjs';
import {normalizeGlass,normalizeSendMaterial} from './glass-material.mjs';
import {normalizeSendArt} from './send-art-model.mjs';
import {isOrnamentDivider} from './shape-assets.mjs';
import {normalizeCardLayout,normalizeChatWidth} from './chat-layout.mjs';
import {normalizeCardAppearance} from './card-appearance.mjs';
import {normalizeBodyPanel,normalizeBodyText} from './body-text.mjs';
import {collectFontRefs,FONT_LIBRARY,isFontId,normalizeFontRefs} from './font-library.mjs';
import {normalizeFooterText} from './footer-text.mjs';

export const DEFAULT_WORK_NAME = '未命名作品';
export const WORK_FORMAT = 'huijing-work';
import {normalizePageAppearance} from './page-appearance.mjs';
import {normalizePageSurfaces} from './page-surfaces.mjs';
import {normalizePageHeaderAppearance} from './page-head-native.mjs';
import {normalizePageHeadContent} from './page-head-content.mjs';

import {normalizeWorldEntries} from './world-entries.mjs';
import {normalizePresetContent} from './preset-content.mjs';
import {normalizePageToolbars} from './page-toolbar-layout.mjs';
import {normalizeTopIcons} from './topbar-icons.mjs';
import {normalizeTopbarAppearance} from './topbar-appearance.mjs';
import {normalizeTopbarIsland} from './topbar-island.mjs';
import {normalizeHomeNative} from './home-native.mjs';
import {normalizeChatWallpaper} from './chat-wallpaper.mjs';
import {normalizeAvatarArea,normalizeAvatarPhoto,normalizeAvatarScale} from './chat-avatar.mjs';
import {avatarMaskReferences,normalizeAvatarMaskAssets} from './avatar-mask.mjs';
import {avatarDecorReferences,normalizeAvatarDecor,normalizeAvatarDecorAssets} from './avatar-decor.mjs';
import {normalizeMetadata} from './chat-metadata.mjs';
import {normalizeReasoningStyle} from './reasoning-style.mjs';
import {normalizeReasoningActions} from './reasoning-actions.mjs';
import {normalizeSwipeGroup} from './swipe-group.mjs';
import {normalizeSwipeButtons} from './swipe-buttons.mjs';
import {normalizeSwipeCounter} from './swipe-counter.mjs';
import {hasMessageButtons,normalizeMessageButtons} from './message-buttons.mjs';
import {normalizeNativeStats} from './native-stats.mjs';

import {normalizePcPanelLayout} from './pc-panel-layout.mjs';

import {normalizeRecentStyle} from './recent-chat.mjs';
import {normalizeIconAppearance} from './icon-appearance.mjs';
import {hasNewMetrics} from './control-metrics.mjs';
import {normalizeGrid} from './message-grid.mjs';
function hasPageInheritance(values){
  return values.presetContent?.inheritControls||Object.values(values.pageAppearance??{}).some(page=>Object.values(page).some(group=>group.inherit));
}
export const WORK_VERSION = 111;
function usesPetalStyle(values){
  const weather=values.chatWallpaper?.weather;
  return weather?.kind==='petals'&&(weather.flowerMode||weather.opacity!==undefined||weather.outline===false);
}
const hasEdging=v=>v.cardAppearance?.edging||v.homeRecentStyle?.edging||v.homeRecentStyle?.groups?.edging;
const needs78=v=>v?.music||v?.baseTone||v?.presetContent?.entry?.values?.fadeTo||v?.presetContent?.baiGroup?.divider||v?.presetContent?.baiLibrary?.divider;
export const newWork=()=>({name:DEFAULT_WORK_NAME,overrides:{baseTone:'light',topbarAppearance:{shadow:'hide'},sharedText:{weight:400,shadowWidth:0}}});
const hasCharacterLayout=v=>v?.pageToolbars?.characters==='rows'||v?.pageToolbars?.characterTop!==undefined||v?.pageToolbars?.characterDetail!==undefined;
const hasRecentLayout=values=>['layout','avatar','lines'].some(key=>values?.homeRecentStyle?.[key]!==undefined);
export const MAX_WORK_BYTES = Math.ceil(MAX_WORK_IMAGE_BYTES/3)*4 + 64 * 1024;
export const EMPTY_WORK_STATE = Object.freeze({saved:null,applied:null,resume:null});

const fields = ['themeScrollbars','commonControls','operationIcons','savedMaterials','messageGrid','bodySideOrnament','avatarBackdrop','music','baseTone','gear','body','reasoning','reasoningStyle','reasoningActions','reasoningArt','swipeGroup','swipeButtons','swipeCounter','messageButtons','nativeStats','fontRefs','input','composer','sendTools','sendFrame','sendIcons','sharedGlass','sendMaterial','sendArt','chatWidth','pcPanelLayout','cardLayout','cardAppearance','bodyText','bodyPanel','footerText','footerArt','cardArt','sharedText','sharedPanel','sharedTitles','sharedButtons','sharedDeleteButtons','sharedFields','pageAppearance','pageSurfaces','pageHeaderAppearance','pageHeadContent','worldEntries','presetContent','pageToolbars','extensionManager','regexEditor','operationNotices','commonPopup','topIcons','topbarAppearance','topbarIsland','homeNative','homeRecentMaterial','homeRecentStyle','iconAppearance','chatWallpaper','floralMobileFinish','avatarArea','avatarPhoto','avatarScale','avatarMaskAssets','avatarDecor','avatarDecorAssets','metadata'];
const object = value => !!value && typeof value === 'object' && !Array.isArray(value);
const controls = /[\u0000-\u001f\u007f]/u;

export function editColor(value) {
  return typeof value === 'string' && /^#[a-f0-9]{6}$/i.test(value) ? value.toLowerCase() : null;
}

export function normalizeInputCopy(value) {
  if (typeof value === 'string') {
    if (!value.trim() || value.length > 120 || controls.test(value)) throw Error('输入框文案无效。');
    return {enabled:true,idle:value.trim()};
  }
  if (!object(value) || typeof value.enabled !== 'boolean' ||
      Object.keys(value).some(key => !['enabled','idle','generating','color','size'].includes(key))) {
    throw Error('输入框自定义文案设置无效。');
  }
  const output = {enabled:value.enabled};
  for (const key of ['idle','generating']) {
    if (!Object.hasOwn(value,key)) continue;
    const content = typeof value[key] === 'string' ? value[key].replace(/\r\n?/gu,'\n') : null;
    if (content === null || content.length > 300 || controls.test(content.replaceAll('\n',''))) throw Error('输入框文案无效。');
    if (content.trim()) output[key] = content;
  }
  if (Object.hasOwn(value,'color')) {
    const color = editColor(value.color);
    if (!color) throw Error('文案文字颜色无效。');
    output.color = color;
  }
  if (Object.hasOwn(value,'size')) {
    if (!Number.isInteger(value.size) || value.size < 8 || value.size > 60) throw Error('文案字号应在 8–60 px。');
    output.size = value.size;
  }
  return output;
}

export const COMPOSER_NUMBERS = Object.freeze({
  minHeight:[32,160,1],maxHeight:[80,600,1],size:[8,60,1],weight:[100,900,100],
  lineHeight:[1,3,0.1],opacity:[0,100,1],radius:[0,40,1],
});
export const COMPOSER_FONTS = FONT_LIBRARY;

export function composerNumber(key,value) {
  if (!Number.isFinite(value)) return null;
  const [min,max,step] = COMPOSER_NUMBERS[key];
  const steps = (value-min)/step;
  return value >= min && value <= max &&
    Math.abs(steps - Math.round(steps)) < 1e-8 ? value : null;
}

export function normalizeComposer(value) {
  if (!object(value) || Object.keys(value).some(key=>!['minHeight','maxHeight','font','size','weight','color','lineHeight','background'].includes(key))) {
    throw Error('输入框样式无效。');
  }
  const output = {};
  function numeric(source,target,keys) {
    for (const key of keys) {
      if (!Object.hasOwn(source,key)) continue;
      if (composerNumber(key,source[key]) === null) throw Error('输入框尺寸或字重超出范围。');
      target[key] = source[key];
    }
  }
  function color(source,target) {
    if (!Object.hasOwn(source,'color')) return;
    const validated = editColor(source.color);
    if (!validated) throw Error('输入框颜色格式无效。');
    target.color = validated;
  }
  numeric(value,output,['minHeight','maxHeight','size','weight','lineHeight']);
  if (output.minHeight > output.maxHeight) throw Error('最大高度至少与最小高度相同。');
  if (Object.hasOwn(value,'font')) {
    if (!isFontId(value.font)) throw Error('无法找到选择的字体。');
    output.font = value.font;
  }
  color(value,output);
  if (Object.hasOwn(value,'background')) {
    const background=value.background;
    if (!object(background) || typeof background.enabled !== 'boolean' ||
        Object.keys(background).some(key=>!['enabled','color','opacity','radius'].includes(key))) throw Error('输入框背景无效。');
    const normalized = {enabled:background.enabled};
    color(background,normalized);
    numeric(background,normalized,['opacity','radius']);
    output.background = normalized;
  }
  return output;
}

export const SEND_TOOL_SIZES = Object.freeze({size:[28,64],gap:[0,24],iconSize:[12,40]});

export function normalizeSendTools(value) {
  if (!object(value) || Object.keys(value).some(key=>!Object.hasOwn(SEND_TOOL_SIZES,key))) throw Error('发送按钮与工具的尺寸设置无效。');
  const output = {};
  for (const [key,[min,max]] of Object.entries(SEND_TOOL_SIZES)) {
    if (!Object.hasOwn(value,key)) continue;
    const number = value[key];
    if (!Number.isInteger(number) || number < min || number > max) throw Error('发送按钮与工具的尺寸超出范围。');
    output[key] = number;
  }
  return output;
}

export const SEND_FRAME_SIZES = Object.freeze({
  width:[50,100,1],leftGap:[0,80,1],rightGap:[0,80,1],padX:[0,32,1],padY:[0,32,1],
  opacity:[0,100,1],borderWidth:[0,6,.25],radius:[0,40,1],
});

export function normalizeSendFrame(value) {
  if (!object(value) || Object.keys(value).some(key => !Object.hasOwn(SEND_FRAME_SIZES,key) &&
    !['layout','color','borderColor','borderColorMode'].includes(key))) throw Error('消息输入区外框设置无效。');
  const output = {};
  if (Object.hasOwn(value,'layout')) {
    if (!['inline','stacked'].includes(value.layout)) throw Error('输入区排版无效。');
    output.layout = value.layout;
  }
  for (const [key,[min,max,step]] of Object.entries(SEND_FRAME_SIZES)) {
    if (!Object.hasOwn(value,key)) continue;
    const width=value[key];
    if (!Number.isFinite(width) || width < min || width > max || !Number.isInteger(width/step)) throw Error('外框尺寸超出范围。');
    output[key]=width;
  }
  for (const key of ['color','borderColor']) {
    if (!Object.hasOwn(value,key)) continue;
    const color = editColor(value[key]);
    if (!color) throw Error('请输入六位 HEX 色号。');
    output[key]=color;
  }
  if (Object.hasOwn(value,'borderColorMode')) {
    if (!['solid','transparent'].includes(value.borderColorMode)) throw Error('外框边框颜色模式无效。');
    output.borderColorMode = value.borderColorMode;
  }
  return output;
}

export function normalizeWork(input) {
  if (!object(input) || Object.keys(input).some(key => !['name','overrides'].includes(key)) ||
      typeof input.name !== 'string' || !input.name.trim() || input.name.length > 80 || controls.test(input.name)) {
    throw Error('作品名称无效，请使用 1 至 80 个字符。');
  }
  const changes = input.overrides;
  if (!object(changes) || Object.keys(changes).some(key => !fields.includes(key))) throw Error('包含当前版本不支持的作品设置。');
  const overrides = {};
  for (const key of fields) {
    if (!Object.hasOwn(changes,key)) continue;
    const value = changes[key];
    if (key === 'fontRefs') continue;
    if(key==='messageGrid')overrides.messageGrid=normalizeGrid(value);
    else if(key==='music'){
      // test.75 projects used the exported theme's floating compatibility slot.
      // Upgrade editable files and IndexedDB works, keeping runtime tokens untouched.
      overrides.music=normalizeMusic(value?.place==='float'&&value.dock==='topbar'
        ? {...value,place:'topbar'} : value);
    }
    else if (key === 'baseTone') {
      if (!['light','dark'].includes(value)) throw Error('作品底色无效。');
      overrides.baseTone=value;
    } else if (key === 'input') {
      overrides.input = normalizeInputCopy(value);
    } else if (key === 'composer') {
      const composer = normalizeComposer(value);
      if (Object.keys(composer).length) overrides.composer = composer;
    } else if (key === 'sendTools') {
      const sendTools = normalizeSendTools(value);
      if (Object.keys(sendTools).length) overrides.sendTools = sendTools;
    } else if (key === 'sendFrame') {
      const sendFrame = normalizeSendFrame(value);
      if (Object.keys(sendFrame).length) overrides.sendFrame = sendFrame;
    } else if (key === 'sendIcons') {
      const sendIcons = normalizeSendIcons(value);
      if (Object.keys(sendIcons.buttons).length) overrides.sendIcons = sendIcons;
    } else if (key === 'sharedText') {
      const sharedText = normalizeSharedText(value);
      if (Object.keys(sharedText).length) overrides.sharedText = sharedText;
    } else if (key === 'sharedPanel') {
      const sharedPanel = normalizeSharedPanel(value);
      if (Object.keys(sharedPanel).length) overrides.sharedPanel = sharedPanel;
    } else if (key === 'sharedTitles') {
      const sharedTitles = normalizeSharedTitles(value);
      if (Object.keys(sharedTitles).length) overrides.sharedTitles = sharedTitles;
    } else if(key==='themeScrollbars'){
      if(!['show','hide'].includes(value))throw Error('主题滚动条设置无效。');
      overrides[key]=value;
    } else if(key==='commonControls'||key==='operationIcons'){
      const clean=key==='commonControls'?cleanControls(value):cleanOperations(value);
      if(clean)overrides[key]=clean;
    } else if (key === 'sharedButtons' || key === 'sharedDeleteButtons') {
      const sharedButtons = normalizeSharedButtons(value,key === 'sharedButtons');
      if (Object.keys(sharedButtons).length) overrides[key] = sharedButtons;
    } else if (key === 'sharedFields') {
      const sharedFields = normalizeSharedFields(value);
      if (Object.keys(sharedFields).length) overrides.sharedFields = sharedFields;
    } else if (key === 'pageAppearance') {
      const appearance = normalizePageAppearance(value);
      if (Object.keys(appearance).length) overrides.pageAppearance = appearance;
    } else if (key === 'pageSurfaces') {
      const surfaces = normalizePageSurfaces(value);
      if (Object.keys(surfaces.pages).length) overrides.pageSurfaces = surfaces;
    } else if (key === 'pageHeaderAppearance') {
      const headings = normalizePageHeaderAppearance(value);
      if (Object.keys(headings).length) overrides.pageHeaderAppearance = headings;
    } else if (key === 'pageHeadContent') {
      const headings = normalizePageHeadContent(value);
      if (Object.keys(headings.pages).length) overrides.pageHeadContent = headings;
    } else if (key === 'worldEntries') {
      const entries = normalizeWorldEntries(value);
      if (Object.keys(entries).length > 1) overrides.worldEntries = entries;
    } else if (key === 'presetContent') {
      const settings = normalizePresetContent(value);
      if (Object.keys(settings).length) overrides.presetContent = settings;
    } else if (['extensionManager','regexEditor','operationNotices','commonPopup'].includes(key)) {
      const appearance = normalizeOperationAppearance(key,value);
      if (Object.keys(appearance).length) overrides[key] = appearance;
    } else if (key === 'pageToolbars') {
      const toolbars = normalizePageToolbars(value);
      if (Object.keys(toolbars).length) overrides.pageToolbars = toolbars;
    } else if (key === 'topIcons') {
      const icons = normalizeTopIcons(value);
      if (Object.keys(icons.buttons).length) overrides.topIcons = icons;
    } else if (key === 'topbarAppearance') {
      const settings = normalizeTopbarAppearance(value);
      if (Object.keys(settings).length) overrides.topbarAppearance = settings;
    } else if (key === 'topbarIsland') {
      const island = normalizeTopbarIsland(value);
      if (island.enabled || island.appearance || island.ball) overrides.topbarIsland = island;
    } else if (key === 'homeNative') {
      const home = normalizeHomeNative(value);
      if (Object.keys(home).length) overrides.homeNative = home;
    } else if (key === 'iconAppearance') {
      const style=normalizeIconAppearance(changes[key]);
      if(Object.keys(style).length)overrides.iconAppearance=style;
    } else if (key === 'homeRecentStyle') {
      const style=normalizeRecentStyle(value);
      if(Object.keys(style).length) overrides.homeRecentStyle=style;
    } else if (key === 'homeRecentMaterial') {
      const material = normalizeSendMaterial(value,'最近聊天卡片');
      if (material.mode !== 'native' || material.paper || material.source !== 'shared' || material.custom) overrides.homeRecentMaterial = material;
    } else if (key === 'floralMobileFinish') {
      if (value !== true) throw Error('手机花窗样式无效。');
      overrides.floralMobileFinish = true;
    } else if (key === 'chatWallpaper') {
      const wallpaper = normalizeChatWallpaper(value);
      if (wallpaper.mode !== 'native' || wallpaper.asset || wallpaper.weather) overrides.chatWallpaper = wallpaper;
    } else if (key === 'bodySideOrnament') {
      overrides.bodySideOrnament = normalizeBodySideOrnament(value);
    } else if (key === 'avatarBackdrop') {
      overrides.avatarBackdrop = normalizeAvatarBackdrop(value);
    } else if (key === 'avatarArea' || key === 'avatarPhoto') {
      const settings = (key === 'avatarArea' ? normalizeAvatarArea : normalizeAvatarPhoto)(value);
      if (settings.mode !== 'common' || Object.keys(settings).length > 1) overrides[key] = settings;
    } else if (key === 'avatarScale') {
      overrides.avatarScale = normalizeAvatarScale(value);
    } else if (key === 'avatarDecor') {
      const scene = normalizeAvatarDecor(value);
      if (scene.order.length || scene.attached?.layers.length) overrides.avatarDecor = scene;
    } else if (key === 'nativeStats') {
      const stats = normalizeNativeStats(value);
      if (Object.keys(stats).length) overrides.nativeStats = stats;
    } else if (key === 'messageButtons') {
      const actions = normalizeMessageButtons(value);
      if (hasMessageButtons(actions)) overrides.messageButtons = actions;
    } else if (key === 'swipeCounter') {
      const counter = normalizeSwipeCounter(value);
      if (Object.keys(counter).length) overrides.swipeCounter = counter;
    } else if (key === 'swipeButtons') {
      const buttons = normalizeSwipeButtons(value);
      if (Object.keys(buttons.style).length || Object.keys(buttons.buttons).length) overrides.swipeButtons = buttons;
    } else if (key === 'swipeGroup') {
      const group = normalizeSwipeGroup(value);
      if (Object.keys(group).length) overrides.swipeGroup = group;
    } else if (key === 'reasoningActions') {
      const actions = normalizeReasoningActions(value);
      if (Object.keys(actions.style).length || Object.keys(actions.buttons).length) overrides.reasoningActions = actions;
    } else if (key === 'reasoningStyle') {
      const reasoning = normalizeReasoningStyle(value);
      if (Object.keys(reasoning).length) overrides.reasoningStyle = reasoning;
    } else if (key === 'metadata') {
      const metadata = normalizeMetadata(value);
      if (metadata.mode === 'separate' || Object.keys(metadata).length>1) overrides.metadata = metadata;
    } else if (key === 'avatarMaskAssets' || key === 'avatarDecorAssets') {
      continue;
    } else if (key === 'savedMaterials') {
      if(!object(value)||Object.keys(value).some(k=>!['paper','glass'].includes(k)))throw Error('备用材质无效。');
      const saved={};
      if(value.paper!==undefined){
        if(value.paper?.type!=='paper')throw Error('备用纸张无效。');
        saved.paper=normalizeGlass(value.paper);
      }
      if(value.glass!==undefined)saved.glass=normalizeGlass(value.glass,false);
      if(Object.keys(saved).length)overrides.savedMaterials=saved;
    } else if (key === 'sharedGlass') {
      overrides.sharedGlass = normalizeGlass(value);
    } else if (key === 'sendMaterial') {
      const material = normalizeSendMaterial(value);
      if (material.mode !== 'native' || material.paper || material.source !== 'shared' || material.custom) overrides.sendMaterial = material;
    } else if (['sendArt','footerArt','cardArt','reasoningArt'].includes(key)) {
      const art = normalizeSendArt(value,{area:{footerArt:'footer',cardArt:'card',reasoningArt:'reasoning'}[key]});
      if (art.layers.length) overrides[key] = art;
    } else if (key === 'pcPanelLayout') {
      overrides.pcPanelLayout = normalizePcPanelLayout(value);
    } else if (key === 'chatWidth') {
      const width = normalizeChatWidth(value);
      if (width.mode !== 'native' || width.max !== undefined) overrides.chatWidth = width;
    } else if (key === 'cardLayout') {
      const layout = normalizeCardLayout(value);
      if (Object.keys(layout).length) overrides.cardLayout = layout;
    } else if (key === 'cardAppearance') {
      const appearance = normalizeCardAppearance(value);
      if (Object.keys(appearance).length) overrides.cardAppearance = appearance;
    } else if (key === 'bodyText') {
      const bodyText = normalizeBodyText(value);
      if (Object.keys(bodyText).length) overrides.bodyText = bodyText;
    } else if (key === 'bodyPanel') {
      const panel = normalizeBodyPanel(value);
      if (panel.enabled || Object.keys(panel).length > 1) overrides.bodyPanel = panel;
    } else if (key === 'footerText') {
      const captions = normalizeFooterText(value);
      if (captions.length) overrides.footerText = captions;
    } else {
      const color = editColor(value);
      if (!color) throw Error('工程中的颜色格式无效。');
      overrides[key] = color;
    }
  }
  const avatarMasks = avatarMaskReferences(overrides.avatarPhoto,overrides.avatarScale);
  if (avatarMasks.size || input.overrides.avatarMaskAssets !== undefined) {
    const assets = normalizeAvatarMaskAssets(input.overrides.avatarMaskAssets,avatarMasks);
    if (avatarMasks.size) overrides.avatarMaskAssets = assets;
  }
  const avatarDecorImages = avatarDecorReferences(overrides.avatarDecor,overrides.avatarScale);
  if (avatarDecorImages.size || input.overrides.avatarDecorAssets !== undefined) {
    const assets = normalizeAvatarDecorAssets(input.overrides.avatarDecorAssets,avatarDecorImages);
    if (avatarDecorImages.size) overrides.avatarDecorAssets = assets;
  }
  ensureWorkImageBudget(overrides.operationIcons,{images:cropLayers(overrides).map(layer=>({image:layer.crop.source}))},overrides.bodyPanel?.artwork,overrides.bodySideOrnament,overrides.avatarBackdrop,overrides.sendIcons,overrides.sendArt,overrides.footerArt,overrides.cardArt,overrides.pageSurfaces,overrides.pageHeadContent,overrides.worldEntries,overrides.presetContent,overrides.topIcons,overrides.chatWallpaper,overrides.avatarMaskAssets,overrides.avatarDecorAssets,overrides.reasoningStyle,overrides.reasoningActions,overrides.reasoningArt,overrides.swipeButtons,overrides.messageButtons);
  const refs = normalizeFontRefs(input.overrides.fontRefs,collectFontRefs(overrides));
  if (Object.keys(refs).length) overrides.fontRefs = refs;
  return preserveMaterialIdentities(input,{name:input.name.trim(),overrides});
}

// Originals live only in editable files. Walk normalized objects, including scaled avatar copies.
export function cropLayers(values){
  const found=[];
  function visit(node){
    if(!node||typeof node!=='object')return;
    if(node.kind==='image'&&node.crop?.source)found.push(node);
    for(const child of Object.values(node))visit(child);
  }
  visit(values);
  return found;
}

function artLayerGroups({sendArt,footerArt,cardArt,reasoningArt,pageHeadContent,avatarDecor,avatarScale}){
  return [sendArt?.layers,footerArt?.layers,cardArt?.layers,reasoningArt?.layers,
    ...Object.values(pageHeadContent?.pages ?? {}).map(page=>page?.layers),
    ...[avatarDecor,avatarScale?.working?.avatarDecor].flatMap(scene=>[scene?.art,scene?.attached?.layers])];
}

function hasHorizontalFlip(values){
  return artLayerGroups(values).some(layers=>Array.isArray(layers)&&layers.some(layer=>layer?.flipX===true));
}

function hasAvatarStack(values){
  return !!(values.avatarDecor?.stack || values.avatarScale?.working?.avatarDecor?.stack);
}

function hasAvatarSpill(values){
  return [values.avatarDecor?.art,values.avatarScale?.working?.avatarDecor?.art].some(art=>Array.isArray(art)&&art.some(layer=>layer?.extendToBody===true));
}

function usesRainControls(v,authoredPlace=v.music?.place) {
  return authoredPlace==='topbar'||v.sharedFields?.opacity!==undefined ||
    v.sharedText?.weight!==undefined||v.sharedText?.shadowWidth!==undefined ||
    Object.values(v.pageAppearance??{}).some(p=>p.innerPanel||p.text?.values?.weight!==undefined||
      p.fields?.values?.opacity!==undefined||p.multiline?.values?.opacity!==undefined);
}

// Older editors silently drop extra grid images. Keep ordinary works on their original version.
function paperAreas(values){
  return [values.cardAppearance?.material,values.sendMaterial,values.homeRecentMaterial,values.topbarAppearance?.material,
    values.topbarIsland?.appearance?.material,...Object.values(values.pageSurfaces?.pages??{}).map(p=>p.material)];
}
function usesBodyPaperOrTime(values){
  const overlay=values.reasoningStyle?.title?.overlay;
  return !!(values.bodyPanel?.bodyPaper||values.bodyPanel?.paper!==undefined||overlay?.mode==='time'||overlay?.minWidth<240);
}
function usesPaper(values){
  return !!(values.sharedGlass?.type==='paper'||values.messageGrid?.bodyPaper||
    paperAreas(values).some(m=>m?.mode==='paper'||m?.paper));
}
function usesReadingPaper(values){
  return [values.sharedGlass,values.messageGrid?.bodyPaper,...paperAreas(values).map(m=>m?.paper)]
    .some(p=>p && Object.hasOwn(PAPER_STYLES,p.kind));
}

function usesSeparateArtOrToolIcons(values){
  return !!(values.messageGrid?.splitArt || values.messageGrid?.userArt || values.sharedButtons?.toolIcons);
}

export function readWorkFile(text) {
  if (typeof text !== 'string' || new TextEncoder().encode(text).byteLength > MAX_WORK_BYTES) throw Error('可编辑工程文件过大。');
  let data;
  try { data = JSON.parse(text.replace(/^\uFEFF/u,'')); }
  catch { throw Error('无法读取工程文件，请选择绘境 2.0 的 JSON。'); }
  if (!object(data) || data.format !== WORK_FORMAT || !Number.isInteger(data.version) || data.version < 1 || data.version > WORK_VERSION)
    throw Error('仅支持绘境 2.0 的可编辑工程。');
  // Versions 109 and 110 are reserved for features absent from this release.
  if (data.version===109 || data.version===110) throw Error('包含当前版本不支持的作品设置。');
  if (data.version < 3 && data.overrides && Object.hasOwn(data.overrides,'composer')) throw Error('文件版本不支持输入框样式。');
  if (data.version < 4 && data.overrides && Object.hasOwn(data.overrides,'sendTools')) throw Error('文件版本不支持工具按钮尺寸。');
  if (data.version < 5 && data.overrides && Object.hasOwn(data.overrides,'sendFrame')) throw Error('文件版本不支持消息输入区外框。');
  if (data.version < 6 && data.overrides && Object.hasOwn(data.overrides,'sendIcons')) throw Error('文件版本不支持修改按钮图标。');
  if (data.version < 7 && data.overrides && ['sharedGlass','sendMaterial'].some(key=>Object.hasOwn(data.overrides,key))) throw Error('文件版本不支持玻璃材质。');
  if (data.version < 8 && data.overrides && Object.hasOwn(data.overrides,'sendArt')) throw Error('文件版本不支持输入区装饰。');
  if (data.version < 9 && data.overrides && ['chatWidth','cardLayout'].some(key=>Object.hasOwn(data.overrides,key))) throw Error('文件版本不支持聊天与卡片尺寸。');
  if (data.version < 10 && data.overrides && Object.hasOwn(data.overrides,'cardAppearance')) throw Error('文件版本不支持消息卡片外观。');
  if (data.version < 11 && data.overrides && Object.hasOwn(data.overrides,'bodyText')) throw Error('文件版本不支持正文排版。');
  if (data.version < 12 && data.overrides && Object.hasOwn(data.overrides,'bodyPanel')) throw Error('文件版本不支持正文背景卡片。');
  if (data.version < 13 && data.overrides && Object.hasOwn(data.overrides,'footerText')) throw Error('文件版本不支持消息底部装饰文字。');
  if (data.version < 14 && data.overrides && Object.hasOwn(data.overrides,'footerArt')) throw Error('文件版本不支持消息底部图片与形状。');
  if (data.version < 15 && data.overrides && Object.hasOwn(data.overrides,'cardArt')) throw Error('文件版本不支持整条消息的自定义装饰。');
  if (data.version < 16 && data.overrides && Object.hasOwn(data.overrides,'sharedText')) throw Error('文件版本不支持共用字体与文字颜色。');
  if (data.version < 17 && data.overrides && Object.hasOwn(data.overrides,'sharedPanel')) throw Error('文件版本不支持共用背景板。');
  if (data.version < 18 && data.overrides && Object.hasOwn(data.overrides,'sharedTitles')) throw Error('文件版本不支持各页面标题。');
  if (data.version < 66 && Object.hasOwn(data.overrides ?? {},'sharedDeleteButtons')) throw Error('文件版本不支持共用删除按钮样式。');
  if (data.version < 19 && data.overrides && Object.hasOwn(data.overrides,'sharedButtons')) throw Error('文件版本不支持共用按钮样式。');
  if (data.version < 20 && data.overrides && Object.hasOwn(data.overrides,'sharedFields')) throw Error('文件版本不支持共用输入框与下拉框。');
  if (data.version < 21 && data.overrides && Object.hasOwn(data.overrides,'pageAppearance')) throw Error('文件版本不支持页面独立外观。');
  if (data.version < 22 && object(data.overrides?.pageAppearance) && Object.values(data.overrides.pageAppearance)
    .some(page=>object(page) && ['buttons','fields'].some(group=>Object.hasOwn(page,group))))
    throw Error('文件版本不支持页面独立按钮或输入框。');
  if (data.version < 23 && (Object.hasOwn(data.overrides ?? {},'pageSurfaces') || object(data.overrides?.pageAppearance) &&
    Object.values(data.overrides.pageAppearance).some(page=>Object.hasOwn(page ?? {},'panel'))))
    throw Error('文件版本不支持页面背景板或玻璃。');
  if (data.version < 24 && Object.hasOwn(data.overrides ?? {},'pageHeaderAppearance'))
    throw Error('文件版本不支持页面标题排版。');
  if (data.version < 25 && Object.hasOwn(data.overrides ?? {},'pageHeadContent')) throw Error('文件版本不支持新建页面标题与主图。');
  if (data.version < 28 && Object.hasOwn(data.overrides ?? {},'worldEntries')) throw Error('文件版本不支持世界书条目外观。');
  if (data.version < 30 && Object.hasOwn(data.overrides ?? {},'presetContent')) throw Error('文件版本不支持预设内容美化。');
  if (data.version < 31 && Object.hasOwn(data.overrides?.pageSurfaces?.pages?.settings ?? {},'section'))
    throw Error('文件版本不支持设置面板美化。');
  if (data.version < 32 && Object.hasOwn(data.overrides ?? {},'pageToolbars'))
    throw Error('文件版本不支持角色与扩展页专用排版。');
  if (data.version < 33 && Object.hasOwn(data.overrides ?? {},'topIcons')) throw Error('文件版本不支持顶栏图标。');
  if (data.version < 69 && data.overrides?.bodyText?.dialogueColor !== undefined) throw Error('文件版本不支持独立对白颜色。');
  if (data.version < 68 && hasReadingContrast(data.overrides)) throw Error('文件版本不支持新的正文与标题颜色规则。');
  if (data.version < 67 && hasSettingsControlLooks(data.overrides))
    throw Error('文件版本不支持设置页阴影与箭头样式。');
  if (data.version < 65 && Object.hasOwn(data.overrides?.pageAppearance?.settings ?? {},'foldArrows'))
    throw Error('文件版本不支持设置页展开与收起箭头外观。');
  if (data.version < 64 && Object.hasOwn(data.overrides?.pageAppearance?.settings ?? {},'deleteThemeButton'))
    throw Error('文件版本不支持删除主题按钮外观。');
  if (data.version < 34 && Object.hasOwn(data.overrides ?? {},'topbarAppearance')) throw Error('文件版本不支持原生顶栏样式。');
  if (data.version < 63 && [data.overrides?.topbarAppearance,data.overrides?.topbarIsland?.appearance].some(item=>Object.hasOwn(item ?? {},'shadow')))
    throw Error('文件版本不支持顶栏阴影。');
  if (data.version < 35 && Object.hasOwn(data.overrides ?? {},'topbarIsland')) throw Error('文件版本不支持灵动岛。');
  if (data.version < 36 && Object.hasOwn(data.overrides ?? {},'homeNative')) throw Error('文件版本不支持首页原生外观。');
  if (data.version < 37 && Object.hasOwn(data.overrides?.pageHeadContent?.pages ?? {},'home')) throw Error('文件版本不支持首页顶部区域。');
  if (data.version < 38 && Object.hasOwn(data.overrides ?? {},'homeRecentMaterial')) throw Error('文件版本不支持最近聊天卡片玻璃。');
  if(data.version<85&&hasAvatarStack(data.overrides??{}))throw Error('此工程需支持统一头像图层。');
  if(data.version<84&&(data.overrides?.presetContent?.images || data.overrides?.presetContent?.switchStyle))throw Error('文件版本不支持预设固定图标与提示词开关外观。');
  if(data.version<83&&hasAvatarSpill(data.overrides??{}))throw Error('此工程需支持延伸到正文的头像区装饰。');
  if (data.version < 82 && data.overrides?.bodySideOrnament?.offsets) throw Error('文件版本不支持移动整列正文装饰。');
  if (data.version < 81 && data.overrides?.bodySideOrnament) throw Error('文件版本不支持正文侧边装饰。');
  if (data.version < 80 && data.overrides?.avatarBackdrop) throw Error('文件版本不支持头像区背景。');
  if (data.version < 82 && data.overrides?.avatarBackdrop?.layout?.translated) throw Error('文件版本不支持头像区背景像素偏移。');
  if (data.version < 79 && data.overrides?.commonPopup) throw Error('文件版本不支持弹窗外观。');
  if (data.version < 78 && needs78(data.overrides))throw Error('文件版本不支持此配色或预设样式。');
  if (data.version < 77 && data.overrides?.pageToolbars?.fold)throw Error('文件版本不支持折叠标题布局。');
  if (data.version < 76 && (data.overrides?.pageToolbars?.worldbook || data.overrides?.pageToolbars?.extensions==='cards'))throw Error('文件版本不支持世界书和扩展分组布局。');
  if (data.version < 75 && hasCharacterLayout(data.overrides))throw Error('文件版本不支持角色布局。');
  if (data.version < 74 && hasRecentLayout(data.overrides))throw Error('文件版本不支持最近聊天布局。');
  if (data.version < 73 && hasNewMetrics(data.overrides??{}))throw Error("文件版本不支持独立图标和控件尺寸。");
  if (data.version < 72 && (Object.hasOwn(data.overrides ?? {},'homeRecentStyle') || data.overrides?.pcPanelLayout==='overlay')) throw Error('文件版本不支持最近聊天独立外观或面板覆盖。');
  if (data.version < 71 && Object.hasOwn(data.overrides ?? {},'pcPanelLayout')) throw Error('文件版本不支持 PC 面板布局。');
  if (data.version < 70 && data.overrides?.chatWallpaper?.weather!==undefined) throw Error('文件版本不支持壁纸特效。');
  if (data.version < 39 && Object.hasOwn(data.overrides ?? {},'chatWallpaper')) throw Error('文件版本不支持聊天壁纸。');
  if (data.version < 40 && ['avatarArea','avatarPhoto'].some(key=>Object.hasOwn(data.overrides ?? {},key)))
    throw Error('文件版本不支持头像区几何。');
  if (data.version < 41 && (Object.hasOwn(data.overrides ?? {},'avatarScale') ||
      Object.values(data.overrides?.avatarPhoto ?? {}).some(photo=>object(photo) && Object.hasOwn(photo,'display'))))
    throw Error('文件版本不支持铺满头像与头像区缩放。');
  if (data.version < 42 && [data.overrides?.avatarPhoto,data.overrides?.avatarScale?.working?.avatarPhoto].some(settings=>
    Object.values(settings ?? {}).some(photo=>object(photo) && Object.hasOwn(photo,'framing'))))
    throw Error('文件版本不支持头像取景与配套框。');
  if (data.version < 43 && (data.overrides?.avatarMaskAssets !== undefined ||
      [data.overrides?.avatarPhoto,data.overrides?.avatarScale?.working?.avatarPhoto].some(settings=>
        Object.values(settings ?? {}).some(photo=>object(photo?.framing) &&
          ['mask','feather','fade','fadeStart','transition','reflection','fx'].some(key=>Object.hasOwn(photo.framing,key))))))
    throw Error('文件版本不支持头像遮罩、过渡、倒影或特效。');
  if (data.version < 44 && (['avatarDecor','avatarDecorAssets'].some(key=>Object.hasOwn(data.overrides ?? {},key)) ||
      Object.hasOwn(data.overrides?.avatarScale?.working ?? {},'avatarDecor'))) throw Error('文件版本不支持头像区装饰。');
  if (data.version < 45 && (Object.hasOwn(data.overrides ?? {},'metadata') || Object.hasOwn(data.overrides?.avatarScale?.working ?? {},'metadata')))
    throw Error('文件版本不支持名字与时间美化。');
  if (data.version < 46 && Object.hasOwn(data.overrides ?? {},'reasoningStyle')) throw Error('文件版本不支持思维链标题与内容框。');
  if (data.version < 47 && Object.hasOwn(data.overrides ?? {},'reasoningActions')) throw Error('文件版本不支持思维链操作按钮。');
  if (data.version < 48 && Object.hasOwn(data.overrides ?? {},'reasoningArt')) throw Error('文件版本不支持思维链装饰。');
  if (data.version < 49 && Object.hasOwn(data.overrides ?? {},'swipeGroup')) throw Error('文件版本不支持回复翻页共用设置。');
  if (data.version < 50 && Object.hasOwn(data.overrides ?? {},'swipeButtons')) throw Error('文件版本不支持左右翻页按钮外观。');
  if (data.version < 51 && Object.hasOwn(data.overrides ?? {},'swipeCounter')) throw Error('文件版本不支持翻页计数设置。');
  if (data.version < 52 && Object.hasOwn(data.overrides ?? {},'messageButtons')) throw Error('文件版本不支持消息按钮设置。');
  if (data.version < 53 && Object.hasOwn(data.overrides ?? {},'nativeStats')) throw Error('文件版本不支持统计信息设置。');
  if (data.version < 55 && (Object.hasOwn(data.overrides ?? {},'fontRefs') || collectFontRefs(data.overrides).size))
    throw Error('文件版本不支持外链字体。');
  if (data.version < 62 && Object.hasOwn(data.overrides ?? {},'regexEditor')) throw Error('文件版本不支持正则编辑弹窗样式。');
  if (data.version < 61 && ['extensionManager','operationNotices'].some(key=>Object.hasOwn(data.overrides ?? {},key)))
    throw Error('文件版本不支持弹窗与操作通知样式。');
  if (data.version < 60 && data.overrides?.floralMobileFinish !== undefined) throw Error('文件版本不支持手机版花窗样式。');
  if (data.version < 58 && data.overrides?.bodyText?.flow !== undefined) throw Error('文件版本不支持正文通栏。');
  if (data.version < 57 && (data.overrides?.bodyPanel?.artwork !== undefined || data.overrides?.reasoningStyle?.title?.overlay !== undefined ||
      Object.values(data.overrides?.nativeStats?.roles ?? {}).some(role=>
        Object.values(role ?? {}).some(item=>item?.icon !== undefined)))) throw Error('文件版本不支持统计星标、正文图案装饰或头像区思维入口。');
  if (data.version < 56) {
    const {sendArt,footerArt,cardArt,reasoningArt,pageHeadContent,avatarDecor,avatarScale,homeNative} = data.overrides ?? {};
    const scenes = [avatarDecor,avatarScale?.working?.avatarDecor];
    const pages = Object.values(pageHeadContent?.pages ?? {});
    const layers = [sendArt?.layers,footerArt?.layers,cardArt?.layers,reasoningArt?.layers,
      ...scenes.flatMap(scene=>[scene?.art,scene?.attached?.layers]),...pages.map(page=>page?.layers)];
    if (layers.some(list=>Array.isArray(list) && list.some(layer=>layer && Object.hasOwn(layer,'visible'))) ||
        pages.some(page=>[page?.image,page?.title].some(layer=>layer && Object.hasOwn(layer,'visible'))) ||
        Object.entries(homeNative ?? {}).some(([id,part])=>id !== 'homeLogo' && part && Object.hasOwn(part,'hidden')))
      throw Error('文件版本不支持图层显隐。');
  }
  if (data.version < 54 && ['sendIcons','topIcons','reasoningActions','swipeButtons','messageButtons'].some(group=>
    Object.values(data.overrides?.[group]?.buttons ?? {}).some(icon=>icon?.kind === 'icon' && typeof icon.id === 'string' && !isOriginalIconId(icon.id))))
    throw Error('文件版本不支持新增的内置图标。');
  if (data.version < 54) {
    const groups = artLayerGroups(data.overrides ?? {});
    if (groups.some(layers=>Array.isArray(layers) && layers.some(layer=>layer?.kind === 'shape' && isOrnamentDivider(layer.shape))))
      throw Error('文件版本不支持新增的装饰分隔线。');
  }
  if (data.version < 29 && object(data.overrides?.worldEntries) &&
      ['spacing','controls','disabled'].some(key=>Object.hasOwn(data.overrides.worldEntries,key)))
    throw Error('文件版本不支持世界书条目排版、控件和停用外观。');
  if (data.version < 27 && object(data.overrides?.pageHeadContent?.pages) &&
      Object.values(data.overrides.pageHeadContent.pages).some(page=>Object.hasOwn(page ?? {},'layers')))
    throw Error('文件版本不支持页面顶部装饰图层。');
  if (data.version < 26 && object(data.overrides?.pageHeadContent?.pages) &&
      Object.values(data.overrides.pageHeadContent.pages).some(page=>Object.hasOwn(page ?? {},'geometry')))
    throw Error('文件版本不支持页面顶部高度和留白。');
  if (data.version < 59 && (Object.values(data.overrides?.pageHeadContent?.pages ?? {}).some(page=>Object.hasOwn(page ?? {},'titleDisplay')) ||
      Object.values(data.overrides?.pageHeaderAppearance ?? {}).some(page=>Object.hasOwn(page ?? {},'modifyLayout'))))
    throw Error('文件版本不支持独立的标题显示与排版。');
  if (data.overrides && Object.hasOwn(data.overrides,'input') &&
      (data.version === 1 ? typeof data.overrides.input !== 'string' : !object(data.overrides.input))) {
    throw Error('输入框文案的格式与工程版本不符。');
  }
  const {format,version,...work} = data;
  const normalized=normalizeWork(work);
  if(version<111&&normalized.overrides.bodyPanel?.opacity!==undefined)throw Error('文件版本不支持正文背景卡片的底色不透明度。');
  if(version<108&&hasPageInheritance(normalized.overrides))throw Error('文件版本不支持逐项继承。');
  if(version<107&&normalized.overrides.themeScrollbars)throw Error('文件版本不支持主题滚动条。');
  if(version<106&&(normalized.overrides.commonControls||normalized.overrides.operationIcons))throw Error('文件版本不支持通用控件与操作图标。');
  if(version<105&&usesPetalStyle(normalized.overrides))throw Error('文件版本不支持花朵样式。');
  if(version<104&&(normalized.overrides.sharedPanel?.alpha!==undefined||normalized.overrides.savedMaterials))throw Error('文件版本不支持共用背景不透明度或备用材质。');
  if(version<103&&usesBodyPaperOrTime(normalized.overrides))throw Error('文件版本不支持独立正文纸张或与时间同排。');
  if(version<102&&hasEdging(normalized.overrides))throw Error('文件版本不支持卡片边饰。');
  if(version<94&&usesReadingPaper(normalized.overrides))throw Error('文件版本不支持阅读纸张。');
  if(version<91&&usesRainControls(normalized.overrides,work.overrides.music?.place))throw Error('文件版本不支持新的顶栏、文字或面板设置。');
  if(version<90&&usesPaper(normalized.overrides))throw Error('文件版本不支持纸张材质。');
  if(version<89&&usesSeparateArtOrToolIcons(normalized.overrides))throw Error('文件版本不支持分楼插画或九页工具图标。');
  if(version<88&&normalized.overrides.messageGrid)throw Error("文件版本不支持消息布局。");
  if(version<87&&hasHorizontalFlip(normalized.overrides))throw Error('文件版本不支持装饰水平翻转。');
  return normalized;
}

function hasReadingContrast(values) {
  return !!(values?.bodyText?.inheritInlineInk || values?.sharedTitles?.flatBackground ||
    Object.values(values?.pageAppearance ?? {}).some(page=>page?.titles?.values?.flatBackground));
}

function hasSettingsControlLooks(values) {
  const settings = values?.pageAppearance?.settings;
  return !!settings?.fieldShadow || ['style','shadow'].some(key=>Object.hasOwn(settings?.foldArrows?.values ?? {},key));
}

export function writeWorkFile(work) {
  const normalized = normalizeWork(work);
  const values = normalized.overrides;
  if(values.music?.audioMode==='local'){delete values.music.audioUrl;delete values.music.audioPlaylist;}
  const version = values.bodyPanel?.opacity!==undefined ? 111 :
    hasPageInheritance(values) ? 108 : values.themeScrollbars ? 107 : values.commonControls||values.operationIcons ? 106 : usesPetalStyle(values) ? 105 : values.sharedPanel?.alpha!==undefined||values.savedMaterials ? 104 : usesBodyPaperOrTime(values) ? 103 : hasEdging(values) ? 102 : usesReadingPaper(values) ? 94 : usesRainControls(values) ? 91 : usesPaper(values) ? 90 : usesSeparateArtOrToolIcons(values) ? 89 : values.messageGrid ? 88 : hasHorizontalFlip(values) ? 87 : cropLayers(values).length ? 86 : hasAvatarStack(values) ? 85 : (values.presetContent?.images || values.presetContent?.switchStyle) ? 84 : hasAvatarSpill(values) ? 83 : values.avatarBackdrop?.layout?.translated || values.bodySideOrnament?.offsets ? 82 : values.bodySideOrnament ? 81 : values.avatarBackdrop ? 80 : values.commonPopup ? 79 : needs78(values) ? 78 : values.pageToolbars?.fold ? 77 : values.pageToolbars?.worldbook || values.pageToolbars?.extensions==='cards' ? 76 : hasCharacterLayout(values) ? 75 : hasRecentLayout(values) ? 74 : hasNewMetrics(values) ? 73 : values.homeRecentStyle || values.pcPanelLayout==='overlay' ? 72 : values.pcPanelLayout ? 71 : values.chatWallpaper?.weather ? 70 :
    values.bodyText?.dialogueColor !== undefined ? 69 :
    hasReadingContrast(values) ? 68 :
    hasSettingsControlLooks(values) ? 67 :
    values.sharedDeleteButtons ? 66 :
    values.pageAppearance?.settings?.foldArrows ? 65 :
    values.pageAppearance?.settings?.deleteThemeButton ? 64 :
    values.topbarAppearance?.shadow || values.topbarIsland?.appearance?.shadow ? 63 :
    values.regexEditor ? 62 : values.extensionManager || values.operationNotices ? 61 : values.floralMobileFinish ? 60 : 59;
  return JSON.stringify({format:WORK_FORMAT,version,...normalized},null,2)+'\n';
}

export function workFilename(name) {
  const cleaned = name.replace(/[<>:"/\\|?*\u0000-\u001f\u007f]/gu,'_').replace(/[. ]+$/u,'');
  return (cleaned || DEFAULT_WORK_NAME)+'.huijing.json';
}

export function validateWorkState(raw) {
  if (!object(raw) || Object.keys(raw).length !== 3 ||
      !Object.keys(EMPTY_WORK_STATE).every(key => Object.hasOwn(raw,key))) throw Error('当前作品记录无效。');
  return Object.fromEntries(Object.keys(EMPTY_WORK_STATE).map(key => [key,raw[key] === null ? null : normalizeWork(raw[key])]));
}

export function nextWorkState(state,action,work) {
  if (action === 'stop') return {...state,applied:null};
  const snapshot = normalizeWork(work);
  if (action === 'save') return {...state,saved:snapshot,resume:snapshot};
  if (action === 'resume') return {...state,resume:snapshot};
  if (action === 'apply') return {...state,applied:snapshot,resume:snapshot};
  throw Error('无法识别作品操作。');
}
