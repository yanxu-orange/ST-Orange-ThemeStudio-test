import {originalRainSvg} from './rain-original-sample.mjs';

export const WEATHER_KINDS = Object.freeze({none:'无特效',mist:'薄雾',snow:'飘雪',rain:'细雨'});
export const QUICK_WEATHER_KINDS=Object.freeze({...WEATHER_KINDS,windowlight:'窗光缓慢移动',petals:'少量花瓣飘落'});
export const WEATHER_CONTROLS = Object.freeze({
  density:{min:20,max:100,step:10},
  speed:{min:40,max:160,step:10},
});
export const WEATHER_TOKEN='--huijing-theme-wallpaper-weather';
export const WEATHER_PROPERTY='--huijing-wallpaper-weather-image';
export const WEATHER_TAKEOVER='data-huijing-wallpaper-weather-override';
export const weatherDensityLabel=kind=>kind==='mist'?'浓淡':kind==='windowlight'?'亮度':'密度';

export function normalizeWallpaperWeather(value){
  if(!value||typeof value!=='object'||!Object.hasOwn(QUICK_WEATHER_KINDS,value.kind)||
    Object.keys(value).some(k=>!['kind','density','speed'].includes(k)))throw Error('壁纸特效设置无效。');
  const {kind}=value;
  if(kind==='none')return {kind};
  const options={};
  for(const [key,{min,max}] of Object.entries(WEATHER_CONTROLS)){
    const x=value[key]??(key==='density'?50:100);
    if(!Number.isInteger(x)||x<min||x>max)throw Error('壁纸特效参数超出范围。');
    options[key]=x;
  }
  return {kind,...options};
}
export function readWallpaperWeather(raw){
  const m=/^"(mist|snow|rain|windowlight|petals):(\d{1,3}):(\d{1,3}):(native|chat)"$/u.exec(raw??'');
  if(!m)return null;
  try{return {weather:normalizeWallpaperWeather({kind:m[1],density:Number(m[2]),speed:Number(m[3])}),layer:m[4]};}catch{return null;}
}
export function wallpaperWeatherToken(value,layer){
  if(!value||value.kind==='none')return '';
  const w=normalizeWallpaperWeather(value);
  return ':root{'+WEATHER_TOKEN+':"'+w.kind+':'+w.density+':'+w.speed+':'+layer+'";}';
}

const motion=(from,to,seconds,enabled)=>enabled?
  '<animateTransform attributeName="transform" type="translate" from="'+from+'" to="'+to+'" dur="'+seconds.toFixed(2)+'s" repeatCount="indefinite"/>':'';
