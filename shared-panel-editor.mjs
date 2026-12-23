import {SHARED_PANEL_NUMBERS} from './shared-panel.mjs';

const color = (key,label)=>`<div class="field"><span>${label}</span><span class="composer-color">
  <input type="color" data-shared-panel-picker="${key}" aria-label="选择${label}">
  <input type="text" maxlength="7" data-shared-panel-value="${key}" aria-label="${label} HEX" placeholder="沿用酒馆${label}" spellcheck="false">
</span></div>`;
const number = (key,label)=>`<label class="field">${label}<span class="composer-value">
  <input type="number" data-shared-panel-value="${key}" min="${SHARED_PANEL_NUMBERS[key][0]}" max="${SHARED_PANEL_NUMBERS[key][1]}"
    step="1" placeholder="沿用酒馆${label}"> px</span></label>`;
export const sharedPanelMarkup = `<div class="composer-fields" data-shared-panel-fields hidden>
  <fieldset><legend>基础外观</legend>
  ${color('background','底色')}
  ${color('borderColor','边框颜色')}
  ${number('borderWidth','边框粗细')}
  ${number('radius','圆角')}
  <p class="subtle">圆角设为 0 时显示直角。</p>
  </fieldset>
  <p role="status" data-shared-panel-status></p>
</div>`;

export function createSharedPanelEditor(shadow,update) {
  const root = shadow.querySelector('[data-shared-panel-fields]');
  const fields = [...root.querySelectorAll('[data-shared-panel-value]')];
  const pickers = [...root.querySelectorAll('[data-shared-panel-picker]')];
  const status = root.querySelector('[data-shared-panel-status]');
  function edit(field,key,value,tracking=false) {
    const message = update(key,value,tracking);
    field.toggleAttribute('aria-invalid',!!message);
    status.textContent = message ?? '';
  }
  for (const field of fields) {
    const key = field.dataset.sharedPanelValue;
    field.addEventListener('change',()=>{
      const raw = field.value.trim();
      const value = field.validity.badInput ? NaN : !raw ? undefined : field.type === 'number' ? Number(raw) : raw;
      edit(field,key,value);
    });
  }
  for (const field of pickers) {
    const key = field.dataset.sharedPanelPicker;
    field.addEventListener('input',()=>edit(field,key,field.value,true));
    field.addEventListener('change',()=>edit(field,key,field.value));
  }
  return {
    present(value,editable) {
      for (const field of fields) {
        field.disabled = !editable;
        if (shadow.activeElement !== field) field.value = value?.[field.dataset.sharedPanelValue] ?? '';
      }
      for (const field of pickers) {
        field.disabled = !editable;
        field.value = value?.[field.dataset.sharedPanelPicker] ?? '#000000';
      }
    },
    reset() {
      for (const field of fields) field.removeAttribute('aria-invalid');
      status.textContent = '';
    },
  };
}
