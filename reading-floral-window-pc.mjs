import { addMobileFloralPages } from './reading-floral-pages.mjs';
import { createFloralWindow } from './reading-floral-window.mjs';
import { syncRegionOrder } from './region-layers.mjs';

export const FLORAL_WINDOW_PC_ID = 'reading-floral-window-pc';
const footerAsset = key => ({ kind: 'asset', asset: 'reading-floral-ref-' + key + '-mobile', image: '' });
const bannerHeights = {
  home: 156, presets: 72, connection: 110, worldbook: 102, settings: 100,
  backgrounds: 100, extensions: 90, personas: 96, characters: 74, formatting: 110,
};

export function createFloralWindowPc(source) {
  const c = createFloralWindow(source);
  Object.assign(c, {
    template: FLORAL_WINDOW_PC_ID, canvasBackground: 'legacy-solid', background: '#f8f7f5',
    surface: '#fcfbfa', text: '#583b3d', accent: '#a26371', messageGap: 20,
    fontSize: 19, lineHeight: 1.7, bodyInset: 20, bodyPaddingLeft: 24, bodyPaddingRight: 24,
    bodyParagraphGap: 5, nameSize: 30, nameColor: '#713640', timeFont: 'serif',
    timeSize: 17, timeColor: '#633c42',
  });
  c.headerCanvas.bodyGap = 8;
  c.textItems.name.weight = 700;
  c.textItems.time.weight = 600;
  Object.assign(c.bodyPanel, {
    color: '#fffefd', borderColor: '#f0ddd7', paddingY: 20, artVeil: 10,
  });
  Object.assign(c.lowerPanel, {
    color: c.surface, borderColor: '#eddbd6', pageColor: '#f4eded', pageEdge: '#e5ced3',
    referenceStats: false, footerOutline: true,
  });

  const native = c.nativeStyle;
  native.footerStatSeparators = true;
  Object.assign(native.stats, { size: 12, color: '#613c40' });
  for (const [key, width] of [['edit', 82], ['more', 75]]) {
    Object.assign(native.actions[key], { mode: 'image', source: footerAsset(key), imageWidth: width, imageHeight: 33 });
  }
  for (const key of ['floor', 'tokens', 'time']) {
    native.stats[key].leadingArt = { mode: 'image', source: footerAsset(key), imageSize: 16 };
  }

  addMobileFloralPages(c);
  for (const [page, height] of Object.entries(bannerHeights)) c.pageHeaders[page].height = height;
  c.pageHeaders.presets.x = 90;
  Object.assign(c.chromeStyle.topbar, { slot: 38, iconSize: 23, gap: 4, padY: 4 });
  Object.assign(c.chromeStyle.input, { slot: 38, iconSize: 22, minHeight: 50, gap: 6, padX: 8, padY: 8 });
  return syncRegionOrder(c);
}
