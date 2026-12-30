import {linkFields} from './palette-fill.mjs';
import {metrics,metricInputs} from './control-metrics.mjs';

const color = (key,label)=>`<div class="field"><span>${label}</span><span class="composer-color">
  <input type="color" data-shared-field-picker="${key}" aria-label="选择${label}">
  <input type="text" maxlength="7" data-shared-field-value="${key}" aria-label="${label} HEX" placeholder="沿用酒馆${label}" spellcheck="false">
</span></div>`;
export const sharedFieldsMarkup = `<div class="composer-fields" data-shared-fields hidden>
  <fieldset><legend>基础外观</legend>
  ${color('color','文字颜色')}
  ${color('background','底色')}
  <label class="field" data-shared-field-opacity hidden>底色不透明度<span class="composer-value">
    <input type="number" data-shared-field-value="opacity" min="0" max="100" step="1" placeholder="100"> %</span></label>
  ${color('borderColor','边框颜色')}
  ${metricInputs('data-shared-field-value',metrics,['borderWidth','radius'])}</fieldset>
  <fieldset><legend>尺寸与排版</legend>
  ${metricInputs('data-shared-field-value',metrics,['fontSize','minHeight','paddingX','paddingY'])}
  <p class="subtle">留空沿用原样。最小高度不会压低多行输入框。</p></fieldset>
  <fieldset><legend>交互外观</legend>${color('focusColor','聚焦边框色')}</fieldset>
  <p role="status" data-shared-fields-status></p>
</div>`;

export function createSharedFieldsEditor(shadow,update,container=shadow) {
  const root = container.querySelector('[data-shared-fields]');
  const fields = [...root.querySelectorAll('[data-shared-field-value]')];
  const pickers = [...root.querySelectorAll('[data-shared-field-picker]')];
  linkFields(pickers,fields,'sharedField',update,'background','opacity');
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
      root.querySelector('[data-shared-field-opacity]').hidden = !value?.background;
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
