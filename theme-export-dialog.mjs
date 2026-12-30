import {TAVERN_PAGES} from './tavern-page-roots.mjs';
import {measureTheme,formatBytes} from './theme-export-size.mjs';
import {MaterialLinkReadError} from './material-export.mjs';
import {ThemeResourceReadError} from './theme-export-resources.mjs';
import {prepareThemeExport} from './theme-export.mjs';

export const themeExportMarkup = `<dialog class="discard-dialog theme-export-dialog" data-theme-export-dialog aria-labelledby="theme-export-title">
  <form data-theme-export-form>
    <h2 id="theme-export-title">导出酒馆主题</h2>
    <p data-theme-export-name></p>
    <div class="export-body">
    <details data-theme-export-size hidden>
      <summary></summary>
      <div data-theme-export-parts></div>
      <div data-theme-export-font-option hidden>
        <label><input type="checkbox" data-theme-export-omit>本次不内嵌字体</label>
        <p>外链字体保留。字形和换行可能变化，原作品不变。</p>
      </div>
    </details>
    <p data-theme-export-summary hidden role="status"></p>
    <p data-theme-export-filename hidden></p>
    <p>导入后会替换酒馆当前主题的自定义 CSS。建议先备份原主题。</p>
    <div data-theme-export-wallpaper-row hidden>
      <label><input type="checkbox" data-theme-export-wallpaper> 聊天壁纸随主题导出</label>
      <small>仅应用到聊天区。取消勾选时，壁纸仍可单独导入。</small>
    </div>
    <details data-theme-export-grid hidden>
      <summary>查看拟写入的酒馆设置</summary>
      <pre aria-label="消息卡片布局的酒馆设置"></pre>
    </details>
    <details data-theme-export-inheritance>
      <summary>颜色与字体的保留规则</summary>
      <p>作品底色与配套文字颜色会一起导出。主题文件没有指定的酒馆设置，会保留导入时正在使用的值。例如，导入时酒馆的「字体比例」是 1.2，使用新主题时仍是 1.2。</p>
      <p>想让主题带上某处的颜色或字号，请先在工坊里设置，再导出。</p>
    </details>
    <section data-theme-export-notes hidden>
      <h3>导出说明</h3>
      <div data-theme-export-omitted>
        <section data-theme-export-category="omitted" hidden><h4>独立主题不会携带</h4><ul></ul></section>
        <section data-theme-export-category="companion" hidden><h4>独立导入会缺少这些图层</h4><p>安装配套绘境插件后可补齐以下图层。</p><ul></ul></section>
        <section data-theme-export-category="enhancement" hidden><h4>需要配套插件的效果</h4><ul></ul></section>
        <section data-theme-export-category="fallback" hidden><h4>独立导入时的效果差异</h4><ul></ul></section>
        <section data-theme-export-category="separate" hidden><h4>可另行导入</h4><ul></ul></section>
        <details data-theme-export-category="conditional" hidden><summary>哪些浏览器和酒馆设置会影响显示</summary><ul></ul></details>
      </div>
      <p data-theme-export-original hidden>继续导出只会影响下载的文件，原作品不变。</p>
    </section>
    <details data-theme-export-resources hidden>
      <summary>随主题携带的素材与可选链接</summary>
      <div data-theme-export-list></div>
    </details>
    </div>
    <p data-theme-export-status role="status"></p>
    <div class="bar-actions">
      <button type="button" data-theme-export-close autofocus>关闭</button>
      <button type="button" data-theme-export-retry hidden>重新检查</button>
      <button type="submit" data-theme-export-download disabled>下载酒馆主题</button>
    </div>
  </form>
</dialog>`;

