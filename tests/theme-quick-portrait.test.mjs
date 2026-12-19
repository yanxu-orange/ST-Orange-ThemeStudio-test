import assert from 'node:assert/strict';
import test from 'node:test';
import {portraitFilter,validPortraitValue,portraitFrames,frameArt,validPortraitFrame} from '../theme-quick-portrait.mjs';

test('portrait adjustments respect role, supported parameters and safe values',()=>{
  assert.equal(portraitFilter('ai',{saturation:95,brightness:105,unknown:25}),'brightness(105%) saturate(95%)');
  assert.equal(portraitFilter('user',{brightness:100,saturation:100}),'');
  assert.equal(portraitFilter('user',{brightness:'105',saturation:201}),'');
  assert.equal(portraitFilter('invalid',{brightness:105}),'');
  assert.equal(validPortraitValue('user','saturation',0),true);
  assert.equal(validPortraitValue('user','brightness',49),false);
});

test('keeps the original four options and adds distinct accents for both portrait roles',()=>{
  assert.deepEqual(Object.keys(portraitFrames),['original','ice','star','leaf','silver','rose','crescent','ink']);
  assert.deepEqual(Object.entries(portraitFrames).slice(0,4).map(x=>x[1]),['使用主题原样','冰蓝细线','淡紫星角','浅金叶角']);
  assert.equal(frameArt.original,undefined);
  assert.deepEqual(frameArt.ice,['#d5f6ff','M8 18V8h10m64 0h10v10m0 64v10H82m-64 0H8V82']);
  const additions=['silver','rose','crescent','ink'];
  assert.equal(new Set(additions.map(id=>frameArt[id][1])).size,additions.length);
  for(const id of additions){
    const [,shape,style]=frameArt[id];
    assert.match(shape,/^M/);
    assert.ok(style.width<3&&style.sampleWidth<4);
    assert.equal(validPortraitFrame('ai',id),true);
    assert.equal(validPortraitFrame('user',id),true);
    assert.equal(validPortraitFrame('invalid',id),false);
  }
});
