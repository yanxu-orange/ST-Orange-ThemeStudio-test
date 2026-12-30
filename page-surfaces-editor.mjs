import {linkFields} from './palette-fill.mjs';
import {localMaterialMarkup,createGlassEditor} from './glass-editor.mjs';
import {PAGE_IMAGE_FITS} from './page-surfaces.mjs';
import {SHARED_PANEL_NUMBERS} from './shared-panel.mjs';

const imageFits = Object.entries(PAGE_IMAGE_FITS).map(([id,label])=>`<option value="${id}">${label}</option>`).join('');
const percent = (key,label)=>`<label class="field">${label}<span class="composer-value">
  <input type="number" min="0" max="100" step="1" data-page-image-value="${key}"> %</span></label>`;
export const color = (key,label)=>`<div class="field"><span>${label}</span><span class="composer-color">
  <input type="color" data-page-panel-picker="${key}" aria-label="选择${label}">
  <input type="text" maxlength="7" data-page-panel-value="${key}" aria-label="${label} HEX" placeholder="沿用酒馆${label}" spellcheck="false">
</span></div>`;
const number = (key,label)=>`<label class="field">${label}<span class="composer-value">
  <input type="number" min="${SHARED_PANEL_NUMBERS[key][0]}" max="${SHARED_PANEL_NUMBERS[key][1]}" step="1" data-page-panel-value="${key}" placeholder="沿用酒馆${label}"> px</span></label>`;

export const pageImageMarkup = `<div class="composer-fields" data-page-image-fields hidden>
  <label class="field">背景图片<select data-page-image-mode><option value="none">无图片</option><option value="image">使用图片</option></select></label>
  <div data-page-image-source hidden>
    <div class="field"><span data-page-image-name>背景图</span><span class="segment">
      <button type="button" data-choose-page-image>选择图片</button><button type="button" data-remove-page-image hidden>移除图片</button>
    </span></div>
    <div data-page-image-details hidden>
      <label class="field">图片铺放<select data-page-image-value="fit">${imageFits}</select></label>
      ${percent('x','背景图片左右移动')}${percent('y','背景图片上下移动')}
    </div>
  </div>
  <p role="status" data-page-image-status></p>
</div>`;

const panelTint=`${color('background','底色')}
    <label class="field" data-page-panel-alpha>底色不透明度<span class="composer-value">
      <input type="number" min="0" max="100" step="1" data-page-panel-value="alpha" placeholder="100"> %</span></label>`;
export const panelFields = (extra="",layout="")=>`<div class="composer-fields" data-page-panel-fields hidden>
  <fieldset><legend>基础外观</legend><div data-page-panel-tint>${panelTint}
  </div>
  ${color('borderColor','边框颜色')}${number('borderWidth','边框粗细')}${number('radius','圆角')}
  <p class="subtle">圆角设为 0 时显示直角。</p>
  ${extra}</fieldset>${layout}
  <p role="status" data-page-panel-status></p>
</div>`;

export const pagePanelMarkup=panelFields();
export const pageGlassMarkup = `<div class="composer-fields" data-page-glass-fields hidden>${localMaterialMarkup('page','材质','',{
  nativePlaceholder:false,showLegend:false,
})}
</div>`;

export function createPagePanelEditor(shadow,root,update,mainPanel=false) {
  const fields = [...root.querySelectorAll('[data-page-panel-value]')];
  const pickers = [...root.querySelectorAll('[data-page-panel-picker]')];
  linkFields(pickers,fields,'pagePanel',update);
  const status = root.querySelector('[data-page-panel-status]');
  function edit(control,key,value,tracking) {
    const error = update(key,value,tracking);
    control.toggleAttribute('aria-invalid',!!error);
    status.textContent = error;
  }
  function apply({currentTarget:control,type}) {
    const raw = control.value.trim();
    const value = control.validity.badInput ? NaN : !raw ? undefined : control.type === 'number' ? Number(raw) : raw;
    edit(control,control.dataset.pagePanelValue,value,type==='input');
  }
  for (const control of fields) {
    if (mainPanel && control.dataset.pagePanelValue==='alpha') control.addEventListener('input',apply);
    control.addEventListener('change',apply);
  }
  for (const control of pickers) {
    control.addEventListener('input',()=>edit(control,control.dataset.pagePanelPicker,control.value,true));
    control.addEventListener('change',()=>edit(control,control.dataset.pagePanelPicker,control.value));
  }
  return {
    present(value,editable,force,glass) {
      root.querySelector('[data-page-panel-tint]')?.toggleAttribute('hidden',!!glass);
      if (!mainPanel) root.querySelector('[data-page-panel-alpha]')?.toggleAttribute('hidden',!value?.background);
      for (const control of fields) {
        control.disabled = !editable;
        if (force || shadow.activeElement !== control) control.value = value?.[control.dataset.pagePanelValue] ?? '';
      }
      for (const control of pickers) {
        control.disabled = !editable;
        control.value = value?.[control.dataset.pagePanelPicker] ?? '#000000';
      }
    },
    reset() { for (const control of [...fields,...pickers]) control.removeAttribute('aria-invalid'); status.textContent = ''; },
  };
}

