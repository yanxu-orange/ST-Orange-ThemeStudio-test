import {imageGrip,imageCorner,resizeImageLayer} from './canvas-resize.mjs';
import {offsetLimit,reanchor} from './art-position.mjs';
const columns=['left','centerX','right'];
const rows=['top','centerY','bottom'];
export const ALIGNMENTS = [
  ['左上','上方','右上'],['左侧','居中','右侧'],['左下','下方','右下']
].flatMap((labels,row)=>labels.map((label,col)=>[columns[col]+'-'+rows[row],label]));

export function alignmentDelta(box,region,key) {
  const x = {left:region.left-box.left,centerX:(region.left+region.right-box.left-box.right)/2,right:region.right-box.right};
  const y = {top:region.top-box.top,centerY:(region.top+region.bottom-box.top-box.bottom)/2,bottom:region.bottom-box.bottom};
  const [horizontal,vertical]=key.split('-');
  if(Object.hasOwn(x,horizontal)&&Object.hasOwn(y,vertical))return {x:x[horizontal],y:y[vertical]};
  return Object.hasOwn(x,key) ? {x:x[key],y:0} : Object.hasOwn(y,key) ? {x:0,y:y[key]} : null;
}

// A card is repeated at different heights. Store its chosen corner, not
// the pixel distance to the corner of the currently visible message.
export function cardAlignment(target,key,position) {
  if(target.section!=='cardArt'||target.units?.kind!=='art'||target.members||target.layer.cover||
      !ALIGNMENTS.some(([id])=>id===key))return position;
  const [side,vertical]=key.replace('centerX','center').replace('centerY','center').split('-');
  const {width,height}=target.region, scale=target.units.scale||1;
  const {x,y}=reanchor({...target.layer,...position},side+'/'+vertical,{width:width/scale,height:height/scale});
  return {side,vertical,x:Math.abs(x)<.02?0:x,y:Math.abs(y)<.02?0:y};
}

export function translatedBox(box,x,y) {
  return {left:box.left+x,right:box.right+x,top:box.top+y,bottom:box.bottom+y};
}

export function regionSnap(box,region,threshold=6) {
  const result = {x:0,y:0,lines:[]};
  for (const [axis,keys] of [['x',['left','centerX','right']],['y',['top','centerY','bottom']]]) {
    const closest = keys.map(key=>({key,delta:alignmentDelta(box,region,key)[axis]}))
      .filter(value=>Math.abs(value.delta)<=threshold).sort((a,b)=>Math.abs(a.delta)-Math.abs(b.delta))[0];
    if (closest) { result[axis] = closest.delta;result.lines.push(closest.key); }
  }
  return result;
}

export function storedCanvasPosition(layer,delta,reference,{kind='art',scale=1,limits={x:[-offsetLimit(layer),offsetLimit(layer)],y:[-offsetLimit(layer),offsetLimit(layer)]}}={}) {
  const xFactor = kind === 'words' || layer.offsetUnit === 'percent' ? reference.width/100 : scale;
  const yFactor = kind === 'art' && layer.offsetUnit === 'percent' ? reference.height/100 : scale;
  if (!(xFactor > 0 && yFactor > 0) || !Number.isFinite(delta.x) || !Number.isFinite(delta.y)) return null;
  const round = value=>Math.round(value*10000)/10000;
  const clamp = (value,[min,max])=>Math.min(max,Math.max(min,value));
  const rawX = round(layer.x+delta.x/xFactor);
  const rawY = round(layer.y+delta.y/yFactor);
  const x = clamp(rawX,limits.x), y = clamp(rawY,limits.y);
  return {position:{x,y},limited:{x:x !== rawX,y:y !== rawY}};
}

export function togetherCanvasPositions(members,delta,region,scale=1) {
  const words = members.some(member=>member.kind === 'words');
  if (words && (!(region.width > 0) || !(scale > 0))) return null;
  // Avatar text stores whole percentages and whole design pixels. The other
  // layers must move by the same rendered distance after that rounding.
  const step = region.width/100;
  const distance = words ? {x:Math.round(delta.x/step)*step,y:Math.round(delta.y/scale)*scale} : delta;
  const results = members.map(({layer,kind})=>storedCanvasPosition(layer,distance,region,{
    kind,scale,...kind === 'words' && {limits:{x:[-100,100],y:[-400,400]}},
  }));
  if (results.some(result=>!result)) return null;
  const limited = {x:results.some(result=>result.limited.x),y:results.some(result=>result.limited.y)};
  return {position:limited.x || limited.y ? null : results.map(result=>result.position),limited};
}

