import test from 'node:test';
import assert from 'node:assert/strict';
import {supportsLiquidGlass,createSurfaceGlassPaint,resolveSendMaterial,glassCss} from '../glass-material.mjs';
import {quickEffectOn,legacyLiquidDefault,migrationEffectDefaults} from '../theme-quick-effects.mjs';
const makeView=(width,ua,supports=true,svg=true)=>({
  innerWidth:width,visualViewport:{width},navigator:{userAgent:ua},
  CSS:{supports:(prop,value)=>supports&&prop==='backdrop-filter'&&value.startsWith('url(')},
  ...(svg?{SVGFEDisplacementMapElement:class {},SVGFETurbulenceElement:class {},SVGFEGaussianBlurElement:class {}}:{})
});
const setting={mode:'glass',source:'custom',custom:{type:'liquid',color:'#171d2c',refraction:12,opacity:45,highlight:38}};
test('liquid support uses required browser features rather than device labels or viewport width',()=>{
  for(const ua of ['Android Mobile Chrome/123','iPhone Safari/17','Windows NT Edg/120','an unfamiliar browser']){
    for(const w of [320,390,600,601,1280]) assert.equal(supportsLiquidGlass(makeView(w,ua)),true);
  }
  assert.equal(supportsLiquidGlass(makeView(1280,'Windows NT Chrome/120',false)),false);
  assert.equal(supportsLiquidGlass(makeView(390,'Android Mobile Chrome/120',true,false)),false);
  assert.equal(supportsLiquidGlass({}),false);
  const prefixed=makeView(390,'Mobile');
  prefixed.CSS.supports=(prop,value)=>prop==='-webkit-backdrop-filter'&&value.startsWith('url(');
  assert.equal(supportsLiquidGlass(prefixed),true);
});
test('unsupported URL filter keeps original frosted fallback; supported can opt into refraction',()=>{
  const frost=resolveSendMaterial(setting,null,false),liquid=resolveSendMaterial(setting,null,true);
  assert.equal(frost.blur,8);
  assert.equal(liquid.blur,0);
  const optIn=glassCss('html',liquid,true);
  assert.match(optIn,/backdrop-filter:blur\(0px\)/);
  assert.match(optIn,/backdrop-filter:url\("#huijing-v2-input-glass"\)/);
  assert.match(glassCss('html',frost,false),/backdrop-filter:blur\(8px\)/);
  assert.doesNotMatch(glassCss('html',frost,false),/backdrop-filter:url/);
});
function mockDocument(defaultView){
  const children=[];
  const node=(tag)=>({tag,children:[],attributes:{},isConnected:false,
    setAttribute(key,value){this.attributes[key]=value;},
    append(...nodes){this.children.push(...nodes);},
    remove(){this.isConnected=false;const i=children.indexOf(this);if(i!==-1)children.splice(i,1);}
  });
  return {defaultView,createElementNS:(_ns,tag)=>node(tag),body:{children,append(n){n.isConnected=true;children.push(n)}}};
}
test('selected material paints SVG in a 390px mobile-labelled viewport, and clears it when switched off',()=>{
  const doc=mockDocument(makeView(390,'Android Mobile Chrome/120'));
  const paint=createSurfaceGlassPaint(doc,'html',{target:'#chat .mes',filterId:'test-narrow'});
  const css=paint(setting,null);
  assert.match(css,/url\("#test-narrow"\)/);
  assert.equal(doc.body.children.length,1);
  const filter=doc.body.children[0].children[0].children[0];
  assert.equal(filter.children[1].tag,'feDisplacementMap');
  assert.equal(filter.children[1].attributes.scale,'12');
  assert.equal(paint(undefined),'');
  assert.equal(doc.body.children.length,0);
  const unsupported=mockDocument(makeView(390,'Android Mobile Chrome/120',false));
  const fallback=createSurfaceGlassPaint(unsupported,'html',{target:'#chat .mes'});
  assert.match(fallback(setting,null),/blur\(8px\)/);
  assert.equal(unsupported.body.children.length,0);
});
test('author defaults and reader opt-in/off choices are preserved',()=>{
  const effect={id:'liquid-glass',target:'chat-card',enabled:true,standalone:'frosted'};
  assert.equal(quickEffectOn(effect,{}),true);
  assert.equal(quickEffectOn({...effect,enabled:false},{}),false);
  assert.equal(quickEffectOn(effect,{effects:{'liquid-glass:chat-card':false}}),false);
  assert.equal(quickEffectOn({...effect,enabled:false},{effects:{'liquid-glass:chat-card':true}}),true);
});

