import { avatarCombinationScheme } from './default-layout.mjs';
import { enableHeaderCanvas } from './header-canvas.mjs';
import { newLayer } from './layers.mjs';
import { imageKey, syncRegionOrder } from './region-layers.mjs';
import { addMobileFloralPages } from './reading-floral-pages.mjs';

export const FLORAL_WINDOW_ID = 'reading-floral-window';
export const FLORAL_WINDOW_MOBILE_ID = 'reading-floral-window-mobile';
export const FLORAL_WINDOW_FRAME = 'reading-floral-ref-frame';
const mobileFooterAsset=key=>({kind:'asset',asset:'reading-floral-ref-'+key+'-mobile',image:''});

export function createFloralWindow(source, mobile=false) {
  const c = avatarCombinationScheme(source, 'flat');
  Object.assign(c, {
    template: mobile?FLORAL_WINDOW_MOBILE_ID:FLORAL_WINDOW_ID,
    headerHeight: 419, cardWidth: 740, cardPadding: 16, cardGutter: 8,
    surface: '#fdf7f2', text: '#583b3d', accent: '#a26371',
    radius: 20, cardBorderColor: '#edc5c9', cardShadow: false, messageGap: 26,
    font: 'serif', fontSize: 22, lineHeight: 1.8, bodyInset: 20,
    bodyPaddingLeft: 22, bodyPaddingRight: 12, bodyParagraphGap: 0, bodyIndent: false,
    nameFont: 'serif', nameSize: 31, nameColor: '#783e4a', timeSize: 20, timeColor: '#805459',
    bodyPanel: {
      color: '#fffbf7', borderColor: '#e8c9c6', radius: 14, paddingY: 32.5, artBehindText: true,
      cornerAsset: 'reading-floral-ref-body-book', topLeftAsset: 'reading-floral-ref-body-left',
      topRightAsset: 'reading-floral-ref-body-leaves',
    },
    lowerPanel: { color: '#fdf7f2', borderColor: '#dcacb5', pageColor: '#f4d9d9', pageEdge: '#d6a4af', radius: 16, referenceSpacing: true, referenceStats: true },
  });
  if(mobile){
    Object.assign(c,{headerHeight:221,cardWidth:390,cardPadding:8,cardGutter:0,
      canvasBackground:'legacy-solid',background:'#f8f7f5',surface:'#fcfbfa',
      bodyInset:10,bodyPaddingLeft:12,bodyPaddingRight:12,fontSize:14,lineHeight:24/14,
      nameSize:18,nameColor:'#713640',timeSize:10,timeFont:'serif',timeColor:'#79505a',radius:10,messageGap:19});
    Object.assign(c.bodyPanel,{color:'#fffefd',radius:8,paddingY:12,borderColor:'#f8eae5',artVeil:10});
    Object.assign(c.lowerPanel,{color:c.surface,pageColor:'#f4eded',radius:8,mobileProfile:true,mobileDetail:true,statDividerHeight:10,statGroupGap:24,mobileFooterFinish:true});
  }
  for (const fill of Object.values(c.avatarFill)) Object.assign(fill, {
    enabled: true, x: mobile?68:50, y: mobile?14:22, gradient: false,
  });
  Object.assign(c.textItems.name, { x: 0, y: -c.cardPadding, width: 'auto', weight: mobile?700:500 });
  c.captions = [];
  c.headerTextStack = {
    captionId: '',
    presentation: {
      belowAvatar: true, referenceLayout: true,
      nameAsset: 'reading-floral-ref-book', timeAsset: 'reading-floral-ref-calendar',
      timeBackground: '#f9ede8', underlineAsset: mobile?'reading-floral-ref-underline-mobile':'reading-floral-ref-underline',
      endAsset: 'reading-floral-ref-quill', dividerColor: mobile?'#f3d8d8':'#dfadb5',
      ...(mobile?{timeTextInset:22,mobileReferenceFinish:true}:{}),
    },
  };

  const { nativeStyle } = c;
  nativeStyle.footerBar = true;
  nativeStyle.actions.size = mobile?11:12;
  for (const [key, text] of [['edit', '编辑'], ['more', '更多']]) {
    Object.assign(nativeStyle.actions[key], { position: 'footer', x: 0, y: mobile?20:45, mode: 'text', text });
    if(mobile)Object.assign(nativeStyle.actions[key],{mode:'image',source:mobileFooterAsset(key),imageWidth:key==='edit'?60:55,imageHeight:24});
  }
  nativeStyle.stats.size = mobile?10:17;
  nativeStyle.stats.color = mobile?'#613c40':'#69464a';
  for (const key of ['floor', 'tokens', 'time']) {
    Object.assign(nativeStyle.stats[key], { position: 'footer', anchor: 'left', x: 0, y: mobile?22:54 });
    if(mobile)nativeStyle.stats[key].leadingArt={mode:'image',source:mobileFooterAsset(key),imageSize:12,
      ...(key==='floor'?{}:{textGap:key==='tokens'?2:0})};
  }
  Object.assign(nativeStyle.stats.floor, { prefix: '第 ', suffix: ' 楼' });
  nativeStyle.stats.tokens.label = { text: 'Token ', style: null, gap: 0 };
  nativeStyle.stats.time.label = { text: '生成 ', style: null, gap: 0 };
  Object.assign(nativeStyle.swipe, {
    position: 'footer', layout: 'compact', size: 12, gap: 6, x: 0, y: mobile?50:99,
    hideHistory: false, hideLatest: false,
    left: { mode: 'default', text: '上一版' }, right: { mode: 'default', text: '下一版' },
  });

  const next = enableHeaderCanvas(c, c.cardWidth);
  next.headerCanvas.textScale = 'fixed';
  const frame = newLayer('asset', {
    id: 'reading-floral-frame', name: '花叶相框', asset: FLORAL_WINDOW_FRAME,
    anchor: 'avatar', side: 'left', width: 100, widthUnit: 'percent', x: 0, y: 0, opacity: 1,
    imageSizing: { mode: 'manual', fit: 'fill', height: 100, heightUnit: 'percent',
      lockRatio: false, ratio: 1230 / 697, driver: 'width', focalX: 50, focalY: 50 },
  });
  next.layers.push(frame, newLayer('asset', {
    id: 'reading-floral-divider', name: '书页分隔线', anchor: 'footer', asset: mobile?'reading-floral-ref-divider-mobile-aligned':'reading-floral-ref-divider',
    side: 'left', width: 100, widthUnit: 'percent', x: 0, y: 0, opacity: 1,
    imageSizing: { mode: 'manual', fit: 'fill', height: mobile?16:26, heightUnit: 'px',
      lockRatio: false, ratio: 1196 / 48, driver: 'width', focalX: 50, focalY: 50 },
  }));
  next.regionOrder.header = ['avatar', imageKey(frame.id), 'name', 'time'];
  if (mobile) addMobileFloralPages(next);
  return syncRegionOrder(next);
}
