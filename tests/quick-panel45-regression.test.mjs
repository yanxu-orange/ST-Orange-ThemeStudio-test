import test from 'node:test';
import assert from 'node:assert/strict';
import {select} from '../music-source.mjs';
import {normalizeWallpaperWeather,wallpaperWeatherImage,DEFAULT_PETAL_COLORS} from '../wallpaper-weather.mjs';

test('only falling petals accept two safe colors and the SVG cache separates color pairs',()=>{
  const petals={kind:'petals',density:60,speed:100};
  assert.deepEqual(normalizeWallpaperWeather({...petals,colors:[...DEFAULT_PETAL_COLORS]}),petals);
  const changed={...petals,colors:['#89dfd2','#9980f9']};
  assert.match(decodeURIComponent(wallpaperWeatherImage(changed,false)),/#89dfd2/);
  assert.match(decodeURIComponent(wallpaperWeatherImage(changed,false)),/#9980f9/);
  assert.doesNotMatch(decodeURIComponent(wallpaperWeatherImage(petals,false)),/#89dfd2/);
  for(const colors of [['#abcdef'],['"><style>','#abcdef'],['#abcdef','#abc']]){
    assert.throws(()=>normalizeWallpaperWeather({...petals,colors}));
  }
  assert.throws(()=>normalizeWallpaperWeather({kind:'rain',colors:[...DEFAULT_PETAL_COLORS]}));
});

test('ordered theme playback ignores trials/unavailable songs and wraps both ways; default remains compatible',async()=>{
  const initialFetch=globalThis.fetch;
  try {
    globalThis.fetch=async url=>{
      const list=new URL(url).pathname==='/api/playlist/detail';
      return {ok:true,json:async()=>list?{result:{tracks:[{id:7,name:'第一首'},{id:1,name:'试看'},{id:2,name:'次序不是 ID'},{id:3,name:'缺失'}]}}:{data:[
        {id:2,code:200,url:'http://m1.music.126.net/b.mp3'},
        {id:7,code:200,url:'https://m1.music.126.net/a.mp3'},
        {id:1,code:200,url:'https://m1.music.126.net/c.mp3',freeTrialInfo:{start:0,end:30}},
        {id:3,code:404,url:null},
      ]}};
    };
    assert.equal((await select(42,null,1)).id,7);
    assert.equal((await select(42,null,-1)).id,2);
    assert.equal((await select(42,7,1)).name,'次序不是 ID');
    assert.equal((await select(42,7,-1)).id,2);
    assert.equal((await select(42,2,-1)).id,7);
    assert.equal((await select(42,2,1)).id,7);
    assert.equal((await select(42,7)).id,2);
    assert.equal((await select(42,3,1)).playable,2);
  } finally {globalThis.fetch=initialFetch;}
});
