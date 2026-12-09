export const pcTutorialStyle = `
.workbench .bar{position:relative}
.workbench-library-tools{display:flex;align-items:inherit;gap:inherit}
.pc-tutorial-courses{width:290px;padding:12px;display:grid;gap:8px;border:1px solid #d7d0eb;border-radius:10px;background:#fff;box-shadow:0 5px 20px #352a6340}
.pc-tutorial-courses button[data-pc-course]{text-align:left;display:grid;gap:2px;padding:9px 11px}
.pc-tutorial-courses button[data-pc-course]:hover{background:#f5f2fc}
.pc-tutorial-courses span{color:#6f6283;font-size:12px}
.pc-tutorial-courses [data-pc-course-close]{justify-self:end}
[data-pc-tutorial]{position:fixed;inset:0;z-index:10030;pointer-events:none;color:#252445}
.pc-tutorial-wash{position:fixed;pointer-events:none;background:#8873d62e;outline:2px solid #5d48b5;outline-offset:1px;border-radius:5px}
.pc-tutorial-effect{background:transparent;outline:2px dashed #5d48b5;outline-offset:1px}
.pc-tutorial-origin{position:fixed;height:0;border-top:1px dashed #5d48b5;pointer-events:none}
.pc-tutorial-origin span{position:absolute;right:0;top:0;transform:translateY(2px);border-radius:3px;padding:1px 4px;background:#fff;color:#514483;font:700 11px/15px sans-serif;white-space:nowrap}
.pc-tutorial-wash[data-outline-only]{background:transparent}
.pc-tutorial-marker{position:absolute;top:-13px;left:-13px;display:grid;place-items:center;width:28px;height:28px;border:2px solid white;border-radius:50%;background:#55429c;color:white;font-size:14px;font-weight:750}
.pc-tutorial-arrow{position:fixed;width:42px;height:24px;transform-origin:0 50%;background:#55429c;clip-path:polygon(0 33%,64% 33%,64% 0,100% 50%,64% 100%,64% 67%,0 67%);pointer-events:none}
.pc-tutorial-card{position:fixed;width:282px;min-height:100px;padding:12px 14px;border:1px solid #7564b3;border-radius:10px;background:#fff;color:#252445;box-shadow:0 5px 20px #352a6340;pointer-events:auto}
.pc-tutorial-card p{margin:4px 0 10px;font-size:13px;line-height:1.4}
.pc-tutorial-result{margin:0;width:100%;aspect-ratio:757/555;overflow:hidden;border:1px solid #d7d0eb;border-radius:8px;background:white}
.pc-tutorial-result img{display:block;width:190.225%;max-width:none;height:auto;transform:translate(-23.75%,-40.323%)}
.pc-tutorial-card .pc-tutorial-count{margin:0 0 4px;color:#514483;font-size:12px;font-weight:700}
.pc-tutorial-sample{display:flex;align-items:center;gap:5px;margin:0 0 8px;font-size:12px}
.pc-tutorial-sample input{width:82px;min-width:0;padding:4px 6px}
.pc-tutorial-sample button{white-space:nowrap}
.pc-tutorial-sample-status:empty{display:none}
.pc-tutorial-entry-hint{display:flex;align-items:center;gap:7px;margin:0;color:#514483;font-size:12px;line-height:1.3}
.pc-tutorial-entry-hint[hidden]{display:none}
.pc-tutorial-entry-hint .corner-map{box-sizing:border-box;flex:0 0 36px;height:29px;border:1px solid #c8bfdc;background:#fff;border-radius:4px;display:grid;place-items:end;padding:2px}
.pc-tutorial-entry-hint .corner-map img{display:block;width:14px;height:14px;padding:1px;border:1px solid #b69fcf;border-radius:50%;background:#f7f0fc}
.workbench[data-workbench-mobile]>[data-pc-tour-slot] .pc-tutorial-entry-hint{grid-column:1/-1}
.pc-tutorial-buttons{display:flex;gap:6px;justify-content:flex-end}
.pc-tutorial-buttons button{min-height:28px;white-space:nowrap}
.workbench:has(>[data-pc-tour-slot]:not([hidden])){grid-template-rows:auto auto minmax(0,1fr)}
.workbench:has(>[data-pc-tour-slot]:not([hidden]))>.bar{grid-row:1}
.workbench>[data-pc-tour-slot]:not([hidden]){grid-row:2}
.workbench:has(>[data-pc-tour-slot]:not([hidden]))>.columns{grid-row:3}
[data-pc-tour-slot]{min-width:0;border-block-end:1px solid #d7d0eb;background:#f4f1fc}
[data-pc-tour-slot] .pc-tutorial-card{position:static;width:auto;min-height:0;padding:12px 24px;display:grid;grid-template-columns:auto auto minmax(0,1fr) auto;align-items:center;gap:16px;border:0;border-radius:0;background:transparent;box-shadow:none;color:#252445}
[data-pc-tour-slot] .pc-tutorial-card[data-result]{grid-template-columns:minmax(240px,min(36vw,440px)) auto minmax(0,1fr) auto;
  grid-template-areas:"result count title buttons" "result copy copy buttons";align-items:center;align-content:center;row-gap:6px}
[data-pc-tour-slot] .pc-tutorial-card[data-result] .pc-tutorial-result{grid-area:result}
[data-pc-tour-slot] .pc-tutorial-card[data-result] .pc-tutorial-count{grid-area:count;align-self:end}
[data-pc-tour-slot] .pc-tutorial-card[data-result] [data-pc-tutorial-title]{grid-area:title;align-self:end;white-space:normal}
[data-pc-tour-slot] .pc-tutorial-card[data-result] [data-pc-tutorial-copy]{grid-area:copy;align-self:start}
[data-pc-tour-slot] .pc-tutorial-card[data-result] .pc-tutorial-buttons{grid-area:buttons}
[data-pc-tour-slot] [data-pc-tutorial-title]{font-size:16px;white-space:nowrap}
[data-pc-tour-slot] .pc-tutorial-count{margin:0;white-space:nowrap}
[data-pc-tour-slot] [data-pc-tutorial-copy]{margin:0;font-size:14px;line-height:1.45;color:#454268;white-space:pre-line}
[data-pc-tour-slot] .pc-tutorial-buttons{flex-wrap:nowrap;align-items:center;gap:12px}
[data-pc-tour-slot] .pc-tutorial-buttons button{min-height:36px;white-space:nowrap}
[data-pc-tour-slot] [data-pc-tutorial-exit]{order:-1;padding-inline:0;border-color:transparent;background:transparent;color:#625d81}
[data-pc-tour-slot] [data-pc-tutorial-exit]:hover{text-decoration:underline}
[data-pc-tutorial][data-tour] .pc-tutorial-arrow{width:28px;height:18px}
[data-pc-tour-next]{padding-inline:16px;background:#55429c;border-color:#55429c;color:#fff;font-weight:650}
[data-pc-tour-next]:hover{background:#483888}
.workbench[data-workbench-mobile]:has(>[data-pc-tour-slot]:not([hidden]))>[data-mobile-header]{grid-row:1}
.workbench[data-workbench-mobile]>[data-pc-tour-slot] .pc-tutorial-card{
  display:grid;grid-template-columns:auto minmax(0,1fr);gap:2px 8px;padding:6px 10px 5px;align-content:start}
.workbench[data-workbench-mobile]>[data-pc-tour-slot] :is([data-pc-tutorial-copy],.pc-tutorial-buttons){grid-column:1/-1}
.workbench[data-workbench-mobile]>[data-pc-tour-slot] [data-pc-tutorial-title]{font-size:14px;white-space:normal}
.workbench[data-workbench-mobile]>[data-pc-tour-slot] [data-pc-tutorial-copy]{font-size:13px;line-height:1.34}
.workbench[data-workbench-mobile]>[data-pc-tour-slot] .pc-tutorial-buttons{justify-content:space-between;gap:6px}
.workbench[data-workbench-mobile]>[data-pc-tour-slot] .pc-tutorial-buttons button{min-height:44px}
.workbench[data-workbench-mobile]>[data-pc-tour-slot] [data-pc-tutorial-exit]{padding-inline:3px}
`;

