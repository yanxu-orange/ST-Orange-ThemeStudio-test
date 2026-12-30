export const DEFAULT_METING_APIS = [
  'https://api.i-meto.com/meting/api',
  'https://api.injahow.cn/meting/',
  'https://meting.qjqq.cn/',
];

const CACHE_TTL_MS = 5 * 60 * 1000;
const CACHE_LIMIT = 16;
const playlistCache = new Map();

export function clearPlaylistCache() {
  playlistCache.clear();
}

export function parsePlaylistTarget(raw) {
  if (Number.isSafeInteger(raw) && raw > 0) {
    return { server: 'netease', id: String(raw), key: String(raw) };
  }
  if (typeof raw !== 'string') return null;
  const input = raw.trim();
  if (!input) return null;
  if (/^\d{1,24}$/.test(input)) {
    return { server: 'netease', id: input, key: input };
  }
  const tagged = input.match(/^(netease|tencent|kugou|kuwo):([a-z0-9_-]{1,64})$/i);
  if (tagged) {
    const server = tagged[1].toLowerCase();
    const id = tagged[2];
    if (server === 'netease') return /^\d{1,24}$/.test(id) ? { server, id, key: id } : null;
    if ((server === 'tencent' || server === 'kuwo') && !/^\d{1,24}$/.test(id)) return null;
    return { server, id, key: `${server}:${id}` };
  }
  if (typeof globalThis.huijingPlaylistID === 'function') {
    const normalized = globalThis.huijingPlaylistID(input);
    if (normalized && normalized !== input) return parsePlaylistTarget(normalized);
  }
  return null;
}

function mediaURL(raw) {
  if (typeof raw !== 'string' || !raw.trim()) return null;
  try {
    const u = new URL(raw.trim());
    if (!['http:', 'https:'].includes(u.protocol) || u.username || u.password) return null;
    u.protocol = 'https:';
    return u;
  } catch {
    return null;
  }
}

function playlistSignal(signal) {
  const timeout = AbortSignal.timeout(15000);
  if (!signal) return timeout;
  if (AbortSignal.any) return AbortSignal.any([signal, timeout]);
  const controller = new AbortController();
  for (const source of [signal, timeout]) {
    source.addEventListener('abort', () => controller.abort(source.reason), {
      once: true, signal: controller.signal,
    });
  }
  return controller.signal;
}

async function fetchFromMeting(endpoint, server, id, signal) {
  const target = new URL(endpoint);
  target.searchParams.set('server', server);
  target.searchParams.set('type', 'playlist');
  target.searchParams.set('id', id);
  const response = await fetch(target.href, {
    method: 'GET',
    credentials: 'omit',
    cache: 'no-store',
    redirect: 'follow',
    signal: playlistSignal(signal),
  });
  if (!response.ok) throw Error(`Meting 接口返回 ${response.status}`);
  const payload = await response.json();
  const list = Array.isArray(payload) ? payload : Array.isArray(payload?.data) ? payload.data : null;
  if (!list) throw Error('Meting 接口返回格式无效');
  return list;
}

