import {PAPER_STOCKS,stockTile} from './paper-stock.mjs';
import {inkLuminance} from './auto-ink.mjs';

export const PAPER_STYLES = Object.freeze({
  archive:{color:'#eee2d9'},
  letter:{color:'#f6f2eb',mark:'手写墨迹'},
  verso:{color:'#f3eae2',mark:'背面透印'},
  white:{color:'#f5f4f2'},
  leaf:{color:'#f7f0e1'},finecard:{color:'#fdfdfe'},
  ruled:{color:'#eff7fd'},pressed:{color:'#f1f7ed'},
  coldpress:{color:'#fcfaf7'},linen:{color:'#eff4fa'},
  vellum:{color:'#fafaff',opacity:60}
});
// A static, transparent tile. Both workshops and standalone exports use the same
// pattern at the same CSS scale. Never apply noise or opacity to the text itself.
export const PAPER_KINDS = Object.freeze({book:'细纹书纸',offset:'书籍内页纸（旧版）',cotton:'手工棉纸',watercolor:'水彩纸',xuan:'宣纸',pearl:'珠光纸',archive:'旧书内页',letter:'书籍内页纸（英文）',verso:'透印书纸',white:'柔白阅读纸',
  leaf:'书籍内页纸（中文）',finecard:'细纹卡纸',ruled:'横格纸',pressed:'押花纸',
  coldpress:'细纹水彩纸',linen:'布纹纸',vellum:'硫酸纸'});
// Retired stock remains readable and selectable only on a surface already using it.
const catalog=Object.freeze(Object.fromEntries(['leaf', 'finecard', 'ruled', 'pressed', 'coldpress', 'linen', 'vellum', 'xuan', 'cotton', 'pearl', 'letter'].map(k=>[k,PAPER_KINDS[k]])));
export function paperChoices(current){
  return Object.hasOwn(PAPER_KINDS,current)&&!Object.hasOwn(catalog,current)
    ? {...catalog,[current]:PAPER_KINDS[current]} : catalog;
}
export const PAPER_DEFAULTS = Object.freeze({type:'paper',kind:'book',color:'#fcfcfa',opacity:100,strength:35,scale:100});

