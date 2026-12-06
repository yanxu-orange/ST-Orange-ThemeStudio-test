import {FONT_LIBRARY} from './font-library.mjs';
import {SHARED_TEXT_SIZE} from './shared-text.mjs';

const fonts = Object.entries(FONT_LIBRARY).map(([id,font])=>'<option value="'+id+'">'+font.label+'</option>').join('');
const colors = {color:'默认文字颜色',muted:'辅助文字颜色',accent:'勾选框与滑块颜色'};
const color = (key,label)=>`<div class="field"><span>${label}</span><span class="composer-color">
  <input type="color" data-shared-text-picker="${key}" aria-label="选择${label}">
  <input type="text" maxlength="7" data-shared-text-value="${key}" aria-label="${label} HEX" placeholder="沿用酒馆${label}" spellcheck="false">
</span></div>`;
export function textFieldsMarkup(page=false) {
  const font = `<label class="field">字体<select data-shared-text-value="fontSource">
    <option value="native">${page ? '沿用共用字体' : '沿用酒馆字体'}</option><option value="library">从字体库选择</option>
  </select></label>
  <div data-shared-text-font hidden><label class="field">选择字体<select data-shared-text-value="font">
    <option value="">选择字体</option>${fonts}
  </select></label></div>`;
  const appearance = `<label class="field">字号<span class="composer-value">
    <input type="number" data-shared-text-value="size" min="${SHARED_TEXT_SIZE[0]}" max="${SHARED_TEXT_SIZE[1]}" step="1" placeholder="沿用酒馆字号"> px
  </span></label>
  ${Object.entries(colors).map(([key,label])=>color(key,label)).join('')}
  <p class="subtle">辅助色用于说明和提示的小字。勾选框与滑块颜色用于选中底色和滑块圆点。</p>`;
  return `<div class="composer-fields" data-shared-text-fields hidden>
  ${page ? `<fieldset><legend>字体来源</legend>${font}</fieldset><fieldset><legend>字号与颜色</legend>${appearance}</fieldset>` : font+appearance}
  <p role="status" data-shared-text-status></p>
</div>`;
}
export const sharedTextMarkup = textFieldsMarkup();

export function createSharedTextEditor(shadow,{update,cancel},container=shadow) {
  const root = container.querySelector('[data-shared-text-fields]');
  const fields = [...root.querySelectorAll('[data-shared-text-value]')];
  const pickers = [...root.querySelectorAll('[data-shared-text-picker]')];
  const status = root.querySelector('[data-shared-text-status]');
  function result(field,message) {
    field.toggleAttribute('aria-invalid',!!message);
    status.textContent = message ?? '';
  }
  for (const field of fields) {
    const key = field.dataset.sharedTextValue;
    field.addEventListener('change',()=>{
      const raw = field.value.trim();
      if (field.type === 'number' && !field.validity.valid) {
        cancel();
        result(field,'字号须为 12–24 px 的整数。');
        return;
      }
      result(field,update(key,raw ? field.type === 'number' ? Number(raw) : raw : undefined));
    });
  }
  for (const field of pickers) {
    const key = field.dataset.sharedTextPicker;
    field.addEventListener('input',()=>result(field,update(key,field.value,true)));
    field.addEventListener('change',()=>result(field,update(key,field.value)));
  }
  return {
    present(value,editable,force=false) {
      const choices = root.querySelector('[data-shared-text-font]');
      choices.hidden = value?.fontSource !== 'library';
      for (const field of fields) {
        field.disabled = !editable;
        if (force || shadow.activeElement !== field)
          field.value = value?.[field.dataset.sharedTextValue] ?? (field.dataset.sharedTextValue === 'fontSource' ? 'native' : '');
      }
      for (const field of pickers) {
        field.disabled = !editable;
        field.value = value?.[field.dataset.sharedTextPicker] ?? '#000000';
      }
    },
    reset() {
      for (const field of fields) field.removeAttribute('aria-invalid');
      status.textContent = '';
    },
  };
}