async function fetchLyricText(lrc) {
  if (typeof lrc !== 'string' || !lrc.trim()) return '';
  const trimmed = lrc.trim();
  if (!/^https?:\/\//i.test(trimmed)) return trimmed.slice(0, 20000);
  const u = mediaURL(trimmed);
  if (!u) return '';
  try {
    const response = await fetch(u.href, {
      method: 'GET',
      credentials: 'omit',
      cache: 'no-store',
      redirect: 'follow',
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return '';
    const text = await response.text();
    if (text.trimStart().startsWith('{')) {
      try {
        const json = JSON.parse(text);
        const extracted = json?.lyric ?? json?.lrc ?? '';
        return typeof extracted === 'string' ? extracted.trim().slice(0, 20000) : '';
      } catch {}
    }
    return text.trim().slice(0, 20000);
  } catch {
    return '';
  }
}

// Reuse one pending request per cached track. A transient failure can retry later.
function lyricFields(song) {
  if (!song.lrc || !/^https?:\/\//i.test(song.lrc)) return { lyrics: song.lrc || '' };
  if (!song.lyrics && !song.lyricsReady) {
    song.lyricsReady = fetchLyricText(song.lrc).then(text => {
      song.lyrics = text;
      return text;
    }).catch(() => '').finally(() => { song.lyricsReady = null; });
  }
  return { lyrics: song.lyrics || '', lyricsReady: song.lyricsReady };
}

async function loadPlaylistTracks(target, apis, signal) {
  signal?.throwIfAborted();
  const now = Date.now();
  for (const [key, entry] of playlistCache) {
    if (entry.expiresAt <= now) playlistCache.delete(key);
  }
  const cacheKey = `${target.key}|${apis.join(',')}`;
  const cached = playlistCache.get(cacheKey);
  if (cached) {
    playlistCache.delete(cacheKey);
    playlistCache.set(cacheKey, cached);
    return cached.tracks;
  }

  let rawTracks = null;
  let sawEmpty = false;
  let lastError = null;

  for (const endpoint of apis) {
    try {
      const list = await fetchFromMeting(endpoint, target.server, target.id, signal);
      signal?.throwIfAborted();
      if (!list.length) {
        sawEmpty = true;
        continue;
      }
      rawTracks = list.slice(0, 100);
      break;
    } catch (err) {
      signal?.throwIfAborted();
      lastError = err;
    }
  }

  if (!rawTracks) {
    if (sawEmpty) throw Error('没有读到公开歌单的曲目');
    throw Error(lastError ? '歌单接口暂时不可用，请稍后再试' : '没有读到公开歌单的曲目');
  }

  const tracks = rawTracks
    .map((item, index) => {
      const name = typeof (item?.name ?? item?.title) === 'string'
        ? (item.name ?? item.title).trim()
        : '';
      const artist = typeof (item?.artist ?? item?.author) === 'string'
        ? (item.artist ?? item.author).trim()
        : '';
      const url = mediaURL(item?.url);
      return {
        id: index + 1,
        name,
        artist,
        url: url ? url.href : '',
        lrc: typeof item?.lrc === 'string' ? item.lrc.trim().slice(0, 20000) : '',
        playable: Boolean(name && url),
      };
    })
    .filter(track => track.name);

  if (!tracks.length) throw Error('没有读到公开歌单的曲目');

  playlistCache.set(cacheKey, { tracks, expiresAt: Date.now() + CACHE_TTL_MS });
  if (playlistCache.size > CACHE_LIMIT) playlistCache.delete(playlistCache.keys().next().value);
  return tracks;
}

const playlistTokens = new WeakMap();
function playlistFields(tracks,exclude) {
  if (!playlistTokens.has(tracks)) playlistTokens.set(tracks,globalThis.crypto?.randomUUID?.() || Date.now()+'-'+Math.random());
  return {
    playlistToken: playlistTokens.get(tracks),
    playlist: tracks.map(({id,name,artist,playable,url})=>({id,name,artist,playable:Boolean(playable && url && !exclude?.has?.(id))})),
  };
}
function listedTrack(tracks,options) {
  if (!options?.playlistToken || playlistTokens.get(tracks)!==options.playlistToken) throw Error('歌单已更新，请重新打开歌单');
  const song = tracks.find(t=>t.id===options.trackId);
  if (!song?.playable || !song.url || options.exclude?.has?.(song.id)) throw Error('所选曲目暂不可用');
  return song;
}

async function readPlaylist(playlistID,options) {
  const target = parsePlaylistTarget(playlistID);
  if (!target) throw Error('请填写有效的公开歌单链接');

  const apis = Array.isArray(options?.apis) && options.apis.length ? options.apis : DEFAULT_METING_APIS;
  const tracks = await loadPlaylistTracks(target, apis, options?.signal);
  options?.signal?.throwIfAborted();
  return {tracks,target};
}

export async function listTracks(playlistID,options={}) {
  const {tracks}=await readPlaylist(playlistID,options);
  return playlistFields(tracks, options?.exclude);
}

export async function select(playlistID, last, direction = 0, options = {}) {
  const {tracks,target}=await readPlaylist(playlistID,options);
  options?.signal?.throwIfAborted();
  const exclude = options?.exclude;
  const ready = tracks.filter(x => x.playable && !(exclude?.has?.(x.id)));
  if (!ready.length) throw Error('歌单目前没有可播的音频');

  const order = ready.filter(x => x.id !== last);
  if (!order.length && options?.trackId === undefined) throw Error('当前仅有一首可播放');

  // Keep the cursor in the original queue even if the current item failed.
  let song;
  if (options?.trackId !== undefined) {
    song=listedTrack(tracks,options);
  } else if (direction === -1 || direction === 1) {
    const cursor = tracks.findIndex(track => track.id === last);
    const start = cursor < 0 ? (direction === 1 ? -1 : tracks.length) : cursor;
    const eligible = new Set(order.map(track => track.id));
    for (let step = 1; step <= tracks.length; step++) {
      const candidate = tracks[(start + direction * step + tracks.length) % tracks.length];
      if (eligible.has(candidate.id)) { song = candidate; break; }
    }
  } else {
    song = order[Math.floor(Math.random() * order.length)];
  }

  return {
    id: song.id,
    name: song.name,
    artist: song.artist,
    url: song.url,
    ...lyricFields(song),
    via: 'meting',
    server: target.server,
    tracks: tracks.length,
    playable: ready.length,
    ...playlistFields(tracks, exclude),
  };
}
