import {chapters} from './maiden-chapters.mjs';
import {tutorialVideoChoices} from './tutorial-video.mjs';

export const pcTutorialStyle = `
[data-orientation] .directory [data-mix-launch]:disabled{opacity:1}

[data-orientation]>.columns:has(.orientation-images) .directory{display:none}
.workbench[data-workbench-mobile][data-orientation]:has(.orientation-images,[data-material-panel]:not([hidden])){
  --hj-mobile-preview:min(36%, 260px)!important;
}
[data-orientation] [data-pc-tour-slot]{position:relative;z-index:10032}
[data-orientation] [data-tutorial-status]{display:none}
.orientation-images{grid-row:3;grid-column:1;min-height:0;width:100%;height:100%;z-index:100;border:0;background:white}
[data-orientation] ~ .phone-rail button[data-tour-label]{
  width:min(61px,17.5vw);height:47px;grid-template-rows:24px 17px;align-content:center;
}
[data-orientation] ~ .phone-rail button[data-tour-label]::after{
  content:attr(data-tour-label);font-size:11px;line-height:17px;white-space:nowrap;
}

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
/* Keep the guide outside the inert editor, sharing its rows on mobile. */
.workbench[data-workbench-mobile][data-orientation]{
  &>[data-pc-tour-slot]{
    margin:5px 8px;border:1px solid #c4d1e7;border-inline-start:2px solid #5475ad;
    background:#f7faff;color:#233e68;box-shadow:2px 2px 0 #dae3f25e
  }
  /* Keep navigation in the same header row above every full-width caption. */
  & [data-pc-tour-slot] .pc-tutorial-card{
    position:relative;padding:9px 8px 6px;gap:0 7px;color:inherit;
    grid-template-columns:38px minmax(0,1fr) 55px 57px;
    grid-template-rows:18px minmax(20px,auto) auto;align-items:start;
    font:400 13px/1.4 "Noto Sans SC","Microsoft YaHei",system-ui,sans-serif
  }
  & .pc-tutorial-card::before{
    content:'新手指引';display:grid;place-items:center;position:absolute;inset-block-start:-7px;inset-inline-start:104px;min-height:19px;
    box-sizing:border-box;padding:1px 6px 3px 10px;color:#304a77;
    background:linear-gradient(145deg,#fff0b7,#f7df97);border-block-end:2px solid #7693ca;
    clip-path:polygon(10% 0,100% 0,95% 85%,90% 100%,4% 100%,0 78%,6% 73%);
    font-size:11px;font-weight:700;line-height:1.25;pointer-events:none;white-space:nowrap;z-index:1
  }
  & .pc-tutorial-count{grid-area:1/2;color:#425f92;font-size:12px;font-weight:400;line-height:1.3;font-variant-numeric:tabular-nums}
  & [data-pc-tour-slot] .pc-tutorial-buttons{display:contents}
  & [data-pc-tour-slot] .pc-tutorial-buttons button{font:inherit;min-height:38px;padding:4px 8px;border-radius:7px;color:#264879;border:1px solid #a9bad8;background:#eaf1fc}
  & [data-pc-tour-slot] .pc-tutorial-buttons [data-pc-tutorial-exit]{
    grid-area:1/3/3/4;align-self:center;min-height:30px;padding:0 3px;font-size:12px;color:#48618b;
    text-decoration:underline;text-underline-offset:3px;background:transparent;border:none
  }
  & [data-pc-tour-slot] [data-pc-tour-next]{grid-area:1/4/3/5;align-self:start}
  & [data-pc-tour-slot] .pc-tutorial-buttons [data-tour-back]{grid-area:1/1/3/2;justify-self:start;align-self:start;width:38px;padding:0;display:grid;place-items:center}
  & [data-tour-back][hidden]{display:none!important}
  & [data-pc-tour-slot] [data-pc-tutorial-title]{grid-area:2/2;font-size:14px;line-height:1.35;color:#284777;font-weight:700}
  & [data-pc-tour-slot] :is([data-pc-tutorial-copy],[data-tour-reserve]){
    grid-column:1/-1;grid-row:3;line-height:1.38;font-size:13px;white-space:pre-line;color:#3f506f;
    min-width:0;overflow-wrap:anywhere;padding-block:3px;align-self:start
  }
  & .tour-detail{display:inline-grid;width:100%;vertical-align:top;grid-template-columns:4.65em minmax(0,1fr)}
  & .tour-detail b{white-space:nowrap}
  & [data-pc-tutorial-copy] b{color:#284777;font-weight:650}
  & [data-tour-reserve]{visibility:hidden;pointer-events:none}

  &:has([data-mobile-menu][open])>.columns{display:none}
  & [data-mobile-menu][open]{position:static;grid-area:3/1;min-height:0;max-height:100%;height:100%;border-radius:12px 12px 0 0}
  & [data-mobile-menu] [data-mobile-courses]{display:none}
  & [data-tour-mark]{outline:2px solid #5c7eb7;outline-offset:-2px;opacity:1}
  & button[data-tour-mark]{position:relative}
  & .mobile-dock button[data-tour-mark]{background:#e8effb;color:#263f70;border-color:#6c88b5}
}

[data-pc-tutorial][data-orientation-guide] .pc-tutorial-wash{background:transparent;outline:2px solid #5c7eb7;outline-offset:-2px}
.book-target-fold,
[data-pc-tutorial][data-orientation-guide] .pc-tutorial-marker,
.workbench[data-workbench-mobile][data-orientation] button[data-tour-mark]::after{
  content:'';position:absolute;inset:1px 1px auto auto;width:14px;height:12px;font-size:0;border:0;border-radius:0;pointer-events:none;
  background:linear-gradient(155deg,#fff0b7 12%,#f7df97 68%,#7693ca 71%);
  clip-path:polygon(0 0,100% 0,100% 100%,75% 88%,42% 60%,15% 32%);z-index:1
}

/* Shared orientation vocabulary: area = one translucent field; control = blue frame and yellow corner. */
[data-pc-tutorial][data-orientation-guide]{text-shadow:none}
[data-pc-tutorial][data-orientation-guide] .pc-tutorial-wash{
  background:transparent;outline:3px solid #4264a1;outline-offset:-3px;border-radius:4px
}
[data-pc-tutorial][data-orientation-guide] .pc-tutorial-wash[data-orientation-area]{
  background:#7095dc1c;outline:2px solid #5079bc;outline-offset:-2px
}
[data-pc-tutorial][data-orientation-guide] .pc-tutorial-wash[data-orientation-area] .pc-tutorial-marker{
  inset:2px 2px auto auto;display:block;width:auto;height:auto;padding:1px 6px 2px 8px;
  background:#e5edfc;color:#294b88;border-block-end:2px solid #7196d5;clip-path:none;
  font:700 11px/16px system-ui,sans-serif
}
[data-pc-tutorial][data-orientation-guide] .pc-tutorial-arrow{
  width:var(--orientation-arrow,40px);height:12px;
  background:#4264a1;clip-path:polygon(0 39%,calc(100% - 12px) 39%,calc(100% - 12px) 0,100% 50%,calc(100% - 12px) 100%,calc(100% - 12px) 61%,0 61%)
}
[data-pc-tutorial][data-orientation-desktop] .pc-tutorial-card{
  box-sizing:border-box;width:min(320px,calc(100vw - 22px));max-height:calc(100dvh - 22px);overflow:visible;
  padding:12px 13px;color:#233e68;background:#f7faff;border:1px solid #92a8d0;
  border-inline-start:3px solid #4264a1;border-radius:5px;box-shadow:0 5px 20px #36557f31
}
[data-pc-tutorial][data-orientation-desktop] .pc-tutorial-card::before{
  content:'新手指引';position:absolute;inset-block-start:-8px;inset-inline-end:12px;padding:1px 8px 2px;
  font:700 11px/16px system-ui,sans-serif;background:#f7df97;color:#304a77;border-block-end:2px solid #7693ca
}
[data-pc-tutorial][data-orientation-desktop] .pc-tutorial-card{display:flex;flex-direction:column}
[data-pc-tutorial][data-orientation-desktop] .pc-tutorial-buttons{margin-top:auto;padding-block-start:4px}
[data-pc-tutorial][data-orientation-desktop] .pc-tutorial-count{color:#4264a1}
[data-pc-tutorial][data-orientation-desktop] [data-pc-tutorial-copy]{white-space:pre-line;overflow-wrap:anywhere;line-height:1.53}
[data-pc-tutorial][data-orientation-desktop] [data-pc-tutorial-copy] b{color:#284777}
[data-pc-tutorial][data-orientation-desktop] .pc-tutorial-buttons{flex-wrap:wrap;gap:6px}
[data-pc-tutorial][data-orientation-desktop] [data-pc-tour-next]{background:#416599}
.workbench[data-workbench-mobile][data-orientation] .pc-tutorial-card[data-orientation-dense] [data-pc-tutorial-copy]{
  font-size:12px;line-height:1.33
}
.workbench[data-workbench-mobile][data-orientation] [data-tour-mark]{outline-width:3px}
@media(prefers-reduced-motion:no-preference){
  .book-target-fold,
  [data-pc-tutorial][data-orientation-guide] .pc-tutorial-marker,
  .workbench[data-workbench-mobile][data-orientation] button[data-tour-mark]::after{animation:orientation-fold-in 230ms ease-out both}
  @keyframes orientation-fold-in{from{opacity:.35;transform:translate(-2px,2px)}to{opacity:1;transform:none}}
}

`;

