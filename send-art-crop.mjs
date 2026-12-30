import {cropOutputSize,prepareCropSource} from './crop-source.mjs';
import {imageBytes} from './send-icon-assets.mjs';
import {whole,frameAt,fitRatio,resizeFrame} from './crop-geometry.mjs';

export const artCropMarkup=`<dialog class="art-crop" aria-label="裁剪图片">
<div class="crop-board"><img alt="" draggable="false"><div class="crop-guide" role="group" aria-label="裁剪选区"></div>
<output aria-label="裁剪尺寸" aria-live="polite" aria-atomic="true"></output></div>
<div class="crop-actions"><button data-art-crop-cancel>取消</button>
<select aria-label="裁剪比例" data-art-crop-ratio><option value="free">自由比例</option><option value="original">原比例</option>
<option>1:1</option><option>4:5</option><option>3:4</option><option>16:9</option></select>
<button data-art-crop-original>重置</button><button data-art-crop-confirm>确认</button></div>
</dialog>`;
export const cropStyles=`
dialog.art-crop[open]{position:fixed;inset:auto;margin:0;display:grid;grid-template-rows:minmax(0,1fr) 48px;box-sizing:border-box;border:0;padding:0;max-width:none;max-height:none;background:#203044;color:white;overflow:hidden}
.art-crop::backdrop{background:#19243a40}
.crop-board{position:relative;overflow:hidden;touch-action:none;user-select:none;cursor:grab;background:repeating-conic-gradient(#e2e7ef 0 25%,white 0 50%) 0/20px 20px}
.crop-board:active{cursor:grabbing}
.crop-board img,.crop-guide{position:absolute;pointer-events:none;max-width:none;max-height:none}
.crop-guide{box-shadow:0 0 0 200vmax #0f1a30aa,inset 0 0 0 1px white}
.crop-guide:before,.crop-guide:after{content:"";position:absolute;inset:0 33.333%;border-inline:1px solid #ffffffb3;filter:drop-shadow(0 0 1px #142340)}
.crop-guide:after{inset:33.333% 0;border-inline:none;border-block:1px solid #ffffffb3}
.crop-guide i{position:absolute;pointer-events:auto;transform:translate(-50%,-50%);width:32px;height:32px;z-index:2}
.crop-guide i:before{content:"";position:absolute;inset:8px;border:solid white;border-width:var(--handle);filter:drop-shadow(0 1px 2px #112343)}
.crop-guide i:focus-visible{outline:2px solid white;outline-offset:-3px;border-radius:6px;background:#214c87;box-shadow:0 0 0 2px #132842}
.crop-board output{position:absolute;top:5px;left:50%;transform:translateX(-50%);pointer-events:none;white-space:nowrap;font:13px system-ui;color:white;background:#162639cf;border-radius:6px;padding:3px 9px}
.art-crop .crop-actions{display:flex;background:white;align-items:center;justify-content:center;gap:6px;padding:2px}
.art-crop .crop-actions :is(select,button){width:auto;min-width:0;height:42px;padding:0 11px;margin:0;font:14px system-ui;color:#294768;background:white;border:1px solid #d5e0ed;border-radius:7px}
.art-crop .crop-actions button:last-child{background:#416892;color:white}
`;
export function createArtCrop(document,shadow){
  const dialog=shadow.querySelector('dialog.art-crop'),view=document.defaultView;
  const get=s=>dialog.querySelector(s);
  const board=get('.crop-board'),guide=get('.crop-guide'),img=get('img'),ratio=get('select');
  let active,w,h,r,scale,left,top,drag;
  const points=new Map(),edges=new Map();
  const sides={n:'上',e:'右',s:'下',w:'左'};
  // Leave space for the live size above the focused edge and its outline.
  const insetTop=50,insetBottom=18;
  for(const key of ['nw','n','ne','e','se','s','sw','w']){
    const el=document.createElement('i');
    el.dataset.handle=key;
    if(sides[key]){
      const vertical=key==='e'||key==='w';
      el.tabIndex=0;
      el.setAttribute('role','separator');
      el.setAttribute('aria-label','裁剪'+sides[key]+'边缘');
      el.setAttribute('aria-orientation',vertical?'vertical':'horizontal');
      el.onkeydown=event=>nudge(event,key,vertical);
      edges.set(key,el);
    }
    const pos=(a,b)=>key.includes(a)?0:key.includes(b)?100:50;
    el.style.cssText='left:'+pos('w','e')+'%;top:'+pos('n','s')+'%;cursor:'+key+'-resize;--handle:'+
      [...'nesw'].map(c=>key.includes(c)?'3px':'0').join(' ');
    guide.append(el);
  }
  function box(el,x,y,width,height){
    Object.assign(el.style,{left:x+'px',top:y+'px',width:width+'px',height:height+'px'});
  }
  function draw(){
    box(img,left-r.x*scale,top-r.y*scale,w*scale,h*scale);
    box(guide,left,top,r.width*scale,r.height*scale);
    const width=Math.max(1,Math.round(r.width)),height=Math.max(1,Math.round(r.height));
    const size=width+' × '+height+' px';
    if(get('output').textContent!==size)get('output').textContent=size;
    const coordinates={n:r.y,e:r.x+r.width,s:r.y+r.height,w:r.x};
    for(const [key,el] of edges){
      const vertical=key==='e'||key==='w',value=Math.round(coordinates[key]);
      el.setAttribute('aria-valuemax',vertical?w:h);
      el.setAttribute('aria-valuenow',value);
      el.setAttribute('aria-valuetext',(vertical?'距左 ':'距上 ')+value+' 像素');
      el.setAttribute('aria-description','选区宽 '+width+' 像素，高 '+height+' 像素。'+
        (vertical?'左右':'上下')+'方向键微调 1 像素，按住 Shift 微调 10 像素');
    }
  }
  function center(){
    const availableHeight=board.clientHeight-insetTop-insetBottom;
    scale=Math.min((board.clientWidth-48)/r.width,availableHeight/r.height);
    left=(board.clientWidth-r.width*scale)/2;top=insetTop+(availableHeight-r.height*scale)/2;
    draw();
  }
  function layout(){
    if(!dialog.open)return;
    const stage=shadow.querySelector('.preview-stage')?.getBoundingClientRect();
    const dock=shadow.querySelector('[data-art-bar]')?.getBoundingClientRect();
    const use=stage&&stage.width>=300&&stage.height>=230;
    const y=use?Math.max(0,stage.top):0;
    box(dialog,use?stage.left:0,y,use?stage.width:view.innerWidth,
      use?Math.min(view.innerHeight,Math.max(stage.bottom+48,dock?.bottom||0))-y:view.innerHeight);
    center();
  }
  function aspect(){
    if(ratio.value==='free')return 0;
    if(ratio.value==='original')return w/h;
    const [a,b]=ratio.value.split(':');return a/b;
  }
  ratio.onchange=()=>{if(aspect()){r=fitRatio(r,w,h,aspect());center()}};
  function nudge(event,key,vertical){
    if(event.altKey||event.ctrlKey||event.metaKey||event.isComposing||points.size)return;
    const direction=(vertical?{ArrowLeft:-1,ArrowRight:1}:{ArrowUp:-1,ArrowDown:1})[event.key];
    if(!direction)return;
    event.preventDefault();event.stopPropagation();
    const step=direction*(event.shiftKey?10:1),old=r;
    // Use source pixels, even when the selection was zoomed with two fingers.
    r=resizeFrame(old,w,h,key,vertical?step:0,vertical?0:step,aspect(),1);
    left+=(r.x-old.x)*scale;top+=(r.y-old.y)*scale;
    if(left<18||top<insetTop||left+r.width*scale>board.clientWidth-18||
       top+r.height*scale>board.clientHeight-insetBottom||Math.min(r.width,r.height)*scale<42)center();
    else draw();
  }
  function zoom(factor,x,y){
    const f=Math.max(r.width/w,r.height/h,Math.min(factor,r.width/Math.min(1,w),r.height/Math.min(1,h)));
    const width=r.width/f,height=r.height/f;
    x=Math.max(left,Math.min(left+r.width*scale,x));
    y=Math.max(top,Math.min(top+r.height*scale,y));
    r=frameAt(w,h,width,height,r.x+(x-left)/scale*(1-1/f)+width/2,r.y+(y-top)/scale*(1-1/f)+height/2);
    scale*=f;draw();
  }
  board.onwheel=e=>{e.preventDefault();const b=board.getBoundingClientRect();
    zoom(Math.exp(Math.max(-.3,Math.min(.3,-e.deltaY*.002))),e.clientX-b.left,e.clientY-b.top)};
  const distance=()=>{const [a,b]=points.values();return Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY))};
  board.onpointerdown=e=>{
    if(e.button!==0||points.size>=2)return;
    board.setPointerCapture(e.pointerId);points.set(e.pointerId,e);
    drag={key:e.target.dataset.handle,x:e.clientX,y:e.clientY,r,left,top,dist:points.size===2?distance():0};
  };
  board.onpointermove=e=>{
    if(!points.has(e.pointerId)||!drag)return;
    points.set(e.pointerId,e);
    if(points.size===2){
      const [a,b]=points.values(),d=distance(),bounds=board.getBoundingClientRect();
      zoom(d/drag.dist,(a.clientX+b.clientX)/2-bounds.left,(a.clientY+b.clientY)/2-bounds.top);drag.dist=d;return;
    }
    const dx=(e.clientX-drag.x)/scale,dy=(e.clientY-drag.y)/scale,old=drag.r;
    if(drag.key){
      // Bound the moving edges in preview space as well as in source pixels.
      const x0=Math.max(0,old.x+(14-drag.left)/scale);
      const y0=Math.max(0,old.y+(insetTop-drag.top)/scale);
      const x1=Math.min(w,old.x+(board.clientWidth-14-drag.left)/scale);
      const y1=Math.min(h,old.y+(board.clientHeight-insetBottom-drag.top)/scale);
      r=resizeFrame({...old,x:old.x-x0,y:old.y-y0},x1-x0,y1-y0,drag.key,dx,dy,aspect(),42/scale);
      r.x+=x0;r.y+=y0;
      left=drag.left+(r.x-old.x)*scale;top=drag.top+(r.y-old.y)*scale;
    }else r=frameAt(w,h,old.width,old.height,old.x+old.width/2-dx,old.y+old.height/2-dy);
    draw();
  };
  board.onlostpointercapture=board.onpointercancel=board.onpointerup=e=>{
    if(!points.delete(e.pointerId))return;
    const [p]=points.values();drag=p?{x:p.clientX,y:p.clientY,r,left,top}:null;
  };
  function close(value=null){
    if(!active)return;
    const prev=active;active=null;points.clear();drag=null;
    view.removeEventListener('resize',layout);
    dialog.close();img.removeAttribute('src');
    if(prev.url)view.URL.revokeObjectURL(prev.url);
    prev.done?.(value);
  }
  dialog.oncancel=e=>{e.preventDefault();close()};
  get('[data-art-crop-cancel]').onclick=()=>close();
  get('[data-art-crop-original]').onclick=()=>{r=whole(w,h);ratio.value='free';center()};
  get('[data-art-crop-confirm]').onclick=()=>{
    if(!active)return;
    try{
      if(r.width>=w-1e-7&&r.height>=h-1e-7){
        close(active.saved?{image:active.source,ratio:w/h}:null);return;
      }
      const {width,height}=cropOutputSize(r),canvas=document.createElement('canvas');
      canvas.width=width;canvas.height=height;
      canvas.getContext('2d').drawImage(img,r.x,r.y,r.width,r.height,0,0,width,height);
      const image=canvas.toDataURL('image/png');canvas.width=canvas.height=1;
      if(!imageBytes(image))throw Error('超过 16 MiB，请缩小取景');
      close({image,ratio:width/height,crop:{source:active.source,x:r.x/w,y:r.y/h,width:r.width/w,height:r.height/h}});
    }catch(error){get('output').textContent=error.message}
  };
  return {close,async open(source,saved){
    close();const current=active={source,saved};
    try{
      const prepared=await prepareCropSource(source);
      if(active!==current)return null;
      if(prepared.animated)throw Error('动画图片会保留播放，暂不支持裁剪。');
      img.src=current.url=view.URL.createObjectURL(prepared.blob);
      await img.decode();if(active!==current)return null;
      w=img.naturalWidth;h=img.naturalHeight;
      r=saved?{x:saved.x*w,y:saved.y*h,width:saved.width*w,height:saved.height*h}:whole(w,h);
      ratio.value='free';dialog.showModal();layout();view.addEventListener('resize',layout);
      return await new Promise(resolve=>{current.done=resolve});
    }catch(error){if(active!==current)return null;close();throw error}
  }};
}
