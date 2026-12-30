// Keep the tavern's native controls inside the visible part of the stage.
export function previewPan(shadow,refresh,canPan,touch) {
  const toggle=shadow.querySelector('[data-preview-pan]');
  const surface=toggle.ownerDocument.createElement('div');
  surface.style.cssText='position:fixed;z-index:10022;touch-action:none;cursor:grab;pointer-events:auto';
  surface.hidden=true;
  shadow.append(surface);
  let enabled=false, held=false, drag, x=.5,y=0;
  const clamp=n=>Math.max(0,Math.min(1,n));
  const points=new Map();
  let frame,origin,pinching=false;
  function sample(){
    const [a,b=a]=points.values();
    return {cx:(a.x+b.x)/2-frame.left,cy:(a.y+b.y)/2-frame.top,d:Math.hypot(a.x-b.x,a.y-b.y)};
  }
  function checkpoint(){
    const {cx,cy,d}=sample();
    origin={d,scale:1+dx/frame.width,u:(cx+x*dx)/(frame.width+dx),v:(cy+y*dy)/(frame.height+dy)};
  }
  function reset(){
    x=.5;y=0;held=false;enabled=false;surface.hidden=true;
    stopDrag();
    toggle.setAttribute('aria-pressed','false');
  }
  const view=toggle.ownerDocument.defaultView;
  function stopDrag(){
    pinching=false;
    for(const id of points.keys())if(surface.hasPointerCapture(id))surface.releasePointerCapture(id);
    if(drag && surface.hasPointerCapture(drag.id))surface.releasePointerCapture(drag.id);
    points.clear();
    drag=null;
    surface.style.cursor='grab';
  }
  function release(){
    stopDrag();
    if(!held)return;
    held=false;
    refresh();
  }
  view.addEventListener('keydown',e=>{
    if(e.code!=='Space'||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||e.defaultPrevented)return;
    if(held){e.preventDefault();return}
    if(e.repeat||toggle.disabled||enabled||!canPan()||!toggle.getClientRects().length)return;
    const target=e.composedPath()[0];
    if(target.isContentEditable||target.closest?.('input,textarea,select,[role=textbox]')||
      shadow.querySelector('dialog[open],:popover-open')||view.document.querySelector('dialog[open],:popover-open'))return;
    if(target.closest?.('button,a')&&!shadow.querySelector('.preview-stage:hover')&&
       !view.document.querySelector('#sheld:hover,#top-settings-holder:hover,iframe[data-huijing-phone-frame]:hover'))return;
    e.preventDefault();
    held=true;
    refresh();
  },true);
  view.addEventListener('keyup',e=>{if(e.code==='Space'&&held)release()},true);
  view.addEventListener('blur',release);
  toggle.onclick=()=>{stopDrag();enabled=!enabled;refresh()};
  surface.onpointerdown=e=>{
    if(e.button!==0||drag)return;
    e.preventDefault();
    if(points.size>=2)return;
    surface.setPointerCapture(e.pointerId);
    if(touch.active()){
      points.set(e.pointerId,{x:e.clientX,y:e.clientY});
      checkpoint();
      return;
    }
    drag={id:e.pointerId,left:e.clientX,top:e.clientY,x,y};
    surface.style.cursor='grabbing';
  };
  surface.onpointerup=surface.onpointercancel=surface.onlostpointercapture=e=>{
    if(points.delete(e.pointerId)){
      if(points.size)checkpoint();
      else if(pinching){pinching=false;refresh()}
    }
    if(e.pointerId===drag?.id)stopDrag();
  };
  let dx,dy;
  surface.onpointermove=e=>{
    if(points.has(e.pointerId)){
      points.set(e.pointerId,{x:e.clientX,y:e.clientY});
      const {cx,cy,d}=sample();
      const scale=Math.min(4,Math.max(1,origin.scale*(origin.d>0?d/origin.d:1)));
      // Keep the content under the pinch midpoint fixed while scaling.
      if(scale>1){
        x=clamp((origin.u*scale-cx/frame.width)/(scale-1));
        y=clamp((origin.v*scale-cy/frame.height)/(scale-1));
      }
      touch.zoom(scale);
      refresh();
      return;
    }
    if(!drag||drag.id!==e.pointerId)return;
    x=clamp(drag.x-(e.clientX-drag.left)/dx);
    y=clamp(drag.y-(e.clientY-drag.top)/dy);
    refresh();
  };
  function rect(bounds,targetWidth){
    const {left,top,width,height}=bounds;
    dx=targetWidth-width;
    frame=bounds;
    toggle.disabled=(!touch.active()&&dx<1)||width<=0||height<=0;
    if(toggle.disabled){reset();return {left,top,width,height}}
    dy=height*dx/width;
    toggle.setAttribute('aria-pressed',String(enabled||held));
    surface.hidden=!(enabled||held||pinching);
    if(!surface.hidden)Object.assign(surface.style,{left:left+'px',top:top+'px',width:width+'px',height:height+'px'});
    if(dx===0)return {left,top,width,height};
    return {left:left-x*dx,top:top-y*dy,width:width+dx,height:height+dy,viewport:bounds};
  }
  // The first touch started on an image. Hand both pointers to the same
  // viewport zoom used by the pan tool; leave the user's tool choice intact.
  function pinch(first,second){
    if(!frame||!touch.active()||toggle.disabled||points.size||drag)return;
    const inside=e=>e.clientX>=frame.left&&e.clientX<=frame.left+frame.width&&
      e.clientY>=frame.top&&e.clientY<=frame.top+frame.height;
    if(!inside(first)||!inside(second))return;
    pinching=true;
    for(const e of [first,second]){
      surface.setPointerCapture(e.pointerId);
      points.set(e.pointerId,{x:e.clientX,y:e.clientY});
    }
    checkpoint();
    refresh();
  }
  return {reset,rect,pinch,get active(){return enabled||held||pinching;}};
}
