import {cardSnapshot,loadCard,baseCard} from './card-plans.mjs';
import {chatPlans} from './chat-plans.mjs';
import {typographyFonts,typographyPlans} from './typography-layouts.mjs';
import {FONT_LIBRARY,fontFaceCss,fontFamily} from './font-library.mjs';
import {titlePanel,titlePickerStyle,titleKey,readTitles} from './page-title-layouts.mjs';
import {layouts,regions,composeLayout,readLayouts,storageKey} from './preset-layouts.mjs';
import {presetContentCss} from './preset-content-paint.mjs';

// Render only local sample text. Never copy prompts from the host into a layout.
function preview(host,settings,part){
  const root=host.attachShadow({mode:'open'});
  const entry=(name,count)=>`<li class="completion_prompt_manager_prompt"><span class="completion_prompt_manager_prompt_name"><span class="fa-fw">✧</span> ${name}</span><span class="prompt_manager_prompt_tokens">${count}</span></li>`;
  const rows=entry('世界观与时代',128)+entry('叙事视角',56)+(part==='pair'?'':entry('场景描写',92));
  const group=(label,n,open)=>`<section class="bai-bai-preset-group">
    <div class="bai-bai-preset-group-header"><span class="bai-bai-preset-group-title-content"><strong>${open?'⌄':'›'}　${label}</strong></span>
    <span class="bai-bai-preset-group-count">${n} 条</span><i class="bai-bai-preset-group-enable-toggle fa-toggle-on"></i></div>
    ${open?'<div class="bai-bai-preset-group-body-inner"><ul>'+rows+'</ul></div>':''}</section>`;
  root.innerHTML=`<style>
    :host{display:block;text-align:left;pointer-events:none;overflow:hidden;container-type:inline-size}
    *{box-sizing:border-box}ul{margin:0;padding:0}
    .demo{font:var(--sample-size,14px)/1.5 var(--sample-face,system-ui);color:#414b61;padding:10px 0;background:var(--paper);border-radius:10px}
    section{overflow:hidden;border:1px solid #d8deea;border-radius:6px;margin:0 0 10px}
    section:last-child{margin:0}
    .bai-bai-preset-group-header,li{display:flex;align-items:center;gap:8px;padding:10px;background:#f3f5f9}
    .bai-bai-preset-group-header{padding:13px 12px}
    .bai-bai-preset-group-count,.prompt_manager_prompt_tokens{font-size:12px;color:#626d82}
    i{color:#838fa6;margin-left:auto;font-size:16px;width:1.6em;height:.9em;background:currentColor;border-radius:1em;position:relative}
    i:after{content:'';position:absolute;right:.13em;top:.12em;background:#fff;width:.66em;height:.66em;border-radius:50%}
    li{justify-content:space-between;margin-top:4px;background:#fff;border:1px solid #dce1e9;border-radius:4px}
    .bai-bai-preset-group-body-inner{padding:5px 9px 9px;background:var(--paper)}
    @container(max-width:240px){.demo{zoom:.59;padding:8px}li{padding:5px}.bai-bai-preset-group-header{padding:9px}}
  </style><div class="demo"><div id="left-nav-panel"><div id="completion_prompt_manager"><div id="completion_prompt_manager_list">
  ${part==='pair'?group('文风',2,true):part==='entry'?'<ul>'+rows+'</ul>':group('故事设定',3,false)+group('文风',3,part!=='baiGroup')}
  </div></div></div></div>`;
  const style=host.ownerDocument.createElement('style');
  style.textContent=presetContentCss('.demo',{presetContent:settings});
  root.append(style);
}

