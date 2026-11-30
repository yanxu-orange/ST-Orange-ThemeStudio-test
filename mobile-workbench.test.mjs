import {test} from 'node:test';import assert from 'node:assert/strict';
import {editKinds,mobileGeometry,PAGE_NAMES,workbenchMarkup} from './workbench-ui.mjs';import {shell} from './test-support/workbench-shell.mjs';
test('phone geometry fits keyboard and safe areas without dock reservation',()=>{for(const h of [160,300,500,844])for(const open of [true,false])for(const compact of [true,false]){const g=mobileGeometry(h,64,open,35,compact,34);assert.ok(g.height>=0&&g.sheet>=0);assert.ok(g.panelTop+g.sheet<=35+h-42+.01);if(!open)assert.equal(g.sheet,0);if(compact&&open)assert.equal(g.height,0);}assert.match(workbenchMarkup(),/textarea,select\{font-size:var\(--wb-font-body\)\}/);});
test('full view and property sheet work repeatedly at phone, tablet and desktop widths',()=>{for(const width of [390,768,1366]){const {bench,shadow,click,change}=shell(width);assert.equal(bench.ui.mobileView,'adjust');change('#region-select','body');for(let i=0;i<3;i++){click('#full-view');assert.equal(bench.ui.mobileView,'preview');assert.equal(shadow.host.dataset.fullView,'true');click('#full-view');assert.equal(bench.ui.mobileView,'adjust');assert.equal(bench.ui.region,'body');}assert.equal(shadow.querySelector('.wb-nav'),null);}});
test('layers and independent library keep selected scope while sharing one header navigation',()=>{const {bench,shadow,click,change}=shell();click('#mode-layers');assert.equal(bench.ui.mobileView,'layers');assert.equal(bench.ui.region,'header');bench.render({kinds:[['text','文字']],objects:[['name','名字']],title:'名字'});assert.equal(shadow.querySelector('.selection').classList.contains('hidden'),true);click('#mode-library');assert.equal(bench.ui.mode,'library');assert.equal(shadow.querySelector('.panel-head').hidden,true);click('#mode-edit');assert.equal(bench.ui.region,'header');change('#workspace-page','settings');assert.equal(shadow.querySelector('#mode-layers').disabled,true);assert.equal(shadow.querySelector('#mode-library').disabled,false);});
test('the shared region tool row hides when empty and hands focus to the layer-mode counterpart',()=>{
 const {shadow,click,change}=shell();
 const layerButton=shadow.querySelector('.region-tools > #mode-layers');
 const editButton=shadow.querySelector('.region-tools > #mode-edit');
 const headerItems=[...shadow.querySelector('.panel-head').children];
 const actions=headerItems.indexOf(shadow.querySelector('.desktop-editor-actions'));
 assert.ok(headerItems.indexOf(shadow.querySelector('.mobile-position'))<actions);
 assert.ok(actions<headerItems.indexOf(shadow.querySelector('.mobile-location')));
 assert.ok(headerItems[actions].contains(layerButton));
 assert.ok(shadow.querySelector('.bar > #mode-library'));
 assert.equal(layerButton.hidden,false);
 assert.equal(editButton.hidden,true);
 let layerFocus=0, editFocus=0;
 layerButton.focus=()=>layerFocus++;
 editButton.focus=()=>editFocus++;
 click('#mode-layers');
 assert.equal(layerButton.hidden,true);
 assert.equal(editButton.hidden,false);
 assert.equal(editFocus,1);
 click('#mode-edit');
 assert.equal(layerFocus,1);
 change('#region-select','body');
 assert.equal(layerButton.hidden,true);
 assert.equal(editButton.hidden,true);
 assert.equal(shadow.querySelector('.region-tools').hidden,true);
});

test('the fixed desktop location follows subgroups, object renames, layers and plain regions',()=>{
 const {bench,shadow,click,change}=shell(820);
 const position=shadow.querySelector('#workbench-desktop-position');
 bench.render({kinds:editKinds('chat','header'),activeKind:'name'});
 assert.equal(position.textContent,'名字');
 bench.render({kinds:editKinds('chat','header'),activeKind:'avatar'});
 bench.setLocationDetail('取景与效果');
 assert.equal(position.textContent,'头像与相框 › 取景与效果');
 click('#mode-layers');
 assert.equal(position.textContent,'图层');
 click('#mode-edit');
 change('#region-select','body');
 assert.equal(position.hidden,true);
 change('#workspace-page','settings');
 change('#region-select','page-header');
 click('#mode-layers');
 click('#mode-edit');
 const kind='scene-texts';
 const object='text';
 bench.ui.kind=kind;
 bench.ui.object=object;
 bench.render({
  kinds:editKinds('settings','page-header'),
  objectView:{items:[[object,'副标题']],title:'设置 / 页面头部'},
 });
 assert.equal(position.textContent,'文字 › 副标题');
 assert.equal(shadow.querySelector('.desktop-object-title').textContent,'副标题');
 bench.syncObjectView({items:[[object,'小标题']],title:'设置 / 页面头部'});
 assert.equal(position.textContent,'文字 › 小标题');
 assert.equal(shadow.querySelector('.desktop-object-title').textContent,'小标题');
 assert.equal(position.title,position.textContent);
});