export const pcTutorialCoursesMarkup = `
<div class="pc-tutorial-entry" data-pc-tutorial-entry hidden>
  <button type="button" data-start-pc-tutorial aria-expanded="false" aria-controls="pc-tutorial-courses">新手教程</button>
  <section class="pc-tutorial-courses" id="pc-tutorial-courses" aria-label="选择教程" popover="manual" hidden>
    <button type="button" data-pc-course="workbench"><strong>认识工作台</strong><span>看看各区和常用按钮能做什么。</span></button>
    <button type="button" data-pc-course="basic"><strong>跟做一页聊天美化</strong><span>以《少女之书（二）》为例，练习桌面版布局和配色。</span></button>
    <button type="button" data-pc-course-close>关闭</button>
  </section>
</div>`;

export const pcTutorialMarkup = `
<div data-pc-tutorial hidden>
  <div class="pc-tutorial-wash" aria-hidden="true"><span class="pc-tutorial-marker"></span></div>
  <div class="pc-tutorial-arrow" aria-hidden="true"></div>
  <div class="pc-tutorial-wash pc-tutorial-effect" aria-hidden="true" hidden></div>
  <div class="pc-tutorial-origin" aria-hidden="true" hidden><span>上下移动：0</span></div>
  <section class="pc-tutorial-card" aria-label="PC 新手教程">
    <p class="pc-tutorial-count"></p>
    <strong data-pc-tutorial-title></strong>
    <p id="pc-tutorial-copy" data-pc-tutorial-copy role="status"></p>
    <div class="pc-tutorial-entry-hint" data-pc-tutorial-entry-hint hidden>
      <span class="corner-map" aria-hidden="true"><img src="${new URL('./materials/workbench/workshop-butterfly.svg',import.meta.url).href}" alt=""></span>
      <span>在手机酒馆的右下角点蝴蝶，打开绘境。</span>
    </div>
    <figure class="pc-tutorial-result" data-pc-tutorial-result hidden><img alt="少女之书（二）实机效果。消息卡片上方是浅粉色插画和小圆头像，正文有浅色背景，底部是消息操作与输入区。"></figure>
    <div class="pc-tutorial-sample" data-pc-tutorial-sample hidden>
      <label>示例色值 <input type="text" data-pc-tutorial-color readonly></label>
      <button type="button" data-pc-tutorial-copy-color>复制</button>
      <span class="pc-tutorial-sample-status" data-pc-tutorial-copy-status role="status"></span>
    </div>
    <div class="pc-tutorial-buttons">
      <button type="button" data-pc-tutorial-effect hidden>查看效果</button>
      <button type="button" data-pc-tutorial-show hidden>定位目标</button>
      <button type="button" data-pc-tutorial-choose-chat aria-describedby="pc-tutorial-copy" hidden>去选聊天</button>
      <button type="button" data-pc-tour-next hidden>下一步</button>
      <button type="button" data-pc-tutorial-exit>退出教程</button>
    </div>
  </section>
</div>`;