export function createPageImageEditor(shadow,container,{imageChange,chooseImage}) {
  const image = container.querySelector('[data-page-image-fields]');
  const mode = image.querySelector('[data-page-image-mode]');
  const choose = image.querySelector('[data-choose-page-image]');
  const remove = image.querySelector('[data-remove-page-image]');
  const fields = [...image.querySelectorAll('[data-page-image-value]')];
  const status = image.querySelector('[data-page-image-status]');
  function edit(control,key,value) {
    const error = imageChange(key,value);
    control.toggleAttribute('aria-invalid',!!error);
    status.textContent = error;
  }
  mode.addEventListener('change',()=>edit(mode,'mode',mode.value));
  choose.addEventListener('click',()=>chooseImage(choose));
  remove.addEventListener('click',()=>{
    edit(remove,'remove');
    if (!choose.disabled && !choose.closest('[hidden]')) choose.focus({preventScroll:true});
  });
  for (const control of fields) control.addEventListener('change',()=>{
    const value = control.type !== 'number' ? control.value : control.validity.badInput ? NaN : control.value === '' ? undefined : Number(control.value);
    edit(control,control.dataset.pageImageValue,value);
  });
  return {
    present(settings,assets,editable,force) {
      const usingImage = settings?.mode === 'image';
      const asset = settings?.asset && assets?.[settings.asset];
      mode.value = usingImage ? 'image' : 'none';
      mode.disabled = !editable;
      choose.disabled = remove.disabled = !editable;
      choose.textContent = asset ? '更换图片' : '选择图片';
      remove.hidden = !asset;
      image.querySelector('[data-page-image-name]').textContent = asset?.name ?? '背景图';
      image.querySelector('[data-page-image-source]').hidden = !usingImage;
      image.querySelector('[data-page-image-details]').hidden = !asset;
      for (const control of fields) {
        const key = control.dataset.pageImageValue;
        control.disabled = !editable;
        if (force || shadow.activeElement !== control) control.value = settings?.[key] ?? (key === 'fit' ? 'cover' : 50);
      }
    },
    reset() {
      for (const control of [mode,remove,...fields]) control.removeAttribute('aria-invalid');
      status.textContent = '';
    },
  };
}

export function createPageSurfacesEditor(shadow,view,{imageChange,chooseImage,glassChange,currentMaterial,cancel}) {
  const image = shadow.querySelector('[data-page-image-fields]');
  const glass = shadow.querySelector('[data-page-glass-fields]');
  const material = createGlassEditor(shadow,view,{current:currentMaterial,update:(key,value,preview)=>glassChange(value,preview),
    cancel,region:'page',key:'pageMaterial',shared:false,regionLabel:'页面'});
  const editor = createPageImageEditor(shadow,shadow,{imageChange,chooseImage});
  return {
    present(group,entry,assets,shared,editable,force,allowLiquid) {
      image.hidden = group !== 'panel';
      glass.hidden = group !== 'panel' || !entry?.material || entry.material.mode==='native' || (entry.material.source!=='custom'&&!entry.independent);
      if (group === 'panel') material.present(shared,entry?.material,editable,force,allowLiquid);
      if (group === 'panel') editor.present(entry?.image,assets,editable,force);
    },
    reset() { editor.reset(); material.reset(); },
  };
}

export const settingsPanelsMarkup = `<div class="composer-fields" data-settings-panels hidden>
  <p class="subtle">适用于「UI 主题」「角色处理」和「聊天／消息处理」三块面板。</p>
  <label class="field">面板底色、边框、圆角设置<select data-settings-panel-source>
    <option value="" disabled>沿用酒馆样式</option>
    <option value="page">沿用页面设置</option><option value="custom">独立设置</option>
  </select></label>
  <p class="subtle" data-settings-panel-follow><span data-pc-path="如果「页面背景与材质」已独立设置">「页面背景与材质」选择独立设置时</span>，面板会沿用那里的底色、边框和圆角。</p>
  ${pagePanelMarkup}
  ${pageImageMarkup}
  <p role="status" data-settings-panel-status></p>
</div>`;

export function createSettingsPanelsEditor(shadow,actions) {
  const root = shadow.querySelector('[data-settings-panels]');
  const find = selector=>root.querySelector(selector);
  const source = find('[data-settings-panel-source]'), status = find('[data-settings-panel-status]');
  const image = createPageImageEditor(shadow,root,actions);
  const panel = createPagePanelEditor(shadow,root,(...args)=>actions.update('values',...args));
  source.addEventListener('change',()=>{
    const message = actions.update('source','',source.value,false);
    source.toggleAttribute('aria-invalid',!!message);
    status.textContent = message;
  });
  return {
    present(section,assets,editable) {
      const independent = section?.source === 'custom';
      source.value = section?.source ?? '';
      source.disabled = !editable;
      find('[data-page-image-fields]').hidden = false;
      image.present(section?.image,assets,editable);
      find('[data-settings-panel-follow]').hidden = independent;
      find('[data-page-panel-fields]').hidden = !independent;
      panel.present(section?.values,editable,false,false);
    },
    reset() {
      source.removeAttribute('aria-invalid');
      status.textContent = '';
      image.reset();
      panel.reset();
    },
  };
}
