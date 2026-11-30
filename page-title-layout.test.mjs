import {test} from 'node:test';import assert from 'node:assert/strict';import {parseHTML} from 'linkedom';
import {createPageHeaderAdapter,normalizePageHeaders} from './page-headers.mjs';
import {newPageHeaderText,pageHeaderTextKey} from './page-header-scene.mjs';
import {newPageTitleSubtitle} from './page-title-subtitle.mjs';
import {compactNativeTitleCss} from './page-title-flow.mjs';
const art='https://example.com/header.png',standard={enabled:true,layout:'standard'};
const hosts=`<div id="left-nav-panel"><div class="scrollableInner"><div id="kobold_api-presets"><div class="standoutHeader"><strong><span data-i18n="kobldpresets">Preset</span></strong><div class="flex-container"><button id="preset-save">Save</button></div></div><div id="slider">Slider hint</div></div></div></div>
<div id="rm_api_block"><h3 id="title_api">API</h3><div class="wide100p"><div class="flex-container"><h3><span data-i18n="Connection Profile">Connection Profile</span><a id="api-help">?</a><i id="profile-spinner"></i></h3></div><select id="connection_profiles"></select><button id="api-connect">Connect</button></div></div>
<div id="WorldInfo"><div class="flex-container"><div id="WI_panel_pin_div"><input></div><h3><span data-i18n="Worlds/Lorebooks">Worlds</span><a id="world-help">?</a></h3></div></div>
<div id="AdvancedFormatting"><div class="flex-container"><h3><span data-i18n="Advanced Formatting">Formatting</span><a id="format-help">?</a></h3><div data-cc-null><button id="format-import">Import</button></div></div></div>
<div id="PersonaManagement"><div class="flex-container"><div class="flex-container"><div class="flex1"><h3><span data-i18n="Persona Management">Persona</span><a id="persona-help">?</a></h3></div><div class="flex-container"><button id="personas_backup">Backup</button><button id="personas_restore">Restore</button></div></div></div></div>
<div id="Backgrounds"><div id="bg-header-fixed"><div class="bg-header-row-1"><h3><span data-i18n="Backgrounds">Backgrounds</span></h3><select id="background_fitting"></select><button id="auto_background"></button><button id="bg_add_folder_button"></button><button id="add_background_button_top"></button></div></div></div>
<div id="rm_extensions_block"><div class="extensions_block"><div class="flex-container"><h3 data-i18n="Extensions">Extensions</h3><label><input id="extensions_notify_updates"></label><button id="extensions_details">Manage</button></div></div></div>
<div id="user-settings-block"><div class="flex-container flexFlowColumn"><div name="userSettingsRowOne"><div class="flex-container"><div><h3><span data-i18n="User Settings">User Settings</span><a id="settings-help">?</a></h3></div></div><div id="UI-language-block"><span>Language</span><select id="ui_language_select"></select></div><small id="version_display">1.18.0</small></div><div name="UserSettingsRowTwo"><div id="account_controls"><button id="account_button" style="display:none">Account</button></div><textarea id="settingsSearch"></textarea></div></div><div id="user-settings-block-content"></div></div>
<div id="right-nav-panel"><div id="CharListButtonAndHotSwaps">Fast characters</div><div id="rm_PinAndTabs"><div id="rm_button_selected_ch"><h2>Character name</h2></div></div><div class="scrollableInner"></div></div>`;
function fixture(){const {document}=parseHTML(`<html><head></head><body>${hosts}</body></html>`);return {document,adapter:createPageHeaderAdapter({document,MutationObserver:class{observe(){}disconnect(){}}})};}

