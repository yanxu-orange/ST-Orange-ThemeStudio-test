// Inputs are opaque sRGB hex values. Composite translucent surfaces back to front.
export function blendInk(fg,bg,opacity=1){
  const t=Math.min(1,Math.max(0,opacity));
  const channel=(c,i)=>parseInt(c.slice(i,i+2),16);
  return '#'+[1,3,5].map(i=>Math.round(channel(fg,i)*t+channel(bg,i)*(1-t)).toString(16).padStart(2,'0')).join('');
}

export function inkLuminance(hex){
  const [r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255)
    .map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
  return .2126*r+.7152*g+.0722*b;
}

export function autoInk(background,reference='',role='body'){
  const source=reference||background;
  const rgb=[1,3,5].map(i=>parseInt(source.slice(i,i+2),16));
  const lo=Math.min(...rgb),spread=Math.max(...rgb)-lo;
  const hue=spread?'#'+rgb.map(c=>Math.round(255*(c-lo)/spread).toString(16).padStart(2,'0')).join(''):'#808080';
  const saturation=role==='accent'? .72:role==='muted'? .14:.31;
  const base=blendInk(hue,'#808080',saturation*Math.min(1,spread/16));
  const L=inkLuminance(background),dark=L>.179;
  const end=dark?'#000000':'#ffffff';
  const max=dark?(L+.05)/.05:1.05/(L+.05);
  const target=Math.max(4.5,Math.min(role==='muted'?4.55:role==='accent'?6:9,max*(role==='muted'? .78:role==='accent'? .92:1)));
  function enough(c){
    const v=inkLuminance(c);
    return (dark?(L+.05)/(v+.05):(v+.05)/(L+.05))>=target;
  }
  if(enough(base))return base;
  let a=0,b=1,best=end;
  for(let i=0;i<10;i++){
    const mid=(a+b)/2,trial=blendInk(end,base,mid);
    if(enough(trial)){best=trial;b=mid}else a=mid;
  }
  return best;
}

export const inkFamilies = [
  ['自动推荐',''],['玫瑰','#ba5074'],['藤紫','#8756bd'],['湖蓝','#3971bb'],['松绿','#298170'],['琥珀','#a96524']
];