export const pickerStyle=titlePickerStyle+`
@media(max-width:979px){.workbench [data-layout-launch]{display:none!important}}
.workbench dialog.layout-picker{
  --paper:#fff;
  width:min(1120px,96vw);max-height:92dvh;padding:0;margin:auto;overflow:auto;color:var(--ink);background:white;border:1px solid var(--hair);border-radius:18px;box-shadow:0 22px 80px #10193130;
  &::backdrop{background:#1b254553}
  & header,& footer,& .layout-line{display:flex;gap:10px;align-items:center}
  & header,& footer{padding:16px 24px}
  & header{border-bottom:1px solid var(--hair)}
  & h2{font-size:19px;margin:0;flex:1}
  &[open] h2::before{content:"";display:inline-block;vertical-align:middle;background:var(--wing,url('${new URL('./materials/workbench/feather.png',import.meta.url).href}')) center/contain no-repeat;width:22px;height:18px;margin-right:8px}
  & .layout-preview-title{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}
  & .layout-preview-title h3{margin:0}
  & [data-card-side] button{font-size:12px;padding:4px 9px}
  & [data-card-side] button[aria-pressed=true]{background:var(--air);color:var(--blue);border-color:currentColor}
  & h3{font-size:15px;margin:0 0 12px}
  & h3:not(:first-child){margin-top:22px}
  & button,& input,& select{margin:0;min-height:34px;font-size:14px;border-radius:8px;color:var(--ink);border:1px solid var(--hair);background:white;padding:6px 12px}
  & button:enabled:hover{border-color:var(--blue);color:var(--blue)}
  & header button{border:none;font-size:22px;padding:0 8px}
  & main{display:grid;grid-template-columns:clamp(128px,13vw,170px) minmax(480px,1.48fr) minmax(0,1fr)}
  & main>section,& aside{padding:22px 24px;min-width:0}
  & aside{background:var(--air);border-left:1px solid var(--hair)}
  & main>section{max-height:calc(90dvh - 152px);overflow:auto;padding:14px;background:#f6f8fc}
  & .layout-pages{display:flex;flex-direction:column;gap:5px;padding:14px 10px;border-right:1px solid var(--hair);overflow:auto;max-height:calc(90dvh - 152px)}
  & .layout-pages button{background:transparent;text-align:left;border:none;min-height:34px;padding-inline:14px}
  & .layout-pages button[aria-current=page]{color:var(--blue);background:var(--air);font-weight:650;box-shadow:inset 3px 0 var(--blue)}
  & aside{background:#f6f8fc;padding:14px 16px}
  & .layout-card{background:white;border:1px solid var(--hair);border-radius:14px;padding:14px}
  & .layout-card+.layout-card{margin-top:14px}
  & .layout-card h3:not(:first-child){margin-top:14px}
  & main:has([data-plans]:not([hidden])){height:min(500px,calc(90dvh - 152px))}
  & main:has([data-plans]:not([hidden])) aside{overflow:auto}
  & [data-plans] button{display:grid;width:100%;text-align:left;padding:12px 16px;gap:8px;margin-top:10px}
  & [data-plans] button[aria-pressed=true]{background:var(--air);border-color:var(--blue);color:var(--blue)}
  & .plan-sizes{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
  & .plan-sizes span{font-size:13px}
  & .plan-sizes b{display:block;font-size:14px;font-weight:500;font-variant-numeric:tabular-nums;margin-top:4px}
  & .plan-example{display:grid;gap:6px}
  & .plan-example+.plan-example{border-top:1px solid var(--hair);padding-top:12px;margin-top:12px}
  & .plan-example small{font:13px/1.5 system-ui;color:#586782}
  & [data-specimen]{padding:18px;background:white;border-radius:12px;font-family:var(--sample-face);line-height:1.65;overflow-wrap:anywhere;color:#313851}
  & [data-specimen] .input{padding:8px 10px;border-radius:8px;border:1px solid var(--hair);margin-top:18px}
  & .layout-pages strong{font-size:12px;color:#69778e;padding:6px 14px 0}
  & .input-example{display:grid;grid-template-columns:auto 1fr auto;gap:10px;align-items:center;padding:8px;border:1px solid #c8d2e3;background:#f5f8fc;border-radius:8px;font:14px/1.6 var(--sample-face,system-ui);color:#385079;text-align:left}
  & .input-example span:nth-child(2){color:#62708b;text-align:center;font-size:16px}
  & .input-example:not(.native) span:nth-child(2){padding:10px 6px}
  & .input-example.stacked{grid-template-columns:1fr auto}
  & .input-example.stacked span:nth-child(2){grid-area:1/1/2/3;padding:14px 8px}
  & .card-example{display:block;width:100%;max-height:52vh;object-fit:contain;border-radius:6px}
  & [data-specimen]:has(.card-example){padding:0;background:transparent}
  & .bar-example{padding:14px 0;background:#eef2fa;min-height:105px;color:#425270}
  & .bar-example span{display:block;text-align:center;white-space:nowrap;background:white;padding:7px 0;font-size:13px}
  & .bar-example.island span{margin:0 8px;border-radius:24px;box-shadow:0 2px 8px #24375c20}
  & .thought-example{font:15px/1.7 var(--sample-face,system-ui);text-align:left;color:#455675}
  & .thought-example b{display:inline-block;padding:4px 9px;background:#edf1fa;border-radius:4px;font-size:14px}
  & .thought-example div{margin-top:8px;padding:4px 10px;border-left:1px solid #8494ad}
  & .thought-example.note div{border-left-width:2px;padding:10px 14px}
  & .thought-example.panel b{border-radius:16px;padding:5px 16px}
  & .thought-example.panel div{padding:10px 14px;border:1px dashed #8494ad;border-radius:10px}
  & [data-chat-options] .layout-grid{grid-template-columns:1fr;gap:8px}
  & [data-chat-options] .layout-grid button{display:grid;grid-template-columns:144px 1fr;align-items:center;text-align:left;gap:14px;padding:10px;min-height:82px}
  & [data-chat-options] :is(.input-example,.bar-example,.thought-example){zoom:.56}
  & [data-chat-options] .card-example{height:94px;background:#f7f8fc}
  & [data-card-library] summary{padding-block:9px;cursor:pointer}
  & [data-card-library] input{flex:1;min-width:0}
  & [data-card-library] button:first-child{overflow-wrap:anywhere;flex:1;text-align:left}
  & [data-chat-options] small{display:block;font-size:13px;font-weight:400;margin-top:5px;color:#586782;line-height:1.55}

  & [data-extra] button[aria-pressed=true]{background:var(--air);border-color:var(--blue);color:var(--blue)}
  & [data-body-preview]:not(:empty){padding:0 14px 14px;font-size:13px;color:#414b61}
  & [data-body-preview]:not(:empty)::before{content:'···　省略中间参数　···';display:block;border-top:1px dashed var(--hair);padding-top:7px;color:#697890;font-size:12px;text-align:center}
  & .layout-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
  & .layout-grid button{padding:5px 5px 10px;border-radius:11px;min-width:0;overflow-wrap:anywhere}
  & .layout-grid button[aria-pressed=true]{border-color:var(--blue);box-shadow:0 0 0 1px var(--blue);color:var(--blue);background:var(--air);font-weight:650}
  & .layout-grid button{position:relative}
  & .layout-grid button[aria-pressed=true]::after{content:"✓";position:absolute;top:4px;right:4px;border-radius:50%;background:var(--blue);color:white;width:16px;text-align:center;line-height:16px;font-size:11px}
  & [data-extra] button[aria-pressed=true]::after{content:none}
  & .layout-mini{height:86px;overflow:hidden;margin-bottom:8px;border-radius:7px;background:var(--paper);display:grid;align-items:center}
  & .layout-mini>span{min-width:0;max-height:100%}
  & .layout-demo{border:1px solid var(--hair);border-radius:12px;background:var(--paper);max-height:calc(90dvh - 248px);overflow:auto}
  & p{font-size:13px;line-height:1.65;margin:10px 0 0;color:#656b82}
  & .layout-line{margin-top:12px;flex-wrap:wrap}
  & .layout-line>button:first-child,& .layout-line input{flex:1;min-width:0}
  & .layout-line>button:first-child{text-align:left}
  & footer{border-top:1px solid var(--hair);justify-content:flex-end}
  & footer label{display:flex;gap:6px;align-items:center;flex:1;font-size:14px}
  & footer input{min-height:0;accent-color:var(--blue)}
  & button.layout-apply{background:var(--blue);color:white;padding:8px 22px}
  & button.layout-apply:enabled:hover{color:white;filter:brightness(1.1)}
  & [role=status]{padding:0 24px;color:var(--blue)}
  & [role=status]:empty{display:none}
  & [data-layout-mine]{border-top:1px solid var(--hair);margin-top:10px;padding-top:9px}
  & .pick-image{cursor:pointer;justify-content:space-between}
  & .pick-image span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  & .pick-image strong{border:1px solid var(--hair);border-radius:8px;padding:6px 12px;flex:none;font-weight:500}
  & .layout-saved:empty{display:none}
  & .layout-saved{max-height:285px;overflow:auto;margin-top:14px}
  & .layout-saved .layout-line{margin:0 0 8px}
  & .layout-saved button:first-child{display:flex;align-items:center;gap:12px;padding:7px}
  & .layout-saved button[aria-pressed=true]{background:var(--air);border-color:var(--blue)}
  & .layout-saved .layout-mini{width:126px;flex:none;height:86px;margin:0}
  & .layout-saved strong{font-weight:600;overflow-wrap:anywhere}
  & .layout-saved small{display:block;margin-top:4px;font-size:12px;font-weight:400;color:#656b82}
  & .layout-saved button:last-child{font-size:13px;padding:4px 9px}
  & .layout-saved button:last-child:hover{color:#ad3546;border-color:#ad3546}
  & .layout-saved [data-empty]{padding:18px 10px;text-align:center;background:var(--air);border-radius:8px}
  & .layout-line select{max-width:140px}
  & [role=status]:not(:empty){padding:8px 24px;background:var(--air);font-size:13px}
}
`;
export function installLayoutPicker(work,{read,apply,...heads}){
  const doc=work.ownerDocument,view=doc.defaultView;
  const dialog=doc.createElement('dialog');
  dialog.className='layout-picker';
  dialog.setAttribute('aria-label','布局搭配');
  dialog.innerHTML=`<header><h2>布局库</h2><button type="button" aria-label="关闭">×</button></header>
    <main><nav aria-label="选择布局" class="layout-pages"><button data-typography>页面与输入字号</button><button data-chat-tab="bar">酒馆顶栏</button><strong>单独应用</strong>${Object.entries(chatPlans).slice(1).map(([key,c])=>'<button data-chat-tab="'+key+'">'+c.label+'</button>').join('')}<strong>页面</strong></nav><section>
    <div data-chat-options class="layout-card" hidden><h3>消息卡片</h3><div class="layout-grid"></div></div>
    <details data-card-library class="layout-card" hidden><summary>我的消息卡片</summary>
    <form class="layout-line"><input required maxlength="36" aria-label="卡片模板名称" placeholder="给当前作品的卡片起个名字"><button>保存当前卡片</button></form>
    <div data-card-list></div></details>
    <div data-plans hidden><div class="layout-card"><h3>页面与输入字号</h3></div></div>
    <div class="layout-card" data-head-card><h3>页头</h3></div>
    <div class="layout-card" data-body-card><div data-layout-options></div><details data-layout-mine><summary>我的预设布局</summary>
    <form class="layout-line"><input required maxlength="36" placeholder="给布局起个名字" aria-label="布局名称">
    <select aria-label="保存范围"><option value="all">分组和条目</option><option value="baiGroup">只存分组</option><option value="entry">只存条目</option></select>
    <button>保存</button></form><p>保存在当前浏览器，可跨作品使用。</p><div class="layout-saved"></div></details><div data-extra hidden></div>
    </div></section>
    <aside><div class="layout-preview-title"><h3>搭配预览</h3><div data-card-side hidden><button aria-pressed="true">AI 消息</button><button aria-pressed="false">用户消息</button></div></div><div class="layout-demo"><div data-heading-preview></div><div data-body-preview></div></div>
    <div data-specimen hidden></div><p data-layout-summary></p></aside></main>
    <div role="status"></div><footer><label><input type="checkbox" checked>使用布局配色</label><button>取消</button><button class="layout-apply">应用布局</button></footer>`;
  work.append(dialog);
  const find=q=>dialog.querySelector(q);
  const options=find('[data-layout-options]'),status=find('[role=status]');
  const colors=find('footer input'),save=find('[data-layout-mine] form'),submit=find('.layout-apply');
  let base,changes,result,initial,chosen;
  const equal=(a,b)=>JSON.stringify(a??null)===JSON.stringify(b??null);
  const extraBox=find('[data-extra]'),body=find('[data-body-preview]');
  const choices={
    settings:['版本号与工具栏',['','酒馆原生'],['compact','版本号独立一行']],
    characters:['角色列表',['','酒馆原生'],['rows','小头像列表'],['illustrated','大头像图文']],
    extensions:['操作按钮',['','酒馆原生'],['compact','双列排列']]
  };
  let extra,originalExtra,key,plan;
  function sampleFont(face,size){
    if(FONT_LIBRARY[face]&&!doc.querySelector('style[data-layout-font]')){
      const style=doc.createElement('style');style.dataset.layoutFont='';
      style.textContent=fontFaceCss(...Object.values(typographyFonts));doc.head.append(style);
    }
    const family=fontFamily(face);
    dialog.style.setProperty('--sample-face',family?'"'+family+'",serif':'var(--mainFontFamily,system-ui)');
    dialog.style.setProperty('--sample-size',size+'px');
  }
  const plans=find('[data-plans]'),specimen=find('[data-specimen]'),typeTab=find('[data-typography]');
  function selectPlan(next){
    plan=next;
    const current=heads.readWork();
    const fonts={page:current.sharedText?.font,heading:current.sharedTitles?.font,input:current.composer?.font};
    sampleFont(fonts.page,plan?.page??16);
    submit.disabled=!plan;
    for(const [i,button] of plans.querySelectorAll('button').entries())
      button.setAttribute('aria-pressed',String(typographyPlans[i]===plan));
    const text=(item,key,copy)=>'<span style="font-family:'+(fontFamily(fonts[key])||'inherit')+';font-size:'+item[key]+'px;font-weight:'+(key==='heading'?current.sharedTitles?.weight??500:400)+'">'+copy+'</span>';
    specimen.innerHTML=(plan?[plan]:typographyPlans).map(item=>
      '<div class="plan-example"><small>'+item.label+'</small>'+text(item,'heading','用户设置')+
      '<div style="display:flex;justify-content:space-between">'+text(item,'page','语言')+text(item,'page','简体中文')+'</div>'+
      (plan?'<div class="input">'+text(item,'input','小林，今天有我的信吗？')+'</div>':'')+'</div>'
    ).join('');
    find('[data-layout-summary]').textContent='只调整页面和输入框的字号，保留原字体和聊天正文。';
  }
  for(const item of typographyPlans){
    const button=doc.createElement('button');
    const size=(key,label)=>'<span>'+label+'<b>'+item[key]+' px</b></span>';
    button.innerHTML='<strong>'+item.label+'</strong><span class="plan-sizes">'+
      size('page','页面')+size('heading','标题')+size('input','输入框')+'</span>';
    button.onclick=()=>selectPlan(item);
    plans.firstElementChild.append(button);
  }
  const chatOptions=find('[data-chat-options]');
  let chatKind,chatPlan;
  const sides=find('[data-card-side]');
  function showSide(user){
    [...sides.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(!!i===user)));
    specimen.innerHTML=chatPlans.card.sample(chatPlan,user);
  }
  sides.firstElementChild.onclick=()=>showSide(false);
  sides.lastElementChild.onclick=()=>showSide(true);
  const cards=find('[data-card-library]'),cardList=find('[data-card-list]');
  const cardKey='huijing.layouts.cards.v1';
  function savedCards(){
    const list=JSON.parse(view.localStorage.getItem(cardKey)??'[]');
    if(!Array.isArray(list))throw Error('无法读取卡片模板。');
    return list;
  }
  function listCards(){
    cardList.replaceChildren();
    try{
      for(const {name,saved} of savedCards()){
        const line=doc.createElement('div'),use=doc.createElement('button'),remove=doc.createElement('button');
        line.className='layout-line';use.textContent=name;remove.textContent='删除';
        use.onclick=()=>{
          try{
            const value=cardSnapshot(saved);
            const item=baseCard(value);
            chatPlan={...item,saved:value};
            for(const b of chatOptions.querySelectorAll('[data-chat-plan]'))b.setAttribute('aria-pressed','false');
            showSide(false);
            status.textContent='已选择「'+name+'」';
            find('[data-layout-summary]').textContent='预览显示基础布局。应用时会一并载入保存的卡片装饰。';
            submit.disabled=false;
          }catch(e){status.textContent=e.message}
        };
        remove.onclick=()=>{
          if(!view.confirm('删除卡片模板「'+name+'」？'))return;
          view.localStorage.setItem(cardKey,JSON.stringify(savedCards().filter(x=>x.name!==name)));
          if(chatPlan?.saved)submit.disabled=true;
          listCards();
        };
        line.append(use,remove);cardList.append(line);
      }
    }catch(e){status.textContent=e.message}
  }
  cards.querySelector('form').onsubmit=e=>{
    e.preventDefault();
    const input=cards.querySelector('input'),name=input.value.trim();
    try{
      if(!name)throw Error('请填写卡片模板名称。');
      const list=savedCards();
      if(list.some(i=>i.name===name))throw Error('已有同名卡片。');
      list.unshift({name,saved:cardSnapshot(heads.readWork())});
      view.localStorage.setItem(cardKey,JSON.stringify(list));
      listCards();input.value='';status.textContent='已在此浏览器保存「'+name+'」';
    }catch(e){status.textContent=e.name==='QuotaExceededError'?'浏览器存储空间不足，卡片未保存。':e.message}
  };
  function showChatPlans(kind){
    const section=chatPlans[kind],grid=chatOptions.lastElementChild;
    chatKind=kind;
    if(kind==='card'){cards.hidden=false;listCards()}
    const shared=heads.readTypography();
    sampleFont(shared?.fontSource==='library'?shared.font:'',shared?.size??16);
    chatOptions.firstElementChild.textContent=section.label;
    chatOptions.hidden=false;
    submit.textContent='应用布局';
    grid.replaceChildren();
    function select(item){
      status.textContent='';submit.disabled=false;
      chatPlan=item;
      for(const b of grid.children)b.setAttribute('aria-pressed',String(b.dataset.chatPlan===item.id));
      if(kind==='card'){sides.hidden=false;showSide(false)}else specimen.innerHTML=section.sample(item);
      find('[data-layout-summary]').textContent=kind==='card'?'整套卡片会更换头像排版、正文样式和底栏。只调位置可用「消息布局」。':section.note;
    }
    for(const item of section.items){
      const button=doc.createElement('button');
      button.dataset.chatPlan=item.id;
      button.innerHTML=section.sample(item)+'<span>'+item.label+'<small>'+item.description+'</small></span>';
      button.firstElementChild.setAttribute('aria-hidden','true');
      button.onclick=()=>select(item);
      grid.append(button);
    }
    select(kind==='card'?baseCard(heads.readWork()):section.items[0]);
    if(kind==='card'){
      submit.disabled=true;
      for(const button of grid.children)button.setAttribute('aria-pressed','false');
      find('[data-layout-summary]').textContent='选择一张卡片，预览并应用整套排版。';
    }
  }
  function displayPlans(active){
    sides.hidden=true;cards.hidden=true;cards.open=false;chatOptions.hidden=true;
    chatPlan=null;
    plans.hidden=specimen.hidden=!active;
    find('[data-head-card]').hidden=find('.layout-demo').hidden=active;
    submit.textContent=active?'应用字号':'应用布局';
    if(!active)plan=null;
  }
  for(const entry of dialog.querySelectorAll('[data-typography],[data-chat-tab]'))entry.onclick=event=>{
    const tab=event.currentTarget;
    if(tab.hasAttribute('aria-current'))return;
    for(const button of dialog.querySelectorAll('.layout-pages button'))button.removeAttribute('aria-current');
    tab.setAttribute('aria-current','page');
    displayPlans(true);
    find('[data-body-card]').hidden=find('footer label').hidden=true;
    find('main section').scrollTop=0;
    status.textContent='';
    if(tab!==typeTab){
      plan=null;
      plans.hidden=true;
      showChatPlans(tab.dataset.chatTab);
    }else selectPlan(null);
  };
  function update(){
    if(plan||chatPlan)return;
    submit.disabled=titles.invalid||(!key&&!titles.edited&&extra===originalExtra);
  }
  function showExtras(){
    const page=titles.page;
    for(const b of extraBox.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.value===extra));
    if(page==='presets')return;
    body.replaceChildren();
  }
  function refresh(){
    result=composeLayout(base,changes,colors.checked);
    save.querySelector('select').value=result.entry&&!result.baiGroup?'entry':!result.entry&&result.baiGroup?'baiGroup':'all';
    const target=doc.createElement('div');
    preview(target,result);
    body.replaceChildren(target);
    const affected=Object.keys(regions).filter(k=>!equal(base[k],result[k]));
    key=affected[0];update();
    for(const b of options.querySelectorAll('button')){
      const key=b.dataset.region;
      b.setAttribute('aria-pressed',String(Object.hasOwn(changes,key)?chosen[key]===b.dataset.option:equal(base[key],layouts[key][b.dataset.option][1])));
    }
  }
  for(const [key,label] of Object.entries(regions)){
    const heading=doc.createElement('h3'),grid=doc.createElement('div');
    heading.textContent=label;grid.className='layout-grid';
    if(layouts[key].length===4)grid.style.gridTemplateColumns='repeat(2,minmax(0,1fr))';
    layouts[key].forEach(([name,value],index)=>{
      const b=doc.createElement('button');
      b.dataset.region=key;b.dataset.option=index;
      b.innerHTML='<span class="layout-mini"><span></span></span>';
      preview(b.querySelector('span span'),value?{[key]:value}:{},key);
      b.append(name);
      b.onclick=()=>{
        status.textContent='';
        if(chosen[key]===String(index)){delete changes[key];delete chosen[key]}
        else{changes[key]=value;chosen[key]=String(index)}
        refresh();
      };
      grid.append(b);
    });
    options.append(heading,grid);
  }
  function library(head,action){
    try{

      const items=(head?readTitles:readLayouts)(view.localStorage);
      if(action){action(items);view.localStorage.setItem(head?titleKey:storageKey,JSON.stringify(items))}
      const list=(head?headMine:mine).querySelector('.layout-saved');
      list.replaceChildren();
      for(const {name,settings} of items){
        if(head&&!titles.allowed(settings))continue;
        const line=doc.createElement('div'),use=doc.createElement('button'),remove=doc.createElement('button');
        line.className='layout-line';
        const keys=Object.keys(settings);
        use.innerHTML='<span class="layout-mini"><span></span></span><strong></strong>';
        if(head)use.firstChild.remove();
        else preview(use.querySelector('span span'),settings,keys.length===1?keys[0]:'pair');
        const title=use.querySelector('strong'),detail=doc.createElement('small');
        title.textContent=name;
        detail.textContent=head?titles.describe(settings):keys.map(k=>regions[k]).join('、');
        title.append(detail);
        use.onclick=()=>{
          for(const button of list.querySelectorAll('button:first-child'))button.setAttribute('aria-pressed',String(button===use));
          if(head){titles.use(settings);status.textContent="";return}
          changes={...settings};chosen={};
          status.textContent='正在预览「'+name+'」';refresh();
        };
        remove.textContent='删除';
        remove.setAttribute('aria-label','删除布局 '+name);
        remove.onclick=()=>{
          if(remove.textContent==='删除'){remove.textContent='确认删除';return}
          library(head,rows=>{const i=rows.findIndex(r=>r.name===name);if(i>=0)rows.splice(i,1)});
        };
        line.append(use,remove);list.append(line);
      }

      return true;
    }catch(error){status.textContent=error.message||'无法访问本地布局。';return false}
  }
  const mine=find('[data-layout-mine]'),headMine=mine.cloneNode(true);
  headMine.querySelector('summary').textContent='我的页头布局';
  headMine.querySelector('select').remove();
  find('[data-head-card]').append(headMine);
  const titles=titlePanel(dialog,heads,loadPage,update);
  function loadPage(page){
    key=undefined;
    extra=originalExtra=heads.readExtra(page);
    const preset=page==='presets';
    find('.layout-demo').scrollTop=0;
    find('main section').scrollTop=0;
    options.hidden=mine.hidden=find('footer label').hidden=!preset;
    headMine.open=mine.open=false;
    headMine.querySelector('form').reset();save.reset();status.textContent='';
    extraBox.replaceChildren();extraBox.hidden=!choices[page];
    displayPlans(false);
    find('[data-body-card]').hidden=!preset&&extraBox.hidden;
    const current=heads.readText(page);
    sampleFont(current.fontSource==='library'?current.font:'',current.size??16);
    if(choices[page]){
      const [label,...items]=choices[page];
      const h=doc.createElement('h3'),grid=doc.createElement('div');
      h.textContent=label;grid.className='layout-grid';grid.style.gridTemplateColumns='repeat('+items.length+',1fr)';
      for(const [value,name] of items){
        const btn=doc.createElement('button');btn.dataset.value=value;btn.textContent=name;
        btn.onclick=()=>{extra=value;showExtras();titles.render()};
        grid.append(btn);
      }
      extraBox.append(h,grid);
    }
    showExtras();library(true);
    if(preset){refresh();library(false)}
  }
  for(const head of [false,true]){
  const form=(head?headMine:mine).querySelector('form');
  form.onsubmit=e=>{
    e.preventDefault();
    const input=form.querySelector('input'),name=input.value.trim(),scope=form.querySelector('select')?.value;
    if(!name){status.textContent='请填写布局名称。';return}
    let settings;
    if(head){
      try{settings=titles.settings()}catch(error){status.textContent=error.message;return}
    }else{
    settings=Object.fromEntries(Object.keys(regions).filter(k=>scope==='all'||scope===k).map(k=>[k,result[k]]).filter(([,v])=>v));
    if(!Object.keys(settings).length){status.textContent='请先选择或调整要保存的布局。';return}
    if(scope==='all'&&Object.keys(settings).length!==2){status.textContent='请选择已有设置的区域保存。';return}
    }
    if(library(head,items=>{
      if(items.some(r=>r.name===name))throw Error('已有同名布局，请换一个名字。');
      items.unshift({name,settings});
    })){status.textContent='已保存「'+name+'」';input.value=''}
  };
  }
  colors.onchange=refresh;
  find('header button').onclick=find('footer button').onclick=()=>dialog.close();
  dialog.onkeydown=e=>e.stopPropagation();
  submit.onclick=async()=>{
    if(initial!==read()){status.textContent='作品已变化，请重新打开布局搭配。';return}
    try{
      if(chatPlan){
        const selected=chatPlan;
        if(chatKind==='card'&&Object.keys(heads.readWork()).length){
          const message=selected.saved?'载入收藏会替换当前消息卡片的布局、文字和装饰。':'整套卡片会更换头像排版、正文字体和底栏等设置。';
          if(!view.confirm(message+'可在工作台撤销。继续应用吗？'))return;
        }
        if(chatKind==='card'&&!selected.saved){
          submit.disabled=true;
          status.textContent='正在读取卡片…';
          const patch=await loadCard(selected,heads.readWork());
          if(!dialog.open||selected!==chatPlan)return;
          heads.applyChat(chatKind,{...selected,patch});
        }else heads.applyChat(chatKind,selected);
      }
      else if(plan)heads.applyTypography(plan);
      else apply(titles.page,titles.edited?titles.change():null,result,key,extra===originalExtra?undefined:extra);
      dialog.close();
    }catch(error){submit.disabled=false;status.textContent=error.message}
  };
  work.querySelector('[data-layout-launch]').onclick=()=>{
    initial=read();base=initial??{};chosen={};changes={};
    colors.checked=true;status.textContent='';titles.open();dialog.showModal();find("main section").scrollTop=0;
  };
  view.matchMedia('(min-width:980px)').addEventListener('change',()=>dialog.close());
}
