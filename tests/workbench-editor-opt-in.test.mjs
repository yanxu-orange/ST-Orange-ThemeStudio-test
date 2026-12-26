import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {installedPluginVersion} from '../theme-quick-panel.mjs';
import {EDITOR_ENABLED_KEY,editorEnabled,saveEditorEnabled} from '../workbench-editor-opt-in.mjs';
const storage=()=>({value:new Map(),getItem(k){return this.value.get(k)??null},setItem(k,v){this.value.set(k,v)}});
test('editor opt-in is global, explicitly persisted, off by default and not a theme reset',()=>{
 const s=storage();s.setItem('huijing.quick-theme.v1','[]');assert.equal(editorEnabled(s),false);
 assert.equal(saveEditorEnabled(s,true),true);assert.equal(editorEnabled(s),true);assert.equal(s.getItem(EDITOR_ENABLED_KEY),'true');
 s.setItem('huijing.quick-theme.v1','["theme"]');assert.equal(editorEnabled(s),true);
 assert.equal(saveEditorEnabled(s,false),true);assert.equal(editorEnabled(s),false);assert.equal(s.getItem('huijing.quick-theme.v1'),'["theme"]');
 s.setItem(EDITOR_ENABLED_KEY,'invalid');assert.equal(editorEnabled(s),false);
});
test('blocked localStorage defaults to opt-out and does not claim success',()=>{
 const s={getItem(){throw Error('blocked')},setItem(){throw Error('blocked')}};
 assert.equal(editorEnabled(s),false);assert.equal(saveEditorEnabled(s,true),false);
});
test('editor navigation gate is shared and quick settings are not theme-gated',()=>{
 const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
 assert.match(read('pc-workbench.mjs'),/if \(!editorOn \|\| busy \|\| opened\) return;/);
 assert.match(read('pc-workbench.mjs'),/!inTavern \|\| editorEnabled/);
 assert.match(read('workbench-environment.mjs'),/key==='wand' && quickOpen/);
 assert.match(read('theme-quick-panel.mjs'),/const open=control=>\{\s*if \(!panel.hidden\) return;/);
 assert.match(read('theme-quick-panel.mjs'),/class="quick-settings"[^>]*>[\s\S]*class="quick-close"/);
});

test('extensions editor entry belongs to our own native drawer card',()=>{
 const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
 assert.match(read('workbench-environment.mjs'),/extensions:'#huijing-extension-workbench-actions'/);
 assert.match(read('extension-drawer.mjs'),/actions.id = 'huijing-extension-workbench-actions'/);
 assert.match(read('extension-drawer.mjs'),/content.append\(titleRow,actions\)/);
});

test('wand opens 绘境, optional editor is distinctly named',()=>{
 const source=readFileSync(new URL('../workbench-environment.mjs',import.meta.url),'utf8');
 assert.match(source,/label.textContent='绘境';quickButton/);
 assert.match(source,/label.textContent = key === 'wand' \? '绘境工作台' : '打开绘境工作台'/);
});
test('settings gets installed version from the manifest, not a baked string',async()=>{
 const calls=[];
 const good=await installedPluginVersion(async(url,opts)=>{calls.push([url,opts]);return {ok:true,json:async()=>({version:'9.8.7-test.42'})}});
 assert.equal(good,'9.8.7-test.42');
 assert.match(calls[0][0],/manifest\.json$/);
 assert.equal(calls[0][1].cache,'no-cache');
 assert.equal(await installedPluginVersion(async()=>({ok:false})),null);
 assert.equal(await installedPluginVersion(async()=>({ok:true,json:async()=>({version:'bad'})})),null);
 assert.equal(await installedPluginVersion(async()=>{throw Error('network')}),null);
});
