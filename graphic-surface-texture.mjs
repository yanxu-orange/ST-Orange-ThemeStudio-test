// Tile content is deterministic. The same SVG is used by the preview and PNG exporter.
const clip=(n,min,max)=>Math.min(max,Math.max(min,n));
const num=n=>Number(n.toFixed(2));
function seeded(seed){
  let state=seed>>>0;
  return ()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296};
}
const p=(x,y,r,color,opacity)=>'<circle cx="'+num(x)+'" cy="'+num(y)+'" r="'+num(r)+'" fill="'+color+'" opacity="'+num(opacity)+'"/>';
const l=(x,y,dx,dy,color,width,opacity)=>'<path d="M'+num(x)+' '+num(y)+'l'+num(dx)+' '+num(dy)+'" stroke="'+color+'" stroke-width="'+num(width)+'" opacity="'+num(opacity)+'"/>';
function makeTiles(pale=false){
  const tiles={};
  for(const [mode,w,h,seed] of [['paper',118,101,51],['fabric',24,24,201],['frost',108,97,118],['glitter',173,149,351]]){
    const rnd=seeded(seed);let shape='';
    if(mode==='paper'){
      for(let i=0;i<420;i++){
        const x=rnd()*w,y=rnd()*h,dx=1.4+rnd()*5.5,dy=(rnd()-.5)*2.4;
        shape+=l(x,y,dx,dy,i%3?'#4a463d':'#fffdf7',.25+rnd()*.45,(pale?.15:.11)+rnd()*(pale?.28:.23));
      }
    } else if(mode==='fabric'){
      for(let y=0;y<h;y+=2.4)for(let x=0;x<w;x+=2.4){
        const even=Math.round(x/2.4+y/2.4)%2===0;
        shape+=even
          ?l(x,y+1,2.1,0,'#fff',.45+rnd()*.19,.18+rnd()*.11)+l(x,y+1.6,2.05,0,'#3f3e38',.36,.23)
          :l(x+1,y,0,2.1,'#fff',.46,.19)+l(x+1.6,y,0,2.05,'#3f3e38',.35,.26+rnd()*.09);
      }
    } else if(mode==='frost'){
      for(let i=0;i<720;i++){
        const x=rnd()*w,y=rnd()*h;
        shape+=p(x,y,.22+rnd()*.72,i%2?(pale?'#655c73':'#5e5a6a'):'#fff',.05+rnd()*(pale&&i%2?.37:.26));
      }
    } else {
      for(let i=0;i<174;i++){
        const x=rnd()*w,y=rnd()*h,t=rnd(),r=.19+Math.pow(rnd(),3)*1.05;
        // A pale surface loses white micro-highlights. Only in that case give
        // some points a warm silver edge rather than increasing every particle.
        const ink=t>.36?(pale&&t>.58?'#9e8870':'#fffbed'):'#61586c';
        shape+=p(x,y,r,ink,.12+rnd()*(pale&&t>.58?.34:t>.36?.79:.26));
        if(t>.92&&r>.69){
          shape+=l(x-r*1.36,y,r*2.7,0,pale?'#93806a':'#fffde9',.26,pale?.3:.47);
          shape+=l(x,y-r*1.2,0,r*2.4,pale?'#93806a':'#fffde9',.27,pale?.29:.45);
        }
      }
    }
    tiles[mode]={w,h,shape};
  }
  return tiles;
}
const tiles=makeTiles(),paleTiles=makeTiles(true);
export function isPaleTextureBase(fill){
  if(typeof fill!=='string'||!/^#[0-9a-f]{6}$/i.test(fill))return false;
  const [r,g,b]=[1,3,5].map(i=>parseInt(fill.slice(i,i+2),16));
  return .2126*r+.7152*g+.0722*b>=205;
}

export function surfaceTextureSvg(settings,w,h,defId,pale=false){
  if(!settings?.strength)return null;
  const power=clip(settings.strength/100,0,1);
  let tile=(pale?paleTiles:tiles)[settings.mode];
  if(settings.mode==='image'&&settings.image){
    const source=settings.image;
    const scale=Math.min(100,Math.max(50,Math.min(w,h)*.43))/Math.max(source.width,source.height);
    const iw=Math.max(1,num(source.width*scale)),ih=Math.max(1,num(source.height*scale));
    tile={w:iw,h:ih,shape:'<image href="'+source.source+'" width="'+iw+'" height="'+ih+'"/>'};
  }
  if(!tile)return null;
  const opacity=num(power*(settings.mode==='paper'?.88:settings.mode==='fabric'?1:settings.mode==='frost'?.82:settings.mode==='image'?1:.91));
  return {
    definition:'<pattern id="'+defId+'" width="'+tile.w+'" height="'+tile.h+'" patternUnits="userSpaceOnUse">'+tile.shape+'</pattern>',
    paint:'<rect width="'+w+'" height="'+h+'" fill="url(#'+defId+')" opacity="'+opacity+'"/>',
  };
}
