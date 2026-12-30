/**
 * Manage imported SillyTavern UI themes using ST's native per-theme deletion endpoint.
 * No theme application, no direct filesystem access, no workbench project mutation.
 * ST 1.19.0 / 1.20.1: theme array is module-private; refresh after explicit saving.
 */
const ENTRY = 'huijing-theme-batch-entry';
const MODAL = 'huijing-theme-batch-manager';
const STYLE = 'huijing-theme-batch-style';
const RELOAD = 'huijing-theme-batch-reload-message';

const CSS = `
#${ENTRY}{font-size:12px;white-space:nowrap;padding-inline:7px;min-width:unset;align-self:center;line-height:1.5}
#${MODAL}{box-sizing:border-box;width:min(480px,calc(100vw - 24px));max-width:none;max-height:calc(100dvh - 32px);margin:auto;padding:0;border:1px solid #dadde0;border-radius:8px;background:#fafaf9;color:#243038;box-shadow:0 12px 48px #0004;font:14px/1.45 system-ui,sans-serif;overflow:auto;z-index:100000}
#${MODAL}::backdrop{background:#1d252b88}
#${MODAL} [hidden]{display:none!important}
#${MODAL} *{box-sizing:border-box;color:inherit}
#${MODAL} .hb-shell{display:flex;flex-direction:column;gap:12px;padding:16px;min-width:0}
#${MODAL} h2{font-size:19px;margin:0;font-weight:650;line-height:1.3}
#${MODAL} p{margin:0;color:#54616a;font-size:12px}
#${MODAL} .hb-search{width:100%;min-height:42px;border:1px solid #c6cdd1;background:#fff;border-radius:4px;padding:9px;font:inherit;margin:0}
#${MODAL} .hb-controls,#${MODAL} .hb-actions{display:flex;gap:8px;align-items:center;flex-wrap:wrap;justify-content:space-between}
#${MODAL} .hb-count{font-size:12px;color:#53636a}
#${MODAL} .hb-button{appearance:none;background:#fff;border:1px solid #c9cfd1;border-radius:4px;min-height:40px;padding:7px 12px;font:inherit;cursor:pointer;white-space:normal;box-shadow:none;margin:0}
#${MODAL} .hb-primary{background:#a33f36;color:white;border-color:#a33f36;font-weight:650}
#${MODAL} .hb-button:disabled{opacity:.43;cursor:default}
#${MODAL} .hb-list{min-height:96px;max-height:min(36dvh,320px);overflow:auto;overscroll-behavior:contain;border-block:1px solid #dce1e2;padding:0;margin:0;list-style:none}
#${MODAL} .hb-row{display:flex;align-items:center;gap:12px;min-height:44px;padding:9px 4px;border-bottom:1px solid #e8ebec;overflow-wrap:anywhere}
#${MODAL} .hb-row:last-child{border-bottom:none}
#${MODAL} .hb-row input[type=checkbox]{appearance:auto;position:static;margin:0;display:block;width:18px;height:18px;flex:0 0 18px;accent-color:#597b84}
#${MODAL} .hb-label{flex:1;min-width:0}
#${MODAL} .hb-badge{color:#52616a;font-size:11px;font-weight:650;white-space:nowrap}
#${MODAL} .hb-empty{padding:12px 4px;color:#54616a}
#${MODAL} .hb-warning{padding:10px;background:#fff4e9;border:1px solid #e4d4c2;color:#754922;overflow-wrap:anywhere;font-size:12px}
#${MODAL} .hb-status{white-space:pre-wrap;overflow-wrap:anywhere;font-size:13px;color:#384a50;max-height:32dvh;overflow:auto}
#${MODAL} .hb-actions .hb-button{flex:1}
#${RELOAD}{font-size:12px;line-height:1.5;color:inherit;padding:5px 2px;overflow-wrap:anywhere}
@media(max-width:420px){#${MODAL} .hb-shell{padding:13px;gap:10px}#${MODAL} .hb-controls .hb-button{padding:5px 8px;font-size:12px}#${MODAL} .hb-row{min-height:46px}}
`;

const normalize = name => String(name).normalize('NFC').toLocaleLowerCase('en-US');

