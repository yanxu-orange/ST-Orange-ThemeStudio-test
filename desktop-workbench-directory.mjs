const directorySelectionPaper = new URL('./materials/workbench/directory-selection-paper.png', import.meta.url).href;

export const DESKTOP_DIRECTORY_STYLE = `
.desktop-editor-context,.desktop-directory-trigger{display:none}
.desktop-editor-actions{display:contents}
@media(min-width:701px){
 .panel .panel-head{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;padding:7px 12px;margin-block-end:10px}
 .panel-head .scope-controls,.panel-head>.desktop-position,.inspector>.selection>.kind-tabs{display:none}
 .inspector>.selection{padding-top:8px}
 .inspector>.selection:not(:has(.selected-title:not([hidden]),.object-list:not(:empty),.selection-actions:not(:empty))){display:none}
 .desktop-editor-context{display:flex;flex:1 1 auto;align-items:center;flex-wrap:wrap;gap:0 5px;min-width:0}
 .desktop-breadcrumb{display:flex;align-items:center;flex-wrap:wrap;gap:2px;min-width:0}
 .desktop-breadcrumb button{border:0;color:var(--accent);background:transparent;min-height:30px;padding:2px 4px;text-align:left;font-size:var(--wb-font-label)}
 .desktop-breadcrumb button:hover{background:#e6ece3}
 .desktop-breadcrumb span,.desktop-context-divider{color:var(--muted)}
 .desktop-editor-actions{display:flex;flex-wrap:wrap;justify-content:flex-end;align-items:center;gap:4px;margin-inline-start:auto}
 .desktop-directory-trigger{display:block;white-space:nowrap;min-height:30px;padding:4px 9px;font-size:var(--wb-font-label)}
 .desktop-title-row{display:flex;align-items:baseline;gap:6px;min-width:0}
 .desktop-current-title{min-width:0;overflow-wrap:anywhere;margin:0;font-size:16px;line-height:1.35}
 .desktop-object-title{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--muted);font-size:var(--wb-font-label)}
 .panel-head .region-tools{margin:0}
 .panel-head .region-tools button{min-height:30px}
 #desktop-edit-directory{width:min(500px,calc(100vw - 34px));max-height:calc(100dvh - 36px);overflow:hidden;padding:0;border:1px solid var(--line);border-radius:0;background:var(--paper);color:#26382e;box-shadow:0 15px 45px #1d312635;font-size:var(--wb-font-body)}
 #desktop-edit-directory[open]{display:flex;flex-direction:column}
 #desktop-edit-directory::backdrop{background:#1d312635}
 .desktop-directory-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:13px 18px;background:#ebf0e8}
 .desktop-directory-head h2{font-size:18px;margin:0;overflow-wrap:anywhere}
 .desktop-directory-head-actions{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:4px}
 .desktop-directory-head button{min-height:32px;flex:none;border:0;background:transparent;color:var(--muted)}
 .desktop-directory-head button:hover{background:#e2e9df}
 .desktop-directory-tree{overflow:auto;overscroll-behavior:contain;min-height:0;padding:14px 18px 16px}
 .desktop-directory-tree ul{margin:0;padding:0;list-style:none}
 .desktop-directory-tree ul ul{margin:2px 0 4px 23px}
 .desktop-directory-tree [data-region-children]{margin-inline-start:11px;padding-inline-start:11px;border-inline-start:1px solid #c8d1c7}
 .desktop-directory-tree button{display:flex;width:100%;min-height:34px;align-items:center;gap:9px;padding:4px 8px;border:0;background:transparent;color:inherit;font-size:var(--wb-font-body);text-align:left;overflow-wrap:anywhere}
 .desktop-directory-tree button:hover:not([aria-current]){background:#edf0ea}
 .desktop-directory-tree [data-desktop-page]{margin-top:16px;background:#eef1ec;font-weight:600}
 .desktop-directory-tree li:first-child>[data-desktop-page]{margin-top:0}
 .desktop-directory-tree [data-desktop-page]+ul{margin-inline-start:0}
 .desktop-directory-tree [data-desktop-region]::before{content:'';flex:0 0 5px;height:5px;border-radius:50%;background:#7a8979}
 .desktop-directory-tree .desktop-directory-caret{flex:none;width:7px;height:7px;margin-inline-start:auto;margin-inline-end:4px;border:solid currentColor;border-width:0 1px 1px 0;transform:rotate(-45deg);color:var(--muted)}
 .desktop-directory-tree [aria-expanded=true] .desktop-directory-caret{transform:translateY(-2px) rotate(45deg)}
 .desktop-directory-tree li:has(>[data-desktop-kind][aria-expanded=true]){margin-block:2px 4px;padding-block-end:4px;background:#f7f8f4;box-shadow:inset 0 0 0 1px #d9e0d6}
 .desktop-directory-tree button[aria-current=location]{position:relative;isolation:isolate;font-weight:600;background:repeating-linear-gradient(0deg,#fff3 0 1px,transparent 1px 4px),linear-gradient(100deg,#e0e7d9,#eaf0e4 60%,#e4eadc)}
 .desktop-directory-tree button[aria-current=location]::after{content:'';flex:0 1 130px;height:27px;margin-inline-start:auto;pointer-events:none;background:url("${directorySelectionPaper}") right center/contain no-repeat;mask-image:linear-gradient(90deg,transparent,#000 22%)}
}
`;

