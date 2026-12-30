import {createWorkMaterialLinks} from './work-material-links.mjs';
import {resolveImages} from './maiden-images.mjs';
import {readWorkFile} from './work-model.mjs';
export const workLibraryMarkup = `<section class="work-library" data-work-library hidden>
  <header class="layer-panel-heading"><h2 tabindex="-1" data-work-library-title>作品库</h2><button type="button" data-work-library-close>关闭作品库</button></header>
  <div class="work-library-actions">
    <button type="button" data-work-library-new>从空白开始</button>
    <button type="button" data-work-library-save>另存为新作品</button>
  </div>
  <div class="work-library-preview" data-work-library-preview hidden>
    <h3 data-work-library-preview-name></h3>
    <div class="work-library-actions">
      <button type="button" data-work-library-return>退出预览</button>
      <button type="button" data-work-library-continue>继续编辑</button>
      <button type="button" data-work-library-apply>应用到酒馆</button>
    </div>
  </div>
  <section data-work-library-recovery hidden aria-labelledby="work-library-recovery-title">
    <h3 id="work-library-recovery-title">恢复草稿</h3><p class="subtle">草稿只保存在此浏览器，和正式保存的作品分开。</p><div data-work-library-drafts></div>
  </section>
  <section data-work-library-personal aria-labelledby="work-library-personal-title">
    <h3 id="work-library-personal-title" hidden>个人作品</h3>
    <div data-work-library-list></div>
  </section>
  <section data-work-library-examples hidden aria-labelledby="work-library-examples-title">
    <h3 id="work-library-examples-title">内置作品</h3>
  </section>
  <p role="status" class="subtle" data-work-library-status></p>
</section>`;

export const workLibraryConfirm = `<dialog class="discard-dialog" aria-labelledby="work-library-confirm-title" data-work-library-dialog><form method="dialog">
  <h2 id="work-library-confirm-title" data-work-library-confirm-title></h2>
  <p data-work-library-confirm-message></p>
  <div class="bar-actions"><button value="cancel" autofocus>取消</button><button value="confirm" data-work-library-confirm></button></div>
</form></dialog>`;

export const workLibraryStyles = `
.work-material-links{margin-top:8px;font-size:.875rem}
.work-material-links summary{cursor:pointer}
.work-material-links form{display:flex;align-items:end;flex-wrap:wrap;gap:6px;margin-block:8px;max-width:36rem}
.work-material-links label{display:grid;flex:1 1 12rem;gap:3px;min-width:0;overflow-wrap:anywhere}
.work-material-links input{min-width:0}
.work-material-links .work-material-link-source{display:grid;grid-template-columns:44px minmax(0,1fr);align-items:center;column-gap:8px}
.work-material-link-source img{grid-row:span 2;width:44px;height:44px;object-fit:contain;background:#f5f4fa;border:1px solid #dedce8;border-radius:5px;box-sizing:border-box}
.work-material-link-source input{width:100%;box-sizing:border-box}
.work-material-links .work-material-link-source{flex:1 1 100%}
.work-material-links .work-material-link-actions{display:flex;justify-content:flex-end;gap:6px;width:100%;margin:0}
.work-library-actions{display:flex;gap:7px;flex-wrap:wrap}
.work-library-actions button,.work-library-card button{padding:5px 10px;font-size:13px;min-height:34px}
.work-library-card,.work-library-preview{background:white;border:1px solid var(--rule,#e3e4ef);border-radius:10px;padding:12px;margin-top:12px}
.work-library-preview{background:#f1effa}
.work-library-card .work-library-actions button{flex:auto}
.work-library-card button[data-work-library-action=edit]{background:var(--soft,#f1effa);font-weight:600}
.work-library-card button[data-work-library-action=remove]{color:#9d4050}
.work-library h3{font-size:15px;overflow-wrap:anywhere;margin:0 0 6px}
.work-library-card[data-current-preview]{border-color:#8981b2;background:#f7f5fd}
 .work-library-card small{margin-inline-start:6px;font-weight:400;color:#6f728b}
.work-library-card .work-library-detail{margin:0 0 10px;font-size:12px;color:#62657c}
.work-library-card details{margin-top:6px}
.work-library-card summary{font-size:12px;width:max-content}
.work-library-card details div{margin-top:5px}
.workbench[data-workbench-mobile] .work-library [data-work-library-flat-actions]{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.workbench[data-workbench-mobile] .work-library [data-work-library-flat-actions]>button{min-block-size:44px;min-inline-size:44px;padding-inline:4px;white-space:nowrap}
.workbench[data-workbench-mobile] .work-library [data-work-library-personal] [data-work-library-flat-actions]>button[data-work-library-action=remove]{color:#9d4050!important}
[data-work-library-personal]>h3,[data-work-library-examples]>h3{margin-top:14px}
[data-work-library-status]:empty{display:none}
`;