export function canvasAlignmentRegion(region,box,notch) {
  if (!notch) return region;
  const {left,right,top,bottom} = region;
  const portraitEdge = left+notch.x;
  return box.right <= portraitEdge ? {left,right:portraitEdge,top,bottom} : {left,right,top,bottom:top+notch.y};
}

export const canvasPositionMarkup = `<fieldset data-canvas-position hidden>
  <legend>素材位置</legend>
  <div class="canvas-position-buttons">${ALIGNMENTS.map(([key,label])=>`<button type="button" data-canvas-align="${key}">${label}</button>`).join('')}</div>
  <button type="button" data-canvas-rail-return hidden>重置位置</button>
  <button type="button" data-canvas-arm hidden>结束整组移动</button>
  <p class="subtle" role="status" data-canvas-position-status></p>
</fieldset>`;

const corners=['nw','ne','sw','se'];
export const canvasPositionOverlay = `
  <button type="button" data-canvas-handle hidden aria-label="拖动选中素材，或用方向键移动"><span aria-hidden="true">✥</span>${corners.map(key=>`<i data-canvas-resize="${key}" aria-hidden="true" hidden></i>`).join('')}</button>
  <div data-canvas-guide="x" aria-hidden="true" hidden></div><div data-canvas-guide="y" aria-hidden="true" hidden></div>`;

export const canvasPositionStyles = `
[data-canvas-position]{border:1px solid #e3e4ef;border-radius:6px;margin:0 0 10px;padding:6px 8px}
[data-canvas-position] legend{padding-inline:5px;font-weight:650}
[data-canvas-position] .canvas-position-buttons{clear:both;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-bottom:6px}
[data-canvas-position][data-rail-position] .canvas-position-buttons{display:none!important}
[data-canvas-position] .canvas-position-buttons button{width:100%;min-width:0;min-height:36px;margin:0}
[data-canvas-position] :is([data-canvas-arm],[data-canvas-rail-return]){width:100%;margin:0}
[data-canvas-position] button{padding:3px 6px;font-size:12px}
[data-canvas-handle][data-group]{background:#edeafb;border-color:#9a8fc3}
[data-canvas-multi-member]{position:fixed;z-index:10019;pointer-events:none;border:1px dashed #7767bb;box-sizing:border-box}
[data-canvas-position-status]:empty{display:none}
[data-canvas-handle]{z-index:10022;position:fixed;width:28px;height:28px;padding:0;color:#2f335b;cursor:move;touch-action:none}
[data-canvas-handle]:not([data-group]){z-index:10020;background:transparent;border:0;border-radius:0;box-shadow:none;opacity:1;color:transparent}
[data-canvas-handle]:not([data-group]) span{display:none}
[data-canvas-handle][data-art-drag]:not([data-group]){outline:2px solid #315e97;outline-offset:1px;box-shadow:0 0 0 4px #fffe;cursor:grab}
[data-canvas-handle][data-art-drag]:active{cursor:grabbing}
[data-canvas-handle][data-resizable]{outline:1px solid #466ab1;outline-offset:0;box-shadow:0 0 0 2px #fffd;overflow:visible}
[data-canvas-resize]{position:absolute;transform:translate(-50%,-50%);width:24px;height:24px;touch-action:none;cursor:nwse-resize}
[data-canvas-resize=ne],[data-canvas-resize=sw]{cursor:nesw-resize}
[data-canvas-resize]::after{content:'';position:absolute;inset:7px;box-sizing:border-box;border:1.5px solid #466ab1;border-radius:3px;background:white;box-shadow:0 1px 2px #20345a40}
[data-canvas-resize]:hover::after,[data-canvas-resize]:active::after{background:#d4e5ff}
@media(pointer:coarse){[data-canvas-resize]{width:32px;height:32px}[data-canvas-resize]::after{inset:10px}}
[data-canvas-handle]:focus-visible{outline:1px solid #7767bb;outline-offset:1px}
[data-canvas-guide]{position:fixed;z-index:10021;background:#7767bb;opacity:.85;pointer-events:none}
`;

