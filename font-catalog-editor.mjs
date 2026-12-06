import {normalizeFontDescriptor,workFontId} from './font-library.mjs';
import {createWorkFontPaint} from './work-font-paint.mjs';

const faceMarkup = `<fieldset data-font-face>
  <label class="field">字体文件链接<input type="url" maxlength="2048" data-font-url></label>
  <label class="field">字体文件字重<select data-font-weight>
  ${Array.from({length:9},(_,i)=>`<option value="${(i+1)*100}">${(i+1)*100}</option>`).join('')}
  <option value="variable">可变字重</option></select></label>
  <div class="bar-actions" data-font-range hidden>
    <label>起点 <input type="number" min="100" max="900" value="100" data-font-min></label>
    <label>终点 <input type="number" min="100" max="900" value="900" data-font-max></label>
  </div><button type="button" data-font-face-remove>移除文件</button>
</fieldset>`;

export const fontCatalogMarkup = `<div class="font-catalog" data-font-catalog hidden>
  <button type="button" data-font-add>添加字体</button>
  <div data-font-records></div>
  <form class="composer-fields" data-font-form hidden>
    <label class="field">显示名称<input type="text" maxlength="80" data-font-name></label>
    <div data-font-faces></div>
    <div class="bar-actions">
      <button type="button" data-font-add-file>添加字体文件</button>
      <button type="submit" data-font-save>保存字体</button>
      <button type="button" data-font-cancel>取消</button>
    </div>
  </form>
  <div data-font-confirm hidden><p data-font-remove-name></p>
    <button type="button" data-font-remove-confirm>确认删除</button>
    <button type="button" data-font-remove-cancel>取消</button>
  </div>
  <p class="subtle" role="status" data-font-status></p>
</div>`;

