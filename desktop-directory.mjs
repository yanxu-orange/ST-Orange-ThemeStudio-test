import {revealDirectory} from './desktop-layout.mjs';
// Keep the source buttons and their listeners. Search and mobile use the full paths.
const headTabs=['newTitle','mainImage','headWords','headArt','headHeight','headSpacing'];
const sets = [
 ['头像',['avatarPhoto','avatarFraming','avatarAttached']],
 ['名字与时间',['metadataScope','metadataName','metadataTime','metadataLayout']],
 ['统计信息',['statsScope','statsFloor','statsTokens','statsTime']],
 ['回复翻页',['swipeGroup','swipeLeft','swipeRight','swipeCounter']],
 ['消息输入框',['composer','input']],
 ['发送按钮与工具',['sendTools','options_button','extensionsMenuButton','send_but','mes_stop']],
 ['顶部装饰区',headTabs.map(key=>'page:home:'+key)],
 ['世界书条目卡片',['worldEntry','worldTitle','worldSpacing','worldControls','worldDisabled']],
 ['酒馆原标题',['titleLayout','titles','subtitle','titleDecoration','foldArrows']],
 ['顶部装饰区',headTabs]
];
const chapterNames={
 '首页':'酒馆首页','聊天':'聊天消息与输入区',
 '页面 · API':'页面 · API 连接','页面 · 设置':'页面 · 用户设置',
 '页面 · 人设':'页面 · 用户人设','页面 · 角色':'页面 · 角色卡'
};
const contentGroups={
 presets:'提示词与分组',worldbook:'条目列表',extensions:'扩展操作区',characters:'角色列表'
};
const revised={
 sharedPanel:'页面背景与材质',panel:'页面背景与材质',sharedTitles:'酒馆原标题',
 homeVersion:'版本信息文字',gear:'最近聊天设置按钮',homeShow:'最近聊天展开按钮',
 homeHide:'最近聊天收起按钮',avatarArea:'头像区高度与缩放',sendFrame:'输入区外框',
 presetSlider:'滑块提示文字位置',extensionManager:'扩展管理弹窗'
};
const names = {
 ...revised,
 homeRecentMaterial:'最近聊天卡片',body:'消息正文排版',messageButtons:'编辑与更多按钮',
 cardLayout:'消息卡片',cardArt:'消息卡片装饰',
 footerText:'底部装饰文字',footerArt:'底部图片与形状',sendArt:'输入区装饰',
 reasoningArt:'思维链装饰',reasoning:'思维链标题栏',homePlacement:'主图与内容布局',
 baiGroup:'柏宝箱分组',baiLibrary:'柏宝箱全局库'
};
// Full wording stays available in search and on hover.
const shortLabels={
 avatarPhoto:'尺寸与位置',avatarFraming:'取景/特效/形状',avatarAttached:'头像框与挂饰',
 metadataScope:'适用对象',metadataLayout:'排列',swipeGroup:'通用',swipeLeft:'左按钮',
 swipeRight:'右按钮',swipeCounter:'翻页计数',sendTools:'大小与间距',
 options_button:'菜单',extensionsMenuButton:'魔棒',send_but:'发送',mes_stop:'停止',
 titleLayout:'排版',titles:'文字与背景',subtitle:'副标题',titleDecoration:'装饰',foldArrows:'折叠箭头',
 newTitle:'标题',mainImage:'主图',headWords:'装饰文字',headArt:'图片与形状',
 headHeight:'区域高度',headSpacing:'留白',worldEntry:'背景与边框',worldTitle:'条目标题',
 worldSpacing:'间距与留白',worldControls:'按钮与输入框',worldDisabled:'停用样式'
};
function section([root,group],id) {
 if(root==='聊天'){
  if(['正文','整条消息'].includes(group))return '消息内容';
  if(['消息按钮','回复翻页','统计信息','消息底部装饰'].includes(group))return '消息底部';
  return group||'聊天外观';
 }
 if(root==='首页'){
  if(id==='homeRecentTitle'||id==='homeRecentMaterial'||id==='page:home:homePlacement')return '首页内容';
  return group==='新增一块顶部装饰区域'?'页面顶部':'首页标志与功能按钮';
 }
 if(group==='页面顶部美化')return '页面顶部';
 if(group==='柏宝箱'||group==='内容分组')return contentGroups[id.split(':')[1]]||group;
 if(id==='extensionManager'||id==='regexEditor')return '扩展弹窗';
 if(id==='page:settings:settingsPanels')return '页面基础';
 if(id==='operationNotices'||id==='commonPopup')return '交互反馈';
 return group||'';
}

