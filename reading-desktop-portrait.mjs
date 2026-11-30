import { avatarCombinationScheme } from './default-layout.mjs';
import { DRAWERS, INPUT_ICONS } from './chrome.mjs';
import { newLayer } from './layers.mjs';
import { newPageHeaderImage, newPageHeaderText, pageHeaderImageKey, pageHeaderTextKey } from './page-header-scene.mjs';
import { imageKey, syncRegionOrder } from './region-layers.mjs';

export const DESKTOP_PORTRAIT_ID = 'reading-desktop-portrait';
export const DESKTOP_PORTRAIT_BANNER = DESKTOP_PORTRAIT_ID + '-banner';
const PAPER = '#fdf9f5';
const INK = '#52393a';
const MUTED = '#685d60';
const SUBTITLE_INK = '#806970';
const ROSE = '#854453';
const BORDER = '#eab8c3';
const assetId = name => DESKTOP_PORTRAIT_ID + '-' + name;
const artwork = name => ({ kind: 'asset', asset: assetId(name), image: '' });
const icons = (zone, controls) => Object.fromEntries(controls.map(([id]) => [id, {
  mode: 'image', asset: 'reading-flat-' + zone + '-' + id.toLowerCase(), image: '',
}]));

function desktopPageHeaders(config) {
  const captions = {
    presets: {
      kobold: 'KOBOLD MODEL PRESETS', novel: 'NOVELAI MODEL PRESETS',
      openai: 'CHAT MODEL PRESETS', textgenerationwebui: 'TEXT MODEL PRESETS',
    },
    connection: { api: 'SERVICE PROFILES', profile: 'SERVICE PROFILES' },
    worldbook: { title: 'STORY NOTES' },
    backgrounds: { title: 'SCENE LIBRARY' },
    extensions: { title: 'ADD-ON TOOLS' },
    personas: { title: 'YOUR IDENTITY' },
    formatting: { title: 'REPLY TEMPLATES' },
  };
  for (const [page, texts] of Object.entries(captions)) {
    Object.assign(config.pageHeaders[page], {
      enabled: true, layout: 'standard', placement: 'banner',
      titleFlow: 'compact',
      titleSize: 22, titleWeight: 600, titleColor: INK,
      titleStyle: { font: 'serif', fontLink: null, lineHeight: 1.3, letterSpacing: .6 },
      titleSubtitle: { texts, style: {
        font: 'sans-serif', fontLink: null, size: 10.5, weight: 400, color: SUBTITLE_INK, lineHeight: 1.45, letterSpacing: 1.2,
      } },
      titleDecoration: { shape: 'line', size: 12, color: ROSE, x: 0, y: -2 },
    });
  }

  const scenes = [
    ['settings', '界面与偏好', 'DISPLAY & PREFERENCES'],
    ['characters', '角色'],
  ];
  for (const [page, label, sublabel] of scenes) {
    const settings = page === 'settings';
    const titleX = settings ? 4.45 : 4;
    const title = newPageHeaderText({
      id: 'desktop-page-title', name: '页头标题', content: label,
      font: 'serif', size: 22, weight: 600, color: INK, x: titleX, y: 8, width: 92,
    });
    const texts = [title];
    if (sublabel) texts.push(newPageHeaderText({
      id: 'desktop-page-subtitle', name: '页头副题', content: sublabel,
      font: 'sans-serif', size: 10.5, weight: 400, color: SUBTITLE_INK, x: titleX, y: 36, width: 92,
    }));
    const line = newPageHeaderImage('shape', {
      id: 'desktop-page-rule', name: settings ? '标题短线' : '页头细线', shape: 'rectangle',
      side: 'left', x: settings ? 5 : 14, y: settings ? 20 : 40, width: settings ? 1.875 : 90, widthUnit: 'percent',
      height: settings ? 2 : 1, cornerRadius: 0, opacity: 1, color: settings ? ROSE : '#debec4',
    });
    Object.assign(config.pageHeaders[page], {
      enabled: true, layout: settings ? 'standard' : 'native', placement: 'banner', height: sublabel ? 65 : 49, asset: assetId('header-paper'),
      scene: {
        images: [line], texts,
        order: [pageHeaderImageKey(line.id), ...texts.map(({ id }) => pageHeaderTextKey(id))],
      },
    });
  }
}

