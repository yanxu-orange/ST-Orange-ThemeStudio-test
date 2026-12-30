import {FONT_LIBRARY} from './font-library.mjs';
import {HOME_BUTTONS,HOME_DIMENSIONS,HOME_WEIGHTS} from './home-native.mjs';

const number = (key,label,unit)=>`<label class="field">${label}<span class="composer-value">
  <input type="number" min="${HOME_DIMENSIONS[key][0]}" max="${HOME_DIMENSIONS[key][1]}" step="1"
    data-home-value="${key}" placeholder="沿用酒馆${label}">${unit}</span></label>`;
const color = (key,label)=>`<div class="field"><span>${label}</span><span class="composer-color">
  <input type="color" data-home-picker="${key}" aria-label="选择${label}">
  <input type="text" maxlength="7" data-home-value="${key}" aria-label="${label} HEX" placeholder="沿用酒馆${label}" spellcheck="false">
</span></div>`;
const select = (key,label,options)=>`<label class="field">${label}<select data-home-value="${key}">
  ${options.map(([id,name])=>`<option value="${id}">${name}</option>`).join('')}
</select></label>`;
const flag = [['no','显示'],['yes','隐藏']];
const letterSources = [['inherit','沿用整段'],['custom','独立设置']];
const offsets = number('x','横向位置','%')+number('y','纵向位置','px');

export const homeNativeMarkup = `<div class="composer-fields" data-home-native hidden>
  ${select('hidden','显示状态',flag)}
  <div data-home-logo hidden>
    <fieldset><legend>位置与尺寸</legend>
      ${number('logoSize','标志大小','px')}
      ${number('radius','圆角','px')}
      ${offsets}
    </fieldset>
  </div>
  <div data-home-recent-title hidden>
    <fieldset><legend>文字样式</legend>
      ${color('color','标题颜色')}
      ${number('size','标题字号','px')}
      ${select('weight','标题字重',[['','沿用酒馆'],...HOME_WEIGHTS.map(weight=>[weight,weight])])}
    </fieldset>
    <fieldset><legend>位置与对齐</legend>
      ${select('align','对齐方式',[['','沿用酒馆'],['left','靠左'],['center','居中'],['right','靠右']])}
      ${offsets}
    </fieldset>
  </div>
  <div data-home-version hidden>
    <fieldset><legend>位置与尺寸</legend>
      ${offsets}
      ${number('versionWidth','自定义版本文字宽度','%')}
    </fieldset>
    <fieldset><legend>文字样式</legend>
      ${number('size','版本字号','px')}
      ${color('color','版本颜色')}
      ${select('fontSource','字体',[['shared','沿用共用外观'],['library','从字体库选择']])}
      <div data-home-font hidden>
        ${select('font','选择字体',[['','选择字体'],...Object.entries(FONT_LIBRARY).map(([id,font])=>[id,font.label])])}
      </div>
      ${select('weight','版本字重',[['','沿用字体'],...HOME_WEIGHTS.map(weight=>[weight,weight])])}
    </fieldset>
    <fieldset><legend>首字母</legend>
      ${select('initial','首字母样式',[['no','沿用整段'],['yes','独立设置']])}
      <div data-home-initial hidden>
        ${select('initialSizeSource','首字母字号来源',letterSources)}
        <div data-home-initial-size hidden>${number('initialSize','首字母字号','px')}</div>
        ${select('initialColorSource','首字母颜色来源',letterSources)}
        <div data-home-initial-color hidden>${color('initialColor','首字母颜色')}</div>
      </div>
    </fieldset>
  </div>
  <div data-home-button hidden>
    <label class="field">一起移动设置、展开和收起按钮<input type="checkbox" role="switch" data-home-move-together></label>
    ${offsets}
    ${number('size','图标大小','px')}
    <div data-home-gear-color hidden>
      <label class="field" data-color-source-row>图标颜色<select data-gear-color-mode>
        <option value="follow">跟随当前酒馆主题</option><option value="custom">自定义</option>
      </select></label>
      <div data-gear-color-slot hidden></div>
    </div>
    <div data-home-button-color hidden>${color('color','图标颜色')}</div>
    ${number('buttonWidth','按钮宽度','px')}
  </div>
  <p role="status" data-home-status></p>
</div>`;

const flags = new Set(['initial','hidden']);
export function createHomeNativeEditor(shadow,{update,readColor}) {
  const root = shadow.querySelector('[data-home-native]');
  const find = selector=>root.querySelector(selector);
  const status = find('[data-home-status]');
  const values = [...root.querySelectorAll('[data-home-value]')];
  const pickers = [...root.querySelectorAll('[data-home-picker]')];
  const together = find('[data-home-move-together]');
  const boxes = {version:find('[data-home-version]'),button:find('[data-home-button]')};
  let selected;
  function edit(control,key,value,preview=false) {
    const grouped = together.checked && HOME_BUTTONS.includes(selected) && ['x','y'].includes(key);
    const error = update(selected,key,value,preview,grouped);
    status.textContent = error;
    control.toggleAttribute('aria-invalid',!!error);
  }
  for (const control of values) {
    const key = control.dataset.homeValue;
    control.addEventListener('change',()=>{
      const entered = control.value.trim();
      const value = flags.has(key) ? entered === 'yes' : control.validity.badInput ? NaN :
        !entered ? undefined : control.type === 'number' || key === 'weight' ? Number(entered) : entered;
      edit(control,key,value);
    });
  }
  for (const picker of pickers) for (const eventName of ['input','change'])
    picker.addEventListener(eventName,()=>edit(picker,picker.dataset.homePicker,picker.value,eventName === 'input'));
  return {
    present(id,value,editable) {
      if (!HOME_BUTTONS.includes(id)) together.checked = false;
      together.disabled = !editable;
      selected = id;
      const isVersion = id === 'homeVersion';
      find('[data-home-logo]').hidden = id !== 'homeLogo';
      find('[data-home-recent-title]').hidden = id !== 'homeRecentTitle';
      boxes.version.hidden = !isVersion;
      boxes.button.hidden = !HOME_BUTTONS.includes(id);
      find('[data-home-gear-color]').hidden = id !== 'gear';
      find('[data-home-button-color]').hidden = id === 'gear';
      find('[data-home-font]').hidden = value?.fontSource !== 'library';
      find('[data-home-initial]').hidden = !value?.initial;
      find('[data-home-initial-size]').hidden = value?.initialSizeSource !== 'custom';
      find('[data-home-initial-color]').hidden = value?.initialColorSource !== 'custom';
      const settings = {fontSource:'shared',initialSizeSource:'inherit',initialColorSource:'inherit',...value};
      for (const control of values) {
        control.disabled = !editable;
        const key = control.dataset.homeValue;
        if (control !== shadow.activeElement) control.value = flags.has(key) ? settings[key] ? 'yes' : 'no' : settings[key] ?? '';
      }
      for (const picker of pickers) {
        picker.disabled = !editable;
        const key = picker.dataset.homePicker;
        picker.value = settings[key] ?? readColor(id,key) ?? '#000000';
      }
    },
    reset() {
      for (const control of [...values,...pickers]) control.removeAttribute('aria-invalid');
      together.checked = false;
      status.textContent = '';
    },
  };
}
