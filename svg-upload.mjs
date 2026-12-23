// Parse in an isolated XML document. Only static geometry and local gradients
// reach the image decoder. Neither source nor parsed nodes enter the page.
const NS='http://www.w3.org/2000/svg';
const tags=new Set('g path rect circle ellipse line polyline polygon defs linearGradient radialGradient stop title desc'.split(' '));
const attrs=new Set(('id viewBox preserveAspectRatio width height x y x1 y1 x2 y2 cx cy r rx ry fx fy fr d points pathLength transform '+
  'fill fill-rule fill-opacity stroke stroke-width stroke-opacity stroke-linecap stroke-linejoin stroke-miterlimit stroke-dasharray stroke-dashoffset opacity color vector-effect '+
  'gradientUnits gradientTransform spreadMethod offset stop-color stop-opacity aria-hidden aria-label role focusable class version').split(' '));
const invalid=()=>Object.assign(Error('请选择只含静态图形的 SVG，大小不超过 1 MiB，宽高不超过 4096。请先将复杂图形转为 PNG。'),{code:'IMAGE_INPUT'});

export async function snapshotSvg(blob,width,height,view=globalThis){
  const image=new view.Image(),canvas=view.document.createElement('canvas');
  const url=view.URL.createObjectURL(blob);
  try{
    image.src=url;
    await image.decode();
    canvas.width=width;canvas.height=height;
    const ctx=canvas.getContext('2d');
    if(!ctx)throw Error('暂时不能生成图片。');
    ctx.drawImage(image,0,0,width,height);
    return await new Promise((resolve,reject)=>canvas.toBlob(v=>v?resolve(v):reject(Error('图片生成失败。')),'image/png'));
  }finally{view.URL.revokeObjectURL(url);canvas.width=canvas.height=0;}
}

export async function rasterizeUpload(file){
  if(file.size>1024*1024)throw invalid();
  const xml=await file.text();
  if(/<!DOCTYPE|<!ENTITY|<\?(?!xml\s)/i.test(xml))throw invalid();
  const root=new DOMParser().parseFromString(xml,'image/svg+xml').documentElement;
  if(root?.tagName!=='svg'||root.namespaceURI!==NS)throw invalid();
  let count=0;
  function check(node,depth){
    if(++count>4096||depth>32||node.namespaceURI!==NS||(depth&&!tags.has(node.tagName)))throw invalid();
    for(const {name,value} of node.attributes){
      if(name==='xmlns'&&value===NS||name==='xmlns:xlink'&&value==='http://www.w3.org/1999/xlink')continue;
      if(!attrs.has(name)||/[\\@]|\/\*/.test(value))throw invalid();
      if(/url\s*\(/i.test(value)&&(!['fill','stroke'].includes(name)||!/^url\(#[\w.-]+\)$/.test(value)))throw invalid();
    }
    for(const child of node.children)check(child,depth+1);
  }
  check(root,0);
  const bounded=n=>Number.isFinite(n)&&n>0&&n<=4096;
  const box=root.getAttribute('viewBox')?.trim().split(/[\s,]+/).map(Number);
  if(box&&(box.length!==4||!box.every(Number.isFinite)||!bounded(box[2])||!bounded(box[3])))throw invalid();
  const size=(key,index)=>{
    const raw=root.getAttribute(key);
    const n=raw===null?box?.[index]:Number(raw.trim().replace(/px$/,''));
    if(!bounded(n))throw invalid();
    return n;
  };
  const w=size('width',2),h=size('height',3);
  if(!box)root.setAttribute('viewBox',`0 0 ${w} ${h}`);
  const scale=Math.min(2048,Math.max(512,w,h))/Math.max(w,h);
  const width=Math.max(1,Math.round(w*scale)),height=Math.max(1,Math.round(h*scale));
  root.setAttribute('width',width);
  root.setAttribute('height',height);
  const blob=new Blob([new XMLSerializer().serializeToString(root)],{type:'image/svg+xml'});
  return snapshotSvg(blob,width,height);
}
