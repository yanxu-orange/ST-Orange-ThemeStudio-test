import {sliceScript} from './caption-special.mjs';

export const specialCaptionFields=`<fieldset data-caption-paragraph hidden>
  <legend>标题与段落</legend>
  <label class="field" style="--field-columns:auto minmax(0,1fr);align-items:center">同行标题<span class="composer-value">
    <input type="text" data-inline-title="text" maxlength="48" placeholder="可选" style="grid-column:1/-1">
  </span></label>
  <div class="field" style="--field-columns:auto 36px;align-items:center"><span>标题颜色</span><span class="composer-color" data-decoration-color>
    <input type="color" data-inline-title="color" aria-label="选择标题颜色">
    <input type="text" maxlength="7" data-inline-title="color" aria-label="标题颜色 HEX" placeholder="沿用正文">
  </span></div>
  <label class="field">标题字号<span class="composer-value"><input type="number" min="8" max="200" step="1" data-inline-title="size">px</span></label>
  <label class="field">标题间距<span class="composer-value"><input type="number" min="0" max="60" step="1" data-inline-title="gap">px</span></label>
  <label class="field">段落间距<span class="composer-value"><input type="number" min="0" max="60" step="1" data-caption-paragraph-gap>px</span></label>
  <p class="subtle" data-paragraph-note></p>
</fieldset>
<details data-caption-special>
  <summary>上下标</summary>
  <fieldset>
    <legend>选中文字后设置</legend>
    <div style="display:flex;gap:4px">
      <button type="button" data-script="sup">上标</button>
      <button type="button" data-script="sub">下标</button>
      <button type="button" data-script="">普通文字</button>
    </div>
    <p class="subtle" role="status" data-script-status></p>
    <p class="subtle" data-caption-fallback>独立主题仅保留数字和部分符号的上下标。</p>
  </fieldset>
</details>`;

export function bindSpecialCaption(panel,edit){
  const root=panel.querySelector('[data-caption-special]'),input=panel.querySelector('textarea');
  const status=root.querySelector('[data-script-status]');
  const paragraph=panel.querySelector('[data-caption-paragraph]');
  const indent=panel.querySelector('[data-type-setting="firstIndent"]').closest('.field');
  const marker=panel.ownerDocument.createComment('firstIndent');
  indent.before(marker);
  const titleFields=paragraph.querySelectorAll('[data-inline-title]');
  const gap=paragraph.querySelector('[data-caption-paragraph-gap]');
  let current;
  gap.onchange=()=>{
    if(gap.reportValidity())edit(gap,'paragraphGap',gap.valueAsNumber||0,false);
  };
  for(const field of titleFields)field.onchange=()=>{
    if(!field.reportValidity())return;
    const key=field.dataset.inlineTitle;
    const next={...current.inlineTitle};
    if(field.value==='')delete next[key];
    else next[key]=field.type==='number'?field.valueAsNumber:field.value.trim();
    edit(field,'inlineTitle',next.text?next:undefined,false);
  };
  for(const button of root.querySelectorAll('[data-script]')){
    button.onclick=()=>{
      const source=input.value,start=input.selectionStart,end=input.selectionEnd,kind=button.dataset.script;
      if(start===end){
        status.textContent='请先在「文字内容」里选中要调整的文字。';
        input.focus();return;
      }
      const markup=current.scriptMarkup?.source===source?current.scriptMarkup:null;
      const before=sliceScript(markup,0,source.slice(0,start))?.ranges??[];
      const after=sliceScript(markup,end,source.slice(end))?.ranges??[];
      const ranges=[...before,...(kind?[{start,end,kind}]:[]),...after.map(r=>({...r,start:r.start+end,end:r.end+end}))];
      status.textContent='';
      edit(button,'scriptMarkup',ranges.length?{source,ranges}:undefined,false);
    };
  }
  return (item,editable)=>{
    if(item.id!==current?.id)status.textContent='';
    current=item;
    const title=item.inlineTitle;
    const multi=/\n[ \t]*\n/.test(item.content??item.text);
    paragraph.hidden=!title&&!multi;
    paragraph.disabled=!editable;
    if(multi&&indent.parentElement!==paragraph)gap.closest('label').before(indent);
    if(!multi&&indent.parentElement===paragraph)marker.after(indent);
    gap.closest('label').hidden=!multi;
    if(!gap.matches(':focus'))gap.value=item.paragraphGap??0;
    for(const field of titleFields){
      const key=field.dataset.inlineTitle;
      field.closest('.field').hidden=!title;
      if(!field.matches(':focus'))field.value=title?.[key]??({text:'',size:item.size??14,color:field.type==='color'?(item.color??'#555555'):'',gap:0})[key];
    }
    paragraph.querySelector('[data-paragraph-note]').textContent='配套插件可还原排版。独立主题中，'+[
      title&&'同行标题沿用正文样式',multi&&'同框段距按行高近似换算'
    ].filter(Boolean).join('，')+'。';
    root.querySelector('fieldset').disabled=!editable;
    root.querySelector('[data-caption-fallback]').hidden=!item.scriptMarkup;
  };
}
