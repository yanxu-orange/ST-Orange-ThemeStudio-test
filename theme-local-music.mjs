// Local-only preferences. URLs are never exported or fetched until Play.
export function normalizeLocalMusicTracks(value){
 if(value===null||value===undefined)return null;
 if(!Array.isArray(value)||value.length>20)throw Error('最多添加 20 首曲目。');
 return value.map((row,i)=>{
  if(!row||typeof row.url!=='string'||row.url.length>2048)throw Error('请填写有效的 HTTPS 音频直链。');
  let u;try{u=new URL(row.url.trim());}catch{throw Error('请填写有效的 HTTPS 音频直链。');}
  if(u.protocol!=='https:'||u.username||u.password)throw Error('请填写有效的 HTTPS 音频直链（无需账号密码）。');
  const title=typeof row.title==='string'?row.title.trim().slice(0,60):'';
  return {title:title||'曲目 '+(i+1),url:u.href};
 });
}
export function normalizePersonalPlaylist(value){
 if(value===null||value===undefined)return null;
 if(typeof value!=='string'||!globalThis.huijingPlaylistID?.(value))throw Error('请填写网易云公开歌单链接或编号。');
 return globalThis.huijingPlaylistID(value);
}
export function effectiveLocalMusic(author,tracks,playlist){
 if(!author)return null;
 if(playlist)return {...author,audioMode:'playlist',audioTitle:'网易云歌单',audioArtist:'',audioPlaylist:playlist};
 if(tracks!==null&&tracks!==undefined){
  if(!tracks.length)return null;
  return {...author,audioMode:'local-links',audioTitle:tracks[0].title,audioArtist:'',localTracks:tracks};
 }
 return author.audioMode==='local'?null:author;
}
export function selectLocalMusic(tracks,last,direction=1){
 if(!tracks?.length)throw Error('请先添加音频直链。');
 const index=last==null?(direction===-1?tracks.length-1:0):((last-1+(direction===-1?-1:1)+tracks.length)%tracks.length);
 return {id:index+1,name:tracks[index].title,url:tracks[index].url,playable:tracks.length};
}
