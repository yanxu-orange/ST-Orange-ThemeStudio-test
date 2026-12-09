import {createGlassEditor,localMaterialMarkup} from './glass-editor.mjs';
import {resolveSendMaterial} from './glass-material.mjs';
import {TOPBAR_DIMENSIONS} from './topbar-appearance.mjs';
import {ISLAND_CORNERS} from './topbar-island.mjs';
import {BUILTIN_ICONS} from './send-icon-assets.mjs';

export const topbarAppearanceObject = 'topbarAppearance';
const color = (key,label)=>`<div class="field"><span>${label}</span><span class="composer-color">
  <input type="color" data-topbar-picker="${key}" aria-label="选择${label}">
  <input type="text" maxlength="7" data-topbar-value="${key}" aria-label="${label} HEX" placeholder="沿用酒馆${label}" spellcheck="false">
</span></div>`;
const number = (key,label,unit='px')=>`<label class="field">${label}<span class="composer-value">
  <input type="number" min="${TOPBAR_DIMENSIONS[key][0]}" max="${TOPBAR_DIMENSIONS[key][1]}" step="1"
    data-topbar-value="${key}" placeholder="沿用酒馆${label}">${unit}</span></label>`;
export const topbarAppearanceMarkup = `<div class="composer-fields" data-topbar-appearance hidden>
  <label class="field">顶栏样式<select data-topbar-island-mode>
    <option value="native">酒馆原生顶栏</option><option value="island">灵动岛</option>
  </select></label>
  <fieldset data-island-ball-options hidden><legend>收起时的小球</legend>
    <label class="field">默认位置<select data-island-field="corner">
      ${Object.entries(ISLAND_CORNERS).map(([id,name])=>`<option value="${id}">${name}</option>`).join('')}
    </select></label>
    <button type="button" data-island-reset>恢复默认位置</button>
    <label class="field">图标<select data-island-field="icon">
      <option value="">默认菜单图标</option>
      ${Object.entries(BUILTIN_ICONS).map(([id,{name}])=>`<option value="${id}">${name}</option>`).join('')}
    </select></label>
    <label class="field">悬浮球背景色<select data-island-field="source">
      <option value="follow">沿用顶栏背景</option><option value="custom">单独设置</option>
    </select></label>
    <div class="field" data-island-color-row hidden><span>自定义背景色</span><span class="composer-color">
      <input type="color" data-island-picker aria-label="选择悬浮球背景色">
      <input type="text" maxlength="7" data-island-field="color" aria-label="悬浮球背景色 HEX" spellcheck="false">
    </span></div>
  </fieldset>
  ${localMaterialMarkup('topbar','材质',`<div data-topbar-regular>
    ${color('background','顶栏底色')}
    <div data-topbar-alpha hidden>${number('alpha','底色不透明度','%')}</div>
  </div>`,{sourceLabel:'应用范围',sharedLabel:'跟随共用外观',customLabel:'单独设置'})}
  <fieldset><legend>边框、圆角与阴影</legend>
    <label class="field">显示边框<select data-topbar-value="border">
      <option value="">沿用酒馆边框显示</option><option value="show">显示</option><option value="hide">隐藏</option>
    </select></label>
    <div data-topbar-border-options>${color('borderColor','边框颜色')}${number('borderWidth','边框粗细')}</div>
    ${number('radius','圆角')}
    <p class="subtle">圆角设为 0 时显示直角。</p>
    <label class="field" data-topbar-shadow-row>顶栏阴影<select data-topbar-value="shadow">
      <option value="">沿用酒馆</option><option value="hide">关闭</option>
    </select></label>
  </fieldset>
  <fieldset><legend>图标、按钮与间距</legend>
    ${number('iconSize','图标大小')}${number('buttonSize','按钮大小')}${number('gap','按钮间距')}${number('padY','上下内边距')}
  </fieldset>
  <p role="status" data-topbar-status></p>
</div>`;

