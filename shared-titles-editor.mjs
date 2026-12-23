import {FONT_LIBRARY} from './font-library.mjs';
import {SHARED_TITLE_NUMBERS,SHARED_TITLE_WEIGHTS} from './shared-titles.mjs';

const weightNames = ['极细','纤细','细体','常规','中等','半粗','粗体','特粗','重体'];
const weights = SHARED_TITLE_WEIGHTS.map((weight,index)=>'<option value="'+weight+'">'+weight+' · '+weightNames[index]+'</option>').join('');
export const titleColorField = (key,label)=>`<div class="field"><span>${label}</span><span class="composer-color">
  <input type="color" data-shared-title-picker="${key}" aria-label="选择${label}">
  <input type="text" maxlength="7" data-shared-title-value="${key}" aria-label="${label} HEX" placeholder="沿用酒馆${label}" spellcheck="false">
</span></div>`;
const number = (key,label)=>`<label class="field">${label}<span class="composer-value">
  <input type="number" data-shared-title-value="${key}" min="${SHARED_TITLE_NUMBERS[key][0]}" max="${SHARED_TITLE_NUMBERS[key][1]}"
    step="1" placeholder="沿用酒馆${label}"> px</span></label>`;
const fontField = '<label class="field">字体<select data-shared-title-value="font"><option value="">沿用所在页面字体</option>'+
  Object.entries(FONT_LIBRARY).map(([id,font])=>'<option value="'+id+'">'+font.label+'</option>').join('')+'</select></label>';
export const titleFieldsMarkup = (background=titleColorField('background','底色'),withFont=false)=>`<div class="composer-fields" data-shared-titles-fields hidden>
  <fieldset><legend>基础外观</legend>
    ${titleColorField('color','文字颜色')}

    ${number('radius','圆角')}
    ${background}
  </fieldset>
  <fieldset><legend>尺寸与排版</legend>
    ${withFont?fontField:''}
    ${number('size','字号')}
    <label class="field">字重<select data-shared-title-value="weight"><option value="">沿用酒馆标题字重</option>${weights}</select></label>
  </fieldset>
  <p role="status" data-shared-titles-status></p>
</div>`;
export const sharedTitlesMarkup = titleFieldsMarkup(undefined,true);

export function createSharedTitlesEditor(shadow,update,container=shadow) {
  const root = container.querySelector('[data-shared-titles-fields]');
  const fields = [...root.querySelectorAll('[data-shared-title-value]')];
  const pickers = [...root.querySelectorAll('[data-shared-title-picker]')];
  const status = root.querySelector('[data-shared-titles-status]');
  function edit(field,key,value,tracking=false) {
    const message = update(key,value,tracking);
    field.toggleAttribute('aria-invalid',!!message);
    status.textContent = message ?? '';
  }
  for (const field of fields) {
    const key = field.dataset.sharedTitleValue;
    field.addEventListener('change',()=>{
      const raw = field.value.trim();
      const value = field.validity?.badInput ? NaN : !raw ? undefined : field.type === 'number' || key === 'weight' ? Number(raw) : raw;
      edit(field,key,value);
    });
  }
  for (const field of pickers) {
    const key = field.dataset.sharedTitlePicker;
    field.addEventListener('input',()=>edit(field,key,field.value,true));
    field.addEventListener('change',()=>edit(field,key,field.value));
  }
  return {
    present(value,editable,force=false) {
      for (const field of fields) {
        field.disabled = !editable;
        if (force || shadow.activeElement !== field) field.value = value?.[field.dataset.sharedTitleValue] ?? '';
      }
      for (const field of pickers) {
        field.disabled = !editable;
        field.value = value?.[field.dataset.sharedTitlePicker] ?? '#000000';
      }
    },
    reset() {
      for (const field of fields) field.removeAttribute('aria-invalid');
      status.textContent = '';
    },
  };
}
