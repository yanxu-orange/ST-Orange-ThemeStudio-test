import {FONT_LIBRARY} from './font-library.mjs';
import {REASONING_OVERLAY_DEFAULTS} from './reasoning-avatar-entry.mjs';
import {REASONING_NUMBERS,REASONING_OVERLAY_LIMITS} from './reasoning-style.mjs';

const options = items=>items.map(([value,label])=>'<option value="'+value+'">'+label+'</option>').join('');
const select = (key,label,items)=>'<label class="field">'+label+'<select data-reasoning-value="'+key+'">'+options(items)+'</select></label>';
const number = (key,label,unit='px')=>{
  const limits = key.startsWith('overlay.') ? REASONING_OVERLAY_LIMITS : REASONING_NUMBERS;
  const [min,max] = limits[key.split('.').at(-1)];
  return '<label class="field">'+label+'<span class="composer-value"><input type="number" step="any" min="'+min+
    '" max="'+max+'" data-reasoning-value="'+key+'"><span>'+unit+'</span></span></label>';
};
const text = key=>'<label class="field">内容<textarea rows="2" maxlength="300" data-reasoning-value="'+key+'"></textarea></label>';
const color = (key,label)=>'<div class="field"><span>'+label+'</span><span class="composer-color">'+
  '<input type="color" aria-label="选择'+label+'" data-reasoning-picker="'+key+'"><input type="text" aria-label="'+label+' HEX" maxlength="7" spellcheck="false" placeholder="#RRGGBB" data-reasoning-value="'+key+'"></span></div>';
const dependent = (key,mode,body)=>'<div data-reasoning-condition="'+key+'='+mode+'">'+body+'</div>';
const group = (label,body)=>'<fieldset><legend>'+label+'</legend>'+body+'</fieldset>';
const native = object=>['', '沿用酒馆'+object];
const yesNo = [['false','隐藏'],['true','显示']];
const colorSources = [['shared','沿用共用外观'],['custom','自定义']];
const font = ()=>{
  const fonts = [['','选择字体'],...Object.entries(FONT_LIBRARY).map(([id,font])=>[id,font.label ?? font.family])];
  return select('fontSource','字体',[native('字体'),['shared','沿用共用外观'],['library','从字体库选择']])+
    dependent('fontSource','library',select('font','选择字体',fonts));
};
const weight = ()=>select('weight','字重',[[ '', '沿用酒馆字重' ],...Array.from({length:9},(_,index)=>[(index+1)*100,(index+1)*100])]);
const tint = (prefix='',label='颜色来源')=>select(prefix+'colorSource',label,[native('文字颜色'),...colorSources])+
  dependent(prefix+'colorSource','custom',color(prefix+'color','颜色'));
const move = prefix=>number(prefix+'x','左右移动')+number(prefix+'y','上下移动');
const padding = ()=>number('paddingX','左右留白')+number('paddingY','上下留白');

export function reasoningEditorMarkup() {
  return '<div class="composer-fields" data-reasoning-editor="title" hidden>'+
    group('自定义文案一',text('content')+font()+number('size','字号')+weight()+tint()+move(''))+
    group('自定义文案二',select('second.enabled','显示文案二',[...yesNo])+
      dependent('second.enabled','true',text('second.content')+number('second.size','字号')+tint('second.')+
        select('second.align','对齐',[['','左对齐（默认）'],['left','左对齐'],['center','居中'],['right','右对齐']])+move('second.')))+
    group('展开与收起箭头',select('arrow','显示箭头',[native('箭头显示'),...yesNo]))+
    group('思维链入口位置',select('overlay.mode','入口位置',[['','酒馆原位置'],['avatar','头像区'],['time','与时间同排']])+
      dependent('overlay.mode','avatar',number('overlay.center','横向位置','%')+number('overlay.rise','纵向位置')+
        dependent('background.mode','image',number('overlay.size','图标大小'))+number('overlay.minWidth','保留此位置的最小卡片宽度')))+
    group('背景与边角',select('background.mode','背景类型',[native('背景'),['none','无背景'],['color','颜色'],['image','自选图片']])+
      dependent('background.mode','color',color('background.color','底色'))+
      dependent('background.mode','image','<div class="bar-actions"><button type="button" data-reasoning-image>选择图片</button>'+
        '<button type="button" data-reasoning-remove hidden>移除图片</button></div><p data-reasoning-image-status hidden></p>'+
        dependent('asset','present',select('background.fit','图片铺放',[['','铺满（默认）'],['cover','铺满区域（可能裁边）'],['contain','完整显示']])+
          number('background.focalX','背景图片左右移动','%')+number('background.focalY','背景图片上下移动','%')))+
      dependent('background.mode','color,image',number('background.opacity','背景不透明度','%'))+number('radius','圆角'))+
    group('尺寸与留白',select('widthMode','宽度',[native('标题宽度'),['auto','自动'],['manual','自定义']])+
      dependent('widthMode','manual',number('width','宽度占比','%'))+number('minHeight','高度')+
      '<p class="subtle">文字较多时会自动换行，标题条也会随之变高。</p>'+padding())+
    '<p data-reasoning-status role="status"></p></div>'+
    '<div class="composer-fields" data-reasoning-editor="body" hidden>'+
    group('展开后的文字',font()+weight()+number('size','字号')+tint('','思维链内容颜色来源'))+
    group('展开后的背景与边框',select('background','思维链内容背景',[native('背景'),['none','无背景'],['color','颜色']])+
      dependent('background','color',color('backgroundColor','底色'))+number('radius','圆角')+number('borderWidth','边框粗细')+
      color('borderColor','边框颜色')+select('borderStyle','边框线型',[native('边框线型'),['solid','实线'],['dashed','虚线'],['dotted','点线']]))+
    group('内边距',padding())+'<p data-reasoning-status role="status"></p></div>';
}

