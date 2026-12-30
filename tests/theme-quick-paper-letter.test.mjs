import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {PAPER_LETTER_CSS} from '../theme-quick-paper-letter.mjs';
import {QUICK_SKIN_PREFERENCE,readAuthoredQuickSkin,readQuickSkin,quickPanelSkin,normalizeQuickSkinPreference,createQuickPanelSkinController,bindQuickSkinPreferenceSelect} from '../theme-quick-skin.mjs';

const sha=s=>createHash('sha256').update(s).digest('hex');
const themeA=Object.freeze({name:'京海雪夜',quickSkin:'custom',quickSkinCss:'.quick-theme{color:#102f46}'});
const themeB=Object.freeze({name:'雪兔',quickSkin:'custom',quickSkinCss:'.quick-theme{color:#527a70}'});
const fixture=(initial)=>{
  const values=new Map(initial===undefined?[]:[[QUICK_SKIN_PREFERENCE,initial]]);
  const storage={getItem:key=>values.get(key)??null,setItem:(key,val)=>values.set(key,val)};
  const panel={dataset:{}},style={textContent:''};
  const controller=createQuickPanelSkinController(panel,style,()=>storage);
  return {values,storage,panel,style,controller};
};
const selector=()=>{
  const selects=[],select={value:'',children:[],append(option){this.children.push(option);},change(value){this.value=value;this.onchange();}};
  const doc={createElement(tag){assert.equal(tag,'option');return {tag};}};
  return {doc,select,selects};
};