test('canvas width is shown separately from the desktop split and reports constrained narrow mode',()=>{
 const {bench,shadow}=shell(820);
 const output=shadow.querySelector('#wb-preview-width');
 const narrow=shadow.querySelector('#narrow');
 bench.setPreviewWidth(421);
 assert.equal(output.textContent,'画布 421 px');
 assert.equal(narrow.textContent,'390 窄画布');
 bench.ui.narrow=true;
 bench.split(35);
 bench.setPreviewWidth(265.8);
 assert.equal(shadow.querySelector('#wb-split-number').value,'35');
 assert.equal(output.textContent,'画布 266 px');
 assert.equal(narrow.textContent,'390 窄画布 · 当前 266 px');
 bench.setPreviewWidth(390);
 assert.equal(narrow.textContent,'390 窄画布');
});

test('mobile directory browses before navigating and commits a leaf only once',()=>{
 const {bench,shadow,click,change,navigations,window}=shell();
 const query=selector=>shadow.querySelector(selector);
 const original={...bench.ui};
 click('.mobile-location');
 assert.equal(query('#edit-directory').hidden,false);
 assert.equal(query('[data-directory-region=header]').getAttribute('aria-expanded'),'true');
 const group=query('[data-directory-region=header]').closest('.directory-region');
 assert.deepEqual([...group.querySelectorAll('[data-directory-kind]')].map(node=>node.firstChild.textContent),editKinds('chat','header').map(([,label])=>label));
 assert.equal(group.querySelector('[aria-current=location] .directory-current').textContent,'当前');
 assert.equal(query('#directory-page').value,'chat');
 assert.equal(query('#directory-page').options.length,Object.keys(PAGE_NAMES).length);
 change('#directory-page','presets');
 click('[data-directory-region=page-bai]');
 assert.deepEqual(bench.ui,original);
 assert.equal(navigations.length,0);
 const escape=new window.Event('keydown',{bubbles:true,cancelable:true});
 Object.defineProperty(escape,'key',{value:'Escape'});
 query('[data-directory-kind=group]').dispatchEvent(escape);
 assert.equal(query('#edit-directory').hidden,true);
 assert.equal(query('.mobile-location').getAttribute('aria-expanded'),'false');
 assert.deepEqual(bench.ui,original);
 assert.equal(navigations.length,0);

 click('.mobile-location');
 click('[data-directory-kind=avatar]');
 assert.equal(bench.ui.kind,'avatar');
 assert.equal(query('#edit-directory').hidden,true);
 bench.render({kinds:editKinds('chat','header')});
 bench.setLocationDetail('取景与效果');
 assert.equal(query('.location-ancestors').textContent,'聊天 › 头像区');
 assert.equal(query('.location-current').textContent,'头像与相框 › 取景与效果');
 click('.mobile-location');
 click('[data-directory-region=body]');
 assert.equal(bench.ui.region,'body');
 assert.equal(query('#edit-directory').hidden,true);
 click('.mobile-location');
 change('#directory-page','home');
 click('[data-directory-region=input]');
 click('[data-directory-kind=tools]');
 assert.equal(bench.ui.page,'home');
 assert.equal(bench.ui.region,'input');
 assert.equal(bench.ui.kind,'tools');
 assert.equal(bench.ui.viewPage,original.viewPage);
 assert.equal(navigations.length,3);
});

test('collapsing only the toolbar preserves the property editor and restores exact selection',()=>{
 for(const width of [390,768,1366]){
  const {bench,shadow,click,change}=shell(width);change('#region-select','body');
  const launcher=shadow.querySelector('.launcher');launcher.classList.add('hidden');
  for(const view of ['adjust','layers','preview','library']){
   bench.ui.mode=view==='library'?'library':'edit';bench.ui.libraryExpanded=view==='library';bench.ui.mobileView=view;bench.render();const before={...bench.ui};
   for(let i=0;i<3;i++){
    click('#collapse-toolbar');assert.equal(shadow.host.dataset.toolbarCollapsed,'true');
    assert.equal(shadow.querySelector('.panel').dataset.mobileView,view);
    assert.equal(shadow.host.dataset.fullView,String(view==='preview'));
    assert.equal(launcher.getAttribute('aria-label'),'展开顶部工具栏，可拖动调整位置');
    bench.restoreWorkbench();assert.equal(shadow.host.dataset.toolbarCollapsed,'false');
    assert.deepEqual(bench.ui,before);
   }
  }
  click('#collapse-toolbar');bench.resetLayoutSession();assert.equal(shadow.host.dataset.toolbarCollapsed,'false');
  const css=shadow.querySelector('style').textContent;
  assert.match(css,/:host\(\[data-toolbar-collapsed=true\]\)>\.bar\{display:none\}/);
  assert.match(css,/:host\(\[data-toolbar-collapsed=true\]\)>\.launcher.hidden\{display:block!important;z-index:20040\}/);
  assert.doesNotMatch(css,/:host\(\[data-full-view=true\]\)>\.bar/);
  assert.doesNotMatch(css,/:host\(\[data-toolbar-collapsed=true\]\)>\.panel/);
 }
});