function insideTarget(event,target) {
  return !!target && event.composedPath().includes(target);
}

function targetBounds(node,view) {
  if (!node?.getClientRects().length) return null;
  const rect = node.getBoundingClientRect();
  let left = Math.max(16,rect.left), right = Math.min(view.innerWidth-16,rect.right);
  let top = Math.max(16,rect.top), bottom = Math.min(view.innerHeight-16,rect.bottom);
  for (let parent=node.parentElement; parent && parent !== node.ownerDocument.body; parent=parent.parentElement) {
    const style = view.getComputedStyle(parent);
    const clipsX = /hidden|auto|scroll|clip/.test(style.overflowX);
    const clipsY = /hidden|auto|scroll|clip/.test(style.overflowY);
    if (!clipsX && !clipsY) continue;
    const box = parent.getBoundingClientRect();
    if (clipsX) { left=Math.max(left,box.left); right=Math.min(right,box.right); }
    if (clipsY) { top=Math.max(top,box.top); bottom=Math.min(bottom,box.bottom); }
  }
  return right-left > 10 && bottom-top > 10 ? {left,right,top,bottom} : null;
}

function geometry(element,values) {
  const next = Object.entries(values).map(([key,value])=>key+':'+value).join(';');
  if (element.getAttribute('style') !== next) element.setAttribute('style',next);
}

