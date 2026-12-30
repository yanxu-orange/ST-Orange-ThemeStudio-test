import assert from 'node:assert/strict';
import test from 'node:test';
import {staticReasoningEntry} from '../theme-export-reasoning-entry.mjs';
import {staticIslandCss} from '../theme-export-island.mjs';
import {messageAnchorScope} from '../theme-export-anchors.mjs';
import {assemblyMarkup,layerEnvelope,orderedLayerRuns} from '../theme-export-art-layer.mjs';

test('portable reasoning moves the native header only for authored, eligible content',()=>{
  assert.equal(staticReasoningEntry({reasoningStyle:{title:{overlay:{mode:'avatar'},background:{mode:'none'}}}},''),'');
  // The published editor keeps text visible unless both size and art are authored.
  const text=staticReasoningEntry({
    reasoningStyle:{title:{overlay:{mode:'avatar',minWidth:420},background:{mode:'image'}}},
    avatarScale:{width:700},
  },'[data-has-content="true"]');
  assert.match(text,/inline-size:max-content/);
  assert.doesNotMatch(text,/clip-path:inset\(50%\)/);
  const css=staticReasoningEntry({
    reasoningStyle:{title:{overlay:{mode:'avatar',minWidth:420,size:48},background:{mode:'image',asset:'flower'}}},
    avatarScale:{width:700},
  },'[data-has-content="true"]');
  assert.ok(css.includes('anchor-scope:'+messageAnchorScope+'!important'));
  assert.match(css,/@container huijing-reasoning-card \(min-width:420px\)/);
  assert.match(css,/details\.mes_reasoning_details\[data-has-content="true"\]:not\(\[data-state="thinking"\],:has\(\.reasoning_edit_textarea\)\) > summary > \.mes_reasoning_header_block > \.mes_reasoning_header\{position:absolute/);
  assert.match(css,/inline-size:6\.857143cqi/);
});
test('portable floating toolbar uses original drawers, not a dead launcher',()=>{
  assert.equal(staticIslandCss({enabled:false}),'');
  const css=staticIslandCss({enabled:true,ball:{corner:'bottom-left'},appearance:{background:'#334455'}});
  assert.match(css,/#top-settings-holder\{position:fixed!important/);
  assert.match(css,/calc\(100dvh - calc\(var\(--bottomFormBlockSize,48px\)/);
  assert.match(css,/\.drawer-content\.openDrawer/);
  assert.doesNotMatch(css,/data-huijing-v2-island-ball/);
});
test('rotate fixed-size decoration without pretending its original box still fits',()=>{
  const envelope=layerEnvelope({rotation:90},{width:'32px',height:'48px'});
  assert.ok(Math.abs(envelope.outerWidth-48)<1e-10);
  assert.ok(Math.abs(envelope.outerHeight-32)<1e-10);
  assert.equal(layerEnvelope({rotation:40},{width:'50%',height:'28px'}),null);
});

test('only consecutive art can share a painting run, never art separated by text',()=>{
  const art=id=>({id,kind:'image'}), word=id=>({id,kind:'text'});
  const result=orderedLayerRuns([art('a'),art('b'),word('c'),art('d'),word('e'),art('f')]);
  assert.deepEqual(result.map(run=>[run.index,run.art?.map(item=>item.id) ?? run.word.id]),
    [[0,['a','b']],[2,'c'],[3,['d']],[4,'e'],[5,['f']]]);
});

test('paint asset receives authored percentages, fixed sizes and rotation without normalizing width',()=>{
  const html=assemblyMarkup([{src:'data:image/png;base64,AB&CD',box:{width:'40%',height:'28px',left:'25%',top:'8px'},
    fit:'contain',focus:'50% 30%',rotation:20,opacity:.8}]);
  assert.match(html,/width:40%;height:28px;left:25%;top:8px/);
  assert.match(html,/object-fit:contain;object-position:50% 30%;transform:rotate\(20deg\)/);
  assert.match(html,/AB&amp;CD/);
});
