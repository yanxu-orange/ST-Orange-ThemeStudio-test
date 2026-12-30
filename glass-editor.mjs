import {linkFill} from './palette-fill.mjs';
import {paperColor,paperChoices,PAPER_KINDS,PAPER_DEFAULTS,PAPER_STYLES,paperPattern,paperKey,paperSize} from './paper-texture.mjs';

import {GLASS_DEFAULTS,GLASS_LIMITS,defaultGlassBlur,normalizeGlass,normalizeSendMaterial,supportsLiquidGlass} from './glass-material.mjs';

const typeOptions = '<option value="frosted">磨砂玻璃</option><option value="liquid">液态玻璃</option>';
const numbers = {opacity:['不透明度','%'],blur:['背景模糊','px'],refraction:['背景扭曲程度',''],highlight:['边缘亮度','%']};
function materialFields(scope) {
  return `<div data-glass-fields="${scope}" hidden>
    ${paperFields()}
    <div data-glass-only>
    <div class="field"><span>玻璃底色</span><span class="composer-color">
      <input type="color" data-glass-picker aria-label="选择玻璃底色">
      <input type="text" maxlength="7" data-glass-value="color" aria-label="玻璃底色 HEX" placeholder="#103948" spellcheck="false">
    </span></div>
    ${Object.entries(numbers).map(([key,[label,unit]])=>`<label class="field" data-glass-row="${key}">${label}<span class="composer-value"><input type="number" min="0" max="${GLASS_LIMITS[key]}" step="1" data-glass-value="${key}">${unit}</span></label>`).join('')}
    <p class="subtle" data-glass-fallback hidden>当前浏览器以磨砂玻璃显示液态玻璃效果。</p>
    </div>
  </div>`;
}
function paperFields() {
  return `<div data-paper-fields hidden>
    <label class="field">纸张类型<select data-paper-value="kind">${Object.entries(paperChoices()).map(([id,name])=>'<option value="'+id+'">'+name+'</option>').join('')}</select></label>
    <div data-paper-swatch aria-hidden="true"></div>
    <div class="field"><span>纸张底色<button type="button" data-paper-original class="group-reset" title="重置为纸张原色" aria-label="重置为纸张原色" style="width:30px;min-width:0;padding:0;font-size:18px">↺</button></span><span class="composer-color">
      <input type="color" data-paper-picker aria-label="选择纸张底色">
      <input type="text" maxlength="7" data-paper-value="color" aria-label="纸张底色 HEX">
    </span></div>
    <label class="field">不透明度<span class="composer-value"><input type="number" min="0" max="100" step="1" data-paper-value="opacity">%</span></label>
    <label class="field" data-paper-mark hidden><span></span><input type="checkbox" role="switch" data-paper-value="markEnabled"></label>
    <label class="field" data-paper-ink hidden><span>印迹深浅</span><span class="composer-value"><input type="number" min="0" max="100" step="1" data-paper-value="markStrength">%</span></label>
    ${[['strength','纸纹深浅',0,100],['scale','纹理大小',50,200]].map(([key,label,min,max])=>
      '<label class="field">'+label+'<span class="composer-value"><input type="number" min="'+min+'" max="'+max+'" step="1" data-paper-value="'+key+'">%</span></label>').join('')}
  </div>`;
}
export const sharedGlassMarkup = `<div class="composer-fields" data-shared-glass hidden>
  <label class="field">材质<select data-shared-glass-type>
    <option value="none">常规</option><option value="glass">玻璃</option><option value="paper">纸张</option>
  </select></label>
  <label class="field" hidden>玻璃类型<select data-shared-glass-kind>${typeOptions}</select></label>
  ${materialFields('shared')}

  <p role="status" data-glass-status></p>
</div>`;
export function localMaterialMarkup(region,label,extra='',{
  nativePlaceholder=false,showLegend=true,
}={}) { return `<fieldset data-${region}-material>${showLegend ? '<legend>特殊效果</legend>' : ''}
  <label class="field">${label}<select data-${region}-material-mode>
    <option value="follow">沿用共用外观</option><option value="native"${region==='page'?' hidden disabled':''}${nativePlaceholder ? ' disabled' : ''}>沿用酒馆材质</option><option value="regular">常规</option><option value="glass">玻璃</option><option value="paper">纸张</option>
  </select></label>
  <div data-${region}-material-glass hidden>
    <p class="subtle" data-shared-glass-state></p>
    <div data-${region}-material-custom hidden>
      <label class="field">玻璃类型<select data-${region}-glass-type>${typeOptions}</select></label>
      ${materialFields('local')}
    </div>
  </div>
  ${extra}
  <p role="status" data-glass-status></p>
</fieldset>`; }
export const sendMaterialMarkup = localMaterialMarkup('send','输入区材质');

