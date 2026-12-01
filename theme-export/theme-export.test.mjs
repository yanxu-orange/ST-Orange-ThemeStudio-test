import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {parseHTML} from 'linkedom';
import {createBrowserRegistry,bundledFontUrlBindings} from './browser-registry.mjs';
import {createThemeExportSession} from './session.mjs';
import {requestThemeExport} from './dialog.mjs';
import {createSpringTemplate} from '../spring-template.mjs';
import {createSchemeModel} from '../scheme-model.mjs';
import {nativeRules} from '../native.mjs';
import {PAGE_HEADER_MOUNTS} from '../page-headers.mjs';
import {PAGE_TITLE_SUBTITLE_SELECTORS} from '../page-title-subtitle.mjs';
import {newPageHeaderText,pageHeaderTextKey} from '../page-header-scene.mjs';
import {compactNativeTitleCss} from '../page-title-flow.mjs';
import {desktopFooterOutline,mobileFooterOutline} from '../footer-bar.mjs';
import {reasoningHeaderOverlayCss} from '../reasoning.mjs';
import {Q} from './engine/core/regions/shared.mjs';
import {builtinDescriptors} from './engine/core/references.mjs';
import {compilePageHeaders} from '../../css-export-study/page-headers-candidate/compile-page-headers.mjs';
import {createLocalBuiltinRegistry} from '../../css-export-study/composition-candidate/local-registry.mjs';
import {createFormatTypography,FORMAT_VARIABLES} from './engine/core/format.mjs';
const moduleBase='https://example.invalid/scripts/extensions/third-party/orange-theme-lab/spring-template.mjs',baseUrl=new URL('./',moduleBase).href;
function adapter(fail=false){const calls=[],allowed=new Set(Object.values(builtinDescriptors()).flatMap(d=>[d.path,d.licensePath].filter(Boolean)));return {calls,registry:createBrowserRegistry({baseUrl,fetchResource:async url=>{const path=decodeURI(new URL(url).pathname.slice(new URL(baseUrl).pathname.length));assert.ok(allowed.has(path),path);calls.push(path);if(fail)return {ok:false};const b=await readFile(new URL('../'+path,import.meta.url));return {ok:true,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),text:async()=>b.toString('utf8')};}})};}
const options=registry=>({registry,bundledUrls:bundledFontUrlBindings(baseUrl)});

