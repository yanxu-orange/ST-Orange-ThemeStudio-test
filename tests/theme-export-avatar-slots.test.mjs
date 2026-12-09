import assert from 'node:assert/strict';
import test from 'node:test';
import {avatarLayerSlots} from '../theme-export-avatar-slots.mjs';

test('stock message has enough independent avatar positions for eight images and seven text layers',()=>{
  const slots=avatarLayerSlots('.native-fixture');
  assert.equal(slots.length,16);
  assert.equal(new Set(slots.map(x=>x.selector)).size,16);
  assert.deepEqual(slots.slice(-2).map(x=>x.region),['separator','separator']);
  assert.ok(slots.every(x=>!x.selector.includes('.timestamp') && !x.selector.includes('.mes_buttons') && !x.selector.includes('.name_text')));
});
test('do not overwrite drawing positions already reserved by other configured features',()=>{
  const root='.native-fixture';
  const slots=avatarLayerSlots(root,{cardUsed:2,blockOwned:true,tailOwned:true,wrapperOwned:true,separatorOwned:true});
  const selectors=slots.map(x=>x.selector);
  for (const owned of [root+'::before',root+'::after',root+' > .mes_block::before',root+' > .mes_block::after']) {
    assert.ok(!selectors.includes(owned));
  }
  assert.ok(slots.every(x=>!['wrapper','separator'].includes(x.region)));
  assert.equal(slots.length,8);
});
