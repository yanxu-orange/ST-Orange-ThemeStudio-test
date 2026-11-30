import { createDesktopPortrait, DESKTOP_PORTRAIT_ID } from './reading-desktop-portrait.mjs';
import { syncRegionOrder } from './region-layers.mjs';

export const DESKTOP_PORTRAIT_MOBILE_ID = 'reading-desktop-portrait-mobile';

export function createDesktopPortraitMobile(source) {
  const c = createDesktopPortrait(source);
  Object.assign(c, {
    template: DESKTOP_PORTRAIT_MOBILE_ID, cardWidth: 390, headerHeight: 142,
    cardPadding: 8, cardGutter: 0, radius: 11, messageGap: 14,
    fontSize: 16, lineHeight: 1.6, bodyInset: 10,
    bodyPaddingLeft: 14, bodyPaddingRight: 14, nameSize: 12.7, timeSize: 8, timeColor: '#795f63',
  });
  c.headerCanvas.width = 390;
  for (const photo of Object.values(c.photos)) {
    Object.assign(photo, { size: 46, height: 46, radius: 23, x: 0, y: -88 });
  }
  Object.assign(c.textItems.name, { x: 54, y: 97, width: 72 });
  Object.assign(c.textItems.time, { x: 54, y: 117, width: 106, weight: 500 });
  Object.assign(c.captions[0], {
    x: 226, y: 109, width: 140, size: 8.5, lineHeight: 1.2,
  });

  const art = key => c.layers.find(layer => layer.id === DESKTOP_PORTRAIT_ID + '-' + key);
  const banner = art('banner');
  Object.assign(banner, { x: -7, y: -7, width: 388 });
  Object.assign(banner.imageSizing, { height: 105, ratio: 388 / 105 });
  Object.assign(art('quill-line-long'), { x: 111, y: 100, width: 62 });
  const clock = art('clock');
  c.layers = c.layers.filter(layer => layer !== clock);
  Object.assign(art('bookmark'), { x: 188, y: 106, width: 183 });
  Object.assign(c.bodyPanel, { radius: 8, paddingY: 9 });

  Object.assign(c.reasoningStyle.entry.headerOverlay, { rise: 15, size: 26, minWidth: 300 });
  Object.assign(c.reasoningStyle.body.container, { paddingX: 12, paddingY: 8 });
  c.lowerPanel = {
    color: c.surface, borderColor: '#ead7d5', pageColor: '#f7f1ee', pageEdge: '#ead7d5', radius: 9,
    referenceSpacing: true, referenceStats: true, mobileProfile: true, mobileDetail: true,
    footerOutline: true, statDividerHeight: 10, statGroupGap: 16,
  };
  const { actions, stats, swipe } = c.nativeStyle;
  delete c.nativeStyle.footerStatSeparators;
  Object.assign(actions.edit, { imageWidth: 54, imageHeight: 24 });
  Object.assign(actions.more, { imageWidth: 50, imageHeight: 24 });
  stats.size = 10;
  for (const key of ['floor','tokens','time']) {
    stats[key].y = 22;
    stats[key].leadingArt.imageSize = 12;
  }
  Object.assign(swipe, { size: 12, y: 50 });
  return syncRegionOrder(c);
}
