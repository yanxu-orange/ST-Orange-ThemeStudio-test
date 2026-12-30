// Same playlist identifiers as the theme plugin. Status cards have a separate reader.
export function musicPlaylistID(value){
 if(typeof value!=='string')return '';
 const input=value.trim();
 if(/^\d{1,24}$/.test(input))return input;
 const tagged=input.match(/^(netease|tencent|kugou|kuwo):([a-z0-9_-]{1,64})$/i);
 if(tagged){
  const server=tagged[1].toLowerCase(),id=tagged[2];
  if(server==='netease')return /^\d{1,24}$/.test(id)?id:'';
  if(server==='tencent'||server==='kuwo')return /^\d{1,24}$/.test(id)?server+':'+id:'';
  return server+':'+id;
 }
 try{
  const url=new URL(input);
  if(url.protocol!=='https:'&&url.protocol!=='http:'||url.username||url.password)return '';
  const host=url.host.toLowerCase();
  if(host==='music.163.com'||host==='y.music.163.com'){
   const page=url.hash.startsWith('#/')?new URL(url.hash.slice(1),url.origin):url;
   const id=page.searchParams.get('id')||'';
   return /^\/(?:m\/)?playlist\/?$/.test(page.pathname)&&/^\d{1,24}$/.test(id)?id:'';
  }
  if(host==='y.qq.com'||host==='i.y.qq.com'){
   const m=url.pathname.match(/^\/n\/ryqq(?:_v2)?\/playlist\/(\d{1,24})\/?$/);
   if(m)return 'tencent:'+m[1];
   const id=url.searchParams.get('id')||'';
   if(/^\d{1,24}$/.test(id)&&/playlist|taoge/.test(url.pathname))return 'tencent:'+id;
   return '';
  }
  if(host==='www.kugou.com'||host==='m.kugou.com'){
   const m=url.pathname.match(/^\/yy\/special\/single\/([a-z0-9_-]{1,64})\.html$/i);
   if(m)return 'kugou:'+m[1];
   const id=url.searchParams.get('specialid')||url.searchParams.get('id')||'';
   return /^[a-z0-9_-]{1,64}$/i.test(id)?'kugou:'+id:'';
  }
  if(host==='www.kuwo.cn'||host==='m.kuwo.cn'){
   const m=url.pathname.match(/^\/(?:newh5app\/)?playlist_detail\/(\d{1,24})\/?$/);
   if(m)return 'kuwo:'+m[1];
   const id=url.searchParams.get('pid')||url.searchParams.get('id')||'';
   return /^\/playlist/.test(url.pathname)&&/^\d{1,24}$/.test(id)?'kuwo:'+id:'';
  }
  return '';
 }catch{return ''}
}
