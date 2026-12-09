import {prepareThemeExport} from './theme-export.mjs';

export const themeExportMarkup = `<dialog class="discard-dialog theme-export-dialog" data-theme-export-dialog aria-labelledby="theme-export-title">
  <form data-theme-export-form>
    <h2 id="theme-export-title">导出酒馆主题</h2>
    <p data-theme-export-name></p>
    <p data-theme-export-filename hidden></p>
    <section data-theme-export-notes hidden>
      <h3>导出说明</h3>
      <div data-theme-export-omitted>
        <section data-theme-export-category="omitted" hidden><h4>独立主题不会携带</h4><ul></ul></section>
        <section data-theme-export-category="fallback" hidden><h4>会保留简化效果</h4><ul></ul></section>
        <section data-theme-export-category="separate" hidden><h4>可另行导入</h4><ul></ul></section>
        <section data-theme-export-category="conditional" hidden><h4>部分浏览器可用</h4><ul></ul></section>
      </div>
      <p data-theme-export-original hidden>继续导出只会影响下载的文件，原作品不变。</p>
    </section>
    <section data-theme-export-resources hidden>
      <h3>随主题携带的素材</h3>
      <div data-theme-export-list></div>
    </section>
    <p data-theme-export-status role="status"></p>
    <div class="bar-actions">
      <button type="button" data-theme-export-close autofocus>关闭</button>
      <button type="submit" data-theme-export-download disabled>下载酒馆主题</button>
    </div>
  </form>
</dialog>`;

export const themeExportStyles = `
.theme-export-dialog{width:min(580px,calc(100vw - 20px));max-height:calc(100dvh - 22px);overflow:auto}
.theme-export-dialog section{margin-block:14px}
.theme-export-dialog h3{margin:0 0 8px;font-size:14px}
.theme-export-dialog label{display:grid;gap:4px;margin-block:10px;font-size:13px}
.theme-export-dialog label input{min-width:0}
.theme-export-dialog small{color:#6f728b;font-size:12px}
.theme-export-dialog li{margin-block:4px}
`;

export function createThemeExportDialog(document,shadow,{download}) {
  const dialog = shadow.querySelector('[data-theme-export-dialog]');
  const find = selector=>dialog.querySelector('[data-theme-export-'+selector+']');
  const status = find('status'), submit = find('download');
  const list = find('list'), omitted = find('omitted'), closeButton = find('close');
  const groups = new Map([...omitted.querySelectorAll('[data-theme-export-category]')].map(section=>
    [section.dataset.themeExportCategory,section]));
  const formatter = new Intl.NumberFormat(undefined,{maximumFractionDigits:1});
  let trigger, session;
  function describe(resource) {
    const note = [resource.regions.join('、')];
    if (resource.bytes !== null) note.push(formatter.format(resource.bytes/1024)+' KiB');
    if (resource.requiresEmbedding) note.push('这些位置保持内嵌，以保留旋转、透明度或取景');
    else if (!resource.editable) note.push(resource.kind === 'builtin-font' ? '附带内置字体及许可' : '自动携带内置图片或图标');
    return note.join(' · ');
  }
  function show(result) {
    if (result.exportName !== result.name) {
      find('filename').hidden = false;
      find('filename').textContent = '酒馆内的主题名称为「'+result.exportName+'」。';
    }
    find('resources').hidden = !result.resources.length;
    find('notes').hidden = !result.diagnostics.length;
    for (const resource of result.resources) {
      const label = document.createElement('label'), detail = document.createElement('small');
      label.append(resource.name);
      detail.textContent = describe(resource);
      label.append(detail);
      if (resource.editable) {
        const input = document.createElement('input');
        input.type = 'url';
        input.value = resource.url;
        input.placeholder = resource.kind === 'local-image' ? '仅替换此处列出的位置，留空内嵌原图' : '填写公开链接';
        input.setAttribute('aria-label',resource.name+' · 仅本次导出的链接');
        if (resource.url) input.autocomplete = 'off';
        input.dataset.themeResourceId = resource.id;
        label.append(input);
      }
      list.append(label);
    }
    for (const {label,reason,category} of result.diagnostics) {
      const group = groups.get(category) ?? groups.get('omitted');
      group.hidden = false;
      const item = document.createElement('li');
      item.textContent = label+'。'+reason;
      group.querySelector('ul').append(item);
    }
    const hasOmissions = result.diagnostics.some(note=>note.category === 'omitted');
    find('original').hidden = !hasOmissions;
    closeButton.textContent = hasOmissions ? '返回' : '关闭';
    submit.textContent = hasOmissions ? '仍然导出' : '下载酒馆主题';
    status.textContent = result.available ? '' : '这份工程还没有可独立导出的美化。';
    submit.disabled = !result.available;
  }
  async function open(work,control) {
    if (dialog.open) return;
    const pending = {};
    session = pending;
    trigger = control;
    list.replaceChildren();
    find('original').hidden = true;
    closeButton.textContent = '关闭';
    submit.textContent = '下载酒馆主题';
    for (const section of groups.values()) { section.hidden = true;section.querySelector('ul').replaceChildren(); }
    find('name').textContent = work.name;
    find('filename').hidden = true;
    find('resources').hidden = find('notes').hidden = submit.disabled = true;
    status.textContent = '正在检查作品与素材…';
    dialog.showModal();
    try {
      const result = await prepareThemeExport(work);
      if (session !== pending || !dialog.open) return;
      pending.result = result;
      show(result);
    } catch (error) {
      if (session === pending && dialog.open) status.textContent = error.message;
    }
  }
  function close() {
    session = null;
    if (dialog.open) {
      dialog.close();
      restoreFocus();
    }
  }
  function restoreFocus() {
    const control = trigger;
    if (!control?.getClientRects().length) return;
    control.focus({preventScroll:true});
    // Some native dialog closures restore the containing document after shadow focus has returned.
    document.defaultView.requestAnimationFrame(()=>{
      if (dialog.open || trigger !== control || shadow.activeElement || !control.getClientRects().length) return;
      if ([document.body,document.documentElement].includes(document.activeElement))
        control.focus({preventScroll:true});
    });
  }
  closeButton.addEventListener('click',close);
  dialog.addEventListener('keydown',event=>{
    if (event.key === 'Escape' && !event.isComposing) {
      event.preventDefault();
      event.stopPropagation();
      close();
    }
  });
  dialog.addEventListener('close',()=>{
    if (dialog.open) return;
    session = null;
    if (!shadow.activeElement) restoreFocus();
  });
  find('form').addEventListener('submit',event=>{
    event.preventDefault();
    const result = session?.result;
    if (!result?.available) return;
    try {
      const replacement = Object.fromEntries([...list.querySelectorAll('[data-theme-resource-id]')]
        .filter(input=>input.value.trim()).map(input=>[input.dataset.themeResourceId,input.value.trim()]));
      const {file,theme} = result.compile(replacement);
      download(file,JSON.stringify(theme,null,2)+'\n');
      status.textContent = '已下载，可从酒馆的主题设置导入。';
    } catch (error) { status.textContent = error.message; }
  });
  return {open,close};
}
