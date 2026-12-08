import {normalizeWork} from './work-model.mjs';

export const workLibraryMarkup = `<section class="work-library" data-work-library hidden>
  <header class="layer-panel-heading"><h2 tabindex="-1" data-work-library-title>作品库</h2><button type="button" data-work-library-close>关闭作品库</button></header>
  <div class="work-library-actions">
    <button type="button" data-work-library-new>从空白开始</button>
    <button type="button" data-work-library-save>另存当前草稿</button>
  </div>
  <div class="work-library-preview" data-work-library-preview hidden>
    <h3 data-work-library-preview-name></h3>
    <div class="work-library-actions">
      <button type="button" data-work-library-return>退出预览</button>
      <button type="button" data-work-library-continue>继续编辑</button>
      <button type="button" data-work-library-apply>应用到酒馆</button>
    </div>
  </div>
  <div data-work-library-list></div>
  <p role="status" class="subtle" data-work-library-status></p>
</section>`;

export const workLibraryConfirm = `<dialog class="discard-dialog" aria-labelledby="work-library-confirm-title" data-work-library-dialog><form method="dialog">
  <h2 id="work-library-confirm-title" data-work-library-confirm-title></h2>
  <p data-work-library-confirm-message></p>
  <div class="bar-actions"><button value="cancel" autofocus>取消</button><button value="confirm" data-work-library-confirm></button></div>
</form></dialog>`;

export const workLibraryStyles = `
.work-library-actions{display:flex;gap:5px;flex-wrap:wrap}
.work-library-actions button,.work-library-card button{padding:4px 7px;font-size:12px}
.work-library-card,.work-library-preview{border:1px solid #e3e4ef;border-radius:6px;padding:8px;margin-top:8px}
.work-library-preview{background:#f1effa}
.work-library h3{font-size:14px;overflow-wrap:anywhere;margin:0 0 6px}
.work-library-card[data-current-preview]{border-color:#8981b2;background:#f7f5fd}
 .work-library-card small{margin-inline-start:6px;font-weight:400;color:#6f728b}
.work-library-card .work-library-detail{margin:0 0 7px;font-size:12px;color:#6f728b}
.work-library-card details{margin-top:6px}
.work-library-card summary{font-size:12px;width:max-content}
.work-library-card details div{margin-top:5px}
.workbench[data-workbench-mobile] .work-library [data-work-library-flat-actions]>button{min-block-size:44px;min-inline-size:44px;white-space:nowrap}
[data-work-library-status]:empty{display:none}
`;

