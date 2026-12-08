// A local UI preference only. Launcher position is never included in theme data.
export const LAUNCHER_POSITION_KEY='huijing.workbench.v2.topbar-island.position';
const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
export function installLauncherDrag({launcher,handle=launcher,storage,key=LAUNCHER_POSITION_KEY,defaultPosition={side:'right',y:1},defaultTop,region,onPosition,onDragStart,touchTap=false}={}){
 const doc=launcher.ownerDocument,win=doc.defaultView;
 if(storage===undefined){try{storage=win?.localStorage||globalThis.localStorage;}catch{storage=null;}}
 let position=defaultPosition,hasOverride=false,gesture=null,suppressUntil=0,lastPlacement='';
 try{const saved=JSON.parse(storage?.getItem(key)||'null');if(saved&&['left','right'].includes(saved.side)&&Number.isFinite(saved.y)){position={side:saved.side,y:clamp(saved.y,0,1)};hasOverride=true;}}catch{}
 function bounds(){
  const vv=win?.visualViewport,rect=launcher.getBoundingClientRect(),width=rect.width||52,height=rect.height||44;
  const x=Math.max(0,vv?.offsetLeft||0),y=Math.max(0,vv?.offsetTop||0),vw=vv?.width||win?.innerWidth||1200,vh=vv?.height||win?.innerHeight||800;
  const css=win?.getComputedStyle?.(launcher),safe=edge=>Math.max(0,parseFloat(css?.getPropertyValue?.('--launcher-safe-'+edge))||0);
  const area=region?.(),left=Math.max(x+safe('left'),area?.left??x)+8,top=Math.max(y+safe('top'),area?.top??y)+8;
  return {left,top,right:Math.max(left,Math.min(x+vw-safe('right'),area?.right??x+vw)-width-8),bottom:Math.max(top,Math.min(y+vh-safe('bottom'),area?.bottom??y+vh)-height-8),width,height};
 }
 function place(x,y,b){
  x=Math.round(x*1000)/1000;y=Math.round(y*1000)/1000;
  for(const [property,value]of Object.entries({left:x+'px',top:y+'px',right:'auto',bottom:'auto'}))if(launcher.style[property]!==value)launcher.style[property]=value;
  if(onPosition){const next={left:x,top:y,width:b.width,height:b.height,area:{left:b.left,top:b.top,right:b.right+b.width,bottom:b.bottom+b.height}},key=JSON.stringify(next);if(key!==lastPlacement){lastPlacement=key;onPosition(next);}}
 }
 function sync(){
  if(gesture?.moved||(gesture&&defaultTop))return;
  const b=bounds(),left=position.side==='left'?b.left:b.right,top=b.top+(b.bottom-b.top)*position.y;
  const adjusted=hasOverride?undefined:defaultTop?.({left,top,width:b.width,height:b.height});
  place(left,Number.isFinite(adjusted)?clamp(adjusted,b.top,b.bottom):top,b);
 }
 function finish(cancelled=false){
  if(!gesture)return;const g=gesture;gesture=null;launcher.removeAttribute('data-dragging');
  if(g.moved){suppressUntil=Date.now()+700;if(!cancelled){const b=bounds();position={side:g.x<(b.left+b.right)/2?'left':'right',y:b.bottom===b.top?0:clamp((g.y-b.top)/(b.bottom-b.top),0,1)};hasOverride=true;try{storage?.setItem(key,JSON.stringify(position));}catch{}}}
  if(handle===launcher||g.moved)try{handle.releasePointerCapture?.(g.id);}catch{}
  sync();
 }
 const down=e=>{
  if(gesture||handle.disabled||e.isPrimary===false||(e.button!=null&&e.button!==0))return;
  suppressUntil=0;const rect=launcher.getBoundingClientRect();gesture={id:e.pointerId,startX:e.clientX,startY:e.clientY,left:parseFloat(launcher.style.left)||rect.left||0,top:parseFloat(launcher.style.top)||rect.top||0,moved:false};
  if(handle===launcher)try{handle.setPointerCapture?.(e.pointerId);}catch{}
 };
 const move=e=>{
  const g=gesture;if(!g||e.pointerId!==g.id)return;const dx=e.clientX-g.startX,dy=e.clientY-g.startY;if(!g.moved&&Math.hypot(dx,dy)<7)return;
  if(!g.moved){if(handle!==launcher)try{handle.setPointerCapture?.(e.pointerId);}catch{}onDragStart?.();}g.moved=true;launcher.dataset.dragging='true';const b=bounds();g.x=clamp(g.left+dx,b.left,b.right);g.y=clamp(g.top+dy,b.top,b.bottom);place(g.x,g.y,b);e.preventDefault();
 };
 const up=e=>{
  const g=gesture;if(!g||e.pointerId!==g.id)return;
  // Mobile WebViews may drop the compatibility click after a moved touch.
  // Treat only a completed, still touch on the handle as a tap.
  const box=handle.getBoundingClientRect();
  const tap=touchTap&&e.pointerType==='touch'&&!handle.disabled&&!g.moved&&
    Math.hypot(e.clientX-g.startX,e.clientY-g.startY)<7&&
    e.clientX>=box.left&&e.clientX<=box.right&&e.clientY>=box.top&&e.clientY<=box.bottom;
  finish();
  if(tap){suppressUntil=Date.now()+700;handle.click();}
 },cancel=e=>{if(e.pointerId===gesture?.id)finish(true);},blur=()=>finish(true),resize=()=>{finish(true);sync();};
 // Capture before the launcher opens the workbench. Keyboard clicks remain valid.
 const click=e=>{if(suppressUntil&&Date.now()<=suppressUntil&&e.detail!==0){suppressUntil=0;e.preventDefault();e.stopImmediatePropagation();}};
 handle.addEventListener('pointerdown',down);handle.addEventListener('click',click,true);handle.addEventListener('lostpointercapture',cancel);
 doc.addEventListener('pointermove',move,{passive:false});doc.addEventListener('pointerup',up);doc.addEventListener('pointercancel',cancel);win?.addEventListener?.('blur',blur);win?.addEventListener?.('resize',resize);
 for(const type of ['resize','scroll'])win?.visualViewport?.addEventListener?.(type,resize);
 sync();
 return {sync,setDefault(next){defaultPosition=next;if(!hasOverride){position=next;if(!gesture)sync();}},reset(){finish(true);hasOverride=false;position=defaultPosition;try{storage?.removeItem(key);}catch{}sync();},destroy(){finish(true);handle.removeEventListener('pointerdown',down);handle.removeEventListener('click',click,true);handle.removeEventListener('lostpointercapture',cancel);doc.removeEventListener('pointermove',move);doc.removeEventListener('pointerup',up);doc.removeEventListener('pointercancel',cancel);win?.removeEventListener?.('blur',blur);win?.removeEventListener?.('resize',resize);for(const type of ['resize','scroll'])win?.visualViewport?.removeEventListener?.(type,resize);}};
}

