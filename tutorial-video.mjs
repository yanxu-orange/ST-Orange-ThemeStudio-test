const prepTitle='怎么从零开始做美化的准备篇';
const prepMarkup=`<dialog class="tutorial-prep-dialog" aria-labelledby="tutorial-prep-title">
 <header><button type="button" data-prep-back>返回</button></header>
 <article data-prep-article>
 <h2 id="tutorial-prep-title">${prepTitle}</h2>
 <h3>1. 确定想要制作的主题</h3><p>题材、颜色搭配、画面效果。</p><h3>2. 安排好全局字体字号、各个页面的标题样式</h3><h3>3. 想好头像和正文怎么排</h3><p>可以在「消息卡片布局」里选一个接近你想法的布局，预览头像和正文的位置。点「应用到草稿」后，还能调整头像区高度和正文间距。</p><h3>4. 只有模糊灵感，画不出具体画面</h3><p>让 AI 给你画概念图：</p><blockquote>我想要画一个 XXX 的横版封面，（需要一个贴[矩形/圆形]照片的位置）有 XXX 元素，颜色包括XXX。你有什么建议？你可以通过反问我的方式帮我补全灵感。这是我的灵感参考图，你可以看看。等我们把画面定下来，再帮我画一张概念图。</blockquote><h3>5. 如何准备素材</h3><ul><li><strong>素材：</strong>小红书图标素材分享、底图分享、溶图分享，Pinterest、即梦生图、Gemini和 GPT 生图。</li><li><strong>排版：</strong>在小红书、Pinterest 看封面设计、PPT 设计、排版设计、美工教程。</li><li><strong>灵感：</strong>看摄影作品；底图分享；配色视频；Pinterest；也可以让 AI 给你介绍历史上有重大影响的美术风格（豆包都行），然后去搜索，看看有没有感兴趣的。</li></ul>
 </article>
</dialog>`;

function mountPreparation(root,workbench){
 const doc=workbench.ownerDocument, host=doc.createElement('div');
 host.innerHTML=prepMarkup;
 const dialog=host.firstElementChild, back=dialog.querySelector('[data-prep-back]');
 workbench.append(dialog);
 let opener;
 for(const trigger of root.querySelectorAll('[data-tutorial-prep]'))trigger.addEventListener('click',event=>{
  event.stopPropagation();
  if(dialog.open)return;
  opener=trigger;
  dialog.showModal();
  dialog.scrollTop=0;
  back.focus({preventScroll:true});
 });
 back.onclick=event=>{event.stopPropagation();dialog.close();};
 dialog.addEventListener('close',()=>{const target=opener;opener=null;if(target?.isConnected)target.focus({preventScroll:true});});
 return {active:()=>Boolean(opener)};
}

const directory=[
 ['maiden-1','共用外观与顶栏'],
 ['maiden-2','九页图文标题','maiden-mobile-2'],
 ['maiden-3','消息布局与翻页','maiden-mobile-3'],
 ['maiden-4','头像装饰与思维链入口'],
 ['maiden-5','正文设计'],
 ['maiden-6','消息底栏'],
 ['maiden-7','输入区域'],
 ['maiden-8','封面精修','maiden-mobile-8'],
 ['maiden-9','体验与保存'],
];
const standalone={
 workbench:['workbench-intro','认识工作台'],
 layout:['workbench-layout','如何使用消息卡片与页面布局'],
 'status-intro':['status-intro','认识状态栏工作台'],
 'status-group':['status-group','如何使用组合'],
 'status-nav':['status-nav','如何设置同页导航'],
 'status-child':['status-child','如何设置打开子页面'],
 'status-fold':['status-fold','如何设置折叠与展开'],
};
const markup=`<dialog class="tutorial-video-dialog" aria-labelledby="tutorial-video-title">
 <header><h2 id="tutorial-video-title"></h2><button type="button" data-video-close aria-label="关闭视频">关闭</button></header>
 <div class="tutorial-video-layout">
  <section class="tutorial-video-player">
   <video controls playsinline preload="metadata" aria-label="教程视频"></video>
   <div class="tutorial-video-controls">
    <button type="button" data-video-play hidden>播放</button><button type="button" data-video-fullscreen hidden>全屏</button>
   </div>
   <p role="status" data-video-status hidden></p>
  </section>
  <nav aria-label="《少女之书·春日藏书》视频目录" hidden><h3>视频目录</h3>
   <ol>${directory.map(([,title],i)=>`<li><button type="button" data-video-chapter="${i}">${i+1}　${title}</button></li>`).join('')}</ol>
  </nav>
 </div>
</dialog>`;

