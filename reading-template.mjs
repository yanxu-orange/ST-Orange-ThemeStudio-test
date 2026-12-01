import { avatarCombinationScheme } from './default-layout.mjs';
import { DRAWERS, INPUT_ICONS } from './chrome.mjs';
import { newLayer } from './layers.mjs';
import { PAGE_HEADER_PAGES } from './page-headers.mjs';
import { newPageHeaderText, pageHeaderTextKey } from './page-header-scene.mjs';
import { imageKey, syncRegionOrder } from './region-layers.mjs';
import { createFloralWindow, FLORAL_WINDOW_ID, FLORAL_WINDOW_MOBILE_ID } from './reading-floral-window.mjs';
import { createDesktopPortrait, DESKTOP_PORTRAIT_ID, DESKTOP_PORTRAIT_BANNER } from './reading-desktop-portrait.mjs';
import { createFloralWindowPc, FLORAL_WINDOW_PC_ID } from './reading-floral-window-pc.mjs';
import { createDesktopPortraitMobile, DESKTOP_PORTRAIT_MOBILE_ID } from './reading-desktop-portrait-mobile.mjs';

export const READING_WORKS = Object.freeze([
  { id: 'reading-flat', name: '窗边读札 · 平铺头像', variant: 'flat', listed: false },
  { id: 'reading-framed', name: '窗边读札 · 大头像框', variant: 'framed' },
  { id: FLORAL_WINDOW_ID, name: '窗边读札 · 花窗（桌面）', variant: 'floral' },
  { id: FLORAL_WINDOW_MOBILE_ID, name: '少女之书（一）- 移动', variant: 'floral-mobile', cover: 'reading-floral-mobile-header-home', description: '平铺大头像+各页面标题区插图' },
  { id: FLORAL_WINDOW_PC_ID, name: '少女之书（一）- PC', variant: 'floral-pc', cover: 'reading-floral-mobile-header-home', description: '平铺大头像+各页面标题区插图' },
  { id: DESKTOP_PORTRAIT_ID, name: '少女之书（二）- PC', variant: 'desktop-portrait', cover: DESKTOP_PORTRAIT_BANNER, description: '小头像+头像区插画+各页面美化文字标题' },
  { id: DESKTOP_PORTRAIT_MOBILE_ID, name: '少女之书（二）- 移动', variant: 'desktop-portrait-mobile', cover: DESKTOP_PORTRAIT_BANNER, description: '小头像+头像区插画+各页面美化文字标题' },
]);
export const READING_HEADER_ASSET = 'reading-page-header';
export const READING_MAT_ASSET = 'reading-avatar-mat';
export const READING_FLAT_HOME_ASSET = 'reading-flat-header-home';

const PAPER = '#fffdf8';
const INK = '#253b3f';
const MUTED = '#526770';
const ACCENT = '#49697b';
const EDGE = '#d8e0df';
const ROSE = '#81484d';
const ROSE_EDGE = '#e4bac0';

function themedIcons(zone, controls) {
  return Object.fromEntries(controls.map(([id]) => [id, {
    mode: 'image', asset: 'reading-flat-' + zone + '-' + id.toLowerCase(), image: '',
  }]));
}

function addFlatDesign(c, caption) {
  Object.assign(c, {
    headerHeight: 256, text: '#472e31', accent: ROSE, cardBorderColor: ROSE_EDGE,
    nameFont: 'serif', nameColor: '#643c40', timeColor: '#76565a', bodyPaddingRight: 38,
  });
  for (const fill of Object.values(c.avatarFill)) Object.assign(fill, { y: 16, start: 51 });
  Object.assign(c.textItems.name, { y: 171 });
  Object.assign(caption, { size: 12, color: ROSE, width: 94 });

  const addArt = (id, name, options) => c.layers.push(newLayer('asset', {
    id: 'reading-flat-' + id, asset: 'reading-flat-' + id, name, opacity: 1, ...options,
  }));
  addArt('window-edge', '侧窗插画', {
    side: 'left', width: 35, widthUnit: 'percent', x: -12, y: -12,
    heightPercent: 71,
  });
  addArt('bookmark', '文案书签', { side: 'left', width: 241, x: -7, y: 224, opacity: .8 });
  addArt('feather', '羽毛', { side: 'left', width: 29, x: 242, y: 222, opacity: .85 });
  addArt('corner', '正文角花', {
    anchor: 'message', width: 37, x: 8, y: 258, opacity: .28,
  });
  c.layers.push(newLayer('asset', {
    id: 'reading-flat-input-corner', name: '输入框角花', asset: 'reading-flat-corner',
    anchor: 'input', side: 'right', vertical: 'bottom', width: 33, x: 45, y: 3, opacity: .36,
  }));
  c.regionOrder.header = [
    'avatar', imageKey('reading-flat-window-edge'), imageKey('reading-flat-bookmark'),
    'name', 'time', 'caption:' + caption.id, imageKey('reading-flat-feather'),
  ];
  Object.assign(c.chromeStyle.topbar, {
    enabled: true, color: PAPER, borderColor: ROSE_EDGE, iconSize: 22, gap: 4,
    icons: themedIcons('topbar', DRAWERS),
  });
  Object.assign(c.chromeStyle.input, {
    enabled: true, color: PAPER, borderColor: ROSE_EDGE, iconSize: 22, gap: 5,
    fontMode: 'chat', textColor: c.text,
    textSurface: { enabled: true, color: '#fff8f6', alpha: .88, radius: 6 },
    icons: themedIcons('input', INPUT_ICONS),
  });
}

