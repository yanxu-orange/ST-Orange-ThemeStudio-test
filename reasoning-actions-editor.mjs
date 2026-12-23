import {artworkKind} from './send-icon-assets.mjs';
import {REASONING_ACTIONS,REASONING_BUTTON_BORDER,REASONING_ICON_SIZE} from './reasoning-actions.mjs';
import {BUILTIN_ICONS} from './send-icon-assets.mjs';

const select = (selector,label,options)=>'<label class="field">'+label+'<select '+selector+'>'+
  options.map(([id,title])=>'<option value="'+id+'">'+title+'</option>').join('')+'</select></label>';
const color = (key,label)=>'<div class="field" data-reasoning-action-row="'+key+'"><span>'+label+'</span><span class="composer-color">'+
  '<input type="color" aria-label="选择'+label+'" data-reasoning-action-picker="'+key+'"><input type="text" aria-label="'+label+
  ' HEX" maxlength="7" placeholder="#RRGGBB" spellcheck="false" data-reasoning-action-value="'+key+'"></span></div>';
const number = (key,label,[min,max])=>'<label class="field" data-reasoning-action-row="'+key+'">'+label+
  '<span class="composer-value"><input type="number" step="any" min="'+min+'" max="'+max+'" data-reasoning-action-value="'+key+'"><span>px</span></span></label>';

const actionFields = id=>'<fieldset data-reasoning-action-section="'+id+'"><legend>'+
  REASONING_ACTIONS[id].name.replace('（编辑时）','')+'</legend>'+
  select('data-reasoning-action-source','按钮图标',[['native','保留原图标'],['asset','更换素材']])+
  '<div class="bar-actions" data-reasoning-action-material hidden><button type="button" data-reasoning-action-choose>选择素材</button></div>'+
  '<p class="subtle" data-reasoning-action-name hidden></p>'+
  color('originalColor','原图标颜色')+number('size','图标大小',REASONING_ICON_SIZE)+
  '<div data-reasoning-action-tint hidden>'+select('data-reasoning-action-value="tint"','图标配色',[['native','保留原色'],['solid','统一染色']])+
  color('tintColor','染色颜色')+'</div>'+
  color('background','底色')+number('borderWidth','边框粗细',REASONING_BUTTON_BORDER)+color('borderColor','边框颜色')+
  '<div class="bar-actions"><button type="button" data-reasoning-action-reset hidden>恢复默认</button></div>'+
  '<p role="status" data-reasoning-action-status></p></fieldset>';

export const reasoningActionsMarkup = '<div class="composer-fields" data-reasoning-actions hidden>'+
  ['closeAll','copy','edit'].map(actionFields).join('')+'<h3>编辑时显示</h3>'+
  ['done','delete','cancel'].map(actionFields).join('')+'</div>';

export function createReasoningActionsEditor(shadow,actions) {
  const pane = shadow.querySelector('[data-reasoning-actions]');
  let enabled = false;
  function makeButton(section) {
    const id = section.dataset.reasoningActionSection;
    const find = selector=>section.querySelector(selector);
    const source = find('[data-reasoning-action-source]');
    const pick = find('[data-reasoning-action-choose]'), reset = find('[data-reasoning-action-reset]');
    const fields = [...section.querySelectorAll('[data-reasoning-action-value]')];
    const pickers = [...section.querySelectorAll('[data-reasoning-action-picker]')];
    const status = find('[data-reasoning-action-status]');
    let pending = false;
    function clear() {
      pending = false;
      status.textContent = '';
      for (const field of fields) field.removeAttribute('aria-invalid');
    }
    source.addEventListener('change',()=>{
      if (!enabled) return;
      actions.closePicker();
      clear();
      pending = source.value === 'asset';
      if (!pending) actions.replace(id,null);
      else actions.changed();
    });
    pick.addEventListener('click',()=>{ if (enabled) actions.pick(id,pick); });
    reset.addEventListener('click',()=>{
      if (!enabled) return;
      actions.closePicker();
      clear();
      actions.reset(id);
    });
    for (const field of fields) field.addEventListener('change',()=>{
      if (!enabled) return;
      const key = field.dataset.reasoningActionValue, raw = field.value;
      const value = field.validity.badInput ? NaN : raw === '' ? undefined : field.type === 'number' ? Number(raw) : raw;
      const error = actions.update(id,key,value);
      status.textContent = error;
      field.toggleAttribute('aria-invalid',!!error);
    });
    for (const picker of pickers) picker.addEventListener('change',()=>{
      const field = find('[data-reasoning-action-value="'+picker.dataset.reasoningActionPicker+'"]');
      field.value = picker.value;
      field.dispatchEvent(new shadow.ownerDocument.defaultView.Event('change',{bubbles:true}));
    });
    function present(value,sourceStatus) {
      const style = value?.style?.[id] ?? {}, icon = value?.buttons?.[id];
      const replacing = pending || !!icon;
      source.disabled = pick.disabled = reset.disabled = !enabled;
      source.value = replacing ? 'asset' : 'native';
      find('[data-reasoning-action-material]').hidden = !replacing;
      pick.textContent = icon ? '更换素材' : '选择素材';
      reset.hidden = !icon && !value?.style?.[id];
      const caption = find('[data-reasoning-action-name]');
      const load = sourceStatus(icon,value?.images);
      caption.hidden = !icon;
      caption.textContent = icon && (load === 'failed' ? '素材加载失败，当前显示原图标。' :
        icon.kind === 'icon' ? BUILTIN_ICONS[icon.id].name : value.images[icon.id].name);
      const tintAvailable = artworkKind(icon) === 'icon';
      find('[data-reasoning-action-tint]').hidden = !tintAvailable;
      for (const [key,hidden] of Object.entries({originalColor:replacing,size:!icon,tintColor:!tintAvailable || style.tint !== 'solid'}))
        find('[data-reasoning-action-row="'+key+'"]').hidden = hidden;
      for (const field of fields) {
        field.disabled = !enabled;
        if (field !== shadow.activeElement) {
          const key = field.dataset.reasoningActionValue;
          field.value = String(style[key] ?? (key === 'tint' ? 'native' : ''));
        }
      }
      for (const picker of pickers) {
        picker.disabled = !enabled;
        if (picker !== shadow.activeElement) picker.value = style[picker.dataset.reasoningActionPicker] ?? '#555555';
      }
    }
    return {present,replacing:()=>source.value === 'asset',finish() { pending = false; },clear};
  }
  const buttons = Object.fromEntries([...pane.querySelectorAll('[data-reasoning-action-section]')]
    .map(section=>[section.dataset.reasoningActionSection,makeButton(section)]));
  function clear() { for (const button of Object.values(buttons)) button.clear(); }
  return {
    present(visible,value,editable,sourceStatus) {
      pane.hidden = !visible;
      enabled = visible && editable;
      if (!enabled) clear();
      if (visible) for (const button of Object.values(buttons)) button.present(value,sourceStatus);
    },
    replacing:id=>enabled && buttons[id]?.replacing(),
    finish(id) { buttons[id]?.finish(); },
    clear,
  };
}
