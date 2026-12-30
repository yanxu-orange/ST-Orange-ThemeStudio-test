import {test} from 'node:test';
import assert from 'node:assert/strict';
import {listTracks,select,clearPlaylistCache} from '../music-source.mjs';

const apis=['https://example.invalid/metadata'];
const first='https://example.invalid/first';
const second='https://example.invalid/second';
const fakeTracks=[{name:'Example A',artist:'Test',url:null},{name:'Example B',artist:'Test',url:second}];
function fixture(t, search, tracks=fakeTracks) {
 clearPlaylistCache();
 const calls=[];
 t.mock.method(globalThis,'fetch',async (url,opts)=>{
  const q=new URL(url).searchParams;
  if (q.get('type')==='playlist')return Response.json(tracks);
  calls.push({provider:q.get('server'),text:q.get('id'),signal:opts.signal});
  return Response.json(await search(calls.at(-1)));
 });
 return calls;
}
test('metadata-only list, missing URL, failed source and exact selection preserve identity',async t=>{
 const calls=fixture(t,({text})=>[
  {name:'Example A 伴奏',artist:'Test',url:second},
  {name:text.startsWith('Example A')?'Example A':'Example B',artist:'Test',url:first,lrc:'[00:01.00] example'},
 ]);
 const {playlistToken,playlist}=await listTracks(99,{apis});
 assert.equal(playlist[0].canTry,true);
 assert.equal(calls.length,0);
 const original=await select(99,null,1,{apis,trackId:2,playlistToken});
 assert.equal(original.playable,1);
 assert.equal(original.candidates,2);
 const initial=await select(99,null,1,{apis});
 assert.equal(initial.id,1);
 assert.equal(initial.url,first);
 assert.equal(initial.lyrics,'[00:01.00] example');
 const rescued=await select(99,2,1,{apis,playlistToken,fallbackFor:2});
 assert.equal(rescued.id,2);
 assert.equal(rescued.server,'kuwo');
 assert.equal(rescued.fallback,true);
 assert.equal(rescued.url,first);
 assert.equal(rescued.playlistToken,playlistToken);
 assert.equal(calls.length,2);
 await assert.rejects(select(99,2,1,{apis,playlistToken,fallbackFor:2,trackId:1}),/不可用/);
 clearPlaylistCache();
 await assert.rejects(select(99,2,1,{apis,playlistToken,fallbackFor:2}),/已更新/);
 assert.equal(calls.length,2);
});
test('explicit failure never switches ID, stale attempts cannot consume a retry',async t=>{
 const controller=new AbortController();
 let pending=true;
 const calls=fixture(t,()=>{
  if(pending)controller.abort();
  return [];
 });
 const {playlistToken}=await listTracks(99,{apis});
 const options={apis,trackId:1,playlistToken};
 await assert.rejects(select(99,null,1,{...options,signal:controller.signal}),{name:'AbortError'});
 assert.equal(calls.length,1);
 pending=false;
 await assert.rejects(select(99,null,1,options),/不可用/);
 assert.equal(calls[0].provider,calls[1].provider);
 assert.equal(calls.length,4);
 assert.equal((await select(99,null,1,{apis})).id,2);
 assert.equal(calls.length,4);
});
test('signed addresses in display fields stay private',async t=>{
 const calls=fixture(t,()=>[],[
  {name:'https://example.invalid/file?sig=private',url:null},
  {name:'Example B',artist:'//example.invalid/private',url:second}
 ]);
 const {playlistToken,playlist}=await listTracks(99,{apis});
 assert.ok(!playlist[0].canTry);
 await assert.rejects(select(99,2,1,{apis,playlistToken,fallbackFor:2}),/不可用/);
 assert.equal(calls.length,0);
});
test('Audius existing query and preset modes return eligible metadata only',async t=>{
 clearPlaylistCache();
 const calls=[];
 t.mock.method(globalThis,'fetch',async url=>{
  calls.push(new URL(url));
  return Response.json({data:[{id:'1',title:'Example A'},{id:'2',title:'Example B',is_streamable:false}]});
 });
 const query=await select('audius:中文 空格',null,1);
 assert.equal(query.playable,1);
 assert.equal(query.name,'Example A');
 assert.match(query.url,/\/v1\/tracks\/1\/stream/);
 assert.equal(calls[0].searchParams.get('query'),'中文 空格');
 for(const tag of ['hot','trending'])await listTracks('audius:'+tag);
 assert.deepEqual(calls.map(c=>c.pathname),['/v1/tracks/search','/v1/tracks/trending','/v1/tracks/trending']);
});