test('preset auxiliary grid matches the open drawer even with nodes between its controls',()=>{
 const {document}=parseHTML('<html><body><div id="left-nav-panel" class="openDrawer">'+
  '<div id="lm_button_panel_pin_div"></div><div id="clickSlidersTips" hidden></div><span></span>'+
  '<a class="topRightInset"><span name="samplerHelpButton"></span></a><div class="scrollableInner"></div>'+
  '</div></body></html>');
 const panel=document.querySelector('#left-nav-panel');
 const css=compactNativeTitleCss('#left-nav-panel','presets');
 const grid=css.split('\n').find(line=>line.includes('{display:grid!important;grid-template-columns:'));
 const selector=grid.slice(0,grid.indexOf('{'));
 assert.equal(document.querySelector(selector),panel);
 assert.equal(panel.querySelector('#clickSlidersTips').hidden,true);
 panel.className='closedDrawer';
 assert.equal(document.querySelector(selector),null);
});

test('compact title flow opts in per panel and keeps the original lock and actions',()=>{
 const {document,adapter}=fixture(),world=document.querySelector('#WorldInfo'),extensions=document.querySelector('#rm_extensions_block');
 const lock=document.querySelector('#WI_panel_pin_div'),manage=document.querySelector('#extensions_details');
 let clicked=0;
 manage.addEventListener('click',()=>clicked++);
 adapter.update({pageHeaders:{worldbook:{...standard,titleFlow:'compact'},extensions:{...standard,titleFlow:'compact'},presets:standard}});
 assert.equal(world.getAttribute('data-otl-title-flow'),'worldbook');
 assert.equal(extensions.getAttribute('data-otl-title-flow'),'extensions');
 assert.equal(document.querySelector('#left-nav-panel').getAttribute('data-otl-title-flow'),null);
 assert.equal(document.querySelector('#WI_panel_pin_div'),lock);
 assert.equal(document.querySelector('#extensions_details'),manage);
 manage.click();
 assert.equal(clicked,1);
 const css=document.querySelector('[data-otl-title-style]').textContent;
 for(const page of ['worldbook','extensions'])assert.ok(css.includes(compactNativeTitleCss(`[data-otl-title-flow="${page}"]`,page)));
 adapter.update({pageHeaders:{worldbook:{...standard,titleFlow:'compact',title:'场景报头'},extensions:standard}});
 assert.equal(world.getAttribute('data-otl-title-flow'),null);
 assert.equal(extensions.getAttribute('data-otl-title-flow'),null);
 adapter.stop();
 assert.throws(()=>normalizePageHeaders({pageHeaders:{settings:{titleFlow:'compact'}}}),/原生页头布局/);
});