test('previously blocked reader defaults to exported frost until explicit choice; reset removes the choice',()=>{
  const original={id:'liquid-glass',target:'chat-card',enabled:true,standalone:'frosted'};
  const disabled={...original,target:'send-frame',enabled:false};
  const avatar={id:'avatar-fx',target:'avatar:ai',enabled:true,standalone:'none'};
  const authored=[original,disabled,avatar];
  const key='liquid-glass:chat-card';
  const state={effects:{}};
  for(const view of [makeView(390,'Android Mobile Chrome/120'),makeView(1280,'Android Mobile Chrome/120'),makeView(600,'Windows NT Chrome/120'),makeView(390,'iPhone Safari/17')]){
    assert.equal(legacyLiquidDefault(view),false);
    assert.equal(supportsLiquidGlass(view),true);
    const effective=migrationEffectDefaults(authored,legacyLiquidDefault(view));
    assert.equal(quickEffectOn(effective[0],state),false);
    assert.equal(quickEffectOn(effective[0],{effects:{[key]:true}}),true);
    assert.equal(quickEffectOn(effective[0],{effects:{[key]:false}}),false);
    assert.equal(quickEffectOn(effective[0],{effects:{}}),false);
    assert.equal(effective[1],disabled);
    assert.equal(effective[2],avatar);
    assert.equal(original.enabled,true);
  }
  const wide=makeView(1280,'Windows NT Chrome/120');
  assert.equal(legacyLiquidDefault(wide),true);
  assert.equal(migrationEffectDefaults(authored,true),authored);
  assert.equal(quickEffectOn(original,state),true);
  assert.equal(quickEffectOn(original,{effects:{[key]:false}}),false);
});

import {readGlassPresets,currentGlassChoice,glassPresetEffects,GLASS_PRESET_PROPERTY} from '../theme-glass-presets.mjs';
import {quickCss,themeQuickFields} from '../theme-quick-settings.mjs';
const declarations=()=>new Map([[GLASS_PRESET_PROPERTY,'A'],...['d','e'].flatMap(id=>[['color',id==='d'?'#171d2c':'#193653'],['opacity',id==='d'?'45':'31'],['blur',id==='d'?'3':'1.25'],['refraction',id==='d'?'12':'17'],['highlight',id==='d'?'38':'44']].map(([k,v])=>[GLASS_PRESET_PROPERTY+'-'+id+'-'+k,v]))]);
test('explicit material contract strictly validates all declared presets and can switch to exactly one liquid',()=>{
  const raw=declarations(),contract=readGlassPresets(raw);
  assert.equal(contract.initial,'A');assert.equal(contract.presets.E.blur,1.25);
  const original={id:'liquid-glass',target:'chat-card',enabled:true,standalone:'frosted'};
  const other={...original,target:'send-frame'};
  for(const id of ['A','B','C','D','E']){
    const state={glassMaterial:id,effects:{'liquid-glass:chat-card':false}},effects=glassPresetEffects([original,other],contract,state);
    assert.equal(effects.filter(e=>e.target==='chat-card').length,['D','E'].includes(id)?1:0);
    if(['D','E'].includes(id))assert.equal(quickEffectOn(effects[1],state),true);
    assert.equal(effects[0],other);
    assert.equal(currentGlassChoice(contract,state),id);
    assert.match(quickCss({fields:[],glassPresets:contract},state),new RegExp('glass-material:'+id+'!important'));
  }
  assert.equal(currentGlassChoice(contract,{}),'A');assert.equal(quickCss({fields:[],glassPresets:contract},{fields:{}}),'');
  raw.set(GLASS_PRESET_PROPERTY,'D');const personal=readGlassPresets(raw);
  assert.equal(glassPresetEffects([],personal,{}).length,1);assert.equal(currentGlassChoice(personal,{glassMaterial:'B'}),'B');
  raw.set(GLASS_PRESET_PROPERTY+'-d-blur','3px');assert.equal(readGlassPresets(raw),null);
  assert.equal(readGlassPresets(new Map()),null);
  assert.deepEqual(glassPresetEffects([original,other],null,{glassMaterial:'B'}),[original,other]);
});

test('complete explicit contract recognized independently of existing theme format, unlike partial declarations',()=>{
  const roots=declarations();
  function sheet(){const style=[...roots.keys()];style.getPropertyValue=k=>roots.get(k);return {cssRules:[{selectorText:':root',style}]};}
  assert.equal(themeQuickFields(sheet()).glassPresets.initial,'A');
  roots.delete(GLASS_PRESET_PROPERTY+'-e-highlight');assert.equal(themeQuickFields(sheet()),null);
});
