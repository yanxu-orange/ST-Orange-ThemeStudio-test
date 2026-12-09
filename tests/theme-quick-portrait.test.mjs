import assert from 'node:assert/strict';
import test from 'node:test';
import {portraitFilter,validPortraitValue} from '../theme-quick-portrait.mjs';

test('portrait adjustments respect role, supported parameters and safe values',()=>{
  assert.equal(portraitFilter('ai',{saturation:95,brightness:105,unknown:25}),'brightness(105%) saturate(95%)');
  assert.equal(portraitFilter('user',{brightness:100,saturation:100}),'');
  assert.equal(portraitFilter('user',{brightness:'105',saturation:201}),'');
  assert.equal(portraitFilter('invalid',{brightness:105}),'');
  assert.equal(validPortraitValue('user','saturation',0),true);
  assert.equal(validPortraitValue('user','brightness',49),false);
});