export function createReasoningStyleEditor(shadow,{update,pick,remove}) {
  const panes = Object.fromEntries(['title','body'].map(key=>[key,shadow.querySelector('[data-reasoning-editor="'+key+'"]')]));
  function get(value,key) {
    const [parent,child] = key.split('.');
    return child ? value[parent]?.[child] : value[parent];
  }
  for (const [key,pane] of Object.entries(panes)) for (const field of pane.querySelectorAll('[data-reasoning-value]')) {
    field.addEventListener('change',()=>{
      const path = field.dataset.reasoningValue, raw = field.value;
      const value = field.validity.badInput ? NaN : raw === '' ? undefined : field.type === 'number' ? Number(raw) :
        path === 'arrow' || path === 'second.enabled' ? raw === 'true' : raw;
      const error = update(key,path,value);
      pane.querySelector('[data-reasoning-status]').textContent = error;
      field.toggleAttribute('aria-invalid',!!error);
    });
  }
  for (const pane of Object.values(panes)) for (const picker of pane.querySelectorAll('[data-reasoning-picker]')) {
    const field = pane.querySelector('[data-reasoning-value="'+picker.dataset.reasoningPicker+'"]');
    picker.addEventListener('change',()=>{
      field.value = picker.value;
      field.dispatchEvent(new shadow.ownerDocument.defaultView.Event('change',{bubbles:true}));
    });
  }
  const choose = panes.title.querySelector('[data-reasoning-image]');
  const drop = panes.title.querySelector('[data-reasoning-remove]');
  choose.addEventListener('click',()=>pick(choose));
  drop.addEventListener('click',remove);
  return {present(section,value,editable,loadState,legacy) {
    for (const [key,pane] of Object.entries(panes)) {
      pane.hidden = key !== section;
      if (pane.hidden) continue;
      const settings = value?.[key] ?? {};
      const hasAsset = !!settings.background?.asset;
      const shown = path=>get(settings,path) ?? (path === 'second.enabled' ? false :
        key === 'title' && legacy && path === 'colorSource' ? 'custom' : key === 'title' && path === 'color' ? legacy ?? '' : '');
      for (const field of pane.querySelectorAll('[data-reasoning-value]')) {
        if (field.dataset.reasoningValue.startsWith('overlay.')&&field.type==='number')
          field.placeholder=field.dataset.reasoningValue==='overlay.size'?'文字':String(REASONING_OVERLAY_DEFAULTS[field.dataset.reasoningValue.split('.')[1]]);
        field.disabled = !editable;
        if (field !== shadow.activeElement) field.value = String(shown(field.dataset.reasoningValue));
      }
      for (const picker of pane.querySelectorAll('[data-reasoning-picker]')) {
        picker.disabled = !editable;
        if (picker !== shadow.activeElement) picker.value = shown(picker.dataset.reasoningPicker) || '#555555';
      }
      for (const row of pane.querySelectorAll('[data-reasoning-condition]')) {
        const [field,modes] = row.dataset.reasoningCondition.split('=');
        row.hidden = !modes.split(',').includes(field === 'asset' && hasAsset ? 'present' : String(shown(field)));
      }
      if (key === 'title') {
        drop.hidden = !hasAsset;
        choose.disabled = drop.disabled = !editable;
        choose.textContent = hasAsset ? '更换图片' : '选择图片';
        const feedback = pane.querySelector('[data-reasoning-image-status]');
        feedback.hidden = !hasAsset || !['failed','loading'].includes(loadState);
        feedback.textContent = loadState === 'failed' ? '图片加载失败，当前沿用酒馆背景。' : '正在读取图片。';
      }
    }
  }};
}
