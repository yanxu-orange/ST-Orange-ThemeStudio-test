import assert from 'node:assert/strict';
import test from 'node:test';
import {prepareThemeExport} from '../theme-export.mjs';
import {collectThemeEffects,exportThemeEffectsCss,readThemeEffectsToken,THEME_EFFECTS_PROPERTY} from '../theme-export-effects.mjs';
const signal = css=>new RegExp(THEME_EFFECTS_PROPERTY+'\\s*:\\s*(v1_[\\w-]+)').exec(css)?.[1];
const shared = {mode:'glass',source:'shared'};
const local = glass=>({mode:'glass',source:'custom',custom:glass});
const liquid = {type:'liquid',color:'#203342',opacity:42,refraction:23,highlight:35};
const frost = {type:'frosted',color:'#445566'};
const fx = {
  avatarPhoto:{mode:'separate',ai:{framing:{x:57,zoom:140,fade:'down',mask:{kind:'circle'},reflection:{enabled:true,height:44,gap:8},
    fx:{kind:'snow',motion:false,color:'#ddeeff',density:9,speed:130}}},user:{framing:{reflection:{enabled:false,strength:20}}}},
  sharedGlass:liquid,sendMaterial:shared,cardAppearance:{material:shared},homeRecentMaterial:shared,
  pageSurfaces:{pages:{worldbook:{material:shared},presets:{material:local(frost)}},images:{}},
  topbarAppearance:{material:shared},
  topbarIsland:{enabled:true,ball:{corner:'bottom-left',icon:'outline-menu',source:'custom',color:'#354362'},appearance:{gap:5,material:local(liquid)}},
};

test('compiled native theme preserves exact runtime choices, separately from the fallback CSS',async()=>{
  const job=await prepareThemeExport({name:'配套验收',overrides:fx});
  const {theme}=job.compile();
  assert.equal(typeof theme.custom_css,'string');
  assert.equal(Object.hasOwn(theme,'effects'),false);
  const m=readThemeEffectsToken(signal(theme.custom_css));
  assert.equal(m.version,1);
  assert.deepEqual(m.effects.map(({id,target,enabled})=>[id,target,enabled]),[
    ['avatar-reflection','avatar:ai',true],['avatar-fx','avatar:ai',true],['avatar-reflection','avatar:user',false],
    ['liquid-glass','send-frame',true],['liquid-glass','chat-card',true],['liquid-glass','home-recent',true],
    ['liquid-glass','topbar-island',true],['liquid-glass','page:worldbook',true],['topbar-island','topbar',true],
  ]);
  assert.deepEqual(m.effects[0].settings,{height:44,gap:8,strength:30,portrait:{x:57,zoom:140,fade:'down',mask:{kind:'circle'}}});
  assert.deepEqual(m.effects[1].settings,{motion:false,color:'#ddeeff',size:100,strength:100,density:9,speed:130,kind:'snow'});
  assert.equal(m.effects[2].settings.strength,20);
  assert.equal(m.effects[3].settings.refraction,23);
  assert.equal(m.effects[3].settings.blur,0);
  assert.equal(m.effects[3].standalone,'frosted');
  assert.equal(m.effects.at(-1).standalone,'fixed-toolbar');
  assert.equal(m.effects.at(-1).settings.ball.corner,'bottom-left');
  assert.match(theme.custom_css,/backdrop-filter:blur\(8px\)/);
  assert.match(theme.custom_css,/#top-settings-holder\{position:fixed!important/);
  assert.doesNotMatch(theme.custom_css,/data-huijing-v2-avatar-fx|huijing-v2-avatar-reflection|data-huijing-v2-island-ball/);
});

test('use the effective avatar-scale scene, do not activate hidden or superseded choices',()=>{
  const {effects}=collectThemeEffects({
    ...fx,avatarScale:{working:{avatarPhoto:{mode:'common',common:{framing:{fx:{kind:'sweep'}}}}}},
    topbarIsland:{enabled:false},sendMaterial:local(frost),
    pageSurfaces:{pages:{characters:{material:{mode:'regular',source:'custom',custom:liquid}}}},
  });
  assert.ok(effects.some(e=>e.target==='avatar:common' && e.settings.kind==='sweep'));
  assert.ok(!effects.some(e=>['avatar:ai','avatar:user','send-frame','topbar-island','page:characters'].includes(e.target)));
  assert.ok(effects.some(e=>e.id==='liquid-glass' && e.target==='topbar'));
  assert.ok(effects.some(e=>e.id==='topbar-island' && !e.enabled));
  assert.equal(collectThemeEffects({sharedGlass:liquid}),null);
  assert.equal(collectThemeEffects({avatarScale:{working:{}},avatarPhoto:fx.avatarPhoto}),null);
});

test('all existing avatar effects round-trip as selected, including non-animated ones',()=>{
  for (const kind of ['sparkle','breathe','sweep','snow','float']) {
    const manifest=collectThemeEffects({avatarPhoto:{mode:'common',common:{framing:{fx:{kind,motion:false}}}}});
    assert.deepEqual(readThemeEffectsToken(signal(exportThemeEffectsCss(manifest))),manifest);
  }
});

test('unsupported versions, duplicate entries, selectors, script fields, and URL fields are rejected',()=>{
  const row={id:'avatar-fx',target:'avatar:ai',enabled:true,standalone:'none',settings:{kind:'snow'}};
  const encode = value=>'v1_'+Buffer.from(JSON.stringify(value)).toString('base64url');
  for (const m of [
    {version:2,effects:[row]},
    {version:1,effects:[row,row]},
    {version:1,effects:[{...row,target:'body *'}]},
    {version:1,effects:[{...row,script:'alert(1)'}]},
    {version:1,effects:[{...row,settings:{kind:'snow',url:'https://example.invalid/image'}}]},
    {version:1,effects:[{...row,settings:{kind:'unknown'}}]},
  ]) assert.equal(readThemeEffectsToken(encode(m)),null);
  assert.equal(readThemeEffectsToken('v1_'+'A'.repeat(33000)),null);
  assert.equal(readThemeEffectsToken(''),null);
});

test('CSS-only works have no companion manifest, and export remains usable for effects-only works',async()=>{
  const simple=await prepareThemeExport({name:'只有样式',overrides:{body:'#112233'}});
  assert.doesNotMatch(simple.compile().theme.custom_css,/--huijing-theme-runtime-v1/);
  const effect=await prepareThemeExport({name:'只有倒影',overrides:{avatarPhoto:{mode:'common',common:{framing:{reflection:{enabled:true}}}}}});
  const value=readThemeEffectsToken(signal(effect.compile().theme.custom_css));
  assert.equal(value.effects[0].id,'avatar-reflection');
  assert.equal(value.effects[0].enabled,true);
});