test('native title additions yield to an authored scene title and return when it is hidden',()=>{
 const {document,adapter}=fixture(),label=document.querySelector('#WorldInfo h3 > span'),help=document.querySelector('#world-help');
 const header={...standard,titleSubtitle:newPageTitleSubtitle('worldbook'),titleDecoration:{shape:'dot',color:'#123456',size:8,x:0,y:0}};
 header.titleSubtitle.texts.title='背景设定与条目';
 const show=()=>adapter.update({pageHeaders:{worldbook:header}});
 show();
 assert.equal(label.getAttribute('data-otl-title-text'),'show');
 assert.equal(label.getAttribute('data-otl-title-subtitle'),'背景设定与条目');
 const title=newPageHeaderText({id:'heading',content:'场景标题',x:5,y:5,width:90});
 header.scene={images:[],texts:[title],order:[pageHeaderTextKey(title.id)]};
 show();
 assert.equal(label.getAttribute('data-otl-title-text'),'hide');
 assert.equal(label.getAttribute('data-otl-title-subtitle'),null);
 assert.equal(label.getAttribute('data-otl-title-decoration'),null);
 assert.equal(help.closest('[data-otl-title-text="hide"]'),null);
 title.visible=false;
 show();
 assert.equal(label.getAttribute('data-otl-title-subtitle'),'背景设定与条目');
 adapter.stop();
 assert.equal(label.getAttribute('data-otl-title-subtitle'),null);
});
test('page title fields validate and native mode keeps host title markup unchanged',()=>{for(const bad of [{layout:'bad'},{title:3},{titleSize:7},{titleColor:'red'},{titleAlign:'justify'},{titleWeight:99}])assert.throws(()=>normalizePageHeaders({pageHeaders:{worldbook:bad}}));const {document,adapter}=fixture(),title=document.querySelector('#WorldInfo h3'),before=title.outerHTML;adapter.update({pageHeaders:{worldbook:{enabled:true,title:'Custom'}}});assert.equal(title.outerHTML,before);assert.equal(document.querySelector('[data-otl-header-title]').textContent,'Custom');adapter.stop();});
test('standard headers replace only native title text and preserve controls, hints and selected character name',()=>{const {document,adapter}=fixture(),before=document.body.innerHTML,pages=['presets','connection','worldbook','formatting','personas','backgrounds','extensions','characters'];adapter.update({pageHeaders:Object.fromEntries(pages.map(page=>[page,{...standard,title:'Heading'}]))});for(const id of ['preset-save','slider','api-help','api-connect','profile-spinner','WI_panel_pin_div','world-help','format-help','format-import','persona-help','personas_backup','personas_restore','background_fitting','extensions_notify_updates','extensions_details','rm_button_selected_ch']){const n=document.getElementById(id);assert.ok(n,id);assert.equal(n.closest('[data-otl-title-text="hide"]'),null,id);}assert.equal(document.querySelector('#WorldInfo h3>span').getAttribute('data-otl-title-text'),'hide');assert.equal(document.querySelector('#rm_api_block #title_api').getAttribute('data-otl-title-text'),'hide');assert.equal(document.querySelector('#rm_PinAndTabs').nextElementSibling.getAttribute('data-otl-page-header'),'characters');adapter.stop();assert.equal(document.body.innerHTML,before);});
test('without header standard layout keeps native titles and settings stays native until actual content exists',()=>{const {document,adapter}=fixture();adapter.update({pageHeaders:{worldbook:standard,settings:standard}});assert.equal(document.querySelector('#WorldInfo h3>span').getAttribute('data-otl-title-text'),'show');assert.equal(document.querySelector('[data-otl-settings-layout]'),null);adapter.update({pageHeaders:{settings:{...standard,title:'Settings'}}});assert.ok(document.querySelector('[data-otl-settings-layout]'));assert.ok(document.querySelector('#settings-help').closest('[data-otl-settings-title]'));assert.equal(document.querySelector('#account_button').getAttribute('style'),'display:none');assert.equal(document.querySelector('[name="userSettingsRowOne"]').hasAttribute('data-otl-settings-title'),false);adapter.update({});assert.equal(document.querySelector('[data-otl-settings-layout]'),null);adapter.stop();});
test('pure image load gates title hiding and failure restores native layout while text remains usable',()=>{const {document,adapter}=fixture();adapter.update({pageHeaders:{worldbook:{...standard,image:art}}});const label=document.querySelector('#WorldInfo h3>span'),img=document.querySelector('[data-otl-page-header] img');assert.equal(label.getAttribute('data-otl-title-text'),'show');img.onload();assert.equal(label.getAttribute('data-otl-title-text'),'hide');img.onerror();assert.equal(label.getAttribute('data-otl-title-text'),'show');assert.equal(document.querySelector('[data-otl-page-header]'),null);adapter.update({pageHeaders:{worldbook:{...standard,image:art,title:'Still readable'}}});assert.equal(document.querySelector('[data-otl-header-title]').textContent,'Still readable');assert.equal(label.getAttribute('data-otl-title-text'),'hide');adapter.stop();});
test('rebuilding settings children reapplies semantic layout and stale images cannot rehide titles',()=>{const {document,adapter}=fixture();adapter.update({pageHeaders:{settings:{...standard,image:art}}});const img=document.querySelector('[data-otl-page-header] img'),late=img.onload;img.onload();assert.ok(document.querySelector('[data-otl-settings-layout]'));const host=document.querySelector('#user-settings-block');const content=host.querySelector('[data-otl-settings-layout]').cloneNode(true);content.removeAttribute('data-otl-settings-layout');content.querySelector('[data-otl-settings-title]').removeAttribute('data-otl-settings-title');host.replaceChildren(content);adapter.reconcile();assert.ok(document.querySelector('[data-otl-settings-layout]'));adapter.update({});late();assert.equal(document.querySelector('[data-otl-settings-layout]'),null);assert.equal(document.querySelector('[data-otl-page-header]'),null);adapter.stop();});
test('failed ratio art keeps a title-sized header on unchanged update and character layout does not reclaim top padding',()=>{const {document,adapter}=fixture();document.defaultView.getComputedStyle=()=>({paddingLeft:'10px',paddingRight:'10px',paddingTop:'20px'});const c={pageHeaders:{characters:{...standard,image:art,title:'Title',sizing:'ratio',height:120,topGap:10}}};adapter.update(c);const header=document.querySelector('[data-otl-page-header]'),title=header.querySelector('[data-otl-header-title]');assert.equal(header.style.marginTop,'0px');assert.equal(title.style.inset,'10px 0 0');header.querySelector('img').onerror();assert.equal(header.style.height,'130px');adapter.update(c);assert.equal(header.style.height,'130px');assert.equal(header.style.marginTop,'0px');adapter.stop();});

