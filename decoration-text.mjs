// Optional fields shared by avatar, message footer and page header captions.
export const DECORATION_TEXT_MAX=12000;
const limits = {firstIndent:[0,6,.5],boxEdges:[1,15,1],letterSpacing:[-2,20,.1],borderWidth:[1,20,1],radius:[0,200,1],padX:[0,100,1],padY:[0,100,1]};
const choices = {
  align:{left:'左对齐',center:'居中',right:'右对齐'},
  slant:{normal:'常规',italic:'斜体'},
  underline:{none:'无',solid:'单线',double:'双线',dotted:'点线',dashed:'虚线',wavy:'波浪线'},
  underlineWeight:{auto:'常规',thick:'加粗'},underlineInk:{inherit:'跟随文字',custom:'自定颜色'},
  fillMode:{none:'透明',solid:'纯色'},
  borderStyle:{none:'无',solid:'实线',dashed:'虚线',dotted:'点线',double:'双线'},
};
const defaults = {firstIndent:0,boxEdges:15,underlineWeight:'auto',underlineInk:'inherit',underlineColor:'#7584a4',align:'left',slant:'normal',underline:'none',letterSpacing:0,fillMode:'none',fillColor:'#e4eafa',
  borderStyle:'none',borderColor:'#7584a4',borderWidth:1,radius:0,padX:0,padY:0};
