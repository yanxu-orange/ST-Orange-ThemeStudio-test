export const WEATHER_KINDS = Object.freeze({none:'无特效',mist:'薄雾',snow:'飘雪',rain:'细雨'});
export const WEATHER_CONTROLS = Object.freeze({
  density:{min:20,max:100,step:10},
  speed:{min:40,max:160,step:10},
});
export const WEATHER_TOKEN='--huijing-theme-wallpaper-weather';
export const WEATHER_PROPERTY='--huijing-wallpaper-weather-image';
export const WEATHER_TAKEOVER='data-huijing-wallpaper-weather-override';
export const weatherDensityLabel=kind=>kind==='mist'?'浓淡':'密度';

export function normalizeWallpaperWeather(value){
  if(!value||typeof value!=='object'||!Object.hasOwn(WEATHER_KINDS,value.kind)||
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
  const m=/^"(mist|snow|rain):(\d{1,3}):(\d{1,3}):(native|chat)"$/u.exec(raw??'');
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
  return '<defs><radialGradient id="m"><stop stop-color="#edf5ff" stop-opacity="'+(d*.56)+'"/><stop offset=".48" stop-color="#e6eefc" stop-opacity="'+(d*.37)+'"/><stop offset="1" stop-color="#e6eefc" stop-opacity="0"/></radialGradient></defs>'+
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
const images=new Map();
export function wallpaperWeatherImage(value,animate=true){
  if(!value||value.kind==='none')return 'none';
  const w=normalizeWallpaperWeather(value);
  const key=[w.kind,w.density,w.speed,animate].join(':');
  if(images.has(key))return images.get(key);
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 620 540" preserveAspectRatio="xMidYMid slice">'+
    (w.kind==='mist'?mist(w,animate):particles(w,animate))+'</svg>';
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
  const target=scope+' #bg1::after';
  return target+'{content:"";position:absolute;inset:0;pointer-events:none;background:center/cover no-repeat '+live+'}\n'+
    '@media(prefers-reduced-motion:reduce){'+target+'{background-image:'+calm+'}}';
}
