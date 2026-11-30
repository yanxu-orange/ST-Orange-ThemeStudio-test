import {test} from 'node:test';import assert from 'node:assert/strict';
import {createWorkbenchState,describeWorkbenchObjects,layerRegion,matchingLayers,normalizeSelection,layoutWidths} from './workbench-ui.mjs';
import {WORKSHOP_ICON_URL} from './workshop-entries.mjs';
import {shell} from './test-support/workbench-shell.mjs';
test('workbench selection follows all three anchors without modifying layer data',()=>{
 const layers=[{id:'a',anchor:'header'},{id:'b',anchor:'avatar'},{id:'c',anchor:'message'}],before=structuredClone(layers),ui=createWorkbenchState();
 assert.equal(layerRegion(layers[1]),'header');assert.deepEqual(matchingLayers(layers,'header').map(l=>l.id),['a','b']);assert.deepEqual(matchingLayers(layers,'overall').map(l=>l.id),['c']);
 ui.region='overall';ui.kind='image';ui.object='missing';normalizeSelection(ui,layers);assert.equal(ui.object,'c');assert.deepEqual(layers,before);
 ui.region='header';ui.kind='text';ui.object='removed';normalizeSelection(ui,layers);assert.equal(ui.object,'caption');normalizeSelection(Object.assign(ui,{object:'removed'}),layers,[{id:'one'}]);assert.equal(ui.object,'caption:one');
});
test('resizable preview and panel share minimum width constraints at desktop widths',()=>{
 for(const viewport of [701,800,1000,1200,1700])for(const requested of [35,55,65]){const size=layoutWidths(viewport,requested);assert.ok(size.panel>=(viewport<=1000?330:360));assert.equal(size.previewRight,size.panel+34);assert.ok(size.share>=35&&size.share<=65);assert.ok(size.panel+(viewport-48)*size.share/100<=viewport-48+1);}
 assert.ok(layoutWidths(800,65).share<65);assert.equal(layoutWidths(1700,55).share,55);
});

test('object text patches the displayed scope without touching old or static options',()=>{
 const {bench,shadow}=shell();
 const config={pageHeaders:{
  settings:{scene:{texts:[{id:'same',name:'设置文字',visible:true}]}},
  worldbook:{scene:{texts:[{id:'same',name:'世界书文字',visible:true}]}},
 }};
 const describe=()=>describeWorkbenchObjects(config,bench.ui);
 Object.assign(bench.ui,{page:'settings',region:'page-header',kind:'scene-texts',object:'same'});
 bench.render({objectView:describe()});
 const lookup=()=>shadow.querySelector('.object-list option[value="same"]');
 const first=lookup();
 bench.ui.page='worldbook';
 bench.syncObjectView(describe());
 assert.equal(first.textContent,'设置文字');
 bench.render({objectView:describe()});
 const second=lookup();
 assert.equal(second.textContent,'世界书文字');
 config.pageHeaders.worldbook.scene.texts[0].visible=false;
 bench.syncObjectView(describe());
 assert.equal(lookup(),second);
 assert.equal(second.textContent,'世界书文字 · 已隐藏');
 bench.render({objects:[['same','固定标签']]});
 bench.syncObjectView(describe());
 assert.equal(shadow.querySelector('.object-list [data-object="same"]').textContent,'固定标签');
});

test('visible workshop branding keeps existing controls and technical identity',async()=>{
 const {parseHTML}=await import('linkedom');
 const {workbenchMarkup}=await import('./workbench-ui.mjs');
 const {readFileSync}=await import('node:fs');
 const {document}=parseHTML('<html><body>'+workbenchMarkup()+'</body></html>');
 assert.equal(document.querySelector('.bar strong').textContent,'绘境·美化工坊');
 const icon=document.querySelector('.launcher img');
 assert.equal(icon.getAttribute('src'),WORKSHOP_ICON_URL);
 assert.equal(icon.getAttribute('alt'),'');
 assert.equal(icon.getAttribute('aria-hidden'),'true');
 assert.equal(icon.getAttribute('draggable'),'false');
 assert.equal(document.querySelector('.launcher').getAttribute('aria-label'),'打开绘境·美化工坊，可拖动调整位置');
 assert.equal(document.querySelector('#close').textContent,'退出编辑');
 assert.equal(document.querySelector('#stop-and-close').textContent,'停用美化并退出');
 const manifest=JSON.parse(readFileSync(new URL('./manifest.json',import.meta.url),'utf8'));
 assert.equal(manifest.display_name,'绘境·美化工坊 · 轻量特效测试');
 assert.equal(manifest.js,'index.js');assert.equal(manifest.version,'0.29.0-test.11');
});

