import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../music-deck.js';

// The plugin counts direct URLs and candidates (including untried entries) separately.
const song=(id=1,candidates=2)=>({id,name:'曲目'+id,url:'blob:mock'+id,playlistToken:'v1',playable:1,candidates});
const only='当前仅有一首可播放';
const flush=()=>new Promise(resolve=>setImmediate(resolve));
async function start(t,order='list',first=song()){
 const noop=()=>{},element=()=>({dataset:{},append:noop,setAttribute:noop,toggleAttribute:noop});
 const players=new Map(),calls=[],states=[],sources=[];
 let plays=0;
 const audio=Object.assign(new EventTarget(),element(),{
  isConnected:true,paused:true,ended:false,hasAttribute:()=>false,
  pause(){if(!this.paused){this.paused=true;this.dispatchEvent(new Event('pause'))}},
  async play(){plays++;this.paused=this.ended=false;this.dispatchEvent(new Event('playing'))},
  finish(){this.currentTime=90;this.ended=true;this.pause();this.dispatchEvent(new Event('ended'))}
 });
 Object.defineProperty(audio,'src',{set(url){sources.push(url);audio.currentTime=0;audio.error=null;audio.ended=false}});
 const dispose=globalThis.huijingMusicController({
  l:{id:'p',audioSkin:'disc',audioMode:'playlist',audioPlaylist:'123'},
  d:{defaultView:{addEventListener:noop,removeEventListener:noop}},
  wrap:{...element(),isConnected:true},el:tag=>tag==='audio'?audio:element(),
  apply:noop,clean:v=>v,webURL:v=>v,musicPlaylistID:globalThis.huijingPlaylistID,
  layers:[],musicPlayers:players,musicButtons:[],musicNames:[],node:{__ssMusicDisposers:new Set()},
  musicDeck:()=>noop,playback:{orderedTracks:true,liveMusic:true,playlistOrder:order,
   onState:(active,busy,notice,info)=>states.push({active,busy,notice,...info}),
   pickTrack:(_,last,direction,options)=>new Promise((resolve,reject)=>calls.push({last,direction,options,resolve,reject}))}
 });
 t.after(dispose);
 const player=players.get('p'),pending=player.handle('music-toggle');
 calls[0].resolve(first);await pending;
 audio.currentTime=42;
 return {...player,audio,dispose,calls,state:()=>states.at(-1),plays:()=>plays,sources};
}
const confirm=[c=>c.reject(Error(only)),c=>c.resolve(song(1,1))];
for(const order of ['list','random']){
 test(order+' only track keeps manual progress but replays at natural end',async t=>{
  for(const answer of confirm)for(const manual of ['playing','paused','none']){
   const p=await start(t,order);
   assert.equal(p.state().playableCount,2);
   if(manual!=='none'){
    if(manual==='paused')await p.handle('music-toggle');
    const pending=p.handle('music-next');answer(p.calls[1]);await pending;
    assert.equal(p.audio.paused,manual==='paused');assert.equal(p.audio.currentTime,42);
    assert.equal(p.plays(),1);assert.equal(p.state().notice,only);
    if(manual==='paused')await p.handle('music-toggle');
   }
   p.audio.finish();
   if(manual==='none')answer(p.calls[1]);
   await flush();
   assert.equal(p.plays(),manual==='paused'?3:2);assert.equal(p.calls.length,2);
   assert.equal(p.audio.currentTime,0);assert.equal(p.audio.paused,false);
   assert.equal(p.state().notice,'');assert.equal(p.state().busy,false);
   assert.deepEqual(p.sources,['blob:mock1']);
  }
 });
}
test('end during manual selection consumes the same pending result once',async t=>{
 for(const answer of [...confirm,c=>c.resolve(song(2))]){
  const p=await start(t),pending=p.handle('music-next');
  p.audio.finish();answer(p.calls[1]);await pending;await flush();
  assert.equal(p.calls.length,2);assert.equal(p.plays(),2);
  assert.equal(p.audio.currentTime,0);assert.equal(p.state().busy,false);
 }
});
test('pause and stop cancel slow selection without settling later actions',async t=>{
 for(const cancel of [p=>p.handle('music-toggle'),p=>p.stop()]){
  for(const answer of [c=>c.resolve(song(2)),c=>c.reject(Error(only))]){
   const p=await start(t,'random'),pending=p.handle('music-next'),old=p.calls[1];
   cancel(p);
   assert.equal(p.audio.paused,true);assert.equal(old.options.signal.aborted,true);
   assert.equal(p.state().busy,false);assert.equal(p.state().notice,'');
   p.handle('music-toggle');
   const next=p.handle('music-next');
   answer(old);await pending;
   assert.equal(p.audio.currentTime,42);assert.equal(p.plays(),2);
   assert.equal(p.state().busy,true);assert.equal(p.state().notice,'正在读取歌单…');
   await p.handle('music-next');assert.equal(p.calls.length,3);
   p.calls[2].resolve(song(3));await next;
   assert.deepEqual(p.sources,['blob:mock1','blob:mock3']);assert.equal(p.plays(),3);
  }
 }
});
test('unconfirmed duplicates, reused row numbers, ordinary errors and failed media never replay',async t=>{
 for(const answer of [c=>c.resolve(song()),c=>c.resolve({...song(1,1),playlistToken:'v2',url:'blob:wrong'}),c=>c.reject(Error('读取失败'))]){
  const p=await start(t);p.audio.finish();answer(p.calls[1]);await flush();
  assert.equal(p.plays(),1);assert.equal(p.audio.currentTime,90);
  assert.equal(p.state().busy,false);
 }
 for(const answer of confirm){
  const p=await start(t),pending=p.handle('music-next');
  p.audio.error={code:3};p.audio.pause();p.audio.dispatchEvent(new Event('error'));
  answer(p.calls[1]);await pending;
  assert.equal(p.plays(),1);assert.equal(p.audio.paused,true);assert.equal(p.calls.length,2);
  assert.deepEqual(p.sources,['blob:mock1']);
 }
});
test('known single or single repeat never reselects, random history still goes back',async t=>{
 for(const [order,count] of [['single',2],['list',1]]){
  const p=await start(t,order,song(1,count));p.audio.finish();await flush();
  assert.equal(p.calls.length,1);assert.equal(p.plays(),2);assert.equal(p.audio.currentTime,0);
 }
 const p=await start(t,'random'),pending=p.handle('music-next');
 p.calls[1].resolve(song(2));await pending;
 await p.handle('music-prev');
 assert.deepEqual(p.sources,['blob:mock1','blob:mock2','blob:mock1']);assert.equal(p.calls.length,2);
});
test('an answer queued before end or pause cannot override the user action',async t=>{
 for(const action of ['pause','end']){
  const p=await start(t),pending=p.handle('music-next');
  if(action==='pause')p.calls[1].resolve(song(2));
  else p.calls[1].reject(Error(only));
  // requestTrack has settled, but its awaiting handler has not yet run.
  await Promise.resolve();
  if(action==='pause')await p.handle('music-toggle');else p.audio.finish();
  await pending;await flush();
  assert.equal(p.audio.currentTime,action==='pause'?42:0);
  assert.equal(p.audio.paused,action==='pause');
  assert.equal(p.plays(),action==='pause'?1:2);
  assert.deepEqual(p.sources,['blob:mock1']);
  assert.equal(p.state().busy,false);
 }
});
