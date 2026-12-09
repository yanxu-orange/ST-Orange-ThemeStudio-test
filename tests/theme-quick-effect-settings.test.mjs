import assert from 'node:assert/strict';
import test from 'node:test';
import {makeLocalAvatarEffect,mergeQuickEffects,openAvatarEffectRoles,validQuickParameter} from '../theme-quick-effect-settings.mjs';
const snow=makeLocalAvatarEffect('ai','snow');
const own={...snow,local:false};
test('modify explicit particle counts without rewriting author defaults; unrelated animation rejects density',()=>{
  const scene=mergeQuickEffects([own],{params:{'avatar-fx:avatar:ai':{density:9,speed:130,motion:false}}});
  assert.equal(scene[0].settings.density,9);
  assert.equal(scene[0].settings.speed,130);
  assert.equal(scene[0].settings.motion,false);
  assert.equal(own.settings.density,6);
  assert.equal(validQuickParameter(own,'density',9.5),false);
  assert.equal(validQuickParameter(own,'density',19),false);
  assert.equal(validQuickParameter(makeLocalAvatarEffect('ai','sparkle'),'density',8),false);
  assert.equal(validQuickParameter(own,'url','https://example.com'),false);
});
test('external additions are scoped and cannot displace authored effects',()=>{
  const state={added:{ai:'snow',user:'float'},params:{'local:avatar-fx:avatar:ai':{density:8}}};
  const added=mergeQuickEffects([],state);
  assert.deepEqual(added.map(e=>[e.target,e.settings.kind,e.settings.density]),[['avatar:ai','snow',8],['avatar:user','float',6]]);
  const joined=mergeQuickEffects([own],state);
  assert.deepEqual(joined.map(e=>[e.target,e.settings.kind,e.settings.density,e.local]),[['avatar:ai','snow',6,false],['avatar:user','float',6,true]]);
  assert.deepEqual(openAvatarEffectRoles([{...own,target:'avatar:common'}]),[]);
  assert.equal(makeLocalAvatarEffect('body','snow'),null);
  assert.equal(makeLocalAvatarEffect('ai','constructor'),null);
});
