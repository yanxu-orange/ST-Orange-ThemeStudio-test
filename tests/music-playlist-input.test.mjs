import {test} from 'node:test';
import assert from 'node:assert/strict';
import {musicPlaylistID} from '../theme-playlist.mjs';
import {normalizePersonalPlaylist} from '../theme-local-music.mjs';
import {musicCss,readMusic} from '../theme-music.mjs';
import {parsePlaylistTarget,listTracks,select,clearPlaylistCache} from '../music-source.mjs';

const audius='https://audius.co/sample/playlist/example/?ref=a/b';
const json='https://example.invalid/a/b.json?token=1';
const classic='https://music.163.com/#/playlist?id=123';
test('editor, serialized deck, personal preferences and re-open agree on playlist identity',()=>{
 assert.equal(globalThis.huijingPlaylistID.toString(),musicPlaylistID.toString());
 for(const raw of [audius,json,classic,'audius:中文 空格','audius:'+'词'.repeat(64),'audius:hot','audius:trending','https://example.invalid/a.m3u8#q','https://example.invalid/a.M3U']){
  const key=normalizePersonalPlaylist(raw);
  assert.equal(musicPlaylistID(key),key);
  assert.equal(parsePlaylistTarget(raw).key,key);
  const css=musicCss({audioSkin:'plain',audioMode:'playlist',place:'home',audioPlaylist:raw});
  const token=css.match(/--huijing-theme-music:("[^"]+")/)[1];
  assert.equal(readMusic(token).audioPlaylist,raw);
 }
 for(const invalid of ['audius:','audius:  ','audius:lo\nfi','audius:rain\n','audius:'+'词'.repeat(65),'rain','https://audius.co/x/song','http://audius.co/user/playlist/x','https://audius.co.attacker.invalid/x/playlist/a','http://example.invalid/a.json','https://u:p@example.invalid/a.json','https://example.invalid/a.mp3','remote:'+audius]){
  assert.equal(parsePlaylistTarget(invalid),null);
  assert.throws(()=>normalizePersonalPlaylist(invalid));
  const css=musicCss({audioSkin:'plain',audioMode:'playlist',place:'home',audioPlaylist:invalid});
  const token=css.match(/--huijing-theme-music:("[^"]+")/)[1];
  assert.equal(readMusic(token).audioPlaylist,undefined);
 }
});
test('JSON resolves relative files, never transmits plain lyrics and uses selected ID',async t=>{
 clearPlaylistCache();
 let calls=0;
 t.mock.method(globalThis,'fetch',async(url,options)=>{
  calls++; assert.equal(url,json); assert.equal(options.credentials,'omit');
  return {ok:true,text:async()=>JSON.stringify({songs:[
   {title:'A',src:'./one.mp3',lyrics:'text.lrc'},
   {title:'A',src:'./two.mp3',lyrics:'https://example.invalid/test\nprivate'},
  ]})};
 });
 const {playlist,playlistToken}=await listTracks(json);
 assert.equal(playlist.length,2);
 assert.equal(Object.hasOwn(playlist[0],'url'),false);
 const selected=await select(json,null,0,{playlistToken,trackId:2});
 assert.equal(selected.url,'https://example.invalid/a/two.mp3');
 assert.equal(selected.lyrics,'https://example.invalid/test\nprivate');
 assert.equal((await select(json,null,0,{playlistToken,trackId:1})).lyrics,'text.lrc');
 assert.equal(calls,1);
});
test('M3U and M3U8 read metadata, reject HLS and allow retry',async t=>{
 clearPlaylistCache();
 let hls=true;
 t.mock.method(globalThis,'fetch',async()=>({ok:true,text:async()=>hls?
  '#EXTM3U\n#EXT-X-TARGETDURATION:10\npart.ts':'#EXTM3U\n#EXTINF:3,Example - Name\na.mp3'}));
 const url='https://example.invalid/a.m3u8';
 await assert.rejects(listTracks(url),/HLS/);
 hls=false;
 for(const id of [url,url.slice(0,-1)])assert.deepEqual((await listTracks(id)).playlist,[{id:1,name:'Name',artist:'Example',playable:true}]);
});
test('Audius direct playlist metadata, no audio request or unrelated query',async t=>{
 clearPlaylistCache();
 const paths=[];
 t.mock.method(globalThis,'fetch',async url=>{
  paths.push(new URL(url).pathname);
  return {ok:true,json:async()=>({data:paths.length===1?{id:'sample'}:[{title:'Example',id:'test',user:{name:'Artist'}}]})};
 });
 assert.deepEqual((await listTracks(audius)).playlist,[{id:1,name:'Example',artist:'Artist',playable:true}]);
 assert.deepEqual(paths,['/v1/resolve','/v1/playlists/sample/tracks']);
});
test('late responses after timeout and cancellation are never cached',async t=>{
 clearPlaylistCache();
 const any=AbortSignal.any; AbortSignal.any=undefined; t.after(()=>{AbortSignal.any=any});
 const controller=new AbortController();
 let calls=0;
 const deadline=new AbortController();
 t.mock.method(AbortSignal,'timeout',()=>calls===0?deadline.signal:new AbortController().signal);
 t.mock.method(globalThis,'fetch',async()=>({ok:true,text:async()=>{
  calls++;
  if(calls===1)deadline.abort();
  if(calls===2)controller.abort();
  return '[{"url":"a.mp3"}]';
 }}));
 await assert.rejects(listTracks(json),{name:'AbortError'});
 await assert.rejects(listTracks(json,{signal:controller.signal}),{name:'AbortError'});
 assert.equal((await listTracks(json)).playlist.length,1);
 assert.equal(calls,3);
});
