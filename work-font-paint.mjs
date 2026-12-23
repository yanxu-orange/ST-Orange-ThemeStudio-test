import {fontFamily,isExternalFontId} from './font-library.mjs';

export function createWorkFontPaint(document,onChange,{sample=false}={}) {
  const view = document.defaultView;
  const entries = new Map();
  const family = id=>sample ? 'Huijing2PreviewFont-'+id : fontFamily(id);
  function release(entry) {
    view.clearTimeout(entry.timer);
    if (entry.face) document.fonts?.delete(entry.face);
    entries.delete(entry.key);
  }
  function start(key,id,url,weight) {
    const entry = {key,id,status:'loading'};
    entries.set(key,entry);
    const finish = status=>{
      // A slow file can still finish after the fallback notice. Ignore released faces.
      if (entries.get(key) !== entry || (entry.status !== 'loading' && status !== 'loaded')) return;
      view.clearTimeout(entry.timer);
      entry.status = status;
      if (status === 'loaded') {
        try {document.fonts.add(entry.face);}
        catch {entry.status = 'error';}
      }
      onChange?.();
    };
    try {
      entry.face = new view.FontFace(family(id),'url('+JSON.stringify(url)+')',{weight,style:'normal',display:'swap'});
      entry.timer = view.setTimeout(()=>finish('error'),10000);
      Promise.resolve(entry.face.load()).then(()=>finish('loaded'),()=>finish('error'));
    } catch {queueMicrotask(()=>finish('error'));}
  }
  return {
    render(refs,activeIds) {
      const wanted = new Map();
      for (const id of new Set(activeIds)) if (isExternalFontId(id)) for (const {url,weight} of refs?.[id]?.faces ?? []) {
        wanted.set(JSON.stringify([id,url,weight]),{id,url,weight});
      }
      for (const key of entries.keys()) if (!wanted.has(key)) release(entries.get(key));
      for (const [key,{id,url,weight}] of wanted) if (!entries.has(key)) start(key,id,url,weight);
    },
    status(id) {
      const states = [...entries.values()].filter(entry=>entry.id === id).map(entry=>entry.status);
      if (states.includes('loading')) return 'loading';
      if (states.includes('error')) return 'error';
      return states.length ? 'loaded' : 'idle';
    },
    family,
  };
}