test('Paper Letter is the approved CSS body and the exact embedded lossless WebP bytes',()=>{
 assert.equal(sha(PAPER_LETTER_CSS),'6181fad880f3f0b940d1afdb0761a23f15a624303501e5e27032ad845f586ad0');
 const encoded=PAPER_LETTER_CSS.match(/data:image\/webp;base64,([A-Za-z0-9+/=]+)/)?.[1];
 assert.ok(encoded);assert.equal(sha(Buffer.from(encoded,'base64')),'f40497edd7e0ebf441cc3fbc3698b6283f91272d2fb151344041594094ad8e09');
 assert.match(PAPER_LETTER_CSS,/border-radius:0/);
 assert.match(PAPER_LETTER_CSS,/#89585e/);
 assert.doesNotMatch(PAPER_LETTER_CSS,/:root\s*\{/);
 assert.doesNotMatch(PAPER_LETTER_CSS,/@layer huijing-quick-skin/);
});

test('absent/invalid persisted preference remains follow, with no storage writes',()=>{
 for(const initial of [undefined,'bogus','__proto__','custom']){
  const f=fixture(initial);assert.equal(f.controller.preference,'follow');
  assert.equal(f.values.get(QUICK_SKIN_PREFERENCE),initial);
  assert.equal(f.style.textContent,'');
  f.controller.present(themeA);assert.equal(f.panel.dataset.quickSkin,'custom');assert.equal(f.style.textContent,themeA.quickSkinCss);
 }
 assert.equal(normalizeQuickSkinPreference('original'),'original');
 assert.equal(normalizeQuickSkinPreference('paper-letter'),'paper-letter');
});

test('native authored layers still allow custom, legacy jinghai and snowrabbit only when payload exists',()=>{
 for(const name of ['custom','jinghai','snowrabbit']){
  assert.equal(readQuickSkin(name,''),null);
  assert.equal(readQuickSkin(name,themeA.quickSkinCss),'custom');
  assert.equal(quickPanelSkin({quickSkin:name,quickSkinCss:themeA.quickSkinCss},'follow'),'custom');
 }
 assert.equal(readQuickSkin('paper-letter',themeA.quickSkinCss),null);
 const layer=name=>({name,cssText:'@layer '+name+' {}',cssRules:[{cssText:themeA.quickSkinCss}]});
 assert.equal(readAuthoredQuickSkin({cssRules:[layer('foreign'),layer('huijing-quick-skin')]}),themeA.quickSkinCss);
 assert.equal(readAuthoredQuickSkin({cssRules:[layer('foreign')]}),'');
});

test('follow changes with current theme; original stays original; paper stays Paper Letter across theme switches',()=>{
 const f=fixture();
 f.controller.present(themeA);assert.equal(f.style.textContent,themeA.quickSkinCss);
 f.controller.present(themeB);assert.equal(f.style.textContent,themeB.quickSkinCss);
 assert.equal(f.controller.choose('original'),true);assert.equal(f.panel.dataset.quickSkin,undefined);assert.equal(f.style.textContent,'');
 f.controller.present(themeA);assert.equal(f.style.textContent,'');
 assert.equal(f.controller.choose('paper-letter'),true);assert.equal(f.panel.dataset.quickSkin,'paper-letter');assert.equal(f.style.textContent,PAPER_LETTER_CSS);
 f.controller.present(themeB);assert.equal(f.style.textContent,PAPER_LETTER_CSS);
 f.controller.present(null);assert.equal(f.style.textContent,PAPER_LETTER_CSS);
 f.controller.present(themeA);assert.equal(f.style.textContent,PAPER_LETTER_CSS);
 assert.equal(f.controller.choose('follow'),true);assert.equal(f.style.textContent,themeA.quickSkinCss);
 f.controller.present(null);assert.equal(f.style.textContent,'');assert.equal(f.panel.dataset.quickSkin,undefined);
});

test('actual settings entry binds all three options and restores saved selection',()=>{
 const f=fixture(),s=selector(),status=[];
 bindQuickSkinPreferenceSelect(s.doc,s.select,f.controller,ok=>status.push(ok));
 assert.deepEqual(s.select.children.map(({value,textContent})=>[value,textContent]),[['follow','跟随主题'],['original','绘境原版'],['paper-letter','纸间来信']]);
 assert.equal(s.select.value,'follow');s.select.change('paper-letter');
 assert.equal(f.values.get(QUICK_SKIN_PREFERENCE),'paper-letter');
 assert.equal(f.style.textContent,PAPER_LETTER_CSS);
 const newPanel={dataset:{}},newStyle={textContent:''};
 const refreshed=createQuickPanelSkinController(newPanel,newStyle,()=>f.storage);
 assert.equal(refreshed.preference,'paper-letter');assert.equal(newStyle.textContent,PAPER_LETTER_CSS);
 const reopened=selector();bindQuickSkinPreferenceSelect(reopened.doc,reopened.select,refreshed,ok=>status.push(ok));
 assert.equal(reopened.select.value,'paper-letter');reopened.select.change('original');
 assert.equal(newStyle.textContent,'');assert.equal(f.values.get(QUICK_SKIN_PREFERENCE),'original');
 assert.deepEqual(status,[true,true]);
});

test('storage blocked: chosen option rolls back, theme and selected style do not change',()=>{
 const panel={dataset:{}},style={textContent:''};
 const controller=createQuickPanelSkinController(panel,style,()=>{throw Error('blocked');});
 assert.equal(controller.preference,'follow');controller.present(themeA);
 const s=selector(),status=[];bindQuickSkinPreferenceSelect(s.doc,s.select,controller,ok=>status.push(ok));
 s.select.change('paper-letter');assert.deepEqual(status,[false]);assert.equal(s.select.value,'follow');assert.equal(style.textContent,themeA.quickSkinCss);
});

test('remembered original remains original before and after first presentation',()=>{
 const f=fixture('original');assert.equal(f.controller.preference,'original');f.controller.present(themeA);
 assert.equal(f.style.textContent,'');assert.equal(f.panel.dataset.quickSkin,undefined);
});

test('panel source connects actual settings entry, dedicated shadow target and theme-change callback',()=>{
 const src=readFileSync(new URL('../theme-quick-panel.mjs',import.meta.url),'utf8');
 assert.match(src,/host\.attachShadow\(\{mode:'open'\}\)\.append\(style,authoredStyle,panel\)/);
 assert.match(src,/createQuickPanelSkinController\(panel,authoredStyle,\(\)=>view\.localStorage\)/);
 assert.match(src,/bindQuickSkinPreferenceSelect\(document,skinSelect,skinController,/);
 assert.match(src,/skinController\.present\(theme\)/);
 assert.doesNotMatch(src,/document\.(?:head|body)\.append\(authoredStyle/);
});
