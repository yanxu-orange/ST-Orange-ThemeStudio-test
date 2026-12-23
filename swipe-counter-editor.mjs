import {FONT_LIBRARY} from './font-library.mjs';
import {SWIPE_COUNTER_LIMITS} from './swipe-counter.mjs';

const select = (key,label,options)=>'<label class="field" data-swipe-counter-row="'+key+'">'+label+'<select data-swipe-counter-value="'+key+'">'+
  options.map(([id,name])=>'<option value="'+id+'">'+name+'</option>').join('')+'</select></label>';
const number = (key,label)=>{
  const [min,max] = SWIPE_COUNTER_LIMITS[key.split('.').at(-1)];
  return '<label class="field" data-swipe-counter-row="'+key+'">'+label+'<span class="composer-value"><input type="number" min="'+min+
    '" max="'+max+'" step="any" data-swipe-counter-value="'+key+'"><span>px</span></span></label>';
};
const color = key=>'<div class="field" data-swipe-counter-row="'+key+'"><span>颜色</span><span class="composer-color">'+
  '<input type="color" aria-label="选择颜色" data-swipe-counter-picker="'+key+'"><input type="text" aria-label="颜色 HEX" maxlength="7" spellcheck="false" placeholder="#RRGGBB" data-swipe-counter-value="'+key+'">'+
  '</span></div>';
const fonts = [['','选择字体'],...Object.entries(FONT_LIBRARY).map(([id,font])=>[id,font.label])];
const weights = [['','酒馆默认字重'],...Array.from({length:9},(_,index)=>[(index+1)*100,(index+1)*100])];
const typography = (group,fallback)=>number(group+'.size','字号')+
  select(group+'.colorSource','颜色来源',[['','沿用当前颜色'],['theme','沿用主题颜色'],['custom','自定义']])+
  select(group+'.fontSource','字体',[['common',fallback],['library','从字体库选择']])+
  select(group+'.font','选择字体',fonts)+select(group+'.weight','字重',weights)+color(group+'.color');

export const swipeCounterMarkup = '<div class="composer-fields" data-swipe-counter-fields hidden>'+
  '<fieldset><legend>显示内容</legend>'+
  select('latest','最新回复的计数',[['show','显示'],['hide','隐藏']])+
  select('hideSingle','只有一个回复版本时的页码',[['false','照常显示'],['true','隐藏']])+
  select('format','计数格式',[['both','显示序号和总数'],['current','只显示序号']])+
  select('pad','一位数前加 0',[['false','不加（2）'],['true','加 0（02）']])+
  '</fieldset><fieldset><legend>页码前的文字</legend>'+
  '<label class="field">文字内容<input type="text" maxlength="60" placeholder="例如：版本" data-swipe-counter-value="prefix.text"></label>'+
  '<p class="subtle">例如在 2/3 前加上「版本」，显示为「版本 2/3」。</p>'+
  '<div data-swipe-counter-prefix hidden>'+
  select('prefix.source','文字外观',[['common','沿用页码外观'],['custom','独立设置']])+
  number('prefix.gap','与页码的间距')+
  '<div data-swipe-counter-prefix-style hidden>'+typography('prefix','沿用页码字体')+'</div></div>'+
  '</fieldset><fieldset><legend>位置</legend>'+
  select('region','所在区域',[['group','跟随翻页按钮'],['avatar','头像区'],['footer','消息底部']])+
  '<div data-swipe-counter-position hidden>'+
  select('align','横向对齐',[['left','靠左'],['center','居中'],['right','靠右']])+
  number('x','左右移动')+number('y','上下移动')+'</div>'+
  '</fieldset><fieldset><legend>数字样式</legend>'+
  select('appearance.source','数字样式来源',[['common','沿用翻页共用样式'],['custom','独立设置']])+
  '<p class="subtle">沿用「<span data-pc-path="回复翻页 → 通用">回复翻页 → 共用设置</span>」中的翻页按钮大小和颜色。</p>'+
  select('italic','斜体',[['false','不使用'],['true','使用']])+
  '<div data-swipe-counter-number-style hidden>'+typography('appearance','沿用共用字体')+'</div></fieldset>'+
  '<p role="status" data-swipe-counter-status></p></div>';

const defaults = {latest:'show',hideSingle:false,format:'both',pad:false,region:'group',align:'center',italic:false};
const flags = ['hideSingle','pad','italic'];
const alreadyDefault = (name,value)=>name !== 'italic' && (Object.hasOwn(defaults,name) && defaults[name] === value ||
  ['source','fontSource'].includes(name.split('.').at(-1)) && value === 'common');

export function createSwipeCounterEditor(shadow,update) {
  const pane = shadow.querySelector('[data-swipe-counter-fields]');
  const find = selector=>pane.querySelector(selector);
  const fields = [...pane.querySelectorAll('[data-swipe-counter-value]')];
  const pickers = [...pane.querySelectorAll('[data-swipe-counter-picker]')];
  const status = find('[data-swipe-counter-status]');
  for (const el of fields) el.addEventListener('change',()=>{
    const name = el.dataset.swipeCounterValue, raw = el.value;
    const value = el.validity.badInput ? NaN : raw === '' ? undefined : el.type === 'number' ? Number(raw) :
      flags.includes(name) ? raw === 'true' : raw;
    const error = update(name,alreadyDefault(name,value) ? undefined : value);
    status.textContent = error;
    el.toggleAttribute('aria-invalid',!!error);
  });
  for (const picker of pickers) picker.addEventListener('change',()=>{
    const field = find('[data-swipe-counter-value="'+picker.dataset.swipeCounterPicker+'"]');
    field.value = picker.value;
    field.dispatchEvent(new shadow.ownerDocument.defaultView.Event('change',{bubbles:true}));
  });
  return {
    present(visible,settings,editable) {
      pane.hidden = !visible;
      if (!visible) { status.textContent = '';return; }
      const current = name=>{
        const [key,child] = name.split('.');
        return child ? settings?.[key]?.[child] ?? (['source','fontSource'].includes(child) ? 'common' : '') :
          settings?.[key] ?? defaults[key] ?? '';
      };
      find('[data-swipe-counter-row=pad]').hidden = current('format') !== 'current';
      find('[data-swipe-counter-prefix]').hidden = !settings?.prefix?.text;
      find('[data-swipe-counter-prefix-style]').hidden = settings?.prefix?.source !== 'custom';
      find('[data-swipe-counter-position]').hidden = current('region') === 'group';
      find('[data-swipe-counter-number-style]').hidden = settings?.appearance?.source !== 'custom';
      for (const group of ['appearance','prefix']) {
        find('[data-swipe-counter-row="'+group+'.font"]').hidden = current(group+'.fontSource') !== 'library';
        find('[data-swipe-counter-row="'+group+'.color"]').hidden = current(group+'.colorSource') !== 'custom';
      }
      for (const el of fields) {
        el.disabled = !editable;
        if (el !== shadow.activeElement) el.value = String(current(el.dataset.swipeCounterValue));
      }
      for (const picker of pickers) {
        picker.disabled = !editable;
        if (picker !== shadow.activeElement) picker.value = current(picker.dataset.swipeCounterPicker) || '#777777';
      }
    },
  };
}
