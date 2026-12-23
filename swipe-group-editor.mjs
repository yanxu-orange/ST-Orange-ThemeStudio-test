import {SWIPE_GROUP_LIMITS,SWIPE_HISTORY} from './swipe-group.mjs';

const native = object=>['', '沿用酒馆'+object];
const select = (key,label,items)=>'<label class="field">'+label+'<select data-swipe-group-value="'+key+'">'+
  items.map(([id,name])=>'<option value="'+id+'">'+name+'</option>').join('')+'</select></label>';
const number = (key,label)=>'<label class="field">'+label+'<span class="composer-value"><input type="number" step="any" data-swipe-group-value="'+key+
  '" min="'+SWIPE_GROUP_LIMITS[key][0]+'" max="'+SWIPE_GROUP_LIMITS[key][1]+'"><span>px</span></span></label>';

export const swipeGroupMarkup = '<div class="composer-fields" data-swipe-group-fields hidden>'+
  '<fieldset><legend>历史消息</legend>'+select('history','历史消息的翻页显示',[native('历史翻页显示'),...Object.entries(SWIPE_HISTORY)])+
  '<p class="subtle">查看历史消息的其他回复，请点页码或打开更多菜单。历史消息的翻页箭头只能显示，不能点击。</p></fieldset>'+
  '<fieldset><legend>排列与位置</legend>'+select('arrangement','箭头排列',[native('箭头排列'),['compact','整组居中'],['right','整组靠右'],['ends','箭头放两端']])+
  number('gap','中间间距')+select('region','所在区域',[native('翻页位置'),['avatar','头像区'],['footer','消息底部']])+
  number('x','左右移动')+number('y','上下移动')+'</fieldset>'+
  '<fieldset><legend>图标与文字</legend>'+number('size','翻页按钮大小')+
  select('colorSource','颜色来源',[['theme','沿用主题颜色'],['custom','自定义']])+
  '<div class="field" data-swipe-group-color hidden><span>颜色</span><span class="composer-color">'+
  '<input type="color" aria-label="选择翻页颜色" data-swipe-group-color-picker><input type="text" aria-label="翻页颜色 HEX" maxlength="7" spellcheck="false" placeholder="#RRGGBB" data-swipe-group-value="color">'+
  '</span></div>'+
  '<div class="field"><span>按钮背景色</span><span class="composer-color" data-button-fill><input type="color" aria-label="选择翻页按钮背景色"><input type="text" placeholder="无底色" maxlength="7" aria-label="翻页按钮背景色 HEX" data-swipe-group-value="background"></span></div></fieldset><p role="status" data-swipe-group-status></p></div>';

export function createSwipeGroupEditor(shadow,update) {
  const pane = shadow.querySelector('[data-swipe-group-fields]');
  const fields = pane.querySelectorAll('[data-swipe-group-value]');
  const color = pane.querySelector('[data-swipe-group-value=color]');
  const picker = pane.querySelector('[data-swipe-group-color-picker]');
  const fill=pane.querySelector('[data-button-fill] input[type=color]');
  fill.addEventListener('change',()=>{status.textContent=update('background',fill.value);});
  const status = pane.querySelector('[data-swipe-group-status]');
  for (const field of fields) field.addEventListener('change',()=>{
    const raw = field.value;
    const value = field.validity.badInput ? NaN : raw === '' ? undefined : field.type === 'number' ? Number(raw) : raw;
    const error = update(field.dataset.swipeGroupValue,value);
    status.textContent = error;
    field.toggleAttribute('aria-invalid',!!error);
  });
  picker.addEventListener('change',()=>{
    color.value = picker.value;
    color.dispatchEvent(new shadow.ownerDocument.defaultView.Event('change',{bubbles:true}));
  });
  return {
    present(visible,value,editable) {
      pane.hidden = !visible;
      if (!visible) { status.textContent = '';return; }
      pane.querySelector('[data-swipe-group-color]').hidden = value?.colorSource !== 'custom';
      fill.disabled = !editable;
      fill.value = value?.background ?? '#000000';
      picker.disabled = !editable;
      if (picker !== shadow.activeElement) picker.value = value?.color ?? '#777777';
      for (const field of fields) {
        field.disabled = !editable;
        if (field !== shadow.activeElement) {
          const key = field.dataset.swipeGroupValue;
          field.value = String(value?.[key] ?? (key === 'colorSource' ? 'theme' : ''));
        }
      }
    },
  };
}