export const pcTutorialCoursesMarkup = video=>`
<div class="pc-tutorial-entry" data-pc-tutorial-entry hidden>
  <button type="button" data-start-pc-tutorial ${video?'data-hj-pc-tool="tutorial"':''} aria-expanded="false" aria-controls="pc-tutorial-courses">新手教程</button>
  <section class="pc-tutorial-courses" id="pc-tutorial-courses" aria-label="选择教程" popover="manual" hidden>
    ${video?tutorialVideoChoices(false):`
    <button type="button" data-pc-course="workbench"><strong>认识工作台</strong><span>看看各区和常用按钮能做什么。</span></button>
    <button type="button" data-pc-course="basic"><strong>跟做《少女之书》</strong><span>从空白稿开始，分 ${chapters.length} 章完成一套酒馆主题。</span></button>`}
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
    <figure class="pc-tutorial-result" data-pc-tutorial-result hidden><img alt="聊天美化练习效果。消息卡片上方是浅粉色插画和小圆头像，正文有浅色背景，底部是消息操作与输入区。"></figure>
    <div class="pc-tutorial-sample" data-pc-tutorial-sample hidden>
      <label>示例色值 <input type="text" data-pc-tutorial-color readonly></label>
      <button type="button" data-pc-tutorial-copy-color>复制</button>
      <span class="pc-tutorial-sample-status" data-pc-tutorial-copy-status role="status"></span>
    </div>
    <div class="pc-tutorial-buttons">
      <button type="button" data-pc-tutorial-effect hidden>查看效果</button>
      <button type="button" data-pc-tutorial-show hidden>定位目标</button>
      <button type="button" data-pc-tutorial-choose-chat aria-describedby="pc-tutorial-copy" hidden>去选聊天</button>
      <button type="button" data-tour-back hidden>上一步</button>
      <button type="button" data-pc-tour-next hidden>下一步</button>
      <button type="button" data-pc-tutorial-exit>退出教程</button>
    </div>
  </section>
</div>`;