test('NovelAI heading hides only its title span and keeps its help anchor in a compact row',()=>{const {document,adapter}=fixture(),block=document.createElement('div');block.id='novel_api-presets';block.innerHTML='<div class="margin0 title_restorable standoutHeader"><strong><span data-i18n="novelaipresets">NovelAI Presets</span><a href="https://docs.sillytavern.app/usage/api-connections/novelai/" class="notes-link" target="_blank"><span class="fa-solid fa-circle-question note-link-span"></span></a></strong><div class="flex-container gap3px"><button data-preset-manager-import="novel">Import</button></div></div>';document.querySelector('#left-nav-panel .scrollableInner').append(block);const before=block.outerHTML;adapter.update({pageHeaders:{presets:{...standard,title:'Presets'}}});const strong=block.querySelector('strong'),label=strong.querySelector('span[data-i18n]'),help=strong.querySelector('a');assert.equal(label.getAttribute('data-otl-title-text'),'hide');assert.equal(help.closest('[data-otl-title-text="hide"]'),null);assert.equal(strong.hasAttribute('data-otl-title-text'),false);assert.equal(strong.parentElement.getAttribute('data-otl-title-row'),'compact');const css=document.querySelector('[data-otl-title-style]').textContent;assert.match(css,/\[data-otl-title-row="compact"\]>strong,[^{}]+\{flex:0 1 auto;width:auto\}/);adapter.update({pageHeaders:{presets:standard}});assert.equal(label.getAttribute('data-otl-title-text'),'show');assert.equal(strong.parentElement.getAttribute('data-otl-title-row'),'full');adapter.stop();assert.equal(block.outerHTML,before);});

test('standard primary heading size outranks page heading rules without selecting sections',async()=>{
 const {PAGE_TITLE_LAYOUT_CSS}=await import('./page-title-layout.mjs');
 const selector=PAGE_TITLE_LAYOUT_CSS.split('{font-size:24px!important')[0].split('\n').at(-1);
 const {document}=parseHTML('<html data-orange-live><body><div id="rm_extensions_block"><h3 data-otl-title-text="show">扩展</h3><h3 class="inline-drawer-header">分区</h3></div><div id="AdvancedFormatting"><h3><span data-otl-title-text="show">回复格式</span></h3><h4>上下文模板</h4></div></body></html>');
 assert.equal(document.querySelectorAll(selector).length,2);
 assert.equal(document.querySelector('#rm_extensions_block > h3').matches(selector),true);
 assert.equal(document.querySelector('#AdvancedFormatting span').matches(selector),true);
 assert.equal(document.querySelector('.inline-drawer-header').matches(selector),false);
 assert.equal(document.querySelector('h4').matches(selector),false);
 assert.match(selector,/#rm_extensions_block/);
 assert.equal((selector.match(/data-otl-title-text/g)||[]).length,2);
});
