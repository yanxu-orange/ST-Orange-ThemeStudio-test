import {test} from 'node:test';
import assert from 'node:assert/strict';
import {listTracks,select,clearPlaylistCache} from '../music-source.mjs';
import {createLocalMusicQueue} from '../theme-local-music.mjs';
import '../component-music-skin.js';

const sample=[
 {name:'同名',artist:'甲',url:'https://example.invalid/a',lrc:'https://example.invalid/lyric'},
 {name:'缺少地址'},
 {name:'同名',artist:'乙',url:'https://example.invalid/b'},
];
test('metadata only, exact id after filtering, no stale or unavailable substitution',async t=>{
 clearPlaylistCache();
 const fake=t.mock.method(globalThis,'fetch',async()=>Response.json(sample));
 const opts={apis:['https://example.invalid/list']};
 const {playlist,playlistToken}=await listTracks('123',opts);
 assert.deepEqual(playlist,[
  {id:1,name:'同名',artist:'甲',playable:true},
  {id:2,name:'缺少地址',artist:'',playable:false,canTry:true},
  {id:3,name:'同名',artist:'乙',playable:true}
 ]);
 assert.equal((await listTracks('123',opts)).playlistToken,playlistToken);
 const choose=(trackId,extra)=>select('123',null,1,{...opts,playlistToken,trackId,...extra});
 const selected=await choose(3);
 assert.equal(selected.id,3);
 assert.equal(selected.artist,'乙');
 assert.equal(fake.mock.callCount(),1);
 await assert.rejects(choose(2),/暂不可用/);
 const afterFailed=fake.mock.callCount();
 assert.equal(afterFailed,4);
 await assert.rejects(choose(2),/暂不可用/);
 await assert.rejects(choose(1,{exclude:new Set([1])}),/暂不可用/);
 await assert.rejects(choose(3,{playlistToken:undefined}),/歌单已更新/);
 assert.equal(fake.mock.callCount(),afterFailed);
 clearPlaylistCache();
 await assert.rejects(choose(3),/歌单已更新/);
});
test('local ordered and shuffled playback follow the chosen item',()=>{
 const tracks=sample.map(({name:title,url})=>({title,url}));
 const q=createLocalMusicQueue(tracks);
 assert.equal(q.select(1,1,{trackId:3}).id,3);
 assert.equal(q.select(3,1).id,1);
 assert.equal(q.select(3,-1).id,2);
 assert.throws(()=>q.select(1,1,{trackId:4}),/不可用/);
 q.setOrder('shuffle');
 assert.equal(q.select(3,1,{trackId:2}).id,2);
 assert.equal(q.select(2,-1).id,3);
});
test('custom playlist action binds only to a list player',()=>{
 const skin={name:'test',width:390,height:80,assets:[],layers:[
  {id:'toggle',kind:'shape',navAction:'music-toggle'},
  {id:'list',kind:'shape',navAction:'music-list'}
 ]};
 const action=audioMode=>globalThis.huijingComponentMusic.playableComponent(skin,{audioMode}).pages[0].layers.find(l=>l.id==='list');
 assert.equal(action('local-links').musicTarget,'@shared-player');
 assert.equal(action('playlist').musicTarget,'@shared-player');
 assert.equal(action('play').navAction,undefined);
});
