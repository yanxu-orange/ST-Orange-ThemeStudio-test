import {edgingDefaults,edgingNames,edgingSides,edgingLimits,edgingStyle,normalizeEdging} from './card-edging.mjs';
import {numberEntry} from './number-entry.mjs';

const options=items=>Object.entries(items).map(([id,label])=>'<option value="'+id+'">'+label+'</option>').join('');
const number=(key,label)=>`<label class="field">${label}<span class="composer-value"><input type="number" data-trim="${key}" required min="${edgingLimits[key][0]}" max="${edgingLimits[key][1]}" step="1"> px</span></label>`;
export const edgingMarkup=`<fieldset data-card-trim><legend>卡片边饰</legend>
  <label class="field">边缘形状<select data-trim="shape"><option value="">沿用原有边缘</option>${options(edgingNames)}</select></label>
  <div data-trim-options hidden>
    <div aria-hidden="true" style="margin:4px 0 8px;padding:5px;border-radius:5px">
      <div data-trim-swatch style="background-color:#faf9f7"></div>
    </div>
    <label class="field">所在边<select data-trim="side">${options(edgingSides)}</select></label>
    <div class="field"><span>边饰颜色</span><span class="composer-color">
      <input aria-label="选择边饰颜色" type="color" data-trim-picker>
      <input aria-label="边饰颜色 HEX" type="text" data-trim="color" maxlength="7" spellcheck="false">
    </span></div>
    ${number('width','花边宽度')}${number('spacing','花纹间距')}
    <p class="subtle">间距越小，花纹越密。切回原有边缘可恢复圆角、边框与打孔。</p>
  </div>
  <p role="status" data-trim-status></p>
</fieldset>`;

export function createEdgingEditor(container,update){
  const root=container.querySelector('[data-card-trim]');
  const find=s=>root.querySelector(s);
  const controls=[...root.querySelectorAll('[data-trim],[data-trim-picker]')];
  const note=find('[data-trim-status]');
  let current,editable;
  for(const field of controls){
    const key=field.dataset.trim||'color';
    const entry=field.type==='number'?numberEntry(field):null;
    let original;
    const commit=tracking=>{
      if(!editable)return;
      entry?.show();
      if(tracking)original??=current;
      const raw=entry?field.valueAsNumber:field.value;
      const next={...current,[key]:raw};
      try{
        const value=key==='shape'&&!raw?undefined:normalizeEdging(next);
        note.textContent=update(value,tracking)||'';
      }catch(error){
        if(!tracking){
          // Discard any intermediate preview when a partial edit is invalid.
          const prior=original??current;
          update(prior,false);
          field.value=prior[key];
          note.textContent=error.message;
        }
      }
      if(!tracking)original=undefined;
    };
    if(entry||field.type==='color')field.oninput=()=>commit(true);
    field.onchange=()=>commit(false);
  }
  return (value,enabled)=>{
    if(!value||!enabled)note.textContent='';
    current=value;
    editable=enabled;
    find('[data-trim-options]').hidden=!value;
    const v=value??edgingDefaults;
    if(value){
      const preview=find('[data-trim-swatch]');
      const [r,g,b]=v.color.slice(1).match(/../g).map(hex=>parseInt(hex,16));
      preview.parentElement.style.backgroundColor=(r*3+g*6+b)>1450?'#536277':'#dfe6f0';
      preview.style.height=Math.max(64,Math.ceil(v.width*4.8))+'px';
      for(const [key,raw] of Object.entries(edgingStyle(v)))preview.style.setProperty(key,raw);
    }
    for(const field of controls){
      field.disabled=!enabled;
      if(field.type!=='color'&&field.getRootNode().activeElement===field)continue;
      field.value=v[field.dataset.trim||'color']??'';
    }
  };
}
