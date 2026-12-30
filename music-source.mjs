import {musicPlaylistID} from './theme-playlist.mjs';

export const DEFAULT_METING_APIS = [
  'https://api.i-meto.com/meting/api',
  'https://api.injahow.cn/meting/',
  'https://meting.qjqq.cn/',
];

const AUDIUS_NODES = [
  'https://discoveryprovider.audius.co',
  'https://discoveryprovider2.audius.co',
  'https://discoveryprovider3.audius.co',
];

const FALLBACK_SERVERS = ['kuwo', 'kugou', 'tencent', 'netease'];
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
  const key = musicPlaylistID(raw);
  if (!key) return null;
  const split = key.indexOf(':');
  if (split === -1) return {server:'netease', id:key, key};
  const provider = key.slice(0,split);
  const id = key.slice(split+1);
  if (provider === 'audius') return {server:'audius', kind:'query', id, key};
  if (provider === 'audius-url') return {server:'audius', kind:'url', id, key};
  return {server:provider, id, key};
}

function mediaURL(raw, base) {
  if (typeof raw !== 'string' || !raw.trim()) return null;
  try {
    const u = new URL(raw.trim(), base);
    if (!['http:', 'https:'].includes(u.protocol) || u.username || u.password) return null;
    u.protocol = 'https:';
    return u;
  } catch {
    return null;
  }
}

function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[\s\u3000]+/g, '')
    .replace(/[()（）【】[\]「」『』·\-—_~～!！?？.,，。'"'’“”]/g, '');
}

function scoreMatch(targetName, targetArtist, itemName, itemArtist) {
  const normTarget = normalizeText(targetName);
  const normItem = normalizeText(itemName);
  if (!normTarget || !normItem) return -1;
  if (normItem !== normTarget && !normItem.includes(normTarget) && !normTarget.includes(normItem)) {
    return -1;
  }
  if (!/伴奏|instrumental|karaoke/i.test(targetName) && /伴奏|instrumental|karaoke/i.test(itemName)) {
    return -1;
  }
  let score = normItem === normTarget ? 10 : 5;
  const normTargetArtist = normalizeText(targetArtist);
  const normItemArtist = normalizeText(itemArtist);
  if (normTargetArtist && normItemArtist) {
    if (normItemArtist === normTargetArtist) score += 6;
    else if (normItemArtist.includes(normTargetArtist) || normTargetArtist.includes(normItemArtist)) score += 4;
  }
  if (!/live|翻唱|dj/i.test(targetName) && /live|翻唱|dj/i.test(itemName)) {
    score -= 4;
  }
  return score;
}

