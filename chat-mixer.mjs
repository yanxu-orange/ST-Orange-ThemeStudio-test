import {installGuides} from './layout-guides.mjs';
import {mountLibrary} from './layout-library.mjs';
import {pageDesk,deskStyle} from './quick-pages.mjs';
import {openMessageGrid} from './message-grid-editor.mjs';
import {typographyFonts,typographyPlans} from './typography-layouts.mjs';
import {fontFamily,fontFaceCss} from './font-library.mjs';
import {pages,pageOptions} from './layout-navigation.mjs';
import {installSizes} from './layout-sizes.mjs';
import {composeChatLayout,withSizes} from './layout-composition.mjs';

const groups={...pageOptions,
  card:['消息卡片','调整双方的头像、姓名和时间。',[
    ['book','少女之书 · 插画叠头像','在「消息卡片装饰」中更换插画'],
    ['small','小圆头像','姓名和时间上下排'],['compact','紧凑横排','姓名和时间排一行'],
    ['portrait','左侧相片','横向照片，信息靠右'],['banner','顶部大图','头像铺满，姓名在下']]],
  type:['字体搭配','页面与聊天同步调整，保留单独设置的页面样式。',[]],
  reasoning:['思维链','只改外观。展开状态由酒馆控制。',[
    ['note','简洁旁注','小标题与实线边框'],['panel','圆角折页','圆角标题与虚线框']]],
  footer:['尾部区','排列楼层、Token、耗时及操作按钮，保留已手动定位的项目。',[
    ['classic','图标底栏','带边框的操作按钮'],['paper','少女之书','文字按钮 Edit 和 More']]],
  paging:['翻页','只在最新回复显示翻页，单条回复自动省略页码。',[
    ['ends','两端翻页','左右分开，不显示页码'],['numbered','两端带页码','左右翻页，页码居中'],
    ['right','右侧翻页','翻页和页码在右侧成组排列'],['dual','双布局模式','单个按钮居中，两个按钮分列页码两侧']]],
  input:['输入区','调整输入框和工具按钮的位置。',[
    ['inline','单行并排','工具在左，发送在右'],['stacked','上下两行','上方写字，下方操作']]]
};
function typeOptions(){
  const faces=Object.entries(typographyFonts).map(([id,font])=>
    '<button data-face="'+id+'" style="font-family:'+fontFamily(font)+','+(id==='serif'?'serif':'sans-serif')+'">'+
    (id==='serif'?'宋体':'黑体')+'<span>山间有来信</span></button>').join('');
  const sizes=[...typographyPlans.filter(p=>p.id==='standard'),...typographyPlans.filter(p=>p.id!=='standard')].map(p=>'<button data-option="'+p.id+'"><b style="font-size:'+p.body+'px">'+p.label+'</b><small>正文 '+p.body+' px</small></button>').join('');
  return '<div role="group" aria-label="字体风格">'+faces+'</div><div role="group" aria-label="字号搭配">'+sizes+'</div>';
}
const styles=`
.workbench .mix{display:none}
.workbench[data-composing]~.phone-rail{display:none!important}
[data-layout-pair]{grid-column:1/-1;display:flex;gap:6px;flex:none}.workbench .directory-heading [data-layout-pair] button{flex:1;min-width:0;width:auto;margin:0;background:var(--blue,#635295);color:white;min-height:36px;border:0;border-radius:7px}.workbench[data-workbench-mobile] .directory-heading [data-layout-pair],.mobile-path:has([data-up]:not([hidden])) [data-layout-pair],.mix .layout-tabs:has([data-chat-layout]){display:none!important}.workbench .mobile-path [data-layout-pair] button{padding:4px 6px;white-space:nowrap}
.workbench .directory-heading [data-mix-launch]{width:100%;grid-column:1/-1;margin-top:7px;background:var(--blue,#635295);color:white;border:none;min-height:36px}
.workbench[data-workbench-mobile] .directory-heading [data-mix-launch],.mobile-path:has([data-up]:not([hidden])) [data-mix-launch]{display:none}
.workbench[data-composing]{
 grid-template-rows:minmax(0,1fr)!important; padding:0!important;
 &>.bar,&>.mobile-top,& .columns>:not(.preview,.mix),& .preview>.preview-bar,& .preview>.preview-status{display:none!important}
 & .columns{display:grid!important;grid-area:1/1/-1/-1!important;grid-template-columns:clamp(325px,30vw,400px) minmax(0,1fr)!important;grid-template-rows:minmax(0,1fr)!important;gap:0!important;padding:0!important}
 & .preview{grid-area:1/2!important;grid-template-rows:minmax(0,1fr)!important;min-height:0}
 & .mix{
  --accent:var(--tone,var(--blue,#635295));--line:var(--rule,var(--hair,#e5dff3));
  --surface:var(--pale,var(--air,#f7f5fc));--tint:var(--soft,var(--wash,var(--surface)));--round:6px;
  display:flex;flex-direction:column;grid-area:1/1;min-height:0;min-width:0;
  background:white;color:var(--ink,inherit);border-right:1px solid var(--line);font-size:14px;line-height:1.5
 }
 & .mix [hidden]{display:none!important}
 & .mix :where(button,select,[data-title-text]){
  margin:0;min-width:0;min-height:36px;box-sizing:border-box;padding:6px 9px;border:1px solid var(--line);
  background:white;border-radius:var(--round);color:inherit;font:inherit
 }
 & .mix :is(button,select){cursor:pointer}
 & .mix button:disabled{opacity:.5;cursor:default}
 & .mix button:enabled:hover{border-color:var(--accent)}
 & .mix :focus-visible{outline:2px solid var(--accent);outline-offset:1px}
 & .mix :is(header,nav,footer,.mix-line,.mix-page){display:flex;align-items:center;justify-content:space-between;gap:7px}
 & .mix header{padding:16px;border-bottom:1px solid var(--line)}
 & .mix header strong{font-size:17px}
 & .mix header button{font-size:13px;min-height:34px;padding:5px 8px;color:var(--accent)}
 & .mix .mix-jump{display:none}
 & .mix header>strong{margin-right:auto}
 & .mix header [data-preview-tone]{white-space:nowrap}
 & .mix header [data-size]{padding-inline:6px}
 @media(max-width:365px){& .mix header button{padding-inline:5px!important;font-size:12px!important}}
 & .mix-body{display:flex;flex:1;min-height:0;overflow:auto;flex-direction:column;gap:14px;padding:16px;scrollbar-width:thin}
 & .mix-body>*{flex:none}
 & .mix .layout-tabs{display:flex;gap:2px;padding:0 9px;border-bottom:1px solid var(--line)}
 & .mix .layout-tabs button{flex:1;background:none;padding:6px 0;border:0;border-radius:0;border-bottom:2px solid transparent;min-height:41px;font-size:14px;white-space:nowrap}
 & .mix .layout-tabs button[aria-pressed=true]{border-color:var(--accent);color:var(--accent);font-weight:700}
 & .mix .layout-tabs button:enabled:hover{color:var(--accent)}
 & .mix .mix-page:not(:has(select:not([hidden]))){display:none}
 & .mix .mix-page select[data-mix-page]{width:100%}
 & .mix [data-native-words] label{display:flex;align-items:center;gap:10px;margin-top:10px;font-size:13px}
 & .mix [data-native-words] input{flex:1;min-width:0;width:0;padding:7px;font:inherit;font-size:16px;background:white;color:inherit;border:1px solid var(--line);border-radius:var(--round)}
 & .mix .head-row,& .mix .head-row label{display:flex;align-items:center;gap:7px;min-height:38px}
 & .mix .head-row{justify-content:space-between;margin-top:5px}
 & .mix .head-row select{max-width:112px;font-size:13px}
 & .mix .head-scope{display:flex;align-items:center;gap:4px;background:var(--surface);padding:3px;border-radius:var(--round)}
 & .mix .head-scope button{flex:1;border:0;background:transparent;font-size:13px}
 & .mix .head-scope button[aria-pressed=true]{background:white;color:var(--accent);font-weight:650;box-shadow:0 1px 4px #25254517}
 & .mix [data-head-controls] input{width:17px;height:17px;accent-color:var(--accent);margin:0}
 & .mix .head-row [role=switch]{appearance:none;width:38px;height:23px;border-radius:20px;padding:3px;background:#98a1b4;cursor:pointer;border:0}
 & .mix .head-row [role=switch]::before{content:"";display:block;background:white;width:17px;height:17px;border-radius:50%}
 & .mix .head-row [role=switch]:checked{background:var(--accent)}
 & .mix .head-row [role=switch]:checked::before{margin-left:15px}
 & .mix .head-row [role=switch]:indeterminate::before{margin-left:7px}
 & .mix[data-head-mode] .mix-options button{padding:8px}
 & .mix[data-head-mode] .mix-options small{display:none}
 & .mix[data-head-mode] .mix-line{min-height:0}
 & .mix[data-head-mode] .mix-body{gap:8px}
 & .mix .mix-page select{flex:1;width:0;font-size:13px;padding-inline:6px}
 & .mix .mix-page button{font-size:13px;white-space:nowrap}
 & .mix .mix-page select[data-sample]{flex:none;width:auto}
 & .mix [data-page-scope][hidden]{display:none}
 & .mix [data-page-scope] button{font-size:13px;min-height:35px}
 & .mix nav{flex-wrap:wrap;gap:2px;background:var(--surface);padding:3px;border:1px solid var(--line);border-radius:var(--round)}
 & .mix nav button{flex:1 1 auto;min-width:44px;white-space:nowrap;text-align:center;padding:3px 0;font-size:13px;border:0;background:transparent}
 & .mix nav button[aria-pressed=true]{background:white;color:var(--accent);box-shadow:0 1px 4px #25254517;font-weight:650}
 & .mix [data-fields] :is(label,div){display:flex;align-items:center;gap:8px;margin-block:10px;justify-content:space-between;min-height:38px}
 & .mix [data-fields] :is(input,select){min-width:0;max-width:58%;min-height:36px}
 & .mix [data-fields] input[type=range]{flex:1}
 & .mix [data-fields] input[type=number]{width:60px}
 & .mix .size-line{flex-wrap:wrap}
 & .mix .size-line select{width:auto}
 & .mix [data-personal] summary{cursor:pointer;padding:10px 0;font-size:14px}
 & .mix [data-personal] div{display:flex;flex-wrap:wrap;gap:6px;margin-block:6px}
 & .mix [data-personal] input{min-width:0;flex:1;border:1px solid var(--line);border-radius:var(--round);padding:6px}
 & .mix [data-personal] button{max-width:100%;overflow-wrap:anywhere}
 & .mix .mix-line{min-height:28px}
 & .mix small{font-size:12px;color:color-mix(in srgb,var(--ink,#393454) 82%,white);line-height:1.5}
 & .mix [data-clear]{margin-inline-start:auto;white-space:nowrap;background:transparent;color:var(--accent);border:0;padding:0;min-height:28px;font-size:13px}
 & .mix .mix-options{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
 & .mix .mix-options button{display:grid;text-align:left;align-content:start;gap:4px;padding:14px 10px;position:relative;overflow-wrap:anywhere}
 & .mix-options [data-option=maiden],& .mix-options [data-option=book]{grid-column:1/-1}
 & .mix-options b{padding-right:15px;font-size:14px}
 & .mix :is(.mix-options,header,.mix-page) button[aria-pressed=true]{background:var(--tint);border-color:var(--accent);color:var(--accent)}
 & .mix-options button[aria-pressed=true]::after{content:'✓';position:absolute;right:9px;top:10px;background:white;border-radius:50%;width:18px;text-align:center;line-height:18px}
 & .mix .mix-options.fonts{display:flex;flex-direction:column;gap:12px}
 & .mix .fonts [role=group]{display:grid;grid-auto-columns:minmax(0,1fr);grid-auto-flow:column;gap:8px}
 & .mix .fonts button{align-content:center;text-align:center;justify-items:center;padding:10px 2px;gap:2px}
 & .mix .fonts button[aria-pressed=true]::after{display:none}
 & .mix .fonts [data-face]{font-size:14px}
 & .mix .fonts [data-face] span{line-height:1.5;font-family:inherit;font-size:19px}
 & .mix .fonts b{padding:0;font-family:var(--sample);font-weight:500;line-height:26px}
 & .mix [data-title-upload]{overflow-wrap:anywhere}
 & .mix [data-title-text]{width:100%;font-size:16px}
 & .mix aside{padding:6px 16px;font-size:13px}
 & .mix [data-issue]{color:#9b402c}
 & .mix footer{border-top:1px solid var(--line);padding:14px 16px}
 & .mix footer button{flex:1;min-height:40px}
 & .mix [data-commit]{background:var(--accent);color:white;border:0;font-weight:600}
 & .mix-options .sketch{display:none}
 &:not([data-workbench-mobile]) .mix-options .sketch{display:block;position:relative;height:64px;background:var(--surface);border-radius:6px;margin-bottom:7px}
 & .sketch::before,& .sketch::after{content:'';position:absolute}
 & .sketch::before{width:26px;height:26px;left:9px;top:10px;border-radius:50%;background:color-mix(in srgb,var(--accent) 40%,white)}
 & .sketch::after{left:42px;right:12px;top:14px;height:5px;background:var(--accent);border-radius:4px;box-shadow:0 11px var(--line),-29px 31px var(--line)}
 & [data-option=book] .sketch{background:linear-gradient(var(--line) 52%,var(--surface) 52%)}
 & [data-option=book] .sketch::before{top:calc(52% - 13px);background:var(--accent)}
 & [data-option=book] .sketch::after{left:44px;right:60%;top:65%;box-shadow:none}
 & [data-option=compact] .sketch::before{width:19px;height:19px}
 & [data-option=compact] .sketch::after{left:35px;top:17px;box-shadow:-20px 22px var(--line),-20px 31px var(--line)}
 & [data-option=portrait] .sketch::before{width:39%;height:44px;border-radius:5px}
 & [data-option=portrait] .sketch::after{left:52%;top:22px;box-shadow:0 11px var(--line)}
 & [data-option=banner] .sketch::before{width:auto;right:9px;height:29px;border-radius:4px}
 & [data-option=banner] .sketch::after{left:10px;right:40%;top:46px;box-shadow:none}
 &[data-workbench-mobile] .columns{grid-template-columns:minmax(0,1fr)!important;grid-template-rows:minmax(0,1fr) var(--quick-height,56%)!important}
 &[data-workbench-mobile] .preview{grid-area:1/1!important}
 &[data-workbench-mobile] .mix{
   --round:10px;grid-area:2/1;background:var(--surface);border:0;border-top:1px solid var(--line);
   & header{padding:7px 13px 0;border:0}
   & header strong{font-size:15px}
   & header button{font-size:13px;border:0;padding-inline:9px}
   & header [data-size],& .kit-note{display:none}
   & .mix-jump{display:flex;gap:5px}
   & .mix-body{gap:6px;padding:6px 13px}
   & .mix:not([data-desk]) .mix-body nav:not([hidden]){display:flex!important;flex-flow:row nowrap!important;justify-content:flex-start;overflow-x:auto;scrollbar-width:thin;max-width:100%;box-sizing:border-box}
   & .mix-body nav button{flex:1 0 auto!important;width:auto!important;min-height:38px;padding-inline:9px}
   & .mix-body .size-line label{width:auto;flex:none}
   & .mix-body [data-fields] label{display:flex;flex-flow:row nowrap}
   & .mix-body [data-fields] select{flex:1;width:0}
   & .mix-page select{min-height:37px}
   & .head-row input[role=switch]{margin-right:3px}
   & .mix-body:has(.fonts) .mix-line{min-height:22px}
   & .mix-body .mix-options.fonts{gap:7px}
   & .mix-body .mix-options.fonts button{padding:5px 2px}
   & .mix-body .mix-options.fonts [data-face] span{font-size:17px}
   & .mix-body:has([data-part=card][aria-pressed=true]) .mix-options button{padding:6px 9px;gap:0}
   & .mix-options{gap:7px}
   & .mix-options button{padding:9px 10px;gap:2px}
   & .mix-options:has(> :nth-child(5)) button{padding-block:5px;gap:0}
   & .mix-options:has(> :nth-child(5)){gap:5px}
   & .mix-options b{font-size:13px}
   & .mix-options button[aria-pressed=true]::after{top:8px;right:7px}
   & nav{background:var(--soft)}
   & footer{background:white;padding:8px 13px max(8px,env(safe-area-inset-bottom))}
 }
}`;