export function createTopbarAppearanceEditor(shadow,view,actions) {
  const root = shadow.querySelector('[data-topbar-appearance]');
  const find = selector=>root.querySelector(selector);
  const status = find('[data-topbar-status]');
  const fields = [...root.querySelectorAll('[data-topbar-value]')];
  const pickers = [...root.querySelectorAll('[data-topbar-picker]')];
  const mode = find('[data-topbar-island-mode]');
  const ballFields = [...root.querySelectorAll('[data-island-field]')];
  const ballPicker = find('[data-island-picker]');
  const resetPosition = find('[data-island-reset]');
  const glass = createGlassEditor(shadow,view,{region:'topbar',key:'topbarMaterial',shared:false,regionLabel:'顶栏',
    current:actions.currentMaterial,update:(key,value,tracking)=>actions.update('material',value,tracking),cancel:actions.cancel});
  function edit(control,key,value,tracking) {
    const error = actions.update(key,value,tracking);
    status.textContent = error;
    control.toggleAttribute('aria-invalid',!!error);
  }
  for (const control of fields) control.addEventListener('change',()=>{
    const raw = control.value.trim();
    const value = control.validity.badInput ? NaN : !raw ? undefined : control.type === 'number' ? Number(raw) : raw;
    edit(control,control.dataset.topbarValue,value,false);
  });
  for (const picker of pickers) for (const type of ['input','change'])
    picker.addEventListener(type,()=>edit(picker,picker.dataset.topbarPicker,picker.value,type === 'input'));
  mode.addEventListener('change',()=>actions.setMode(mode.value === 'island'));
  resetPosition.addEventListener('click',actions.resetPosition);
  function editBall(control,key,value,tracking=false) {
    const error = actions.updateBall(key,value,tracking);
    status.textContent = error;
    control.toggleAttribute('aria-invalid',!!error);
  }
  for (const control of ballFields) control.addEventListener('change',()=>editBall(control,control.dataset.islandField,control.value.trim()));
  for (const type of ['input','change']) ballPicker.addEventListener(type,()=>editBall(ballPicker,'color',ballPicker.value,type === 'input'));
  return {
    present(settings,shared,editable,allowLiquid,island) {
      const isIsland = !!island?.enabled;
      mode.value = isIsland ? 'island' : 'native';
      mode.disabled = !editable;
      find('[data-island-ball-options]').hidden = !isIsland;
      find('[data-topbar-shadow-row]').hidden = isIsland;
      find('[data-island-color-row]').hidden = island?.ball?.source !== 'custom';
      resetPosition.disabled = ballPicker.disabled = !editable;
      ballPicker.value = island?.ball?.color ?? '#343648';
      const ballValues = {corner:'top-right',source:'follow',...island?.ball};
      for (const control of ballFields) {
        control.disabled = !editable;
        if (control !== shadow.activeElement) control.value = ballValues[control.dataset.islandField] ?? '';
      }
      const resolved = resolveSendMaterial(settings?.material,shared,allowLiquid);
      find('[data-topbar-regular]').hidden = !!resolved && resolved.type !== 'none';
      find('[data-topbar-alpha]').hidden = !settings?.background;
      find('[data-topbar-border-options]').hidden = settings?.border === 'hide';
      for (const control of fields) {
        control.disabled = !editable;
        if (control !== shadow.activeElement) control.value = settings?.[control.dataset.topbarValue] ?? '';
      }
      for (const picker of pickers) {
        picker.disabled = !editable;
        picker.value = settings?.[picker.dataset.topbarPicker] ?? '#000000';
      }
      glass.present(shared,settings?.material,editable,false,allowLiquid);
    },
    reset() {
      for (const control of [...fields,...pickers,...ballFields,ballPicker]) control.removeAttribute('aria-invalid');
      status.textContent = '';
      glass.reset();
    },
  };
}
