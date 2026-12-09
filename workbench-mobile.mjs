const defaultShare = 54;
export function mobileLayoutShare(value) {
  return Number.isFinite(value) ? Math.min(75,Math.max(20,Math.round(value))) : defaultShare;
}

export function mobilePreviewHeight(space,share) {
  const available = Math.max(0,space);
  const previewMin = Math.min(145,available*.38), inspectorMin = Math.min(144,available*.38);
  return Math.round(Math.max(previewMin,Math.min(available-inspectorMin,available*mobileLayoutShare(share)/100)));
}

export const mobileHeaderMarkup = bird=>`<header class="mobile-top" data-mobile-header hidden>
  <div class="mobile-work">
    <div><button type="button" data-mobile-rename aria-label="修改作品名称" aria-haspopup="dialog"><span data-mobile-work-name></span></button>
    </div>
  </div>
  <div class="mobile-quick-actions" data-mobile-quick-actions></div>
  <button type="button" class="mobile-icon" data-mobile-assets aria-label="素材库" title="素材库" aria-haspopup="dialog"><img src="${bird}" alt=""></button>
  <button type="button" class="mobile-icon" data-mobile-more aria-label="更多" aria-haspopup="dialog">···</button>
</header>
<dialog class="mobile-sheet" data-mobile-menu aria-labelledby="huijing-mobile-menu-title">
  <header><h2 id="huijing-mobile-menu-title">更多</h2><button type="button" class="mobile-icon" data-mobile-dismiss aria-label="关闭更多">×</button></header>
  <div data-mobile-menu-actions>
    <section data-mobile-menu-work><h3>作品</h3></section>
    <section data-mobile-menu-files><h3>导入与导出</h3></section>
    <section data-mobile-menu-tools><h3>工作台</h3><button type="button" data-mobile-tutorial-toggle aria-expanded="false" aria-controls="huijing-mobile-courses">新手教程</button>
      <div id="huijing-mobile-courses" data-mobile-courses role="group" aria-label="选择教程" hidden>
        <button type="button" data-start-mobile-tutorial>认识工作台</button>
        <button type="button" data-start-mobile-reading>跟做一页聊天美化</button>
      </div></section>
  </div>
</dialog>
<dialog class="mobile-sheet" data-mobile-rename-dialog aria-labelledby="huijing-mobile-rename-title">
  <header><h2 id="huijing-mobile-rename-title">作品名称</h2><button type="button" class="mobile-icon" data-mobile-dismiss aria-label="取消改名">×</button></header>
  <form><label>名称<input type="text" maxlength="80" required autofocus></label>
    <div class="bar-actions"><button type="button" data-mobile-dismiss>取消</button><button type="submit">完成</button></div></form>
</dialog>`;

export const mobileWorkbenchMarkup = `<div class="mobile-edit-controls" data-mobile-only hidden>
  <div class="mobile-height-strip">
    <div class="mobile-separator" role="separator" aria-label="手机预览高度" aria-orientation="horizontal" aria-valuemin="20" aria-valuemax="75" tabindex="0" data-mobile-splitter></div>
  </div>
  <div class="segment" role="group" aria-label="手机编辑栏">
    <div class="mobile-directory-tools" role="group" aria-label="目录与搜索">
      <button type="button" class="mobile-directory-search" data-mobile-directory-search hidden aria-label="查找设置" aria-expanded="false">
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5"/><path d="m12.2 12.2 4 4"/></svg>
      </button>
      <button type="button" data-mobile-panel="directory" aria-pressed="true">目录</button>
    </div>
    <button type="button" data-mobile-panel="inspector" aria-pressed="false">属性</button>
    <button type="button" data-mobile-panel="layers" aria-pressed="false">图层</button>
  </div>
  <div data-mobile-status-slot></div>
  <p class="subtle" role="status" data-mobile-status></p>
</div>`;

