import {musicPlaylistID} from './theme-playlist.mjs';
// Local-only preferences. URLs are never exported or fetched until Play.
export function normalizeLocalMusicTracks(value){
 if(value===null||value===undefined)return null;
 if(!Array.isArray(value)||value.length>20)throw Error('最多添加 20 首曲目。');
 return value.map((row,i)=>{
  if(!row||typeof row.url!=='string'||row.url.length>2048)throw Error('请填写有效的 HTTPS 音频直链。');
  let u;try{u=new URL(row.url.trim());}catch{throw Error('请填写有效的 HTTPS 音频直链。');}
  if(u.protocol!=='https:'||u.username||u.password)throw Error('请填写有效的 HTTPS 音频直链（无需账号密码）。');
  const title=typeof row.title==='string'?row.title.trim().slice(0,60):'';
  const lyrics=typeof row.lyrics==='string'?row.lyrics.trim():'';
  if(lyrics)parseLocalLyrics(lyrics);
  return {title:title||'曲目 '+(i+1),url:u.href,...(lyrics?{lyrics}:{})};
 });
}
export const playlistHint='支持网易云、QQ 音乐、酷狗、酷我、Audius 的公开歌单链接，以及 JSON、M3U、M3U8 歌单文件的 HTTPS 直链。也可输入 audius:关键词。换源时会用歌名和歌手在其他平台查找。';
export function normalizePersonalPlaylist(value){
 if(value===null||value===undefined)return null;
 const key=musicPlaylistID(value);
 if(!key)throw Error('请填写歌单链接、编号、HTTPS 歌单文件直链或 audius:关键词。');
 return key;
}
// Keep independent saved sources. Older stores contained only one source and can infer its mode.
export function localMusicSource(mode,tracks,playlist){
 if(mode==='links'&&Array.isArray(tracks))return 'links';
 if(mode==='playlist'&&playlist)return 'playlist';
 return playlist?'playlist':Array.isArray(tracks)?'links':null;
}
export function effectiveLocalMusic(author,tracks,playlist,mode,order,showEmpty=false,playlistOrder){
 if(!author)return null;
 const source=localMusicSource(mode,tracks,playlist);
 if(source==='playlist')return {...author,audioMode:'playlist',audioTitle:'在线歌单',audioArtist:'',audioPlaylist:playlist,playlistOrder:normalizePlaylistOrder(playlistOrder)};
 if(source==='links'){
  if(!tracks.length&&!showEmpty)return null;
  return {...author,audioMode:'local-links',audioTitle:tracks[0]?.title||author.audioTitle||'',audioArtist:'',localTracks:tracks,localOrder:normalizeMusicOrder(order)};
 }
 if(author.audioMode==='local')return showEmpty?{...author,audioMode:'local-links',localTracks:[],localOrder:normalizeMusicOrder(order)}:null;
 return author.audioMode==='playlist'?{...author,playlistOrder:normalizePlaylistOrder(playlistOrder)}:author;
}
export function selectLocalMusic(tracks,last,direction=1){
 if(!tracks?.length)throw Error('请先添加音频直链。');
 const index=last==null?(direction===-1?tracks.length-1:0):((last-1+(direction===-1?-1:1)+tracks.length)%tracks.length);
 return {id:index+1,name:tracks[index].title,url:tracks[index].url,playable:tracks.length};
}

export const normalizeMusicOrder=value=>value==='shuffle'?'shuffle':'sequence';
export const normalizePlaylistOrder=value=>['random','list','single'].includes(value)?value:'list';
export function parseLocalLyrics(text){
 if(typeof text!=='string'||text.length>20000)throw Error('时间戳歌词过长。');
 const entries=[];
 for(const row of text.split(/\r?\n/)){
  const tags=[...row.matchAll(/\[(\d{1,3}):(\d{2})(?:[.:](\d{1,3}))?\]/g)];if(!tags.length)continue;
  const line=row.slice(tags.at(-1).index+tags.at(-1)[0].length).trim();
  for(const tag of tags){const seconds=Number(tag[2]);if(seconds>59)continue;const time=Number(tag[1])*60+seconds+Number('0.'+(tag[3]??'0'));entries.push({time,text:line.slice(0,300)});}
 }
 if(text.trim()&&!entries.length)throw Error('请填写带时间戳的歌词，例如 [00:05.00] 文本。');
 return entries.sort((a,b)=>a.time-b.time);
}
export function lyricAt(entries,time){
 if(!Number.isFinite(time)||time<0)return '';
 let lo=0,hi=entries.length;while(lo<hi){const mid=(lo+hi)>>1;if(entries[mid].time<=time)lo=mid+1;else hi=mid;}return lo?entries[lo-1].text:'';
}
export function createLocalMusicQueue(tracks,order='sequence',rng=Math.random){
 const count=tracks.length;let history=[],bag=[];
 function select(last,direction=1,options){
  if(options?.trackId!==undefined){
   const id=options.trackId;
   if(!Number.isSafeInteger(id)||id<1||id>count)throw Error('所选曲目暂不可用');
   if(order==='shuffle'&&last!=null&&last!==id){
    history.push(last);if(history.length>1000)history.shift();
    bag=bag.filter(item=>item!==id);
   }
   return selectLocalMusic(tracks,id===1?count:id-1,1);
  }
  if(order!=='shuffle'||count<=1||last==null)return selectLocalMusic(tracks,last,direction);
  if(direction<0&&history.length){const prev=history.pop();return selectLocalMusic(tracks,prev===1?count:prev-1,1);}
  if(direction<0)return selectLocalMusic(tracks,last,-1);
  bag=bag.filter(id=>id!==last);if(!bag.length)bag=tracks.map((_,i)=>i+1).filter(id=>id!==last);
  const chosen=bag.splice(Math.min(bag.length-1,Math.max(0,Math.floor(rng()*bag.length))),1)[0];history.push(last);if(history.length>1000)history.shift();return selectLocalMusic(tracks,chosen===1?count:chosen-1,1);
 }
 return {select,setOrder(value){order=normalizeMusicOrder(value);history=[];bag=[];},canAdvance:last=>Number.isInteger(last)&&count>1&&(order==='shuffle'||last<count)};
}