export function createFontCatalog(document,container,{library,onChange}) {
  const root = container.querySelector('[data-font-catalog]');
  const find = selector=>root.querySelector(selector);
  const list = find('[data-font-records]'), form = find('[data-font-form]');
  const title = find('[data-font-name]'), faces = find('[data-font-faces]');
  const add = find('[data-font-add]'), addFile = find('[data-font-add-file]');
  const removal = find('[data-font-confirm]'), confirm = find('[data-font-remove-confirm]');
  const feedback = find('[data-font-status]');
  const template = document.createElement('template');template.innerHTML = faceMarkup;
  const preview = createWorkFontPaint(document,updateSample,{sample:true});
  let editing,remove,selected,activeNode,activeRevision,busy = false,active = false,ticket = 0;

  function updateSample() {
    if (!activeNode) return;
    const state = preview.status(activeRevision);
    activeNode.style.fontFamily = state === 'loaded' ? '"'+preview.family(activeRevision)+'",serif' : '';
    feedback.textContent = state === 'loading' ? '字体加载中…' : state === 'error' ? '字体加载失败，仍显示默认字体。' : '';
  }
  function stopSample() {
    if (activeNode) {activeNode.hidden = true;activeNode.style.removeProperty('font-family');}
    activeNode = activeRevision = null;
    preview.render({},[]);
  }
  function controls() {
    add.disabled = busy;
    addFile.disabled = busy || faces.childElementCount >= 9;
    const items = [...faces.querySelectorAll('[data-font-face-remove]')];
    for (const button of items) button.disabled = busy || items.length === 1;
    find('[data-font-save]').disabled = busy;
    confirm.disabled = busy;
  }
  function addFace({url='',weight='400'}={}) {
    const row = template.content.cloneNode(true).firstElementChild;
    const input = row.querySelector('[data-font-url]'), picker = row.querySelector('[data-font-weight]');
    const bounds = row.querySelector('[data-font-range]');
    const [min,max] = weight.split(' ');
    const fixedOption = [...picker.options].some(option=>option.value === weight);
    if (!max && !fixedOption) {
      const custom = document.createElement('option');custom.value = weight;custom.textContent = weight;picker.append(custom);
    }
    input.value = url;picker.value = max ? 'variable' : weight;
    if (max) {row.querySelector('[data-font-min]').value = min;row.querySelector('[data-font-max]').value = max;}
    const showRange = ()=>{bounds.hidden = picker.value !== 'variable';};
    picker.addEventListener('change',showRange);showRange();
    row.querySelector('[data-font-face-remove]').addEventListener('click',()=>{row.remove();controls();});
    faces.append(row);controls();
    return input;
  }
  function edit(record,trigger) {
    if (busy) return;
    stopSample();
    editing = record?.id;
    selected = trigger;
    title.value = record?.name ?? '';
    faces.replaceChildren();
    for (const entry of record?.faces ?? [{}]) addFace(entry);
    form.hidden = false;
    feedback.textContent = '';
    title.focus();
  }
  function action(text,callback) {
    const button = document.createElement('button');
    button.type = 'button';button.textContent = text;
    button.addEventListener('click',()=>callback(button));
    return button;
  }
  async function refresh() {
    const sequence = ++ticket;
    try {
      const records = await library.listFonts();
      if (!active || sequence !== ticket) return;
      list.replaceChildren();
      for (const record of records) {
        const card = document.createElement('article'), name = document.createElement('strong');
        const actions = document.createElement('div'), sample = document.createElement('p');
        card.dataset.fontRecord = record.id;
        name.textContent = record.name;actions.className = 'bar-actions';
        sample.className = 'font-catalog-sample';sample.textContent = '山川日月 · Aa 0123';sample.hidden = true;
        actions.append(action('预览',()=>{
          stopSample();activeNode = sample;activeRevision = workFontId(record.revision);
          sample.hidden = false;preview.render({[activeRevision]:record},[activeRevision]);updateSample();
        }),action('编辑',button=>edit(record,button)),action('删除',button=>{
          if (busy) return;
          remove = {record,button};
          find('[data-font-remove-name]').textContent = '删除「'+record.name+'」？作品中已选用的记录会保留。';
          removal.hidden = false;confirm.focus();
        }));
        card.append(name,sample,actions);list.append(card);
      }
      if (!records.length) list.textContent = '还没有添加外链字体。';
    } catch (error) {if (active && sequence === ticket) feedback.textContent = error.message;}
  }
  add.addEventListener('click',()=>edit(null,add));
  addFile.addEventListener('click',()=>{if (!busy) addFace().focus();});
  find('[data-font-cancel]').addEventListener('click',()=>{if (!busy) {form.hidden = true;selected?.focus();}});
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if (!active || busy) return;
    const anchor = ticket;
    try {
      const descriptor = normalizeFontDescriptor({name:title.value,faces:[...faces.children].map(row=>{
        const weight = row.querySelector('[data-font-weight]').value;
        return {url:row.querySelector('[data-font-url]').value,weight:weight === 'variable' ?
          row.querySelector('[data-font-min]').value+' '+row.querySelector('[data-font-max]').value : weight};
      })});
      busy = true;controls();
      await library.saveFont(descriptor,editing);
      onChange?.();
      if (!active || anchor !== ticket) {if (active) void refresh();return;}
      form.hidden = true;
      feedback.textContent = '字体已保存。';
      await refresh();if (active && form.hidden) add.focus();
    } catch(error) {if (active && anchor === ticket) feedback.textContent = error.message;}
    finally {busy = false;controls();}
  });
  find('[data-font-remove-cancel]').addEventListener('click',()=>{
    if (busy) return;
    removal.hidden = true;remove?.button.focus();remove = null;
  });
  confirm.addEventListener('click',async()=>{
    if (!active || busy || !remove) return;
    const anchor = ticket;
    busy = true;controls();
    try {
      await library.removeFont(remove.record.id);
      onChange?.();
      if (!active || anchor !== ticket) {if (active) void refresh();return;}
      stopSample();removal.hidden = true;remove = null;
      feedback.textContent = '字体已删除。';
      await refresh();if (active) add.focus();
    } catch(error) {if (active && anchor === ticket) feedback.textContent = error.message;}
    finally {busy = false;controls();}
  });
  return {
    show(value) {
      if (active === value) return;
      active = value;
      root.hidden = !value;
      if (value) void refresh();
      else {ticket++;form.hidden = removal.hidden = true;stopSample();feedback.textContent = '';}
    },
  };
}