function insideTarget(event,target) {
  return !!target && event.composedPath().includes(target);
}

function targetBounds(node,view,orientation=false) {
  if (!node?.getClientRects().length) return null;
  const rect = node.getBoundingClientRect();
  const inset = orientation ? 3 : 16;
  let left = Math.max(inset,rect.left), right = Math.min(view.innerWidth-inset,rect.right);
  let top = Math.max(orientation?3:16,rect.top), bottom = Math.min(view.innerHeight-(orientation?4:16),rect.bottom);
  for (let parent=node.parentElement; parent && parent !== node.ownerDocument.body; parent=parent.parentElement) {
    const style = view.getComputedStyle(parent);
    const clipsX = /hidden|auto|scroll|clip/.test(style.overflowX);
    const clipsY = /hidden|auto|scroll|clip/.test(style.overflowY);
    if (!clipsX && !clipsY) continue;
    const box = parent.getBoundingClientRect();
    if (clipsX) { left=Math.max(left,box.left); right=Math.min(right,box.right); }
    if (clipsY) { top=Math.max(top,box.top); bottom=Math.min(bottom,box.bottom); }
  }
  if(orientation && node.hasAttribute('data-mobile-rename'))left=Math.max(inset,left-5);
  return right-left > 10 && bottom-top > 10 ? {left,right,top,bottom} : null;
}

