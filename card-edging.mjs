import {waveCurve} from './shape-assets.mjs';
import {cottonAtlas} from './card-cotton-atlas.mjs';
// Use native border tiles, never a mask or a clip on a card's content tree.
// Explicit SVG dimensions and border-image-repeat:repeat preserve the pitch
// when a reply grows. Only the two end tiles on each side can be partial.
export const edgingNames = Object.freeze({lace:'棉线蕾丝（镂空）',stamp:'邮票齿边',wave:'波浪边',ticket:'票券缺口'});
export const edgingSides = Object.freeze({all:'四边',top:'上边',bottom:'下边',left:'左边',right:'右边',horizontal:'上下两边',vertical:'左右两边'});
export const edgingLimits = Object.freeze({width:[4,24],spacing:[0,48]});
export const edgingDefaults = Object.freeze({side:'all',width:10,spacing:6,color:'#819bb7'});

export function normalizeEdging(raw){
  if(!raw||typeof raw!=='object'||Array.isArray(raw)||
    Object.keys(raw).some(k=>k!=='shape'&&!Object.hasOwn(edgingDefaults,k)))throw Error('卡片边饰格式无效。');
  const v={...edgingDefaults,...(raw.shape==='lace'?{color:'#ffffff',width:18,spacing:0}:{}),...raw};
  if(typeof v.shape!=='string'||!Object.hasOwn(edgingNames,v.shape)||
     typeof v.side!=='string'||!Object.hasOwn(edgingSides,v.side))throw Error('请选择边饰形状和所在边。');
  for(const [k,[min,max]] of Object.entries(edgingLimits))
    if(!Number.isInteger(v[k])||v[k]<min||v[k]>max)throw Error((k==='width'?'花边宽度':'花纹间距')+'应为 '+min+'–'+max+' 的整数。');
  if(typeof v.color!=='string'||!/^#[a-f0-9]{6}$/i.test(v.color))throw Error('边饰颜色需要六位色号。');
  return {...v,color:v.color.toLowerCase()};
}

// The image workbench's approved 1180×730 cotton PNG is sampled only once.
// Its rail is 48 source pixels from the outside, with 97×98 fixed corners.
// The 31px repeat runs from petal tip to petal tip. Insert any requested
// spacing at the valley and extend only the two straight inner threads.
function cottonLace({color,width,spacing}){
  if(!spacing&&color==='#ffffff')return cottonAtlas;
  const gap=Math.round(48*spacing/width), w=225+gap,h=227+gap;
  const crop=(x,y,a,b,X,Y,A=a,B=b)=>'<svg x="'+X+'" y="'+Y+'" width="'+A+'" height="'+B+'" viewBox="'+[x,y,a,b].join(' ')+'" preserveAspectRatio="none" overflow="hidden"><use href="#cloth"/></svg>';
  let samples='';
  for(const x of [0,128])for(const y of [0,129])
    samples+=crop(x,y,97,98,x?128+gap:0,y?129+gap:0);
  for(const y of [0,129]){
    const dst=y?129+gap:0;
    samples+=crop(97,y,15,98,97,dst)+crop(112,y,16,98,112+gap,dst);
    if(gap)samples+=crop(97,y?129:40,31,58,112,dst+(y?0:40),gap,58);
  }
  for(const x of [0,128]){
    const dst=x?128+gap:0;
    samples+=crop(x,98,97,15,dst,98)+crop(x,113,97,16,dst,113+gap);
    if(gap)samples+=crop(x?128:40,98,57,31,dst+(x?0:40),113,57,gap);
  }
  const tint=color!=='#ffffff';
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'"><defs>'+
    '<image id="cloth" href="'+cottonAtlas+'" width="225" height="227"/>'+
    (tint?'<filter id="ink" color-interpolation-filters="sRGB"><feFlood flood-color="'+color+'"/><feComposite in2="SourceAlpha" operator="in"/></filter>':'')+
    '</defs>'+(tint?'<g filter="url(#ink)">'+samples+'</g>':samples)+'</svg>';
  return svgData(svg);
}
const svgData=svg=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);

const round=n=>Number(n.toFixed(3));
function tile({shape,width:w,spacing,color}){
  const half=shape==='wave'?w*1.6:shape==='ticket'?w*1.5:w;
  const p=round(2*half+spacing),n=round(p+2*w),mid=p/2;
  const x=f=>round(mid+w*f),y=f=>round(w*f);
  // The tops of all four paths are the outside of the page. The inner edge
  // is continuous, including the short join that meets the corner tiles.
  let path,corner;
  if(shape==='wave'){
    path=waveCurve(mid,y(.46),y(.6));
    corner='M'+w+' '+y(.46)+' Q'+y(.46)+' '+y(.46)+' '+y(.46)+' '+w+' H'+w+'Z';
  }else if(shape==='stamp'){
    path='M0 0 H'+x(-.66)+' A'+y(.66)+' '+y(.66)+' 0 0 0 '+x(.66)+' 0 H'+p;
    corner='M'+y(.66)+' 0 H'+w+' V'+w+' H0 V'+y(.66)+' A'+y(.66)+' '+y(.66)+' 0 0 0 '+y(.66)+' 0 Z';
  }else{
    path='M0 0 H'+x(-.95)+' L'+x(-.34)+' '+y(.76)+' H'+x(.34)+' L'+x(.95)+' 0 H'+p;
    corner='M'+y(.6)+' 0 H'+w+' V'+w+' H0 V'+y(.6)+'Z';
  }
  path+=' V'+w+' H0 Z';
  const part='<path d="'+corner+'"/><path transform="translate('+w+' 0)" d="'+path+'"/>';
  return '<svg xmlns="http://www.w3.org/2000/svg" width="'+n+'" height="'+n+'" viewBox="0 0 '+n+' '+n+'" fill="'+color+'" fill-rule="evenodd">'+
    [0,90,180,270].map(angle=>'<g transform="rotate('+angle+' '+n/2+' '+n/2+')">'+part+'</g>').join('')+'</svg>';
}

export function edgingStyle(settings){
  const v=normalizeEdging(settings);
  const {width:w,side}=v;
  const cotton=v.shape==='lace';
  const source=cotton?cottonLace(v):svgData(tile(v));
  const widths=['top','right','bottom','left'].map((s,i)=>side==='all'||s===side||side===(i%2?'vertical':'horizontal')?w+'px':'0');
  return {'box-sizing':'border-box','border-radius':cotton&&side==='all'?round(w*83/48)+'px':'0','background-clip':'padding-box',
    'border-style':'solid','border-color':'transparent','border-width':widths.join(' '),
    'border-image-source':'url("'+source+'")',
    'border-image-slice':cotton?'98 97':w,'border-image-width':cotton?'2.041667 2.020833':'1','border-image-outset':'0','border-image-repeat':'repeat'};
}
export function edgingCss(target,value){
  if(!value)return '';
  return target+'{'+Object.entries(edgingStyle(value)).map(([k,v])=>k+':'+v+'!important').join(';')+'}';
}