export const decorationKeys=Object.keys(defaults);
export function validateDecoration(item) {
  for (const key of decorationKeys) {
    if (!Object.hasOwn(item,key)) continue;
    const value=item[key];
    if (limits[key]) {
      const [min,max,step]=limits[key];
      if (Number.isFinite(value) && value>=min && value<=max && Math.abs(value/step-Math.round(value/step))<1e-7) continue;
    } else if (choices[key] ? typeof value==='string' && Object.hasOwn(choices[key],value) :
      typeof value==='string' && /^#[a-f0-9]{6}$/iu.test(value)) continue;
    throw Error('装饰文字的排版或底板参数无效。');
  }
}
export function hasTextBox(item) {
  return item.fillMode==='solid'||(item.borderStyle && item.borderStyle!=='none')||!!item.padX||!!item.padY;
}
export function decorationCss(item) {
  const v={...defaults,...item},css={};
  if (item.fontSource==='mono') css['font-family']='ui-monospace,monospace';
  if (item.align) css['text-align']=item.align;
  if (v.slant==='italic') css['font-style']='italic';
  if (v.letterSpacing) css['letter-spacing']=v.letterSpacing+'px';
  if (v.firstIndent) css['text-indent']=v.firstIndent+'em';
  if (v.underline!=='none') css['text-decoration']='underline '+v.underline+
    (v.underlineInk==='custom'?' '+v.underlineColor:'')+(v.underlineWeight==='thick'?' 2px':'');
  if (hasTextBox(v)) {
    css['box-sizing']='border-box';
    if (v.fillMode==='solid') css['background-color']=v.fillColor;
    if (v.borderStyle!=='none') css.border=(v.borderStyle==='double'?Math.max(3,v.borderWidth):v.borderWidth)+'px '+v.borderStyle+' '+v.borderColor;
    if (css.border && v.boxEdges!==15) css['border-style']=[1,2,4,8].map(bit=>v.boxEdges&bit?v.borderStyle:'none').join(' ');
    if (v.radius) css['border-radius']=v.radius+'px';
    if (v.padX||v.padY) css.padding=v.padY+'px '+v.padX+'px';
  }
  return css;
}
const field=(key,label)=>{
  let control;
  if (choices[key]) control='<select data-type-setting="'+key+'">'+Object.entries(choices[key]).map(([value,name])=>'<option value="'+value+'">'+name+'</option>').join('')+'</select>';
  else if (limits[key]) {
    const [min,max,step]=limits[key];
    control='<span class="composer-value"><input type="number" value="'+defaults[key]+'" data-type-setting="'+key+'" min="'+min+'" max="'+max+'" step="'+step+'"> '+(key==='firstIndent'?'字':'px')+'</span>';
  } else return '<div class="field"><span>'+label+'</span><span class="composer-color" data-decoration-color>'+
    '<input type="color" aria-label="选择'+label+'" data-type-setting="'+key+'">'+
    '<input type="text" maxlength="7" aria-label="'+label+' HEX" data-type-setting="'+key+'"></span></div>';
  return '<label class="field">'+label+control+'</label>';
};
export const typeFields=field('align','对齐方式')+field('letterSpacing','字间距')+field('firstIndent','首行缩进')+field('slant','字形')+
  field('underline','下划线')+field('underlineWeight','线条粗细')+field('underlineInk','线条配色')+field('underlineColor','下划线颜色');
const edges='<div class="field" data-edge-row><span>边框位置</span><div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));width:100%;gap:2px">'+
  ['上','右','下','左'].map((name,i)=>'<label style="display:flex;flex-direction:column;justify-content:center;align-items:center;gap:3px;min-height:44px;cursor:pointer"><input type="checkbox" style="width:16px;height:16px;margin:0" data-edge-bit="'+(1<<i)+'">'+name+'</label>').join('')+'</div></div>';
export const boxFields='<fieldset><legend>文本框外观</legend>'+field('fillMode','底色')+field('fillColor','背景颜色')+
  field('borderStyle','边框')+edges+field('borderColor','边框颜色')+field('borderWidth','边框粗细')+
  field('radius','圆角')+field('padX','左右内边距')+field('padY','上下内边距')+'</fieldset>';
export function bindDecoration(root,edit) {
  const fields=[...root.querySelectorAll('[data-type-setting]')];
  const sides=[...root.querySelectorAll('[data-edge-bit]')];
  for (const side of sides) side.addEventListener('change',()=>{
    const mask=sides.reduce((bits,el)=>el.checked?bits|Number(el.dataset.edgeBit):bits,0);
    if (mask) edit(side,'boxEdges',mask,false);
    else edit(side,'borderStyle','none',false);
  });
  for (const field of fields) {
    const key=field.dataset.typeSetting;
    const apply=tracking=>{
      if (!field.validity.valid || (field.type==='number' && !field.value)) {
        field.setAttribute('aria-invalid','true');
        if (!tracking) field.reportValidity();
        return;
      }
      edit(field,key,field.type==='number'?field.valueAsNumber:field.value,tracking);
    };
    if (field.tagName!=='SELECT' && field.type!=='text') field.addEventListener('input',()=>apply(true));
    if (field.type==='number') field.required=true;
    field.addEventListener('change',()=>apply(false));
  }
  return (item,editable)=>{
    const state={...defaults,...item},border=state.borderStyle!=='none',fill=state.fillMode==='solid';
    for (const side of sides) {
      side.closest('[data-edge-row]').hidden=!border;
      side.disabled=!editable;
      side.checked=!!(state.boxEdges&Number(side.dataset.edgeBit));
    }
    for (const field of fields) {
      const key=field.dataset.typeSetting;
      field.disabled=!editable;
      field.closest('.field').hidden=key==='underlineColor'?state.underline==='none'||state.underlineInk!=='custom':
        ['underlineInk','underlineWeight'].includes(key)?state.underline==='none':key==='fillColor'?!fill:key==='borderColor'||key==='borderWidth'?!border:
        ['radius','padX','padY'].includes(key)?!fill&&!border&&!state.padX&&!state.padY:false;
      if (key==='borderWidth') field.min=state.borderStyle==='double'?3:1;
      const value=key==='borderWidth'?Math.max(+field.min,state[key]):state[key];
      if (field.value!==String(value) && !(field.type==='number' && field.valueAsNumber===value && field.matches(':focus'))) field.value=value;
      field.removeAttribute('aria-invalid');
    }
  };
}