export function createDesktopDirectory(shadow,{pages,regionsFor,kindsFor,detailsFor,chooseTarget}){
 const doc=shadow.ownerDocument;
 const find=selector=>shadow.querySelector(selector);
 find('.panel-head').insertAdjacentHTML('afterbegin',`
  <div class="desktop-editor-context">
   <nav class="desktop-breadcrumb" aria-label="编辑位置"></nav>
   <span class="desktop-context-divider" aria-hidden="true">›</span>
   <div class="desktop-title-row"><h2 class="desktop-current-title" id="desktop-current-title"></h2><span class="desktop-object-title" hidden></span></div>
  </div>`);
 const tools=find('.region-tools');
 tools.insertAdjacentHTML('beforebegin',`
  <div class="desktop-editor-actions">
   <button type="button" class="desktop-directory-trigger" id="desktop-directory-trigger" data-desktop-scope="all" aria-haspopup="dialog" aria-controls="desktop-edit-directory" aria-expanded="false">切换区域</button>
  </div>`);
 find('.desktop-editor-actions').append(tools);
 const dialog=doc.createElement('dialog');
 dialog.id='desktop-edit-directory';
 dialog.setAttribute('aria-labelledby','desktop-directory-title');
 dialog.innerHTML=`
  <header class="desktop-directory-head">
   <h2 id="desktop-directory-title"></h2>
   <div class="desktop-directory-head-actions">
    <button type="button" class="desktop-directory-all" hidden>全部页面</button>
    <button type="button" class="desktop-directory-close">关闭</button>
   </div>
  </header>
  <div class="desktop-directory-tree"></div>`;
 shadow.append(dialog);
 const breadcrumbs=find('.desktop-breadcrumb');
 const titleNode=find('#desktop-current-title'),objectTitle=find('.desktop-object-title');
 const tree=find('.desktop-directory-tree'),heading=find('#desktop-directory-title'),allPages=find('.desktop-directory-all');
 let location,openerScope,expanded=new Set(),signature='';

 function keys(target){
  const {page,region,kind,detail}=target;
  return [page,region,kind,detail].reduce((values,id)=>{
   if(id)values.push([values.at(-1),id].filter(Boolean).join('/'));
   return values;
  },[]);
 }
 function close({restoreFocus=false}={}){
  if(!openerScope)return;
  const previous=openerScope;
  openerScope=null;
  find(`[data-desktop-scope="${previous}"]`)?.setAttribute('aria-expanded','false');
  if(dialog.open&&dialog.close)dialog.close();
  else dialog.removeAttribute('open');
  if(restoreFocus)focusEntry(previous);
 }
 function focusEntry(previous){
  (find(`[data-desktop-scope="${previous}"]`)||find('#desktop-directory-trigger'))?.focus({preventScroll:true});
 }
 function addNode(list,id,label,target,children){
  const item=doc.createElement('li'),button=doc.createElement('button');
  const {page,region,kind,detail}=target;
  const level=detail?'detail':kind?'kind':region?'region':'page';
  button.type='button';
  button.textContent=label;
  button.setAttribute('data-desktop-'+level,id);
  item.append(button);
  list.append(item);
  if(children){
   const path=keys(target).at(-1),childList=doc.createElement('ul');
   const caret=doc.createElement('span');
   caret.className='desktop-directory-caret';
   caret.setAttribute('aria-hidden','true');
   button.append(caret);
   item.append(childList);
   if(level==='region')childList.toggleAttribute('data-region-children',true);
   children(childList);
   function applyExpanded(){
    button.setAttribute('aria-expanded',String(expanded.has(path)));
    childList.hidden=!expanded.has(path);
   }
   button.addEventListener('click',()=>{
    if(expanded.has(path))expanded.delete(path);
    else expanded.add(path);
    applyExpanded();
   });
   applyExpanded();
  }else{
   if(!location.layers&&keys(location).at(-1)===keys(target).at(-1))button.setAttribute('aria-current','location');
   button.addEventListener('click',()=>{
    const previous=openerScope;
    close();
    chooseTarget(page,region,kind,detail);
    focusEntry(previous);
   });
  }
 }
 function addDetails(list,page,region,kind){
  for(const [id,label] of detailsFor(page,region,kind))addNode(list,id,label,{page,region,kind,detail:id});
 }
 function addKinds(list,page,region){
  for(const [id,label] of kindsFor(page,region)){
   const hasDetails=detailsFor(page,region,id).length>0;
   addNode(list,id,label,{page,region,kind:id},hasDetails?group=>addDetails(group,page,region,id):null);
  }
 }
 function addRegions(list,page){
  for(const [id,label] of regionsFor(page)){
   const hasKinds=kindsFor(page,id).length>0;
   addNode(list,id,label,{page,region:id},hasKinds?group=>addKinds(group,page,id):null);
  }
 }
 function renderScope(scope){
  expanded=new Set(keys(location));
  const {page,region,kind,pageLabel,regionLabel,kindLabel}=location;
  heading.textContent={page:pageLabel,region:regionLabel,kind:kindLabel}[scope]||'切换编辑区域';
  allPages.hidden=scope==='all';
  const list=doc.createElement('ul');
  if(scope==='kind')addDetails(list,page,region,kind);
  else if(scope==='region')addKinds(list,page,region);
  else if(scope==='page')addRegions(list,page);
  else for(const [id,label] of Object.entries(pages))addNode(list,id,label,{page:id},group=>addRegions(group,id));
  tree.replaceChildren(list);
 }
 function focusCurrentRow(){
  tree.scrollTop=0;
  const current=tree.querySelector('[aria-current=location]');
  const focus=current||tree.querySelector('button')||find('.desktop-directory-close');
  focus.focus({preventScroll:true});
  if(current){
   const row=current.getBoundingClientRect?.(),bounds=tree.getBoundingClientRect?.();
   if(row&&bounds&&row.bottom>bounds.bottom)tree.scrollTop=row.bottom-bounds.bottom+8;
  }
 }
 function open(scope){
  if(!location||openerScope)return;
  openerScope=scope;
  renderScope(scope);
  find(`[data-desktop-scope="${scope}"]`).setAttribute('aria-expanded','true');
  if(dialog.showModal)dialog.showModal();
  else dialog.setAttribute('open','');
  focusCurrentRow();
 }
 dialog.addEventListener('cancel',event=>{event.preventDefault();close({restoreFocus:true});});
 dialog.addEventListener('click',event=>{if(event.target===dialog)close({restoreFocus:true});});
 allPages.addEventListener('click',()=>{
  if(!openerScope||allPages.hidden)return;
  renderScope('all');
  focusCurrentRow();
 });
 find('.desktop-directory-close').addEventListener('click',()=>close({restoreFocus:true}));
 find('#desktop-directory-trigger').addEventListener('click',()=>open('all'));
 function update(next){
  location=next;
  const {page,region,kind,detail,pageLabel,regionLabel,kindLabel,detailLabel,layers}=next;
  const options=[['page',pageLabel]];
  if(regionLabel&&kindLabel)options.push(['region',regionLabel]);
  if(kindLabel&&detailLabel)options.push(['kind',kindLabel]);
  const title=layers?'图层':detailLabel||kindLabel||regionLabel||pageLabel;
  if(titleNode.textContent!==title)titleNode.textContent=title;
  const key=JSON.stringify([page,region,kind,options]);
  if(key===signature)return;
  signature=key;
  const focused=shadow.activeElement?.dataset.desktopScope;
  breadcrumbs.replaceChildren();
  for(const [id,label] of options){
   if(breadcrumbs.children.length){
    const separator=doc.createElement('span');
    separator.textContent='›';
    separator.setAttribute('aria-hidden','true');
    breadcrumbs.append(separator);
   }
   const button=doc.createElement('button');
   button.type='button';
   button.textContent=label;
   button.dataset.desktopScope=id;
   button.setAttribute('aria-label','打开'+label+'目录');
   button.setAttribute('aria-haspopup','dialog');
   button.setAttribute('aria-controls','desktop-edit-directory');
   button.setAttribute('aria-expanded',String(openerScope===id));
   button.addEventListener('click',()=>open(id));
   breadcrumbs.append(button);
  }
  if(focused&&focused!=='all')focusEntry(focused);
 }
 function updateObject(name){
  const text=name&&name!==titleNode.textContent?name:'';
  if(objectTitle.textContent!==text)objectTitle.textContent=text;
  if(objectTitle.hidden!==!text)objectTitle.hidden=!text;
  if(objectTitle.title!==text)objectTitle.title=text;
 }
 return {close,update,updateObject};
}