export const tutorialVideoStyle=`
.tutorial-choice.tutorial-manual{color:inherit;text-decoration:none;gap:2px;text-align:left;line-height:1.5}
.tutorial-choice.tutorial-manual:hover,.tutorial-choice.tutorial-manual:focus-visible{background:var(--tint,#eef2fc);border-color:currentColor}
.tutorial-prep-choice button{padding:6px 0;text-align:left;line-height:1.4}
.tutorial-prep-dialog{box-sizing:border-box;width:min(744px,calc(100vw - 28px));max-width:none;max-height:calc(100dvh - 28px);padding:0;border:1px solid var(--rule,#ded8ee);border-radius:8px;background:var(--paper,#fff);color:var(--ink,#25243b);overflow:auto;overscroll-behavior:contain}
.tutorial-prep-dialog::backdrop{background:#2621389e}
.tutorial-prep-dialog header{position:sticky;top:0;z-index:1;display:flex;align-items:center;justify-content:flex-end;padding:8px 24px;background:var(--paper,#fff);border-bottom:1px solid var(--rule,#ded8ee)}
.tutorial-prep-dialog [data-prep-back]{min-height:40px;padding:4px 14px;color:inherit;border:1px solid var(--rule,#d9d4ec);border-radius:4px;background:var(--paper,#fff);font:inherit;cursor:pointer}
.tutorial-prep-dialog [data-prep-back]:focus-visible{outline:2px solid var(--tone,#64509b);outline-offset:2px}
.tutorial-prep-dialog article{padding:20px 28px 29px;font:15px/1.75 system-ui,"Microsoft YaHei","PingFang SC",sans-serif;overflow-wrap:anywhere}
.tutorial-prep-dialog h2,.tutorial-prep-dialog h3{margin:0;color:inherit;font-weight:700;line-height:1.4}
.tutorial-prep-dialog h2{font-size:25px}
.tutorial-prep-dialog h3{font-size:17px;margin-top:21px}
.tutorial-prep-dialog p,.tutorial-prep-dialog li{margin:7px 0 0}
.tutorial-prep-dialog ul{margin:8px 0 0;padding-inline-start:1.4em}
.tutorial-prep-dialog blockquote{margin:8px 0 0;padding:9px 13px;border-inline-start:3px solid var(--tone,#64509b);background:var(--soft,#f2edfb);color:inherit}
@media(max-width:600px){.tutorial-prep-dialog{width:calc(100vw - 16px);max-height:calc(100dvh - 16px)}.tutorial-prep-dialog header{padding:6px 14px}.tutorial-prep-dialog article{padding:16px 17px 22px;font-size:14px}.tutorial-prep-dialog h2{font-size:21px}.tutorial-prep-dialog h3{font-size:16px;margin-top:16px}}

.tutorial-choice{display:grid;gap:8px;margin:0;padding:9px 10px;border:1px solid var(--rule,#d9d4ec);border-radius:8px}
.tutorial-choice-actions{display:flex;gap:8px;margin-top:2px}
.tutorial-choice-actions button{flex:1;min-width:0;text-align:center}
.mobile-sheet [data-mobile-courses] .tutorial-choice{margin:5px 0 7px;padding:8px 10px}
#huijing-mobile-courses .tutorial-manual:not([hidden]){display:grid}
.mobile-sheet [data-mobile-courses] .tutorial-choice-actions button{width:auto;text-align:center;border:1px solid var(--rule,#d9d4ec)}
.tutorial-video-dialog{box-sizing:border-box;width:min(1040px,calc(100vw - 24px));max-width:none;max-height:calc(100dvh - 24px);padding:14px 16px;border:1px solid var(--rule,#ded8ee);border-radius:12px;background:var(--paper,#fff);color:var(--ink,#25243b);overflow:auto;overscroll-behavior:contain}
.tutorial-video-dialog:is([data-kind=workbench],[data-kind=layout],[data-kind^=status-]){width:min(850px,calc(100vw - 24px))}
.tutorial-video-dialog::backdrop{background:#2621389e}
.tutorial-video-dialog header,.tutorial-video-controls{display:flex;align-items:center;justify-content:space-between;gap:10px}
.tutorial-video-dialog header{margin:0 0 11px}
.tutorial-video-dialog h2,.tutorial-video-dialog h3{margin:0;color:inherit}
.tutorial-video-dialog h2{font-size:20px;line-height:1.3}
.tutorial-video-dialog h3{font-size:15px}
.tutorial-video-layout{display:grid;gap:12px;align-items:start}
.tutorial-video-dialog[data-kind=maiden] .tutorial-video-layout{grid-template-columns:minmax(0,1fr) minmax(190px,255px)}
.tutorial-video-dialog video{display:block;width:100%;aspect-ratio:16/9;background:#161522;border-radius:7px;object-fit:contain}
.tutorial-video-dialog video[data-portrait]{aspect-ratio:6/13;width:min(100%,31dvh);margin:auto}
.tutorial-video-dialog video:fullscreen{width:100%;height:100%;max-height:none;border-radius:0}
.tutorial-video-controls{justify-content:flex-end;margin-block-start:7px}
.tutorial-video-dialog button{box-sizing:border-box;min-height:42px;padding:6px 10px;color:inherit;border:1px solid var(--rule,#d9d4ec);border-radius:6px;background:var(--paper,#fff);font:inherit;cursor:pointer}
.tutorial-video-dialog button:focus-visible{outline:2px solid var(--tone,#64509b);outline-offset:2px}
.tutorial-video-dialog nav{min-width:0}
.tutorial-video-dialog ol{display:grid;gap:5px;margin:8px 0 0;padding:0;list-style:none}
.tutorial-video-dialog nav button{display:block;width:100%;min-height:36px;text-align:left;line-height:1.35;overflow-wrap:anywhere}
.tutorial-video-dialog nav button[aria-current=true]{font-weight:650;border-color:var(--tone,#64509b);background:var(--soft,#f2edfb)}
.tutorial-video-dialog p{margin:8px 0 0}
.tutorial-video-dialog [hidden]{display:none!important}
@media (max-width:740px){
 .tutorial-video-dialog,.tutorial-video-dialog:is([data-kind=workbench],[data-kind=layout],[data-kind^=status-]){width:calc(100vw - 16px);max-height:calc(100dvh - 16px);padding:10px}
 .tutorial-video-dialog[data-kind=maiden] .tutorial-video-layout{grid-template-columns:minmax(0,1fr)}
 .tutorial-video-dialog h2{font-size:17px}
 .tutorial-video-dialog nav button{min-height:44px}
}
`;

