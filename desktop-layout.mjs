// Widths are workspace preferences. Never write them to a theme or project.
export function installDesktopLayout(workbench,desktop) {
  const view=workbench.ownerDocument.defaultView;
  installInspectorSplit(workbench);
  const columns=workbench.querySelector('.columns');
  const key='huijing.studio.desktop-widths.v1';
  const minimum=[184,282], maximum=[400,560];
  const sides=['directory','inspector'];
  const widths=[], handles=[];
  const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
  let preferred=[],drag;
  try {
    const stored=JSON.parse(view.localStorage.getItem(key));
    if(Array.isArray(stored)) preferred=stored.slice(0,2).map(n=>Number.isFinite(n)?n:null);
  } catch {}
  function save(){
    try {view.localStorage.setItem(key,JSON.stringify(preferred));} catch {}
  }
  // Two 10 px hit targets and a central workspace at least 468 px wide.
  const budget=()=>columns.clientWidth-488;
  function render(){
    if(!desktop.matches||!columns.clientWidth)return;
    const width=columns.clientWidth;
    const defaults=[clamp(Math.round(width*.16),194,274),clamp(Math.round(width*.23),288,410)];
    const limit=budget();
    widths[0]=clamp(preferred[0]??defaults[0],minimum[0],Math.min(maximum[0],limit-minimum[1]));
    widths[1]=clamp(preferred[1]??defaults[1],minimum[1],Math.min(maximum[1],limit-minimum[0]));
    // Keep the most recently manipulated side stable while space is tight.
    const excess=widths[0]+widths[1]-limit;
    if(excess>0){
      const first=drag?1-drag.i:0;
      const reduce=Math.min(excess,widths[first]-minimum[first]);
      widths[first]-=reduce;
      widths[1-first]-=excess-reduce;
    }
    handles.forEach((el,i)=>{
      columns.style.setProperty('--studio-'+sides[i],widths[i]+'px');
      el.setAttribute('aria-valuenow',widths[i]);
      el.setAttribute('aria-valuemax',Math.min(maximum[i],limit-widths[1-i]));
    });
  }
  sides.forEach((side,i)=>{
    const el=columns.ownerDocument.createElement('div');
    handles.push(el);
    const name=i?'属性栏':'编辑目录';
    el.className='studio-divider';
    el.tabIndex=0;
    el.setAttribute('role','separator');
    el.setAttribute('aria-orientation','vertical');
    el.setAttribute('aria-label','调整'+name+'宽度');
    el.setAttribute('aria-valuemin',minimum[i]);
    el.title='拖动调整'+name+'宽度，双击重置';
    columns.querySelector('.'+side)[i?'before':'after'](el);
    const adjust=n=>{
      if(preferred[1-i]>widths[1-i])preferred[1-i]=widths[1-i];
      preferred[i]=clamp(Math.round(n),minimum[i],Math.min(maximum[i],budget()-widths[1-i]));
      render();
    };
    el.onpointerdown=e=>{
      if(e.button!==0||drag)return;
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      drag={i,x:e.clientX,start:widths[i],old:preferred[i],id:e.pointerId};
      el.dataset.dragging='';
    };
    el.onpointermove=e=>{
      if(drag?.id===e.pointerId&&drag.i===i)adjust(drag.start+(i?-1:1)*(e.clientX-drag.x));
    };
    const end=e=>{
      if(drag?.id!==e.pointerId||drag.i!==i)return;
      if(e.type==='pointercancel')preferred[i]=drag.old;
      drag=null;
      delete el.dataset.dragging;
      save();
    };
    el.onpointerup=el.onpointercancel=el.onlostpointercapture=end;
    el.ondblclick=()=>{preferred[i]=null;render();save();};
    el.onkeydown=e=>{
      if(e.key==='Enter')el.ondblclick();
      else if(['ArrowLeft','ArrowRight'].includes(e.key)){
        adjust(widths[i]+(e.key==='ArrowRight'?1:-1)*(i?-1:1)*(e.shiftKey?32:8));
        save();
      }else return;
      e.preventDefault();
      e.stopPropagation();
    };
  });
  new view.ResizeObserver(render).observe(columns);
  desktop.addEventListener('change',render);
  render();
}

