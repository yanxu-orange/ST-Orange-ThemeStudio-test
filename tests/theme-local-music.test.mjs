import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeLocalMusicTracks,normalizePersonalPlaylist,effectiveLocalMusic,selectLocalMusic,localMusicSource} from '../theme-local-music.mjs';
import {normalizeMusic,musicCss,readMusic} from '../theme-music.mjs';
const tracks=[{title:'自定义 A',url:'https://example.invalid/a.mp3'},{title:'自定义 B',url:'https://example.invalid/b.mp3'}];
test('local sources validate strictly, preserve ordering and do not alter author data',()=>{
 assert.equal(normalizeLocalMusicTracks(null),null);assert.deepEqual(normalizeLocalMusicTracks([]),[]);assert.deepEqual(normalizeLocalMusicTracks(tracks),tracks);
 for(const url of ['http://example.invalid/a.mp3','javascript:alert(1)','https://a:b@example.invalid/a.mp3','ftp://example.invalid/a.mp3'])assert.throws(()=>normalizeLocalMusicTracks([{title:'A',url}]));
 const author={audioSkin:'jinghai',audioMode:'local',place:'input'};assert.equal(effectiveLocalMusic(author,null),null);assert.equal(effectiveLocalMusic(author,[]),null);
 assert.equal(effectiveLocalMusic(author,tracks).audioMode,'local-links');assert.equal(author.audioMode,'local');
 assert.deepEqual(selectLocalMusic(tracks,null,1),{id:1,name:tracks[0].title,url:tracks[0].url,playable:2});assert.equal(selectLocalMusic(tracks,1,-1).id,2);assert.equal(selectLocalMusic(tracks,2,1).id,1);
});
test('input placement and local-only declaration round trip without exporting private URLs',()=>{
 const m=normalizeMusic({audioSkin:'jinghai',audioMode:'local',place:'input',audioUrl:tracks[0].url});assert.equal(m.place,'input');assert.equal(m.audioMode,'local');
 const css=musicCss(m);assert.doesNotMatch(css,/example\.invalid/);const token=css.match(/--huijing-theme-music:("[^"]+")/)[1];assert.deepEqual(readMusic(token),{audioSkin:'plain',audioMode:'local',place:'input',audioTitle:'京海雪夜'});
 assert.equal(normalizeMusic({audioSkin:'plain',audioMode:'decor',place:'home'}).place,'home');
});

test('custom skin interactions remain bound for local-only playlists',()=>{
 const c=globalThis.huijingComponentMusic.playableComponent({name:'Test',width:390,height:80,assets:[],layers:[{id:'toggle',kind:'shape',navAction:'music-toggle'},{id:'next',kind:'shape',navAction:'music-next'}]},{audioMode:'local-links',audioTitle:'A'});
 assert.equal(c.pages[0].layers.find(x=>x.id==='toggle').musicTarget,'@shared-player');assert.equal(c.pages[0].layers.find(x=>x.id==='next').musicTarget,'@shared-player');
});

test('personal playlist stores the validated existing provider ID without network calls or exporting it',()=>{
 const id=normalizePersonalPlaylist('https://music.163.com/#/playlist?id=12345');assert.equal(id,'12345');assert.throws(()=>normalizePersonalPlaylist('https://unrelated.invalid/playlist?id=12345'));
 const author={audioSkin:'jinghai',audioMode:'local',place:'input'};const effective=effectiveLocalMusic(author,null,id);assert.equal(effective.audioMode,'playlist');assert.equal(effective.audioPlaylist,'12345');assert.doesNotMatch(musicCss(author),/12345/);assert.equal(author.audioMode,'local');
});

test('switching between independently saved music sources is reversible and migrates old stores',()=>{
 const author={audioSkin:'jinghai',audioMode:'local',place:'input'}, playlist='12345';
 const state={musicLinks:tracks,musicPlaylist:playlist,musicSource:'links'};
 assert.equal(effectiveLocalMusic(author,state.musicLinks,state.musicPlaylist,state.musicSource).audioMode,'local-links');
 state.musicSource='playlist';
 const restored=JSON.parse(JSON.stringify(state));
 assert.equal(effectiveLocalMusic(author,restored.musicLinks,restored.musicPlaylist,restored.musicSource).audioPlaylist,playlist);
 restored.musicSource='links';
 assert.deepEqual(effectiveLocalMusic(author,restored.musicLinks,restored.musicPlaylist,restored.musicSource).localTracks,tracks);
 assert.equal(localMusicSource(undefined,null,playlist),'playlist');assert.equal(localMusicSource(undefined,tracks,null),'links');
 assert.equal(effectiveLocalMusic(author,[],playlist,'links'),null);
 assert.equal(effectiveLocalMusic(author,null,null,null),null);
});

test('multi-platform meting playlist URLs normalize and round-trip through theme CSS',()=>{
 assert.equal(normalizePersonalPlaylist('https://y.qq.com/n/ryqq/playlist/889900'),'tencent:889900');
 assert.equal(normalizePersonalPlaylist('https://i.y.qq.com/n2/m/share/details/taoge.html?id=889900'),'tencent:889900');
 assert.equal(normalizePersonalPlaylist('https://www.kugou.com/yy/special/single/123456.html'),'kugou:123456');
 assert.equal(normalizePersonalPlaylist('https://www.kuwo.cn/playlist_detail/654321'),'kuwo:654321');
 assert.equal(normalizePersonalPlaylist('netease:12345'),'12345');
 const css=musicCss({audioSkin:'plain',audioMode:'playlist',place:'home',audioPlaylist:'https://y.qq.com/n/ryqq/playlist/889900'});
 const token=css.match(/--huijing-theme-music:("[^"]+")/)[1];
 assert.equal(readMusic(token).audioPlaylist,'https://y.qq.com/n/ryqq/playlist/889900');
});

 test('explicitly showing an unconfigured player creates a disabled empty transport without supplying songs',()=>{
 const author={audioSkin:'jinghai',audioMode:'local',place:'input'};
 assert.equal(effectiveLocalMusic(author,null),null);
 const empty=effectiveLocalMusic(author,null,null,null,'sequence',true);
 assert.equal(empty.audioMode,'local-links');assert.deepEqual(empty.localTracks,[]);
 assert.equal(effectiveLocalMusic(author,tracks,null,'links','shuffle',true).localOrder,'shuffle');
 for(const order of ['random','list','single'])assert.equal(effectiveLocalMusic(author,null,'12345','playlist','sequence',true,order).playlistOrder,order);
 assert.equal(effectiveLocalMusic(author,null,'12345','playlist','sequence',true,'invalid').playlistOrder,'list');
});


test('retired Jinghai name reads as a generic deck while workshop Snow Rabbit remains available',()=>{
 const legacy=normalizeMusic({audioSkin:'jinghai',audioMode:'local',place:'input'});
 assert.equal(legacy.audioSkin,'plain');
 assert.equal(legacy.audioTitle,'京海雪夜');
 assert.equal(normalizeMusic({audioSkin:'snowrabbit',audioMode:'local',place:'input'}).audioSkin,'snowrabbit');
 assert.ok(Object.hasOwn(globalThis.huijingMusicBuiltInSkins,'snowrabbit'));
 assert.ok(!Object.hasOwn(globalThis.huijingMusicBuiltInSkins,'jinghai'));
});
