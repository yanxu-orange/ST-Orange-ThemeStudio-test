import {SHARED_FIELD_RADIUS} from './shared-fields.mjs';

const color = (key,label)=>`<div class="field"><span>${label}</span><span class="composer-color">
  <input type="color" data-shared-field-picker="${key}" aria-label="选择${label}">
  <input type="text" maxlength="7" data-shared-field-value="${key}" aria-label="${label} HEX" placeholder="沿用酒馆${label}" spellcheck="false">
</span></div>`;
export const sharedFieldsMarkup = `<div class="composer-fields" data-shared-fields hidden>
  ${color('color','文字颜色')}
  ${color('background','背景色')}
  ${color('borderColor','边框颜色')}
  ${color('focusColor','选中时边框颜色')}
  <label class="field">圆角<span class="composer-value">
    <input type="number" min="${SHARED_FIELD_RADIUS[0]}" max="${SHARED_FIELD_RADIUS[1]}" step="1"
      placeholder="沿用酒馆圆角" data-shared-field-value="radius"> px
  </span></label>
  <p class="subtle">圆角设为 0 时显示直角。</p>
  <p role="status" data-shared-fields-status></p>
</div>`;

export function createSharedFieldsEditor(shadow,update,container=shadow) {
  const root = container.querySelector('[data-shared-fields]');
  const fields = [...root.querySelectorAll('[data-shared-field-value]')];
  const pickers = [...root.querySelectorAll('[data-shared-field-picker]')];
  const status = root.querySelector('[data-shared-fields-status]');
  const edit = (field,key,value,tracking=false)=>{
    const message = update(key,value,tracking);
    field.toggleAttribute('aria-invalid',!!message);
    status.textContent = message ?? '';
  };
  for (const field of fields) field.addEventListener('change',()=>{
    const raw = field.value.trim();
    const value = field.validity.badInput ? NaN : !raw ? undefined : field.type === 'number' ? Number(raw) : raw;
    edit(field,field.dataset.sharedFieldValue,value);
  });
  for (const field of pickers) {
    const key = field.dataset.sharedFieldPicker;
    field.addEventListener('input',()=>edit(field,key,field.value,true));
    field.addEventListener('change',()=>edit(field,key,field.value));
  }
  return {
    present(value,editable,force=false) {
      for (const field of fields) {
        field.disabled = !editable;
        if (force || shadow.activeElement !== field) field.value = value?.[field.dataset.sharedFieldValue] ?? '';
      }
      for (const field of pickers) {
        field.disabled = !editable;
        field.value = value?.[field.dataset.sharedFieldPicker] ?? '#000000';
      }
    },
    reset() {
      for (const field of fields) field.removeAttribute('aria-invalid');
      status.textContent = '';
    },
  };
}