export const desktopStyles=`
.inspector-split{display:none}
@media(min-width:980px){
.workbench[data-studio-tools] .inspector>[data-layer-panel][data-docked]{
  flex:0 0 var(--layer-height,32%);max-height:none;border-bottom:0;padding:12px 14px;order:-2;
}
.workbench[data-studio-tools] .inspector[data-properties-first]>[data-layer-panel][data-docked]{order:2}
.inspector:has(>[data-layer-panel][data-docked]:not([hidden]))>.inspector-split{
  display:flex;align-items:center;flex:none;order:-1;gap:6px;padding:0 12px;background:#fafaff;
}
.workbench[data-studio-tools][data-pc-layer-dock] .inspector[data-properties-first]>.inspector-split{order:1}
.inspector-split [role=separator]{height:30px;flex:1;display:grid;place-items:center;cursor:row-resize;user-select:none;touch-action:none;background:linear-gradient(transparent 48%,#d4d6ec 48% 52%,transparent 52%)}
.inspector-split [role=separator]::before{content:"";width:42px;height:4px;background:#a3a5cb;border-radius:8px;box-shadow:0 0 0 3px #fafaff}
.inspector-split [role=separator]:is(:hover,:focus-visible,[data-dragging])::before{background:#6664ac}
.inspector .inspector-split button{font-size:12px;min-height:26px;padding:2px 5px;color:#595b90;background:transparent;border:0}
.inspector .inspector-split button:hover{background:#eeedfa}
}
/* The same docked controls are rendered in the two- and three-column inspector. */
@media(min-width:741px){
[data-docked] .layer-panel-heading [data-layer-multi]{order:1;margin:0;min-height:28px;padding:3px 9px}
[data-docked] [data-layer-rows] h3:only-of-type{display:none}
[data-docked] .workbench-layer-row{
  display:grid;grid-template-columns:24px minmax(0,1fr) auto;align-items:center;gap:3px;padding:3px 0;border:0;
  &.layer-boundary{display:flex;gap:8px}
  & >div{flex-wrap:nowrap;gap:0}
  & >input{grid-column:2/-1;box-sizing:border-box;min-height:34px}
  &:has(>input)>div{display:none}
  & >div button[data-layer-control]{width:25px;min-width:0}
  & >div button[data-layer-control$="|delete"]:hover{color:var(--danger,#af3e48)}
  & button:not([data-layer-control$="|select"]){display:grid;place-items:center;min-height:30px;width:28px;padding:2px;border:0;color:var(--blue);background:none}
  & button:hover:enabled{background:var(--air)}
  & button[data-layer-control$="|select"]{grid-column:2;display:block;text-align:left;width:100%;padding:5px 7px;border:1px solid var(--hair);background:white;color:var(--ink);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  & small{display:block;width:100%;text-align:left;overflow:hidden;text-overflow:ellipsis;font-size:11px;color:#676986;font-weight:400}
  & button[data-layer-control$="|sort"]{width:24px;cursor:grab;touch-action:none}
  & button[data-layer-control$="|sort"] path{d:path("M3 8h10M3 12h10");stroke-width:1.4}
  & [role=switch]::before{content:"";width:13px;height:13px;box-sizing:border-box;border-radius:50%;border:1px solid currentColor}
  & [aria-checked=true]::before{background:currentColor;box-shadow:inset 0 0 0 1.5px white}
  &[data-sorting]{background:var(--air)}
  &[data-drop=before]{box-shadow:inset 0 2px var(--blue)}
  &[data-drop=after]{box-shadow:inset 0 -2px var(--blue)}
}
[data-docked] [data-layer-rows] h3{margin:7px 0 3px;font-size:12px;background:transparent;color:#66688d;padding:2px 4px}
[data-docked][data-empty-layers] [data-layer-rows]{color:#6f728b;font-size:13px;line-height:1.6}
[data-docked] [data-layer-help]:empty{display:none}
}

.studio-divider{display:none}
@media(min-width:980px){
.workbench[data-studio-tools]:not([data-workbench-mobile]) .bar{
 grid-template-columns:auto 1fr auto auto;grid-template-areas:"brand tools secondary write";
 min-height:56px;gap:12px;padding:8px 16px
}
.workbench[data-studio-tools] .bar .brand strong{font-size:19px}
.workbench[data-studio-tools] .bar .brand img{width:46px;height:28px}
.workbench[data-studio-tools] .bar :is(.workbench-bar-secondary,.workbench-bar-write,.workbench-tools){gap:5px;align-items:center;flex-wrap:wrap}
.workbench[data-studio-tools] .bar .workbench-bar-write{border-left:1px solid #e4e5f0;padding-left:12px}
.workbench[data-studio-tools] .bar :is(.workbench-bar-write>button,.workbench-library-tools>button,[data-pc-file-button]){font-size:13px;min-height:32px;padding:5px 9px;border-radius:7px}
.workbench[data-studio-tools] .bar .workbench-library-tools>button:not([aria-pressed=true]){border-color:transparent;background:transparent}
.workbench[data-studio-tools] .bar .workbench-library-tools>button:hover{background:#f1f1fb}
.workbench[data-studio-tools] .columns{grid-template-columns:var(--studio-directory,200px) 10px minmax(0,1fr) 10px var(--studio-inspector,300px)}
.workbench[data-studio-tools] .columns>:is(.directory,.inspector){border:none;min-width:0}
.studio-divider{display:grid;place-items:center;cursor:col-resize;touch-action:none;user-select:none;background:linear-gradient(90deg,transparent 45%,#d9dcef 45% 55%,transparent 55%)}
.studio-divider::after{content:"";width:3px;height:34px;background:#acafd2;border-radius:3px;transition:background .15s,height .15s}
.studio-divider:is(:hover,:focus-visible,[data-dragging])::after{height:54px;background:#716ab4}
.studio-divider:focus-visible{outline:1px solid #867fcb;outline-offset:-1px}
.workbench[data-studio-tools] :is(.directory,.inspector,.inspector *){scrollbar-width:thin;scrollbar-color:#c8c9e4 transparent}
.workbench[data-studio-tools] .directory-heading{padding:15px 14px 12px;background:white;position:sticky;top:0;z-index:1}
.workbench[data-studio-tools] .columns h2{font-size:16px;color:#353961}
.workbench[data-studio-tools] .directory{background:#f6f7fc}
.workbench[data-studio-tools] .tree{padding:10px}
.workbench[data-studio-tools] .tree>details{margin:0 0 7px;padding:0;background:white;border:1px solid #e5e7f3;border-radius:9px}
.workbench[data-studio-tools] .tree>details[open]{border-color:#d2d4ee;padding-bottom:6px}
.workbench[data-studio-tools] .tree>details>summary{min-height:40px;padding:8px 10px;color:#404562;font-size:14px;border-radius:9px;gap:8px}
.workbench[data-studio-tools] .tree>details[open]>summary{color:#57549c;background:#eeeffb}
.workbench[data-studio-tools] .tree>details>summary::before{order:2;margin-left:auto}
.workbench[data-studio-tools] .tree>details>summary::after{content:"";order:-1;flex:0 0 17px;height:17px;background:currentColor;mask:var(--directory-icon) center/contain no-repeat;opacity:.8}
.workbench[data-studio-tools] .tree>details>.subtree{border:0;margin:3px 0 0;padding-inline:5px}
.workbench[data-studio-tools] .tree summary::before{content:"+";font:15px/1 sans-serif;transform:none;color:#777ba8}
.workbench[data-studio-tools] .tree details[open]>summary::before{content:"−";transform:none}
.workbench[data-studio-tools] .directory .subtree{margin-inline-start:7px;padding-inline-start:5px}
.workbench[data-studio-tools] [data-layer-panel][data-docked]{border-bottom:6px solid #f3f4fb;padding:15px 14px}
.workbench[data-studio-tools] .preview{container-type:inline-size;grid-template-columns:minmax(0,1fr)}
.workbench[data-studio-tools] .preview-bar[data-butterfly-row]{min-height:52px;padding:5px 12px;grid-template-columns:1fr minmax(0,190px) 1fr}
.workbench[data-studio-tools] .preview-bar[data-butterfly-row] .workbench-document{grid-column:2;grid-row:1}
.workbench[data-studio-tools] .preview-bar[data-butterfly-row] [aria-label]{grid-row:1}
.workbench[data-studio-tools] .preview-bar .work-name button{font-size:14px;font-weight:650;min-height:24px;padding:1px 4px}
.workbench[data-studio-tools] .preview .segment{background:#f3f4fb;border-radius:9px;padding:3px}
.workbench[data-studio-tools] .preview .segment button{min-height:28px;font-size:13px;border:0;border-radius:7px;padding:4px 10px}
.workbench[data-studio-tools] .preview .segment button[aria-pressed=true]{color:#534c93;box-shadow:0 1px 4px #36316b21}
.workbench[data-studio-tools] .preview-stage{padding:14px}
.workbench[data-studio-tools] .preview-status{min-height:42px;font-size:12px;padding:6px 10px}
.workbench[data-studio-tools] .preview-status button{min-height:28px;white-space:nowrap}
/* Compact the tools before the full chat row runs out of room. */
@container (max-width:776px){
 .workbench[data-studio-tools] .preview-status{padding:4px 6px;column-gap:5px}
 .workbench[data-studio-tools] .preview-status button{padding-inline:4px;min-width:22px}
 .workbench[data-studio-tools] .preview-status .preview-zoom{gap:3px}
 .workbench[data-studio-tools] [data-pc-shared-history] button::before{margin-right:2px}
}
@container (max-width:620px){
 .workbench[data-studio-tools] .preview-bar[data-butterfly-row]{grid-template-columns:1fr minmax(0,136px) 1fr}
}
}
@media(min-width:980px) and (max-width:1239px){
 .workbench[data-studio-tools]:not([data-workbench-mobile]) .bar:not(:has(.workshop-switch)){grid-template-columns:auto 1fr auto;grid-template-areas:"brand tools write" "secondary secondary secondary";row-gap:2px;padding-block:5px}
 .workbench[data-studio-tools] .bar .workbench-bar-secondary{justify-content:flex-start}
}
`;

