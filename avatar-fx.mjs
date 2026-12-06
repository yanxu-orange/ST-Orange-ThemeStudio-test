export const AVATAR_FX = Object.freeze({sparkle:'星芒闪烁',breathe:'呼吸光',sweep:'偶尔扫光',snow:'轻量飘雪',float:'漂浮光点'});
export const AVATAR_FX_RANGES = Object.freeze({size:[50,200],strength:[25,200],density:[3,12],speed:[50,200]});
const PARTICLE_X = [12,72,34,88,51,23,63,42,80,8,57,95];
const PARTICLE_Y = [16,46,78,24,60,38,87,8,69,56,32,93];
const SNOWFLAKE = [[45,0],[55,0],[55,35],[85,15],[92,25],[62,45],[100,45],[100,55],[62,55],[92,75],[85,85],[55,65],[55,100],[45,100],[45,65],[15,85],[8,75],[38,55],[0,55],[0,45],[38,45],[8,25],[15,15],[45,35]];
const snowflakeClip = 'polygon('+SNOWFLAKE.map(([x,y])=>`${x}% ${y}%`).join(',')+')';
export const particleFx=fx=>fx?.kind==='snow'||fx?.kind==='float';
export const avatarFxParts=fx=>particleFx(fx)?fx.density??6:3;
export function syncAvatarFxParts(root,document,fx){
 const count=avatarFxParts(fx);while(root.children.length>count)root.lastElementChild.remove();
 while(root.children.length<count){const part=document.createElement('span'),i=root.children.length;part.style.cssText=`--otl-p-x:${PARTICLE_X[i]};--otl-p-y:${PARTICLE_Y[i]};--otl-p-duration:${11+(i%5)*1.7};--otl-p-delay:${-2.1-i*2.73};--otl-p-drift:${i%2?1:-1};`;root.append(part);}
}
export function validateAvatarFx(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || Object.entries(value).some(([key,item])=>{
    if (key === 'kind') return typeof item !== 'string' || !Object.hasOwn(AVATAR_FX,item);
    if (key === 'motion') return typeof item !== 'boolean';
    if (key === 'color') return typeof item !== 'string' || !/^#[a-f0-9]{6}$/iu.test(item);
    const range = AVATAR_FX_RANGES[key];
    return !Object.hasOwn(AVATAR_FX_RANGES,key) || !Number.isFinite(item) || item < range[0] || item > range[1] ||
      key === 'density' && !Number.isInteger(item);
  })) throw Error('头像特效设置无效。');
  return {...value};
}
export function avatarFxTuning(fx){return {size:(fx.size??100)/100,strength:(fx.strength??100)/100};}
// The same static tile is reused by all live avatars with this recipe.
export function avatarSnowTile(fx){
 const {size}=avatarFxTuning(fx);
 const flake=`<polygon points="${SNOWFLAKE.map(point=>point.join(',')).join(' ')}"/>`;
 const dot='<circle cx="50" cy="50" r="50"/>';
 const particles=Array.from({length:avatarFxParts(fx)},(_,i)=>{
  const isFlake=i%2===0,pct=Number(((isFlake?3.5:1.9)*size).toFixed(4));
  const limit=Number(((isFlake?10:5.5)*size).toFixed(4));
  const width=`clamp(${isFlake?3:2}px,${pct}%,${limit}px)`;
  return `<svg x="${PARTICLE_X[i]}%" y="${PARTICLE_Y[i]}%" width="${pct}%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="xMinYMin meet" style="width:${width}">${isFlake?flake:dot}</svg>`;
 });
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" fill="${fx.color}">${particles.join('')}</svg>`;
 return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
// Shared once by the live stylesheet. Animation never changes layout or paint filters.
export const AVATAR_FX_CSS=`
[data-huijing-v2-avatar-fx]{pointer-events:none!important;position:absolute!important;inset:0!important;box-sizing:border-box!important;overflow:hidden!important;z-index:1!important;isolation:isolate;transition:none!important}
[data-huijing-v2-avatar-fx]>span{position:absolute;display:none;pointer-events:none;animation-play-state:paused!important}
[data-huijing-v2-avatar-fx][data-fx-kind=sparkle]>span{display:block;width:calc(9% * var(--huijing-v2-fx-size,1));aspect-ratio:1;max-width:calc(20px * var(--huijing-v2-fx-size,1));min-width:calc(4px * var(--huijing-v2-fx-size,1));background:currentColor;clip-path:polygon(50% 0,60% 38%,100% 50%,60% 62%,50% 100%,40% 62%,0 50%,40% 38%);opacity:min(.95,calc(.55 * var(--huijing-v2-fx-strength,1)));transform:scale(.8);animation:huijing-v2-fx-star 5s ease-in-out infinite}
[data-huijing-v2-avatar-fx][data-fx-kind=sparkle]>span:nth-child(1){left:23%;top:17%}
[data-huijing-v2-avatar-fx][data-fx-kind=sparkle]>span:nth-child(2){left:70%;top:40%;animation-delay:-1.7s;width:calc(6% * var(--huijing-v2-fx-size,1))}
[data-huijing-v2-avatar-fx][data-fx-kind=sparkle]>span:nth-child(3){left:34%;top:77%;animation-delay:-3.4s;width:calc(5% * var(--huijing-v2-fx-size,1))}
[data-huijing-v2-avatar-fx][data-fx-kind=breathe]>span:first-child{display:block;inset:0;background:radial-gradient(ellipse at 50% 40%,currentColor,transparent calc(72% * var(--huijing-v2-fx-size,1)));opacity:min(.95,calc(.16 * var(--huijing-v2-fx-strength,1)));transform:scale(1);animation:huijing-v2-fx-breathe 6s ease-in-out infinite}
[data-huijing-v2-avatar-fx][data-fx-kind=sweep]>span:first-child{display:block;left:-65%;top:-30%;height:160%;width:calc(52% * var(--huijing-v2-fx-size,1));background:linear-gradient(105deg,transparent,currentColor,transparent);opacity:min(.95,calc(.12 * var(--huijing-v2-fx-strength,1)));transform:translateX(calc(190% / var(--huijing-v2-fx-size,1) - 50%));animation:huijing-v2-fx-sweep 9s ease-in-out infinite}
[data-huijing-v2-avatar-fx]:is([data-fx-kind=snow],[data-fx-kind=float])>span{display:block;left:calc(var(--otl-p-x) * 1%);top:calc(var(--otl-p-y) * 1%);width:clamp(3px,calc(3.5% * var(--huijing-v2-fx-size,1)),calc(10px * var(--huijing-v2-fx-size,1)));aspect-ratio:1;background:currentColor;opacity:min(.95,calc(.7 * var(--huijing-v2-fx-strength,1)));animation:none;transform:none}
[data-huijing-v2-avatar-fx][data-fx-kind=snow]>span:nth-child(odd){clip-path:${snowflakeClip}}
[data-huijing-v2-avatar-fx][data-fx-kind=snow]>span:nth-child(even){border-radius:50%;width:clamp(2px,calc(1.9% * var(--huijing-v2-fx-size,1)),calc(5.5px * var(--huijing-v2-fx-size,1)))}
[data-huijing-v2-avatar-fx][data-fx-kind=float]>span{border-radius:50%;background:radial-gradient(circle,currentColor 0 15%,transparent 72%);width:clamp(4px,calc(5% * var(--huijing-v2-fx-size,1)),calc(16px * var(--huijing-v2-fx-size,1)))}
[data-huijing-v2-avatar-fx]:is([data-fx-kind=snow],[data-fx-kind=float])[data-fx-motion=true]>span{top:0;animation:huijing-v2-fx-snow calc(var(--otl-p-duration) * 1s / var(--huijing-v2-fx-speed,1)) linear infinite;animation-delay:calc(var(--otl-p-delay) * 1s / var(--huijing-v2-fx-speed,1))}
[data-huijing-v2-avatar-fx][data-fx-kind=float][data-fx-motion=true]>span{top:100%;animation-name:huijing-v2-fx-float;animation-timing-function:ease-in-out}
[data-huijing-v2-avatar-fx][data-fx-play=true]>span{animation-play-state:running!important}
[data-huijing-v2-avatar-fx][data-fx-motion=false]>span{animation:none!important}
@keyframes huijing-v2-fx-star{0%,100%{opacity:min(.95,calc(.18 * var(--huijing-v2-fx-strength,1)));transform:scale(.65)}45%{opacity:min(.95,calc(.8 * var(--huijing-v2-fx-strength,1)));transform:scale(1)}}
@keyframes huijing-v2-fx-breathe{0%,100%{opacity:min(.95,calc(.08 * var(--huijing-v2-fx-strength,1)));transform:scale(.98)}50%{opacity:min(.95,calc(.24 * var(--huijing-v2-fx-strength,1)));transform:scale(1.04)}}
@keyframes huijing-v2-fx-sweep{0%,72%{opacity:0;transform:translateX(calc(-80% / var(--huijing-v2-fx-size,1)))}78%{opacity:min(.95,calc(.26 * var(--huijing-v2-fx-strength,1)))}94%,100%{opacity:0;transform:translateX(calc(390% / var(--huijing-v2-fx-size,1)))}}
@keyframes huijing-v2-fx-snow{0%{opacity:0;transform:translate3d(0,calc(var(--huijing-v2-fx-height) * -.12),0)}12%,85%{opacity:min(.95,calc(.7 * var(--huijing-v2-fx-strength,1)))}100%{opacity:0;transform:translate3d(calc(var(--otl-p-drift) * 15px),calc(var(--huijing-v2-fx-height) * 1.08),0)}}
@keyframes huijing-v2-fx-float{0%{opacity:0;transform:translate3d(0,0,0) scale(.7)}15%,70%{opacity:min(.9,calc(.6 * var(--huijing-v2-fx-strength,1)))}100%{opacity:0;transform:translate3d(calc(var(--otl-p-drift) * 18px),calc(var(--huijing-v2-fx-height) * -.9),0) scale(1.1)}}
@media(prefers-reduced-motion:no-preference){
[data-huijing-v2-avatar-fx][data-fx-kind=snow][data-fx-motion=true]>span{display:none;animation:none!important}
[data-huijing-v2-avatar-fx][data-fx-kind=snow][data-fx-motion=true]::after{content:"";position:absolute;inset:-100% 0 auto;height:200%;background:var(--huijing-v2-fx-snow-tile) 0 0/100% 50% repeat-y;opacity:min(.95,calc(.7 * var(--huijing-v2-fx-strength,1)));animation:huijing-v2-fx-snow-tile calc(14.4s / var(--huijing-v2-fx-speed,1)) linear infinite paused}
[data-huijing-v2-avatar-fx][data-fx-kind=snow][data-fx-motion=true][data-fx-play=true]::after{animation-play-state:running}
}
@keyframes huijing-v2-fx-snow-tile{to{transform:translateY(50%)}}
@media(prefers-reduced-motion:reduce){[data-huijing-v2-avatar-fx]>span{animation:none!important}}
@media(prefers-reduced-motion:reduce){[data-huijing-v2-avatar-fx]:is([data-fx-kind=snow],[data-fx-kind=float])>span{top:calc(var(--otl-p-y) * 1%)!important;transform:none!important}}
body.documentstyle [data-huijing-v2-avatar-fx],body.hideChatAvatars [data-huijing-v2-avatar-fx],[data-otl-live-avatar-hidden=true] [data-huijing-v2-avatar-fx]{display:none!important}
`;
export function showAvatarFx(root,document,fx,height) {
  const {size,strength} = avatarFxTuning(fx);
  root.dataset.fxKind = fx.kind;
  root.dataset.fxMotion = String(fx.motion);
  root.style.color = fx.color;
  root.style.setProperty('--huijing-v2-fx-size',size);
  root.style.setProperty('--huijing-v2-fx-strength',strength);
  root.style.setProperty('--huijing-v2-fx-height',height+'px');
  root.style.setProperty('--huijing-v2-fx-speed',(fx.speed ?? 100)/100);
  if (fx.kind === 'snow' && fx.motion) root.style.setProperty('--huijing-v2-fx-snow-tile',avatarSnowTile(fx));
  else root.style.removeProperty('--huijing-v2-fx-snow-tile');
  syncAvatarFxParts(root,document,fx);
}