function assertMaidenDetails(css, calls) {
 for (const key of ['floor','tokens','time']) assert.ok(calls.includes(`materials/reading/maiden-footer/${key}.svg`),key);
 assert.match(css,/content:"NO\." attr\(mesid\)/);
 assert.doesNotMatch(css,/\.(?:tokenCounterDisplay|mes_timer)::before\{content:"(?:Token |生成 )"/);
 assert.match(css,/#form_sheld:not\(\.isExecutingCommandsFromChatInput\) #send_form:not\(\.no-connection\) #nonQRFormItems:has\(> #send_textarea:placeholder-shown:not\(:disabled\):not\(\[readonly\]\)[^{}]*\)::after\{content:"水光潋滟晴方好"!important/);
 assert.ok(css.includes(Q+' > .mes_block > .mes_text > textarea#curEditTextarea.edit_textarea{background-color:transparent!important;color:inherit!important;}'));
 const lantai=':is(.lantai-latest-summary,.lantai-workshop-results,.lantai-round-record,.lantai-world-briefing)';
 const host=Q+':has(> .for_checkbox:empty):has(> .mes_block > '+lantai+')';
 assert.match(css.slice(css.indexOf(host)),/\{grid-template-columns:[^{}]+ 0px!important;column-gap:0!important\}/);
 assert.ok(css.includes(host+' > .for_checkbox:empty{position:static!important;display:block!important;grid-row:1 / -1!important;grid-column:-2 / -1!important'));
 assert.ok(css.includes(host+' > .mes_block > '+lantai+'{grid-row:auto!important;grid-column:1 / -1!important'));
}

test('custom message control media use normal export bindings and preserve native selectors', async()=>{
 const config=createSchemeModel().templates['reading-floral-window-mobile'];
 const {actions,swipe,stats}=config.nativeStyle;
 const art={kind:'asset',asset:'reading-framed-date',image:''};
 Object.assign(actions.edit,{mode:'image',source:art,imageWidth:60,imageHeight:24});
 Object.assign(swipe.left,{mode:'icon',icon:'neutral-outline-previous',tint:true,color:'#123456',size:28});
 Object.assign(swipe.right,{mode:'image',source:art,imageSize:23});
 stats.floor.leadingArt={mode:'icon',icon:'neutral-outline-sparkle',tint:true,color:'#654321',imageSize:14};
 const {registry,calls}=adapter();
 const session=createThemeExportSession(config,options(registry));
 const {result}=await session.prepare('控件素材');
 assert.equal(result.ok,true,JSON.stringify(result.diagnostics));
 const {artifact}=await session.finish(),css=artifact.theme.custom_css;
 assert.match(css,/\.mes_edit\{width:60px!important;min-width:60px!important;height:24px!important/);
 assert.match(css,/\.swipe_left::after\{[^}]*width:28px!important;[^}]*background:#123456!important;mask-image:var\(--yj-r-/);
 assert.match(css,/\.swipe_right::after\{[^}]*width:23px!important;[^}]*background:var\(--yj-r-/);
 assert.match(css,/\.mesIDDisplay:not\(\[hidden\]\)::after\{[^}]*background:#654321!important;mask-image:var\(--yj-r-/);
 assert.match(css,/attr\(mesid\)/);
 assert.ok(calls.includes('materials/neutral-icons/outline-previous.svg'));
 assert.ok(calls.includes('materials/neutral-icons/outline-sparkle.svg'));
 assert.equal(calls.filter(path=>path==='materials/reading/framed/date.png').length,1);
 assert.doesNotMatch(css,/\/scripts\/extensions\/third-party\//);
});

test('reasoning tool artwork exports by original action and uses the reasoning asset section', async()=>{
 const config=createSchemeModel().templates['reading-desktop-portrait'];
 config.reasoningStyle.actions.buttons={
  copy:{mode:'icon',icon:'neutral-outline-previous',tint:true,color:'#223344',foreground:'#552233',borderWidth:2},
  cancel:{mode:'image',source:{kind:'asset',asset:'reading-framed-date',image:''},imageSize:19},
 };
 const {registry,calls}=adapter();
 const session=createThemeExportSession(config,options(registry));
 const {result}=await session.prepare('思维按钮素材');
 assert.equal(result.ok,true,JSON.stringify(result.diagnostics));
 const {artifact}=await session.finish(),css=artifact.theme.custom_css;
 assert.match(css,/\.mes_reasoning_copy\{color:#552233!important;border-width:2px!important/);
 assert.match(css,/\.mes_reasoning_copy::after\{[^\n]*pointer-events:none!important;background:#223344!important;mask:var\(--yj-r-/);
 assert.match(css,/\.mes_reasoning_edit_cancel::after\{[^\n]*width:19px!important;[^\n]*background:var\(--yj-r-/);
 assert.ok(calls.includes('materials/neutral-icons/outline-previous.svg'));
 assert.ok(calls.includes('materials/reading/framed/date.png'));
});

test('desktop floral reading exports the ten approved banners and original desktop controls', async () => {
 const config=createSchemeModel().templates['reading-floral-window-pc'];
 const {calls,registry}=adapter();
 const session=createThemeExportSession(config,options(registry));
 const {result}=await session.prepare('少女之书（一）- PC');
 assert.equal(result.ok,true,JSON.stringify(result.diagnostics));
 const {artifact}=await session.finish(),css=artifact.theme.custom_css;
 assert.equal(calls.filter(path=>path.startsWith('materials/reading/floral-mobile/header-')).length,10);
 assert.ok(calls.includes('materials/reading/floral-mobile/header-formatting-reed-lake.png'));
 assert.ok(!calls.includes('materials/reading/floral-mobile/header-formatting-reading-tea.png'));
 assert.equal(calls.filter(path=>/\b(?:edit|more|floor|tokens|time)-mobile\.png$/.test(path)).length,2);
 assertMaidenDetails(css,calls);
 assert.match(css,/\.mes_edit::after\{[^}]*width:82px!important;height:33px!important/);
 assert.match(css,/\.extraMesButtonsHint::after\{[^}]*width:75px!important;height:33px!important/);
 for(const key of ['mes_edit','extraMesButtonsHint'])
  assert.ok(css.includes('.'+key+':not([disabled],:disabled,[aria-disabled=true],.disabled){opacity:1!important}'));
 assert.ok(css.includes(desktopFooterOutline));
 assert.ok(nativeRules(Q,config).includes(`${desktopFooterOutline} center / 100% 100% no-repeat`));
 assert.doesNotMatch(css,/linear-gradient\(#f9eeeb,#f9eeeb\)/);
 assert.match(css,/\[mesid\][^{}]+\.tokenCounterDisplay[^{}]*\{border-left:0 solid transparent!important;[^}]*calc\(50% - 5px\)/);
 assert.match(css,/\.swipe_left,\.swipeRightBlock\)\{grid-row:8!important/);
 assert.match(css,/#send_textarea\{grid-column:1 \/ -1!important;grid-row:1!important;[^}]*min-height:50px!important/);
 assert.match(css,/#user-settings-block::before\{[^}]*height:100px!important/);
 assert.doesNotMatch(css,/\[name="userSettingsRowOne"\][^{}]*\{display:none!important/);
});

test('mobile desktop-portrait adaptation keeps its own art, native flower and two footer rows', async () => {
 const config=createSchemeModel().templates['reading-desktop-portrait-mobile'];
 const {calls,registry}=adapter();
 const session=createThemeExportSession(config,options(registry));
 const {result}=await session.prepare('少女之书（二）- 移动');
 assert.equal(result.ok,true,JSON.stringify(result.diagnostics));
 const css=(await session.finish()).artifact.theme.custom_css;
 for(const name of ['banner','avatar-rim','bookmark','reasoning-flower','edit','more']){
  assert.ok(calls.includes(`materials/reading/desktop-portrait/${name}.png`),name);
 }
 assertMaidenDetails(css,calls);
 assert.ok(!calls.some(path=>path.startsWith('materials/reading/floral-reference/')));
 assert.ok(css.includes(mobileFooterOutline(config)),'the outline is painted without dummy footer art');
 assert.match(css,/--yj-footer-leading:4px!important/);
 assert.match(css,/\.mes_edit::after\{[^}]*width:54px!important;height:24px!important/);
 assert.match(css,/\.extraMesButtonsHint::after\{[^}]*width:50px!important;height:24px!important/);
 assert.match(css,/\.swipe_left,\.swipeRightBlock\)\{grid-row:8!important/);
 assert.ok(css.includes(reasoningHeaderOverlayCss(Q,config,true)));
 assert.ok(css.includes('@container (min-width:300px)'));
});

test('the flat reading template exports its page, card, and control artwork independently', async () => {
 const template=createSchemeModel().templates['reading-flat'];
 const {calls,registry}=adapter();
 const session=createThemeExportSession(template,options(registry));
 const {result}=await session.prepare('窗边读札 · 平铺头像');
 assert.equal(result.ok,true,JSON.stringify(result.diagnostics));
 assert.equal(calls.filter(path=>path.startsWith('materials/reading/flat/')).length,27);
 const {artifact}=await session.finish();
 assert.doesNotMatch(artifact.theme.custom_css,/\/scripts\/extensions\/third-party\//);
 assert.doesNotMatch(artifact.theme.custom_css,/textarea#curEditTextarea\.edit_textarea/);
 assert.match(artifact.theme.custom_css,/\.welcomeHeaderTitle::before\{[^}]*position:absolute!important/);
 assert.match(artifact.theme.custom_css,/data:image\/jpeg;base64,/);
 assert.match(artifact.theme.custom_css,/data:image\/png;base64,/);
});

test('the desktop portrait template exports chat controls and nine compact page headers', async () => {
 const template=createSchemeModel().templates['reading-desktop-portrait'];
 const {calls,registry}=adapter();
 const session=createThemeExportSession(template,options(registry));
 const {result}=await session.prepare('小头像阅读模板（桌面）');
 assert.equal(result.ok,true,JSON.stringify(result.diagnostics));
 assert.equal(calls.filter(path=>path.startsWith('materials/reading/desktop-portrait/')).length,10);
 for(const asset of ['avatar-rim','quill-line-long','reasoning-flower'])assert.ok(calls.includes('materials/reading/desktop-portrait/'+asset+'.png'),asset);
 assert.equal(calls.filter(path=>path.endsWith('/desktop-portrait/header-paper.png')).length,1);
 assert.equal(calls.some(path=>path.startsWith('materials/reading/flat/header-')),false);
 const {artifact}=await session.finish();
 assertMaidenDetails(artifact.theme.custom_css,calls);
 assert.doesNotMatch(artifact.theme.custom_css,/\/scripts\/extensions\/third-party\//);
 assert.ok(artifact.theme.custom_css.includes(reasoningHeaderOverlayCss(Q,template,true)));
 assert.match(artifact.theme.custom_css,/\.mes_reasoning_header::before\{[^\n]*background-image:var\(--yj-r-[^\n]*opacity:0\.78!important/);
 assert.match(artifact.theme.custom_css,/\.name_text\{[^\n]*white-space:nowrap!important;[^\n]*text-overflow:ellipsis!important/);
 for(const page of ['settings','characters']){
  const root=PAGE_HEADER_MOUNTS[page],host=page==='characters'?root+' > #rm_PinAndTabs':root;
  const [title,subtitle]=template.pageHeaders[page].scene.texts;
  assert.ok(artifact.theme.custom_css.includes(host+(page==='characters'?'::after':'::before')+'{content:"'+title.content+'"!important;'),page);
  const subtitleSelector=host+(page==='characters'?'::before':'::after');
  if(subtitle)assert.ok(artifact.theme.custom_css.includes(subtitleSelector+'{content:"'+subtitle.content+'"!important;'),page);
  else assert.ok(!artifact.theme.custom_css.includes(subtitleSelector+'{content:'),page);
 }
 assert.doesNotMatch(artifact.theme.custom_css,/\.welcomePanel::(?:before|after)\{content:/);
 for(const [page,targets] of Object.entries(PAGE_TITLE_SUBTITLE_SELECTORS)){
  for(const [key,target] of Object.entries(targets)){
   const root=PAGE_HEADER_MOUNTS[page]+(page==='connection'&&key==='api'?':not(:has(#connection_profiles))':'');
   const selector=root+' '+target;
   assert.ok(artifact.theme.custom_css.includes(selector+'::before{content:""!important;'),page+' '+key);
   assert.ok(artifact.theme.custom_css.includes(selector+'::after{content:"'+template.pageHeaders[page].titleSubtitle.texts[key]+'"!important;'),page+' '+key);
  }
 }
 assert.match(artifact.theme.custom_css,/#user-settings-block::after\{content:"DISPLAY & PREFERENCES"!important[^}]*font-size:10\.5px!important/);
 assert.match(artifact.theme.custom_css,/#rm_api_block:has\(#connection_profiles\) #title_api\{display:none!important\}/);
 assert.match(artifact.theme.custom_css,/#WorldInfo \.flex-container:has\([^\n]+\) > #WI_panel_pin_div\{order:1!important/);
 assert.match(artifact.theme.custom_css,/#WorldInfo \.flex-container:has\([^\n]+\)\{flex-wrap:nowrap!important;padding-right:34px!important\}/);
 assert.match(artifact.theme.custom_css,/#WorldInfo \.flex-container:has\([^\n]+\) > h3 > a\.notes-link\{position:absolute!important;right:8px!important/);
 assert.match(artifact.theme.custom_css,/#rm_api_block:not\(:has\(#connection_profiles\)\) #title_api\{display:block!important\}/);
 for(const page of Object.keys(PAGE_TITLE_SUBTITLE_SELECTORS)){
  assert.ok(artifact.theme.custom_css.includes(compactNativeTitleCss(PAGE_HEADER_MOUNTS[page],page)),page);
 }
 assert.match(artifact.theme.custom_css,/\[name="userSettingsRowOne"\] > \.flex-container:has\(\[data-i18n="User Settings"\]\)\{display:none!important/);
 assert.match(artifact.theme.custom_css,/#user-settings-block::before\{[^}]*background-size:1\.875% 2px,cover!important;[^}]*background-position:left 5px top 20px/);
 for(const id of ['version_display','UI-language-block','account_controls','settingsSearch'])
  assert.match(artifact.theme.custom_css,new RegExp('#user-settings-block > \\.flex-container:first-child #'+id+'\\{grid-column:'));
 const [settingsMark]=template.pageHeaders.settings.scene.images;
 const settingsTitle=template.pageHeaders.settings.scene.texts[0];
 assert.equal(settingsMark.width*640/100,12);
 for(const width of [320,390,640])
  assert.ok(settingsTitle.x*width/100 >= settingsMark.x+settingsMark.width*width/100+3);
 assert.match(artifact.theme.custom_css,/\.welcomePanel\{background:#fdfaf9!important/);
 assert.match(artifact.theme.custom_css,/\.recentChatList > \.recentChat\{/);
 assert.match(artifact.theme.custom_css,/\.mes_timer\{[^}]*grid-row:7!important/);
 assert.match(artifact.theme.custom_css,/\:is\(\.swipe_left,\.swipeRightBlock\)\{grid-row:8!important/);
 assert.match(artifact.theme.custom_css,/data:image\/png;base64,/);
 const fixture=parseHTML('<html><body><div id="chat"><div class="mes" mesid="12"><div class="mesAvatarWrapper">'+
   '<span class="mesIDDisplay" data-otl-native-role="stat-0" data-otl-stat-value="true">12</span>'+
   '<span class="mes_timer" data-otl-native-role="stat-1" data-otl-stat-value="true">2s</span>'+
   '<span class="tokenCounterDisplay" data-otl-native-role="stat-2" data-otl-stat-value="true">160</span>'+
   '</div></div></div></body></html>').document;
 for(const css of [nativeRules('#chat > .mes',template),artifact.theme.custom_css]){
  const selector=css.match(/@container \(min-width: 440px\)\{([^{}]+)\{border-left:0 solid transparent!important;border-image-source:/)?.[1];
  assert.ok(selector,'both renderers use the shared separator paint');
  for(const [flags,count] of [['',2],['no-tokenCount',1],['no-mesIDDisplay',1],['no-timer',1],['no-tokenCount no-timer',0],['no-mesIDDisplay no-tokenCount',0]]){
   fixture.body.className=flags;
   assert.equal(fixture.querySelectorAll(selector).length,count,flags);
  }
  fixture.body.className='';
  const token=fixture.querySelector('.tokenCounterDisplay');
  token.hidden=true;
  assert.equal(fixture.querySelectorAll(selector).length,1);
  token.hidden=false;
 }
});

test('native title fonts and decoration are active only while the original heading is visible', async () => {
 const template=createSchemeModel().templates['reading-desktop-portrait'],header=template.pageHeaders.worldbook;
 const homeTitle=newPageHeaderText({id:'home-title-sample',content:'Optional home title',width:90,x:5,y:8});
 const homeSubtitle=newPageHeaderText({id:'home-subtitle-sample',content:'Optional home subtitle',width:90,x:5,y:34});
 template.pageHeaders.home.scene.texts.push(homeTitle,homeSubtitle);
 template.pageHeaders.home.scene.order.push(pageHeaderTextKey(homeTitle.id),pageHeaderTextKey(homeSubtitle.id));
 const url='https://cdn.example/title.woff2',subUrl='https://cdn.example/subtitle.woff2';
 header.titleStyle.font='auto';
 header.titleStyle.fontLink={url,faceWeight:'600'};
 header.titleSubtitle.style.fontLink={url:subUrl,faceWeight:'400'};
 header.titleDecoration={shape:'dot',color:'#123456',size:6,x:4,y:-2};
 const active=createThemeExportSession(template,options(adapter().registry));
 const prepared=await active.prepare('Title typography');
 assert.equal(prepared.result.ok,true,JSON.stringify(prepared.result.diagnostics));
 assert.ok(prepared.resources.some(r=>r.exportUrl===url));
 assert.ok(prepared.resources.some(r=>r.exportUrl===subUrl));
 const {artifact}=await active.finish(),selector='#WorldInfo h3 > span[data-i18n="Worlds/Lorebooks"]';
 const css=artifact.theme.custom_css;
 const title=css.split('\n').find(line=>line.startsWith(selector+'{'));
 assert.ok(title.startsWith(selector+'{font-size:22px!important;'));
 assert.doesNotMatch(title,/font-family:[^;]*,inherit/);
 const marker=css.split('\n').find(line=>line.startsWith(selector+'::before{'));
 assert.match(marker,/width:6px!important;height:6px!important;.*transform:translate\(4px,-2px\)!important;.*border-radius:50%!important/);
 assert.ok(css.includes(selector+'::after{content:"STORY NOTES"!important;'));
 assert.match(css,/\.welcomePanel::after\{content:"Optional home subtitle"!important[^}]*z-index:1!important/);

 header.titleStyle.font='"LabSongti",serif';
 const implicit=createThemeExportSession(template,options(adapter().registry));
 const blocked=await implicit.prepare('Implicit font');
 assert.deepEqual(blocked.result.diagnostics.map(d=>d.field),['pageHeaders.worldbook.titleStyle.font']);

 const sceneTitle=newPageHeaderText({id:'replacement-title',content:'已替换的页头',width:90,x:5,y:5});
 header.scene.texts.push(sceneTitle);
 header.scene.order.push(pageHeaderTextKey(sceneTitle.id));
 const covered=createThemeExportSession(template,options(adapter().registry));
 const coveredPrep=await covered.prepare('Covered title');
 assert.equal(coveredPrep.result.ok,true,JSON.stringify(coveredPrep.result.diagnostics));
 assert.ok(!coveredPrep.resources.some(r=>[url,subUrl].includes(r.exportUrl)));
 const output=(await covered.finish()).artifact.theme.custom_css;
 assert.ok(output.includes('#WorldInfo::before{content:"已替换的页头"!important;'));
 assert.ok(output.includes(selector+'{display:none!important}'));
 assert.ok(!output.includes(selector+'::after{'));
});

test('the floral window template exports the separate avatar, native byline, body panel and two footer rows', async () => {
 const config=createSchemeModel().templates['reading-floral-window'];
 const {calls,registry}=adapter();
 const session=createThemeExportSession(config,options(registry));
 const {result}=await session.prepare('窗边读札 · 花窗');
 assert.equal(result.ok,true,JSON.stringify(result.diagnostics));
 assert.deepEqual(calls.filter(path=>path.startsWith('materials/reading/floral-reference/')).sort(),
   ['body-book','body-leaves','body-left','book','calendar','divider','frame','quill','underline'].map(file=>'materials/reading/floral-reference/'+file+'.png'));
 const {artifact}=await session.finish();
 const css=artifact.theme.custom_css;
 assert.doesNotMatch(css,/\/scripts\/extensions\/third-party\//);
 assert.ok(/flex-direction:row!important;flex-wrap:wrap!important;align-items:center!important/.test(css),'native byline wraps');
 assert.match(css,/\.name_text\{[^}]*background-image:var\(--yj-r-[a-f0-9]+\),var\(--yj-r-[a-f0-9]+\)[^}]*padding-left:clamp\(44px, 15cqw, 111px\)/);
 assert.match(css,/\.timestamp\{[^}]*border-radius:999px!important;background-color:#f9ede8/);
 assert.match(css,/\.timestamp\{(?=[^}]*min-width:min-content!important)(?=[^}]*word-break:keep-all!important)(?=[^}]*overflow-wrap:normal!important)/);
 assert.match(css,/\.mes_text\{[^}]*border:1px solid #e8c9c6!important;[^}]*padding-top:clamp\(17px, 4\.3919cqw, 32\.5px\)!important;[^}]*background-image:linear-gradient\(color-mix\(in srgb, #fffbf7 60%, transparent\)[^}]*background-position:center,right bottom,left top,right top/);
 assert.doesNotMatch(result.sections.body,/clamp\(76px, 22%, 154px\)/);
 assert.match(css,/\[is_user="false"\]\{background-image:radial-gradient[^}]*background-position:left top calc\(419 \*/);
 assert.match(css,/\.mes_block::after\{[^}]*height:max\(26px,[^}]*background-size:calc\(1 \* var\(--yj-static-footer-width\)\) 26px,1px 20px,100% clamp\(45px, 8\.1081cqw, 60px\)!important;background-position:left 0px top 0px,left calc\(64cqw - 16px\).*center top 33px/);
 assert.ok(/\.mes_edit\{[^}]*border-radius:999px!important;[^}]*grid-row:7!important/.test(css),'native actions in first footer row');
 assert.match(css,/\.mes_edit::after\{display:inline-block!important;[^}]*padding-left:calc\(clamp\(11px, 2\.3cqw, 17px\) \+ clamp\(3px, \.67cqw, 5px\)\)/);
 assert.match(css,/\.extraMesButtonsHint::after\{display:inline-block!important;[^}]*background:url\(/);
 assert.match(css,/\.tokenCounterDisplay\{[^}]*font-family:serif!important;[^}]*font-size:clamp\(12px, 2\.2973cqw, 17px\)/);
 assert.match(css,/:has\( > \.mesAvatarWrapper > \.tokenCounterDisplay:not\(:empty,\[hidden\]\)\) > \.mesAvatarWrapper > \.mes_timer\{border-left:1px solid #e5b6bd/);
 assert.match(css,/@container \(max-width: 430px\)\{[^}]*\.tokenCounterDisplay::before,[^}]*\.mes_timer::before\{display:none!important/);
 assert.match(css,/@container \(min-width: 700px\)\{[^}]*:not\(:empty,\[hidden\]\)[^}]*\.mes_block::after\{--yj-paper-stats-boundary:#e5b6bd/);
 assert.ok(/> :is\(\.swipe_left,\.swipeRightBlock\)\{grid-row:8!important/.test(css),'native navigation in separate row');
 assert.ok(!/\.swipe_(left|right)::before\{content:none!important/.test(css),'original arrow glyphs remain available');
 assert.match(result.sections.swipeVisual,/--fa-display:flex!important;.*align-items:center!important;justify-content:center!important/);
 assert.ok(css.includes(result.sections.swipeVisual),'standalone stylesheet carries the shared internal alignment');
});

test('the flower window exports an edited native statistic font without replacing its value',async()=>{
 const config=createSchemeModel().templates['reading-floral-window'];
 config.nativeStyle.stats.tokens.valueStyle={size:19,color:'#78434c',font:'Georgia, serif',weight:500,fontLink:null};
 const {registry}=adapter();
 const session=createThemeExportSession(config,options(registry));
 const {result}=await session.prepare('花窗统计');
 assert.equal(result.ok,true,JSON.stringify(result.diagnostics));
 assert.match(result.css,/\.tokenCounterDisplay\{[^}]*font-family:Georgia, serif!important;[^}]*font-size:clamp\(12px, 2\.5676cqw, 19px\)!important;font-weight:500!important;color:#78434c/);
 assert.doesNotMatch(result.css,/\.tokenCounterDisplay\{[^}]*content:/);
});

test('the mobile flower window exports its geometry with the Maiden stars and native statistic values',async()=>{
 const config=createSchemeModel().templates['reading-floral-window-mobile'];
 const {registry,calls}=adapter();
 const session=createThemeExportSession(config,options(registry));
 const {result}=await session.prepare('花窗手机');
 assert.equal(result.ok,true,JSON.stringify(result.diagnostics));
 assert.match(result.css,/#chat\{box-sizing:border-box!important;padding:20px 0px 90px!important;gap:0!important;border-inline-width:0!important/);
 assert.match(result.css,/\.mes_text\{[^}]*padding-top:12px!important/);
 assertMaidenDetails(result.css,calls);
 assert.doesNotMatch(result.css,/@container \(max-width: 430px\)\{[^}]*\.tokenCounterDisplay::before/);
 assert.match(result.css,/\.mes_edit\{[^}]*width:60px!important;[^}]*height:24px!important/);
 assert.match(result.css,/\.mes_edit\{[^}]*top:calc\(var\(--yj-footer-leading,0px\) \+ 20px \+ clamp/);
 assert.match(result.css,/\.extraMesButtonsHint\{[^}]*width:55px!important/);
 assert.match(result.css,/\.mes_edit::after\{[^}]*background:var\(--yj-r-/);
 for(const key of ['edit','more'])assert.ok(calls.includes(`materials/reading/floral-reference/${key}-mobile.png`));
 assert.match(result.css,/\.mes_block::after\{[^}]*background-position:left 0px top 0px,right 131px top 27\.5px,center top 17px/);
 assert.match(result.css,/@supports \(anchor-scope: --yj-paper-floor-end\) and \(left: anchor\(--yj-paper-floor-end right\)\)\{/);
 assert.match(result.css,/\.timestamp\{(?=[^}]*min-height:18px!important)(?=[^}]*var\(--yj-stack-card-padding, 0px\) \* 0\.355)(?=[^}]*padding:1px 0px 1px 22px!important)(?=[^}]*opacity:1!important)(?=[^}]*color:#79505a!important)/);
 assert.doesNotMatch(result.css,/\.avatar > img\{filter:brightness\(/);
 assert.match(result.css,/\.mes_edit:not\(:disabled,\[aria-disabled=true\],\.disabled\)\{opacity:1!important/);
 assert.match(result.css,/\.extraMesButtonsHint:not\(:disabled,\[aria-disabled=true\],\.disabled\)\{opacity:1!important/);
 assert.match(result.css,/\.mes_timer\{left:calc\(calc\(anchor\(--yj-paper-floor-end right,/);
 assert.match(result.css,/\.mes_text\{[^}]*background-color:#fffefd!important;[^}]*border:1px solid #f8eae5!important;[^}]*color-mix\(in srgb, #fffefd 10%, transparent\)/);
 assert.match(result.css,/#chat\{background:#f8f7f5!important\}/);
 assert.match(result.css,/\.mes:not\(\.smallSysMes\):not\(\[is_system="true"\]\)\{[^}]*background:#fcfbfaff!important/);
 assert.match(result.css,/border-image:linear-gradient\(transparent calc\(50% - 3px\), #f0d2d4[^}]*\) 0 1!important/);
 assert.match(result.css,/--yj-paper-stats-boundary:#f7e1e0!important/);
 assert.match(result.css,/grid-template-rows:repeat\(6,auto\) minmax\([^}]*23px \+ calc\(27px \+ clamp/);
 assert.match(result.css,/\.mes_block::after\{[^}]*height:max\(16px, calc\(17px \+ calc\(30px \+ clamp[^}]*margin:4px 8px 3px!important/);
 assert.match(result.css,/\.tokenCounterDisplay\{[^}]*font-size:clamp\(10px,/);
 assert.match(result.css,/\.tokenCounterDisplay\{[^}]*border-image-outset:0 0 0 clamp\(0px, \(100cqw - 345px\) \* 12 \/ 24, 12px\)/);
 assert.match(result.css,/\.mes_timer\{[^}]*border-image-outset:0 0 0 clamp\(0px, \(100cqw - 345px\) \* 18 \/ 24, 18px\)/);
 assert.ok(calls.includes('materials/reading/floral-reference/divider-mobile-aligned.png'));
 assert.match(result.css,/\.tokenCounterDisplay:not\(:empty,\[hidden\]\)\{[^}]*--otl-stat-art-text-padding:14px/);
 assert.match(result.css,/\.mes_timer:not\(:empty,\[hidden\]\)\{[^}]*--otl-stat-art-text-padding:12px/);
 assert.match(result.css,/padding-left:var\(--otl-stat-art-text-padding,21px\)/);
 assert.equal(calls.filter(path => path.startsWith('materials/reading/flat/')).length, 13);
 assert.deepEqual(calls.filter(path => path.startsWith('materials/reading/floral-mobile/')).sort(),
  ['backgrounds','characters-snow-lake','connection-sailboat','extensions','formatting-reed-lake','home','personas-coast',
   'presets-sunny-windmill','settings-snow-cottage','worldbook-moonlit-meadow'].map(page => `materials/reading/floral-mobile/header-${page}.png`));
 assert.match(result.css,/#top-settings-holder #sys-settings-button > \.drawer-toggle \.drawer-icon::before\{/);
 assert.match(result.css,/#send_form #extensionsMenuButton::before\{/);
 assert.match(result.css,/#send_form::before\{[^}]*pointer-events:none!important/);
 assert.match(result.css,/#WorldInfo::before\{content:""!important;[^}]*height:60px!important;[^}]*background-image:var\(--yj-r-[^}]*background-position:54% 50%!important/);
 assert.match(result.css,/#left-nav-panel::before\{content:""!important;[^}]*height:60px!important;[^}]*background-image:var\(--yj-r-[^}]*background-position:50% 10%!important/);
 assert.match(result.css,/#chat > \.welcomePanel::before\{content:""!important;[^}]*position:relative!important;[^}]*height:92px!important;[^}]*margin:-10px -10px 0!important;[^}]*background-image:var\(--yj-r-/);
 assert.match(result.css,/\.welcomeHeaderTitle > \.welcomeHeaderVersionDisplay\{min-width:0!important;[^}]*overflow-wrap:anywhere!important/);
 assert.doesNotMatch(result.css,/\.welcomeHeaderTitle > \.recentChatsSettings\{[^}]*position:absolute/);
 assert.match(result.css,/#send_form,body\.no-blur #send_form\{background:#faf9f8ff!important/);
 assert.match(result.css,/#send_textarea\{grid-column:1 \/ -1!important;grid-row:1!important;[^}]*background:#f4f0f1ff!important;[^}]*border-radius:7px!important/);
 assert.match(result.css,/#leftSendForm\{grid-column:1!important;grid-row:2!important/);
 assert.match(result.css,/#rightSendForm\{grid-column:2!important;grid-row:2!important/);
 assert.match(result.css,/\.recentChatList > \.recentChat\{[^}]*background:rgba\(255,250,245,1\)!important/);
 assert.match(result.css,/#chat > \.welcomePanel\{background:#fffaf5!important;[^}]*border:1px solid #e9c5c7/);
 assert.match(result.css,/\.welcomePanel > \.welcomeHeader\{background:#f9ede8!important/);
 assert.match(result.css,/\.chatActions > \.menu_button[^}]*\.mes\[type="welcome_prompt"\] \.drawer-opener\.menu_button\{[^}]*background:#fff7f3!important/);
 assert.match(result.css,/#left-nav-panel #clickSlidersTips\{position:static!important;inset:auto!important;[^}]*color:#79505a!important/);
 assert.match(result.css,/\.completion_prompt_manager_header_advanced > span\[data-i18n="Prompts"\][^}]*color:#583b3d!important/);
 config.pageHeaders.worldbook.scene.texts[0].visible=true;
 config.pageHeaders.home.scene.texts[0].visible=true;
 config.pageHeaders.formatting.asset='reading-floral-mobile-header-formatting-reading-tea';
 config.canvasBackground='tavern';
 const saved=createSchemeModel().validate(JSON.parse(JSON.stringify(config)));
 const {registry:savedRegistry,calls:savedCalls}=adapter();
 const shown=createThemeExportSession(saved,options(savedRegistry));
 const {result:withTitle}=await shown.prepare('花窗手机 · 显示世界书页头');
 assert.equal(withTitle.ok,true,JSON.stringify(withTitle.diagnostics));
 assert.ok(savedCalls.includes('materials/reading/floral-mobile/header-formatting-reading-tea.png'));
 assert.ok(!savedCalls.includes('materials/reading/floral-mobile/header-formatting-reed-lake.png'));
 assert.match(withTitle.css,/#WorldInfo::before\{content:"世界书"!important;[^}]*background-image:var\(--yj-r-/);
 assert.match(withTitle.css,/#chat > \.welcomePanel::before\{content:"窗边读札"!important;[^}]*background-image:var\(--yj-r-/);
 assert.doesNotMatch(withTitle.css,/#chat\{background:#f8f7f5!important\}/);
});

function restoreSpringDeclarations(css){
 const properties=new Set(Object.values(FORMAT_VARIABLES));
 let match;
 while((match=/var\((--[\p{Script=Han}]+),/u.exec(css))){
  assert.ok(properties.has(match[1]),match[1]);
  const start=match.index+match[0].length;
  let depth=1,end=start;
  while(depth&&end<css.length){
   if(css[end]==='(')depth++;
   if(css[end]===')')depth--;
   end++;
  }
  assert.equal(depth,0);
  css=css.slice(0,match.index)+css.slice(start,end-1)+css.slice(end);
 }
 return css.replace(/calc\(2em \* ([01])\)/g,(_,enabled)=>enabled==='1'?'2em':'0');
}
test('browser-only registry loads active resources once and preserves frozen13 Spring declarations and native options',async()=>{
 const c=createSpringTemplate(moduleBase),before=JSON.stringify(c),a=adapter(),session=createThemeExportSession(c,options(a.registry)),p=await session.prepare('春日来信');assert.equal(p.result.ok,true);assert.equal(p.resources.length,0);assert.equal(JSON.stringify(c),before);assert.ok(a.calls.length>0&&a.calls.length<Object.keys(builtinDescriptors()).length);assert.equal(new Set(a.calls).size,a.calls.length);
 const r=await compilePageHeaders(c,{registry:createLocalBuiltinRegistry(),bundledUrls:bundledFontUrlBindings(baseUrl),target:{name:'春日来信'}}),out=await session.finish();
 assert.equal(r.ok,true);
 for(const [section,css] of Object.entries(r.sections)){
  const actual=restoreSpringDeclarations(p.result.sections[section]);
  // Licenses are emitted as CSS comments and can come from either checkout line ending.
  if(section==='resources')assert.ok(actual.replace(/\r\n/g,'\n')===css.replace(/\r\n/g,'\n'),section);
  else assert.ok(actual===css,section);
 }
 assert.equal(out.artifact.filename,'春日来信.json');
 assert.equal(out.artifact.theme.custom_css,p.result.css);
 const withoutCss=({custom_css,...theme})=>theme;
 assert.deepEqual(withoutCss(out.artifact.theme),withoutCss(r.theme));
 assert.equal(JSON.stringify(c),before);
 assert.match(p.result.css,/^\/\* 绘境导出格式：1 \*\//);
 assert.deepEqual([...p.result.css.matchAll(/^ {12}🍊 (.+)$/gm)].map(match=>match[1]),[
  '变量与自定义设置','全局基础样式','共用控件','聊天消息','顶栏与聊天输入区','页面与插件特殊样式','字体与图片资源',
 ]);
 assert.match(p.result.css,/中文自定义[^]*--正文行高:[^]*--正文段间距:[^]*装饰自定义[^]*--正文首行缩进: [01];[^]*禁  止  通  行/);
 assert.match(p.result.sections.body,/text-indent:calc\(2em \* var\(--正文首行缩进,[01]\)\)/);
 assert.match(p.result.sections.chrome,/#send_textarea\{[^}]*font-size:calc\(var\(--输入文字字号,\d+px\) \* var\(--fontScale,1\)\)/);
 assert.match(p.result.sections.chrome,/::after\{[^}]*font-size:calc\(var\(--输入框文案字号,\d+px\) \* var\(--fontScale,1\)\)/);
});
test('published font controls preserve inherited settings at their original elements',()=>{
 const c=createSpringTemplate(moduleBase),input=c.chromeStyle.input;
 const ctx={family:(field,fallback)=>fallback};
 c.font='Georgia';
 c.bodyIndent=false;
 c.bodyParagraphGap=12;
 c.fontSize=19;
 c.lineHeight=1.75;
 c.reasoningStyle.entry.fontSource='body';
 c.reasoningStyle.body.fontSource='interface';
 input.enabled=true;
 input.fontMode='chat';
 input.emptyText.enabled=true;
 input.emptyText.idle='测试文案';
 const t=createFormatTypography(c,ctx);
 assert.equal(t.values.bodyFont,'Georgia');
 assert.equal(t.values.bodySize,'19px');
 assert.equal(t.values.bodyLineHeight,1.75);
 assert.equal(t.values.bodyParagraphGap,'12px');
 assert.equal(t.values.bodyIndent,0);
 assert.equal(t.values.reasoningEntryFont,'initial');
 assert.equal(t.reasoningEntryFont,'var(--思维入口字体,var(--正文字体,Georgia))');
 assert.equal(t.reasoningBodyFont,'var(--思维正文字体,var(--mainFontFamily,sans-serif))');
 assert.equal(t.values.inputFont,'initial');
 assert.equal(t.inputFont,'var(--输入文字字体,var(--正文字体,Georgia))');
 assert.equal(t.values.placeholderFont,'initial');
 assert.equal(t.placeholderFont,'var(--输入框文案字体,var(--输入文字字体,var(--正文字体,Georgia)))');
 input.enabled=false;
 assert.equal(createFormatTypography(c,ctx).values.inputSize,undefined);
});
test('user/external resources remain visible with originals; replacement only updates export snapshot',async()=>{
 const c=createSpringTemplate(moduleBase),icon=c.chromeStyle.topbar.icons['user-settings-button'];icon.asset='';icon.image='https://cdn.example/icon.svg';const before=JSON.stringify(c),a=adapter(),s=createThemeExportSession(c,options(a.registry)),p=await s.prepare('自定');assert.equal(p.result.ok,true);assert.equal(p.resources.length,1);assert.equal(p.resources[0].exportUrl,icon.image);assert.equal(a.calls.some(u=>u.includes('cdn.example')),false);
 const out=await s.finish({[p.resources[0].id]:'https://cdn.example/new-icon.svg'});assert.ok(out.artifact);assert.match(out.artifact.theme.custom_css,/new-icon\.svg/);assert.equal(JSON.stringify(c),before);assert.equal(new Set(a.calls).size,a.calls.length);
});
test('embedded user images are offered even when deduplicated against a builtin; geometry replacements reject',async()=>{
 const c=createSpringTemplate(moduleBase),layer=c.layers.find(l=>l.anchor==='header'&&l.kind==='asset'),d=builtinDescriptors()['asset:'+layer.asset],b=await readFile(new URL('../'+d.path,import.meta.url));layer.kind='custom';layer.asset='';layer.image='data:image/png;base64,'+b.toString('base64');const before=JSON.stringify(c),a=adapter(),s=createThemeExportSession(c,options(a.registry)),p=await s.prepare('几何');assert.equal(p.result.ok,true);assert.ok(p.resources.some(r=>r.fieldRefs.some(f=>f.startsWith('layers.'))));const item=p.resources.find(r=>r.fieldRefs.some(f=>f.startsWith('layers.'))),out=await s.finish({[item.id]:'https://cdn.example/new.webp'});assert.equal(out.artifact,null);assert.ok(out.result.diagnostics.some(d=>d.code==='RESOURCE_GEOMETRY'));assert.equal(JSON.stringify(c),before);
});
test('cancellation during asynchronous preparation cannot produce an artifact; unsupported/failed resources do not write',async()=>{
 let complete;const c=createSpringTemplate(moduleBase),before=JSON.stringify(c),s=createThemeExportSession(c,{registry:{},compile:()=>new Promise(r=>complete=r)}),waiting=s.prepare('取消');s.cancel();complete({ok:true});assert.equal(await waiting,null);assert.equal(await s.finish(),null);
 const a=adapter(true),failed=createThemeExportSession(c,options(a.registry)),p=await failed.prepare('失败');assert.equal(p.result.ok,false);assert.equal(await failed.finish(),null);assert.equal(JSON.stringify(c),before);const n=a.calls.length;await failed.prepare('重试');assert.equal(a.calls.length,n);
 c.pageHeaders.settings.scene.images[0].rotation=12;const unsupported=await createThemeExportSession(c,options(adapter().registry)).prepare('遮罩');assert.equal(unsupported.result.ok,false);
});
function fixture(data,{readVersion=async()=>'1.2.3-test.4',theme={name:'当前作品',custom_css:'/* common */\n:root { color: red; }\r\n'}}={}){const {document,window}=parseHTML('<html><body><main></main><button id="trigger"></button></body></html>');const create=document.createElement.bind(document);document.createElement=tag=>{const n=create(tag);if(tag==='dialog'){n.showModal=()=>{};n.close=()=>{};}if(tag==='input')n.select=()=>{};return n;};const downloads=[],root=document.querySelector('main');let cancelled=0;const promise=requestThemeExport({document,root,trigger:document.querySelector('#trigger'),value:'当前作品',source:{},session:{prepare:async()=>data,finish:async()=>({artifact:{filename:'当前作品.json',theme}}),cancel(){cancelled++;}},download:artifact=>downloads.push(artifact),readVersion});return {document,window,root,promise,downloads,cancelled:()=>cancelled};}
const turn=()=>new Promise(r=>setImmediate(r));
test('dialog has a custom name, short automatic first step, unified prefilled resources and explicit final download',async()=>{
 const f=fixture({result:{ok:true},totals:{image:{knownBytes:2048}},embeddedBytes:2048,builtinCount:2,resources:[{id:'i',category:'image',sourceType:'external',exportUrl:'https://cdn.example/x.png',previewSource:'https://cdn.example/x.png',regions:['头像区'],fieldRefs:['layers.0.image']}]});assert.equal(f.root.querySelector('input').value,'当前作品');assert.equal(f.downloads.length,0);f.root.querySelector('.primary').click();await turn();assert.match(f.root.textContent,/2 KB/);assert.equal(f.root.querySelector('input[type=url]').value,'https://cdn.example/x.png');assert.equal(f.downloads.length,0);f.root.querySelector('.primary').click();await turn();assert.equal(await f.promise,'当前作品.json');assert.equal(f.downloads.length,1);assert.equal(f.root.querySelector('dialog'),null);
});
test('dialog cancel and unsupported configuration never download; Escape is isolated from workbench',async()=>{
 const data={result:{ok:false,diagnostics:[{severity:'error',code:'PAGE_HEADER_UNSUPPORTED',field:'pageHeaders.settings.height'}]},resources:[]},f=fixture(data);f.root.querySelector('.primary').click();await turn();assert.match(f.root.textContent,/设置页头/);assert.equal(f.downloads.length,0);const event=new f.window.Event('keydown',{cancelable:true});Object.defineProperty(event,'key',{value:'Escape'});f.root.querySelector('dialog').dispatchEvent(event);assert.equal(await f.promise,null);assert.equal(f.downloads.length,0);assert.equal(event.defaultPrevented,true);
});
test('dialog cancellation while preparing ignores late results and never downloads',async()=>{
 let release;const pending=new Promise(r=>release=r),f=fixture(pending);f.root.querySelector('.primary').click();await turn();const event=new f.window.Event('keydown',{cancelable:true});Object.defineProperty(event,'key',{value:'Escape'});f.root.querySelector('dialog').dispatchEvent(event);assert.equal(await f.promise,null);release({result:{ok:true},resources:[]});await turn();assert.equal(f.downloads.length,0);assert.equal(f.root.querySelector('dialog'),null);
});
test('theme download prepends the installed version and notice without changing compiled CSS or theme options',async()=>{
 const css='/* common */\n:root {color:red}\r\n';
 const theme=Object.freeze({name:'当前作品',font_scale:1,timestamps_enabled:true,custom_css:css});
 let attempts=0;
 const f=fixture({result:{ok:true},resources:[]},{theme,readVersion:async()=>++attempts===1?'1.2*/invalid':'0.29.0-test.7'});
 f.root.querySelector('.primary').click();
 await turn();
 assert.equal(attempts,0);
 f.root.querySelector('.primary').click();
 await turn();
 assert.equal(f.downloads.length,0);
 assert.match(f.root.querySelector('[role=status]').textContent,/绘境版本.*重试/);
 f.root.querySelector('.primary').click();
 assert.equal(await f.promise,'当前作品.json');
 assert.deepEqual(f.downloads,[{filename:'当前作品.json',theme:{...theme,custom_css:'/* 由「绘境·美化工坊」v0.29.0-test.7 生成 · 禁止商用 */\n\n'+css}}]);
 assert.equal(theme.custom_css,css);
});
test('cancelling while manifest version is pending does not download a late result',async()=>{
 let release;
 const readVersion=()=>new Promise(resolve=>{release=resolve;});
 const f=fixture({result:{ok:true},resources:[]},{readVersion});
 f.root.querySelector('.primary').click();
 await turn();
 f.root.querySelector('.primary').click();
 await turn();
 f.root.querySelector('.export-actions button').click();
 assert.equal(await f.promise,null);
 release('1.2.3');
 await turn();
 assert.equal(f.downloads.length,0);
});
test('runtime engine has no Node/research imports and keeps the old scheme export as a distinct entry',async()=>{
 async function walk(url){for(const d of await readdir(url,{withFileTypes:true})){const u=new URL(d.name+(d.isDirectory()?'/':''),url);if(d.isDirectory())await walk(u);else if(d.name.endsWith('.mjs')&&!d.name.endsWith('.test.mjs'))assert.doesNotMatch(await readFile(u,'utf8'),/from\s*['"]node:|from\s*['"][^'"]*research\/|readFile\(|process\./);}}await walk(new URL('./',import.meta.url));const ui=await readFile(new URL('../workbench-ui.mjs',import.meta.url),'utf8'),index=await readFile(new URL('../index.js',import.meta.url),'utf8');assert.match(ui,/id="export">导出可编辑方案/);assert.match(ui,/id="export-theme">导出酒馆主题/);assert.match(index,/portableScheme\(validate\(config\)\)/);assert.match(index,/source = snapshotDraft\(config\)/);
});