const symbols={
  '共用外观':'M12 3l2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5Z M19 2v4m-2-2h4',
  '酒馆顶栏':'M3 5h18v14H3z M3 10h18 M6 7.5h1m3 0h1',
  '首页':'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10',
  '聊天':'M4 4h16v13h-9l-6 4v-4H3V5z M7 9h10M7 13h6',
  '预设':'M4 6h5m4 0h7M9 4h4v4H9z M4 16h10m4 0h2m-6-2h4v4h-4z',
  'API':'M9 14l6-6M7 10l-3 3a5 5 0 0 0 7 7l3-3 M10 7l3-3a5 5 0 0 1 7 7l-3 3',
  '回复格式':'M3 6h18M3 12h12M3 18h16',
  '世界书':'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5Q16 3 12 6v14',
  '设置':'M12 2l9 5v10l-9 5-9-5V7z M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  '背景':'M3 4h18v16H3z M3 17l6-6 4 4 3-3 5 5 M15 8h1',
  '扩展':'M3 3h7v7H3z M14 14h7v7h-7z M3 14h7v7H3z M14 6h7m-3.5-3.5v7',
  '人设':'M5 3h14v18H5z M9 8h6M9 12h6M9 16h3',
  '角色':'M4 5h12v15H4z M8 2h12v15 M10 9l1 2.5 2 1-2 1-1 2.5-1-2.5-2-1 2-1z'
};

