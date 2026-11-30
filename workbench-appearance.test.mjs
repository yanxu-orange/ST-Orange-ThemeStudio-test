import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parseHTML} from 'linkedom';
import {groupPropertySurfaces, workbenchMarkup} from './workbench-ui.mjs';
import {createColorPicker} from './color-picker.mjs';
import {installWorkbenchSkins, WORKBENCH_SKIN_KEY} from './workbench-skins.mjs';

const parse=source=>parseHTML(`<style>${source}</style>`).document.querySelector('style').sheet;
const css=()=>parseHTML(workbenchMarkup()).document.querySelector('style').textContent;
const allRules=sheet=>[...sheet.cssRules].flatMap(rule=>rule.cssRules?.length?allRules(rule):[rule]);
const rule=(sheet,selector)=>allRules(sheet).find(r=>r.selectorText?.replace(/,\s*/g,',')===selector)?.style;
test('workbench surfaces are square and mobile selectors use compact readable controls',()=>{
 const sheet=parse(css()),rules=allRules(sheet),mobile=[...sheet.cssRules].find(r=>r.conditionText?.replace(/\s/g,'')==='(max-width:700px)');
 assert.ok(mobile);
 const decoratedRadii = new Map([['.launcher', '22px'], ['.desktop-directory-tree [data-desktop-region]::before', '50%']]);
 for(const r of rules)if(r.selectorText!==':host'&&r.style?.getPropertyValue('border-radius'))assert.equal(r.style.getPropertyValue('border-radius'),decoratedRadii.get(r.selectorText) ?? '0',r.selectorText);
 assert.equal(rule(sheet,':host').getPropertyValue('--wb-font-body'),'14px');
 assert.equal(rule(sheet,':host').getPropertyValue('--wb-font-label'),'12px');
 assert.equal(rule(sheet,':host').getPropertyValue('--wb-font-title'),'16px');
 assert.equal(rule(mobile,'select').minHeight,'40px');
 assert.equal(rule(mobile,'button,summary').minHeight,'44px');
 assert.equal(rule(mobile,'.scope-controls label').fontSize,'var(--wb-font-label)');
 assert.equal(rule(sheet,'.field').paddingTop,'10px');
 assert.equal(rule(sheet,'.field').gap,'4px');
 assert.equal(rule(sheet,'input,select,textarea').fontSize,'var(--wb-font-body)');
 const sizing='.composition-image-sizing-actions :is(button,select),.image-size-value > :is(input,select)';
 assert.equal(rule(sheet,sizing).minHeight,'36px');
 assert.equal(rule(mobile,sizing).minHeight,'44px');
});
test('mobile property surfaces use a white gap, neutral fields and no outer border',()=>{
 const sheet=parse(css()),mobile=[...sheet.cssRules].find(r=>r.conditionText?.replace(/\s/g,'')==='(max-width:700px)');
 const layout=rule(mobile,'.name-settings');
 assert.equal(layout.getPropertyValue('gap'),'8px');
 assert.ok(!layout.getPropertyValue('padding')&&!layout.getPropertyValue('background'));
 const canvas=[...mobile.cssRules].find(r=>r.selectorText?.startsWith('.fields[data-property-surfaces]')&&r.style?.getPropertyValue('--property-surface')).style;
 assert.equal(canvas.getPropertyValue('background'),'#fff');
 assert.equal(canvas.getPropertyValue('--property-surface'),'#f7f6f4');
 assert.equal(canvas.getPropertyValue('--property-field'),'#fff');
 assert.equal(canvas.getPropertyValue('--property-field-border'),'#b7b4ae');
 const groups=[...mobile.cssRules].find(r=>r.style?.getPropertyValue('background')==='var(--property-surface)').style;
 assert.equal(groups.getPropertyValue('padding'),'10px');
 assert.equal(groups.getPropertyValue('border'),'0');
 assert.equal(rule(sheet,'.property-surface').getPropertyValue('display'),'contents');
 assert.equal(rule(sheet,'.font-link-group').getPropertyValue('border'),'1px solid #dde4dc');
});
test('property surfaces preserve controls, order and standalone sections',()=>{
 const {document,Event}=parseHTML(`<div class="fields">
  <button id="leading">组合</button>
  <h3 id="category" class="property-heading">布局</h3>
  <h3 id="type" class="property-heading">头像</h3><label id="width"><input value="20"></label>
  <fieldset id="links" class="font-link-group"><legend>外链字体</legend></fieldset>
  <div class="name-settings" id="name"><section class="name-setting-section">名字</section></div>
  <h3 class="property-heading">外观</h3><label id="color"><input value="#fff"></label>
  <button id="trailing" data-property-standalone>管理</button>
  <dialog id="picker"></dialog>
 </div>`);
 const container=document.querySelector('.fields'),input=document.querySelector('#width input');
 let changes=0;
 input.addEventListener('input',()=>{changes++;});
 groupPropertySurfaces(container);
 assert.deepEqual([...container.children].map(node=>node.id||node.className),
  ['leading','category','property-surface','links','name','property-surface','trailing','picker']);
 assert.deepEqual([...container.querySelectorAll(':scope > .property-surface')].map(section=>[...section.children].map(node=>node.id)),
  [['type','width'],['','color']]);
 assert.equal(container.querySelector('#width input'),input);
 input.dispatchEvent(new Event('input'));
 assert.equal(changes,1);
 assert.equal(container.querySelector('.name-setting-section').parentElement.id,'name');
});
test('mobile uses the shared location picker while long object lists switch to a select',()=>{
 const sheet=parse(css()),mobile=[...sheet.cssRules].filter(r=>r.conditionText?.replace(/\s/g,'')==='(max-width:700px)').at(-1);
 assert.equal(rule(mobile,'.scope-controls,.selection > .kind-tabs').getPropertyValue('display'),'none');
 assert.equal(rule(mobile,'.mobile-location:not([hidden])').getPropertyValue('display'),'block');
 assert.equal(rule(mobile,'.edit-directory:not([hidden])').getPropertyValue('display'),'flex');
 assert.equal(rule(mobile,'.object-list[data-mobile-object-selector="true"] > button[data-object]').getPropertyValue('display'),'none');
 assert.equal(rule(mobile,'.caption-selector-label.mobile-object-selector').getPropertyValue('display'),'flex');
 assert.equal(rule(mobile,'.object-controls[data-compact-row]').getPropertyValue('display'),'grid');
 assert.equal(rule(sheet,'.mobile-location,.mobile-position,.edit-directory,.caption-selector-label.mobile-object-selector,.header-canvas-mobile-heading,.image-add-toggle,.mobile-icon-reset,.icon-current-label,.icon-current-default').getPropertyValue('display'),'none');
 assert.equal(rule(mobile,'.desktop-icon-mode,.fields[data-property-surfaces] .desktop-icon-heading').getPropertyValue('display'),'none');
});
test('color editor uses square controls while retaining its circular color-position indicator',()=>{
 const {document}=parseHTML('<html><body></body></html>');createColorPicker({document,root:document.body});
 const sheet=parse(document.querySelector('style').textContent);
 for(const r of allRules(sheet)){
  const radius=r.style?.getPropertyValue('border-radius');
  if(radius)assert.equal(radius,r.selectorText==='.otl-color-dot'?'50%':'0',r.selectorText);
 }
 assert.equal(rule(sheet,'.otl-color-dialog h3').fontSize,'16px');
 assert.equal(rule(sheet,'.otl-color-values input').fontSize,'14px');
});
test('library and image-crop styles stay square without changing artwork preview geometry',()=>{
 for(const file of ['work-library.mjs','combination-library.mjs','index.js']){
  const text=readFileSync(new URL(file,import.meta.url),'utf8');
  const declarations=[...text.matchAll(/border-radius:([^;}]+)/g)].map(m=>m[1]);
  assert.ok(declarations.length,file);assert.ok(declarations.every(value=>value==='0'),file);
 }
 const preview=readFileSync(new URL('combination-preview.mjs',import.meta.url),'utf8');
 assert.ok(preview.includes('border-radius:${p.radius}px'));
});