export const themeExportStyles = `
.theme-export-dialog,.theme-export-dialog *{text-shadow:none!important}
.theme-export-dialog{width:min(580px,calc(100vw - 20px));max-height:calc(100dvh - 22px);overflow:auto}
.theme-export-dialog[open] form{display:flex;flex-direction:column;max-height:calc(100dvh - 84px);min-height:0;gap:8px}
.theme-export-dialog .export-body{min-height:0;overflow:auto;overscroll-behavior:contain;padding-inline:2px;line-height:1.55}
.theme-export-dialog [data-theme-export-size]{border-block:1px solid color-mix(in srgb,currentColor 15%,transparent)}
.theme-export-dialog [data-theme-export-size] label{display:flex;align-items:center;gap:6px}
.theme-export-dialog [data-theme-export-size] input{width:18px;height:18px;margin:0}
.theme-export-dialog [data-theme-export-size] p{font-size:13px;margin:0 0 8px}
.theme-export-dialog [data-theme-export-parts]{font-size:13px;margin-bottom:6px}
.theme-export-dialog details{margin:8px 0}
.theme-export-dialog summary{cursor:pointer;font-weight:600;padding:8px 0}
.theme-export-dialog form>p,.theme-export-dialog form>h2{margin:0}
.theme-export-dialog form>[data-theme-export-status]:empty{display:none}
.theme-export-dialog form>.bar-actions{flex:none;display:flex;justify-content:flex-end;gap:8px}
.theme-export-dialog form>.bar-actions button{min-height:42px}
.theme-export-dialog section{margin-block:14px}
.theme-export-dialog [data-theme-export-grid] pre{white-space:pre-wrap;overflow-wrap:anywhere;font-size:13px;margin:0;user-select:text}
.theme-export-dialog [data-theme-export-inheritance]{padding:12px 14px;border-radius:8px;background:color-mix(in srgb,currentColor 5%,transparent)}
.theme-export-dialog [data-theme-export-inheritance] p{margin:6px 0 0;font-size:13px;line-height:1.65}
.theme-export-dialog h3{margin:0 0 8px;font-size:14px}
.theme-export-dialog label{display:grid;gap:4px;margin-block:10px;font-size:13px}
.theme-export-dialog label input{min-width:0}
.theme-export-dialog small{color:#6f728b;font-size:12px}
.theme-export-dialog [data-theme-export-wallpaper-row]{margin:12px 0}
.theme-export-dialog [data-theme-export-wallpaper-row] label{display:flex;align-items:center;gap:8px;min-height:32px;margin:0;font-size:14px}
.theme-export-dialog [data-theme-export-wallpaper]{width:18px;height:18px;flex:none;margin:0}
.theme-export-dialog li{margin-block:4px;overflow-wrap:anywhere}
.theme-export-dialog [data-theme-export-summary]{font-weight:600;overflow-wrap:anywhere;margin:2px 0 8px}
.theme-export-dialog [data-theme-export-name]{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
`;

// Missing exports and optional features have different remedies. A companion
// can only supply entries explicitly supported by the exported layout.
export function themeExportSummary(diagnostics){
  const groups=new Set(diagnostics.map(item=>item.category));
  const plugin=groups.has('companion')||groups.has('enhancement');
  if(groups.has('omitted'))return plugin?'下方列出的内容未写入主题，另有部分效果需要绘境插件。':'下方列出的内容未写入主题，原作品会保留。';
  if(plugin)return '主题可以直接导入。要显示下方标明的效果，还需绘境插件。';
  if(groups.has('fallback'))return '主题可以直接导入。请查看下方的效果差异。';
  if(groups.has('conditional'))return '主题可以直接导入。部分效果取决于打开酒馆的浏览器或酒馆设置。';
  if(groups.has('separate'))return '可直接导入。部分素材需另行添加。';
  return '可直接导入酒馆，无需绘境插件。';
}