export function createDesktopPortrait(source) {
  const c = avatarCombinationScheme(source, 'rectangle');
  Object.assign(c, {
    template: DESKTOP_PORTRAIT_ID, version: 11, headerCanvas: { width: 740, bodyGap: 5, singleLineName: true },
    headerHeight: 270, cardWidth: 740, cardPadding: 16, cardGutter: 8, radius: 20,
    cardBorderColor: BORDER, cardShadow: false, messageGap: 18,
    surface: PAPER, text: INK, accent: ROSE,
    font: 'serif', fontSize: 18, lineHeight: 1.5, bodyInset: 17,
    bodyPaddingLeft: 48, bodyPaddingRight: 34, bodyParagraphGap: 4, bodyIndent: false,
    nameFont: 'serif', nameSize: 24, nameColor: '#623a3b',
    timeFont: 'serif', timeSize: 15, timeColor: '#503338',
    bodyPanel: {
      color: '#fffcf9', borderColor: '#ebcfd1', radius: 11, paddingY: 7,
      cornerAsset: assetId('body-leaves'), artBehindText: true, artVeil: 12,
    },
  });
  for (const photo of Object.values(c.photos)) Object.assign(photo, {
    enabled: true, size: 88, widthUnit: 'px', height: 88, ratio: '1', radius: 44,
    x: 2, y: -166, frameWidth: 0, frameColor: BORDER, asset: '', image: '',
  });

  Object.assign(c.textItems.name, { x: 104, y: 183, width: 102, weight: 700 });
  Object.assign(c.textItems.time, { x: 127, y: 222, width: 225, weight: 600 });
  delete c.headerTextStack;
  const caption = c.captions[0];
  Object.assign(caption, {
    name: '书签文案', content: '可以把自定义文案换成你想要的文案',
    x: 422, y: 205, width: 272, size: 16, font: 'serif', color: ROSE,
  });

  const layer = (name, label, options) => newLayer('asset', {
    id: assetId(name), asset: assetId(name), name: label, opacity: 1, side: 'left', ...options,
  });
  c.layers.push(
    layer('banner', '仰脸小猫横幅', {
      width: 738, x: -15, y: -15,
      imageSizing: { mode: 'manual', fit: 'cover', height: 199, heightUnit: 'px',
        lockRatio: false, ratio: 738 / 199, driver: 'width', focalX: 50, focalY: 50 },
    }),
    layer('avatar-rim', '头像白粉描边', { anchor: 'avatar', width: 100, widthUnit: 'percent', x: 0, y: 0 }),
    layer('quill-line-long', '姓名羽笔和细线', { width: 120, x: 210, y: 190 }),
    layer('clock', '时间钟图案', { width: 17, x: 104, y: 220 }),
    layer('bookmark', '文案书签', { width: 354, x: 352, y: 200 }),
  );
  c.regionOrder.header = [
    imageKey(assetId('banner')), 'avatar', imageKey(assetId('avatar-rim')), imageKey(assetId('quill-line-long')),
    imageKey(assetId('clock')), imageKey(assetId('bookmark')), 'name', 'time', 'caption:' + caption.id,
  ];
  const reasoning = c.reasoningStyle;
  reasoning.actions = { appearance: { foreground: ROSE, background: '#fffcf9', borderColor: '#ebcfd1', borderWidth: 1 } };
  Object.assign(reasoning.entry, {
    content: '查看思维', headerOverlay: { center: 46.474, rise: 27, size: 48.7 },
  });
  Object.assign(reasoning.entry.background, {
    mode: 'image', source: artwork('reasoning-flower'), fit: 'contain', opacity: .78,
  });
  Object.assign(reasoning.body, { fontSource: 'body', size: 15, color: INK });
  Object.assign(reasoning.body.container, {
    background: 'color', color: '#fffcf9', borderWidth: 1, borderColor: '#ebcfd1',
    radius: 8, paddingX: 14, paddingY: 11,
  });

  const { actions, stats, swipe } = c.nativeStyle;
  c.nativeStyle.footerBar = true;
  c.nativeStyle.footerStatSeparators = true;
  for (const key of ['edit', 'more']) Object.assign(actions[key], {
    position: 'footer', x: 0, y: 20, mode: 'image',
    source: artwork(key), imageWidth: 88, imageHeight: 30,
  });
  Object.assign(stats, { size: 12, color: INK });
  for (const key of ['floor', 'tokens', 'time']) Object.assign(stats[key], {
    position: 'footer', x: 0, y: 24, anchor: 'left',
    leadingArt: { mode: 'image', source: artwork(key), imageSize: 17 },
  });
  Object.assign(stats.floor, { prefix: '第 ', suffix: ' 楼' });
  Object.assign(swipe, {
    position: 'footer', x: 0, y: 58, gap: 6, layout: 'compact',
    left: { mode: 'default', text: '上一版' }, right: { mode: 'default', text: '下一版' },
  });

  Object.assign(c.chromeStyle.topbar, {
    enabled: true, color: PAPER, borderColor: BORDER, iconSize: 22, gap: 4,
    icons: icons('topbar', DRAWERS),
  });
  Object.assign(c.chromeStyle.input, {
    enabled: true, color: PAPER, borderColor: BORDER, iconSize: 22, gap: 5,
    fontMode: 'chat', textColor: INK, textSurface: { enabled: true, color: '#fff8f6', alpha: .88, radius: 6 },
    icons: icons('input', INPUT_ICONS),
  });

  c.commonStyle = {
    text: { font: 'sans-serif', color: INK, muted: MUTED, accent: ROSE },
    panel: { background: '#fdfaf9', border: '#e6dadb', width: 1, radius: 9 },
    heading: { color: INK, background: '#f2e7e9', size: 16, weight: 600, radius: 5 },
    button: { color: INK, background: '#fcf5f5', border: '#dfcbd0', hover: '#f0e2e6', radius: 5 },
    field: { color: INK, background: '#fffdfc', border: '#dfcbd0', focus: ROSE, radius: 5 },
  };
  desktopPageHeaders(c);
  const home = c.pageHeaders.home;
  Object.assign(home, { enabled: true, layout: 'native', placement: 'banner' });
  home.native.styleSurface = true;
  Object.assign(c.pageStyle.presets, { promptList: true, sliderTip: 'flow' });
  return syncRegionOrder(c);
}
