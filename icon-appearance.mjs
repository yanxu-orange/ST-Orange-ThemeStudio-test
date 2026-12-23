import {artworkKind} from './send-icon-assets.mjs';
import {TOPBAR_ICONS,topIconObjectId,topbarIconGlyph,topbarToggle} from './topbar-icons.mjs';
import {SEND_BUTTON_GLYPHS} from './send-tools.mjs';
import {checkedMetric,metricInputs} from './control-metrics.mjs';

const targets=new Map([...Object.keys(TOPBAR_ICONS).map(k=>[topIconObjectId(k),topbarIconGlyph(k)]),...Object.entries(SEND_BUTTON_GLYPHS)]);
const limits={iconSize:[8,56],borderWidth:[0,6],radius:[0,40]};
const surfaceColors=['background','borderColor','hoverBackground','openBackground'];
export function normalizeIconAppearance(input){
  const valid=v=>v && typeof v==='object' && !Array.isArray(v);
  if(!valid(input))throw Error('图标设置无效。');
  const result={};
  for(const [id,style] of Object.entries(input)){
    if(!targets.has(id)||!valid(style))throw Error('图标设置无效。');
    const top=id.startsWith('topIcon:');
    const item={};
    for(const [key,v] of Object.entries(style)){
      if(key==='iconSize'||(top&&Object.hasOwn(limits,key)))item[key]=checkedMetric(v,limits[key]);
      else if((['color','hover'].includes(key)||(top&&surfaceColors.includes(key)))&&typeof v==='string'&&/^#[a-f0-9]{6}$/i.test(v))item[key]=v.toLowerCase();
      else throw Error('请填写六位色号。');
    }
    if(Object.keys(item).length)result[id]=item;
  }
  return result;
}

// Paint inside the existing hit area so nine buttons still fit in the native and floating layouts.
function buttonSurface(selector,{background,borderColor,borderWidth,radius,hoverBackground,openBackground}){
  const style=[];
  if(background)style.push('background-color:'+background);
  if(radius!==undefined)style.push('border-radius:'+radius+'px');
  if(borderWidth!==undefined||borderColor){
    const width=borderWidth??1;
    style.push('box-shadow:'+(width?'inset 0 0 0 '+width+'px '+(borderColor??'currentColor'):'none'));
  }
  const css=style.length?[selector+'{'+style.join('!important;')+'!important}']:[];
  if(hoverBackground)css.push('@media (hover:hover){'+selector+':hover{background-color:'+hoverBackground+'!important}}');
  if(openBackground)css.push(selector+':has(> .drawer-icon.openIcon){background-color:'+openBackground+'!important}');
  return css;
}

export function iconAppearanceCss(scope,settings,values){
  const css=[];
  for(const [id,item] of Object.entries(settings??{})){
    const {color,hover,iconSize}=item;
    const top=id.startsWith('topIcon:');
    const replacement=top?values.topIcons?.buttons?.[id.slice(8)]:values.sendIcons?.buttons?.[id];
    const glyph=scope+' '+targets.get(id);
    const toggle=top && scope+' '+topbarToggle(id.slice(8));
    if(top)css.push(...buttonSurface(toggle,item));
    const pseudo=top&&replacement?'::after':'::before';
    if(artworkKind(replacement)!=='image'){
      if(color)css.push(glyph+','+glyph+pseudo+'{color:'+color+'!important}');
      if(hover){
        const over=top?toggle+':hover > .drawer-icon':glyph+':hover';
        css.push('@media (hover:hover){'+over+','+over+pseudo+'{color:'+hover+'!important}}');
      }
    }
    if(iconSize!==undefined){
      const extent=iconSize+'px';
      if(replacement)css.push(glyph+pseudo+'{width:'+extent+'!important;height:'+extent+'!important}');
      else css.push(glyph+'::before{font-size:'+extent+'!important;transform:none!important}');
    }
  }
  return css.join('\n');
}
const color=(key,label)=>`<div class="field"><span>${label}</span><span class="composer-color"><input type="color" data-glyph-picker="${key}" aria-label="选择${label}"><input data-glyph-field="${key}" type="text" placeholder="沿用" maxlength="7" aria-label="${label} HEX"></span></div>`;
export const iconAppearanceMarkup=`<p class="subtle">留空时沿用这一组的设置。上传的图片保留原色。</p>
<fieldset><legend>基础外观</legend>${color('color','图标颜色')}
<div data-top-surface hidden>${color('background','按钮底色')}${color('borderColor','边框颜色')}${metricInputs('data-glyph-field',limits,['borderWidth','radius'])}</div></fieldset>
<fieldset><legend>尺寸与排版</legend>${metricInputs('data-glyph-field',limits,['iconSize'])}</fieldset>
<fieldset><legend>交互外观</legend>${color('hover','图标悬停颜色')}
<div data-top-surface hidden>${color('hoverBackground','悬停底色')}${color('openBackground','展开底色')}
<p class="subtle">切到「体验」打开对应面板，即可查看展开底色。</p></div></fieldset>
<button type="button" data-reset-icon-style hidden>重置此按钮外观</button>
<p data-glyph-error role="status"></p>`;

export function createIconAppearance(shadow,update,reset){
  const restore=shadow.querySelector('[data-reset-icon-style]');
  restore.onclick=reset;
  const fields=shadow.querySelectorAll('[data-glyph-field],[data-glyph-picker]');
  const error=shadow.querySelector('[data-glyph-error]');
  for(const field of fields){
    const key=field.dataset.glyphField??field.dataset.glyphPicker;
    const change=tracking=>{
      const value=field.validity.badInput?NaN:!field.value?undefined:field.type==='number'?field.valueAsNumber:field.value;
      error.textContent=update(key,value,tracking);
    };
    field.onchange=()=>change(false);
    if(field.type==='color')field.oninput=()=>change(true);
  }
  return (style,editable,image,top)=>{
    for(const region of shadow.querySelectorAll('[data-top-surface]'))region.hidden=!top;
    restore.hidden=!top||!style;
    restore.disabled=!editable;
    error.textContent='';
    for(const field of fields){
      const key=field.dataset.glyphField??field.dataset.glyphPicker;
      field.disabled=!editable||(image&&['color','hover'].includes(key));
      if(field!==shadow.activeElement)field.value=style?.[key]??(field.type==='color'?'#000000':'');
    }
  };
}
