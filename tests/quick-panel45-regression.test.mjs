import test from 'node:test';
import assert from 'node:assert/strict';
import {select,clearPlaylistCache} from '../music-source.mjs';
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

test('ordered meting playback ignores unplayable songs, excludes failed VIP tracks, falls back across mirrors and wraps both ways',async()=>{
  const initialFetch=globalThis.fetch;
  clearPlaylistCache();
  let calls=0, searches=0;
  try {
    globalThis.fetch=async url=>{
      const u=new URL(url);
      if(u.searchParams.get('type')==='search'){
        searches++;
        return {ok:true,json:async()=>[]};
      }
      calls++;
      assert.equal(u.searchParams.get('type'),'playlist');
      assert.equal(u.searchParams.get('server'),'netease');
      assert.equal(u.searchParams.get('id'),'42');
      if(calls===1)return {ok:false,status:502,json:async()=>([])};
      return {ok:true,json:async()=>[
        {name:'第一首',artist:'A',url:'https://cdn.example.invalid/a.mp3'},
        {name:'试看或无音源',artist:'B',url:''},
        {name:'第二首',artist:'C',url:'http://cdn.example.invalid/b.mp3'},
        {name:'缺失',artist:'D',url:null},
      ]};
    };
    assert.equal((await select(42,null,1)).id,1);
    assert.equal((await select(42,null,-1)).id,3);
    assert.equal((await select(42,1,1)).name,'第二首');
    assert.equal((await select(42,1,-1)).id,3);
    assert.equal((await select(42,3,-1)).id,1);
    assert.equal((await select(42,3,1)).id,1);
    assert.equal((await select(42,1)).id,3);
    assert.equal((await select(42,2,1)).playable,2);
    assert.equal((await select(42,2,1)).id,3);
    assert.equal((await select(42,2,-1)).id,1);
    assert.equal(calls,2);
    assert.equal(searches,6);
    await assert.rejects(()=>select(42,null,1,{exclude:new Set([1,3])}),/没有可播/);
  } finally {
    clearPlaylistCache();
    globalThis.fetch=initialFetch;
  }
});
