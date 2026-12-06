export const ALIGNMENTS = [['left','靠左'],['centerX','水平居中'],['right','靠右'],
  ['top','靠上'],['centerY','垂直居中'],['bottom','靠下']];

export function alignmentDelta(box,region,key) {
  const x = {left:region.left-box.left,centerX:(region.left+region.right-box.left-box.right)/2,right:region.right-box.right};
  const y = {top:region.top-box.top,centerY:(region.top+region.bottom-box.top-box.bottom)/2,bottom:region.bottom-box.bottom};
  return Object.hasOwn(x,key) ? {x:x[key],y:0} : Object.hasOwn(y,key) ? {x:0,y:y[key]} : null;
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

export function storedCanvasPosition(layer,delta,reference,{kind='art',scale=1,limits={x:[-300,600],y:[-300,600]}}={}) {
  const xFactor = kind === 'words' || layer.offsetUnit === 'percent' ? reference.width/100 : scale;
  const yFactor = kind === 'art' && layer.offsetUnit === 'percent' ? reference.height/100 : scale;
  if (!(xFactor > 0 && yFactor > 0) || !Number.isFinite(delta.x) || !Number.isFinite(delta.y)) return null;
  const round = value=>Math.round(value*10000)/10000;
  const clamp = (value,[min,max])=>Math.min(max,Math.max(min,value));
  const fromRight = kind === 'art' && layer.side === 'right', fromBottom = kind === 'art' && layer.vertical === 'bottom';
  const rawX = round(layer.x+delta.x/xFactor*(fromRight ? -1 : 1));
  const rawY = round(layer.y+delta.y/yFactor*(fromBottom ? -1 : 1));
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
  <legend>画布位置</legend>
  <div class="canvas-position-buttons">${ALIGNMENTS.map(([key,label])=>`<button type="button" data-canvas-align="${key}">${label}</button>`).join('')}</div>
  <button type="button" data-canvas-arm aria-pressed="false">在画布上拖动</button>
  <p class="subtle" role="status" data-canvas-position-status></p>
</fieldset>`;

export const canvasPositionOverlay = `
  <button type="button" data-canvas-handle hidden aria-label="拖动选中图层，或用方向键移动">✥</button>
  <div data-canvas-guide="x" aria-hidden="true" hidden></div><div data-canvas-guide="y" aria-hidden="true" hidden></div>`;

export const canvasPositionStyles = `
[data-canvas-position]{border:1px solid #e3e4ef;border-radius:6px;margin:0 0 10px;padding:6px 8px}
[data-canvas-position] legend{padding-inline:5px;font-weight:650}
.canvas-position-buttons{display:flex;flex-wrap:wrap;gap:4px;margin-bottom:6px}
[data-canvas-position] button{padding:3px 6px;font-size:12px}
[data-canvas-arm][aria-pressed=true],[data-canvas-handle]{background:#edeafb;border-color:#9a8fc3}
[data-canvas-position-status]:empty{display:none}
[data-canvas-handle]{z-index:10022;position:fixed;width:28px;height:28px;padding:0;color:#2f335b;cursor:move;touch-action:none}
[data-canvas-guide]{position:fixed;z-index:10021;background:#7767bb;opacity:.85;pointer-events:none}
`;

export function createCanvasPosition(root,view,actions) {
  const panel = root.querySelector('[data-canvas-position]');
  const toggle = panel.querySelector('[data-canvas-arm]');
  const status = panel.querySelector('[data-canvas-position-status]');
  const handle = root.querySelector('[data-canvas-handle]');
  const guides = [...root.querySelectorAll('[data-canvas-guide]')];
  const align = [...panel.querySelectorAll('[data-canvas-align]')];
  let armed = false, drag, scheduled, movedFrame, feedback = '';
  function clearGuides() { for (const guide of guides) guide.hidden = true; }
  function setStatus(text) { if (status.textContent !== text) status.textContent = text; }
  function placeHandle(target) {
    const frame = target.frame, box = target.node.getBoundingClientRect();
    const region = target.visibleSurface.getBoundingClientRect();
    const left = Math.max(frame.left,region.left,box.left), right = Math.min(frame.right,region.right,box.right);
    const top = Math.max(frame.top,region.top,box.top), bottom = Math.min(frame.bottom,region.bottom,box.bottom);
    if (!(right > left && bottom > top)) { if (!drag) handle.hidden = true;return; }
    handle.hidden = false;
    handle.style.left = Math.min(frame.right-28,Math.max(frame.left,(left+right)/2-14))+'px';
    handle.style.top = Math.min(frame.bottom-28,Math.max(frame.top,top-21))+'px';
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
    const together = target?.members || context?.together;
    for (const control of align) control.disabled = !target;
    toggle.disabled = !target && !together;
    toggle.textContent = together ? '结束一起移动' : '在画布上拖动';
    toggle.setAttribute('aria-pressed',String(armed && !!target));
    if (!target) {
      if (drag) end(false);
      armed = false;
      handle.hidden = true;
      setStatus(context?.reason ?? '');
      return;
    }
    setStatus(feedback || (armed ? (target.members ? '拖动手柄一起移动已选图层。' : '拖动画布手柄移动图层。') : ''));
    if (armed) placeHandle(drag?.target ?? target);
    else handle.hidden = true;
  }
  function refresh() {
    scheduled ??= view.requestAnimationFrame(()=>{scheduled = undefined;present();});
  }
  function deltaFor(target,delta,tracking=false) {
    const result = target.members ? togetherCanvasPositions(target.members,delta,target.region,target.units.scale) :
      storedCanvasPosition(target.layer,delta,target.region,target.units);
    if (!result) return {};
    feedback = result.limited.x || result.limited.y ? (target.members ? '有图层超出可移动范围。' : '已到此图层可移动的范围边界。') : '';
    try {
      if (result.position) actions.apply(target,result.position,tracking);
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
    const snap = actions.snap() ? regionSnap(translatedBox(target.box,delta.x,delta.y),target.alignRegion) : {x:0,y:0,lines:[]};
    drag.adjusted = {x:delta.x+snap.x,y:delta.y+snap.y};
    const limited = deltaFor(target,drag.adjusted,true);
    const actualLines = snap.lines.filter(key=>!limited[['left','centerX','right'].includes(key) ? 'x' : 'y']);
    placeGuides(target.alignRegion,target.frame,actualLines);
    placeHandle(target);
  }
  function end(commit) {
    const gesture = drag;
    if (!gesture) return;
    if (movedFrame !== undefined) { view.cancelAnimationFrame(movedFrame);movedFrame = undefined; }
    if (commit && gesture.delta) updateDrag();
    if (drag !== gesture) return;
    drag = undefined;
    gesture.chat?.removeAttribute('data-huijing-v2-position-dragging');
    if (handle.hasPointerCapture(gesture.id)) handle.releasePointerCapture(gesture.id);
    clearGuides();
    if (commit && gesture.adjusted && gesture.target.node.isConnected) deltaFor(gesture.target,gesture.adjusted);
    else { feedback = '';actions.cancel(gesture.target); }
    refresh();
  }
  function close() {
    end(false);
    actions.finishTogether();
    armed = false;
    feedback = '';
    handle.hidden = true;
    refresh();
  }
  toggle.addEventListener('click',()=>{
    const context = actions.current();
    if (armed || context?.together || context?.target?.members) close();
    else if (context?.target) { armed = true;present(); }
  });
  for (const control of align) control.addEventListener('click',()=>{
    const target = actions.current()?.target;
    if (target) deltaFor(target,alignmentDelta(target.box,target.alignRegion,control.dataset.canvasAlign));
  });
  for (const type of ['mousedown','touchstart']) handle.addEventListener(type,event=>event.stopPropagation());
  handle.addEventListener('pointerdown',event=>{
    if (!armed || !actions.current()?.target || drag || event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    handle.focus({preventScroll:true});
    const target = actions.current()?.target;
    if (!target) return;
    const chat = target.node.closest('#chat');
    chat?.setAttribute('data-huijing-v2-position-dragging','');
    drag = {id:event.pointerId,x:event.clientX,y:event.clientY,target,chat,scrolls:scrollOffsets(target.node)};
    handle.setPointerCapture(event.pointerId);
  });
  handle.addEventListener('pointermove',event=>{
    if (drag?.id !== event.pointerId) return;
    const delta = {x:event.clientX-drag.x,y:event.clientY-drag.y};
    if (!drag.delta && Math.hypot(delta.x,delta.y)<3) return;
    drag.delta = delta;
    movedFrame ??= view.requestAnimationFrame(updateDrag);
  });
  handle.addEventListener('pointerup',event=>{ if (drag?.id === event.pointerId) end(true); });
  for (const type of ['pointercancel','lostpointercapture']) handle.addEventListener(type,event=>{
    if (drag?.id === event.pointerId) end(false);
  });
  handle.addEventListener('keydown',event=>{
    if (event.isComposing) return;
    if (event.key === 'Escape') {
      event.preventDefault();event.stopPropagation();
      close();
      if (!toggle.disabled) toggle.focus({preventScroll:true});
      return;
    }
    const directions = {ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
    const direction = directions[event.key], target = actions.current()?.target;
    if (!direction || !target || drag) return;
    event.preventDefault();event.stopPropagation();
    const step = event.shiftKey ? 10 : 1;
    const words = target.members?.some(member=>member.kind === 'words');
    deltaFor(target,{x:direction[0]*step*(words ? target.region.width/100 : 1),
      y:direction[1]*step*(words ? target.units.scale : 1)});
  });
  view.document.addEventListener('scroll',()=>{ if (armed) refresh(); },{capture:true,passive:true});
  return {close,refresh,arm() { armed = true;present();if (!handle.hidden) handle.focus({preventScroll:true}); },
    get dragging() { return !!drag; }};
}
