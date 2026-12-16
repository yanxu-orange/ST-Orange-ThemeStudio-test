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
// Distinct planes move at different speeds; each streak tapers and fades into the background.
function rain(w,animate){
  const random=(i,salt)=>{
    let x=Math.imul(i+1,0x9e3779b1)^Math.imul(salt+11,0x85ebca6b);
    x=Math.imul(x^(x>>>16),0x7feb352d);x=Math.imul(x^(x>>>15),0x846ca68b);
    return ((x^(x>>>16))>>>0)/4294967296;
  };
  const tile=320,rate=100/w.speed;
  const planes=[
    {count:.44,min:12,span:26,width:.54,alpha:.37,time:2.75},
    {count:.31,min:21,span:41,width:.84,alpha:.57,time:1.74},
    {count:.12,min:37,span:54,width:1.28,alpha:.72,time:1.20},
  ];
  let defs='<linearGradient id="trail" x1="0%" y1="0%" x2="0%" y2="100%"><stop stop-color="#a4c6e2" stop-opacity="0"/><stop offset=".56" stop-color="#c2d9ed" stop-opacity=".34"/><stop offset=".88" stop-color="#e4f1f9" stop-opacity=".92"/><stop offset="1" stop-color="#f0f9ff" stop-opacity=".52"/></linearGradient>', layers='';
  planes.forEach(({count,min,span,width,alpha,time},depth)=>{
    const id='rain'+depth;
    defs+='<pattern id="'+id+'" patternUnits="userSpaceOnUse" width="'+tile+'" height="'+tile+'">';
    for(let i=0,n=Math.round(w.density*count);i<n;i++){
      const x=random(i,3+depth*13)*tile,y=random(i,16+depth*13)*tile;
      const len=min+random(i,39+depth*13)*span, half=width*(.35+random(i,67)*.65);
      const opacity=((.42+random(i,98)*.58)*alpha).toFixed(2);
      const trail='<path d="M0 0Q'+half.toFixed(2)+' '+(len*.64).toFixed(1)+' '+half.toFixed(2)+' '+(len*.89).toFixed(1)+'Q0 '+len.toFixed(1)+' '+(-half).toFixed(2)+' '+(len*.9).toFixed(1)+'Q'+(-half*.65).toFixed(2)+' '+(len*.51).toFixed(1)+' 0 0Z" fill="url(#trail)" opacity="'+opacity+'"/>';
      const at=(xp,yp)=>'<g transform="translate('+xp.toFixed(1)+' '+yp.toFixed(1)+')">'+trail+'</g>';
      defs+=at(x,y);
      if(y+len>tile)defs+=at(x,y-tile);
      if(x<half)defs+=at(x+tile,y)+(y+len>tile?at(x+tile,y-tile):'');
      if(x>tile-half)defs+=at(x-tile,y)+(y+len>tile?at(x-tile,y-tile):'');
    }
    defs+='</pattern>';
    layers+='<g transform="skewX('+[-9,-11,-13][depth]+')"><g><rect x="-320" y="-640" width="1600" height="1580" fill="url(#'+id+')"/>'+motion('0 0','0 '+tile,time*rate,animate)+'</g></g>';
  });
  return '<defs>'+defs+'</defs>'+layers;
}
function windowlight(w,animate){
  return '<defs><radialGradient id="window"><stop stop-color="#f8fcff" stop-opacity="'+(w.density*.0044)+'"/><stop offset="1" stop-color="#f8fcff" stop-opacity="0"/></radialGradient><radialGradient id="shade"><stop stop-color="#697d9b" stop-opacity="'+(w.density*.0025)+'"/><stop offset="1" stop-color="#697d9b" stop-opacity="0"/></radialGradient></defs>'+
    '<g><ellipse cx="84" cy="110" rx="290" ry="400" transform="rotate(-28 84 110)" fill="url(#window)"/><ellipse cx="600" cy="405" rx="360" ry="340" fill="url(#shade)"/>'+
    (animate?'<animateTransform attributeName="transform" type="translate" values="-28 -16;85 15;-28 -16" keyTimes="0;.5;1" calcMode="spline" keySplines=".42 0 .58 1;.42 0 .58 1" dur="'+(4800/w.speed).toFixed(2)+'s" repeatCount="indefinite"/>':'')+'</g>';
}
function petals(w,animate){
  const count=Math.round(2+w.density*.05);
  return Array.from({length:count},(_,i)=>{
    const x=i%2===0?8+(i%4)*5:92-(i%4)*5, y=11+i*10.5, sec=(2600+i*240)/w.speed;
    return '<svg x="'+x+'%" y="'+y+'%" overflow="visible"><g><path d="M-4 0Q-1-8 5-4Q7 0 1 5Q-4 4-4 0Z" fill="#d6a6bd" opacity="'+(.34+w.density*.002)+'"/>'+
      (animate?'<animateTransform attributeName="transform" type="translate" values="0 -64;18 -13;-9 36;9 82" dur="'+sec.toFixed(2)+'s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.22;.79;1" dur="'+sec.toFixed(2)+'s" repeatCount="indefinite"/>':'')+'</g></svg>';
  }).join('');
}
const images=new Map();
export function wallpaperWeatherImage(value,animate=true){
  if(!value||value.kind==='none')return 'none';
  const w=normalizeWallpaperWeather(value);
  const key=[w.kind,w.density,w.speed,animate].join(':');
  if(images.has(key))return images.get(key);
  const geometry=w.kind==='petals'?'':' viewBox="0 0 620 540" preserveAspectRatio="xMidYMid slice"';
  const svg='<svg xmlns="http://www.w3.org/2000/svg"'+geometry+'>'+
    (({mist,windowlight,petals,rain}[w.kind]??particles)(w,animate))+'</svg>';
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
