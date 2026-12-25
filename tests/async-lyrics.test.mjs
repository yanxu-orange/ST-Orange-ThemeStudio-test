import {test} from 'node:test';
import assert from 'node:assert/strict';
import {select,clearPlaylistCache} from '../music-source.mjs';
import '../music-deck.js';
const tick=()=>new Promise(resolve=>setImmediate(resolve));
test('playlist selection returns before timed text and reuses pending loads',async t=>{
 clearPlaylistCache();
 let finish,requests=0;
 t.mock.method(globalThis,'fetch',async url=>{
  if(new URL(url).searchParams.get('type')==='playlist')return Response.json([{name:'sample',url:'https://example.invalid/no-audio',lrc:'https://example.invalid/text'}]);
  assert.equal(url,'https://example.invalid/text');requests++;
  return new Promise(resolve=>finish=resolve);
 });
 let selected;
 const pick=()=>select('123',null,1,{apis:['https://example.invalid/playlist']});
 const task=pick().then(s=>selected=s);
 await tick();assert.equal(selected?.name,'sample');await task;
 const again=await pick();assert.equal(requests,1);
 finish(Response.json({lyric:'[00:01]demo'}));
 assert.equal(await selected.lyricsReady,'[00:01]demo');
 assert.equal(await again.lyricsReady,'[00:01]demo');
 assert.equal((await pick()).lyrics,'[00:01]demo');
 clearPlaylistCache();
});
test('late text cannot replace a newer selection or update a closed player',async()=>{
 const noop=()=>{},el=()=>({dataset:{},setAttribute:noop,toggleAttribute:noop,append:noop});
 const audio={...el(),isConnected:true,paused:true,addEventListener:noop,hasAttribute:()=>false,pause(){this.paused=true},play(){this.paused=false},currentTime:0};
 const musicPlayers=new Map(),pending=[],positions=[];
 const dispose=globalThis.huijingMusicController({
  l:{id:'p',audioSkin:'disc',audioMode:'playlist',audioPlaylist:'123'},
  d:{defaultView:{addEventListener:noop,removeEventListener:noop}},wrap:{...el(),isConnected:true},el:t=>t==='audio'?audio:el(),
  apply:noop,clean:v=>v,webURL:v=>v,musicPlaylistID:globalThis.huijingPlaylistID,
  layers:[],musicPlayers,musicButtons:[],musicNames:[],node:{__ssMusicDisposers:new Set()},
  musicDeck:()=>noop,playback:{orderedTracks:true,liveMusic:true,onPosition:p=>positions.push(p),pickTrack:async()=>({
   id:pending.length+1,name:'same title',url:'blob:mock',playable:3,lyricsReady:new Promise(resolve=>pending.push(resolve))
  })}
 });
 const {handle}=musicPlayers.get('p');
 await handle('music-toggle');assert.equal(audio.paused,false);
 await handle('music-next');audio.currentTime=7;
 pending[1]('new');await tick();pending[0]('old');await tick();
 assert.equal(positions.at(-1).lyrics,'new');assert.equal(positions.at(-1).time,7);
 await handle('music-next');assert.equal(positions.at(-1).lyrics,'');
 dispose();const n=positions.length;pending[2]('late');await tick();assert.equal(positions.length,n);
});
