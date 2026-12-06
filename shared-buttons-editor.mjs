import {SHARED_BUTTON_NUMBERS} from './shared-buttons.mjs';

const color = (key,label)=>`<div class="field"><span>${label}</span><span class="composer-color">
  <input type="color" data-shared-button-picker="${key}" aria-label="选择${label}">
  <input type="text" maxlength="7" data-shared-button-value="${key}" aria-label="${label} HEX" placeholder="沿用酒馆${label}" spellcheck="false">
</span></div>`;
const number = (key,label,unit,placeholder='沿用酒馆'+label)=>`<label class="field">${label}<span class="composer-value">
  <input type="number" data-shared-button-value="${key}" min="${SHARED_BUTTON_NUMBERS[key][0]}" max="${SHARED_BUTTON_NUMBERS[key][1]}"
    step="1" placeholder="${placeholder}"> ${unit}</span></label>`;
export function buttonFieldsMarkup(page=false) {
  const radius = number('radius','圆角','px');
  return `<div class="composer-fields" data-shared-buttons-fields hidden>
  ${color('color','文字与图形颜色')}
  ${color('background','底色')}
  <div data-shared-button-opacity="background" hidden>${number('opacity','底色不透明度','%','100')}</div>
  ${color('borderColor','边框颜色')}
  ${page ? '' : radius}
  ${color('hover','悬停／选中底色')}
  <div data-shared-button-opacity="hover" hidden>${number('hoverOpacity','悬停／选中不透明度','%','100')}</div>
  ${page ? radius+'<p class="subtle">圆角设为 0 时显示直角。</p>' : ''}
  <p role="status" data-shared-buttons-status></p>
</div>`;
}
export const sharedButtonsMarkup = buttonFieldsMarkup();

export function createSharedButtonsEditor(shadow,update,container=shadow) {
  const root = container.querySelector('[data-shared-buttons-fields]');
  const fields = [...root.querySelectorAll('[data-shared-button-value]')];
  const pickers = [...root.querySelectorAll('[data-shared-button-picker]')];
  const status = root.querySelector('[data-shared-buttons-status]');
  function edit(field,key,value,tracking=false) {
    const message = update(key,value,tracking);
    field.toggleAttribute('aria-invalid',!!message);
    status.textContent = message ?? '';
  }
  for (const field of fields) {
    const key = field.dataset.sharedButtonValue;
    field.addEventListener('change',()=>{
      const raw = field.value.trim();
      const value = field.validity.badInput ? NaN : !raw ? undefined : field.type === 'number' ? Number(raw) : raw;
      edit(field,key,value);
    });
  }
  for (const field of pickers) {
    const key = field.dataset.sharedButtonPicker;
    field.addEventListener('input',()=>edit(field,key,field.value,true));
    field.addEventListener('change',()=>edit(field,key,field.value));
  }
  return {
    present(value,editable,force=false) {
      for (const group of root.querySelectorAll('[data-shared-button-opacity]'))
        group.hidden = !value?.[group.dataset.sharedButtonOpacity];
      for (const field of fields) {
        field.disabled = !editable;
        if (force || shadow.activeElement !== field) field.value = value?.[field.dataset.sharedButtonValue] ?? '';
      }
      for (const field of pickers) {
        field.disabled = !editable;
        field.value = value?.[field.dataset.sharedButtonPicker] ?? '#000000';
      }
    },
    reset() {
      for (const field of fields) field.removeAttribute('aria-invalid');
      status.textContent = '';
    },
  };
}