export function installDesktopDirectory(tree,media,properties,attachSearch,openSetting) {
 const doc=tree.ownerDocument;
 const search=tree.closest('.directory').querySelector('[data-directory-search]');
 const strip=doc.createElement('div');
 strip.className='object-options';
 strip.setAttribute('role','group');
 strip.hidden=true;
 properties.querySelector('.property-title').after(strip);
 const byId=new Map(), chapters=[];
 for(const chapter of tree.querySelectorAll(':scope > details')){
  const summary=chapter.querySelector(':scope > summary');
  const original=summary.textContent.trim();
  summary.dataset.directoryKey=original;
  const root=chapterNames[original]||original;
  const source=chapter.querySelector(':scope > .subtree');
  const flat=doc.createElement('div');
  flat.className='subtree object-index';
  const sections=new Map(), objects=new Map(), rows=[];
  for(const button of source.querySelectorAll('[data-object]')){
   const id=button.dataset.object;
   const path=[];
   for(let a=button.closest('details');a;a=a.parentElement.closest('details'))
    path.unshift(a.querySelector(':scope > summary').textContent.trim());
   const key=id.replace(/^page:[^:]+:/,'');
   const match=sets.find(([,ids])=>ids.includes(id)||(!id.startsWith('page:home:')&&ids.includes(key)));
   const label=button.textContent.trim();
   if(root==='酒馆首页'&&['顶部装饰区','页面顶部','首页标志与功能按钮'].includes(section(path,id)))
    button.dataset.directoryKeywords=(button.dataset.directoryKeywords||'')+' 首页头部 首页页头';
   const name=match?.[0]||names[key]||label;
   const group=section(path,id);
   const node=button.closest('.directory-fields-row')||button;
   const caption=shortLabels[key]||label;
   const row={id,button,label,searchLabel:revised[key]||label,caption,node,anchor:doc.createComment(id)};
   rows.push(row);
   const token=match||id;
   if(!objects.has(token)){
    if(!sections.has(group)){
     const block=doc.createElement('section');
     if(group){
      const heading=doc.createElement('h3');
      heading.textContent=group;
      block.append(heading);
     }
     const items=doc.createElement('div');
     items.className='directory-items';
     block.append(items);
     flat.append(block);
     sections.set(group,block);
    }
    objects.set(token,{name,group,root,primary:button,order:match?.[1],rows:[],block:sections.get(group)});
   }
   const object=objects.get(token);
   object.rows.push(row);
   byId.set(id,object);
   const alias={
    presetSlider:'滑块提示位置',titleLayout:'原生标题',
    swipeGroup:'分页 回复分页 翻页按钮大小 分页按钮 分页大小 滑动切换 swipe',
    swipeLeft:'分页 左分页 上一页 上一条回复 左箭头 左翻页按钮 翻页图片大小 swipe',
    swipeRight:'分页 右分页 下一页 下一条回复 右箭头 右翻页按钮 翻页图片大小 swipe',
    swipeCounter:'分页 页码 分页计数 翻页页码 页数 swipe',
    avatarFraming:'取景与效果 头像形状 头像遮罩 蒙版 圆形头像 头像裁剪 头像变形',
    avatarAttached:'内置头像框 头像框样式 跟随装饰 随头像移动的装饰 自定义头像框 图片头像框 头像挂件 头像装饰 挂饰',
    statsFloor:'楼层号 楼层编号'
   }[key];
   button.dataset.directoryKeywords=[button.dataset.directoryKeywords||'',root,name,group,caption,alias].join(' ');
  }
  for(const object of objects.values()){
   const heading=object.block.querySelector('h3');
   if(heading && [...objects.values()].filter(o=>o.block===object.block).length===1 &&
     (object.name.includes(heading.textContent)||heading.textContent.includes(object.name)))heading.remove();
  }
  // Search restores the full tree. Keep its headings in sync without losing mobile wording.
  const headings=[{summary,original,desktop:root}];
  for(const node of source.querySelectorAll('summary')){
   const label=node.textContent.trim();
   const page=node.parentElement.querySelector('[data-object]')?.dataset.object.split(':')[1];
   const desktop=label==='输入框'?'消息输入框':label==='内容分组'?contentGroups[page]:
    label==='美化酒馆原生标题'?'酒馆原标题':
    label==='酒馆标志、版本与按钮'?'首页标志与功能按钮':null;
   if(desktop)headings.push({summary:node,original:label,desktop});
  }
  chapters.push({source,flat,objects,rows,headings});
 }
 let flatMode=false, active, current;
 function target(button){
  return flatMode ? byId.get(button?.dataset.object)?.primary||button : button;
 }
 function render(id){
  current=id;
  const object=byId.get(id);
  if(object)object.last=id;
  if(flatMode && object){
   for(const row of object.rows)row.button.removeAttribute('aria-current');
   object.primary.setAttribute('aria-current','location');
  }
  if(active!==object){
   active=object;
   strip.replaceChildren();
   strip.hidden=!object||object.rows.length<2;
   if(!strip.hidden){
    strip.setAttribute('aria-label',object.name+'设置');
    strip.style.setProperty('--option-columns',object.rows.length===4||object.rows.length===2?2:3);
    // Only the inspector follows tab order. Keep source buttons in directory order.
    const rank=row=>object.order.indexOf(row.id.startsWith('page:home:')?row.id:row.id.split(':').pop());
    const balanced=object.rows.length===7;
    if(balanced)strip.style.setProperty('--option-columns',12);
    for(const row of [...object.rows].sort((a,b)=>rank(a)-rank(b))){
     const tab=doc.createElement('button');
     tab.type='button';
     if(balanced)tab.style.gridColumn=strip.children.length<3?'span 4':'span 3';
     tab.dataset.setting=row.id;
     tab.textContent=row.caption;
     if(row.caption!==row.label)tab.title=row.label;
     tab.onclick=()=>openSetting(row.id);
     strip.append(tab);
    }
   }
  }
  for(const tab of strip.children)tab.setAttribute('aria-pressed',String(tab.dataset.setting===id));
  if(object){
   properties.querySelector('[data-property-crumb]').textContent=[object.root,object.group].filter(Boolean).join(' / ');
   properties.querySelector('[data-property-heading]').textContent=object.name;
  }
 }
 function mount(enabled){
  if(flatMode===enabled)return;
  flatMode=enabled;
  for(const {source,flat,objects,rows} of chapters){
   if(enabled){
    source.replaceWith(flat);
    for(const {rows:[first,...rest],block,name} of objects.values()){
     for(const row of [first,...rest]){
      row.node.replaceWith(row.anchor);
      row.node.toggleAttribute('data-secondary-setting',row!==first);
      block.querySelector(".directory-items").append(row.node);
     }
     first.button.textContent=name;
    }
   }else{
    flat.replaceWith(source);
    for(const row of rows){
     row.node.removeAttribute('data-secondary-setting');
     row.anchor.replaceWith(row.node);
     row.button.textContent=media.matches?row.searchLabel:row.label;
    }
   }
  }
  for(const {rows} of chapters)for(const row of rows){
   if(row.id===current)row.button.setAttribute('aria-current','location');
   else row.button.removeAttribute('aria-current');
  }
  render(current);
  const selected=byId.get(current);
  if(enabled && selected && media.matches)revealDirectory(selected.primary);
 }
 // Restore original paths before the search index filters; flatten after it restores open states.
 function sync(){
  const filtering=!!search.value.trim();
  tree.toggleAttribute('data-filtering',filtering);
  mount(!filtering);
 }
 search.addEventListener('input',()=>{if(search.value.trim())mount(false);},true);
 attachSearch(tree.closest('.directory'));
 search.addEventListener('input',sync);
 function updateLabels(){
  sync();
  for(const {headings,rows} of chapters){
   for(const {summary,desktop,original} of headings){
    if(desktop!==original)summary.textContent=desktop;
   }
   if(!flatMode)for(const row of rows){
    if(row.searchLabel!==row.label)row.button.firstChild.nodeValue=media.matches?row.searchLabel:row.label;
   }
  }
  if(search.value.trim())search.dispatchEvent(new doc.defaultView.Event('input'));
 }
 media.addEventListener('change',updateLabels);
 updateLabels();
 // Remember the last tab per desktop object for this session only.
 function destination(button){
  const id=button.dataset.object;
  const object=byId.get(id);
  return flatMode && object?.primary===button ? object.last||id : id;
 }
 return {render,target,destination};
}

