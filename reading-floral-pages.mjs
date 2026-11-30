import { DRAWERS, INPUT_ICONS } from './chrome.mjs';
import { newLayer } from './layers.mjs';
import { PAGE_HEADER_PAGES } from './page-headers.mjs';
import { newPageHeaderText, pageHeaderTextKey } from './page-header-scene.mjs';

const paper = '#fffaf5';
const ink = '#583b3d';
const muted = '#79505a';
const rose = '#81484d';
const edge = '#e9c5c7';
const blush = '#f9ede8';
const floralBanners = {
  home: 'home', backgrounds: 'backgrounds', extensions: 'extensions',
  connection: 'connection-sailboat', personas: 'personas-coast', characters: 'characters-snow-lake',
  worldbook: 'worldbook-moonlit-meadow',
  presets: 'presets-sunny-windmill', formatting: 'formatting-reading-tea', settings: 'settings-snow-cottage',
};

function readingIcons(zone, entries) {
  return Object.fromEntries(entries.map(([id]) => [id, {
    mode: 'image', asset: `reading-flat-${zone}-${id.toLowerCase()}`, image: '',
  }]));
}

export function addMobileFloralPages(config) {
  const { topbar, input } = config.chromeStyle;
  Object.assign(topbar, {
    enabled: true, color: paper, borderColor: edge, radius: 6,
    slot: 34, padY: 3, gap: 3, iconSize: 22,
    icons: readingIcons('topbar', DRAWERS),
  });
  Object.assign(input, {
    enabled: true, color: '#faf9f8', borderColor: edge, radius: 9,
    layout: 'stacked',
    fontMode: 'chat', textColor: ink, size: 15, minHeight: 42,
    slot: 34, iconSize: 20, gap: 4, padX: 6, padY: 6,
    textSurface: { enabled: true, color: '#f4f0f1', alpha: 1, radius: 7 },
    icons: readingIcons('input', INPUT_ICONS),
  });
  config.layers.push(newLayer('asset', {
    id: 'reading-floral-input-leaves', name: '输入区花叶', asset: 'reading-floral-ref-body-leaves',
    anchor: 'input', side: 'right', vertical: 'bottom', width: 35, x: 2, y: 1, opacity: .42,
  }));

  config.commonStyle = {
    text: { font: 'sans-serif', color: ink, muted, accent: rose },
    panel: { background: paper, border: edge, width: 1, radius: 8 },
    heading: { color: ink, background: blush, size: 16, weight: 600, radius: 5 },
    button: { color: ink, background: '#fff7f3', border: edge, hover: blush, radius: 5 },
    field: { color: ink, background: '#fffdf9', border: edge, focus: rose, radius: 5 },
  };
  Object.assign(config.pageStyle.presets, { promptList: true, sliderTip: 'flow' });

  config.pageHeaders = Object.fromEntries(Object.entries(PAGE_HEADER_PAGES).map(([page, name]) => {
    const home = page === 'home';
    const floralBanner = floralBanners[page];
    const title = newPageHeaderText({
      id: 'reading-floral-page-title', name: '页面标题', content: home ? '窗边读札' : name,
      font: 'serif', size: home ? 23 : 21, weight: 600, color: ink,
      x: 5, width: 64, y: home ? 57 : 16, visible: false,
    });
    const header = {
      enabled: true, layout: 'native', placement: 'banner',
      asset: floralBanner ? `reading-floral-mobile-header-${floralBanner}` : `reading-flat-header-${page}`,
      height: home ? 92 : 60, fit: 'cover', x: page === 'worldbook' ? 54 : floralBanner ? 50 : 34,
      y: page === 'presets' ? 10 : 50,
      scene: { images: [], texts: [title], order: [pageHeaderTextKey(title.id)] },
    };
    if (home) header.native = { hideLogo: false, styleSurface: true };
    return [page, header];
  }));
}
