import {offsetLimit} from './art-position.mjs';

// Copy a layer label, never the underlying file name or the displayed caption.
export function copyName(name,layers){
  const used=new Set(layers.map(layer=>layer.name));
  const suffix=name.match(/(?:（1）)+$/u)?.[0]??'';
  const base=name.slice(0,name.length-suffix.length);
  for(let n=1;;n++){
    const end=suffix.length<72?suffix+'（'+n+'）':'（'+n+'）';
    const label=base.slice(0,80-end.length).replace(/[\uD800-\uDBFF]$/u,'')+end;
    if(!used.has(label))return label;
  }
}

export function copyArtwork(layer,layers,id,attached){
  const copy={...layer,id,name:copyName(layer.name,layers)};
  if(attached || layer.cover || layer.bundle)return copy;
  const delta=layer.offsetUnit==='percent'?2:6;
  const limit=offsetLimit(layer);
  const shift=(value,end)=>{
    const step=end?-delta:delta;
    return Math.abs(value+step)>limit?value-step:value+step;
  };
  copy.x=shift(layer.x,layer.side==='right');
  copy.y=shift(layer.y,layer.vertical==='bottom');
  return copy;
}