export function prepareDirectory(tree){
  for(const group of tree.querySelectorAll(':scope > details')){
    group.open=false;
    const title=group.querySelector(':scope > summary');
    const path=symbols[title.textContent.trim().replace(/^页面\s*·\s*/,'')]||symbols['共用外观'];
    const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="'+path+'" stroke="black" fill="none" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/></svg>';
    title.style.setProperty('--directory-icon','url("data:image/svg+xml,'+encodeURIComponent(svg)+'")');
  }
}

export function revealDirectory(choice,heading){
  if(!choice||choice.hidden)return;
  const nav=choice.closest('.directory');
  if(!nav)return;
  for(let branch=choice.closest('details');branch;branch=branch.parentElement.closest('details'))branch.open=true;
  const tree=choice.closest('.tree');
  const scroller=tree && tree.scrollHeight>tree.clientHeight && /auto|scroll/.test(tree.ownerDocument.defaultView.getComputedStyle(tree).overflowY)?tree:nav;
  const {top,bottom}=scroller.getBoundingClientRect();
  const start=Math.max(top,(heading||nav.querySelector('.directory-heading')).getBoundingClientRect().bottom);
  const rect=choice.getBoundingClientRect();
  if(rect.height && (rect.top<start||rect.bottom>bottom)){
    const margin=Math.min(38,Math.max(0,bottom-start-rect.height));
    scroller.scrollTop+=rect.top-start-margin;
  }
}