function applyMaidenDetails(config) {
  const { stats } = config.nativeStyle;
  Object.assign(stats.floor, { prefix: 'NO.', suffix: '' });
  delete stats.tokens.label;
  delete stats.time.label;
  for (const key of ['floor', 'tokens', 'time']) {
    stats[key].leadingArt.source = { kind: 'asset', asset: 'reading-maiden-star-' + key, image: '' };
  }
  Object.assign(config.chromeStyle.input.emptyText, {
    enabled: true, idle: '水光潋滟晴方好', color: config.timeColor,
  });
  config.bodyPanel.transparentEditor = true;
  return config;
}

export function createReadingTemplate(source, work) {
  if (work.id === DESKTOP_PORTRAIT_ID) return applyMaidenDetails(createDesktopPortrait(source));
  if (work.id === DESKTOP_PORTRAIT_MOBILE_ID) return applyMaidenDetails(createDesktopPortraitMobile(source));
  if (work.id === FLORAL_WINDOW_PC_ID) return applyMaidenDetails(createFloralWindowPc(source));
  if (work.id === FLORAL_WINDOW_MOBILE_ID) return applyMaidenDetails(createFloralWindow(source, true));
  if (work.id === FLORAL_WINDOW_ID) return createFloralWindow(source);
  const flat = work.variant === 'flat';
  const c = avatarCombinationScheme(source, flat ? 'flat' : 'rectangle');
  Object.assign(c, {
    template: work.id, surface: PAPER, text: INK, accent: ACCENT, radius: 10,
    cardWidth: 740, cardPadding: 18, cardGutter: 8, cardBorderColor: EDGE,
    cardShadow: false, messageGap: 16,
    font: 'serif', fontSize: 17, lineHeight: 1.85, bodyParagraphGap: 12,
    bodyPaddingLeft: 10, bodyPaddingRight: 10, bodyIndent: true,
    nameColor: INK, nameSize: 20, timeColor: MUTED, timeSize: 12,
    headerHeight: flat ? 200 : 180,
  });
  for (const role of ['ai', 'user']) {
    if (flat) Object.assign(c.avatarFill[role], {
      enabled: true, gradient: true, color: PAPER, start: 27, opacity: 1,
    });
    else Object.assign(c.photos[role], {
      enabled: true, size: 33, widthUnit: 'percent', height: 146, ratio: '0.75',
      x: 5, y: -3, radius: 6, frameWidth: 3, frameColor: PAPER,
    });
  }
  Object.assign(c.textItems.name, { x: flat ? 0 : 43, y: flat ? 105 : 23, width: flat ? 94 : 57, weight: 600 });
  const caption = c.captions[0];
  Object.assign(caption, {
    content: '可以把自定义文案换成你想要的文案', size: 13, color: flat ? INK : MUTED,
  });
  c.headerTextStack = { captionId: caption.id };

  const { actions, swipe } = c.nativeStyle;
  // Leave separate lanes for the editing triggers and native swipe controls.
  Object.assign(actions.edit, { x: 0, y: 28 });
  Object.assign(actions.more, { x: 26, y: 28 });
  Object.assign(swipe, { x: 53, y: 28 });

  if (!flat) {
    const mat = newLayer('asset', {
      id: 'reading-photo-paper', name: '头像框衬纸', asset: READING_MAT_ASSET,
      anchor: 'avatar', scope: 'both', side: 'right', width: 100, widthUnit: 'percent',
      heightPercent: 100, x: -11, y: -7, opacity: 1,
    });
    c.layers.push(mat);
    c.regionOrder.header.unshift(imageKey(mat.id));
  } else addFlatDesign(c, caption);

  c.pageHeaders = Object.fromEntries(Object.entries(PAGE_HEADER_PAGES).map(([page, name]) => {
    const home = page === 'home';
    const header = { enabled: true, layout: 'native', placement: home ? 'native' : 'banner' };
    if (flat) Object.assign(header, {
      asset: 'reading-flat-header-' + page, height: home ? 104 : 90, x: 68, y: 50,
    });
    else {
      const title = newPageHeaderText({
        id: 'reading-page-title', name: '页头标题', content: home ? '窗边读札' : name,
        font: 'serif', size: 21, weight: 600, color: INK, x: 3, width: 94, y: home ? 69 : 14,
      });
      Object.assign(header, { height: home ? 105 : 56, scene: { images: [], texts: [title], order: [pageHeaderTextKey(title.id)] } });
    }
    return [page, header];
  }));

  if (flat) {
    // The native recent-chat cards use these common appearance groups.
    c.commonStyle = {
      text: { font: 'sans-serif', color: c.text, muted: '#76565a', accent: ROSE },
      panel: { background: PAPER, border: ROSE_EDGE, width: 1, radius: 8 },
      heading: { color: c.text, background: '#f8ebe9', size: 16, weight: 600, radius: 5 },
      button: { color: c.text, background: '#fff8f6', border: ROSE_EDGE, hover: '#f8ebe9', radius: 5 },
      field: { color: c.text, background: '#ffffff', border: ROSE_EDGE, focus: ROSE, radius: 5 },
    };
  }
  return syncRegionOrder(c);
}