export const mobileWorkbenchStyles = `
.workbench[data-workbench-mobile]{inset:auto 0 auto 0;top:var(--hj-mobile-top,0px);height:var(--hj-mobile-height,100dvh);
 padding-block:env(safe-area-inset-top,0px) env(safe-area-inset-bottom,0px);padding-inline:env(safe-area-inset-left,0px) env(safe-area-inset-right,0px)}
.workbench[data-workbench-mobile] .bar{display:none}
.workbench[data-workbench-mobile] button{touch-action:manipulation}
.mobile-top{display:grid;grid-template-columns:minmax(0,1fr) auto 44px 44px;align-items:center;gap:4px;padding:2px 8px;border-bottom:1px solid #e3e4ef;background:#fff;min-height:49px}
.mobile-work{display:grid;grid-template-columns:minmax(0,1fr);padding-inline-start:5px;align-items:center}
.mobile-work>div{position:relative;min-width:0}
.mobile-work [data-mobile-rename]{border:0;background:transparent;width:100%;min-height:44px;display:block;text-align:left;font-weight:700;padding:0;line-height:1.5}
.mobile-work [data-mobile-work-name]{display:block;text-overflow:ellipsis;overflow:hidden;white-space:nowrap}
[data-mobile-status-slot]{position:relative}
[data-mobile-status-slot] [data-work-save-state]:not([data-tutorial-status]){
  position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
[data-mobile-status-slot] [data-work-save-state]:not([data-tutorial-status])+[data-work-notice]::before{content:none}
[data-mobile-status-slot] .work-notice{margin:0;padding:0 8px;font-size:11px;overflow-wrap:anywhere}
[data-mobile-status-slot] .work-notice:not(:has([data-tutorial-status], [data-work-notice]:not(:empty))){block-size:0;padding:0}
.mobile-quick-actions [data-save]{position:relative}
.mobile-quick-actions [data-save][data-mobile-dirty]::after{
  content:"";position:absolute;inset:5px 5px auto auto;inline-size:6px;block-size:6px;
  border-radius:50%;background:#a46135;pointer-events:none}
.mobile-quick-actions{display:flex;align-items:center;gap:4px}
.mobile-quick-actions button,.mobile-icon{min-height:44px;min-width:44px;padding:0 7px}
.mobile-icon{border:0;background:transparent;font-size:21px}
.mobile-top [data-mobile-assets]{display:grid;place-items:center;padding:0}
.mobile-top [data-mobile-assets]>img{width:35px;height:27px;object-fit:contain;pointer-events:none}
.mobile-top .mobile-work{min-width:0}
.mobile-quick-actions [data-undo]{font-size:20px}
.mobile-quick-actions [data-save]{background:#edeafb;border-color:#ddd9f0;color:#45467e;font-weight:650}
.mobile-sheet button[type=submit]{background:#6367a4;border-color:#6367a4;color:#fff;font-weight:650}
.mobile-sheet{position:fixed;inset:auto 0 var(--hj-mobile-sheet-bottom,0px);width:100%;max-width:none;
  max-height:calc(var(--hj-mobile-height,100dvh)*.75);margin:0;padding:12px 14px max(12px,env(safe-area-inset-bottom,0px));
  border:1px solid #e3e4ef;border-radius:16px 16px 0 0;background:#fff;color:#2f335b;overflow:auto;overscroll-behavior:contain}
.mobile-sheet::backdrop{background:#2e264f55}
.mobile-sheet header{display:flex;justify-content:space-between;align-items:center}
.mobile-sheet h2{margin:0}
.mobile-sheet h3{margin:6px 9px;font-size:12px;color:#6f728b}
.mobile-sheet section+section{border-top:1px solid #e3e4ef;padding-top:5px;margin-top:5px}
.mobile-sheet :is(section,form) button{min-height:44px}
.mobile-sheet section button{display:block;width:100%;border:0;text-align:left}
.mobile-sheet [data-mobile-courses]{margin-inline-start:10px;padding-inline-start:8px;border-inline-start:2px solid #e3e4ef}
.mobile-sheet [data-apply]{background:#edeafb;color:#45467e;font-weight:700}
.mobile-sheet form label{display:grid;gap:4px}
.mobile-sheet form input{width:100%;min-height:44px;border:1px solid #e3e4ef;border-radius:7px;padding:6px 9px}
.mobile-sheet form .bar-actions{justify-content:flex-end;margin-top:8px}
.workbench[data-workbench-mobile] .columns{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,var(--hj-mobile-preview,54%)) auto minmax(0,1fr);overflow:hidden}
.workbench[data-workbench-mobile] .preview{grid-row:1;grid-template-rows:minmax(0,1fr);min-height:0;overflow:hidden;padding:0;gap:0}
.workbench[data-workbench-mobile] .preview-bar{display:none}
.workbench[data-workbench-mobile] .preview-bar .switches>.segment:first-child,.workbench[data-workbench-mobile] .preview-status{display:none}
.workbench[data-workbench-mobile] .preview .segment>button{min-width:44px;min-height:40px;padding:3px 7px}
.workbench[data-workbench-mobile] .preview-stage{padding:0;border-radius:0;overflow:hidden}
.workbench[data-workbench-mobile] .preview-slot,.workbench[data-workbench-mobile] .preview-slot[data-width=phone]{width:100%;max-width:none;border-radius:0;outline:0;box-shadow:none}
.workbench[data-workbench-mobile] :is(.directory,.inspector){grid-row:3;min-height:0;border:0;overscroll-behavior:contain}
.workbench[data-workbench-mobile] .directory{padding:6px 12px}
.workbench[data-workbench-mobile] .directory-heading{display:none}
.workbench[data-workbench-mobile][data-mobile-directory-search-open] .directory-heading{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:0 5px;position:sticky;top:-6px;z-index:1;margin-inline:-12px;padding:6px 12px;background:#fff}
.workbench[data-workbench-mobile] .directory-heading h2{display:none}
.workbench[data-workbench-mobile] .directory-heading input{grid-column:1;grid-row:1;margin:0;min-height:44px;min-width:0}
.workbench[data-workbench-mobile] .directory-heading [data-mobile-directory-search-cancel]{grid-column:2;grid-row:1;min-width:44px;min-height:44px;margin:0;text-align:center}
.workbench[data-workbench-mobile] .directory-heading [data-directory-search-status]{grid-column:1/-1}
.workbench[data-workbench-mobile] .directory-heading [data-directory-search-status]:empty{display:none}
.workbench[data-workbench-mobile] .inspector{padding:10px 12px;min-width:0}
.workbench[data-workbench-mobile] .inspector :is(button,select,input:not([type=checkbox],[type=file],[type=hidden])){min-height:36px;min-width:0;max-width:100%}
.workbench[data-workbench-mobile] .inspector fieldset{min-width:0}
.workbench[data-workbench-mobile] .inspector label.field:has(>select:only-child){grid-template-columns:minmax(0,1fr) minmax(0,1.3fr)}
.workbench[data-workbench-mobile] .inspector label.field>select:only-child{width:100%;min-height:44px}
.workbench[data-workbench-mobile] .inspector [data-layer-panel] label.field:has(>:is([data-layer-group],[data-layer-destination])){grid-template-columns:72px minmax(0,1fr)}
.mobile-number-nudge,.mobile-number-inherit{display:none}
.workbench[data-workbench-mobile] .inspector label.field:has(.mobile-number-inherit){grid-template-columns:minmax(34px,1fr) minmax(194px,3.8fr)}
.workbench[data-workbench-mobile] .inspector .composer-value:has(.mobile-number-inherit)>input{padding-inline:2px;text-align:center}
.workbench[data-workbench-mobile] .inspector .composer-value:has(.mobile-number-inherit)>button{margin:0}
.workbench[data-workbench-mobile] .inspector button.mobile-number-inherit{display:inline-grid;place-content:center;flex:0 0 40px;min-height:42px;padding:0;font-size:12px;border:0;background:#f0eef7}
.workbench[data-workbench-mobile] .inspector .composer-value:has(>input:disabled)>button{opacity:.55}
.workbench[data-workbench-mobile] .inspector .composer-value:has(.mobile-number-nudge){display:flex;align-items:center;gap:2px;white-space:nowrap}
.workbench[data-workbench-mobile] .inspector .composer-value:has(.mobile-number-nudge)>input{flex:1;width:0}
.workbench[data-workbench-mobile] .inspector button.mobile-number-nudge{display:inline-grid;place-content:center;flex:0 0 36px;width:36px;min-width:36px;min-height:42px;padding:0;font-size:18px;border:0;background:#f0eef7}
.workbench[data-workbench-mobile] label.field:has(.mobile-number-nudge){grid-template-columns:minmax(0,1fr) minmax(148px,1.1fr)}
.workbench[data-workbench-mobile] .tree :is(button,summary){min-height:44px}
.workbench[data-workbench-mobile][data-mobile-section=directory] .inspector,.workbench[data-workbench-mobile]:not([data-mobile-section=directory]) .directory{display:none}
.mobile-edit-controls{grid-row:2;background:white;border-block:1px solid #e3e4ef}
.mobile-edit-controls>.segment{display:grid;grid-template-columns:repeat(3,minmax(0,1fr)) auto;border:0;gap:3px;padding:3px 6px}
.mobile-edit-controls>.segment:has(.mobile-directory-search:not([hidden])){grid-template-columns:minmax(88px,1.5fr) repeat(2,minmax(44px,1fr)) auto}
.mobile-directory-tools{display:flex;align-items:stretch;min-width:0;border-radius:7px}
.mobile-directory-tools:has(.mobile-directory-search:not([hidden])){background:#edeafb}
.mobile-directory-tools>[data-mobile-panel]{flex:1;min-width:44px;min-height:44px;padding:4px 0;border:0;background:transparent;font-weight:650;white-space:nowrap}
.mobile-directory-tools .mobile-directory-search:not([hidden]){display:grid;flex:0 0 44px;min-height:44px;place-items:center;padding:0;border:0;background:transparent;color:#535781;box-shadow:inset -1px 0 #dbd7ed}
.mobile-directory-tools .mobile-directory-search[aria-expanded=true]{background:#e0dcf4}
.mobile-edit-controls>.segment>.segment{align-items:stretch;margin-inline-start:4px;padding:0 0 0 4px;border:0;border-inline-start:1px solid #e3e4ef;border-radius:0}
.mobile-edit-controls>.segment>.segment>button{min-width:44px;min-height:44px;font-weight:650}
.mobile-edit-controls>.segment>button{min-height:44px;font-weight:650}
.mobile-height-strip{position:relative;min-height:22px;border-bottom:1px solid #e3e4ef}
.mobile-separator{height:21px;width:100%;position:relative;cursor:ns-resize;touch-action:none}
.mobile-separator::after{content:"";position:absolute;left:50%;top:calc(50% - 2px);width:42px;height:4px;transform:translateX(-50%);border-radius:4px;background:#a69cca}
.mobile-separator:focus-visible{outline-offset:-2px}
.mobile-edit-controls [data-mobile-status]{margin:0}
.mobile-edit-controls [data-mobile-status]:empty{display:none}
.launcher[data-mobile-launcher]{bottom:auto;transform:translateY(-100%)}
@media(max-height:500px){
  .mobile-top{min-height:48px;padding-block:2px}
  .mobile-work .work-notice:not(:empty){max-height:1.4em}
}
`;

