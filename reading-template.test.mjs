import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BUILTIN_TEMPLATES } from './builtin-template-library.mjs';
import { assetUrl } from './catalog.mjs';
import { DRAWERS, INPUT_ICONS } from './chrome.mjs';
import { PAGE_HEADER_PAGES } from './page-headers.mjs';
import { READING_HEADER_ASSET, READING_MAT_ASSET, READING_WORKS } from './reading-template.mjs';
import { DESKTOP_PORTRAIT_BANNER, DESKTOP_PORTRAIT_ID } from './reading-desktop-portrait.mjs';
import { FLORAL_WINDOW_FRAME, FLORAL_WINDOW_ID, FLORAL_WINDOW_MOBILE_ID } from './reading-floral-window.mjs';
import { FLORAL_WINDOW_PC_ID } from './reading-floral-window-pc.mjs';
import { DESKTOP_PORTRAIT_MOBILE_ID } from './reading-desktop-portrait-mobile.mjs';
import { mobileFooterExtra } from './footer-bar.mjs';
import { createSchemeModel } from './scheme-model.mjs';
import { assessControls } from './theme-export/engine/controls/assess-controls.mjs';
import { assessHeaders } from './theme-export/engine/headers/headers.mjs';

test('reading works open with native portraits and footer controls, and keep each page independently editable', () => {
  const model = createSchemeModel();
  assert.deepEqual(BUILTIN_TEMPLATES.map(work => work.id), ['spring','reading-framed',FLORAL_WINDOW_ID,FLORAL_WINDOW_MOBILE_ID,FLORAL_WINDOW_PC_ID,DESKTOP_PORTRAIT_ID,DESKTOP_PORTRAIT_MOBILE_ID]);
  assert.ok(model.templates['reading-flat'], 'the delisted configuration still loads');
  assert.deepEqual(BUILTIN_TEMPLATES.find(work => work.id === DESKTOP_PORTRAIT_ID), {
    id: DESKTOP_PORTRAIT_ID, name: '少女之书（二）- PC', description: '小头像+头像区插画+各页面美化文字标题',
  });
  assert.deepEqual(BUILTIN_TEMPLATES.find(work => work.id === FLORAL_WINDOW_MOBILE_ID), {
    id: FLORAL_WINDOW_MOBILE_ID, name: '少女之书（一）- 移动', description: '平铺大头像+各页面标题区插图',
  });
  assert.deepEqual(BUILTIN_TEMPLATES.find(work => work.id === FLORAL_WINDOW_PC_ID), {
    id: FLORAL_WINDOW_PC_ID, name: '少女之书（一）- PC', description: '平铺大头像+各页面标题区插图',
  });
  const mobileCover = READING_WORKS.find(work => work.id === FLORAL_WINDOW_MOBILE_ID).cover;
  assert.equal(mobileCover, model.templates[FLORAL_WINDOW_MOBILE_ID].pageHeaders.home.asset);
  assert.ok(readFileSync(new URL(assetUrl(mobileCover))).length > 0);
  assert.equal(readFileSync(new URL(assetUrl('reading-floral-mobile-header-formatting-reading-tea'))).subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  for (const { id, variant } of READING_WORKS) {
    const flat = variant === 'flat';
    const work = model.validate(model.templates[id]);
    assert.equal(work.template, id);
    assert.deepEqual(model.validate(JSON.parse(JSON.stringify(work))), work);
    if ([FLORAL_WINDOW_MOBILE_ID, FLORAL_WINDOW_PC_ID, DESKTOP_PORTRAIT_ID, DESKTOP_PORTRAIT_MOBILE_ID].includes(id)) {
      const { stats } = work.nativeStyle;
      assert.deepEqual(work.chromeStyle.input.emptyText, {
        enabled: true, idle: '水光潋滟晴方好', generating: '', color: work.timeColor, size: 16,
      });
      assert.equal(work.bodyPanel.transparentEditor, true);
      assert.equal(stats.floor.prefix, 'NO.');
      assert.equal(stats.floor.suffix, '');
      assert.equal(stats.tokens.label, undefined);
      assert.equal(stats.time.label, undefined);
      for (const key of ['floor', 'tokens', 'time']) {
        const asset = 'reading-maiden-star-' + key;
        assert.deepEqual(stats[key].leadingArt.source, { kind: 'asset', asset, image: '' });
        assert.match(readFileSync(new URL(assetUrl(asset)), 'utf8'), /fill="none" stroke="#995465"/);
      }
    } else {
      assert.equal(work.chromeStyle.input.emptyText.enabled, false);
      assert.equal(work.bodyPanel?.transparentEditor, undefined);
    }
    if (id === DESKTOP_PORTRAIT_MOBILE_ID) {
      const desktop=model.templates[DESKTOP_PORTRAIT_ID];
      assert.equal(work.cardWidth,390);
      assert.equal(work.cardGutter,0);
      assert.equal(work.headerCanvas.width,390);
      assert.equal(work.headerCanvas.textScale,undefined);
      assert.equal(work.headerHeight,142);
      assert.equal(work.photos.ai.size,46);
      assert.ok(work.cardPadding-work.photos.ai.y+work.photos.ai.height<=work.headerHeight);
      assert.equal(work.photos.ai.image,'');
      assert.equal(work.fontSize,16);
      assert.equal(work.nameSize,12.7);
      assert.equal(work.timeSize,8);
      assert.equal(work.textItems.time.x,work.textItems.name.x);
      assert.ok(desktop.layers.some(layer=>layer.id.endsWith('-clock')));
      assert.ok(!work.layers.some(layer=>layer.id.endsWith('-clock')));
      assert.ok(!work.regionOrder.header.some(key=>key.endsWith('-clock')));
      const bookmark=work.layers.find(layer=>layer.id.endsWith('-bookmark'));
      assert.equal(bookmark.imageSizing,undefined);
      assert.equal(bookmark.width,183);
      assert.equal(work.captions[0].content,desktop.captions[0].content);
      assert.ok(work.captions[0].x>bookmark.x);
      assert.ok(work.captions[0].x+work.captions[0].width<=bookmark.x+bookmark.width);
      assert.ok(work.captions[0].y>=bookmark.y&&work.captions[0].y<work.textItems.time.y);
      assert.ok(work.captions[0].width>work.captions[0].content.length*work.captions[0].size);
      assert.deepEqual(work.pageHeaders,desktop.pageHeaders);
      assert.deepEqual(work.reasoningStyle.actions,desktop.reasoningStyle.actions);
      assert.equal(work.reasoningStyle.entry.headerOverlay.minWidth,300);
      assert.equal(work.lowerPanel.footerOutline,true);
      assert.equal(mobileFooterExtra(390),0);
      assert.ok(mobileFooterExtra(320)>0);
      for(const key of ['edit','more'])assert.equal(work.nativeStyle.actions[key].source.asset,desktop.nativeStyle.actions[key].source.asset);
      for(const key of ['floor','tokens','time'])assert.equal(work.nativeStyle.stats[key].leadingArt.source.asset,desktop.nativeStyle.stats[key].leadingArt.source.asset);
      assert.deepEqual(assessControls(work).diagnostics,[]);
      assert.deepEqual(assessHeaders(work),[]);
      continue;
    }
    if (id === DESKTOP_PORTRAIT_ID) {
      assert.equal(work.headerCanvas.width, 740);
      assert.equal(work.layers[0].asset, DESKTOP_PORTRAIT_BANNER);
      assert.deepEqual(work.regionOrder.header.slice(0, 2), ['image:' + work.layers[0].id, 'avatar']);
      assert.equal(work.captions[0].content, '可以把自定义文案换成你想要的文案');
      for (const photo of Object.values(work.photos)) {
        assert.equal(photo.enabled, true);
        assert.equal(photo.radius * 2, photo.size);
        assert.equal(photo.asset, '');
        assert.equal(photo.image, '');
      }
      assert.ok(Object.values(work.avatarFill).every(fill => !fill.enabled));
      assert.equal(work.nativeStyle.footerBar, true);
      assert.equal(work.nativeStyle.footerStatSeparators, true);
      assert.equal(work.nativeStyle.actions.edit.y, work.nativeStyle.actions.more.y);
      assert.ok(work.nativeStyle.swipe.y > work.nativeStyle.actions.more.y);
      assert.equal(work.nativeStyle.swipe.left.mode, 'default');
      assert.equal(work.nativeStyle.swipe.right.mode, 'default');
      assert.equal(work.pageHeaders.home.layout, 'native');
      assert.equal(work.pageHeaders.home.native.styleSurface, true);
      assert.equal(work.pageHeaders.home.asset, '');
      assert.equal(work.pageHeaders.home.title, '');
      assert.deepEqual(work.pageHeaders.home.scene.texts, []);
      for (const [page, header] of Object.entries(work.pageHeaders)) {
        assert.equal(header.enabled, true, page);
        if (page === 'home') continue;
        if (['settings', 'characters'].includes(page)) {
          assert.equal(header.layout, page === 'settings' ? 'standard' : 'native');
          assert.equal(header.asset, 'reading-desktop-portrait-header-paper');
          assert.equal(header.scene.texts.length, page === 'settings' ? 2 : 1);
          assert.equal(header.height, page === 'settings' ? 65 : 49);
          assert.equal(header.scene.images[0].height, page === 'settings' ? 2 : 1);
        } else {
          assert.equal(header.layout, 'standard');
          assert.equal(header.titleFlow, 'compact');
          assert.equal(header.titleStyle.font, 'serif');
          assert.equal(header.titleDecoration.shape, 'line');
          assert.ok(Object.values(header.titleSubtitle.texts).every(text => /^[A-Z -]+$/.test(text)), page);
          assert.equal(header.titleSubtitle.style.letterSpacing, 1.2);
        }
      }
      assert.deepEqual(assessControls(work).diagnostics, []);
      assert.deepEqual(assessHeaders(work), []);
      continue;
    }
    if (id === FLORAL_WINDOW_PC_ID) {
      const mobile = model.templates[FLORAL_WINDOW_MOBILE_ID];
      assert.equal(work.headerHeight,419);
      assert.equal(work.headerCanvas.width,740);
      assert.equal(work.cardWidth,740);
      assert.equal(work.headerTextStack.presentation.belowAvatar,true);
      assert.ok(Object.values(work.avatarFill).every(fill=>fill.enabled));
      assert.equal(work.layers[0].asset,FLORAL_WINDOW_FRAME);
      assert.equal(work.nativeStyle.footerStatSeparators,true);
      assert.equal(work.lowerPanel.footerOutline,true);
      assert.equal(work.textItems.time.weight,600);
      assert.equal(work.nativeStyle.actions.edit.mode,'image');
      assert.equal(work.nativeStyle.actions.more.mode,'image');
      assert.equal(work.nativeStyle.actions.edit.y,work.nativeStyle.actions.more.y);
      assert.ok(work.nativeStyle.swipe.y>work.nativeStyle.actions.more.y+33);
      assert.equal(work.chromeStyle.topbar.slot,38);
      assert.equal(work.chromeStyle.input.layout,'stacked');
      assert.ok(work.chromeStyle.input.minHeight>mobile.chromeStyle.input.minHeight);
      for(const [page,header] of Object.entries(work.pageHeaders)){
        const mobileHeader=mobile.pageHeaders[page];
        assert.equal(header.layout,'native',page);
        assert.equal(header.asset,mobileHeader.asset,page);
        assert.ok(header.height>mobileHeader.height,page);
      }
      assert.equal(work.pageHeaders.presets.height,72);
      assert.equal(work.pageHeaders.presets.x,90);
      assert.equal(work.pageHeaders.characters.height,74);
      assert.deepEqual(assessControls(work).diagnostics,[]);
      assert.deepEqual(assessHeaders(work),[]);
      continue;
    }
    if (id === FLORAL_WINDOW_ID || id === FLORAL_WINDOW_MOBILE_ID) {
      const mobile=id===FLORAL_WINDOW_MOBILE_ID;
      assert.equal(work.captions.length,0);
      assert.equal(work.photos.ai.image,'');
      assert.equal(work.avatarFill.ai.enabled,true);
      assert.equal(work.layers[0].asset,FLORAL_WINDOW_FRAME);
      assert.equal(work.layers[0].anchor,'avatar');
      assert.equal(work.layers[0].width,100);
      assert.equal(work.layers[0].imageSizing.height,100);
      assert.deepEqual(work.regionOrder.header.slice(0,2),['avatar','image:'+work.layers[0].id]);
      assert.equal(work.headerTextStack.presentation.belowAvatar,true);
      assert.equal(work.headerCanvas.textScale,'fixed');
      assert.equal(work.headerHeight,mobile?221:419);
      assert.equal(work.cardWidth,mobile?390:740);
      assert.equal(work.cardGutter,mobile?0:8);
      assert.equal(work.textItems.name.y+work.cardPadding,0);
      assert.equal(work.headerTextStack.presentation.referenceLayout,true);
      assert.equal(work.headerTextStack.presentation.timeTextInset,mobile?22:undefined);
      assert.equal(work.avatarFill.ai.x,mobile?68:50);
      assert.equal(work.avatarEffects,undefined);
      assert.equal(work.bodyPanel.artVeil,mobile?10:undefined);
      assert.ok(work.bodyPanel.cornerAsset&&work.bodyPanel.topLeftAsset&&work.bodyPanel.topRightAsset);
      assert.ok(work.lowerPanel.pageEdge);
      assert.equal(work.layers[1].imageSizing.height,mobile?16:26);
      assert.equal(work.lowerPanel.mobileProfile,mobile?true:undefined);
      assert.equal(work.lowerPanel.statDividerHeight,mobile?10:undefined);
      assert.equal(work.lowerPanel.statGroupGap,mobile?24:undefined);
      assert.equal(work.lowerPanel.mobileFooterFinish,mobile?true:undefined);
      assert.equal(work.headerTextStack.presentation.mobileReferenceFinish,mobile?true:undefined);
      assert.equal(work.nativeStyle.stats.size,mobile?10:17);
      assert.equal(work.bodyPanel.artBehindText,true);
      assert.equal(work.nativeStyle.footerBar,true);
      for(const [key,width] of [['edit',60],['more',55]]){
        const control=work.nativeStyle.actions[key];
        assert.equal(control.mode,mobile?'image':'text');
        if(mobile){
          assert.equal(control.source.asset,`reading-floral-ref-${key}-mobile`);
          assert.equal(control.imageWidth,width);
          assert.equal(control.imageHeight,24);
        }
      }
      if (!mobile) {
        assert.equal(work.nativeStyle.stats.floor.prefix, '第 ');
        assert.equal(work.nativeStyle.stats.floor.suffix, ' 楼');
        assert.equal(work.nativeStyle.stats.tokens.label.text, 'Token ');
        assert.equal(work.nativeStyle.stats.time.label.text, '生成 ');
        for (const key of ['floor', 'tokens', 'time']) assert.equal(work.nativeStyle.stats[key].leadingArt, undefined);
      }
      assert.equal(work.nativeStyle.swipe.left.mode,'default');
      assert.equal(work.nativeStyle.swipe.right.mode,'default');
      assert.ok(work.nativeStyle.swipe.y>work.nativeStyle.actions.more.y);
      assert.deepEqual(assessControls(work).diagnostics,[]);
      assert.deepEqual(assessHeaders(work), []);
      for (const [zone, controls] of [['topbar', DRAWERS], ['input', INPUT_ICONS]]) {
        assert.equal(work.chromeStyle[zone].enabled, mobile);
        for (const [id] of controls) assert.equal(work.chromeStyle[zone].icons[id].asset,
          mobile ? `reading-flat-${zone}-${id.toLowerCase()}` : '');
      }
      assert.equal(work.layers.some(layer => layer.anchor === 'input'), mobile);
      for (const [page, title] of Object.entries(PAGE_HEADER_PAGES)) {
        const header = work.pageHeaders[page];
        assert.equal(header.enabled, mobile);
        if (mobile) {
          const floralBanner = {home:'home',backgrounds:'backgrounds',extensions:'extensions',connection:'connection-sailboat',
            personas:'personas-coast',characters:'characters-snow-lake',worldbook:'worldbook-moonlit-meadow',
            presets:'presets-sunny-windmill',formatting:'formatting-reed-lake',settings:'settings-snow-cottage'}[page];
          assert.equal(header.asset, floralBanner ? `reading-floral-mobile-header-${floralBanner}` : `reading-flat-header-${page}`);
          assert.equal(header.x, page === 'worldbook' ? 54 : floralBanner ? 50 : 34);
          assert.equal(header.y, page === 'presets' ? 10 : 50);
          if (floralBanner) assert.equal(readFileSync(new URL(assetUrl(header.asset))).subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
          assert.equal(header.scene.texts[0].content, page === 'home' ? '窗边读札' : title);
          assert.equal(header.scene.texts[0].visible, false);
          assert.equal(header.height, page === 'home' ? 92 : 60);
          assert.equal(header.layout, 'native');
        }
      }
      if (mobile) {
        assert.equal(work.pageHeaders.home.placement, 'banner');
        assert.equal(work.pageHeaders.home.native.version, null);
        assert.equal(work.pageHeaders.home.native.settings, null);
        assert.equal(work.chromeStyle.input.layout, 'stacked');
        assert.equal(work.chromeStyle.input.color, '#faf9f8');
        assert.equal(work.chromeStyle.input.textSurface.color, '#f4f0f1');
        assert.equal(work.chromeStyle.topbar.color, '#fffaf5');
        assert.equal(work.canvasBackground, 'legacy-solid');
        assert.equal(work.background, '#f8f7f5');
        assert.equal(work.surface, '#fcfbfa');
        assert.equal(work.bodyPanel.color, '#fffefd');
        assert.equal(work.lowerPanel.pageColor, '#f4eded');
        assert.equal(work.pageHeaders.home.native.styleSurface, true);
        assert.equal(work.pageStyle.presets.sliderTip, 'flow');
        assert.equal(work.pageStyle.presets.promptList, true);
        work.pageHeaders.connection.scene.texts[0].content = '连接配置';
        work.pageHeaders.connection.scene.texts[0].visible = true;
        work.pageHeaders.connection.asset = 'reading-flat-header-home';
        assert.deepEqual(assessHeaders(model.validate(work)), []);
        assert.equal(work.pageHeaders.settings.scene.texts[0].content, '设置');
        assert.equal(model.templates[id].pageHeaders.connection.asset, 'reading-floral-mobile-header-connection-sailboat');
        assert.equal(readFileSync(new URL(assetUrl('reading-floral-mobile-header-characters'))).subarray(0,8).toString('hex'), '89504e470d0a1a0a');
      } else {
        assert.equal(work.canvasBackground, 'tavern');
        assert.equal(work.surface, '#fdf7f2');
        assert.equal(work.pageHeaders.home.native.styleSurface, undefined);
        assert.equal(work.pageStyle.presets.sliderTip, 'native');
      }
      continue;
    }
    assert.equal(work.lowerPanel,undefined);
    assert.equal(work.captions[0].content, '可以把自定义文案换成你想要的文案');
    assert.equal(work.headerTextStack.captionId, work.captions[0].id);
    for (const role of ['ai', 'user']) {
      assert.equal(work.avatarFill[role].enabled, flat);
      assert.equal(work.photos[role].enabled, !flat);
      assert.equal(work.photos[role].asset, '');
      assert.equal(work.photos[role].image, '');
    }
    for (const key of ['edit', 'more']) assert.equal(work.nativeStyle.actions[key].position, 'footer');
    assert.deepEqual(assessControls(work).diagnostics, []);
    assert.deepEqual(assessHeaders(work), []);
    for (const [page, heading] of Object.entries(PAGE_HEADER_PAGES)) {
      const header = work.pageHeaders[page];
      assert.ok(header.enabled, page);
      if (flat) {
        assert.equal(header.asset, 'reading-flat-header-' + page);
        assert.equal(readFileSync(new URL(assetUrl(header.asset))).readUInt16BE(0), 0xffd8);
      }
      else assert.equal(header.scene.texts[0].content, page === 'home' ? '窗边读札' : heading, page);
    }
    if (flat) {
      assert.equal(work.commonStyle.panel.background, work.surface);
      for (const [zone, controls] of [['topbar', DRAWERS], ['input', INPUT_ICONS]]) {
        assert.equal(work.chromeStyle[zone].enabled, true);
        for (const [id] of controls) {
          const { mode, asset } = work.chromeStyle[zone].icons[id];
          assert.equal(mode, 'image');
          assert.equal(asset, 'reading-flat-' + zone + '-' + id.toLowerCase());
          assert.equal(readFileSync(new URL(assetUrl(asset))).readUInt32BE(0), 0x89504e47);
        }
      }
      assert.equal(work.layers.find(layer => layer.anchor === 'input').asset, 'reading-flat-corner');
      assert.ok(work.regionOrder.header.indexOf('image:reading-flat-bookmark') < work.regionOrder.header.indexOf('caption:' + work.captions[0].id));
    } else {
      assert.equal(work.layers[0].asset, READING_MAT_ASSET);
      assert.equal(work.layers[0].anchor, 'avatar');
      assert.equal(work.regionOrder.header[0], 'image:' + work.layers[0].id);
      assert.equal(work.headerTextStack.presentation,undefined);
      assert.equal(work.nativeStyle.footerBar,undefined);
      work.pageHeaders.presets.scene.texts[0].content = '修改标题';
      assert.equal(work.pageHeaders.settings.scene.texts[0].content, '设置');
      assert.equal(model.templates[id].pageHeaders.presets.scene.texts[0].content, '预设');
    }
  }
  for (const asset of [READING_HEADER_ASSET, READING_MAT_ASSET]) {
    const bytes = readFileSync(new URL(assetUrl(asset)));
    assert.equal(bytes.readUInt16BE(0), 0xffd8);
    assert.ok(bytes.length < 120_000);
  }
});
