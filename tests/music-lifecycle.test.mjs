import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../music-deck.js';

// Exercise the same standalone controller that gets embedded into a status card.
const controller = (0,eval)('('+globalThis.huijingMusicController.toString()+')');
const track = id=>({id,name:'sample '+id,url:'blob:mock',playable:3});
function fixture(t,direct=false){
 const noop=()=>{},el=()=>({dataset:{},setAttribute:noop,toggleAttribute:noop,append:noop});
 const audio={...el(),isConnected:true,paused:true,addEventListener:noop,hasAttribute:()=>false,pause(){this.paused=true},play(){this.paused=false}};
 const musicPlayers=new Map(), pending=[], states=[];
 const document=new EventTarget();
 const dispose=controller({
  l:{id:'p',audioSkin:'disc',audioMode:'playlist',audioPlaylist:'123'},
  d:{documentElement:el(),defaultView:{parent:{document},CustomEvent,addEventListener:noop,removeEventListener:noop}},
  wrap:{...el(),isConnected:true},el:k=>k==='audio'?audio:el(),
  apply:noop,clean:v=>v,webURL:v=>v,musicPlaylistID:globalThis.huijingPlaylistID,
  layers:[],musicPlayers,musicButtons:[],musicNames:[],node:{__ssMusicDisposers:new Set()},
  musicDeck:()=>noop,playback:{orderedTracks:true,liveMusic:true,onState:(active,busy,notice)=>states.push({busy,notice}),
   pickTrack:direct?(playlistID,last,direction,options)=>new Promise((resolve,reject)=>pending.push({playlistID,last,direction,options,resolve,reject})):null}
 });
 t.after(dispose);
 const listen=fn=>document.addEventListener('huijing:playlist-pick:v2',e=>{e.preventDefault();fn(e.detail)});
 return {listen,pending,states,audio,dispose,handle:musicPlayers.get('p').handle};
}
for(const direct of [false,true]){
 const mode=direct?'pickTrack':'event';
 test(mode+' timeout, late reply, repeat and disposal',async t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  const {listen,pending,states,audio,dispose,handle}=fixture(t,direct);
  listen(detail=>pending.push(detail));
  const first=handle('music-prev');
  await handle('music-next');
  assert.equal(pending.length,1);
  t.mock.timers.tick(65000);
  await first;
  assert.deepEqual(states.at(-1),{busy:false,notice:'取歌超时，请再试一次'});
  const second=handle('music-next');
  pending[0].resolve(track(1));
  await Promise.resolve();
  assert.equal(states.at(-1).busy,true);
  dispose();
  assert.equal(pending[1].options.signal.aborted,true);
  assert.equal(pending[0].options.signal.aborted,true);
  pending[1].resolve(track(2));
  await second;
  assert.equal(audio.src,undefined);
  assert.equal(audio.paused,true);
 });
 test(mode+' preserves direction and skips failed entries',async t=>{
  const {listen,pending,audio,handle}=fixture(t,direct);
  listen(detail=>pending.push(detail));
  let fail=true;
  audio.play=()=>{if(fail){fail=false;throw Error('mock')}};
  const task=handle('music-prev');
  pending[0].resolve(track(3));
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(pending[1].direction,-1);
  assert.deepEqual([...pending[1].options.exclude],[3]);
  pending[1].resolve(track(2));
  await task;
  assert.equal(pending[1].options.signal.aborted,false);
 });
}
test('event missing helper and legacy listener',async t=>{
 const {listen,handle,audio,states}=fixture(t);
 await handle('music-toggle');
 assert.match(states.at(-1).notice,/酒馆助手/);
 listen(({resolve})=>resolve(track(1)));
 await handle('music-toggle');
 assert.equal(audio.paused,false);
});