export function chatMixer(workbench,host){
  const panel=workbench.ownerDocument.createElement('section');
  panel.className='mix';
  panel.setAttribute('aria-label','快捷设计');
  panel.innerHTML=`<style>${styles}${deskStyle}</style>
  <header><strong>首页与功能页布局</strong><button type="button" data-grip aria-label="拖动调整面板高度，点击切换高度"></button><span class="mobile-scale"><button data-zoom="-1" aria-label="缩小预览">−</button><button data-zoom="0" title="恢复原大小" aria-label="恢复原大小">100%</button><button data-zoom="1" aria-label="放大预览">＋</button></span><span><button data-size="desktop">电脑</button> <button data-size="phone">手机</button></span>
  ${host.jump?'<span class="mix-jump"><button data-jump="ai">看角色</button><button data-jump="user">看自己</button></span>':''}</header>
  <div class="layout-tabs" role="group" aria-label="布局分类">
    <button data-chat-layout>消息卡片</button><button data-other-pages>其他页面</button></div>
  <div class="layout-tabs" data-page-scope role="group" aria-label="其他页面" hidden>
    <button data-shared>共用设计</button><button data-exclusive>页面专享</button>
  </div>
  <div class="mix-body">
  <small data-empty-chat hidden>当前没有可见消息。要预览卡片，请先在酒馆打开一段会话，再回到快捷设计。</small>
  <div class="mix-page">${host.samples?'<select aria-label="示例对话" data-sample><option value="0">长短混排 1/3</option><option value="1">双向翻页 2/3</option><option value="2">单条回复 · 仅下一页</option></select>':''}</div>
  <nav>${Object.entries(groups).map(([key,[label]])=>'<button data-part="'+key+'">'+label+'</button>').join('')}<button type="button" data-dimensions hidden>尺寸</button></nav>
  <button type="button" data-message-grid hidden style="width:100%;margin-bottom:6px">消息卡片布局</button>
<div class="mix-line"><small data-description></small><button data-clear>重置此项</button></div>
  <button hidden data-grid-end type="button">退出网格并使用分区模板</button>
  <div class="mix-options"></div>
  <details data-personal hidden></details>
  </div>
  <aside aria-live="polite"><span data-issue></span><span data-hint></span></aside>
  <footer><button data-cancel>取消</button><button data-commit>应用到草稿</button></footer>`;
  workbench.querySelector('.columns').append(panel);
  const get=q=>panel.querySelector(q);
  let session,sizes;
  const grip=get('[data-grip]');
  let start,dragged;
  const setHeight=h=>workbench.style.setProperty('--quick-height',Math.min(79,Math.max(34,h))+'%');
  grip.onpointerdown=e=>{
    start=[e.clientY,panel.offsetHeight];dragged=false;grip.setPointerCapture(e.pointerId);
  };
  grip.onpointermove=e=>{
    if(!start)return;
    if(Math.abs(e.clientY-start[0])>3)dragged=true;
    if(dragged)setHeight(100*(start[1]+start[0]-e.clientY)/panel.parentElement.clientHeight);
  };
  grip.onlostpointercapture=()=>{start=null};
  grip.onclick=e=>{if(!dragged||!e.detail)setHeight(panel.offsetHeight>panel.parentElement.clientHeight*.6?45:72)};
  get('.mobile-scale').onclick=e=>{
    const step=e.target.dataset.zoom;
    if(step!==undefined)get('[data-zoom="0"]').textContent=Math.round(host.quickZoom(Number(step))*100)+'%';
  };
  function previewSizes(next,tracking,history){
    const s=session;
    if(!s.result&&s.request)return '请先完成当前设置。';
    try{
      const result=withSizes(s.base,s.template,desk.maskSizes(s,next));
      host.paint(result.values);
      if(tracking)return '';
      const undo=history==='undo';
      if(history)(undo?s.sizePast:s.sizeFuture).pop();
      else s.sizeFuture.length=0;
      const stack=undo?s.sizeFuture:s.sizePast;
      stack.push(s.sizes);
      if(stack.length>40)stack.shift();
      s.sizes=next;
      s.result=result;
      status();
      return '';
    }catch(error){
      host.paint(s.result?.values??s.base);
      return error.message;
    }
  }
  const desk=pageDesk(panel,()=>session,host,refreshSelection,previewSizes,status);
  function fontDefaults(s){
    const body=s.base.bodyText;
    return {face:body?.font===typographyFonts.serif?'serif':'sans',
      type:typographyPlans.find(p=>p.body===body?.size)?.id??'standard'};
  }
  const owner=key=>Object.keys(pages).find(page=>pages[page][1].includes(key));

  function status(message=''){
    const s=session,{choices,part,result}=s;
    const activeGrid=!!(result?.values??s.base).messageGrid;
    get('[data-message-grid]').textContent=activeGrid?'编辑消息布局 · 网格':'消息布局 · 自定义卡片';
    const current=choices[part]??(part==='paging'?(result?.values??s.base).messageGrid?.paging:undefined);
    const changed=result&&Object.keys(result.patch).length;
    const hint=!message&&result&&!changed&&Object.keys(choices).length?'与当前草稿一致。':'';
    const grouped=activeGrid&&!s.gridOff&&['card','footer'].includes(part);
    if(s.page==='chat'){
      get('[data-part=footer]').hidden=activeGrid;
      const entry=get('[data-part=card]');
      entry.textContent='消息卡片';
      entry.setAttribute('aria-pressed',String(grouped||part==='card'));
    }
    get('.mix-line').hidden=!!s.sizing;
    get('[data-grid-end]').hidden=!grouped||s.sizing;
    get('.mix-options').style.display=grouped||s.sizing?'none':'';
    if(grouped)get('[data-description]').textContent='这张卡片已用网格排版。改局部请点「编辑消息布局」。';
    if(s.gridOff&&!message)message='已退出网格。应用到草稿前，可点取消恢复。';
    get('[data-issue]').textContent=message;
    get('[data-hint]').textContent=hint;
    get('aside').hidden=!message&&!hint;
    get('[data-clear]').hidden=!current;
    get('[data-clear]').textContent='重置此项';
    for(const button of panel.querySelectorAll('[data-option]'))button.setAttribute('aria-pressed',current===button.dataset.option);
    if(part==='type'){
      const face=choices.face??fontDefaults(s).face;
      for(const button of panel.querySelectorAll('[data-face]'))button.setAttribute('aria-pressed',button.dataset.face===choices.face);
      get('.mix-options').style.setProperty('--sample',fontFamily(typographyFonts[face]));
    }
    get('[data-commit]').disabled=!changed||s.loading||!!s.error||s.shared&&!s.scope.size;
    if(s.sizing){
      get('[data-personal]').hidden=true;
      get('[data-message-grid]').hidden=true;
      for(const b of panel.querySelectorAll('[data-part]'))b.setAttribute('aria-pressed','false');
    }
  }
  function paintSelection(s,values){host.paint(values)}
  function tab(key){
    const s=session;
    delete panel.dataset.desk;
    s.desk=null;s.shared=false;s.targets=[];s.sizing=false;
    sizes?.show(null);
    const page=owner(key);
    get('[data-page-scope]').hidden=true;
    get('[data-other-pages]').setAttribute('aria-pressed','false');
    get('[data-chat-layout]').setAttribute('aria-pressed','true');
    get('[data-dimensions]').hidden=!sizes?.has('chat');
    get('[data-dimensions]').setAttribute('aria-pressed','false');
    get('[data-message-grid]').hidden=!host.samples||key!=='card';
    s.part=key;s.page=page;
    mountLibrary(get('[data-personal]'),s,refreshSelection);
    const parts=pages.chat[1];
    for(const b of panel.querySelectorAll('[data-part]')){
      b.hidden=!parts.includes(b.dataset.part);
      b.setAttribute('aria-pressed',key===b.dataset.part);
      b.style.order=String(parts.indexOf(b.dataset.part)+1);
    }
    get('[data-dimensions]').style.order='20';
    get('[data-empty-chat]').hidden=!(page==='chat')||host.hasMessages();
    if(host.samples){
      get('[data-sample]').hidden=!(page==='chat');
      get('[data-sample]').value=String(host.samples.index);
    }
    if(host.jump)get('.mix-jump').hidden=!(page==='chat');
    get('[data-description]').textContent=key==='card'&&(s.base.avatarDecor||s.base.avatarScale?.working?.avatarDecor||s.base.cardArt)?'装饰保留原位置，请留意图片是否遮住文字。':groups[key][1];
    get('.mix-options').classList.toggle('fonts',key==='type');
    if(key==='type'&&!get('[data-font-samples]')){
      const sheet=panel.ownerDocument.createElement('style');
      sheet.dataset.fontSamples='';
      sheet.textContent=fontFaceCss(...Object.values(typographyFonts));
      panel.append(sheet);
    }
    get('.mix-options').innerHTML=key==='type'?typeOptions():groups[key][2].map(([id,name,detail,note])=>'<button data-option="'+id+'">'+(key==='card'?'<span class="sketch" aria-hidden="true"></span>':'')+'<b>'+name+'</b><small>'+detail+'</small>'+(note?'<small class="kit-note">'+note+'</small>':'')+'</button>').join('');
    paintSelection(s,s.result?.values??s.base);
    s.scene={page,key};
    host.scene(page,key);
    host.revealSample(key);
    get('.mix-body').scrollTop=0;
    status(s.error);
  }
  async function choose(id,tone,face){
    const s=session;
    const key=s.part;
    if(key==='worldCards'&&id&&!tone){
      const next=new Map(s.sizes);
      for(const f of ['gap','side','vertical','top','bottom'])next.delete('detail/worldbook/'+f);
      s.sizes=next;
    }
    if(!tone&&id&&['card','footer'].includes(key)){
      delete s.edits.messageGrid;
      delete s.edits.gridWallpaper;
      delete s.edits.gridPhoto;
      delete s.edits.gridLettering;
      delete s.edits.gridFonts;delete s.edits.gridFontRefs;
    }
    if(tone)s.edits.baseTone=tone;
    else if(key==='type'){
      const base=fontDefaults(s);
      for(const [field,value] of Object.entries({type:id??s.choices.type??base.type,face:face??s.choices.face??base.face})){
        if(id||face)s.choices[field]=value;
        else delete s.choices[field];
      }
    }else if(id){
      s.choices[key]=id;
    }else{
      delete s.choices[key];

    }
    return refreshSelection(s,key);
  }
  async function refreshSelection(s,key){
    const request=++s.request;
    s.result=null;s.error='';status();
    try{
      const template=await composeChatLayout(s.base,...desk.mask(s));
      if(session!==s||request!==s.request)return;
      s.template=template;
      const result=withSizes(s.base,template,desk.maskSizes(s,s.sizes));
      paintSelection(s,result.values);
      if(s.scene?.key.startsWith('heading-'))host.focusHeading(s.scene.page);
      if((s.scene?.page==='chat')&&['card','type','reasoning','input','footer','paging'].includes(key))host.revealSample(key);
      s.result=result;
      status();sizes?.refresh();
    }catch(e){
      if(session!==s||request!==s.request)return;
      status(s.error=e.message+' 请修改或重置此项。');
    }
  }
  function finish(){
    const s=session;
    if(!s)return;
    sizes?.show(null);
    session=null;
    workbench.removeAttribute('data-composing');
    host.exit(s);
    s.focus?.focus({preventScroll:true});
  }
  function size(width){
    for(const b of panel.querySelectorAll('[data-size]'))b.setAttribute('aria-pressed',width===b.dataset.size);
    session.edits.device=width;
    host.width(width);
    if(session.choices.card==='book'||session.choices.footer==='paper')void refreshSelection(session,session.part);
    if(session.scene)host.scene(session.scene.page,session.scene.key);
    if(['footer','paging','input'].includes(session.part))host.revealSample(session.part);
  }
  function open(fresh=false,destination){
    if(session||!host.ready())return;
    session={...host.capture(),choices:{},edits:{},targets:[],restoreHead:{},savedWords:{},request:0,focus:workbench.getRootNode().activeElement};
    Object.assign(session,{template:{values:session.base,patch:{}},sizes:new Map(),sizePast:[],sizeFuture:[]});
    workbench.setAttribute('data-composing','');
    get('[data-cancel]').textContent=fresh?'跳过':'取消';
    get('[data-commit]').textContent='应用到草稿';
    get('[data-zoom="0"]').textContent='100%';
    host.enter(session);
    size(workbench.hasAttribute('data-workbench-mobile')?'phone':session.width);
    session.more=!!destination?.more;
    const mode=destination?.mode??'shared';
    desk.open(mode,destination?.page??(mode==='shared'?'settings':'presets'));
    get('.mix-body').scrollTop=0;
    get('[data-'+mode+']').focus({preventScroll:true});
    if(destination)desk.locate(destination);
  }
  if(host.samples)get('[data-sample]').onchange=e=>{
    if(!session)return;
    host.samples.select(Number(e.target.value));
    if(['footer','paging','input'].includes(session.part))host.revealSample(session.part);else host.jump('ai');
  };
  panel.onclick=event=>{
    const b=event.target.closest('button');
    if(!session||!b||b.disabled)return;
    const d=b.dataset;
    if('chatLayout' in d)return tab('card');
    if('exclusive' in d||'shared' in d||'otherPages' in d){
      sizes?.show(null);
      const mode='exclusive' in d?'exclusive':'shared' in d?'shared':session.lastDesk??'shared';
      session.lastDesk=mode;
      desk.open(mode);
      return;
    }
    if('dimensions' in d){
      const s=session;
      s.sizing=true;
      get('[data-dimensions]').setAttribute('aria-pressed','true');
      status(s.error);
      s.scene={page:s.page,key:s.page==='chat'?'card':'heading-'+s.page};
      host.paint(s.result?.values??s.base);
      sizes.show(s.page);
      get('.mix-body').scrollTop=0;
      return;
    }
    if('gridEnd' in d){
      delete session.edits.messageGrid;
      delete session.edits.gridWallpaper;
      delete session.edits.gridPhoto;
      delete session.edits.gridTitleRadiusChanged;
      delete session.edits.gridLettering;
      delete session.edits.gridFonts;delete session.edits.gridFontRefs;
      session.gridOff=session.edits.exitGrid=true;
      get('[data-description]').textContent=groups[session.part][1];
      return refreshSelection(session,session.part);
    }
    if('messageGrid' in d){
      const target=session;
      const initial=target.result?.values??target.base;
      openMessageGrid(workbench,initial,(messageGrid,wallpaper,patch)=>{
        if(session!==target)return;
        target.gridOff=target.edits.exitGrid=false;
        target.edits.messageGrid=messageGrid;
        if(patch.cardLayout)target.sizes.set('chat/gutter',patch.cardLayout.gutter);
        if(patch.avatarPhoto)target.edits.gridPhoto=patch.avatarPhoto;
        const lettering=patch.avatarScale?.working.metadata??patch.metadata;
        if(lettering){
          target.edits.gridLettering=lettering;
          const prior=(initial.avatarScale?.working??initial).metadata;
          const touched=target.edits.gridFonts??=[];
          for(const role of ['common','ai','user'])for(const key of ['name','time']){
            const changed=['font','fontSource'].some(k=>lettering[role]?.[key]?.[k]!==prior?.[role]?.[key]?.[k]);
            if(changed&&!touched.includes(role+'.'+key))touched.push(role+'.'+key);
          }
        }
        if(Object.hasOwn(patch,'reasoningStyle'))target.edits.gridTitleRadiusChanged=true;
        if(patch.fontRefs)target.edits.gridFontRefs=patch.fontRefs;
        if(wallpaper)target.edits.gridWallpaper=wallpaper;
        for(const k of ['card','footer','paging'])delete target.choices[k];
        target.part='card';
        tab('card');
        void refreshSelection(target,'card');
      },undefined,host.fontChoices?.(),undefined,host.pickImage);
      return;
    }
    if('previewTone' in d)return;
    if(d.jump)return host.jump(d.jump);
    if(d.face)return choose(undefined,undefined,d.face);
    if(d.part)return tab(d.part);
    if(d.size)return size(d.size);
    if('cancel' in d)return finish();
    if('option' in d||'clear' in d)return choose(d.option);
    const s=session;
    if(!('commit' in d)||!s.result)return;
    try{
      if(!host.current(s))throw Error('草稿已变化，请取消后重新搭配。');
      host.apply(s.result.patch);
      finish();
    }catch(e){if(session===s)status(e.message)}
  };
  panel.onkeydown=e=>{
    if(e.key==='Escape'&&session){e.preventDefault();e.stopPropagation();finish()}
  };
  installGuides(workbench.getRootNode());
  function openGrid(destination){
    if(session||!host.ready())return;
    const target=host.capture();
    openMessageGrid(workbench,target.base,(_grid,_wallpaper,patch)=>{
     if(!host.current(target))throw Error('草稿已变化，请取消后重新打开。');
     host.apply(patch);
    },destination,host.fontChoices?.(),host.gridHint?.(),host.pickImage);
  }
  for(const b of workbench.querySelectorAll('[data-message-launch]'))b.onclick=()=>openGrid();
  for(const b of workbench.querySelectorAll('[data-mix-launch]'))b.onclick=()=>open();
  return {open,finish,openGrid,
    attachSizes(objects,metrics){sizes=installSizes(panel,objects,metrics,()=>session,previewSizes)},
    refreshSizes(){sizes?.refresh()},
    state:()=>session,tone:value=>choose(undefined,value)};
}