export function createGlassEditor(shadow,view,{current,update,cancel,region='send',key='sendMaterial',shared=true,regionLabel='输入区'}) {
  const find = selector=>shadow.querySelector(selector);
  const common = shared ? find('[data-shared-glass]') : null;
  const local = find('[data-'+region+'-material]');

  const sharedType = common?.querySelector('[data-shared-glass-type]');
  const localType = find('[data-'+region+'-glass-type]');
  const mode = find('[data-'+region+'-material-mode]');

  const sharedState = local.querySelector('[data-shared-glass-state]');
  const liquidSupported = supportsLiquidGlass(view);

  function setMaterial(scope,transform,preview=false) {
    const pane = scope === 'shared' ? common : local;
    const setting = scope === 'shared' ? 'sharedGlass' : key;
    const status = pane.querySelector('[data-glass-status]');
    try {
      const previous = current(setting);
      const next = transform(previous);
      const valid = next && (scope === 'shared' ? normalizeGlass(next) : normalizeSendMaterial(next,regionLabel));
      update(setting,valid,preview);
      status.textContent = '';
      return true;
    } catch(error) {
      cancel?.(setting);
      status.textContent = error.message;
      return false;
    }
  }
  const setLocal = change=>setMaterial('local',old=>change(old ?? {mode:'native',source:'shared'}));
  const subtype=common?.querySelector('[data-shared-glass-kind]');
  sharedType?.addEventListener('change',()=>setMaterial('shared',old=>{
    const saved=current('savedMaterials');
    if(sharedType.value==='paper')return saved?.paper??{...PAPER_DEFAULTS,kind:'xuan'};
    if(sharedType.value==='glass')return saved?.glass??{...old?.type==='none'&&old,type:'frosted'};
    return {type:'none'};
  }));
  subtype?.addEventListener('change',()=>setMaterial('shared',old=>({...old,type:subtype.value})));
  localType.addEventListener('change',()=>setLocal(old=>({...old,custom:{...old.custom,type:localType.value}})));
  let commonValue;
  mode.addEventListener('change',()=>setLocal(old=>{
    if(mode.value==='follow')return {...old,mode:commonValue?.type==='paper'?'paper':'glass',source:'shared'};
    const next={...old,mode:mode.value};
    if(mode.value==='paper'){
      next.source='custom';
      next.paper??={...(commonValue?.type==='paper'?commonValue:{...PAPER_DEFAULTS,kind:'xuan'})};
    }else if(mode.value==='glass'){
      next.source='custom';
      next.custom??=commonValue && ['liquid','frosted'].includes(commonValue.type)?{...commonValue}:{type:'frosted'};
    }
    return next;
  }));

  function installFields(scope) {
    const box = (scope === 'shared' ? common : local).querySelector('[data-glass-fields="'+scope+'"]');
    const paper=box.querySelector('[data-paper-fields]');
    const sample=paper.querySelector('[data-paper-swatch]');
    const paperInputs=[...paper.querySelectorAll('[data-paper-value],[data-paper-picker]')];
    const mark=paper.querySelector('[data-paper-mark]');
    const ink=paper.querySelector('[data-paper-ink]');
    const original=paper.querySelector('[data-paper-original]');
    function setSheet(transform,preview=false) {
      return setMaterial(scope,old=>scope==='shared'?transform(old):{...old,paper:transform(old.paper)},preview);
    }
    original.addEventListener('click',()=>setSheet(old=>({...old,color:paperColor(old.kind)})));
    function selectSheet(sheet,kind) {
      const {markEnabled,markStrength,...next}=sheet;
      const before=PAPER_STYLES[sheet.kind],after=PAPER_STYLES[kind];
      if(sheet.color===(before?.color??PAPER_DEFAULTS.color))next.color=after?.color??PAPER_DEFAULTS.color;
      if(sheet.opacity===(before?.opacity??100))next.opacity=after?.opacity??100;
      if(sheet.strength===(before?50:35))next.strength=after?50:35;
      if(after?.mark&&before?.mark)Object.assign(next,{markEnabled,markStrength});
      return {...next,kind};
    }
    let lastTile;
    for(const control of paperInputs){
      const key=control.dataset.paperValue??'color';
      const events=key==='kind'||key==='markEnabled'?['change']:['input','change'];
      for(const event of events) control.addEventListener(event,()=>{
        const fallback=key==='markStrength'?50:PAPER_DEFAULTS[key];
        const value=control.type==='checkbox'?control.checked:control.type==='number'?
          control.value===''&&!control.validity.badInput?fallback:control.valueAsNumber:control.value;
        const valid=setSheet(old=>key==='kind'?selectSheet(old,value):{...old,[key]:value},event==='input');
        control.toggleAttribute('aria-invalid',!valid);
        if(valid && event==='change' && control.value==='')control.value=value;
      });
    }
    const fields = [...box.querySelectorAll('[data-glass-value]')];
    const picker = box.querySelector('[data-glass-picker]');
    const tint=(old,color,opacity)=>opacity===undefined?{...old,color}:{...old,color,opacity};
    linkFill(paper.querySelector('[data-paper-picker]'),paper.querySelector('[data-paper-value=opacity]'),
      (color,opacity,tracking)=>setSheet(old=>tint(old,color,opacity),tracking));
    linkFill(picker,box.querySelector('[data-glass-value=opacity]'),
      (color,opacity,tracking)=>setMaterial(scope,old=>scope==='shared'?tint(old,color,opacity):
        {...old,custom:tint(old.custom,color,opacity)},tracking),GLASS_DEFAULTS.opacity);
    function edit(control,key,raw,preview) {
      const value = raw === '' && !control.validity.badInput ? undefined : key === 'color' ? raw : control.validity.badInput ? NaN : Number(raw);
      function change(material) {
        const next = {...material};
        if (value === undefined) delete next[key];
        else next[key] = value;
        return next;
      }
      const valid = setMaterial(scope,old=>scope === 'shared' ? change(old) : {...old,custom:change(old.custom)},preview);
      control.toggleAttribute('aria-invalid',!valid);
    }
    for (const control of [...fields,picker]) for (const type of ['input','change']) {
      control.addEventListener(type,()=>edit(control,control.dataset.glassValue ?? 'color',control.value,type === 'input'));
    }
    return (state,editable,force=false,liquidAllowed=liquidSupported)=>{
      const visible = state && state.type !== 'none';
      const liquid = visible && state.type === 'liquid';
      box.hidden = !visible;
      const isPaper=state?.type==='paper';
      paper.hidden=!isPaper;
      box.querySelector('[data-glass-only]').hidden=isPaper;
      if(isPaper){
        const style=PAPER_STYLES[state.kind];
        mark.hidden=!style?.mark;
        ink.hidden=mark.hidden||state.markEnabled===false;
        ink.firstElementChild.textContent=state.kind==='letter'?'墨迹深浅':'透印深浅';
        mark.firstElementChild.textContent=style?.mark??'';
        original.hidden=false;
        original.disabled=!editable||state.color===paperColor(state.kind);
        for(const control of paperInputs){
          const prop=control.dataset.paperValue??'color';
          control.disabled=!editable||(prop==='markEnabled'&&mark.hidden)||(prop==='markStrength'&&ink.hidden);
          if(prop==='kind'){
            const old=control.querySelector('[data-legacy]');
            if(old&&old.value!==state.kind)old.remove();
            if(!Object.hasOwn(paperChoices(),state.kind)&&old?.value!==state.kind){
              const option=control.ownerDocument.createElement('option');
              option.dataset.legacy='';option.value=state.kind;option.textContent=PAPER_KINDS[state.kind];
              control.append(option);
            }
          }
          if(prop==='markEnabled')control.checked=state.markEnabled!==false;
          else if(force||shadow.activeElement!==control||control.tagName==='SELECT')control.value=state[prop]??'';
        }
        const key=paperKey(state);
        if(lastTile!==key){
          const {image}=paperPattern(state);
          sample.style.backgroundImage=image?'url("'+image+'")':'none';
          lastTile=key;
        }
        sample.style.backgroundSize=paperSize(state);
        sample.style.backgroundColor=state.color+Math.round(255*state.opacity/100).toString(16).padStart(2,'0');
      }else for(const control of paperInputs)control.disabled=true;
      const fallback = box.querySelector('[data-glass-fallback]');
      fallback.hidden = !liquid || liquidAllowed;
      if (!fallback.hidden) fallback.textContent = liquidSupported ? '当前预览较窄，以磨砂玻璃显示。' : '当前浏览器以磨砂玻璃显示液态玻璃效果。';
      picker.value = state?.color ?? GLASS_DEFAULTS.color;
      picker.disabled = !editable;
      for (const control of fields) {
        const key = control.dataset.glassValue;
        if (['refraction','highlight'].includes(key)) control.closest('label').hidden = !liquid;
        control.disabled = !editable;
        control.placeholder = String(key === 'blur' ? defaultGlassBlur(state?.type,liquidAllowed) : GLASS_DEFAULTS[key]);
        if (force || shadow.activeElement !== control) control.value = state?.[key] ?? '';
      }
    };
  }
  const presentShared = shared ? installFields('shared') : null;
  const presentLocal = installFields('local');
  return {
    present(shared,send,editable,force=false,allowLiquid=true) {
      const liquidAllowed = liquidSupported && allowLiquid;
      commonValue=shared;

      if (sharedType) {
        const glass=['frosted','liquid'].includes(shared?.type);
        sharedType.value=glass?'glass':shared?.type??'none';
        subtype.closest('label').hidden=!glass;
        subtype.disabled=!editable;
        subtype.value=glass?shared.type:'frosted';
      }
      localType.value = send?.custom?.type ?? 'frosted';
      const follows = send?.source === 'shared';
      const special = send?.mode==='glass'||send?.mode==='paper';
      mode.value = follows && special ? 'follow' : send?.mode ?? 'native';
      const isPaper=mode.value==='paper';
      localType.closest('label').hidden=isPaper;

      for (const field of [sharedType,localType,mode]) if (field) field.disabled = !editable;

      find('[data-'+region+'-material-glass]').hidden = !['paper','glass'].includes(mode.value);
      find('[data-'+region+'-material-custom]').hidden = follows;
      sharedState.hidden = region!=='card' || follows;
      sharedState.textContent=(isPaper?'纸张':'玻璃')+'的底色和不透明度代替卡片底色，正文底色单独设置。';
      presentShared?.(shared,editable,force);
      presentLocal(isPaper?send?.paper:send?.custom,editable,force,liquidAllowed);
    },
    reset() {
      for (const pane of [common,local].filter(Boolean)) {
        for (const control of pane.querySelectorAll('[aria-invalid]')) control.removeAttribute('aria-invalid');
        pane.querySelector('[data-glass-status]').textContent = '';
      }
    },
  };
}