// One entry per effect, even when a page contains multiple matching layers.
export function groupCaptionNotes(diagnostics){
  const other=[], areas=new Map();
  for(const note of diagnostics){
    const match=/^(avatarDecor|footerText|pageHeadContent)\.(.+)\.(paragraphs|inlineTitle)$/.exec(note.field);
    if(!match||note.category!=='enhancement'){other.push(note);continue}
    const page=match[2].split('.')[0];
    const area=match[1]==='pageHeadContent'?(TAVERN_PAGES[page]?.name??'首页')+'页头':note.label;
    if(!areas.has(area))areas.set(area,new Set());
    areas.get(area).add(match[3]);
  }
  const groups=new Map();
  for(const [area,effects] of areas){
    const reason=[effects.has('inlineTitle')&&'同行标题沿用正文样式',effects.has('paragraphs')&&'段距按行高近似显示'].filter(Boolean).join('，');
    if(!groups.has(reason))groups.set(reason,[]);
    groups.get(reason).push(area);
  }
  for(const [reason,names] of groups)other.push({category:'enhancement',label:names.join('、'),
    reason:'安装新版绘境插件可还原排版。未安装时，'+reason+'。'});
  return other;
}
export function createThemeExportDialog(document,shadow,{download,materialExportRegistry}) {
  const dialog = shadow.querySelector('[data-theme-export-dialog]');
  const find = selector=>dialog.querySelector('[data-theme-export-'+selector+']');
  const retry = find('retry'),sizeBox=find('size'),omit=find('omit');
  const status = find('status'), submit = find('download');
  const wallpaperRow=find('wallpaper-row'),wallpaper=find('wallpaper');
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
  function resourceControl(resource) {
    const label = document.createElement('label'), detail = document.createElement('small');
    if(resource.kind==='builtin-font')label.dataset.bundledFont='';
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
    return label;
  }
  function fileFor(pending) {
    const urls = Object.fromEntries([...list.querySelectorAll('[data-theme-resource-id]')]
      .filter(input=>input.value.trim()).map(input=>[input.dataset.themeResourceId,input.value.trim()]));
    const options={includeChatWallpaper:wallpaper.checked,omitBundledFonts:omit.checked};
    const key=JSON.stringify([urls,options]);
    if(pending.cached?.key===key)return pending.cached;
    const {file,theme}=pending.result.compile(urls,options);
    const text=JSON.stringify(theme,null,2)+'\n';
    return pending.cached={file,text,key,size:measureTheme(theme,text)};
  }
  function updateSize() {
    if(!session?.result?.available||submit.disabled)return;
    for(const label of list.querySelectorAll('[data-bundled-font]'))label.hidden=omit.checked;
    find('resources').hidden=!Array.from(list.children).some(label=>!label.hidden);
    try{
      const {total,fonts,images}=fileFor(session).size;
      sizeBox.querySelector('summary').textContent='下载大小约 '+formatBytes(total);
      find('parts').textContent='内嵌字体 '+formatBytes(fonts)+' · 图片 '+formatBytes(images)+' · 其他 '+formatBytes(Math.max(0,total-fonts-images));
    }catch(error){
      sizeBox.querySelector('summary').textContent='暂时无法计算大小';
      find('parts').textContent=error.message;
    }
  }
  let pendingSize;
  list.addEventListener('input',()=>{
    clearTimeout(pendingSize);
    status.textContent='';
    sizeBox.querySelector('summary').textContent='正在计算大小…';
    find('parts').textContent='';
    pendingSize=setTimeout(updateSize,350);
  });
  omit.addEventListener('change',()=>{status.textContent='';updateSize();});
  function showNotes(result, includeWallpaper=false) {
    for (const section of groups.values()) {section.hidden=true;section.querySelector('ul').replaceChildren();}
    const diagnostics=includeWallpaper ? result.diagnostics.filter(note=>note.field!=='chatWallpaper.image') : result.diagnostics;
    const summary=find('summary');
    summary.hidden=!result.available;
    summary.textContent=themeExportSummary(diagnostics);
    find('notes').hidden=!diagnostics.length;
    for (const {label,reason,category} of groupCaptionNotes(diagnostics)) {
      const group = groups.get(category) ?? groups.get('omitted');
      group.hidden = false;
      const item = document.createElement('li');
      item.textContent = label+'。'+reason;
      group.querySelector('ul').append(item);
    }
    const hasOmissions = diagnostics.some(note=>note.category === 'omitted' || note.category === 'companion');
    find('original').hidden = !hasOmissions;
    closeButton.textContent = hasOmissions ? '返回' : '关闭';
    submit.textContent = hasOmissions ? '仍然导出' : '下载酒馆主题';
    status.textContent = result.available ? '' : '这份工程还没有可独立导出的美化。';
    submit.disabled = !result.available;
    sizeBox.hidden=!result.available;
    updateSize();
  }
  function show(result) {
    if(result.available&&result.gridSettings){
      find('grid').querySelector('pre').textContent=JSON.stringify(result.gridSettings,null,2);
      find('grid').hidden=false;
    }
    if (result.exportName !== result.name) {
      find('filename').hidden = false;
      find('filename').textContent = '酒馆内的主题名称为「'+result.exportName+'」。';
    }
    find('resources').hidden = !result.resources.length;
    wallpaperRow.hidden=!result.includeWallpaper;
    find('font-option').hidden=!result.resources.some(item=>item.kind==='builtin-font');
    for(const resource of result.resources)list.append(resourceControl(resource));
    showNotes(result);
  }
  wallpaper.addEventListener('change',async()=>{
    const pending=session,result=pending?.result;
    if(!result?.includeWallpaper)return;
    if(!wallpaper.checked){
      pending.wallpaperLabel?.remove();
      find('resources').hidden=!result.resources.length;
      showNotes(result);
      return;
    }
    wallpaper.disabled=true;
    submit.disabled=true;
    sizeBox.querySelector('summary').textContent='正在计算大小…';find('parts').textContent='';
    status.textContent='正在检查聊天壁纸图片…';
    try{
      const resource=await result.includeWallpaper();
      if(session!==pending||!dialog.open)return;
      pending.wallpaperLabel ??= resourceControl(resource);
      list.append(pending.wallpaperLabel);
      find('resources').hidden=false;
      showNotes(result,true);
    }catch(error){
      if(session!==pending||!dialog.open)return;
      wallpaper.checked=false;
      showNotes(result);
      status.textContent=error.message;
    }finally{
      if(session===pending&&dialog.open)wallpaper.disabled=false;
    }
  });
  async function open(work,control,{onDownload}={}) {
    if (dialog.open) return;
    const pending = {onDownload,work};
    session = pending;
    trigger = control;
    clearTimeout(pendingSize);sizeBox.hidden=true;omit.checked=false;
    find('grid').hidden=true;
    find('grid').querySelector('pre').textContent='';
    list.replaceChildren();
    wallpaperRow.hidden=true;wallpaper.checked=false;wallpaper.disabled=false;
    for(const group of dialog.querySelectorAll('details'))group.open=false;
    dialog.querySelector('.export-body').scrollTop=0;
    find('original').hidden = true;
    closeButton.textContent = '关闭';
    submit.textContent = '下载酒馆主题';
    for (const section of groups.values()) { section.hidden = true;section.querySelector('ul').replaceChildren(); }
    find('name').textContent = work.name;
    find('filename').hidden = true;
    find('summary').hidden = find('resources').hidden = find('notes').hidden = submit.disabled = true;
    dialog.showModal();
    return check(pending);
  }
  retry.addEventListener('click',()=>{
    if(session && dialog.open && !retry.hidden) void check(session);
  });
  async function check(pending) {
    retry.hidden=true;
    submit.hidden=false;
    submit.disabled=true;
    status.textContent = '正在检查作品与素材…';
    try {
      const result = await prepareThemeExport(pending.work,{materialExportRegistry});
      if (session !== pending || !dialog.open) return;
      pending.result = result;
      show(result);
    } catch (error) {
      if (session !== pending || !dialog.open) return;
      status.textContent = error.message;
      if(error instanceof ThemeResourceReadError || error instanceof MaterialLinkReadError) {
        submit.hidden=true;
        retry.hidden=false;
      }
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
      if(submit.disabled)return;
      const {file,text}=fileFor(session);
      download(file,text);
      status.textContent = '已下载，可从酒馆的主题设置导入。';
      session.onDownload?.();
    } catch (error) { status.textContent = error.message; }
  });
  return {open,close};
}
