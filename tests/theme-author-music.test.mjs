import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeMusic,musicCss,readMusic} from '../theme-music.mjs';
import {effectiveLocalMusic} from '../theme-local-music.mjs';
const actions=['music-prev','music-toggle','music-next','music-order','music-lyrics'];
const skin={format:'huijing-component-skin',version:1,component:'audio',name:'Test authored skin',width:360,height:100,playable:true,assets:[],layers:[
 ...actions.map((navAction,i)=>({kind:'text',name:'Control '+i,x:i*20,y:40,w:20,h:50,size:15,navAction,text:'Control'})),
 {kind:'text',name:'Track',x:0,y:0,w:100,h:35,size:15,text:'Track',musicText:true}
]};
test('v259 five authored actions survive theme declarations and bind without a named plugin skin',()=>{
 const m=normalizeMusic({audioSkin:'custom',componentSkin:skin,audioMode:'playlist',audioPlaylist:'123456789',place:'input'});
 const parsed=readMusic(musicCss(m).match(/--huijing-theme-music:("[^"]+")/)[1]);
 assert.equal(parsed.place,'input');
 assert.deepEqual(parsed.componentSkin.layers.filter(x=>x.navAction).map(x=>x.navAction),actions);
 const portable=globalThis.huijingComponentMusic.readComponentSkin(parsed.componentSkin,[]);
 const layers=globalThis.huijingComponentMusic.playableComponent(portable,parsed).pages[0].layers;
 assert.deepEqual(layers.filter(x=>x.musicTarget).map(x=>x.navAction),actions);
 assert.ok(layers.find(x=>x.musicText).musicNameTarget);
 const personal=effectiveLocalMusic(parsed,null,'234567890','playlist');
 assert.equal(personal.audioPlaylist,'234567890');assert.deepEqual(personal.componentSkin,parsed.componentSkin);
});
test('authored behavior remains restricted to known actions and valid playback modes',()=>{
 const raw=structuredClone(skin);raw.layers.push({kind:'text',navAction:'execute-script',text:'ignored'});
 const portable=globalThis.huijingComponentMusic.readComponentSkin(raw,[]);
 assert.equal(portable.layers.at(-1).navAction,undefined);
 for(const mode of ['decor','play','local-links']){
  const layers=globalThis.huijingComponentMusic.playableComponent(portable,{audioMode:mode}).pages[0].layers;
  assert.deepEqual(layers.filter(x=>x.musicTarget).map(x=>x.navAction),mode==='decor'?[]:mode==='play'?['music-toggle','music-lyrics']:actions);
 }
});
