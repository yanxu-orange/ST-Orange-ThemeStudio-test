import {validImageUrl} from './image-sources.mjs';
import {dataUrlToBlob} from './image-processing.mjs';

export function createWorkImageSource(view,onChange) {
  let current;
  function release(entry) {
    if (!entry) return;
    if (entry.image) {
      entry.image.onload = null;
      entry.image.onerror = null;
      entry.image.removeAttribute('src');
      entry.image = null;
    }
    if (entry.ownsUrl && entry.url) view.URL.revokeObjectURL(entry.url);
    entry.url = null;
  }
  function read(source,{builtin=false}={}) {
    builtin ||= validImageUrl(source);
    if (source !== current?.source || current && builtin !== !current.ownsUrl) {
      release(current);
      current = undefined;
      if (source) {
        const entry = {source,ownsUrl:!builtin};
        current = entry;
        try {
          entry.url = builtin ? source : view.URL.createObjectURL(dataUrlToBlob(source));
          const image = new view.Image();
          entry.image = image;
          image.onload = ()=>{
            if (current !== entry) return;
            if (image.naturalWidth && image.naturalHeight) entry.loaded = true;
            else release(entry);
            onChange();
          };
          image.onerror = ()=>{
            if (current !== entry) return;
            release(entry);
            onChange();
          };
          image.src = entry.url;
        } catch { release(entry); }
      }
    }
    return current?.loaded ? current.url : undefined;
  }
  return {read,decoded:()=>current?.loaded ? current.image : null,
    status:()=>!current ? 'empty' : current.loaded ? 'ready' : current.url ? 'loading' : 'failed'};
}
