import {blobToDataUrl,dataUrlToBlob,inspectImageBlob} from './image-processing.mjs';

const shapes = {
  circle:'<circle cx="50" cy="50" r="50" fill="white"/>',
  ellipse:'<ellipse cx="50" cy="50" rx="38" ry="50" fill="white"/>',
  diamond:'<path d="M50 0L100 50L50 100L0 50Z" fill="white"/>',
};

export function avatarMaskKind(framing) {
  return framing?.mask?.kind ?? (framing?.frame ? 'frame' : 'none');
}

function shapeSvg(width,height,content,feather,stretch=false) {
  const radius = Math.min(width,height)*feather/100;
  const filter = feather ? `<defs><filter id="soft" x="0" y="0" width="${width}" height="${height}" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse"><feMorphology in="SourceAlpha" operator="erode" radius="${radius/2}"/><feGaussianBlur stdDeviation="${radius/3}"/></filter></defs>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"${stretch ? ' preserveAspectRatio="none"' : ''}>${filter}<g${feather ? ' filter="url(#soft)"' : ''}>${content}</g></svg>`;
}
const svgUrl = svg=>'data:image/svg+xml,'+encodeURIComponent(svg);
// Source is a validated raster data URL, or an encoded bundled PNG.
export function rasterMaskSvg(source,width,height,feather) {
  const content = '<image href="'+source+'" width="'+width+'" height="'+height+'"/>';
  return shapeSvg(width,height,content,feather);
}


export function avatarMaskShape(framing,pair,resolveRaster) {
  const kind = avatarMaskKind(framing), feather = framing.feather ?? 0;
  if (kind === 'frame' && pair) {
    return resolveRaster?.(pair.mask,pair.ratio,feather) ?? {url:pair.mask,ratio:pair.ratio};
  }
  if (kind === 'custom') {
    const custom = framing.mask.asset && resolveRaster?.(framing.mask.asset,undefined,feather);
    if (custom) return custom;
  }
  if (Object.hasOwn(shapes,kind)) return {url:svgUrl(shapeSvg(100,100,shapes[kind],feather)),ratio:1};
  if (feather) return {url:svgUrl(shapeSvg(100,100,'<rect width="100" height="100" fill="white"/>',feather,true))};
  return null;
}

// Only the active role's raster masks have live URLs. A soft copy is prepared once per source and feather value.
export function createAvatarMaskPaint(view,onChange) {
  const entries = new Map();
  let used = new Set();
  function dispose(entry) {
    for (const key of ['url','soft','pending']) if (entry[key]) {
      view.URL.revokeObjectURL(entry[key]);
      entry[key] = null;
    }
  }
  function begin(images) {
    used = new Set();
    return (id,ratio,feather)=>{
      if (ratio && !feather) return {url:id,ratio};
      const source = ratio ? id : images?.[id]?.image;
      if (!source) return null;
      const key = id+'|'+feather;
      used.add(key);
      let entry = entries.get(key);
      if (entry && entry.source !== source) { dispose(entry); entries.delete(key); entry = null; }
      if (!entry) {
        entry = {source,ratio};
        entries.set(key,entry);
        void load(entry,key,feather);
      }
      if (entry.soft) return {url:entry.soft,ratio:entry.ratio};
      if (entry.url) return {url:entry.url,ratio:entry.ratio};
      return ratio ? {url:id,ratio} : null;
    };
  }
  async function decodedUrl(blob,entry,key,slot) {
    const url = view.URL.createObjectURL(blob);
    entry.pending = url;
    try {
      const image = new view.Image();
      image.src = url;
      await image.decode();
      if (entries.get(key) !== entry) return false;
      entry[slot] = url;
      return true;
    } finally {
      if (entry.pending === url) {
        entry.pending = null;
        if (entry[slot] !== url) view.URL.revokeObjectURL(url);
      }
    }
  }
  async function load(entry,key,feather) {
    try {
      const native = entry.ratio !== undefined;
      const blob = native ? await view.fetch(entry.source).then(response=>{
        if (!response.ok) throw Error('遮罩资源加载失败。');
        return response.blob();
      }) : dataUrlToBlob(entry.source);
      const {width,height} = await inspectImageBlob(blob);
      if (entries.get(key) !== entry) return;
      if (!native) {
        entry.ratio = width/height;
        if (!await decodedUrl(blob,entry,key,'url')) return;
      }
      if (feather) {
        const embedded = native ? await blobToDataUrl(blob) : entry.source;
        if (entries.get(key) !== entry) return;
        const soft = new Blob([rasterMaskSvg(embedded,width,height,feather)],{type:'image/svg+xml'});
        if (!await decodedUrl(soft,entry,key,'soft')) return;
      }
      onChange();
    } catch {
      if (entries.get(key) === entry && entry.url) onChange();
    }
  }
  function end() {
    for (const [key,entry] of entries) if (!used.has(key)) { dispose(entry); entries.delete(key); }
  }
  return {begin,end};
}