export function createWorkLibrary(document,root,{storage,builtins=[],snapshot,useWork,onChange}={}) {
  const find = selector=>root.querySelector(selector);
  const panel = find('[data-work-library]'), list = find('[data-work-library-list]');
  const title = find('[data-work-library-title]'), status = find('[data-work-library-status]');
  const confirm = find('[data-work-library-dialog]'), previewBox = find('[data-work-library-preview]');
  const save = find('[data-work-library-save]'), start = find('[data-work-library-new]');
  let session, trigger, flatActions;
  const mobileCards = ()=>!!panel.closest('[data-workbench-mobile]');
  const localTime = new Intl.DateTimeFormat(undefined,{dateStyle:'short',timeStyle:'medium'});
  function detail(entry) {
    if (entry.builtin) return '内置作品';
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
    for (const button of panel.querySelectorAll('button:not([data-work-library-close])'))
      button.disabled = session.busy || !!preview && (button === save || button.hasAttribute('data-work-library-overwrite'));
    onChange?.();
  }
  function cardButton(label,entry,action) {
    const control = document.createElement('button');
    control.type = 'button';
    control.textContent = label;
    control.dataset.workLibraryAction = action;
    control.setAttribute('aria-label',label+'「'+entry.name+'」');
    if (action === 'overwrite') control.dataset.workLibraryOverwrite = '';
    control.addEventListener('click',()=>operate(entry,action));
    return control;
  }
  function renderRows() {
    const current = session;
    if (!current) return;
    flatActions = mobileCards();
    const focused = root.activeElement;
    const focusedAction = focused?.dataset.workLibraryAction;
    const focusedCard = focused?.closest('[data-work-library-key]')?.dataset.workLibraryKey;
    const rows = [...builtins.map(entry=>({...entry,builtin:true,hidden:current.hidden.includes(entry.id)})),...current.entries];
    list.replaceChildren();
    if (builtins.length) {
      const notice = document.createElement('p');
      notice.className = 'subtle';
      notice.textContent = '内置作品可删除，请勿二传，禁止商业化。';
      list.append(notice);
    }
    const removed = document.createElement('details');
    const removedTitle = document.createElement('summary');
    removedTitle.textContent = '已移除的内置作品';
    removed.append(removedTitle);
    for (const entry of rows) {
      const card = document.createElement('article'), name = document.createElement('h3');
      card.className = 'work-library-card';
      card.dataset.workLibraryKey = entry.id;
      card.toggleAttribute('data-current-preview',current.preview?.entry.id === entry.id);
      name.textContent = entry.name;
      if (entry.builtin) {
        const flag = document.createElement('small');
        flag.textContent = entry.hidden ? '内置 · 已移除' : '内置';
        name.append(flag);
      }
      card.append(name);
      if (!entry.builtin) {
        const stamp = document.createElement('p');
        stamp.className = 'work-library-detail';
        stamp.textContent = detail(entry);
        card.append(stamp);
      }
      if (entry.hidden) card.append(cardButton('恢复到列表',entry,'restore'));
      else {
        const quick = document.createElement('div');
        quick.className = 'work-library-actions';
        quick.append(cardButton('预览',entry,'preview'),cardButton('继续编辑',entry,'edit'));
        card.append(quick);
        const secondary = [cardButton('应用',entry,'apply'),
          ...entry.builtin ? [] : [cardButton('覆盖',entry,'overwrite')],cardButton('移除',entry,'remove')];
        if (flatActions) {
          quick.dataset.workLibraryFlatActions = '';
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
      }
      if (entry.hidden) removed.append(card);
      else list.append(card);
    }
    if (!rows.some(entry=>!entry.hidden)) {
      const empty = document.createElement('p');
      empty.className = 'subtle';
      empty.textContent = '作品库还是空的。';
      list.append(empty);
    }
    if (removed.childElementCount > 1) {
      removed.open = [...removed.children].some(card=>card.dataset.workLibraryKey === focusedCard);
      list.append(removed);
    }
    changed();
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
    current.hidden = rows.hidden;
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
      }
    }
  }
  function open(control) {
    if (session) return;
    trigger = control;
    session = {busy:false,preview:null,entries:[],hidden:[]};
    panel.hidden = false;
    list.replaceChildren();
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
      if (action === 'restore') {
        await storage.setBuiltinHidden(entry.id,false);
      } else if (action === 'remove') {
        const approved = await confirmAction('移除作品','从作品库移除「'+entry.name+'」？（'+detail(entry)+'）','移除作品');
        if (!approved || session !== current) return;
        if (entry.builtin) await storage.setBuiltinHidden(entry.id,true);
        else await storage.remove(entry);
        if (current.preview?.entry.id === entry.id) current.preview = null;
      } else if (action === 'overwrite') {
        if (current.preview) return;
        const source = {...snapshot(),name:entry.name};
        const approved = await confirmAction('覆盖作品','用当前草稿覆盖「'+entry.name+'」？（'+detail(entry)+'）','覆盖作品');
        if (!approved || session !== current) return;
        await storage.overwrite(entry,source);
      } else {
        const work = entry.builtin ? normalizeWork(await entry.load()) : await storage.load(entry.id,entry.revision);
        if (session !== current) return;
        if (action === 'preview') {
          current.preview = {entry,work};
          current.focusPreview = moveFocus;
          renderRows();
        } else await use(current,action,work,entry);
        return;
      }
      await reload(current);
      if (session === current) note(action === 'overwrite' ? '已覆盖「'+entry.name+'」。' : action === 'remove' ? '已移除。' : '已恢复到作品库。');
    });
  }
  save.addEventListener('click',()=>void attempt(async current=>{
    if (current.preview) return;
    const entry = await storage.add(snapshot());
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
  for (const [selector,action] of [['[data-work-library-continue]','edit'],['[data-work-library-apply]','apply']])
    find(selector).addEventListener('click',()=>void attempt(current=>current.preview &&
      use(current,action,current.preview.work,current.preview.entry)));
  return {open,close,syncLayout(){if(session && flatActions !== mobileCards()) renderRows();},get active() { return !!session; },get preview() { return session?.preview; }};
}
