import {openEditor} from './test-support/open-editor.mjs';
import {navigateRegion} from './test-support/editor-navigation.mjs';
import {editorStorage,saveEditorScheme} from './test-support/editor-storage.mjs';
import {test} from 'node:test';import assert from 'node:assert/strict';import {parseHTML} from 'linkedom';
test('custom picker commits one undo, cancels safely, and preserves serialized format',async()=>{
 const {document,window}=parseHTML('<html><head><style id="custom-style"></style></head><body><div id="sheld"><div id="chat"></div><div id="form_sheld"><textarea id="send_textarea">真实当前草稿</textarea></div></div></body></html>'),desc=Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype,'value');Object.defineProperty(window.HTMLSelectElement.prototype,'value',{get:desc.get,set(v){for(const o of this.options)o.toggleAttribute('selected',o.value===String(v));},configurable:true});const original=JSON.stringify({version:3,caption:'旧内容',textItems:{name:{x:7,y:20}}}),values=new Map();Object.assign(globalThis,{document,window,localStorage:{getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)},requestAnimationFrame:()=>1,cancelAnimationFrame:()=>{},ResizeObserver:class{observe(){}unobserve(){}disconnect(){}}});window.innerWidth=390;window.innerHeight=844;const scheme=await editorStorage(original);await import('./index.js');const sh=document.querySelector('#orange-theme-lab').shadowRoot,go=r=>navigateRegion(sh,r),kind=k=>sh.querySelector(`[data-kind="${k}"]`).click(),edit=(label,value)=>{const node=sh.querySelector(`[aria-label="${label}"]`);assert.ok(node,label);node.value=String(value);node.dispatchEvent(new window.Event('input'));node.dispatchEvent(new window.Event('change'));return node;},button=text=>{const n=[...sh.querySelectorAll('button')].find(b=>b.textContent===text);assert.ok(n,text);n.click();},save=()=>saveEditorScheme(sh,scheme);
 openEditor(sh);sh.querySelector('[data-flow=continue]').click();go('overall');
 const trigger=()=>sh.querySelector('.otl-color-launch');assert.ok(trigger());const native=trigger().closest('label').querySelector('input[type=hidden]'),label=native.getAttribute('aria-label'),before=native.value;
 const savedBefore=(await save());
 trigger().click();assert.ok(sh.querySelector('dialog.otl-color-dialog'));edit('调色盘 HEX','#112233');edit('调色盘 HEX','#aabbcc');assert.equal(sh.querySelector('[aria-label="'+label+'"]').value,before);sh.querySelector('.confirm').click();assert.equal(sh.querySelector('[aria-label="'+label+'"]').value,'#aabbcc');
 const committed=(await save());assert.notDeepEqual(committed,savedBefore);assert.ok(JSON.stringify(committed).includes('#aabbcc'));
 sh.querySelector('#undo').click();assert.equal(sh.querySelector('[aria-label="'+label+'"]').value,before);assert.deepEqual((await save()),savedBefore);
 trigger().click();edit('调色盘 HEX','#ffffff');button('取消');assert.equal(sh.querySelector('[aria-label="'+label+'"]').value,before);
 trigger().click();edit('调色盘 HEX','#ffffff');go('header');assert.ok(!sh.querySelector('dialog.otl-color-dialog'));
 assert.equal(sh.querySelectorAll('input[type=color]').length,0);
});
