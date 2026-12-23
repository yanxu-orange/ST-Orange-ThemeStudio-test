import {artworkKind} from './send-icon-assets.mjs';
import {FONT_LIBRARY} from './font-library.mjs';
import {BUILTIN_ICONS} from './send-icon-assets.mjs';
import {SWIPE_IMAGE_SIZE,SWIPE_TEXT_SIZE} from './swipe-buttons.mjs';

const select = (key,label,options)=>'<label class="field" data-swipe-button-row="'+key+'">'+label+'<select data-swipe-button-value="'+key+'">'+
  options.map(([value,text])=>'<option value="'+value+'">'+text+'</option>').join('')+'</select></label>';
const number = (key,label,[min,max])=>'<label class="field" data-swipe-button-row="'+key+'">'+label+
  '<span class="composer-value"><input type="number" data-swipe-button-value="'+key+'" step="any" min="'+min+'" max="'+max+'"><span>px</span></span></label>';
const source = [['shared','沿用共用字体'],['library','从字体库选择']];
const fonts = [['','选择字体'],...Object.entries(FONT_LIBRARY).map(([id,{label}])=>[id,label])];
const weights = [['','酒馆默认字重'],...Array.from({length:9},(_,index)=>[(index+1)*100,(index+1)*100])];

export const swipeButtonsMarkup = '<div class="composer-fields" data-swipe-button-fields hidden>'+
  '<fieldset><legend>显示内容</legend>'+
  select('mode','显示方式',[['native','酒馆默认'],['text','文字按钮'],['material','图标或图片按钮']])+
  '<label class="field" data-swipe-button-row="text" hidden>文字<input type="text" maxlength="40" data-swipe-button-value="text"></label>'+
  '<div data-swipe-button-row="material" hidden><div class="bar-actions"><button type="button" data-swipe-button-pick>选择素材</button>'+
  '<button type="button" data-swipe-button-remove hidden>移除素材</button></div><p class="subtle" data-swipe-button-asset-name hidden></p>'+
  number('imageSize','翻页按钮大小',SWIPE_IMAGE_SIZE)+'</div>'+
  select('styleSource','按钮样式',[['common','沿用翻页共用样式'],['custom','独立设置']])+
  '</fieldset><fieldset data-swipe-button-style hidden><legend>文字样式</legend>'+
  number('fontSize','字号',SWIPE_TEXT_SIZE)+
  select('colorSource','颜色来源',[['','沿用翻页共用颜色'],['theme','沿用主题颜色'],['custom','自定义']])+
  select('fontSource','字体',source)+select('font','选择字体',fonts)+select('weight','字重',weights)+
  '<div class="field" data-swipe-button-row="color" hidden><span>颜色</span><span class="composer-color">'+
  '<input type="color" aria-label="选择翻页按钮颜色" data-swipe-button-picker><input type="text" aria-label="翻页按钮颜色 HEX" maxlength="7" spellcheck="false" placeholder="#RRGGBB" data-swipe-button-value="color">'+
  '</span></div></fieldset><p role="status" data-swipe-button-status></p></div>';

export function createSwipeButtonsEditor(shadow,{update,choose,remove}) {
  const pane = shadow.querySelector('[data-swipe-button-fields]');
  const find = selector=>pane.querySelector(selector);
  const fields = [...pane.querySelectorAll('[data-swipe-button-value]')];
  const chooseAsset = find('[data-swipe-button-pick]');
  const removeAsset = find('[data-swipe-button-remove]');
  const color = find('[data-swipe-button-value=color]');
  const picker = find('[data-swipe-button-picker]');
  const status = find('[data-swipe-button-status]');
  let side;
  for (const field of fields) field.addEventListener('change',()=>{
    const raw = field.value;
    const key = field.dataset.swipeButtonValue;
    const value = field.validity.badInput ? NaN : raw === '' ? undefined : field.type === 'number' ? Number(raw) : raw;
    const error = update(side,key,value);
    status.textContent = error;
    field.toggleAttribute('aria-invalid',!!error);
  });
  picker.addEventListener('change',()=>{
    color.value = picker.value;
    color.dispatchEvent(new shadow.ownerDocument.defaultView.Event('change',{bubbles:true}));
  });
  chooseAsset.addEventListener('click',()=>choose(side,chooseAsset));
  removeAsset.addEventListener('click',()=>remove(side));
  return {
    present(next,settings,editable,sourceStatus) {
      if (side !== next) {
        status.textContent = '';
        for (const field of fields) field.removeAttribute('aria-invalid');
      }
      side = next;
      find('[data-swipe-button-value=imageSize]').placeholder='共用';
      pane.hidden = !side;
      if (!side) return;
      const value = settings?.style?.[side] ?? {}, source = settings?.buttons?.[side];
      const mode = value.mode ?? 'native';
      const material = mode === 'material', text = mode === 'text', canColor = !material || artworkKind(source) === 'icon';
      const custom = value.styleSource === 'custom';
      const rows = {
        text:!text,material:!material,imageSize:!source,fontSize:material,styleSource:!canColor,
        colorSource:!canColor,color:!canColor || value.colorSource !== 'custom',
        fontSource:!text,font:!text || value.fontSource !== 'library',weight:!text,
      };
      for (const [key,hidden] of Object.entries(rows)) find('[data-swipe-button-row="'+key+'"]').hidden = hidden;
      find('[data-swipe-button-style]').hidden = !custom || material && !canColor;
      chooseAsset.textContent = source ? '更换素材' : '选择素材';
      removeAsset.hidden = !source;
      chooseAsset.disabled = removeAsset.disabled = picker.disabled = !editable;
      const name = find('[data-swipe-button-asset-name]');
      name.hidden = !source;
      const load = sourceStatus(source,settings?.images);
      name.textContent = source && (load === 'failed' ? '素材加载失败，当前显示原图标。' : source.kind === 'icon' ?
        BUILTIN_ICONS[source.id].name : settings.images[source.id].name);
      const fallback = {mode:'native',styleSource:'common',fontSource:'shared'};
      for (const field of fields) {
        field.disabled = !editable || field.dataset.swipeButtonValue === 'styleSource' && !canColor;
        if (field !== shadow.activeElement) {
          const key = field.dataset.swipeButtonValue;
          field.value = value[key] ?? fallback[key] ?? '';
        }
      }
      if (picker !== shadow.activeElement) picker.value = value.color ?? '#777777';
    },
  };
}
