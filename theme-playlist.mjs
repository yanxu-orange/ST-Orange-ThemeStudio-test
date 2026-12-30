export function musicPlaylistID(value){
 // Also serialized into status-card exports. Keep the parser self-contained.
 if(typeof value!=='string'||/[\x00-\x1f\x7f-\x9f\\]|%(?:0[0-9a-f]|1[0-9a-f]|7f)/i.test(value))return '';
 const input=value.trim();
 const query=input.match(/^audius:(.{1,64})$/i);
 if(query)return query[1].trim()?'audius:'+query[1].trim():'';
 if(/^\d{1,24}$/.test(input))return input;
 const tagged=input.match(/^(netease|tencent|kugou|kuwo):([a-z0-9_-]{1,64})$/i);
 if(tagged){
  const server=tagged[1].toLowerCase(),id=tagged[2];
  if(server==='netease')return /^\d{1,24}$/.test(id)?id:'';
  if(server==='tencent'||server==='kuwo')return /^\d{1,24}$/.test(id)?server+':'+id:'';
  return server+':'+id;
 }
 try{
  const prefix=input.match(/^(audius-url:|remote:)/)?.[1]||'';
  const raw=input.slice(prefix.length);
  if(!/^https?:\/\/[^\s/?#]+/i.test(raw)||/^https?:\/\/[^/?#]*@/i.test(raw))return '';
  const url=new URL(raw);
  if(url.protocol!=='https:'&&url.protocol!=='http:'||url.username||url.password)return '';
  const host=url.host.toLowerCase();
  if(host==='audius.co'||prefix==='audius-url:'){
   if(prefix==='remote:'||url.protocol!=='https:'||host!=='audius.co'||!/^https:\/\/audius\.co(?::443)?\//i.test(raw))return '';
   if(!/^\/[^/]+\/playlist\/[^/]+\/?$/.test(url.pathname)||/%(?:2f|5c)/i.test(url.pathname))return '';
   url.pathname=url.pathname.replace(/\/$/,'');
   // The helper validates the entire identifier as two slash-delimited fields.
   return 'audius-url:'+url.href.replace(/[?#].*$/,suffix=>suffix.replaceAll('/','%2F'));
  }
  if(/^(?:www\.)?audius\.co\./i.test(host)||/\.audius\.co$/i.test(host))return '';
  if(url.protocol==='https:'&&/\.(?:json|m3u8?)$/i.test(url.pathname))return 'remote:'+url.href;
  if(prefix)return '';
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
