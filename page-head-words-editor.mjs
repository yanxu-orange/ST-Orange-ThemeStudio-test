import {specialCaptionFields,bindSpecialCaption} from './caption-special-editor.mjs';
import {DECORATION_TEXT_MAX} from './decoration-text.mjs';
import {layerButtons} from './layer-buttons.mjs';
import {extraPageRuns} from './page-extra-layers.mjs';
import {bindDecoration,typeFields,boxFields} from './decoration-text.mjs';
import {FONT_LIBRARY} from './font-library.mjs';
import {PAGE_HEAD_WORD_LIMIT,PAGE_HEAD_WORD_SIZE} from './page-head-content.mjs';
import {SHARED_TITLE_WEIGHTS} from './shared-titles.mjs';

const options = entries=>entries.map(([value,label])=>`<option value="${value}">${label}</option>`).join('');
const select = (key,label,entries)=>`<label class="field">${label}<select data-head-word-value="${key}">${options(entries)}</select></label>`;
function number(key,label,unit='') {
  const [min,max] = PAGE_HEAD_WORD_SIZE[key];
  return `<label class="field">${label}<span class="composer-value"><input type="number" min="${min}" max="${max}" step="any" data-head-word-value="${key}">${unit}</span></label>`;
}

export const pageHeadWordsMarkup = `<div class="composer-fields" data-page-head-words hidden>
  <fieldset><legend>内容与管理</legend>
    <div data-head-word-selection hidden>
      <div data-caption-input>
        <div data-content-title><span>文字内容</span>${layerButtons('head-word')}</div>
        <textarea aria-label="文字内容" rows="2" maxlength="${DECORATION_TEXT_MAX}" data-head-word-value="text"></textarea>
      </div>
    </div>
    <button type="button" data-head-word-add>添加文字</button>
    <div class="art-layer-list" data-head-word-list aria-label="装饰文字图层，从上到下"></div>
  </fieldset>
  <div data-head-word-details hidden>
    <fieldset><legend>文字外观</legend>
      ${number('size','字号','px')}
      ${number('lineHeight','行高','倍')}
      <div class="field"><span>文字颜色</span><span class="composer-color">
        <input type="color" data-head-word-color aria-label="选择文字颜色">
        <input type="text" maxlength="7" spellcheck="false" data-head-word-value="color" aria-label="文字颜色 HEX" placeholder="跟随本页">
      </span></div>
      ${typeFields}
      ${select('fontSource','字体',[['inherit','跟随本页字体'],['library','从字体库选择'],['mono','系统等宽字体']])}
      <div data-head-word-font hidden>${select('font','选择字体',[['','选择字体'],...Object.entries(FONT_LIBRARY).map(([id,font])=>[id,font.label])])}</div>
      ${select('weight','字重',[['inherit','沿用字体'],...SHARED_TITLE_WEIGHTS.map(weight=>[weight,weight])])}
      ${number('scaleX','横向缩放','倍')}
    </fieldset>
    <fieldset><legend>位置与宽度</legend>
      ${number('x','横向位置','%')}
      ${number('y','纵向位置','px')}
      ${select('widthMode','文字宽度',[['auto','自动'],['percent','指定宽度']])}
      <div data-head-word-width hidden>${number('width','宽度','%')}</div>
    </fieldset>
    ${boxFields}
    ${specialCaptionFields}
  </div>
  <p class="subtle" data-head-extra-note hidden>部分图层需要绘境插件才能在酒馆显示，导出时会列明。</p>
  <p role="status" data-head-word-status></p>
</div>`;

export function createPageHeadWordsEditor(document,shadow,actions) {
  const root = shadow.querySelector('[data-page-head-words]');
  const find = selector=>root.querySelector(selector);
  const list = find('[data-head-word-list]');
  const add = find('[data-head-word-add]');
  const copy = find('[data-head-word-copy]');
  const remove = find('[data-head-word-delete]');
  const status = find('[data-head-word-status]');
  const picker = find('[data-head-word-color]');
  const fields = [...root.querySelectorAll('[data-head-word-value]')];
  const presentSpecial=bindSpecialCaption(root,edit);
  const presentDecoration=bindDecoration(root,edit);
  let selected;
  function edit(control,key,value,tracking) {
    const message = actions.edit(selected,key,value,tracking);
    status.textContent = message;
    control.toggleAttribute('aria-invalid',!!message);
  }
  add.addEventListener('click',()=>actions.add());
  copy.addEventListener('click',()=>actions.copy(selected));
  remove.addEventListener('click',()=>actions.remove(selected));
  picker.addEventListener('input',()=>edit(picker,'color',picker.value,true));
  picker.addEventListener('change',()=>edit(picker,'color',picker.value,false));
  for (const field of fields) field.addEventListener('change',()=>{
    const key = field.dataset.headWordValue;
    const value = field.type === 'number' || key === 'weight' && field.value !== 'inherit' ? (field.value ? Number(field.value) : NaN)
      : key === 'font' || key === 'color' ? (field.value.trim() || undefined) : field.value;
    edit(field,key,value,false);
  });
  return {
    notify(message='') { status.textContent = message; },
    focus(id) {
      const target = [...list.children].find(button=>button.dataset.headWordId === id) ?? add;
      target.focus({preventScroll:true});
    },
    present(layers,id,editable,page,allLayers=layers) {
      find('[data-head-extra-note]').hidden=!page||!extraPageRuns(page,allLayers).length;
      const changed = selected !== id;
      selected = id;
      const layer = layers.find(item=>item.id === id);
      const order = [...layers].reverse();
      if (list.children.length !== order.length || [...list.children].some((button,index)=>button.dataset.headWordId !== order[index].id))
        list.replaceChildren(...order.map(item=>{
          const button = document.createElement('button');
          button.type = 'button';
          button.dataset.headWordId = item.id;
          button.addEventListener('click',()=>actions.select(item.id));
          return button;
        }));
      [...list.children].forEach((button,index)=>{
        button.textContent = order[index].name || order[index].text.trim().slice(0,28) || '空白文字';
        button.disabled = !editable;
        button.setAttribute('aria-pressed',String(order[index].id === id));
      });
      add.disabled = copy.disabled = !editable || layers.length >= PAGE_HEAD_WORD_LIMIT;
      remove.disabled = !editable;
      find('[data-head-word-selection]').hidden = find('[data-head-word-details]').hidden = !layer;
      if (!layer) return;
      presentSpecial(layer,editable);
      presentDecoration(layer,editable);
      find('[data-head-word-font]').hidden = layer.fontSource !== 'library';
      find('[data-head-word-width]').hidden = layer.widthMode !== 'percent';
      picker.disabled = !editable;
      picker.value = layer.color ?? '#000000';
      for (const field of fields) {
        field.disabled = !editable;
        if (changed || field !== shadow.activeElement) field.value = layer[field.dataset.headWordValue] ?? '';
      }
    },
    reset() {
      status.textContent = '';
      for (const field of root.querySelectorAll('[aria-invalid]')) field.removeAttribute('aria-invalid');
    },
  };
}