function mist(w,animate){
  const d=w.density/100, rate=100/w.speed;
  return '<defs><radialGradient id="m"><stop stop-color="#edf5ff" stop-opacity="'+(d*.68)+'"/><stop offset=".48" stop-color="#e6eefc" stop-opacity="'+(d*.43)+'"/><stop offset="1" stop-color="#e6eefc" stop-opacity="0"/></radialGradient></defs>'+
    '<g><ellipse cx="155" cy="495" rx="560" ry="64" fill="url(#m)"/><ellipse cx="498" cy="450" rx="390" ry="52" fill="url(#m)"/>'+
    (animate?'<animateTransform attributeName="transform" type="translate" values="-98 0;96 -8;-98 0" keyTimes="0;.5;1" calcMode="spline" keySplines=".42 0 .58 1;.42 0 .58 1" dur="'+(43*rate).toFixed(2)+'s" repeatCount="indefinite"/>':'')+'</g>'+
    '<g opacity=".62"><ellipse cx="330" cy="408" rx="460" ry="40" fill="url(#m)"/>'+
    (animate?'<animateTransform attributeName="transform" type="translate" values="55 0;-135 15;55 0" keyTimes="0;.5;1" calcMode="spline" keySplines=".42 0 .58 1;.42 0 .58 1" dur="'+(57*rate).toFixed(2)+'s" repeatCount="indefinite"/>':'')+'</g>';
}
function particles(w,animate){
  const rain=w.kind==='rain', tile=220, rate=100/w.speed;
  const random=(i,salt)=>((Math.imul(i+1,2654435761)^Math.imul(salt+7,1597334677))>>>0)%997/997;
  let defs='',layers='';
  for(let depth=0;depth<2;depth++){
    const id='p'+depth;
    defs+='<pattern id="'+id+'" patternUnits="userSpaceOnUse" width="'+tile+'" height="'+tile+'"><g fill="#f6fbff" '+(rain?'stroke="#e3eeff" stroke-linecap="round"':'')+'>';
    const n=Math.round(w.density*(rain ? .29 : .19)*(depth ? 1 : 1.3));
    for(let i=0;i<n;i++){
      const x=(7+random(i,3+depth)*202).toFixed(1),y=(5+random(i,17+depth)*190).toFixed(1);
      const a=(.24+random(i,29)*.46)*(depth?1:.66);
      const size=random(i,91);
      defs+=rain?'<path d="M'+x+' '+y+'l-'+(2+size*2).toFixed(1)+' '+(8+size*9+(depth?2:0)).toFixed(1)+'" opacity="'+(a*.56).toFixed(2)+'" stroke-width="'+(depth?1.15:.7)+'"/>':
        '<circle cx="'+x+'" cy="'+y+'" r="'+((depth?1.1:.5)+size*(depth?1.15:.8)).toFixed(1)+'" opacity="'+a.toFixed(2)+'"/>';
    }
    defs+='</g></pattern>';
    const shape='<rect x="-220" y="-220" width="1080" height="980" fill="url(#'+id+')"/>';
    const shear=rain?'<g transform="skewX(-7)">'+shape+'</g>':shape;
    layers+='<g>'+shear+motion('0 0','0 220',(rain?(depth ? .82 : 1.17):(depth?13:20))*rate,animate)+'</g>';
  }
  return '<defs>'+defs+'</defs>'+layers;
}
function windowlight(w,animate){
  return '<defs><radialGradient id="window"><stop stop-color="#f8fcff" stop-opacity="'+(w.density*.0044)+'"/><stop offset="1" stop-color="#f8fcff" stop-opacity="0"/></radialGradient><radialGradient id="shade"><stop stop-color="#697d9b" stop-opacity="'+(w.density*.0025)+'"/><stop offset="1" stop-color="#697d9b" stop-opacity="0"/></radialGradient></defs>'+
    '<g><ellipse cx="84" cy="110" rx="290" ry="400" transform="rotate(-28 84 110)" fill="url(#window)"/><ellipse cx="600" cy="405" rx="360" ry="340" fill="url(#shade)"/>'+
    (animate?'<animateTransform attributeName="transform" type="translate" values="-28 -16;85 15;-28 -16" keyTimes="0;.5;1" calcMode="spline" keySplines=".42 0 .58 1;.42 0 .58 1" dur="'+(4800/w.speed).toFixed(2)+'s" repeatCount="indefinite"/>':'')+'</g>';
}
function petals(w,animate){
  const count=Math.round(2+w.density*.05), opacity=.57+w.density*.0022;
  // Five notched petals give the blossom a silhouette even at chat-panel size.
  const petal='M0 1C-2.3-.8-5.7-5.8-4.6-9.1Q-3.8-11.8-1.5-11.7Q-.6-11.7 0-10.1Q.6-11.7 1.5-11.7Q3.8-11.8 4.6-9.1C5.7-5.8 2.3-.8 0 1Z';
  const tones={
    pink:{shades:['#e491b0','#f0bed0','#fff0f4'],edge:'#ac6d91',single:'#aa6e92',heart:'#fff1dd',line:'#ad6b83',detail:'#bd7793'},
    white:{shades:['#d9dfee','#f0f3fa','#fffefe'],edge:'#8791ad',single:'#848eaa',heart:'#fff8e9',line:'#9b8fa7',detail:'#a598af'},
  };
  const glyphs=Object.entries(tones).map(([key,tone])=>{
    const gradient='<radialGradient id="petal-tone-'+key+'" cx="50%" cy="85%" r="97%"><stop stop-color="'+tone.shades[0]+'"/><stop offset=".56" stop-color="'+tone.shades[1]+'"/><stop offset="1" stop-color="'+tone.shades[2]+'"/></radialGradient>';
    const fill='url(#petal-tone-'+key+')';
    const blossom=Array.from({length:5},(_,i)=>'<path d="'+petal+'" transform="rotate('+(i*72)+')" fill="'+fill+'" stroke="'+tone.edge+'" stroke-width=".48"/>').join('')+
      '<circle r="2.45" fill="'+tone.heart+'" stroke="'+tone.line+'" stroke-width=".57"/><path d="M-1.2-.6L1.1.65M-.65 1.1L.45-1.1" stroke="'+tone.detail+'" stroke-width=".49" stroke-linecap="round"/>';
    return gradient+'<g id="petal-flower-'+key+'">'+blossom+'</g><path id="petal-single-'+key+'" d="'+petal+'" fill="'+fill+'" stroke="'+tone.single+'" stroke-width=".55"/>';
  }).join('');
  return '<defs>'+glyphs+'</defs>'+
    Array.from({length:count},(_,i)=>{
      const tone=['pink','white','white','pink','white','pink','white'][i];
      const flower=i%3!==2, x=[9,89,17,78,12,91,19][i],y=[16,28,38,61,73,51,84][i];
      const side=i%2===0?1:-1, tilt=side*(12+i*11),scale=[1,.82,1.12,.94,.72,1.02,.73][i];
      const sec=((1950+i*205)/w.speed).toFixed(2)+'s', begin=(-(i*.127+.18)*parseFloat(sec)).toFixed(2)+'s';
      const drift=animate?'<animateTransform attributeName="transform" type="translate" values="0 -62;'+(side*13)+' -23;'+(side*23)+' 28;'+(side*11)+' 72;'+(side*26)+' 116" keyTimes="0;.19;.46;.73;1" dur="'+sec+'" begin="'+begin+'" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.17;.8;1" dur="'+sec+'" begin="'+begin+'" repeatCount="indefinite"/>':'';
      const turn=animate?'<animateTransform attributeName="transform" type="rotate" values="'+tilt+';'+(tilt+side*39)+';'+(tilt-side*27)+';'+(tilt+side*22)+'" keyTimes="0;.32;.73;1" dur="'+sec+'" begin="'+begin+'" repeatCount="indefinite"/>':'';
      return '<svg x="'+x+'%" y="'+y+'%" overflow="visible"><g>'+drift+'<g opacity="'+opacity+'" transform="rotate('+tilt+')">'+turn+
        '<use href="#petal-'+(flower?'flower':'single')+'-'+tone+'" transform="scale('+scale+')"/></g></g></svg>';
    }).join('');
}
const images=new Map();
export function wallpaperWeatherImage(value,animate=true){
  if(!value||value.kind==='none')return 'none';
  const w=normalizeWallpaperWeather(value);
  const key=[w.kind,w.density,w.speed,animate].join(':');
  if(images.has(key))return images.get(key);
  const geometry=w.kind==='petals'?'':w.kind==='rain'?' viewBox="0 0 720 900" preserveAspectRatio="xMidYMid slice"':' viewBox="0 0 620 540" preserveAspectRatio="xMidYMid slice"';
  const svg='<svg xmlns="http://www.w3.org/2000/svg"'+geometry+'>'+
    (({mist,windowlight,petals,rain:originalRainSvg}[w.kind]??particles)(w,animate))+'</svg>';
  const result='url("data:image/svg+xml,'+encodeURIComponent(svg)+'")';
  if(images.size>=24)images.delete(images.keys().next().value);
  images.set(key,result);
  return result;
}
export function wallpaperWeatherCss(scope,value,layer='native'){
  const live=wallpaperWeatherImage(value);
  if(live==='none')return layer==='chat'?scope+'{'+WEATHER_PROPERTY+':none}':'';
  const calm=wallpaperWeatherImage(value,false);
  if(layer==='chat')return scope+'{'+WEATHER_PROPERTY+':'+live+'}\n@media(prefers-reduced-motion:reduce){'+scope+'{'+WEATHER_PROPERTY+':'+calm+'}}';
  if(layer==='chat-surface'){
    const target=scope+' #chat';
    return target+'{background-image:'+live+'!important;background-position:center!important;background-size:cover!important;background-repeat:no-repeat!important}\n'+
      '@media(prefers-reduced-motion:reduce){'+target+'{background-image:'+calm+'!important}}';
  }
  const target=scope+' #bg1::after';
  return target+'{content:"";position:absolute;inset:0;pointer-events:none;background:center/cover no-repeat '+live+'}\n'+
    '@media(prefers-reduced-motion:reduce){'+target+'{background-image:'+calm+'}}';
}
