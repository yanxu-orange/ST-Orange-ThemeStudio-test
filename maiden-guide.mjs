// Desktop uses the tour slot. The mobile divider participates in the editor’s split calculation.
export const guideStyle=`
.workbench[data-book-lesson] .directory>.tree{overflow-anchor:none}
.workbench[data-book-lesson] .directory>.tree>details::details-content{transition:none!important}
.workbench[data-book-lesson] .book-guide[data-book-step=bookmark] section img{display:block;float:none;object-fit:contain;width:185px;max-width:100%;height:22px;margin:0 0 3px}
.workbench[data-book-lesson] > [data-pc-tour-slot]{background:var(--soft,#eff4fb);color:var(--ink,#273b59);border-bottom:1px solid var(--rule,#d3dfef);z-index:4}
.workbench[data-book-lesson]:not([data-workbench-mobile])[data-composing]{grid-template-rows:auto minmax(0,1fr)!important}
.workbench[data-book-lesson]:not([data-workbench-mobile])[data-composing]>[data-pc-tour-slot]{grid-area:1/1!important}
.workbench[data-book-lesson]:not([data-workbench-mobile])[data-composing]>.columns{grid-area:2/1!important}
.book-guide{display:grid;align-items:center;grid-template-columns:auto 1fr auto auto;gap:12px;padding:10px 16px;border-inline-start:3px solid var(--tone,#4d6fad);font-size:14px;line-height:1.45}
.book-guide b{color:var(--tone,#36578a)}
.book-guide button{font:inherit;min-height:36px;padding:5px 11px;border:1px solid var(--rule,#c1d1e4);background:white;color:inherit;border-radius:8px}
.book-guide [data-leave]{border:0;background:transparent;font-size:13px;padding:3px 6px}
.book-guide [data-go]{background:var(--tone,#4269a5);color:white;border-color:transparent}
.book-guide button:disabled{opacity:.6}
.book-guide [hidden]{display:none!important}
.book-guide img{height:68px;width:96px;object-fit:cover;object-position:center;border-radius:6px;vertical-align:middle;margin-right:10px}
.workbench .book-guide [data-go][data-next]{background:transparent;border-color:var(--rule,#ccd8ee);color:var(--tone,#36578a);white-space:nowrap}
/* Keep the desktop cover inside the existing slot. The editor returns to its
   normal three columns when the first exercise starts, including on resume. */
.workbench[data-book-cover]:not([data-workbench-mobile]){
  grid-template-rows:minmax(0,1fr)!important;
  & > :not([data-pc-tour-slot]){display:none!important}
  & > [data-pc-tour-slot]{
    grid-area:1/1;min-height:0;overflow:auto;display:grid;place-items:center;
    background:radial-gradient(ellipse at 42% 45%,#faf0f6,transparent 68%),var(--surface,#fff);
  }
  & .book-guide{
    grid-template-columns:auto minmax(260px,320px);grid-template-rows:1fr auto 1fr;
    grid-template-areas:"art title" "art copy" "art buttons";gap:16px clamp(28px,5vw,80px);
    padding:24px;border:0;line-height:1.65;font-size:16px;
  }
  & .book-guide b{display:none}
  & .book-guide [data-cover-heading]{display:block;grid-area:title;align-self:end;font-size:28px;line-height:1.3;margin:0;color:inherit}
  & .book-guide section{display:contents}
  & .book-guide section img{grid-area:art;width:min(45vw,68dvh,580px);height:auto;aspect-ratio:757/930;
    object-fit:cover;margin:0;box-shadow:0 6px 22px #29365220}
  & .book-guide section span{grid-area:copy}
  & .book-guide aside{grid-area:buttons;align-self:start}
  & .book-guide [data-go]{min-width:142px;min-height:44px}
  & .book-guide [data-leave]{grid-area:buttons;place-self:start end;min-height:44px}
}
.book-guide mark,.book-color-tip{background:#ffe7a4;color:#483315;border-radius:4px;padding:1px 3px;font-weight:650}
.workbench [data-book-focus]{outline:2px solid #4169a2!important;outline-offset:-2px!important;box-shadow:0 0 0 2px #ffde88!important}
.workbench .book-target-fold,.workbench .book-color-tip{position:fixed;inset:auto;pointer-events:none;z-index:10063}
.workbench .book-target-fold{width:18px;height:16px}
.workbench .book-color-tip{font-size:12px;line-height:18px;padding:0 6px;white-space:nowrap;box-shadow:0 1px 3px #64492028}
.workbench .book-color-tip[hidden],.workbench .book-target-fold[hidden]{display:none}
.workbench .field:has(.composer-color [data-book-focus])>span:first-child{color:var(--tone,#36578a);font-weight:700}
/* Same yellow / blue guide as the orientation, without moving the practice controls. */
.workbench[data-book-lesson]:not([data-book-cover]) .book-guide{
  position:relative;background:#f7faff;color:#233e68
}
.workbench[data-book-lesson]:not([data-book-cover]) .book-guide::before{
  content:'新手指引';position:absolute;right:6px;top:-11px;padding:1px 6px 2px 9px;
  font:700 11px/15px system-ui,sans-serif;background:#f7df97;color:#304a77;border-block-end:2px solid #7693ca;
  clip-path:polygon(10% 0,100% 0,95% 85%,90% 100%,4% 100%,0 78%,6% 73%);pointer-events:none
}
.workbench[data-book-lesson] [data-book-focus]{outline-width:3px!important}
.workbench[data-book-lesson] [data-book-focus][data-book-area]{outline-width:2px!important;background-color:#7095dc1c!important}
.workbench[data-book-lesson] .book-target-arrow{
  position:fixed;width:var(--lesson-arrow,38px);height:12px;z-index:10062;pointer-events:none;
  background:#4264a1;transform-origin:0 50%;clip-path:polygon(0 39%,calc(100% - 12px) 39%,calc(100% - 12px) 0,100% 50%,calc(100% - 12px) 100%,calc(100% - 12px) 61%,0 61%)
}
.workbench[data-book-lesson] .book-target-arrow[hidden]{display:none}
.book-guide [data-guide-feedback]{display:block;color:#284777;font-weight:650;margin-top:5px}
.workbench .book-guide [data-go]:disabled{opacity:.55;background:transparent;color:inherit;border-color:currentColor}
.workbench[data-workbench-mobile][data-book-lesson]{
 & [data-mobile-status-slot] [data-tutorial-status]{display:none}
 & [data-mobile-status-slot] .work-notice:not(:has([data-work-notice]:not(:empty))){display:none}
 & [data-mobile-status-slot] [data-work-notice]::before{content:none}
 & .book-guide{
   padding:0 10px 6px;gap:0 8px;border:0;border-bottom:1px solid var(--rule);
   background:var(--mobile-paper);color:var(--ink);font-size:13px;
   grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"title exit" "copy buttons";
 }
 & .book-guide [data-guide-toggle]{
   grid-area:title;display:flex;align-items:center;gap:7px;min-width:0;text-align:left;
   border:0;background:none;color:var(--tone);padding:0;line-height:1.3;
 }
 & .book-guide [data-guide-toggle]::after{
   content:"";flex:none;width:6px;height:6px;border:solid currentColor;border-width:0 1.5px 1.5px 0;transform:translateY(2px) rotate(225deg)
 }
 & .book-guide [aria-expanded=false]::after{transform:translateY(-2px) rotate(45deg)}
 & .book-guide [data-leave]{grid-area:exit;justify-self:end;color:var(--muted,var(--tone));padding:0 4px}
 & .book-guide section{grid-area:copy;overflow-wrap:anywhere}
 & .book-guide aside{grid-area:buttons;display:flex;gap:5px;flex-direction:column}
 & .book-guide aside:has([data-go][hidden]){display:none}
 & .book-guide img{width:65px;height:46px;float:left}
 & .book-guide:has([aria-expanded=false]){grid-template-areas:"title exit";padding-bottom:0;background:var(--pale)}
 & .book-guide:has([aria-expanded=false]) :is(section,aside){display:none}
 &[data-composing] .columns{
   grid-template-rows:minmax(0,1fr) auto min(56%,clamp(310px,44%,390px))!important
 }
 &[data-composing] .mix{grid-area:3/1}
 &[data-composing] .mobile-edit-controls{display:block!important}
 &:is([data-composing],[data-book-viewing]) .mobile-edit-controls>:not(.book-guide){display:none}
 &[data-book-viewing]:not([data-composing]){
   & .columns{grid-template-rows:minmax(0,1fr) auto}
   & .columns>:not(.preview,.mobile-edit-controls){display:none!important}
   & .mobile-edit-controls{padding-bottom:env(safe-area-inset-bottom,0px)}
   &~.phone-rail{display:none!important}
 }
}
/* On a phone the full-course cover replaces the editor until the learner starts.
   Later guide cards still live between the preview and the editing controls. */
.workbench[data-workbench-mobile][data-book-cover]{
  grid-template-columns:minmax(0,1fr)!important;
  grid-template-rows:minmax(0,1fr)!important;
  background:var(--mobile-paper,#fff);
}
.workbench[data-workbench-mobile][data-book-cover]>:not(.book-guide),
.workbench[data-workbench-mobile][data-book-cover]~.phone-rail{display:none!important}
.workbench[data-workbench-mobile][data-book-cover]>.book-guide{
  grid-area:1/1;width:100%;min-height:0;overflow:auto;box-sizing:border-box;
  grid-template-columns:minmax(0,1fr) auto;grid-template-rows:auto minmax(min-content,1fr) auto;
  grid-template-areas:"cover exit" "copy copy" "buttons buttons";
  border:0;padding:max(16px,env(safe-area-inset-top)) 18px max(16px,env(safe-area-inset-bottom));
  gap:10px 8px;align-items:center;
  background:radial-gradient(ellipse at 50% 38%,#faf0f6 0,transparent 74%),var(--mobile-paper,#fff);
}
.book-guide [data-cover-heading]{display:none}
.workbench[data-workbench-mobile][data-book-lesson][data-book-cover]>.book-guide [data-cover-heading]{
  display:block;grid-area:cover;margin:0;color:var(--ink,#273b59);font-size:20px;line-height:1.3;white-space:nowrap;
}
.workbench[data-workbench-mobile][data-book-lesson][data-book-cover]>.book-guide [data-guide-toggle]{display:none}
.workbench[data-workbench-mobile][data-book-lesson][data-book-cover]>.book-guide section{
  grid-area:copy;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;
  max-width:350px;width:100%;margin:auto;text-align:center;font-size:14px;line-height:1.55;
}
.workbench[data-workbench-mobile][data-book-lesson][data-book-cover]>.book-guide section img{
  display:block;float:none;width:min(100%,288px,40dvh);height:auto;aspect-ratio:757/930;
  margin:0;object-fit:cover;border-radius:8px;box-shadow:0 5px 18px #2936521f;
}
.workbench[data-workbench-mobile][data-book-lesson][data-book-cover]>.book-guide aside{grid-area:buttons;align-items:center;justify-content:center;width:100%}
.workbench[data-workbench-mobile][data-book-lesson][data-book-cover]>.book-guide [data-go]{width:min(100%,350px);min-height:44px;}
.workbench[data-workbench-mobile][data-book-lesson][data-book-cover]>.book-guide [data-leave]{min-height:44px}

`;
export function mountGuide(host,steps,start){
 const {slot,workbench,view}=host;
 const ui=slot.ownerDocument.createElement('div');
 ui.className='book-guide';
 ui.innerHTML='<b></b><h1 data-cover-heading>先看成品</h1><section aria-live="polite"><img hidden alt=""><span></span><small data-guide-feedback role="status" hidden></small></section><aside><button data-alt hidden></button> <button data-go></button></aside><button data-leave>退出教程</button>';
 const get=q=>ui.querySelector(q),go=get('[data-go]'),other=get('[data-alt]'),leave=get('[data-leave]'),feedback=get('[data-guide-feedback]');
 const toggle=host.phone?slot.ownerDocument.createElement('button'):null;
 function expand(open){
   toggle.setAttribute('aria-expanded',String(open));
   toggle.setAttribute('aria-label',(open?'收起':'展开')+'指引，'+toggle.textContent);
 }
 if(toggle){
   toggle.type='button';toggle.dataset.guideToggle='';
   ui.prepend(toggle);toggle.append(get('b'));
   toggle.onclick=()=>expand(toggle.getAttribute('aria-expanded')!=='true');
 }
 let index=start,frame,target,stopped=false,busy=false,error='',checkpoint=Promise.resolve();
 const current=()=>steps[index];
 // Match the editor's one-level undo. Only rewind a step when the edit
 // being undone was the edit that completed it.
 let entered=host.draft.revision,transition,redo,errorRevision;
 function history(action){
   const rev=host.draft.revision;
   let to;
   if(action==='undo'&&transition?.rev===rev-1){
     redo={rev,index};
     to=transition.index;
   }else if(action==='redo'&&redo?.rev===rev-1){
     to=redo.index;
     transition={rev,index};
   }
   if(to===undefined)return;
   current().leave?.();
   index=to;show();
   persist().catch(()=>{error='进度暂存失败。'});
 }
 const active=()=>!stopped;
 // A software keyboard can shrink the pane after the text field is focused.
 function keepFieldVisible(){
   const field=ui.getRootNode().activeElement;
   if(field===target&&field?.matches('input,textarea'))reveal(field);
 }
 if(toggle)view.visualViewport?.addEventListener('resize',keepFieldVisible);
 const fold=view.document.createElement('i'),tip=view.document.createElement('span'),arrow=view.document.createElement('i');
 fold.className='book-target-fold';tip.className='book-color-tip';tip.textContent='↙ 换色';arrow.className='book-target-arrow';
 for(const el of [fold,tip,arrow]){el.hidden=true;el.setAttribute('aria-hidden','true');workbench.append(el)}
 function positionMarker(){
   const box=target?.getBoundingClientRect();
   const visible=box && box.width && box.height && target.contains(workbench.getRootNode().elementFromPoint(box.left+box.width/2,box.top+box.height/2));
   const swatch=visible && target.matches('input[type=color],.color-trigger');
   fold.hidden=!visible;
   tip.hidden=!swatch;
   arrow.hidden=true;
   if(!visible)return;
   if(!ui.contains(target)&&!target.hasAttribute('data-book-area')){
     const scope=target.getRootNode(),guard=ui.getBoundingClientRect();
     const x=box.left+box.width/2,y=box.top+box.height/2;
     const dirs=[[box.left,y,-1,0,0],[box.right,y,1,0,180],[x,box.bottom,0,1,270],[x,box.top,0,-1,90]];
     for(const [ex,ey,dx,dy,angle] of dirs){
       const length=[44,34,26].find(n=>[5,n/2,n].every(d=>{
         const cx=ex+d*dx,cy=ey+d*dy;
         if(cx<4||cy<4||cx>view.innerWidth-4||cy>view.innerHeight-4)return false;
         if(cx>guard.left-3&&cx<guard.right+3&&cy>guard.top-3&&cy<guard.bottom+3)return false;
         const hit=scope.elementFromPoint(cx,cy)?.closest('button,input,select,textarea,summary,a,[role=button],label');
         return !hit||target.contains(hit);
       }));
       if(!length)continue;
       arrow.style.left=ex+(length+3)*dx+'px';
       arrow.style.top=ey+(length+3)*dy-6+'px';
       arrow.style.setProperty('--lesson-arrow',length+'px');
       arrow.style.transform='rotate('+angle+'deg)';
       arrow.hidden=false;break;
     }
   }
   fold.style.left=Math.min(view.innerWidth-19,box.right-15)+'px';
   fold.style.top=Math.max(0,box.top-3)+'px';
   if(swatch){
     tip.style.left=Math.min(view.innerWidth-60,box.right+5)+'px';
     tip.style.top=(box.top-21)+'px';
   }
 }
 function mark(node){
   if(node?.matches('input[type=color]')&&!node.getClientRects().length)node=node.parentElement.querySelector('.color-trigger');
   if(node?.matches('input[type=number]')&&!node.getClientRects().length)node=node.closest('label')??node.parentElement;
   if(node&&!node.getClientRects().length)node=null;
   if(node===target)return;
   target?.removeAttribute('data-book-focus');target?.removeAttribute('data-book-area');target=node;
   if(!node)return;
   node.setAttribute('data-book-focus','');
   node.toggleAttribute('data-book-area',node.matches('.inspector,.directory,.preview-slot,.mix'));
   reveal(node);
 }
 function reveal(node){
   const tree=node.closest('.directory > .tree');
   const pane=tree&&tree.scrollHeight>tree.clientHeight&&/auto|scroll/.test(view.getComputedStyle(tree).overflowY)
     ?tree:node.closest('[data-layer-rows],.inspector,.directory,.mix-body,[data-material-grid]');
   if(pane)view.requestAnimationFrame(()=>{
     if(stopped||target!==node||!node.getClientRects().length)return;
     const r=pane.getBoundingClientRect();
     const panel=node.closest('[data-canvas-position]')?.getBoundingClientRect();
     const field=node.closest('.field')?.getBoundingClientRect();
     const b=[panel,field].find(rect=>rect?.height<=r.height-8)??node.getBoundingClientRect();
     if(b.top<r.top+(node.matches('input[type=color],.color-trigger')?26:4)||b.bottom>r.bottom-4)pane.scrollTop+=(b.top+b.bottom-r.top-r.bottom)/2;
   });
 }
 function persist(clear=false){
   const step=current();
   const data=clear?null:{key:step.key,work:host.snapshot(),entry:host.entry};
   checkpoint=checkpoint.catch(()=>{}).then(()=>host.persist(data));
   return checkpoint;
 }
 function show(){
   const s=current(),group=steps.filter(t=>t.chapter===s.chapter);
   entered=host.draft.revision;
   mark(null);error='';feedback.hidden=true;feedback.textContent='';ui.dataset.bookStep=s.key;
   ui.toggleAttribute('data-book-result',!!s.result);
   const cover=s.key==='start';
   workbench.toggleAttribute('data-book-cover',cover);
   if(toggle){
     const parent=cover?workbench:workbench.querySelector('.mobile-edit-controls');
     if(ui.parentElement!==parent)parent.append(ui);
   }
   get('b').textContent=s.chapter+'　'+(group.indexOf(s)+1)+' / '+group.length+'　'+s.title;
   if(toggle)expand(true);
   get('img').hidden=!s.image;
   if(s.image){get('img').src=s.image;get('img').alt=s.imageAlt??'';}
   go.toggleAttribute('data-next',!s.actionLabel);
   go.textContent=s.actionLabel||'下一步 →';
   go.hidden=!!s.ready;
   other.hidden=!s.alt;
   other.textContent=s.alt?.label||'';
   s.enter?.();
   host.layout();
   if(cover&&!host.phone)go.focus({preventScroll:true});
 }
 async function run(fn){
   if(busy||stopped)return;
   busy=true;error='';leave.disabled=other.disabled=go.disabled=true;
   try{await fn();}
   catch(e){errorRevision=host.draft.revision;error=e.message||'操作未完成，请重试。';}
   finally{busy=false;leave.disabled=other.disabled=go.disabled=false;}
 }
 function forward(){
   const s=current();
   if(index===steps.length-1)return;
   if(host.draft.revision!==entered)transition={rev:host.draft.revision,index};
   s.leave?.();
   index++;show();
   if(current().result||s.chapter!==current().chapter||current().key==='export')persist().catch(()=>{error='未能暂存进度，请检查浏览器存储空间。'});
 }
 function render(){
   if(stopped)return;
   const s=current();
   if(errorRevision!==undefined&&errorRevision!==host.draft.revision){error='';errorRevision=undefined}
   const viewing=host.phone&&!host.editing();
   workbench.toggleAttribute('data-book-viewing',viewing);
   const paused=viewing&&s.key!=='experience';
   const text=error||(paused?'点顶部「编辑」继续跟做。':(typeof s.copy==='function'?s.copy():s.copy));
   if(error&&toggle?.getAttribute('aria-expanded')==='false')expand(true);
   const copy=get('section span');
   if(copy.textContent!==text){
     const [before,word]=text.split(/(「[^」]+」)/u,2);
     copy.textContent=before;
     if(word){
       const key=view.document.createElement('mark');
       key.textContent=word;
       copy.append(key,text.slice(before.length+word.length));
     }
   }
   if(!busy){
     go.disabled=paused||!!s.canProceed&&!s.canProceed();
     if(paused)mark(host.visible('[data-phone-mode]'));
     else if(s.ready?.())forward();
     else mark(s.target?.() ?? (s.actionLabel && !go.hidden && !go.disabled ? go : null));
     positionMarker();
   }
   frame=view.requestAnimationFrame(render);
 }
 go.onclick=()=>run(async()=>{
   const s=current();
   // Touch browsers can keep the textarea focused when tapping a button.
   const focused=ui.getRootNode().activeElement;
   if(focused?.matches('textarea,input')&&workbench.contains(focused))focused.blur();
   const success=await s.action?.(active,go);
   if(!active()||success===false)return;
   if(s.finish){await persist(true);host.exit();}
   else forward();
 });
 other.onclick=()=>run(async()=>{
   const s=current();
   await s.alt.run();
   if(!active()||current()!==s||!s.alt.success)return;
   feedback.hidden=false;feedback.textContent=s.alt.success;
   host.layout();
 });
 leave.onclick=()=>run(async()=>{await persist();if(active())host.exit();});
 const previewPages=new Set([view.document,host.previewDocument()].filter(Boolean));
 for(const page of previewPages)page.documentElement.setAttribute('data-huijing-book-guide','');
 workbench.setAttribute('data-book-lesson','');
 if(host.phone)workbench.querySelector('.mobile-edit-controls').append(ui);
 else {slot.append(ui);slot.hidden=false;}
 show();render();
 return {history,get practiceText(){return current().practiceText},get prepareReasoning(){return current().prepareReasoning},get insertPractice(){return current().insertPractice},get practiceImage(){return current().materialObject===host.selected()?current().practiceImage:undefined},get layout(){return current().mix},get gridHint(){return current().gridHint},
 stop(){
   if(!busy)void persist().catch(()=>{});
   stopped=true;view.cancelAnimationFrame(frame);mark(null);fold.remove();tip.remove();arrow.remove();ui.remove();slot.hidden=true;
   if(toggle)view.visualViewport?.removeEventListener('resize',keepFieldVisible);
   for(const page of previewPages)page.documentElement.removeAttribute('data-huijing-book-guide');
   workbench.removeAttribute('data-book-viewing');
   workbench.removeAttribute('data-book-cover');
   workbench.removeAttribute('data-book-lesson');
 }};
}