export function createCanvasPosition(root,view,actions) {
  const panel = root.querySelector('[data-canvas-position]');
  const toggle = panel.querySelector('[data-canvas-arm]');
  const railReturn = panel.querySelector('[data-canvas-rail-return]');
  const status = panel.querySelector('[data-canvas-position-status]');
  const handle = root.querySelector('[data-canvas-handle]');
  const grips = [...handle.querySelectorAll('[data-canvas-resize]')];
  const guides = [...root.querySelectorAll('[data-canvas-guide]')];
  const align = [...panel.querySelectorAll('[data-canvas-align]')];
  let drag, scheduled, movedFrame, tap, feedback = '';
  const borders=[];
  function markMembers(target){
    for(const border of borders)border.hidden=true;
    if(!target?.multi||actions.panActive?.())return;
    target.members.forEach((member,index)=>{
      let border=borders[index];
      if(!border){
        border=handle.ownerDocument.createElement('div');border.dataset.canvasMultiMember='';
        border.setAttribute('aria-hidden','true');
        root.append(border);borders.push(border);
      }
      const box=member.getRect(member.node),frame=target.frame;
      const left=Math.max(box.left,frame.left),right=Math.min(box.right,frame.right);
      const top=Math.max(box.top,frame.top),bottom=Math.min(box.bottom,frame.bottom);
      if(right<=left||bottom<=top)return;
      Object.assign(border.style,{left:left+'px',top:top+'px',width:(right-left)+'px',height:(bottom-top)+'px'});
      border.hidden=false;
    });
  }
  function clearGuides() { for (const guide of guides) guide.hidden = true; }
  function setStatus(text) { if (status.textContent !== text) status.textContent = text; }
  function placeHandle(target) {
    const rect = target.getRect ?? (node=>node.getBoundingClientRect());
    const frame = target.frame, box = rect(target.node);
    const region = rect(target.visibleSurface);
    const left = Math.max(frame.left,region.left,box.left), right = Math.min(frame.right,region.right,box.right);
    const top = Math.max(frame.top,region.top,box.top), bottom = Math.min(frame.bottom,region.bottom,box.bottom);
    if (!(right > left && bottom > top)) { if (!drag) handle.hidden = true;return; }
    const group = !!target.members&&!target.multi;
    handle.hidden = false;
    handle.toggleAttribute('data-art-drag',!!actions.showArtwork?.(target));
    handle.toggleAttribute('data-group',group);
    Object.assign(handle.style,group ? {
      left:Math.min(frame.right-28,Math.max(frame.left,(left+right)/2-14))+'px',
      top:Math.min(frame.bottom-28,Math.max(frame.top,top-21))+'px',width:'28px',height:'28px'
    } : {left:left+'px',top:top+'px',width:(right-left)+'px',height:(bottom-top)+'px'});
    const grip=imageGrip(target);
    handle.toggleAttribute('data-resizable',!!grip);
    // Clipped images can still be resized from the edge of the visible portion.
    // Keep the centre free for moving even on very small decorations.
    const placed=[];
    for(const control of grips){
      control.hidden=true;
      if(!grip)continue;
      const corner=imageCorner(grip,control.dataset.canvasResize);
      let x=Math.min(right,Math.max(left,(box.left+box.right)/2+corner.x));
      let y=Math.min(bottom,Math.max(top,(box.top+box.bottom)/2+corner.y));
      if(Math.min(right-left,bottom-top)<42){
        if(control.dataset.canvasResize!=='se')continue;
        const cx=(left+right)/2,cy=(top+bottom)/2;
        if(Math.max(Math.abs(cx-x),Math.abs(cy-y))<22){
          x=cx+(cx+22>frame.right-6?-22:22);
          y=cy+(cy+22>frame.bottom-6?-22:22);
        }
      }
      x=Math.max(6,Math.min(view.innerWidth-6,x));
      y=Math.max(frame.top+6,Math.min(frame.bottom-6,y));
      if(placed.some(pt=>Math.hypot(pt.x-x,pt.y-y)<32))continue;
      placed.push({x,y});
      control.style.left=x-left+'px';
      control.style.top=y-top+'px';
      control.hidden=false;
    }
  }
  function placeGuides(region,frame,keys) {
    const coordinates = {left:region.left,centerX:(region.left+region.right)/2,right:region.right,
      top:region.top,centerY:(region.top+region.bottom)/2,bottom:region.bottom};
    const left = Math.max(frame.left,region.left), top = Math.max(frame.top,region.top);
    const right = Math.min(frame.right,region.right), bottom = Math.min(frame.bottom,region.bottom);
    for (const line of guides) {
      const vertical = line.dataset.canvasGuide === 'x';
      const key = keys.find(name=>(['left','centerX','right'].includes(name)) === vertical);
      if (!key || right <= left || bottom <= top ||
          (vertical ? coordinates[key] < left || coordinates[key] > right : coordinates[key] < top || coordinates[key] > bottom)) {
        line.hidden = true;continue;
      }
      line.hidden = false;
      Object.assign(line.style,{left:(vertical ? coordinates[key] : left)+'px',top:(vertical ? top : coordinates[key])+'px',
        width:(vertical ? 1 : right-left)+'px',height:(vertical ? bottom-top : 1)+'px'});
    }
  }
  function scrollOffsets(node) {
    const offsets = new Map();
    for (let parent = node.parentElement; parent; parent = parent.parentElement)
      offsets.set(parent,{left:parent.scrollLeft,top:parent.scrollTop});
    return offsets;
  }
  function changedScroll(gesture) {
    for (const [node,offset] of gesture.scrolls) {
      if (Math.abs(node.scrollLeft-offset.left) > .8 || Math.abs(node.scrollTop-offset.top) > .8) return true;
    }
    return false;
  }
  function present() {
    if (drag && (!actions.sameTarget(drag.target) || changedScroll(drag))) end(false);
    const context = actions.current();
    panel.hidden = !context;
    const target = drag?.target.node.isConnected ? drag.target : context?.target;
    const together = target?.members&&!target.multi || context?.together;
    panel.toggleAttribute('data-rail-position',!!target?.sideRail);
    align[0].parentElement.hidden=!!(target?.sideRail||target?.reasoningBackground);
    for (const control of align) control.disabled = !target;
    toggle.hidden = !together;
    railReturn.hidden = true;
    if (!target) {
      if (drag) end(false);
      handle.hidden = true;
      markMembers();
      setStatus(context?.reason ?? '');
      return;
    }
    const clippedRail=target.sideRail&&!(target.sideRail.visible.width&&target.sideRail.visible.height);
    railReturn.hidden = !clippedRail || !target.sideRail.outward;
    setStatus(feedback || (clippedRail ? (!railReturn.hidden ? '选中的装饰在预览外。' : '') : target.multi ? '拖动预览里选中的图层可一起移动。' : target.members ? '拖动手柄一起移动已选图层。' : target.reasoningBackground ? '在预览的标题条内拖动背景图片。' : '拖动预览里选中的素材。'));
    if (!actions.panActive?.()) placeHandle(drag?.corner && context?.target ? context.target : drag?.target ?? target);
    else handle.hidden = true;
    markMembers(target);
  }
  function refresh() {
    scheduled ??= view.requestAnimationFrame(()=>{scheduled = undefined;present();});
  }
  function deltaFor(target,delta,tracking=false,alignKey) {
    const result = target.positionFor ? target.positionFor(delta,actions.snap(),alignKey) : target.members ? togetherCanvasPositions(target.members,delta,target.region,target.units.scale) :
      storedCanvasPosition(target.layer,delta,target.region,target.units);
    if (!result) return {};
    feedback = result.limited.x || result.limited.y ? (target.members ? '有图层超出可移动范围。' : '已到此图层可移动的范围边界。') : '';
    try {
      if (result.position) actions.apply(target,alignKey?cardAlignment(target,alignKey,result.position):result.position,tracking);
      else actions.cancel(target);
    }
    catch (error) { actions.cancel(target);feedback = error.message; }
    refresh();
    return result.limited;
  }
  function updateDrag() {
    movedFrame = undefined;
    if (!drag || !actions.sameTarget(drag.target) || changedScroll(drag)) { if (drag) end(false);return; }
    const {target,delta} = drag;
    if(drag.corner){
      try {
        drag.adjusted=resizeImageLayer(target,drag.corner,delta,drag.keepRatio);
        if(drag.adjusted)actions.apply(target,drag.adjusted,true);
        else actions.cancel(target);
        feedback='';
      } catch (error) {
        drag.adjusted=null;actions.cancel(target);feedback=error.message;
      }
      const next=actions.current()?.target;
      if(next)placeHandle(next);
      refresh();
      return;
    }
    const snap = (!target.positionFor||target.multi) && actions.snap() ? regionSnap(translatedBox(target.box,delta.x,delta.y),target.alignRegion) : {x:0,y:0,lines:[]};
    drag.adjusted = {x:delta.x+snap.x,y:delta.y+snap.y};
    const limited = deltaFor(target,drag.adjusted,true);
    const actualLines = snap.lines.filter(key=>!limited[['left','centerX','right'].includes(key) ? 'x' : 'y']);
    placeGuides(target.alignRegion,target.frame,actualLines);
    placeHandle(target);
    markMembers(target);
  }
  function end(commit) {
    const gesture = drag;
    if (!gesture) return;
    if (movedFrame !== undefined) { view.cancelAnimationFrame(movedFrame);movedFrame = undefined; }
    if (commit && gesture.delta) updateDrag();
    if (drag !== gesture) return;
    drag = undefined;
    gesture.chat?.removeAttribute('data-huijing-v2-position-dragging');
    gesture.release?.();
    if (handle.hasPointerCapture(gesture.id)) handle.releasePointerCapture(gesture.id);
    clearGuides();
    tap=null;
    if (!gesture.release && commit && !gesture.delta && (!gesture.target.members || gesture.target.multi)) {
      const {x,y,target,corner,touch} = gesture;
      // Touch target adjustment can snap a tap on nearby lettering to a grip.
      // Keep real grip taps inert and use the original point for misses.
      const grip = corner && touch && target.head && grips.find(g=>g.dataset.canvasResize===corner)?.getBoundingClientRect();
      if (!corner || grip && (x<grip.left || x>=grip.right || y<grip.top || y>=grip.bottom)) tap={x,y,target};
    }
    if (commit && gesture.adjusted && gesture.target.node.isConnected) {
      if(gesture.corner)actions.apply(gesture.target,gesture.adjusted,false);
      else deltaFor(gesture.target,gesture.adjusted);
    }
    else { feedback = '';actions.cancel(gesture.target); }
    refresh();
  }
  function close() {
    end(false);
    tap=null;
    actions.finishTogether();
    feedback = '';
    handle.hidden = true;
    markMembers();
    refresh();
  }
  toggle.addEventListener('click',close);
  railReturn.addEventListener('click',()=>{
    const target = actions.current()?.target;
    if (!railReturn.hidden && target?.sideRail && !actions.panActive?.())
      deltaFor(target,{x:0,y:0},false,'rail-default');
  });
  for (const control of align) control.addEventListener('click',()=>{
    const target = actions.current()?.target;
    if (target) deltaFor(target,alignmentDelta(target.box,target.alignRegion,control.dataset.canvasAlign),false,control.dataset.canvasAlign);
  });
  for (const type of ['mousedown','touchstart']) handle.addEventListener(type,event=>event.stopPropagation());
  // Multi-touch belongs to the preview. Never finish the first finger's layer
  // edit, even if the second lands on a tool or outside the selected artwork.
  function additionalTouch(event) {
    if(event.pointerType!=='touch'||!drag?.touch||drag.id===event.pointerId)return;
    const first=drag.touch;
    end(false);
    event.preventDefault();
    event.stopPropagation();
    actions.pinch?.(first,event);
  }
  view.addEventListener('pointerdown',additionalTouch,true);
  handle.addEventListener('pointerdown',event=>{
    if(event.isPrimary===false)return;
    if (actions.panActive?.() || !actions.current()?.target || drag || event.button !== 0) return;
    const target=actions.current()?.target;
    const corner=event.target.closest('[data-canvas-resize]')?.dataset.canvasResize;
    if(event.ctrlKey||event.metaKey||(!corner&&event.shiftKey)){
      tap={x:event.clientX,y:event.clientY,target};
      return;
    }
    tap=null;
    event.preventDefault();
    event.stopPropagation();
    handle.focus({preventScroll:true});
    if (!target) return;
    const chat = target.node.closest('#chat');
    chat?.setAttribute('data-huijing-v2-position-dragging','');
    drag = {id:event.pointerId,x:event.clientX,y:event.clientY,target,chat,corner,scrolls:scrollOffsets(target.node),
      touch:event.pointerType==='touch'?event:null};
    handle.setPointerCapture(event.pointerId);
  });
  // The initial press can originate inside the narrow preview's document.
  // Keep capture there and transform the delta once into workbench CSS pixels.
  function beginDirect(event,scale,key){
    const target=actions.current()?.target;
    if(!target||target.id!==key||target.members||drag||event.isPrimary===false)return false;
    const capture=event.target.ownerDocument.documentElement;
    const id=event.pointerId;
    if(!capture.ownerDocument.defaultView || !event.isTrusted)return false;
    capture.setPointerCapture(id);
    event.preventDefault();
    event.stopPropagation();
    tap=null;
    const chat=target.node.closest('#chat');
    chat?.setAttribute('data-huijing-v2-position-dragging','');
    const source=capture.ownerDocument.defaultView;
    if(source!==view)source.addEventListener('pointerdown',additionalTouch,true);
    const finish=e=>{if(e.pointerId===id)end(e.type==='pointerup')};
    const release=()=>{
      if(source!==view)source.removeEventListener('pointerdown',additionalTouch,true);
      capture.removeEventListener('pointermove',move);
      for(const type of ['pointerup','pointercancel','lostpointercapture'])capture.removeEventListener(type,finish);
      if(capture.hasPointerCapture(id))capture.releasePointerCapture(id);
    };
    drag={id,touch:event.pointerType==='touch'?event:null,x:event.clientX,y:event.clientY,scale,target,chat,scrolls:scrollOffsets(target.node),release};
    capture.addEventListener('pointermove',move);
    for(const type of ['pointerup','pointercancel','lostpointercapture'])capture.addEventListener(type,finish);
    present();
    return true;
  }
  function move(event){
    if (drag?.id !== event.pointerId) return;
    if(drag.touch)drag.touch=event;
    const scale=drag.scale??1;
    const delta = {x:(event.clientX-drag.x)*scale,y:(event.clientY-drag.y)*scale};
    if (!drag.delta && Math.hypot(delta.x,delta.y)<3) return;
    drag.keepRatio=event.shiftKey;
    drag.delta = delta;
    movedFrame ??= view.requestAnimationFrame(updateDrag);
  }
  handle.addEventListener('pointermove',move);
  handle.addEventListener('pointerup',event=>{ if (drag?.id === event.pointerId) end(true); });
  handle.addEventListener('click',event=>{
    const point=tap;
    tap=null;
    if(!point||event.detail===0||actions.panActive?.())return;
    // Dragging edits the chosen layer. A tap may select a foreground object.
    handle.style.pointerEvents='none';
    try { actions.clickThrough?.(point.target,point.x,point.y,event); }
    finally {handle.style.pointerEvents='';}
  });
  for (const type of ['pointercancel','lostpointercapture']) handle.addEventListener(type,event=>{
    if (drag?.id === event.pointerId) end(false);
  });
  function keyDown(event){
    if(event.isComposing||event.defaultPrevented||event.ctrlKey||event.metaKey||event.altKey)return;
    if(event.key==='Escape'){
      if(!drag)return;
      event.preventDefault();event.stopPropagation();
      end(false);
      return;
    }
    const directions={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
    const direction=directions[event.key], target=actions.current()?.target;
    if(!direction||!target||drag||actions.panActive?.()||actions.keyAllowed?.(event)===false)return;
    if(target.sideRail&&direction[1])return;
    event.preventDefault();event.stopPropagation();
    const step=event.shiftKey?10:1;
    if(target.sideRail){deltaFor(target,{x:direction[0]*step*target.units.scale,y:0});return;}
    if(target.reasoningBackground){deltaFor(target,{x:direction[0]*step,y:direction[1]*step});return;}
    const words=target.members?.some(member=>member.kind==='words');
    const direct=target.positionFor&&!target.multi;
    const translated=direct&&target.layer?.translated;
    deltaFor(target,{x:direction[0]*step*(translated?target.units.scale:direct||words?target.region.width/100:1),
      y:direction[1]*step*(translated?target.units.scale:direct?target.region.height/100:words?target.units.scale:1)});
  }
  view.addEventListener('keydown',keyDown,true);
  view.document.addEventListener('scroll',()=>{ refresh(); },{capture:true,passive:true});
  return {close,refresh,beginDirect,arm() { present();if (!handle.hidden) handle.focus({preventScroll:true}); },
    get dragging() { return !!drag; }};
}