export function mountTutorialVideo(root,workbench){
 const preparation=mountPreparation(root,workbench);
 const host=workbench.ownerDocument.createElement('div');
 host.innerHTML=markup;const dialog=host.firstElementChild;
 workbench.append(dialog);
 const video=dialog.querySelector('video'),title=dialog.querySelector('h2'),playlist=dialog.querySelector('nav');
 const close=dialog.querySelector('[data-video-close]'),play=dialog.querySelector('[data-video-play]');
 const full=dialog.querySelector('[data-video-fullscreen]'),status=dialog.querySelector('[data-video-status]');
 const lessons=[...playlist.querySelectorAll('button')];
 const doc=video.ownerDocument;
 let opener,request=0,objectUrl=null,loading=null;
 const message=value=>{status.textContent=value;status.hidden=!value};
 function clearSource(){
  loading?.abort();loading=null;
  video.pause();video.removeAttribute('src');video.load();
  if(objectUrl){URL.revokeObjectURL(objectUrl);objectUrl=null}
 }
 function setSource(id,name){
  request++;clearSource();message('');
  video.setAttribute('aria-label',name);
  video.toggleAttribute('data-portrait',id.startsWith('maiden-mobile-'));
  video.poster='/lesson-media/'+id+'.webp';
  video.dataset.mediaSource='/lesson-media/'+id+'.mp4';
  if(!id.startsWith('workbench-')&&!id.startsWith('status-'))video.src=video.dataset.mediaSource;
 }
 async function loadStandalone(){
  const here=request;
  const controller=new AbortController();
  loading=controller;
  message('正在加载视频…');
  try{
   const response=await fetch(video.dataset.mediaSource,{signal:controller.signal});
   if(!response.ok)throw Error('Video response '+response.status);
   const blob=await response.blob();
   if(here!==request||!dialog.open)return;
   objectUrl=URL.createObjectURL(new Blob([blob],{type:'video/mp4'}));
   video.src=objectUrl;message('');void playVideo();
  }catch(error){
   if(here===request&&dialog.open&&error.name!=='AbortError')message('视频未能加载。可以关闭后重新打开。');
  }finally{if(loading===controller)loading=null}
 }
 function select(index,scroll=false){
  const [pc,name,mobile]=directory[index];
  const id=mobile&&opener.dataset.videoDevice==='mobile'?mobile:pc;
  setSource(id,name);
  for(const [i,node] of lessons.entries())node.setAttribute('aria-current',String(i===index));
  play.hidden=false;
  if(scroll)dialog.scrollTop=0;
 }
 async function playVideo(){
  const here=request;
  try{await video.play()}
  catch{if(request===here&&dialog.open&&!video.error)play.hidden=false}
 }
 function open(id,trigger){
  if(dialog.open)return;
  opener=trigger;
  dialog.dataset.kind=id;
  const course=id==='maiden';
  const entry=standalone[id]||standalone.workbench;
  title.textContent=course?'《少女之书·春日藏书》':entry[1];
  playlist.hidden=!course;
  full.hidden=!(doc.fullscreenEnabled&&typeof video.requestFullscreen==='function')&&typeof video.webkitEnterFullscreen!=='function';
  if(course)select(0);
  else{setSource(entry[0],title.textContent);play.hidden=true}
  dialog.showModal();dialog.scrollTop=0;close.focus({preventScroll:true});
  if(!course)void loadStandalone();
 }
 for(const [index,node] of lessons.entries())node.onclick=()=>select(index,true);
 for(const trigger of root.querySelectorAll('[data-tutorial-video]'))trigger.addEventListener('click',()=>open(trigger.dataset.tutorialVideo,trigger));
 close.onclick=()=>dialog.close();
 play.onclick=()=>void playVideo();
 full.onclick=async ()=>{
  try{
   if(doc.fullscreenEnabled&&video.requestFullscreen)await video.requestFullscreen();
   else if(video.webkitEnterFullscreen)video.webkitEnterFullscreen();
  }catch{message('全屏暂不可用，可以在播放器内继续观看。')}
 };
 dialog.addEventListener('cancel',event=>{
  if(!doc.fullscreenElement&&!video.webkitDisplayingFullscreen)return;
  event.preventDefault();
  if(doc.fullscreenElement)void doc.exitFullscreen();
  else video.webkitExitFullscreen?.();
 });
 video.addEventListener('playing',()=>{play.hidden=true;message('')});
 video.addEventListener('pause',()=>{if(dialog.open)play.hidden=false});
 video.addEventListener('error',()=>{if(dialog.open&&video.hasAttribute('src'))message('视频未能加载。可以关闭后重新打开。')});
 dialog.addEventListener('close',()=>{
  request++;clearSource();video.removeAttribute('poster');delete video.dataset.mediaSource;
  opener?.focus({preventScroll:true});opener=null;
 });
 return {active:()=>dialog.open||preparation.active()};
}