import {select,clearPlaylistCache} from '../music-source.mjs';
const apis=['https://example.invalid/a','https://example.invalid/b'];
const list=()=>Response.json([{name:'sample',url:'https://example.invalid/no-audio'}]);
for(const legacy of [false,true]){
 test('cancel stops retries and discards late data, legacy signals='+legacy,async t=>{
  clearPlaylistCache();
  if(legacy){
   const any=AbortSignal.any;
   AbortSignal.any=undefined;
   t.after(()=>{AbortSignal.any=any});
  }
  const controller=new AbortController();
  const requests=[];
  t.mock.method(globalThis,'fetch',(_,options)=>new Promise(resolve=>requests.push({options,resolve})));
  const pending=select('123',null,1,{apis,signal:controller.signal});
  controller.abort();
  assert.equal(requests[0].options.signal.aborted,true);
  requests[0].resolve(list());
  await assert.rejects(pending,{name:'AbortError'});
  await assert.rejects(select('123',null,1,{apis,signal:controller.signal}),{name:'AbortError'});
  assert.equal(requests.length,1);
  const retry=select('123',null,1,{apis});
  assert.equal(requests.length,2);
  requests[1].resolve(list());
  assert.equal((await retry).name,'sample');
 });
}
test('shared timed text outlives an individual selection',async t=>{
 clearPlaylistCache();
 const a=new AbortController();
 let finish,signal;
 t.mock.method(globalThis,'fetch',async(url,opts)=>{
  if(url.endsWith('/text')){
   signal=opts.signal;
   return new Promise(resolve=>finish=resolve);
  }
  return Response.json([{name:'sample',url:'https://example.invalid/no-audio',lrc:'https://example.invalid/text'}]);
 });
 const one=await select('123',null,1,{apis,signal:a.signal});
 const two=await select('123',null,1,{apis});
 a.abort();
 assert.equal(signal.aborted,false);
 assert.equal(one.lyricsReady,two.lyricsReady);
 finish(new Response('sample text'));
 assert.equal(await two.lyricsReady,'sample text');
});
test('cache limits to 16, keeps recent views and expires after 5 minutes',async t=>{
 clearPlaylistCache();
 t.mock.timers.enable({apis:['Date'],now:100});
 const req=t.mock.method(globalThis,'fetch',async()=>list());
 const pick=id=>select(id,null,1,{apis});
 for(let i=1;i<=16;i++)await pick(i);
 await pick(1);await pick(17);await pick(1);
 assert.equal(req.mock.callCount(),17);
 await pick(2);
 assert.equal(req.mock.callCount(),18);
 t.mock.timers.tick(300000);
 await pick(1);
 assert.equal(req.mock.callCount(),19);
});

const listed=id=>({...track(id),playlistToken:'v1',playlist:[{id,name:'entry',playable:true}]});
const flush=()=>new Promise(r=>setImmediate(r));
 test('failed previous preserves direction after one same-id retry',async t=>{
  const {pending,audio,handle,states}=fixture(t,true);
  audio.play=()=>{throw Error('mock')};
  const task=handle('music-prev',true);
  pending[0].resolve(listed(5));await flush();
  assert.equal(pending[1].options.fallbackFor,5);
  assert.equal(pending[1].options.playlistToken,'v1');
  pending[1].reject(Error('not available'));await flush();
  assert.equal(pending.length,3);
  assert.equal(pending[2].direction,-1);
  assert.deepEqual([...pending[2].options.exclude],[5]);
  audio.play=()=>{};
  pending[2].resolve(listed(4));await task;
  assert.equal(states.at(-1).busy,false);
 });
test('stale candidate is not assigned and teardown aborts a pending retry',async t=>{
 for(const stale of [true,false]){
  const {pending,audio,handle,states,dispose}=fixture(t,true);
  audio.play=()=>{throw Error('mock')};
  const task=handle('music-toggle');
  pending[0].resolve(listed(1));await flush();
  if(!stale){dispose();assert.equal(pending[1].options.signal.aborted,true)}
  pending[1].resolve({...listed(1),playlistToken:'v2',url:'blob:wrong'});await task;
  assert.equal(audio.src,'blob:mock');assert.equal(pending.length,2);
  if(stale)assert.match(states.at(-1).notice,/歌单已更新/);
 }
});
