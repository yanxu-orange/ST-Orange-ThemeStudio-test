  const provider = 'https://music.163.com';

  const cap = 12 * 1024 * 1024;

  const proxyPath = url => '/proxy/' + encodeURIComponent(url.href);
  const get = (url, mode) => fetch(mode === 'tavern' ? proxyPath(url) : url.href, {
    method: 'GET',
    credentials: mode === 'tavern' ? 'same-origin' : 'omit',
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(20000),
  });
  const json = async (path, args, mode) => {
    const target = new URL(path, provider);
    target.search = new URLSearchParams(args);
    const response = await get(target, mode);
    if (response.status === 404 && mode === 'tavern') throw Error('请在本地酒馆开启内置取址功能，再重启酒馆');
    if (!response.ok) throw Error('网易云接口返回 ' + response.status);
    return response.json();
  };

  function mediaURL(raw) {
    try {
      const u = new URL(raw);
      if (!['http:', 'https:'].includes(u.protocol) || !/^m[0-9]+\.music\.126\.net$/.test(u.host)
          || u.username || u.password || u.hash || !/\.mp3$/i.test(u.pathname)) return null;
      u.protocol = 'https:';
      return u;
    } catch { return null; }
  }

  export async function select(playlistID,last,direction=0) {
    let list, via;
    try {
      via = 'direct';
      list = await json('/api/playlist/detail', {id: playlistID}, via);
    } catch {
      via = 'tavern';
      list = await json('/api/playlist/detail', {id: playlistID}, via);
    }
    const tracks = Array.isArray(list.result?.tracks)
      ? list.result.tracks.filter(x => Number.isSafeInteger(x.id) && x.id > 0 && typeof x.name === 'string').slice(0, 100)
      : [];
    if (!tracks.length) throw Error('没有读到公开歌单的曲目');
    const result = await json('/api/song/enhance/player/url', {
      ids: JSON.stringify(tracks.map(t => t.id)), br: '128000',
    }, via);
    const urls = new Map((Array.isArray(result.data) ? result.data : [])
      .filter(x => x.code === 200 && !x.freeTrialInfo)
      .map(x => [x.id, mediaURL(x.url)]).filter(([, url]) => url));
    const ready = tracks.filter(x => urls.has(x.id));
    if (!ready.length) throw Error('歌单目前没有可播的音频');
    const order = ready.filter(x => x.id !== last);
    if(!order.length)throw Error('当前仅有一首可播放');
    const choices = order;
    const index=ready.findIndex(x=>x.id===last);
    const song=direction===-1||direction===1
      ? ready[index<0?(direction<0?ready.length-1:0):(index+direction+ready.length)%ready.length]
      : choices[Math.floor(Math.random() * choices.length)];
    const url = urls.get(song.id);
    if (via === 'direct') return {id: song.id, name: song.name, url: url.href, via, tracks: tracks.length, playable: ready.length};
    // ST's built-in proxy does not forward the upstream audio type or Range headers.
    // Fetch one whole song into a short-lived Blob and never persist it.
    const response = await get(url, via);
    if (!response.ok || !response.body) throw Error('取不到这首歌的音频');
    const reader = response.body.getReader();
    const chunks = [];
    let bytes = 0;
    try {
      while (true) {
        const {done, value} = await reader.read();
        if (done) break;
        bytes += value.byteLength;
        if (bytes > cap) throw Error('这首歌超出试播大小限制');
        chunks.push(value);
      }
    } finally { await reader.cancel().catch(() => {}); }
    const first = chunks[0];
    if (!first || !(first[0]===73 && first[1]===68 && first[2]===51 || first[0]===255 && (first[1] & 224)===224))
      throw Error('网易云没有返回可播放的音频');
    return {id: song.id, name: song.name, blob: new Blob(chunks,{type:'audio/mpeg'}), via, tracks: tracks.length, playable: ready.length};
  }