// Keep the layer height attached to the panel when swapping the two sections.
function installInspectorSplit(workbench){
  const inspector=workbench.querySelector('.inspector');
  const panel=inspector.querySelector('[data-layer-panel]');
  const view=workbench.ownerDocument.defaultView;
  const key='huijing.studio.inspector.v1';
  const strip=inspector.ownerDocument.createElement('div');
  strip.className='inspector-split';
  strip.innerHTML=`<div role="separator" tabindex="0" aria-orientation="horizontal" aria-label="调整图层与属性高度" title="上下拖动调整高度，双击重置"></div>
    <button type="button" title="互换图层和属性的上下位置"><span aria-hidden="true">⇅</span> 互换位置</button>`;
  panel.after(strip);
  const bar=strip.firstElementChild, swap=strip.lastElementChild;
  let reverse=false, ratio=null, drag;
  try{
    const saved=JSON.parse(view.localStorage.getItem(key));
    reverse=saved?.reverse===true;
    if(Number.isFinite(saved?.ratio))ratio=saved.ratio;
  }catch{}
  const save=()=>{try{view.localStorage.setItem(key,JSON.stringify({reverse,ratio}));}catch{}};
  function size(px){
    const total=inspector.clientHeight-strip.offsetHeight;
    if(total<=0||!strip.offsetHeight)return;
    const min=Math.min(128,Math.floor(total*.32)),max=total-Math.min(160,Math.floor(total*.34));
    const rows=panel.querySelector('[data-layer-rows]');
    const contentHeight=rows.getBoundingClientRect().bottom-panel.getBoundingClientRect().top+panel.scrollTop+16;
    const auto=panel.hasAttribute('data-empty-layers')?150:Math.min(330,total*.43,contentHeight);
    const height=Math.max(min,Math.min(max,Math.round(px??(ratio===null?auto:total*ratio))));
    if(px!=null)ratio=height/total;
    panel.style.setProperty('--layer-height',height+'px');
    bar.setAttribute('aria-valuemin',min);
    bar.setAttribute('aria-valuemax',max);
    bar.setAttribute('aria-valuenow',height);
    bar.setAttribute('aria-valuetext','图层高度 '+height+' 像素');
  }
  function order(){
    inspector.toggleAttribute('data-properties-first',reverse);
    swap.setAttribute('aria-label',reverse?'互换位置，将图层放在上方':'互换位置，将属性放在上方');
  }
  swap.onclick=()=>{reverse=!reverse;order();save();};
  bar.onpointerdown=e=>{
    if(e.button!==0||drag)return;
    e.preventDefault();
    bar.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,y:e.clientY,h:panel.offsetHeight,old:ratio};
    bar.dataset.dragging='';
  };
  bar.onpointermove=e=>{
    if(drag?.id===e.pointerId)size(drag.h+(reverse?-1:1)*(e.clientY-drag.y));
  };
  const end=e=>{
    if(drag?.id!==e.pointerId)return;
    if(e.type==='pointercancel'){ratio=drag.old;size();}
    drag=null;
    delete bar.dataset.dragging;
    save();
  };
  bar.onpointerup=bar.onpointercancel=bar.onlostpointercapture=end;
  bar.ondblclick=()=>{ratio=null;size();save();};
  bar.onkeydown=e=>{
    if(e.key==='Enter')bar.ondblclick();
    else if(['ArrowUp','ArrowDown'].includes(e.key)){
      size(panel.offsetHeight+(e.key==='ArrowDown'?1:-1)*(reverse?-1:1)*(e.shiftKey?32:8));
      save();
    }else return;
    e.preventDefault();e.stopPropagation();
  };
  const observer=new view.ResizeObserver(()=>size());
  observer.observe(inspector);observer.observe(strip);observer.observe(panel.querySelector('[data-layer-rows]'));
  new view.MutationObserver(()=>size()).observe(panel,{attributes:true,attributeFilter:['data-empty-layers']});
  order();
}
