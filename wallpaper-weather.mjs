import {jinghaiSnowSvg} from './snow-jinghai.mjs';
export const SNOW_STYLES=Object.freeze({A:'细雪',B:'雪晶'});
import {originalRainSvg} from './rain-original-sample.mjs';

export const WEATHER_KINDS = Object.freeze({none:'无特效',mist:'薄雾',snow:'飘雪',rain:'细雨'});
export const QUICK_WEATHER_KINDS=Object.freeze({...WEATHER_KINDS,windowlight:'窗光缓慢移动',petals:'花瓣飘落'});
export const WEATHER_CONTROLS = Object.freeze({
  density:{min:20,max:100,step:10},
  speed:{min:40,max:160,step:10},
});
export const DEFAULT_PETAL_COLORS=Object.freeze(['#fffefe','#f0bed0']);
export const WEATHER_TOKEN='--huijing-theme-wallpaper-weather';
export const WEATHER_PROPERTY='--huijing-wallpaper-weather-image';
export const WEATHER_TAKEOVER='data-huijing-wallpaper-weather-override';
export const weatherDensityLabel=kind=>kind==='mist'?'浓淡':kind==='windowlight'?'亮度':'密度';

export function normalizeWallpaperWeather(value){
  if(!value||typeof value!=='object'||!Object.hasOwn(QUICK_WEATHER_KINDS,value.kind)||
    Object.keys(value).some(k=>!['kind','density','speed','colors','style','flowerMode','opacity','outline'].includes(k)))throw Error('壁纸特效设置无效。');
  const {kind}=value;
  if(Object.hasOwn(value,'style')&&(kind!=='snow'||!Object.hasOwn(SNOW_STYLES,value.style)))throw Error('雪效款式无效。');
  if(kind!=='petals'&&['flowerMode','opacity','outline'].some(k=>Object.hasOwn(value,k)))throw Error('仅花瓣飘落支持花朵设置。');
  if(kind==='none')return {kind};
  const options={};
  if(kind==='snow'&&value.style==='B')options.style='B';
  for(const [key,{min,max}] of Object.entries(WEATHER_CONTROLS)){
    const x=value[key]??(key==='density'?50:100);
    if(!Number.isInteger(x)||x<min||x>max)throw Error('壁纸特效参数超出范围。');
    options[key]=x;
  }
  if(Object.hasOwn(value,'colors')){
    if(kind!=='petals'||!Array.isArray(value.colors)||value.colors.length!==2||
      !value.colors.every(c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c)))throw Error('花瓣颜色设置无效。');
    const colors=value.colors.map(c=>c.toLowerCase());
    if(colors.some((c,i)=>c!==DEFAULT_PETAL_COLORS[i]))options.colors=colors;
  }
  if(kind==='petals'){
    const {flowerMode='mixed',opacity=100,outline=true}=value;
    if(!['mixed','large','small'].includes(flowerMode)||!Number.isInteger(opacity)||opacity<0||opacity>100||typeof outline!=='boolean')throw Error('花朵样式设置无效。');
    if(flowerMode!=='mixed')options.flowerMode=flowerMode;
    if(opacity!==100)options.opacity=opacity;
    if(!outline)options.outline=false;
  }
  return {kind,...options};
}
export function readWallpaperWeather(raw){
  // An authored chat image with no selected weather still owns the weather plane.
  if(raw==='"none:0:0:chat"')return {weather:{kind:'none'},layer:'chat'};
  const m=/^"(mist|snow|rain|windowlight|petals):(\d{1,3}):(\d{1,3}):(native|chat)(?::(?:(mixed|large|small):(\d{1,3}):([01]):([0-9a-f]{12})|(A|B)))?"$/u.exec(raw??'');
  if(!m)return null;
  try{return {weather:normalizeWallpaperWeather({kind:m[1],density:Number(m[2]),speed:Number(m[3]),
    ...m[9]&&{style:m[9]},...m[5]&&{flowerMode:m[5],opacity:Number(m[6]),outline:m[7]==='1',colors:['#'+m[8].slice(0,6),'#'+m[8].slice(6)]}}),layer:m[4]};}catch{return null;}
}
export function wallpaperWeatherToken(value,layer){
  if(!value||value.kind==='none')return '';
  const w=normalizeWallpaperWeather(value);
  const style=w.kind==='petals'&&(w.flowerMode||w.opacity!==undefined||w.outline===false||w.colors)?
    ':'+[w.flowerMode??'mixed',w.opacity??100,w.outline===false?0:1,(w.colors??DEFAULT_PETAL_COLORS).map(c=>c.slice(1)).join('')].join(':'):'';
  return ':root{'+WEATHER_TOKEN+':"'+w.kind+':'+w.density+':'+w.speed+':'+layer+(w.style==='B'?':B':style)+'";}';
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
  const strength=.18+w.density*.0065, seconds=(4800/w.speed).toFixed(2);
  // A soft pair of slanted panes reads as window light even on flat, dark wallpaper.
  // The separate viewport avoids cropping both panes on tall phone screens.
  return '<svg width="100%" height="100%" viewBox="0 0 400 720" preserveAspectRatio="none">'+
    '<defs><linearGradient id="wl-beam" gradientUnits="userSpaceOnUse" x1="4" y1="0" x2="200" y2="536"><stop stop-color="#f1f5ff" stop-opacity=".87"/><stop offset=".43" stop-color="#d7e5ff" stop-opacity=".62"/><stop offset=".76" stop-color="#dbe9ff" stop-opacity=".28"/><stop offset="1" stop-color="#dbe9ff" stop-opacity="0"/></linearGradient>'+
    '<radialGradient id="wl-ambient" cx="2%" cy="6%" r="67%"><stop stop-color="#dfe9ff" stop-opacity=".34"/><stop offset="1" stop-color="#dfe9ff" stop-opacity="0"/></radialGradient>'+
    '<filter id="wl-soft" x="-.25" y="-.25" width="1.5" height="1.5"><feGaussianBlur stdDeviation="4.4"/></filter></defs>'+
    '<g opacity="'+strength.toFixed(3)+'"><rect width="310" height="550" fill="url(#wl-ambient)"/>'+
      '<g filter="url(#wl-soft)" fill="url(#wl-beam)"><path d="M-54-45 11-46 246 420 219 485 166 466Z"/><path d="M25-47 91-48 320 436 281 487 251 455Z"/><path d="M103-45 112-45 289 290 279 292Z" opacity=".48"/>'+
        (animate?'<animateTransform attributeName="transform" type="translate" values="0 -5;29 13;0 -5" keyTimes="0;.5;1" calcMode="spline" keySplines=".42 0 .58 1;.42 0 .58 1" dur="'+seconds+'s" repeatCount="indefinite"/>':'')+
      '</g></g></svg>';
}
function petals(w,animate){
  const count=3+Math.round((w.density-20)*.225), opacity=Number(((.57+w.density*.0022)*(w.opacity??100)/100).toFixed(5));
  // Five notched petals give the blossom a silhouette even at chat-panel size.
  const petal='M0 1C-2.3-.8-5.7-5.8-4.6-9.1Q-3.8-11.8-1.5-11.7Q-.6-11.7 0-10.1Q.6-11.7 1.5-11.7Q3.8-11.8 4.6-9.1C5.7-5.8 2.3-.8 0 1Z';
  const tones={
    pink:{shades:['#e491b0','#f0bed0','#fff0f4'],edge:'#ac6d91',single:'#aa6e92',heart:'#fff1dd',line:'#ad6b83',detail:'#bd7793'},
    white:{shades:['#d9dfee','#f0f3fa','#fffefe'],edge:'#8791ad',single:'#848eaa',heart:'#fff8e9',line:'#9b8fa7',detail:'#a598af'},
  };
  if(w.colors){
    const blend=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
    for(const [i,k] of ['white','pink'].entries()){
      const c=w.colors[i];
      if(c!==DEFAULT_PETAL_COLORS[i])Object.assign(tones[k],{shades:[blend(c,'#675875',.28),c,blend(c,'#ffffff',.68)],edge:blend(c,'#524463',.48),single:blend(c,'#524463',.46),detail:blend(c,'#524463',.39)});
    }
  }
  const glyphs=Object.entries(tones).map(([key,tone])=>{
    const gradient='<radialGradient id="petal-tone-'+key+'" cx="50%" cy="85%" r="97%"><stop stop-color="'+tone.shades[0]+'"/><stop offset=".56" stop-color="'+tone.shades[1]+'"/><stop offset="1" stop-color="'+tone.shades[2]+'"/></radialGradient>';
    const fill='url(#petal-tone-'+key+')';
    const blossom=Array.from({length:5},(_,i)=>'<path d="'+petal+'" transform="rotate('+(i*72)+')" fill="'+fill+'" stroke="'+tone.edge+'" stroke-width=".48"/>').join('')+
      '<circle r="2.45" fill="'+tone.heart+'" stroke="'+tone.line+'" stroke-width=".57"/><path d="M-1.2-.6L1.1.65M-.65 1.1L.45-1.1" stroke="'+tone.detail+'" stroke-width=".49" stroke-linecap="round"/>';
    const shapes=gradient+'<g id="petal-flower-'+key+'">'+blossom+'</g><path id="petal-single-'+key+'" d="'+petal+'" fill="'+fill+'" stroke="'+tone.single+'" stroke-width=".55"/>';
    return w.outline===false?shapes.replace(/ stroke="[^"]+"/g,' stroke="none"'):shapes;
  }).join('');
  return '<defs>'+glyphs+'</defs>'+
    Array.from({length:count},(_,i)=>{
      const tone=['pink','white','white','pink','white','pink','white'][i%7];
      const flower=w.flowerMode?w.flowerMode==='large':i===2||i===13||i===19;
      const x=[50,26,79][i]??(8+84*((i*.61803399+.33)%1));
      const phase=(.22+i*.61803399)%1;
      const side=i%2===0?1:-1, tilt=side*(12+(i%7)*11),scale=[1,.82,1.12,.94,.72,1.02,.73][i%7];
      const fallTime=(1950+(i%7)*205)/w.speed;
      const rounds=3, dur=(fallTime*rounds).toFixed(3)+'s';
      const begin=(-(((i*7)%rounds)+phase)*fallTime).toFixed(3)+'s';
      // A deterministic gust for each particle and pass keeps reloads stable,
      // without making the same few lanes or drawing all the arcs in sync.
      const noise=(round,salt)=>{
        const v=Math.sin(1.618+i*19.711+round*73.53+salt*11.261)*43758.5453;
        return v-Math.floor(v);
      };
      const horizontal=(start,round,u)=>{
        const phi=noise(round,2)*Math.PI*2, smallPhase=noise(round,3)*Math.PI*2;
        const pull=(noise(round,4)-.5)*(i===0?27:45);
        const sway=(6+noise(round,5)*9)*(i===0?.74:1);
        const wave=(1.05+noise(round,6)*.6)*Math.PI*2;
        const drift=start+pull*(u-.5)+sway*Math.sin(phi+wave*u)+2.7*Math.sin(smallPhase+u*11);
        return Math.max(4,Math.min(96,drift));
      };
      let travel='',fade='',turn='';
      if(animate){
        const data={x:[],y:[],alpha:[],angle:[],times:[]};
        for(let round=0;round<rounds;round++){
          const start=round===0?x:i===0?46+8*noise(round,1):10+80*noise(round,1);
          const yphase=noise(round,7)*Math.PI*2, flutter=11+noise(round,8)*29;
          for(let j=0;j<=14;j++){
            const u=j/14;
            const t=(round+u)/rounds-(j===14&&round<rounds-1?.0001:0);
            data.times.push(t.toFixed(6));
            data.x.push(horizontal(start,round,u).toFixed(2)+'%');
            const y=-5+110*u+(2+noise(round,9)*4)*Math.sin(Math.PI*u)*Math.sin(2*Math.PI*u+yphase);
            data.y.push(y.toFixed(2)+'%');
            data.alpha.push(Math.min(1,u*13,(1-u)*13).toFixed(3));
            data.angle.push((tilt+flutter*Math.sin(yphase+u*(5+noise(round,10)*5))).toFixed(1));
          }
        }
        const spec='" keyTimes="'+data.times.join(';')+'" dur="'+dur+'" begin="'+begin+'" repeatCount="indefinite"/>';
        travel='<animate attributeName="x" values="'+data.x.join(';')+spec+'<animate attributeName="y" values="'+data.y.join(';')+spec;
        fade='<animate attributeName="opacity" values="'+data.alpha.join(';')+spec;
        turn='<animateTransform attributeName="transform" type="rotate" values="'+data.angle.join(';')+spec;
      }
      // Whole blossoms get their own color assignment; the scatter of single
      // petals keeps the existing palette verbatim. When a lone blossom is
      // present, switch color only as a new blossom enters from off-screen.
      const shape=color=>'<use href="#petal-'+(flower?'flower':'single')+'-'+color+'" transform="scale('+scale+')"/>';
      const wholeColor=w.flowerMode==='large'?tone:i===13?'white':'pink';
      const switchColor=(base,values)=>'<g opacity="'+base+'"><animate attributeName="opacity" calcMode="discrete" keyTimes="0;.5;1" values="'+values+
        '" dur="'+(fallTime*2).toFixed(3)+'s" begin="'+begin+'" repeatCount="indefinite"/>'+shape(base?'pink':'white')+'</g>';
      const glyph=!flower?shape(tone):!w.flowerMode&&count<14&&animate?
        switchColor(1,'1;0;1')+switchColor(0,'0;1;0'):shape(wholeColor);
      return '<svg x="'+x.toFixed(2)+'%" y="'+(8+phase*84).toFixed(2)+'%" overflow="visible">'+travel+'<g>'+fade+'<g opacity="'+opacity+'" transform="rotate('+tilt+')">'+turn+glyph+'</g></g></svg>';
    }).join('');
}
const images=new Map();
export function wallpaperWeatherImage(value,animate=true){
  if(!value||value.kind==='none')return 'none';
  const w=normalizeWallpaperWeather(value);
  const key=[w.kind,w.density,w.speed,w.style,animate,w.flowerMode,w.opacity,w.outline,...w.colors??[]].join(':');
  if(images.has(key))return images.get(key);
  const geometry=(w.kind==='petals'||w.kind==='windowlight')?'':w.kind==='rain'?' viewBox="0 0 720 900" preserveAspectRatio="xMidYMid slice"':' viewBox="0 0 620 540" preserveAspectRatio="xMidYMid slice"';
  const svg=w.kind==='snow'&&w.style==='B'?jinghaiSnowSvg(w,animate):'<svg xmlns="http://www.w3.org/2000/svg"'+geometry+'>'+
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