function geometry(element,values) {
  const next = Object.entries(values).map(([key,value])=>key+':'+value).join(';');
  if (element.getAttribute('style') !== next) element.setAttribute('style',next);
}

export function createPcTutorial(document,root,{tourSlot,hasChat,isEditing,onChooseChat,onExit,onOrientationLayout}) {
  const view = document.defaultView;
  const workbench = tourSlot.parentElement;
  const get = selector=>root.querySelector(selector);
  const wash = get('.pc-tutorial-wash'), arrow=get('.pc-tutorial-arrow'), card=get('.pc-tutorial-card');
  const marker=get('.pc-tutorial-marker'), count=get('.pc-tutorial-count');
  const effectWash=get('.pc-tutorial-effect'), originLine=get('.pc-tutorial-origin'), effectButton=get('[data-pc-tutorial-effect]');
  const title=get('[data-pc-tutorial-title]'), copy=get('[data-pc-tutorial-copy]');
  const result=get('[data-pc-tutorial-result]'), resultImage=result.querySelector('img');
  const sample=get('[data-pc-tutorial-sample]'), sampleInput=get('[data-pc-tutorial-color]');
  const copyColor=get('[data-pc-tutorial-copy-color]'), copyStatus=get('[data-pc-tutorial-copy-status]');
  const locate=get('[data-pc-tutorial-show]'), chooseChat=get('[data-pc-tutorial-choose-chat]');
  const exit=get('[data-pc-tutorial-exit]');
  const back=get('[data-tour-back]');
  const advance=get('[data-pc-tour-next]');
  const px = value=>Math.round(value)+'px';
  let steps, index, frame, target, revealer, clicked, activeToken, touring, mobileLesson, restoreChatMode, returnToEdit, chatReturn;
  let bodySample, bodySampleStyle;

  // Display a read-only, step-local example without changing the Tavern message.
  function showBodySample(sample) {
    const node=sample?.node ?? null;
    const ink=sample?.customInk ? 'inherit' : 'example';
    if (node && node.getAttribute('data-huijing-tutorial-body-sample') !== ink)
      node.setAttribute('data-huijing-tutorial-body-sample',ink);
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
      const scope='#chat .mes_text[data-huijing-tutorial-body-sample]';
      bodySampleStyle.textContent=scope+':not(:has(> #curEditTextarea))::before{content:"示例正文：窗外落着细雨。";display:block;color:inherit;background:#fbf7f5;text-shadow:none;font-style:normal;margin:0 0 .4em;padding:.15em .3em}'+
        scope+'[data-huijing-tutorial-body-sample="example"]:not(:has(> #curEditTextarea))::before{color:#51465d}';
      document.head.append(bodySampleStyle);
    }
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

  // Use a quiet line from the side nearest the explanation. No line crosses
  // another action; the outline/fold remains the fallback when space is tight.
  function orientArrow(bounds,element,preferred){
    const cardBox=card.getBoundingClientRect(),scope=workbench.getRootNode();
    const {left,right,top,bottom}=bounds,x=(left+right)/2,y=(top+bottom)/2;
    const edges={top:[x,top,0,-1,90],bottom:[x,bottom,0,1,270],left:[left,y,-1,0,0],right:[right,y,1,0,180]};
    const near=Object.keys(edges).sort((a,b)=>{
      const d=k=>Math.hypot(edges[k][0]-(cardBox.left+cardBox.width/2),edges[k][1]-(cardBox.top+cardBox.height/2));
      return d(a)-d(b);
    });
    for(const edge of [...new Set([preferred,...near].filter(Boolean))]){
      if(element?.closest('.mobile-dock')&&/left|right/.test(edge))continue; // Do not cross adjacent dock labels.
      const [mx,my,dx,dy,angle]=edges[edge];
      for(const fraction of [.5,.22,.78]){
        const ex=dx ? mx : left+(right-left)*fraction;
        const ey=dy ? my : top+(bottom-top)*fraction;
        for(const length of [48,36,26]){
          const clear=[6,length/2,length].every(distance=>{
            const cx=ex+dx*distance,cy=ey+dy*distance;
            if(cx<4||cy<4||cx>view.innerWidth-4||cy>view.innerHeight-4)return false;
            if(cx>cardBox.left-3&&cx<cardBox.right+3&&cy>cardBox.top-3&&cy<cardBox.bottom+3)return false;
            const hit=scope.elementFromPoint(cx,cy)?.closest('button,input,textarea,select,a,summary,[role=button]');
            return !hit||element?.contains(hit);
          });
          if(!clear)continue;
          arrow.hidden=false;
          geometry(arrow,{left:px(ex+dx*(length+3)),top:px(ey+dy*(length+3)-6),'--orientation-arrow':px(length),transform:'rotate('+angle+'deg)'});
          return;
        }
      }
    }
    arrow.hidden=true;
  }

  function drawOrientation(bounds,step){
    const desktop=step.orientationDesktop;
    if(desktop){
      const W=view.innerWidth,H=view.innerHeight,pad=12;
      const directory=workbench.querySelector('.directory')?.getBoundingClientRect();
      const editor=workbench.querySelector('.preview')?.getBoundingClientRect();
      const bar=workbench.querySelector('.bar')?.getBoundingClientRect();
      const inspector=workbench.querySelector('.inspector')?.getBoundingClientRect();
      const zone=target?.closest('.directory')?'directory':target?.closest('.inspector')?'inspector':
        target?.closest('.preview')?'preview':'tools';
      const top=Math.max(64,(bar?.bottom||54)+22),widthLimit=Math.min(320,W-pad*2);
      let width=widthLimit,x=pad;
      if(zone==='directory'){
        x=(directory?.right||pad)+14;
      }else if(zone==='inspector'){
        x=(inspector?.left||W-pad)-width-14;
      }else if(zone==='preview'){
        const leftSpace=Math.round((editor?.left||0)-pad*2),rightEdge=(editor?.right||W)+10,rightSpace=Math.round(W-rightEdge-pad);
        if(rightSpace>=234){width=Math.min(width,rightSpace);x=rightEdge}
        else if(leftSpace>=234){width=Math.min(width,leftSpace);x=pad}
        // A narrow window with no side rail: keep clear of the preview's top controls.
        else {width=Math.min(width,260);x=W-width-pad;}
      }else {
        x=(W-width)/2;
      }
      const y=zone==='preview'&&x+width<W&&x<(editor?.right||0)&&x+width>(editor?.left||W)?top+57:top;
      // Size for the longest explanation in each zone, not for each individual target.
      // Both the upper-left corner and the navigation baseline stay fixed during a zone.
      const minHeight=zone==='directory'?346:zone==='preview'?224:166;
      geometry(card,{
        left:px(Math.max(pad,Math.min(x,W-width-pad))),top:px(Math.min(y,Math.max(42,H-minHeight-pad))),
        width:px(width),'min-height':px(minHeight)
      });
    }
    wash.hidden=!bounds;
    arrow.hidden=true;
    if(!bounds)return;
    drawHighlight(bounds);
    if(!step.area)orientArrow(bounds,target,desktop?step.arrowEdge:null);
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
  function clearMarks(){
    const scope=workbench.getRootNode();
    scope.querySelectorAll('[data-tour-mark]').forEach(el=>el.removeAttribute('data-tour-mark'));
    scope.querySelectorAll('[data-tour-label]').forEach(el=>el.removeAttribute('data-tour-label'));
  }
  // All captions in one band size the same grid cell, even when text wraps
  // or the user increases font size. The navigation controls stay stationary.
  function renderCaption(node,step){
    node.replaceChildren();
    for(const line of stepCopy(step).split('\n')){
      if(node.childNodes.length)node.append('\n');
      const label=line.match(/^[^：　]+[：　]/)?.[0];
      if(!label){node.append(line);continue}
      const row=document.createElement('span');
      if(label.endsWith('　'))row.className='tour-detail';
      const bold=document.createElement('b');
      bold.textContent=label;
      row.append(bold,line.slice(label.length));
      node.append(row);
    }
  }
  function setBand(position){
    if(workbench.dataset.placement===position)return;
    card.querySelectorAll('[data-tour-reserve]').forEach(el=>el.remove());
    if(!position){delete workbench.dataset.placement;return;}
    workbench.dataset.placement=position;
    for(const step of steps){
      if(step.position!==position||step.dense)continue;
      const spacer=document.createElement('span');
      spacer.setAttribute('aria-hidden','true');
      spacer.dataset.tourReserve='';
      renderCaption(spacer,step);
      card.append(spacer);
    }
  }
  let releaseHeader;
  function enableHeader(step){
    releaseHeader?.();
    if(!step.interactive)return;
    const header=workbench.querySelector('[data-mobile-header]');
    const target=step.target();
    const others=[...header.children].filter(child=>!child.contains(target)&&!child.inert);
    for(const child of others)child.inert=true;
    header.inert=false;
    const open=event=>{event.stopImmediatePropagation();step.activate();onOrientationLayout?.()};
    if(step.activate)target.addEventListener('click',open,true);
    releaseHeader=()=>{
      target.removeEventListener('click',open,true);
      for(const child of others)child.inert=false;
      header.inert=true;
      releaseHeader=null;
    };
  }
  function showStep() {
    const step = steps[index];
    clicked=false;
    target=revealer=null;
    wash.toggleAttribute('data-outline-only',!!step.outlineOnly);
    wash.toggleAttribute('data-orientation-area',!!step.area);
    card.toggleAttribute('data-orientation-dense',!!step.dense);
    wash.hidden=arrow.hidden=true;
    count.textContent=(step.chapter ? step.chapter+' · ' : '')+(index+1)+' / '+steps.length;
    marker.style.top='';
    marker.textContent=step.area ? '新手指引' : index+1;
    title.textContent=step.title;
    if(step.orientation||step.orientationDesktop)renderCaption(copy,step);
    else copy.textContent=stepCopy(step);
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
    advance.textContent=index===steps.length-1 ? (step.orientation?'完成':'完成引导') : '下一步';
    back.hidden=!(touring || step.orientation) || !index;
    exit.textContent='退出教程';
    if(step.orientation){
      clearMarks();
      const moveBand=workbench.dataset.placement!==step.position;
      setBand(step.position);
      enableHeader(step);
      for(const [id,label] of step.icons||[])
        workbench.getRootNode().querySelector('.phone-rail [data-'+id+']')?.setAttribute('data-tour-label',label);
      back.innerHTML='<svg aria-hidden="true" width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4l-6 6 6 6"/></svg>';
      back.setAttribute('aria-label','上一步');
      if(moveBand&&!view.matchMedia('(prefers-reduced-motion: reduce)').matches)
        card.animate([{opacity:.55},{opacity:1}],{duration:170});
    }
    step.enter?.();
    // Allocate the preview before WebKit delivers the new panel size.
    if(step.orientation)onOrientationLayout?.();
    for(const selector of step.marks||[])
      workbench.querySelector(selector)?.setAttribute('data-tour-mark','');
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
    placeCard(!step.orientationDesktop && (touring || mobileLesson || !!step.result));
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
    if (copy.textContent !== message && !(step.orientation || step.orientationDesktop)) copy.textContent=message;
    updateSample(step);
    if(step.orientation && target){
      // The local image list can finish loading after the first layout.
      const visible=targetBounds(target,view,true);
      if(!visible || visible.bottom-visible.top < target.offsetHeight-1){
        const scroller=target.closest('.inspector,.directory');
        if(scroller){
          const box=scroller.getBoundingClientRect(),rect=target.getBoundingClientRect();
          if(rect.top<box.top||rect.bottom>box.bottom)
            scroller.scrollTop+=(rect.top+rect.bottom-box.top-box.bottom)/2;
        }
      }
    }
    if (target && target !== revealer) {
      revealer=target;
      if (!step.orientation && !clicked && !targetBounds(target,view)) {
        step.reveal?.();
        target.scrollIntoView({block:'center',inline:'nearest'});
      }
    }
    const bounds=targetBounds(target,view,step.orientation||step.orientationDesktop);
    locate.hidden=touring || mobileLesson || !target || !clicked && !!bounds;
    if (step.orientationDesktop || step.orientation) drawOrientation(bounds,step);
    else if (mobileLesson) {
      wash.hidden=!bounds;
      arrow.hidden=true;
      if (bounds) {
        if(step.orientation)marker.style.top=bounds.top<14?'0px':'';
        drawHighlight(bounds);
      }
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
  back.addEventListener('click',()=>{
    if(!steps||!(touring||steps[index].orientation)||!index)return;
    steps[index].leave?.();
    index--;
    showStep();
    if(!index)advance.focus({preventScroll:true});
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
      root.toggleAttribute('data-orientation-guide',!!(sequence[0].orientation||sequence[0].orientationDesktop));
      root.toggleAttribute('data-orientation-desktop',!!sequence[0].orientationDesktop);
      if(sequence[0].orientation){
        workbench.setAttribute('data-orientation','');
        workbench.querySelector('[data-mobile-header]').inert=true;
        workbench.getRootNode().querySelector('.phone-rail').inert=true;
      }
      steps=sequence;
      index=0;
      touring=tour;
      mobileLesson=mobile;
      card.setAttribute('aria-label',mobile ? '手机新手教程' : 'PC 新手教程');
      workbench.setAttribute('data-pc-tutorial-active','');
      root.toggleAttribute('data-tour',touring);
      placeCard(!sequence[0].orientationDesktop && (touring || mobileLesson));
      activeToken={};
      root.hidden=false;
      showStep();
      if (!touring && !mobileLesson) view.addEventListener('click',clickTarget,true);
      update();
      advance.focus({preventScroll:true});
    },
    stop() {
      if(steps?.[index]?.orientation){
        steps[index].leave?.();
        releaseHeader?.();
        workbench.querySelector('[data-mobile-header]').inert=false;
        workbench.getRootNode().querySelector('.phone-rail').inert=false;
        clearMarks();
        setBand(null);
      }
      workbench.removeAttribute('data-orientation');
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