export function createWorkLibrary(document,root,{canApply=true,storage,saveCopy,canSaveCopy,onRemove,useWork,onChange,onClose,currentDraft,useDraft,removeDraft,materialLinks=false,requestName,rename}={}) {
  const find = selector=>root.querySelector(selector);
  const panel = find('[data-work-library]'), list = find('[data-work-library-list]');
  const examples=find('[data-work-library-examples]');
  const title = find('[data-work-library-title]'), status = find('[data-work-library-status]');
  const confirm = find('[data-work-library-dialog]'), previewBox = find('[data-work-library-preview]');
  const save = find('[data-work-library-save]'), start = find('[data-work-library-new]');
  let session, trigger, flatActions;
  const mobileCards = ()=>!!panel.closest('[data-workbench-mobile]');
  const localTime = new Intl.DateTimeFormat('zh-CN',{dateStyle:'long',timeStyle:'short',hour12:false});
  function detail(entry) {
    const duplicate = session?.entries.some(other=>other.id !== entry.id && other.name === entry.name);
    return '修改于 '+localTime.format(entry.updated)+(duplicate ? ' · 编号 '+entry.id.slice(-6) : '');
  }

  function note(message) { status.textContent = message; }
  function confirmAction(heading,message,label) {
    find('[data-work-library-confirm-title]').textContent = heading;
    find('[data-work-library-confirm-message]').textContent = message;
    find('[data-work-library-confirm]').textContent = label;
    confirm.returnValue = 'cancel';
    return new Promise(resolve=>{
      confirm.addEventListener('close',()=>resolve(confirm.returnValue === 'confirm'),{once:true});
      confirm.showModal();
    });
  }
  function changed() {
    if (!session) return;
    const preview = session.preview;
    previewBox.hidden = !preview;
    find('[data-work-library-preview-name]').textContent = preview ? '正在预览「'+preview.entry.name+'」' : '';
    save.hidden = !canSaveCopy?.();
    for (const button of panel.querySelectorAll('button:not([data-work-library-close])'))
      if(!button.closest('.work-material-links'))button.disabled = session.busy || !!preview && button === save;
    onChange?.();
  }
  function cardButton(label,entry,action) {
    const control = document.createElement('button');
    control.type = 'button';
    control.textContent = label;
    control.dataset.workLibraryAction = action;
    control.setAttribute('aria-label',label+'「'+entry.name+'」');
    control.addEventListener('click',()=>operate(entry,action));
    return control;
  }
  function renderDrafts(current) {
    const section=find('[data-work-library-recovery]'), rows=find('[data-work-library-drafts]');
    const currentRow=currentDraft?.();
    rows.replaceChildren();
    section.hidden=!currentRow && !current.drafts?.length;
    const entries = currentRow ? [{...currentRow,active:true},...(current.drafts ?? []).filter(item=>item.id!==currentRow.id)] : current.drafts ?? [];
    for (const entry of entries) {
      const card=document.createElement('article'), heading=document.createElement('h3'), stamp=document.createElement('p');
      card.className='work-library-card';card.dataset.workDraft=entry.active?'current':entry.id;
      heading.textContent=entry.name;
      stamp.className='work-library-detail';
      stamp.textContent=(entry.active?'当前工作台':'本地草稿')+(entry.updated?' · 修改于 '+localTime.format(entry.updated):'');
      const actions=document.createElement('div');actions.className='work-library-actions';
      const recover=document.createElement('button');recover.type='button';recover.dataset.workDraftRecover='';
      recover.textContent=entry.active?'回到编辑':'恢复草稿';
      recover.setAttribute('aria-label',recover.textContent+'「'+entry.name+'」');
      recover.onclick=()=>entry.active?close(true):void attempt(async opened=>{
        if (await useDraft(entry,()=>session===opened) && session===opened) close(true);
      });
      actions.append(recover);
      if(!entry.active){
        const remove=document.createElement('button');remove.type='button';remove.dataset.workDraftRemove='';remove.textContent='删除草稿';
        remove.setAttribute('aria-label','删除草稿「'+entry.name+'」');
        remove.onclick=()=>void attempt(async opened=>{
          if(!await confirmAction('删除草稿','删除「'+entry.name+'」的未保存草稿？已保存的作品不受影响。','删除草稿')||session!==opened)return;
          await removeDraft(entry.id);
          await reload(opened);note('草稿已删除。');title.focus({preventScroll:true});
        });
        actions.append(remove);
      }
      card.append(heading,stamp,actions);rows.append(card);
    }
  }
  function renderRows() {
    const current = session;
    if (!current) return;
    flatActions = mobileCards();
    const focused = root.activeElement;
    const focusedAction = focused?.dataset.workLibraryAction;
    const focusedSample=focused?.closest('[data-work-library-builtin]')?.dataset.workLibraryBuiltin;
    const focusedCard = focused?.closest('[data-work-library-key]')?.dataset.workLibraryKey;
    renderDrafts(current);
    const rows = current.entries;
    list.replaceChildren();
    find('#work-library-personal-title').hidden=!rows.length;
    examples.hidden=false;
    examples.replaceChildren(examples.firstElementChild);
    const samples=[
      {id:'maiden-pc',name:'少女之书 · PC'},
      {id:'maiden-mobile',name:'少女之书 · 手机'},
    ];
    if(flatActions)samples.reverse();
    for(const {id,name} of samples){
      const article=document.createElement('article');
      article.className='work-library-card';article.dataset.workLibraryBuiltin=id;
      const heading=document.createElement('h3');heading.textContent=name;
      const detail=document.createElement('p');detail.className='work-library-detail';detail.textContent='打开后可编辑并另存';
      const row=document.createElement('div');row.className='work-library-actions';
      const launch=document.createElement('button');launch.type='button';launch.textContent='打开编辑';launch.dataset.workLibraryAction='edit';
      launch.setAttribute('aria-label','打开编辑「'+name+'」');
      launch.onclick=()=>void attempt(async active=>{
        const file='builtin/'+id+'.huijing.json';
        const response=await document.defaultView.fetch(canApply ? new URL('./'+file,import.meta.url) : '/editor/'+file);
        if(!response.ok)throw Error('暂时无法读取内置作品，请稍后重试。');
        const data=await response.json();
        if(canApply)await resolveImages(data);
        const work=readWorkFile(JSON.stringify(data));
        if(session!==active)return;
        await use(active,'edit',work);
      });
      row.append(launch);article.append(heading,detail,row);examples.append(article);
    }
    for (const entry of rows) {
      const card = document.createElement('article'), name = document.createElement('h3');
      card.className = 'work-library-card';
      card.dataset.workLibraryKey = entry.id;
      card.toggleAttribute('data-current-preview',current.preview?.entry.id === entry.id);
      name.textContent = entry.name;
      card.append(name);
      const stamp = document.createElement('p');
      stamp.className = 'work-library-detail';
      stamp.textContent = detail(entry);
      card.append(stamp);
      const quick = document.createElement('div');
      quick.className = 'work-library-actions';
      quick.append(cardButton('预览',entry,'preview'),cardButton('继续编辑',entry,'edit'));
      card.append(quick);
      const apply=canApply ? cardButton('应用',entry,'apply') : null;
      const secondary = [
        cardButton('重命名',entry,'rename'),cardButton('复制',entry,'copy'),
        ...(!flatActions && apply ? [apply] : []),
        cardButton('移除',entry,'remove')];
      if (flatActions) {
        quick.dataset.workLibraryFlatActions = '';
        if (apply) quick.append(apply);
        quick.append(...secondary);
      } else {
        const more = document.createElement('details'), summary = document.createElement('summary');
        const controls = document.createElement('div');
        controls.className = 'work-library-actions';
        summary.textContent = '管理';
        controls.append(...secondary);
        more.append(summary,controls);
        card.append(more);
        if (focusedCard === entry.id && controls.querySelector('[data-work-library-action="'+focusedAction+'"]')) more.open = true;
      }
      if(materialLinks)card.append(createWorkMaterialLinks(document,()=>storage.load(entry.id,entry.revision)));
      list.append(card);
    }
    changed();
    if(focusedSample)examples.querySelector('[data-work-library-builtin="'+focusedSample+'"] button')?.focus({preventScroll:true});
    if (focusedCard && focusedAction) {
      const card = [...list.querySelectorAll('[data-work-library-key]')].find(node=>node.dataset.workLibraryKey === focusedCard);
      const button = card?.querySelector('[data-work-library-action="'+focusedAction+'"]');
      (button && !button.disabled ? button : title).focus({preventScroll:true});
    }
  }
  async function reload(current) {
    const rows = await storage.list();
    if (session !== current) return;
    current.entries = rows.entries;
    current.drafts = rows.drafts;
    renderRows();
  }
  async function attempt(operation) {
    const current = session;
    if (!current || current.busy) return;
    current.busy = true;
    note('');
    changed();
    try { await operation(current); }
    catch (error) {
      if (session !== current) return;
      note(error.message);
      try { await reload(current); }
      catch { /* The original actionable error stays visible. */ }
    } finally {
      if (session === current) {
        current.busy = false;
        changed();
        if (current.focusPreview && panel.contains(root.activeElement))
          find('[data-work-library-return]').focus({preventScroll:true});
        current.focusPreview = false;
        if (current.focusEntry) {
          const saved=[...list.children].find(el=>el.dataset.workLibraryKey===current.focusEntry);
          saved?.querySelector('[data-work-library-action=edit]')?.focus();
          current.focusEntry=null;
        }
      }
    }
  }
  function open(control) {
    if (session) return;
    trigger = control;
    session = {busy:false,preview:null,entries:[]};
    panel.hidden = false;
    list.replaceChildren();
    examples.hidden=true;
    find('#work-library-personal-title').hidden=true;
    renderDrafts(session);
    title.focus({preventScroll:true});
    void attempt(async current=>{ note('正在读取作品库…');await reload(current);if (session === current) note(''); });
  }
  function close(restore=false) {
    if (!session) return;
    session = null;
    if (confirm.open) confirm.close('cancel');
    panel.hidden = true;
    const previousTrigger = trigger;
    trigger = null;
    onChange?.();
    onClose?.(restore);
    if (restore) (previousTrigger?.getClientRects().length ? previousTrigger : find('[data-work-library-button]'))?.focus({preventScroll:true});
  }
  async function use(current,action,work,source) {
    const done = await useWork(action,work,source,()=>session === current);
    if (done && session === current) close(true);
  }
  function operate(entry,action) {
    const moveFocus = action === 'preview' && panel.contains(root.activeElement);
    if (moveFocus) title.focus({preventScroll:true});
    void attempt(async current=>{
      if (action==='rename'||action==='copy') {
        const copy=action==='copy';
        const name=await requestName(entry.name,copy);
        if(!name||session!==current)return;
        let saved;
        if(copy){
          const work=await storage.load(entry.id,entry.revision);
          if(session!==current)return;
          saved=await storage.add({...work,name});
        }else saved=await rename(entry,name);
        if(session!==current)return;
        await reload(current);
        if(session!==current)return;
        note((copy?'已复制为「':'已重命名为「')+saved.name+'」。');
        current.focusEntry=saved.id;
        return;
      }
      if (action === 'remove') {
        const approved = await confirmAction('移除作品','从作品库移除「'+entry.name+'」？（'+detail(entry)+'）','移除作品');
        if (!approved || session !== current) return;
        await storage.remove(entry);
        await onRemove?.(entry);
        if (current.preview?.entry.id === entry.id) current.preview = null;
      } else {
        const work = await storage.load(entry.id,entry.revision);
        if (session !== current) return;
        if (action === 'preview') {
          current.preview = {entry,work};
          current.focusPreview = moveFocus;
          renderRows();
        } else await use(current,action,work,entry);
        return;
      }
      await reload(current);
      if (session === current) note('已移除。');
    });
  }
  save.addEventListener('click',()=>void attempt(async current=>{
    if (current.preview) return;
    const entry = await saveCopy?.();
    if (!entry) return;
    await reload(current);
    if (session === current) note('已另存「'+entry.name+'」。');
  }));
  start.addEventListener('click',()=>void attempt(current=>use(current,'edit',null)));
  find('[data-work-library-close]').addEventListener('click',()=>close(true));
  find('[data-work-library-return]').addEventListener('click',()=>{
    if (!session?.preview || session.busy) return;
    const {id} = session.preview.entry;
    session.preview = null;
    renderRows();
    const card = [...list.children].find(node=>node.dataset.workLibraryKey === id);
    (card?.querySelector('[data-work-library-action=preview]') || title).focus({preventScroll:true});
  });
  if(!canApply)find('[data-work-library-apply]').remove();
  for (const [selector,action] of [['[data-work-library-continue]','edit'],['[data-work-library-apply]','apply']])
    find(selector)?.addEventListener('click',()=>void attempt(current=>current.preview &&
      use(current,action,current.preview.work,current.preview.entry)));
  return {open,close,syncLayout(){if(session && flatActions !== mobileCards()) renderRows();},get active() { return !!session; },get preview() { return session?.preview; }};
}