export function createPcTutorial(document,root,{tourSlot,hasChat,isEditing,onChooseChat,onExit}) {
  const view = document.defaultView;
  const workbench = tourSlot.parentElement;
  const get = selector=>root.querySelector(selector);
  const wash = get('.pc-tutorial-wash'), arrow=get('.pc-tutorial-arrow'), card=get('.pc-tutorial-card');
  const marker=get('.pc-tutorial-marker'), count=get('.pc-tutorial-count');
  const effectWash=get('.pc-tutorial-effect'), originLine=get('.pc-tutorial-origin'), effectButton=get('[data-pc-tutorial-effect]');
  const title=get('[data-pc-tutorial-title]'), copy=get('[data-pc-tutorial-copy]');
  const entryHint=get('[data-pc-tutorial-entry-hint]');
  const result=get('[data-pc-tutorial-result]'), resultImage=result.querySelector('img');
  const sample=get('[data-pc-tutorial-sample]'), sampleInput=get('[data-pc-tutorial-color]');
  const copyColor=get('[data-pc-tutorial-copy-color]'), copyStatus=get('[data-pc-tutorial-copy-status]');
  const locate=get('[data-pc-tutorial-show]'), chooseChat=get('[data-pc-tutorial-choose-chat]');
  const exit=get('[data-pc-tutorial-exit]');
  const advance=get('[data-pc-tour-next]');
  const px = value=>Math.round(value)+'px';
  let steps, index, frame, target, revealer, clicked, activeToken, touring, mobileLesson, restoreChatMode, returnToEdit, chatReturn;
  let bodySample, bodySampleStyle;

  // Display a read-only, step-local example without changing the Tavern message.
  function showBodySample(node=null) {
    if (node === bodySample) return;
    bodySample?.removeAttribute('data-huijing-tutorial-body-sample');
    bodySample = node;
    if (!node) {
      bodySampleStyle?.remove();
      bodySampleStyle=null;
      return;
    }
    if (!bodySampleStyle) {
      bodySampleStyle=document.createElement('style');
      bodySampleStyle.textContent='#chat .mes_text[data-huijing-tutorial-body-sample]:not(:has(> #curEditTextarea))::before{content:"示例正文：窗外落着细雨，桌上放着一封未拆的信。";display:block;color:inherit;font-style:normal;margin:0 0 .4em}';
      document.head.append(bodySampleStyle);
    }
    node.setAttribute('data-huijing-tutorial-body-sample','');
    view.requestAnimationFrame(()=>{
      const chat=node.closest('#chat');
      if (node !== bodySample || !chat?.isConnected) return;
      const message=node.getBoundingClientRect(), visible=chat.getBoundingClientRect();
      if (message.top < visible.top || message.top + 45 > visible.bottom) {
        chat.scrollTop+=message.top - visible.top - 10;
      }
    });
  }

  function placeCard(inBand) {
    const container = inBand ? tourSlot : root;
    if (card.parentElement === container) return;
    const focused = card.getRootNode().activeElement;
    card.removeAttribute('style');
    container.append(card);
    tourSlot.hidden=!inBand;
    if (card.contains(focused)) (focused.hidden ? advance : focused).focus({preventScroll:true});
  }

  function finishChoosingChat() {
    const restore = restoreChatMode;
    restoreChatMode=null;
    returnToEdit=false;
    if (!restore) return;
    const token=activeToken;
    const returning=Promise.resolve(restore());
    chatReturn=returning;
    const settled=()=>{
      if (token === activeToken && chatReturn === returning) chatReturn=null;
    };
    void returning.then(settled,settled);
  }

  function drawHighlight(bounds) {
    const {left,right,top,bottom}=bounds;
    geometry(wash,{left:px(left),top:px(top),width:px(right-left),height:px(bottom-top)});
  }

  function drawTourPointer(bounds,preferredEdge) {
    wash.hidden=arrow.hidden=!bounds;
    if (!bounds) return;
    drawHighlight(bounds);
    const {left,right,top,bottom}=bounds;
    const x=(left+right)/2, y=(top+bottom)/2;
    const reach=32;
    const space={top,right:view.innerWidth-right,bottom:view.innerHeight-bottom,left};
    const edge=space[preferredEdge]>=reach ? preferredEdge : Object.keys(space).reduce((best,side)=>space[side]>space[best] ? side : best,'top');
    const tips={top:[x,top-reach,90],right:[right+reach,y,180],bottom:[x,bottom+reach,270],left:[left-reach,y,0]};
    const [arrowX,arrowY,angle]=tips[edge];
    geometry(arrow,{left:px(arrowX),top:px(arrowY-9),transform:'rotate('+angle+'deg)'});
  }

  function draw(bounds) {
    const width=card.offsetWidth, height=card.offsetHeight, gap=46, inset=16;
    const maxX = view.innerWidth-width-inset, maxY=view.innerHeight-height-inset;
    const clamp = (value,maximum)=>Math.max(inset,Math.min(maximum,value));
    wash.hidden = arrow.hidden = !bounds;
    if (!bounds) {
      geometry(card,{left:px(maxX),top:px(80)});
      return;
    }
    const {left,right,top,bottom}=bounds;
    const x=(left+right)/2, y=(top+bottom)/2;
    let cardX, cardY, arrowX, arrowY, angle;
    if (left-gap-width >= inset) {
      cardX=left-gap-width; cardY=clamp(y-height/2,maxY);
      arrowX=left-gap; arrowY=y; angle=0;
    } else if (right+gap <= maxX) {
      cardX=right+gap; cardY=clamp(y-height/2,maxY);
      arrowX=right+gap; arrowY=y; angle=180;
    } else if (top-gap-height >= inset) {
      cardX=clamp(x-width/2,maxX); cardY=top-gap-height;
      arrowX=x; arrowY=top-gap; angle=90;
    } else {
      cardX=clamp(x-width/2,maxX); cardY=clamp(bottom+gap,maxY);
      arrowX=x; arrowY=bottom+gap; angle=270;
      arrow.hidden = cardY < bottom+gap;
      if (arrow.hidden) cardY=clamp(top-height-14,maxY);
    }
    geometry(card,{left:px(cardX),top:px(cardY)});
    drawHighlight(bounds);
    geometry(arrow,{left:px(arrowX),top:px(arrowY-12),transform:'rotate('+angle+'deg)'});
  }

  function locateTarget() {
    clicked=false;
    steps?.[index]?.reveal?.();
    target?.scrollIntoView({block:'center',inline:'nearest'});
  }
  const stepCopy = step=>typeof step.copy === 'function' ? step.copy() : step.copy;
  function updateSample(step) {
    const value = (typeof step.sampleColor === 'function' ? step.sampleColor() : step.sampleColor) ?? '';
    if (sampleInput.value !== value) {
      sampleInput.value = value;
      copyStatus.textContent = '';
    }
    sample.hidden = !value;
  }
  function showStep() {
    const step = steps[index];
    clicked=false;
    target=revealer=null;
    wash.toggleAttribute('data-outline-only',!!step.outlineOnly);
    wash.hidden=arrow.hidden=true;
    count.textContent=(step.chapter ? step.chapter+' · ' : '')+(index+1)+' / '+steps.length;
    marker.textContent=index+1;
    title.textContent=step.title;
    copy.textContent=stepCopy(step);
    entryHint.hidden=!step.mobileEntryHint;
    showBodySample(step.plainBodySample?.());
    result.hidden=!step.result;
    card.toggleAttribute('data-result',!!step.result);
    if (step.result && resultImage.src !== step.result) resultImage.src=step.result;
    copyStatus.textContent='';
    updateSample(step);
    locate.hidden=effectButton.hidden=effectWash.hidden=originLine.hidden=true;
    chooseChat.hidden=true;
    advance.hidden=false;
    advance.disabled=false;
    advance.textContent=index===steps.length-1 ? '完成引导' : '下一步';
    step.enter?.();
  }
  function next() {
    if (!steps || index>=steps.length-1) return;
    steps[index].leave?.();
    index++;
    if (!steps[index].requiresChat) finishChoosingChat();
    showStep();
  }
  function update() {
    if (!steps) return;
    const step = steps[index];
    showBodySample(step.plainBodySample?.());
    if (step.requiresChat && !hasChat()) {
      target=revealer=null;
      const message = restoreChatMode ? '可以打开一条最近聊天。没有最近聊天时，点「角色管理」，选一个角色。'+
        (returnToEdit ? '打开后会回到编辑模式。' : '打开后会继续当前步骤。') : '需要先打开聊天，才能看到消息卡片。没有最近聊天也可以从「角色管理」选一个角色。';
      const currentCopy=mobileLesson ? restoreChatMode ? '选一个角色打开聊天。选好会自动回到教程。' : '点「打开角色管理」，选一个角色。不用发送消息。' : message;
      if (copy.textContent !== currentCopy) copy.textContent=currentCopy;
      const buttonLabel=mobileLesson ? '打开角色管理' : isEditing() ? '切到体验选聊天' : '去选聊天';
      if (chooseChat.textContent !== buttonLabel) chooseChat.textContent=buttonLabel;
      chooseChat.hidden=!!restoreChatMode;
      if (mobileLesson) advance.hidden=true;
      locate.hidden=sample.hidden=wash.hidden=arrow.hidden=effectButton.hidden=effectWash.hidden=originLine.hidden=true;
      placeCard(true);
      frame=view.requestAnimationFrame(update);
      return;
    }
    finishChoosingChat();
    chooseChat.hidden=true;
    if (chatReturn) {
      advance.hidden=true;
      if (mobileLesson && copy.textContent !== '聊天已打开，正在返回教程…') copy.textContent='聊天已打开，正在返回教程…';
      frame=view.requestAnimationFrame(update);
      return;
    }
    advance.hidden=false;
    placeCard(touring || mobileLesson || !!step.result);
    const nextTarget=step.target?.();
    const effect=step.effect?.();
    const text=nextTarget || !step.missing ? stepCopy(step) : step.missing;
    const message=effect?.status ? text + ' ' + effect.status : text;
    effectButton.hidden=!effect;
    const effectLabel=effect?.active ? '收起示例' : effect?.pending ? '正在打开…' : '查看效果';
    if (effectButton.textContent !== effectLabel) effectButton.textContent=effectLabel;
    effectButton.disabled=!!effect?.pending;
    if (step.followTarget && (nextTarget !== target || copy.textContent !== message)) clicked=false;
    target=nextTarget;
    if (copy.textContent !== message) copy.textContent=message;
    updateSample(step);
    if (target && target !== revealer) {
      revealer=target;
      if (!clicked && !targetBounds(target,view)) {
        step.reveal?.();
        target.scrollIntoView({block:'center',inline:'nearest'});
      }
    }
    const bounds=targetBounds(target,view);
    locate.hidden=touring || mobileLesson || !target || !clicked && !!bounds;
    if (mobileLesson) {
      wash.hidden=!bounds;
      arrow.hidden=true;
      if (bounds) drawHighlight(bounds);
    } else if (clicked) wash.hidden=arrow.hidden=true;
    else if (touring || step.result) drawTourPointer(bounds,step.arrowEdge);
    else draw(bounds);
    const example=targetBounds(effect?.target,view);
    effectWash.hidden=!example;
    if (example) geometry(effectWash,{left:px(example.left),top:px(example.top),width:px(example.right-example.left),height:px(example.bottom-example.top)});
    const origin=step.origin?.();
    originLine.hidden=!origin;
    if (origin) geometry(originLine,{left:px(origin.left),top:px(origin.top),width:px(origin.width)});
    frame=view.requestAnimationFrame(update);
  }
  function clickTarget(event) {
    if (event.button !== 0 || !steps || !insideTarget(event,target)) return;
    clicked=true;
    wash.hidden=arrow.hidden=true;
    locate.hidden=false;
  }
  copyColor.addEventListener('click',async()=>{
    const value=sampleInput.value, token=activeToken, current=index;
    const stillShowing=()=>token===activeToken && current===index && value===sampleInput.value;
    if (!value) return;
    try {
      await view.navigator.clipboard.writeText(value);
      if (stillShowing()) copyStatus.textContent='已复制';
    } catch {
      if (!stillShowing()) return;
      sampleInput.focus({preventScroll:true});
      sampleInput.select();
      copyStatus.textContent='请手动复制';
    }
  });
  locate.addEventListener('click',locateTarget);
  effectButton.addEventListener('click',()=>steps?.[index]?.effect?.()?.toggle());
  // Keep the host from interpreting clicks on the floating card as outside a native drawer.
  for (const type of ['mousedown','touchstart']) card.addEventListener(type,event=>event.stopPropagation());
  chooseChat.addEventListener('click',()=>{
    if (!steps?.[index]?.requiresChat || hasChat() || restoreChatMode) return;
    returnToEdit=isEditing();
    restoreChatMode=onChooseChat({mobile:mobileLesson});
    if (!mobileLesson) advance.focus({preventScroll:true});
  });
  advance.addEventListener('click',()=>{
    if (!steps) return;
    if (index===steps.length-1) onExit();
    else next();
  });
  exit.addEventListener('click',onExit);
  return {
    get active() { return !!steps; },
    get exampleImage() { return steps?.[index]?.exampleImage; },
    start(sequence,{tour=false,mobile=false}={}) {
      steps=sequence;
      index=0;
      touring=tour;
      mobileLesson=mobile;
      card.setAttribute('aria-label',mobile ? '手机新手教程' : 'PC 新手教程');
      workbench.setAttribute('data-pc-tutorial-active','');
      root.toggleAttribute('data-tour',touring);
      placeCard(touring || mobileLesson);
      activeToken={};
      root.hidden=false;
      showStep();
      if (!touring && !mobileLesson) view.addEventListener('click',clickTarget,true);
      update();
      advance.focus({preventScroll:true});
    },
    stop() {
      steps=target=activeToken=null;
      showBodySample(null);
      workbench.removeAttribute('data-pc-tutorial-active');
      placeCard(false);
      restoreChatMode=chatReturn=null;
      returnToEdit=false;
      touring=mobileLesson=false;
      root.removeAttribute('data-tour');
      root.hidden=true;
      view.cancelAnimationFrame(frame);
      view.removeEventListener('click',clickTarget,true);
    },
  };
}