export function createMobileWorkbench(root,view,{desktop,readShare,saveShare,focusDesktop,onViewportMove,onSelectPanel,onRename,nudgeDefault}={}) {
  const workbench = root.querySelector('.workbench');
  const columns = root.querySelector('.columns'), launcher = root.querySelector('.launcher');
  const directory = root.querySelector('.directory'), inspector = root.querySelector('.inspector');
  const heightPref = root.querySelector('[data-mobile-height-preference]');
  const inheritableNumbers = 'input[type=number]:is([data-shared-title-value],[data-shared-field-value="radius"])';
  const inheritedPlaceholders = [];
  for (const input of inspector.querySelectorAll(':is([data-avatar-photo],[data-avatar-framing],[data-avatar-area]) input[type=number], [data-body-text-value="size"],[data-body-text-value="lineHeight"],'+inheritableNumbers)) {
    if (!input.parentElement.classList.contains('composer-value')) continue;
    const label=input.closest('label')?.childNodes[0]?.textContent.trim() || '数值';
    if (input.matches(inheritableNumbers)) {
      inheritedPlaceholders.push([input,input.placeholder]);
      const button=view.document.createElement('button');
      button.type='button';
      button.className='mobile-number-inherit';
      button.textContent='沿用';
      button.setAttribute('aria-label',label+'：沿用酒馆');
      button.title='沿用酒馆'+label;
      button.addEventListener('pointerdown',event=>event.preventDefault());
      button.addEventListener('click',event=>{
        event.preventDefault();
        if (!mobile || input.disabled || input.value === '') return;
        input.value='';
        input.dispatchEvent(new view.Event('change',{bubbles:true}));
      });
      input.parentElement.append(button);
    }
    for (const direction of [-1,1]) {
      const control=view.document.createElement('button');
      control.type='button';
      control.className='mobile-number-nudge';
      control.textContent=direction < 0 ? '−' : '+';
      control.setAttribute('aria-label',(direction < 0 ? '减小' : '增大')+label);
      control.addEventListener('pointerdown',event=>event.preventDefault());
      control.addEventListener('click',event=>{
        event.preventDefault();
        if (!mobile || input.disabled) return;
        const min=input.min === '' ? -Infinity : Number(input.min), max=input.max === '' ? Infinity : Number(input.max);
        const step=Number(input.step) || 1;
        const current=Number.isFinite(input.valueAsNumber) ? input.valueAsNumber : (nudgeDefault?.(input) ?? 0);
        const snapped=(Number.isFinite(min) ? min : 0);
        const next=Math.min(max,Math.max(min,snapped+(Math.round((current-snapped)/step)+direction)*step));
        const value=String(Number(next.toFixed(5)));
        if (input.value === value) return;
        input.value=value;
        input.dispatchEvent(new view.Event('change',{bubbles:true}));
      });
      if (direction < 0) input.before(control);
      else input.after(control);
    }
  }
  directory.tabIndex = -1;
  const controls = root.querySelector('[data-mobile-only]');
  const buttons = [...controls.querySelectorAll('[data-mobile-panel]')];
  const splitter = controls.querySelector('[data-mobile-splitter]');
  const tabs=controls.querySelector(':scope > .segment');
  const searchButton = tabs.querySelector('[data-mobile-directory-search]');
  const searchInput = directory.querySelector('[data-directory-search]');
  const searchHeading = searchInput.closest('.directory-heading');
  searchHeading.id = 'huijing-mobile-directory-search';
  searchButton.setAttribute('aria-controls',searchHeading.id);
  const searchCancel = view.document.createElement('button');
  searchCancel.type = 'button';
  searchCancel.textContent = '取消';
  searchCancel.hidden = true;
  searchCancel.dataset.mobileDirectorySearchCancel = '';
  searchInput.after(searchCancel);
  const branches = [...directory.querySelectorAll('details')];
  const branchStates = {desktop:branches.map(branch=>branch.open),mobile:branches.map(()=>false)};
  let searchOpen = false, searchScroll = 0;
  function clearDirectorySearch() {
    if (!searchInput.value) return;
    searchInput.value = '';
    searchInput.dispatchEvent(new view.Event('input',{bubbles:true}));
  }
  function setSearchOpen(value,{focus=false}={}) {
    if (value === searchOpen) return;
    searchOpen = value;
    if (value) searchScroll = directory.scrollTop;
    else clearDirectorySearch();
    workbench.toggleAttribute('data-mobile-directory-search-open',value);
    searchButton.setAttribute('aria-expanded',String(value));
    searchCancel.hidden = !value;
    if (value) {
      directory.scrollTop = 0;
      if (focus) searchInput.focus({preventScroll:true});
    } else {
      directory.scrollTop = searchScroll;
      if (focus && !searchButton.hidden) searchButton.focus({preventScroll:true});
    }
  }
  searchButton.addEventListener('click',()=>{
    if (mobile && opened && section === 'directory') setSearchOpen(!searchOpen,{focus:true});
  });
  searchCancel.addEventListener('click',()=>setSearchOpen(false,{focus:true}));
  searchInput.addEventListener('keydown',event=>{
    if (!mobile || !searchOpen || event.key !== 'Escape' || event.isComposing) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    setSearchOpen(false,{focus:true});
  },{capture:true});
  const modes=root.querySelector('[aria-label="交互模式"]');
  const modeAnchor=view.document.createComment('preview modes');
  modes.before(modeAnchor);
  const notice = controls.querySelector('[data-mobile-status]');
  const header = root.querySelector('[data-mobile-header]');
  const more = header.querySelector('[data-mobile-more]');
  const rename = header.querySelector('[data-mobile-rename]');
  const title = header.querySelector('[data-mobile-work-name]');
  const menu = root.querySelector('[data-mobile-menu]');
  const tutorialToggle = menu.querySelector('[data-mobile-tutorial-toggle]');
  const courses = menu.querySelector('[data-mobile-courses]');
  function showCourses(show) {
    courses.hidden = !show;
    tutorialToggle.setAttribute('aria-expanded',String(show));
  }
  tutorialToggle.addEventListener('click',()=>showCourses(courses.hidden));
  const renameDialog = root.querySelector('[data-mobile-rename-dialog]');
  const renameForm = renameDialog.querySelector('form'), renameInput = renameForm.querySelector('input');
  const workName = root.querySelector('[data-work-name]');
  const undo = root.querySelector('[data-undo]'), save = root.querySelector('[data-save]');
  const toolbar = [
    ['[data-mobile-status-slot]',['[data-work-status]']],
    ['[data-mobile-quick-actions]',['[data-undo]','[data-save]']],
    ['[data-mobile-menu-work]',['[data-work-library-button]','[data-apply]']],
    ['[data-mobile-menu-files]',['[data-import]','[data-export]','[data-export-theme]']],
    ['[data-mobile-menu-tools]',['[data-library]','[data-workbench-settings-button]','[data-close]']],
  ].flatMap(([targetSelector,selectors])=>{
    const target = root.querySelector(targetSelector);
    return selectors.map(selector=>{
      const node = root.querySelector(selector);
      const anchor = view.document.createComment('workbench toolbar');
      node.before(anchor);
      return {node,target,anchor};
    });
  });
  const desktopUndo = undo.textContent, desktopSave = save.textContent;
  let section = 'directory', pending, drag, opened = false, mobile = false, redraw;

  function moveToolbar(on) {
    if (on) tabs.append(modes);
    else modeAnchor.after(modes);
    for (const {node,target,anchor} of toolbar) {
      if (on) target.append(node);
      else anchor.after(node);
    }
    undo.textContent = on ? '↶' : desktopUndo;
    if (on) undo.setAttribute('aria-label',desktopUndo);
    else undo.removeAttribute('aria-label');
    save.textContent = on ? '保存' : desktopSave;
  }
  more.addEventListener('click',()=>{ if (mobile && opened && !more.disabled && !menu.open) { showCourses(false); menu.showModal(); } });
  rename.addEventListener('click',()=>{
    if (!mobile || !opened || rename.disabled || renameDialog.open) return;
    renameInput.value = workName.value;
    renameInput.setCustomValidity('');
    renameDialog.showModal();
    renameInput.select();
  });
  renameInput.addEventListener('input',()=>renameInput.setCustomValidity(''));
  renameForm.addEventListener('submit',event=>{
    event.preventDefault();
    if (!mobile || !opened || rename.disabled) return;
    const name = renameInput.value.trim();
    if (!name) {
      renameInput.setCustomValidity('请输入作品名称。');
      renameInput.reportValidity();
      return;
    }
    onRename?.(name);
    renameDialog.close();
  });
  for (const dialog of [menu,renameDialog]) dialog.addEventListener('click',event=>{
    if (event.target.closest?.('[data-mobile-dismiss]')) { dialog.close();return; }
    if (event.target !== dialog) return;
    const {left,right,top,bottom} = dialog.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) dialog.close();
  });
  menu.addEventListener('click',event=>{
    const button = event.target.closest?.('[data-mobile-menu-actions] button');
    if (button && button !== tutorialToggle) menu.close();
  },{capture:true});

  function present() {
    if (!mobile) return;
    const viewport = view.visualViewport, top = viewport?.offsetTop ?? 0, height = viewport?.height || view.innerHeight;
    launcher.style.setProperty('--hj-mobile-edge',top+height+'px');
    if (!opened) return;
    const offset = top+'px';
    if (workbench.style.getPropertyValue('--hj-mobile-top') !== offset) {
      workbench.style.setProperty('--hj-mobile-top',offset);
      redraw ??= view.requestAnimationFrame(()=>{
        redraw = undefined;
        if (mobile && opened) onViewportMove?.();
      });
    }
    workbench.style.setProperty('--hj-mobile-height',height+'px');
    workbench.style.setProperty('--hj-mobile-sheet-bottom',Math.max(0,view.innerHeight-top-height)+'px');
    const share = pending ?? readShare();
    splitter.setAttribute('aria-valuenow',String(share));
    splitter.setAttribute('aria-valuetext','预览目标比例 '+share+'%');
    const space = columns.clientHeight-controls.offsetHeight;
    workbench.style.setProperty('--hj-mobile-preview',mobilePreviewHeight(space,share)+'px');
  }
  function show(next,focus=false,{resetScroll=false}={}) {
    const changed = section !== next;
    section = next;
    workbench.dataset.mobileSection = section;
    searchButton.hidden = !mobile || section !== 'directory';
    for (const item of buttons) item.setAttribute('aria-pressed',String(item.dataset.mobilePanel === section));
    if (mobile && (changed || resetScroll) && next !== 'directory') inspector.scrollTop = 0;
    if (mobile && focus) {
      const chosen = directory.querySelector('[aria-current]');
      const target = next === 'directory' ? chosen?.getClientRects().length ? chosen : directory :
        [...root.querySelectorAll('.inspector h2')].find(node=>node.getClientRects().length);
      if (target) {
        if (!target.matches('input,[tabindex]')) target.tabIndex = -1;
        target.focus({preventScroll:true});
      }
    }
  }
  function stopDrag() {
    if (!drag) return;
    const id = drag.id;
    drag = undefined;
    if (splitter.hasPointerCapture(id)) splitter.releasePointerCapture(id);
  }
  function cancel() {
    stopDrag();
    pending = undefined;
    notice.textContent = '';
    present();
  }
  function commitShare(share) {
    stopDrag();
    pending = undefined;
    const saved = share === readShare() || saveShare(share);
    notice.textContent = saved ? '' : '未能保存手机工作台比例。';
    present();
    return saved;
  }

  for (const button of buttons) button.addEventListener('click',()=>{
    const next = button.dataset.mobilePanel;
    if (onSelectPanel?.(next,button) !== false) show(next,true);
  });
  splitter.addEventListener('pointerdown',event=>{
    if (!mobile || event.button !== 0 || drag) return;
    event.preventDefault();
    splitter.focus({preventScroll:true});
    const space = columns.clientHeight-controls.offsetHeight;
    if (space <= 0) return;
    pending = readShare();
    notice.textContent = '';
    drag = {id:event.pointerId,share:pending,y:event.clientY,space};
    present();
    splitter.setPointerCapture(event.pointerId);
  });
  splitter.addEventListener('pointermove',event=>{
    if (drag?.id !== event.pointerId) return;
    pending = mobileLayoutShare(drag.share+(event.clientY-drag.y)*100/drag.space);
    present();
  });
  splitter.addEventListener('pointerup',event=>{ if (drag?.id === event.pointerId) commitShare(pending); });
  for (const type of ['pointercancel','lostpointercapture']) splitter.addEventListener(type,event=>{
    if (drag?.id !== event.pointerId) return;
    cancel();
  });
  splitter.addEventListener('keydown',event=>{
    if (event.isComposing) return;
    if (event.key === 'Escape' && drag) {
      event.preventDefault();event.stopPropagation();cancel();return;
    }
    if (drag || !['ArrowUp','ArrowDown','Home','End'].includes(event.key)) return;
    event.preventDefault();
    event.stopPropagation();
    commitShare(mobileLayoutShare(event.key === 'Home' ? 20 : event.key === 'End' ? 75 :
      readShare()+(event.key === 'ArrowUp' ? -4 : 4)));
  });
  const resize = new view.ResizeObserver(present);
  resize.observe(columns);
  resize.observe(controls);
  view.visualViewport?.addEventListener('resize',present);
  view.visualViewport?.addEventListener('scroll',present);

  return {
    get active() { return mobile && opened; },
    get section() { return section; },
    actionAnchor(control) { return mobile && menu.contains(control) ? more : control; },
    setTitle(name) {
      if (title.textContent !== name) title.textContent = name;
    },
    setDisabled(busy,protectedPreview) {
      more.disabled = busy;
      rename.disabled = busy || protectedPreview;
    },
    show,
    resetShare() { return commitShare(defaultShare); },
    sync(nextOpened) {
      const opening = !opened && nextOpened;
      opened = nextOpened;
      const next = !desktop.matches;
      const active = root.activeElement;
      const changing = next !== mobile;
      const restore = next !== mobile && !next && (controls.contains(active) || header.contains(active) ||
        menu.contains(active) || renameDialog.contains(active));
      const hiddenWidthControl = next !== mobile && next && active?.matches('[data-width]');
      if (next !== mobile || !opened) {
        menu.close();
        renameDialog.close();
        cancel();
      }
      if (next !== mobile && opened && next) {
        if (active?.closest('.directory')) section = 'directory';
        else if (active?.closest('.inspector')) section = 'inspector';
      }
      if (changing) {
        setSearchOpen(false);
        clearDirectorySearch();
        branchStates[mobile ? 'mobile' : 'desktop'] = branches.map(branch=>branch.open);
        branches.forEach((branch,index)=>{ branch.open = branchStates[next ? 'mobile' : 'desktop'][index]; });
        moveToolbar(next);
      } else if (!nextOpened && searchOpen) setSearchOpen(false);
      mobile = next;
      if (changing) for (const [input,placeholder] of inheritedPlaceholders)
        input.placeholder = mobile ? '沿用酒馆' : placeholder;
      workbench.toggleAttribute('data-workbench-mobile',mobile);
      launcher.toggleAttribute('data-mobile-launcher',mobile);
      controls.hidden = heightPref.hidden = !mobile;
      header.hidden = !mobile;
      show(section,opening && mobile);
      present();
      if (hiddenWidthControl) workbench.querySelector('[data-mode][aria-pressed=true]').focus({preventScroll:true});
      if (changing && next && opened) {
        if (active === workName) rename.focus({preventScroll:true});
        else if (active?.matches('[data-workbench-layers]')) buttons.find(button=>button.dataset.mobilePanel === 'layers').focus({preventScroll:true});
        else if (menu.contains(active)) more.focus({preventScroll:true});
        else if (active === undo || active === save) active.focus({preventScroll:true});
      }
      if (restore && opened) {
        if (active === undo || active === save || menu.contains(active)) active.focus({preventScroll:true});
        else if (active === rename || renameDialog.contains(active)) workName.focus({preventScroll:true});
        else focusDesktop?.();
      }
    },
  };
}
