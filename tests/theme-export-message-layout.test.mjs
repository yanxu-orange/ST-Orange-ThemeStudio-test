import assert from 'node:assert/strict';
import test from 'node:test';
import {staticMessageLayout} from '../theme-export-message-layout.mjs';
import {messageHeadingAnchors,messageAnchorScope} from '../theme-export-anchors.mjs';
import {exportCssSection} from '../theme-export-format.mjs';

test('only emit authored geometry and applicable conditions',()=>{
  const notes = [];
  const warn = (...note)=>notes.push(note);
  assert.equal(staticMessageLayout({nativeStats:{roles:{common:{floor:{x:4}}}},swipeGroup:{history:'none'}},warn),'');
  assert.deepEqual(notes,[]);
  const output = staticMessageLayout({
    nativeStats:{scope:'separate',roles:{ai:{floor:{region:'footer'},tokens:{}}}},
    swipeGroup:{region:'footer',arrangement:'ends',history:'none'},swipeCounter:{region:'avatar',hideSingle:true,latest:'hide'},
  },warn);
  assert.equal(notes.length,2);
  assert.ok(notes.every(note=>note.at(-1)==='conditional'));
  assert.match(output,/^@supports/);
  assert.ok(output.includes('anchor-scope:'+messageAnchorScope+'!important'));
  assert.ok(output.includes('anchor-name:'+messageHeadingAnchors+'!important'));
  assert.match(output,/body:not\(\.no-mesIDDisplay,\.documentstyle,\.hideChatAvatars\).*\.mesIDDisplay/);
  assert.doesNotMatch(output,/\.tokenCounterDisplay|\[is_user="true"\]/);
  assert.match(output,/--huijing-export-page-row-group-footer:/);
  assert.doesNotMatch(output,/--huijing-export-page-row-count-avatar:/);
});
test('export CSS omits empty sections and preserves rule order',()=>{
  assert.equal(exportCssSection('聊天',[]),'');
  assert.equal(exportCssSection('统计信息',['a{}','',null,'b{}']),'/* ── 统计信息 ── */\na{}\nb{}');
});
test('a separately positioned counter keeps the native arrow wrapper',()=>{
  const css = staticMessageLayout({swipeCounter:{region:'footer'}},()=>{});
  assert.match(css,/swipeRightBlock[^{}]*\{bottom:var\(--huijing-export-page-row-count-footer/);
  assert.doesNotMatch(css,/display:contents/);
});
