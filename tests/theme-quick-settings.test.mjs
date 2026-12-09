import assert from 'node:assert/strict';
import test from 'node:test';
import {quickCss,themeQuickFields} from '../theme-quick-settings.mjs';
import {quickEffectOn,themeQuickAvatars} from '../theme-quick-effects.mjs';

const mockRule=(selectorText,values)=>({selectorText,style:{*[Symbol.iterator](){yield*Object.keys(values)},getPropertyValue:key=>values[key]}});
test('quick panel sees only named editable declarations from a compatible theme',()=>{
  const sheet={cssRules:[
    mockRule('html',{'--huijing-theme-format':'2','--huijing-theme-body-size':'17px','--huijing-theme-art-body-corner':'var(--asset-1)',
      '--huijing-theme-export-name':'"春日来信"','--huijing-theme-asset-1':'url("data:image/png;base64,abc")'}),
    mockRule('html',{'--huijing-theme-slot-avatar-area-ai-layer-stamp':'var(--asset-1)',
      '--huijing-theme-slot-name-avatar-area-ai-layer-stamp':'"邮戳"','--huijing-theme-slot-unlabelled':'url("https://example.org")'}),
    mockRule('.unrelated',{'--huijing-theme-input-size':'14px'}),
  ]};
  const actual=themeQuickFields(sheet);
  assert.equal(actual.exportName,'春日来信');
  assert.deepEqual(actual.fields.map(f=>[f.key,f.type,f.label]),[
    ['body-size','size','字号'],['art-body-corner','image','正文右下角插图'],['slot-avatar-area-ai-layer-stamp','image','邮戳']]);
  const css=quickCss(actual,{fields:{'body-size':'18px','input-size':'20px','art-body-corner':'javascript:test','slot-avatar-area-ai-layer-stamp':'https://example.org/stamp.png'}});
  assert.match(css,/--huijing-theme-body-size:18px!important/);
  assert.match(css,/--huijing-theme-slot-avatar-area-ai-layer-stamp:url/);
  assert.doesNotMatch(css,/input-size|javascript/);
  assert.equal(themeQuickFields({cssRules:[mockRule('html',{'--huijing-theme-body-size':'17px'})]}),null);
});
test('turning animated movement off is independent from enabling that effect',()=>{
  const e={id:'avatar-fx',target:'avatar:ai',enabled:true,settings:{kind:'snow',motion:false}};
  const y={id:'avatar-reflection',target:'avatar:user',enabled:false,settings:{height:35,gap:6,strength:30,designWidth:700,portrait:{x:50}}};
  assert.equal(quickEffectOn(e,{}),true);
  assert.deepEqual(themeQuickAvatars([e,y],{effects:{'avatar-reflection:avatar:user':true}}),{
    mode:'separate',ai:{framing:{fx:{kind:'snow',motion:false}}},user:{framing:{x:50,reflection:{height:35,gap:6,strength:30,enabled:true}}},
  });
  assert.deepEqual(themeQuickAvatars([e,y],{effects:{'avatar-fx:avatar:ai':false}}),{mode:'separate'});
});

test('shared author reflection coexists with local snow on just the AI avatar',()=>{
  const snow={id:'avatar-fx',target:'avatar:ai',enabled:true,local:true,settings:{kind:'snow',density:6}};
  const shared={id:'avatar-reflection',target:'avatar:common',enabled:true,settings:{strength:30,gap:6,height:35,portrait:{x:42}}};
  const reflection={enabled:true,strength:30,gap:6,height:35};
  const mix=themeQuickAvatars([shared,snow],{});
  assert.deepEqual(mix,{mode:'separate',ai:{framing:{x:42,reflection,fx:snow.settings}},user:{framing:{x:42,reflection}}});
  assert.deepEqual(themeQuickAvatars([shared,snow],{effects:{'local:avatar-fx:avatar:ai':false}}),{
    mode:'common',common:{framing:{x:42,reflection}},
  });
  assert.deepEqual(themeQuickAvatars([shared,snow],{effects:{'avatar-reflection:avatar:common':false}}),{
    mode:'separate',ai:{framing:{fx:snow.settings}},
  });
});

test('legacy hand-authored themes adapt only known typography variable names',()=>{
  const source={'--正文字体':'Songti SC,serif','--正文字号':'14px','--手机正文字号':'14px',
    '--思维入口文案':'"信笺附记"','--输入框文案字号':'14px','--头像区文案字号':'10px'};
  const legacy=themeQuickFields({cssRules:[mockRule(':root',source)]});
  assert.equal(legacy.legacy,true);
  assert.equal(legacy.fields.length,3);
  const css=quickCss(legacy,{fields:{'legacy-body-size':'15px'}});
  assert.match(css,/--正文字号:15px!important/);
  assert.match(css,/--手机正文字号:15px!important/);
  assert.doesNotMatch(css,/--头像区|--huijing-theme/);
  assert.equal(themeQuickFields({cssRules:[mockRule(':root',{'--正文字号':'14px'})]}),null);
  assert.equal(themeQuickFields({cssRules:[mockRule(':root',{...source,'--huijing-theme-format':'2','--huijing-theme-body-size':'18px'})]}).fields[0].key,'body-size');
});
