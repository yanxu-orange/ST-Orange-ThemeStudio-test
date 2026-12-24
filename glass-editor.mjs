import {GLASS_DEFAULTS,GLASS_LIMITS,defaultGlassBlur,normalizeGlass,normalizeSendMaterial,supportsLiquidGlass} from './glass-material.mjs';

const typeOptions = '<option value="frosted">磨砂玻璃</option><option value="liquid">液态玻璃</option>';
const numbers = {opacity:['不透明度','%'],blur:['背景模糊','px'],refraction:['背景扭曲程度',''],highlight:['边缘亮度','%']};
function materialFields(scope) {
  return `<div data-glass-fields="${scope}" hidden>
    <div class="field"><span>玻璃底色</span><span class="composer-color">
      <input type="color" data-glass-picker aria-label="选择玻璃底色">
      <input type="text" maxlength="7" data-glass-value="color" aria-label="玻璃底色 HEX" placeholder="#103948" spellcheck="false">
    </span></div>
    ${Object.entries(numbers).map(([key,[label,unit]])=>`<label class="field" data-glass-row="${key}">${label}<span class="composer-value"><input type="number" min="0" max="${GLASS_LIMITS[key]}" step="1" data-glass-value="${key}">${unit}</span></label>`).join('')}
    <p class="subtle" data-glass-fallback hidden>当前浏览器以磨砂玻璃显示液态玻璃效果。</p>
  </div>`;
}
export const sharedGlassMarkup = `<div class="composer-fields" data-shared-glass hidden>
  <label class="field">玻璃类型<select data-shared-glass-type>
    <option value="">未设置</option><option value="none">无玻璃</option>${typeOptions}
  </select></label>
  ${materialFields('shared')}
  <p class="subtle">选择沿用共用外观的区域才会使用这里的设置。</p>
  <p role="status" data-glass-status></p>
</div>`;
export function localMaterialMarkup(region,label,extra='',{
  sourceLabel='玻璃设置',sharedLabel='沿用共用外观',customLabel='独立设置',nativePlaceholder=false,showLegend=true,
}={}) { return `<fieldset data-${region}-material>${showLegend ? '<legend>特殊效果</legend>' : ''}
  <label class="field">${label}<select data-${region}-material-mode>
    <option value="native"${nativePlaceholder ? ' disabled' : ''}>沿用酒馆材质</option><option value="regular">常规</option><option value="glass">玻璃</option>
  </select></label>
  ${extra}
  <div data-${region}-material-glass hidden>
    <label class="field">${sourceLabel}<select data-${region}-material-source>
      <option value="shared">${sharedLabel}</option><option value="custom">${customLabel}</option>
    </select></label>
    <p class="subtle" data-shared-glass-state></p>
    <div data-${region}-material-custom hidden>
      <label class="field">玻璃类型<select data-${region}-glass-type>${typeOptions}</select></label>
      ${materialFields('local')}
    </div>
  </div>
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
  const source = find('[data-'+region+'-material-source]');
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
  sharedType?.addEventListener('change',()=>setMaterial('shared',old=>sharedType.value ? {...old,type:sharedType.value} : null));
  localType.addEventListener('change',()=>setLocal(old=>({...old,custom:{...old.custom,type:localType.value}})));
  mode.addEventListener('change',()=>setLocal(old=>mode.value === 'native' && !old.custom && old.source === 'shared' ? null : {...old,mode:mode.value}));
  source.addEventListener('change',()=>setLocal(old=>source.value === 'custom'
    ? {...old,source:'custom',custom:old.custom ?? {type:'frosted'}}
    : {...old,source:'shared'}));

  function installFields(scope) {
    const box = (scope === 'shared' ? common : local).querySelector('[data-glass-fields="'+scope+'"]');
    const fields = [...box.querySelectorAll('[data-glass-value]')];
    const picker = box.querySelector('[data-glass-picker]');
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
      const fallback = box.querySelector('[data-glass-fallback]');
      fallback.hidden = !liquid;
      if (!fallback.hidden) fallback.textContent = liquidAllowed ? '液态折射可能增加设备负担，若卡顿或效果异常，可改回磨砂玻璃。' : '当前浏览器未声明支持所需的 SVG 背景滤镜，以磨砂玻璃显示。';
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
      if (sharedType) sharedType.value = shared?.type ?? '';
      localType.value = send?.custom?.type ?? 'frosted';
      mode.value = send?.mode ?? 'native';
      source.value = send?.source ?? 'shared';
      for (const field of [sharedType,localType,mode,source]) if (field) field.disabled = !editable;
      const glass = send?.mode === 'glass';
      const follows = send?.source === 'shared';
      find('[data-'+region+'-material-glass]').hidden = !glass;
      find('[data-'+region+'-material-custom]').hidden = follows;
      sharedState.hidden = !follows;
      sharedState.textContent = shared?.type === 'liquid' ? liquidAllowed ? '当前沿用液态玻璃。' : '当前沿用液态玻璃，以磨砂玻璃显示。'
        : shared?.type === 'frosted' ? '当前沿用磨砂玻璃。' : shared?.type === 'none' ? '共用外观设置为无玻璃。'
        : '共用外观未设置玻璃，当前沿用酒馆原有材质。';
      presentShared?.(shared,editable,force);
      presentLocal(send?.custom,editable,force,liquidAllowed);
    },
    reset() {
      for (const pane of [common,local].filter(Boolean)) {
        for (const control of pane.querySelectorAll('[aria-invalid]')) control.removeAttribute('aria-invalid');
        pane.querySelector('[data-glass-status]').textContent = '';
      }
    },
  };
}