export const paperColor=kind=>PAPER_STYLES[kind]?.color??PAPER_DEFAULTS.color;
// Older works have no separate custom-colour flag. Compare against the last stock.
export function bodyPaperTint(before,after,color,opacity,baseColor,reset=false){
 const from=before?paperColor(before):baseColor;
 const result={};
 if(reset||!color||color.toLowerCase()===from)result.color=after?paperColor(after):baseColor;
 if(!reset&&opacity!==undefined&&opacity===(before?(PAPER_STYLES[before]?.opacity??100):78))
  result.opacity=after?(PAPER_STYLES[after]?.opacity??100):78;
 return result;
}
// Optional print settings belong only to printed sheets. Old sheets keep their original data.
export function paperPrint(raw) {
  const printed=!!PAPER_STYLES[raw.kind]?.mark;
  if (!printed && !Object.hasOwn(raw,'markEnabled') && !Object.hasOwn(raw,'markStrength')) return {};
  const {markEnabled=true,markStrength=50}=raw;
  if (!printed || typeof markEnabled!=='boolean'||!Number.isInteger(markStrength)||markStrength<0||markStrength>100)
    throw Error('纸张印迹设置无效。');
  return {markEnabled,markStrength};
}
const impression = p => PAPER_STYLES[p.kind]?.mark && p.markEnabled!==false ? p.markStrength??50 : 0;
const darkInk = p => !!PAPER_STYLES[p.kind] && inkLuminance(p.color??PAPER_STYLES[p.kind].color)<.18;
export const hasPattern=p=>!!p && !!(p.strength || impression(p));
export function paperKey(p) {
  const id='--hj-paper-'+p.kind+'-'+p.strength;
  return PAPER_STYLES[p.kind]?id+'-'+impression(p)+(darkInk(p)?'-dark':''):id;
}
export function paperSize({kind,scale=100}) {
  const pixels=n=>Number((n*scale/100).toFixed(2))+'px';
  return (PAPER_STYLES[kind]?[320,560]:[192,192]).map(pixels).join(' ');
}
// The tile is independent of display scale. Limit retained data during live scrubbing.
const tiles=new Map();
export function paperPattern(p) {
  const size=paperSize(p);
  if(!hasPattern(p))return {image:'',size};
  const key=paperKey(p);
  if(!tiles.has(key)){
    if(tiles.size>=24)tiles.delete(tiles.keys().next().value);
    tiles.set(key,paperTile(p.kind,p.strength,impression(p),darkInk(p)));
  }
  return {image:tiles.get(key),size};
}
export function paperTile(kind,strength=35,mark=50,dark=false) {
  if (Object.hasOwn(PAPER_STOCKS,kind))return stockTile(PAPER_STOCKS,kind,strength,mark,dark);
  const opacity = Math.min(100,Math.max(0,Number(strength)||0))/100;
  // Size, frequencies, seed and fibre count are constants, never user markup.
  const recipe={
    book:['.46 .59',.14,8,.35,0],
    offset:['.54 .58',.043,69,.13,0],
    cotton:['.33 .39',.09,23,.46,170],
    watercolor:['.23 .25',.055,57,.60,0],
    xuan:['.31 .47',.065,34,.34,75],
    pearl:['.49 .45',.04,92,.10,0],
  };
  if(!Object.hasOwn(recipe,kind))throw Error('纸张类型无效。');
  const [freq,bloom,seed,weight,fibres]=recipe[kind];
  let state=seed;
  const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  // Convert a single channel to paired light/dark relief. No colour cast on a white page.
  const tone=(id,channel,amount,white)=>{
    const c=white?1:0,a=white?amount:-amount;
    return '<feColorMatrix in="'+id+'" type="matrix" values="0 0 0 0 '+c+' 0 0 0 0 '+c+' 0 0 0 0 '+c+' '+
      (channel==='r'?a+' 0 0':'0 '+a+' 0')+' 0 '+(-a*.5).toFixed(3)+'" result="'+id+c+'"/>';
  };
  let filters='',merge='';
  const layers=[['grain',freq,weight],['pulp',bloom,kind==='watercolor'?.27:kind==='pearl'?.025:.13]];
  // Short, mostly aligned fibres sit between the fine grain and broader pulp
  // variation. An independent noise field keeps the fibres soft at large scales.
  if(kind==='offset')layers.push(['fibre','.135 .48',.165,36]);
  for(const [id,f,amp,layerSeed=seed] of layers){
    filters+='<feTurbulence type="fractalNoise" baseFrequency="'+f+'" numOctaves="2" seed="'+layerSeed+'" stitchTiles="stitch" result="'+id+'"/>';
    filters+=tone(id,'r',amp,false)+tone(id,'r',amp,true);
    merge+='<feMergeNode in="'+id+'0"/><feMergeNode in="'+id+'1"/>';
  }
  let detail='';
  for(const ink of ['#342e29','#fff']){
    let d='';
    for(let i=0;i<fibres;i++){
      const x=Math.floor(192*rand()),y=Math.floor(192*rand());
      const a=rand()*Math.PI*2,len=2+rand()**2*(kind==='xuan'?21:9);
      const u=Math.round(len*Math.cos(a)),v=Math.round(len*Math.sin(a)*(kind==='xuan'?.55:1));
      const bend=Math.round((rand()-.5)*len*.38);
      for(const xx of [x,x<24?x+192:x-192])for(const yy of [y,y<24?y+192:y-192]){
        if(xx < -24||xx>216||yy < -24||yy>216)continue;
        d+='M'+xx+' '+yy+'q'+Math.round(u/2)+' '+(Math.round(v/2)+bend)+' '+u+' '+v;
      }
    }
    if(d)detail+='<path d="'+d+'" fill="none" stroke="'+ink+'" stroke-width=".7" opacity="'+(kind==='xuan'?.32:.23)+'"/>';
  }
  if(kind==='pearl'){
    // A full diagonal cycle across each axis keeps all four tile edges seamless.
    detail+='<defs><linearGradient id="sheen" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="96" y2="96" spreadMethod="repeat">'+
      '<stop stop-color="#fff"/><stop offset=".22" stop-color="#bfdafa"/><stop offset=".44" stop-color="#f3f6ff"/>'+
      '<stop offset=".57" stop-color="#fff"/><stop offset=".79" stop-color="#ffd5e6"/><stop offset="1" stop-color="#fff"/>'+
      '</linearGradient></defs><path fill="url(#sheen)" opacity=".54" d="M0 0h192v192H0z"/>';
    for(const ink of ['#fff','#e8efff','#fff']){
      let d='';
      for(let i=0;i<115;i++)d+='M'+(1+Math.floor(rand()*190))+' '+(1+Math.floor(rand()*190))+'h.2';
      detail+='<path d="'+d+'" stroke="'+ink+'" stroke-linecap="round" stroke-width="1" opacity=".92"/>';
    }
  }
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192" viewBox="0 0 192 192"><filter id="n" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">'+filters+
    '<feMerge>'+merge+'</feMerge></filter><g opacity="'+opacity+'"><rect width="192" height="192" filter="url(#n)"/>'+detail+'</g></svg>';
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
}