function playlistSignal(signal,timeoutMs=15000) {
  signal?.throwIfAborted();
  const timeout = AbortSignal.timeout(timeoutMs);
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

async function fetchFromMeting(endpoint, server, type, id, signal) {
  const target = new URL(endpoint);
  target.searchParams.set('server', server);
  target.searchParams.set('type', type);
  target.searchParams.set('id', id);
  const payload = await playlistRequest(target.href,signal,'Meting','json',type === 'search' ? 8000 : 15000);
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
  if (!song.lrc || !/^https?:\/\/\S+$/i.test(song.lrc)) return { lyrics: song.lrc || '' };
  if (!song.lyrics && !song.lyricsReady) {
    song.lyricsReady = fetchLyricText(song.lrc).then(text => {
      song.lyrics = text;
      return text;
    }).catch(() => '').finally(() => { song.lyricsReady = null; });
  }
  return { lyrics: song.lyrics || '', lyricsReady: song.lyricsReady };
}

// Check the same deadline again after decoding. Late results must not reach the cache.
async function playlistRequest(url, signal, provider, format='json', timeoutMs) {
  const deadline = playlistSignal(signal,timeoutMs);
  const response = await fetch(url, {
    method:'GET', credentials:'omit', cache:'no-store', redirect:'follow', signal:deadline,
  });
  deadline.throwIfAborted();
  if (!response.ok) throw Error(provider + ' 接口返回 ' + response.status);
  const payload = await response[format]();
  deadline.throwIfAborted();
  return payload;
}

// A list may put a signed URL in the title or artist. Never forward it as metadata.
function privateLabel(value) {
  return /(?:[a-z][\w+.-]*:)?\/\/|(?:%2f){2}|[?&][^=\s]+=/i.test(value);
}

async function findFallbackTrack(song, originalServer, apis, signal) {
  const tried = song.triedServers || (song.triedServers = new Set([originalServer]));
  const keyword = [song.name, song.artist].filter(Boolean).join(' ').trim();
  if (!keyword || privateLabel(keyword)) return null;

  for (const server of FALLBACK_SERVERS) {
    if (tried.has(server)) continue;
    tried.add(server);
    let results = null;
    for (const endpoint of apis) {
      try {
        results = await fetchFromMeting(endpoint, server, 'search', keyword, signal);
        break;
      } catch { signal?.throwIfAborted(); }
    }
    if (!Array.isArray(results) || !results.length) continue;

    let best = null;
    for (const item of results.slice(0, 8)) {
      const name = typeof (item?.name ?? item?.title) === 'string' ? (item.name ?? item.title).trim() : '';
      const artist = typeof (item?.artist ?? item?.author) === 'string' ? (item.artist ?? item.author).trim() : '';
      const url = mediaURL(item?.url);
      if (!name || !url) continue;
      const score = scoreMatch(song.name, song.artist, name, artist);
      if (score >= 0 && (!best || score > best.score)) {
        best = {
          score,
          server,
          url: url.href,
          lrc: typeof item?.lrc === 'string' ? item.lrc.trim().slice(0, 20000) : '',
        };
      }
    }
    if (best) return best;
  }
  return null;
}

async function fetchAudiusTracks(target, signal) {
  let lastError = null;
  for (const node of AUDIUS_NODES) {
    try {
      let list = null;
      if (target.kind === 'url') {
        const resolved = await playlistRequest(`${node}/v1/resolve?url=${encodeURIComponent(target.id)}&app_name=huijing`, signal, 'Audius');
        const data = resolved?.data;
        if (Array.isArray(data?.tracks) && data.tracks.length) {
          list = data.tracks;
        } else if (data?.id) {
          const playlist = await playlistRequest(`${node}/v1/playlists/${encodeURIComponent(data.id)}/tracks?app_name=huijing`, signal, 'Audius');
          list = playlist?.data;
        }
      } else if (/^(trending|hot)$/i.test(target.id)) {
        const trending = await playlistRequest(`${node}/v1/tracks/trending?app_name=huijing&limit=50`, signal, 'Audius');
        list = trending?.data;
      } else {
        const searched = await playlistRequest(`${node}/v1/tracks/search?query=${encodeURIComponent(target.id)}&app_name=huijing&limit=50`, signal, 'Audius');
        list = searched?.data;
      }
      if (!Array.isArray(list) || !list.length) continue;
      const tracks = list
        .slice(0, 100)
        .filter(item => item && item.is_streamable !== false && item.id && typeof item.title === 'string' && item.title.trim())
        .map((item, index) => ({
          id: index + 1,
          name: item.title.trim(),
          artist: typeof item?.user?.name === 'string' ? item.user.name.trim() : '',
          url: `${node}/v1/tracks/${encodeURIComponent(item.id)}/stream?app_name=huijing`,
          lrc: '',
          server: 'audius',
          playable: true,
        }));
      if (tracks.length) return tracks;
    } catch (err) {
      signal?.throwIfAborted();
      lastError = err;
    }
  }
  throw Error(lastError ? 'Audius 曲库暂时不可用，请稍后再试' : '没有读到 Audius 曲目');
}

function filenameTitle(url) {
  try {
    const seg = decodeURIComponent(url.pathname.split('/').pop() || '');
    return seg.replace(/\.[a-z0-9]{1,8}$/i, '').trim() || '未命名曲目';
  } catch {
    return '未命名曲目';
  }
}

async function fetchRemotePlaylistTracks(target, signal) {
  const text = await playlistRequest(target.id,signal,'远程歌单','text');
  const trimmed = text.trim();
  if (!trimmed) throw Error('没有读到远程歌单的曲目');

  const tracks = [];
  if (trimmed.startsWith('[') || trimmed.startsWith('{') || /\.json$/i.test(new URL(target.id).pathname)) {
    let parsed;
    try { parsed = JSON.parse(trimmed); } catch { throw Error('远程歌单 JSON 格式无效'); }
    const list = Array.isArray(parsed)
      ? parsed
      : (parsed?.tracks || parsed?.songs || parsed?.list || parsed?.data);
    if (!Array.isArray(list)) throw Error('远程歌单 JSON 格式无效');
    for (const item of list.slice(0, 100)) {
      const rawUrl = item?.url ?? item?.src;
      const url = mediaURL(rawUrl, target.id);
      if (!url) continue;
      const rawName = item?.name ?? item?.title;
      const name = typeof rawName === 'string' && rawName.trim() ? rawName.trim() : filenameTitle(url);
      const rawArtist = item?.artist ?? item?.author ?? item?.singer;
      const artist = typeof rawArtist === 'string' ? rawArtist.trim() : '';
      const rawLrc = typeof (item?.lrc ?? item?.lyrics) === 'string' ? (item.lrc ?? item.lyrics).trim() : '';
      const isLink = !/\s/.test(rawLrc) && !rawLrc.startsWith('[') &&
        (/^https?:\/\//i.test(rawLrc) ||
         ((item.lrc != null || /^\.{0,2}\//.test(rawLrc)) && /^\S+\.lrc(?:[?#]\S*)?$/i.test(rawLrc)));
      const resolvedLrc = isLink ? mediaURL(rawLrc, target.id)?.href || rawLrc : rawLrc;
      tracks.push({
        id: tracks.length + 1,
        name,
        artist,
        url: url.href,
        lrc: resolvedLrc.slice(0, 20000),
        server: 'remote',
        playable: true,
      });
    }
  } else {
    if (/^\s*#EXT-X-/im.test(trimmed)) throw Error('HLS 流媒体清单不支持作为歌曲列表');
    let pendingTitle = '';
    let pendingArtist = '';
    for (const line of trimmed.split(/\r?\n/)) {
      const row = line.trim();
      if (!row) continue;
      if (row.startsWith('#')) {
        if (row.toUpperCase().startsWith('#EXTINF:')) {
          const comma = row.indexOf(',');
          if (comma >= 0) {
            const info = row.slice(comma + 1).trim();
            const dash = info.indexOf(' - ');
            if (dash > 0) {
              pendingArtist = info.slice(0, dash).trim();
              pendingTitle = info.slice(dash + 3).trim();
            } else {
              pendingArtist = '';
              pendingTitle = info;
            }
          }
        }
        continue;
      }
      const url = mediaURL(row, target.id);
      if (url) {
        tracks.push({
          id: tracks.length + 1,
          name: pendingTitle || filenameTitle(url),
          artist: pendingArtist,
          url: url.href,
          lrc: '',
          server: 'remote',
          playable: true,
        });
        if (tracks.length >= 100) break;
      }
      pendingTitle = '';
      pendingArtist = '';
    }
  }

  if (!tracks.length) throw Error('没有读到远程歌单的曲目');
  return tracks;
}

async function fetchClassicTracks(target, apis, signal) {
  let rawTracks = null;
  let sawEmpty = false;
  let lastError = null;

  for (const endpoint of apis) {
    try {
      const list = await fetchFromMeting(endpoint, target.server, 'playlist', target.id, signal);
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
        server: target.server,
        playable: Boolean(name && (url || (!privateLabel(name) && !privateLabel(artist)))),
      };
    })
    .filter(track => track.name);

  if (!tracks.length) throw Error('没有读到公开歌单的曲目');
  return tracks;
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

  const tracks = target.server === 'remote' ? await fetchRemotePlaylistTracks(target,signal)
    : target.server === 'audius' ? await fetchAudiusTracks(target,signal)
    : await fetchClassicTracks(target,apis,signal);
  signal?.throwIfAborted();
  playlistCache.set(cacheKey, { tracks, expiresAt: Date.now() + CACHE_TTL_MS });
  if (playlistCache.size > CACHE_LIMIT) playlistCache.delete(playlistCache.keys().next().value);
  return tracks;
}

const playlistTokens = new WeakMap();
function playlistFields(tracks,exclude) {
  if (!playlistTokens.has(tracks)) playlistTokens.set(tracks,globalThis.crypto?.randomUUID?.() || Date.now()+'-'+Math.random());
  return {
    playlistToken: playlistTokens.get(tracks),
    playlist: tracks.map(({id,name,artist,playable,url})=>{
      const available=playable && !exclude?.has?.(id);
      return {id,name,artist,playable:Boolean(available && url),...(available && !url ? {canTry:true} : {})};
    }),
  };
}
function listedTrack(tracks,options) {
  if (!options?.playlistToken || playlistTokens.get(tracks)!==options.playlistToken) throw Error('歌单已更新，请重新打开歌单');
  const id = options.fallbackFor ?? options.trackId;
  if (options.trackId !== undefined && options.trackId !== id) throw Error('所选曲目暂不可用');
  const song = tracks.find(t=>t.id===id);
  if (!song?.playable || options.exclude?.has?.(song.id)) throw Error('所选曲目暂不可用');
  return song;
}

async function readPlaylist(playlistID,options) {
  const target = parsePlaylistTarget(playlistID);
  if (!target) throw Error('请填写有效的公开歌单链接');

  const apis = Array.isArray(options?.apis) && options.apis.length ? options.apis : DEFAULT_METING_APIS;
  const tracks = await loadPlaylistTracks(target, apis, options?.signal);
  options?.signal?.throwIfAborted();
  return {tracks,target,apis};
}

export async function listTracks(playlistID,options={}) {
  const {tracks}=await readPlaylist(playlistID,options);
  return playlistFields(tracks, options?.exclude);
}

// Keep the in-flight attempt private. Cancellation may not consume cached retries.
async function tryFallback(song, apis, signal) {
  const attempt = {...song, triedServers:new Set(song.triedServers || [song.server])};
  const match = await findFallbackTrack(attempt, song.server, apis, signal);
  signal?.throwIfAborted();
  if (song.url !== attempt.url || song.server !== attempt.server) return song.playable;
  song.triedServers = attempt.triedServers;
  if (!match) {
    song.playable = false;
    return false;
  }
  song.url = match.url;
  song.server = match.server;
  if (!song.lrc && match.lrc) {
    song.lrc = match.lrc;
    song.lyrics = undefined;
    song.lyricsReady = null;
  }
  return true;
}

export async function select(playlistID, last, direction = 0, options = {}) {
  const {tracks,target,apis}=await readPlaylist(playlistID,options);
  const {exclude,signal,trackId,fallbackFor} = options || {};
  signal?.throwIfAborted();
  const explicit = trackId !== undefined || fallbackFor !== undefined;
  const available = x => x.playable && !exclude?.has?.(x.id);
  let song = explicit ? listedTrack(tracks,options) : null;
  let cursor = last;
  let attempts = 0;
  const maxFallbackChecks = 12;
  while (true) {
    if (!explicit) {
      const ready = tracks.filter(x => available(x) && (attempts < maxFallbackChecks || x.url));
      if (!ready.length) throw Error('歌单目前没有可播的音频');
      const order = ready.filter(x => x.id !== last);
      if (!order.length) throw Error('当前仅有一首可播放');
      if (direction === -1 || direction === 1) {
        const start = tracks.findIndex(track => track.id === cursor);
        const from = start < 0 ? (direction === 1 ? -1 : tracks.length) : start;
        const eligible = new Set(order.map(track => track.id));
        for (let step = 1; step <= tracks.length; step++) {
          const candidate = tracks[(from + direction * step + tracks.length) % tracks.length];
          if (eligible.has(candidate.id)) { song = candidate; break; }
        }
      } else {
        song = order[Math.floor(Math.random() * order.length)];
      }
    }
    if (song.url && fallbackFor === undefined) break;
    attempts++;
    if (await tryFallback(song,apis,signal)) break;
    if (explicit) throw Error('所选曲目暂不可用');
    cursor = song.id;
  }
  signal?.throwIfAborted();
  const candidates = tracks.filter(available);
  return {
    id: song.id,
    name: song.name,
    artist: song.artist,
    url: song.url,
    ...lyricFields(song),
    via: ['remote','audius'].includes(song.server) ? song.server : 'meting',
    server: song.server,
    ...(song.server !== target.server ? {fallback:true} : {}),
    tracks: tracks.length,
    playable: candidates.filter(x => x.url).length,
    candidates: candidates.length,
    ...playlistFields(tracks, exclude),
  };
}