// ST sanitizes filenames on deletion. Avoid ambiguous or path-like imported names,
// including names that could collide after sanitization. Ordinary Chinese/emoji OK.
export function isSafeThemeName(name) {
  return typeof name === 'string' && name.trim() !== '' &&
    !/[<>:"/\\|?*\u0000-\u001f\u0080-\u009f]/u.test(name) &&
    !/^[.]{1,2}$/.test(name) && !/^[\s]|[\s.]$/.test(name) &&
    !/^(?:con|prn|aux|nul|com[0-9]|lpt[0-9])(?:\.|$)/i.test(name) &&
    new TextEncoder().encode(name + '.json').length <= 255;
}

export function buildThemeRows(names, activeNames = [], removed = new Set()) {
  const validNames = names.filter(name => typeof name === 'string' && name !== '' && !removed.has(name));
  const counts = new Map();
  // Inspect all other imported names too: e.g. A/B and AB may point to the
  // same sanitized file. Never delete the seemingly safe name in that case.
  const filenameKey = name => normalize(name.replace(/[<>:"/\\|?*\u0000-\u001f\u0080-\u009f]/gu, ''));
  for (const name of validNames) counts.set(filenameKey(name), (counts.get(filenameKey(name)) ?? 0) + 1);
  const active = new Set(activeNames.filter(Boolean).map(normalize));
  return [...new Set(validNames)].map(name => ({
    name,
    reason: active.has(normalize(name)) ? '正在使用' :
      (!isSafeThemeName(name) || (counts.get(filenameKey(name)) ?? 0) > 1) ? '名称不明确，保留' : '',
  }));
}

export function filteredRows(rows, query) {
  const q = normalize(query).trim();
  return !q ? rows : rows.filter(row => normalize(row.name).includes(q));
}
export function selectionAfterFilter(rows, previous, checked) {
  const next = new Set(previous);
  for (const row of rows) {
    if (row.reason) continue;
    if (checked) next.add(row.name); else next.delete(row.name);
  }
  return next;
}

/** Sequential by design: never parallel or use native single-delete UI (which switches theme). */
export async function deleteSelectedThemes(names, {snapshot, request, onSuccess = () => {}, onProgress = () => {}}) {
  const deleted = [], failed = [], skipped = [];
  let refreshNeeded = false;
  for (const [index, name] of [...new Set(names)].entries()) {
    onProgress(name,index + 1);
    const state = snapshot();
    const row = state.rows.find(item => item.name === name);
    if (!state.ready || !row || row.reason) {
      skipped.push({name, reason: !state.ready ? '酒馆主题状态已变化，请重新打开' : row?.reason ?? '主题已不在列表'});
      continue;
    }
    try {
      // request may reach server even if response is lost. Never silently retry.
      const response = await request(name);
      if (response.ok) {
        deleted.push(name);
        refreshNeeded = true;
        try { onSuccess(name); } catch { /* server success must not be shown as failure */ }
      } else {
        failed.push({name, reason: '酒馆返回 ' + response.status});
        if (response.status === 404 || response.status >= 500) refreshNeeded = true;
      }
    } catch {
      failed.push({name, reason:'未收到酒馆确认，请刷新后核对'});
      refreshNeeded = true;
    }
  }
  return {deleted,failed,skipped,refreshNeeded};
}

function make(doc, tag, className, label) {
  const node = doc.createElement(tag);
  if (className) node.className = className;
  if (label !== undefined) node.textContent = label;
  return node;
}
function button(doc,label,primary=false) {
  const node=make(doc,'button','hb-button'+(primary?' hb-primary':''),label);
  node.type='button';
  return node;
}

export function installThemeBatchDelete(doc = document, deps = {}) {
  const win = doc.defaultView;
  if (!win || doc.getElementById(STYLE)) return;
  const getContext = deps.getContext ?? (() => win.SillyTavern?.getContext?.());
  const fetcher = deps.fetcher ?? win.fetch.bind(win);
  const style=make(doc,'style'); style.id=STYLE; style.textContent=CSS;
  (doc.head ?? doc.documentElement).append(style);
  const removed = new Set();
  let refreshNeeded = false, busy = false;
  const select = () => doc.getElementById('themes');
  function snapshot(){
    const field = select();
    let ctx;
    try { ctx=getContext(); } catch {}
    const actual=ctx?.powerUserSettings?.theme;
    const current=field?.value;
    const ready=typeof ctx?.getRequestHeaders === 'function' && typeof actual === 'string' && !!actual && current === actual;
    const rows=buildThemeRows(Array.from(field?.options ?? [],o=>o.value),[actual,current],removed);
    return {rows,ready,ctx};
  }
  async function request(name){
    const state=snapshot();
    if(!state.ready || state.rows.find(item=>item.name===name)?.reason || !state.rows.some(item=>item.name===name))
      throw new Error('Native theme selection changed');
    // Read headers from the actual ST context, never guess CSRF or call a public URL.
    return fetcher('/api/themes/delete',{method:'POST',headers:state.ctx.getRequestHeaders(),body:JSON.stringify({name})});
  }
  function reloadNotice(){
    if(!refreshNeeded)return;
    let note=doc.getElementById(RELOAD);
    const row=select()?.parentElement;
    if(!row)return;
    if(!note){note=make(doc,'div',null,'酒馆主题缓存尚未刷新。请先保存编辑，再手动刷新页面。');note.id=RELOAD;row.after(note);}
    // Explicitly no page reload or theme switch performed here.
  }
  function removeOption(name){
    removed.add(name);
    const field=select();
    for(const option of Array.from(field?.options??[])){
      if(option.value===name && !option.selected)option.remove();
    }
  }

  function open(){
    if(doc.getElementById(MODAL)||busy)return;
    let selected=new Set(), phase='select', query='';
    const dialog=make(doc,'dialog');dialog.id=MODAL;
    if(typeof dialog.showModal!=='function') {
      // Current supported ST browsers implement dialog. Fail safely, no deletion.
      win.alert('此浏览器不支持批量管理弹窗，请在新版浏览器中打开酒馆。');return;
    }
    dialog.setAttribute('aria-labelledby',MODAL+'-title');
    const shell=make(doc,'div','hb-shell');
    const title=make(doc,'h2',null,'批量管理主题'); title.id=MODAL+'-title';
    const desc=make(doc,'p',null,'仅管理酒馆已导入的美化主题。正在使用的主题不会被删除。');
    const search=make(doc,'input','hb-search');search.type='search';search.placeholder='搜索主题名称';search.setAttribute('aria-label','搜索主题名称');
    const controls=make(doc,'div','hb-controls');
    const selectAll=button(doc,'全选当前结果'), clear=button(doc,'取消选择');
    const count=make(doc,'span','hb-count');count.setAttribute('aria-live','polite');
    controls.append(selectAll,clear,count);
    const list=make(doc,'div','hb-list');list.setAttribute('aria-label','主题列表');
    const warning=make(doc,'p','hb-warning','内置主题在酒馆列表中没有可靠来源标记，请勿勾选想保留的主题。此操作不会删除绘境工程、聊天、角色或壁纸。');
    const status=make(doc,'div','hb-status');status.setAttribute('role','status');
    const actions=make(doc,'div','hb-actions');
    const back=button(doc,'取消'), confirm=button(doc,'检查选中项',true);
    actions.append(back,confirm);
    shell.append(title,desc,search,controls,list,warning,status,actions);dialog.append(shell);
    doc.body.append(dialog);
    function close(){if(busy)return;dialog.close();dialog.remove();}
    dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
    dialog.addEventListener('close',()=>dialog.remove());
    function updateSelection(state=snapshot()){
      const legal=new Set(state.rows.filter(x=>!x.reason).map(x=>x.name));
      selected=new Set([...selected].filter(name=>legal.has(name)));
      const filtered=filteredRows(state.rows,query);
      const selectable=filtered.filter(x=>!x.reason);
      count.textContent='已选 '+selected.size+' · 共 '+state.rows.length;
      selectAll.disabled=!state.ready || !selectable.length;
      selectAll.textContent=selectable.length && selectable.every(x=>selected.has(x.name))?'取消本次全选':'全选当前结果';
      clear.disabled=!selected.size;
      confirm.disabled=!state.ready||!selected.size;
      return filtered;
    }
    function render(){
      const state=snapshot();
      const filtered=updateSelection(state);
      list.replaceChildren();
      if(!filtered.length)list.append(make(doc,'div','hb-empty',state.rows.length?'没有匹配的主题':'暂无可管理的主题'));
      for(const row of filtered){
        const label=make(doc,'label','hb-row');
        const check=make(doc,'input');check.type='checkbox';check.checked=selected.has(row.name);check.disabled=!!row.reason||!state.ready;
        const name=make(doc,'span','hb-label',row.name);
        label.append(check,name);
        if(row.reason)label.append(make(doc,'span','hb-badge',row.reason));
        check.addEventListener('change',()=>{
          if(check.checked)selected.add(row.name);else selected.delete(row.name);
          updateSelection();
        });
        list.append(label);
      }
      desc.textContent=state.ready?'仅管理酒馆已导入的美化主题。正在使用的主题不会被删除。':'酒馆当前主题状态尚未就绪。请保存编辑并刷新后重试。';
    }
    function review(){
      const state=snapshot();updateSelection(state);
      if(!state.ready||!selected.size){render();return;}
      phase='review';title.textContent='确认删除 '+selected.size+' 个主题';
      search.hidden=true;controls.hidden=true;
      list.replaceChildren(...[...selected].map(name=>make(doc,'div','hb-row',name)));
      desc.textContent='请核对下面每一个名称。正在使用的主题及其他数据保持不变。';
      warning.textContent='主题文件将被永久删除。删除后请先保存正在编辑的内容，再手动刷新酒馆以更新原生主题缓存。';
      confirm.textContent='确认删除 '+selected.size+' 项';confirm.disabled=false;
      back.textContent='返回修改';
    }
    function returnToSelect(){
      phase='select'; title.textContent='批量管理主题';search.hidden=false;controls.hidden=false;
      warning.textContent='内置主题在酒馆列表中没有可靠来源标记，请勿勾选想保留的主题。此操作不会删除绘境工程、聊天、角色或壁纸。';
      confirm.textContent='检查选中项';back.textContent='取消';status.textContent='';render();
    }
    search.addEventListener('input',()=>{query=search.value;render();});
    selectAll.addEventListener('click',()=>{
      const state=snapshot();if(!state.ready)return;
      const rows=filteredRows(state.rows,query).filter(x=>!x.reason);
      selected=selectionAfterFilter(rows,selected,!rows.every(x=>selected.has(x.name)));
      render();
    });
    clear.addEventListener('click',()=>{selected.clear();render();});
    back.addEventListener('click',()=>phase==='review'?returnToSelect():close());
    confirm.addEventListener('click',async()=>{
      if(phase==='select'){review();return;}
      if(phase!=='review'||busy)return;
      busy=true;phase='deleting';confirm.disabled=true;back.disabled=true;
      const total=selected.size;
      let result;
      try {
        result=await deleteSelectedThemes([...selected],{
          snapshot,request,onSuccess:removeOption,
          onProgress:(name,index)=>{status.textContent='正在处理 '+index+' / '+total+'：'+name;},
        });
      } finally { busy=false; }
      phase='done';back.disabled=false;back.textContent='关闭';confirm.hidden=true;
      title.textContent='处理完成';
      list.replaceChildren();
      const summary='已删除 '+result.deleted.length+' 项；失败 '+result.failed.length+' 项；保留 '+result.skipped.length+' 项。';
      desc.textContent=summary;
      const items=[
        ...result.deleted.map(name=>({name,reason:'已删除'})),
        ...result.failed.map(item=>({...item,reason:'失败：'+item.reason})),
        ...result.skipped.map(item=>({...item,reason:'保留：'+item.reason})),
      ];
      for(const item of items){const row=make(doc,'div','hb-row');row.append(make(doc,'span','hb-label',item.name),make(doc,'span','hb-badge',item.reason));list.append(row);}
      status.textContent='';
      refreshNeeded ||= result.refreshNeeded;
      if(refreshNeeded){
        warning.textContent='请先保存聊天、设置或工程中尚未保存的编辑，再手动刷新酒馆。刷新将重新加载原生主题缓存。此处不会自动刷新或切换主题。';
        reloadNotice();
      } else warning.textContent='酒馆没有确认任何删除；原有主题和当前页面保持不变。';
    });
    dialog.showModal();render();
  }
  function ensure(){
    const anchor=doc.getElementById('ui-preset-delete-button');
    if(!doc.getElementById(ENTRY)&&anchor&&select()){
      const entry=make(doc,'button','menu_button margin0','批量管理');
      entry.id=ENTRY;entry.type='button';entry.title='批量管理已导入的主题';
      entry.addEventListener('click',event=>{event.stopPropagation();open();});
      anchor.after(entry);
    }
    if(refreshNeeded)reloadNotice();
  }
  ensure();
  const observer=new win.MutationObserver(ensure);
  observer.observe(doc.documentElement,{childList:true,subtree:true});
  return {destroy(){observer.disconnect();doc.getElementById(ENTRY)?.remove();doc.getElementById(MODAL)?.remove();doc.getElementById(STYLE)?.remove();doc.getElementById(RELOAD)?.remove();}};
}