test('skin changes synchronize only when the desktop appearance changes', t => {
 const {document, window} = parseHTML('<html><body><div id="host"></div></body></html>');
 const shadow = document.querySelector('#host').attachShadow({mode:'open'});
 shadow.innerHTML = '<section data-menu-group="workspace"></section><div class="flow-card"><h2>工坊首页</h2><button data-flow="back">返回</button></div><div class="work-library" role="dialog"><button data-work-library="close">返回编辑</button></div><div class="combination-library" role="dialog" hidden><button data-combo-action="close">返回编辑</button><input></div>';
 const desktop = new window.EventTarget();
 desktop.matches = true;
 window.matchMedia = query => { assert.equal(query,'(min-width:701px)'); return desktop; };
 window.localStorage = { getItem: key => { assert.equal(key,WORKBENCH_SKIN_KEY); return 'bird'; } };
 t.after(() => { delete window.matchMedia; delete window.localStorage; });
 const states = [];
 installWorkbenchSkins({shadow, onChange: () => states.push(shadow.host.getAttribute('data-workbench-skin'))});
 const heading = shadow.querySelector('.flow-card h2');
 const title = heading.firstChild;
 const workPanel = shadow.querySelector('.work-library');
 const comboPanel = shadow.querySelector('.combination-library');
 const closeWork = workPanel.querySelector('button');
 const closeCombo = comboPanel.querySelector('button');
 const comboName = comboPanel.querySelector('input');
 let focused = shadow.querySelector('[data-flow=back]');
 Object.defineProperty(shadow, 'activeElement', { get: () => focused });
 for (const control of [closeWork, closeCombo, comboName]) control.focus = () => { focused = control; };
 assert.equal(heading.textContent,'绘境·美化工坊');
 desktop.dispatchEvent(new window.Event('change'));
 assert.equal(heading.firstChild,title);
 desktop.matches = false;
 desktop.dispatchEvent(new window.Event('change'));
 assert.equal(heading.textContent,'工坊首页');
 assert.equal(workPanel.getAttribute('aria-modal'),'true');
 assert.equal(focused,closeWork);
 assert.deepEqual(states,['bird',null]);
 workPanel.hidden = true;
 comboPanel.hidden = false;
 desktop.matches = true;
 desktop.dispatchEvent(new window.Event('change'));
 focused = comboName;
 desktop.matches = false;
 desktop.dispatchEvent(new window.Event('change'));
 assert.equal(focused,comboName);
 desktop.matches = true;
 desktop.dispatchEvent(new window.Event('change'));
 focused = shadow.querySelector('[data-flow=back]');
 desktop.matches = false;
 desktop.dispatchEvent(new window.Event('change'));
 assert.equal(focused,closeCombo);
});