export const directoryStyles=`
.workbench .tree [data-secondary-setting]{display:none}
.workbench .directory .tree[data-filtering] details .subtree{margin:0;padding:0;border:0}
.workbench .directory .tree>details>.object-index{border:0;margin:0;padding:0}
.workbench .object-index h3+.directory-items{
 display:flow-root;margin-inline-start:6px;padding-inline-start:6px;
 border-inline-start:1px solid var(--rule,var(--wb-selected-edge,#d7e1ef))
}
 .workbench .tree button:is([data-object=commonCheck],[data-object=commonRadio])::before{display:inline-block;margin-right:.4em;font:1.1em/1 sans-serif;vertical-align:middle}
 .workbench .tree button[data-object=commonCheck]::before{content:"☑︎"}
 .workbench .tree button[data-object=commonRadio]::before{content:"◉"}
@media(min-width:980px){
 .workbench[data-studio-tools][data-desktop-skin] .tree>details>summary {
  position:relative;justify-content:flex-start;text-align:start;padding-inline:13px 32px;min-height:39px;line-height:1.45;font-size:14px;font-weight:650;
  background:#eaf1fc;color:#305183;border-radius:5px;letter-spacing:.04em
 }
 .workbench[data-studio-tools][data-desktop-skin] .tree>details>summary:is(:hover,:focus-visible){background:#dce9fa;color:#264879}
 .workbench[data-studio-tools][data-desktop-skin] .tree>details:is([open],:has([aria-current]))>summary{background:#5375ae;color:white}
 .workbench[data-studio-tools][data-desktop-skin] .tree>details[open]>summary{border-radius:5px 5px 0 0}
 .workbench[data-studio-tools][data-desktop-skin] .tree>details>summary::before,
 .workbench[data-studio-tools][data-desktop-skin] .tree>details>summary::after{display:none}
 .workbench[data-studio-tools][data-desktop-skin] .tree>details:has([aria-current])>summary::after{
  display:block;content:"";position:absolute;right:10px;width:15px;mask:none;background:var(--wing) center/contain no-repeat;filter:brightness(0) invert(1)
 }
 .workbench[data-studio-tools][data-desktop-skin] .directory-heading [data-layout-pair] button{
  background:var(--air);color:var(--blue);border:1px solid var(--hair);font-weight:650;padding-inline:1px;font-size:12px;flex:auto;line-height:1.35
 }
 .workbench[data-studio-tools][data-desktop-skin] .directory-heading [data-layout-pair] button:hover:enabled{background:var(--blue);color:white}
 .workbench[data-studio-tools][data-desktop-skin] .tree>details>summary::before{
  display:inline-block;content:"";width:6px;height:6px;border:solid currentColor;border-width:0 1.5px 1.5px 0;
  position:static;flex:none;margin:0 6px 0 0;transform:rotate(-45deg);background:none;mask:none
 }
 .workbench[data-studio-tools][data-desktop-skin] .tree>details[open]>summary::before{transform:rotate(45deg)}
 .workbench .tree[data-filtering] details details>summary{display:none}
 .workbench .tree .object-index>section{padding:2px 6px;background:none;border:0;margin:0}
 .workbench .tree .object-index h3{
  display:flex;align-items:center;gap:8px;margin:8px 6px 4px;padding:2px 0;
  font:650 13px/1.55 system-ui,sans-serif;color:#42659c;background:none
 }
 .object-index h3::after{content:"";height:1px;flex:1;background:linear-gradient(90deg,#bfd2ee,transparent)}
 .workbench .tree .object-index button[data-object]{line-height:1.45;min-height:32px;margin:1px 0;padding:6px 9px}
 .workbench[data-pc-layer-dock] [data-properties]>.crumb{font-size:12px;color:#587196;margin-bottom:6px}
 .workbench[data-pc-layer-dock] .property-title:has(+.object-options:not([hidden])){margin-bottom:0;border-bottom:0;padding-bottom:6px}
 .workbench .object-options:not([hidden]){
  display:grid;grid-template-columns:repeat(var(--option-columns),minmax(0,1fr));
  gap:3px;margin:0 0 12px;padding:4px;background:#f2f6fd;border-radius:7px
 }
 .workbench[data-studio-tools] .inspector .object-options button[data-setting]{
  font-size:13px;line-height:1.45;min-width:0;min-height:31px;padding:4px 2px;
  background:transparent;border:0;color:#425d86;white-space:normal;overflow-wrap:anywhere
 }
 .workbench[data-studio-tools] .inspector .object-options button[data-setting]:hover{background:#e6efff}
 .workbench[data-studio-tools] .inspector .object-options button[data-setting][aria-pressed=true]{
  color:#244f92;font-weight:650;background:white;box-shadow:0 1px 4px #31589722
 }
 @container properties (max-width:270px){
  .workbench[data-studio-tools] .inspector .object-options button[data-setting]{font-size:12px;padding-inline:0}
 }
}
`;
