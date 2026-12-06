import {COMPOSER_FONTS, COMPOSER_NUMBERS, composerNumber, editColor} from './work-model.mjs';

function numberField(id,label,unit='') {
  const [min,max,step] = COMPOSER_NUMBERS[id];
  return `<label class="field">${label}<span class="composer-value"><input type="number" data-composer-value="${id}" min="${min}" max="${max}" step="${step}" placeholder="沿用酒馆${label}">${unit ? `<span>${unit}</span>` : ''}</span></label>`;
}
function colorField(id,label) {
  return `<div class="field"><span>${label}</span><span class="composer-color">
    <input type="color" data-composer-picker="${id}" aria-label="选择${label}">
    <input type="text" data-composer-value="${id}" aria-label="${label} HEX" maxlength="7" placeholder="沿用酒馆${label}" spellcheck="false">
  </span></div>`;
}
const options = Object.entries(COMPOSER_FONTS).map(([id,font])=>`<option value="${id}">${font.label}</option>`).join('');
export const composerEditorMarkup = `
<div class="composer-fields" data-composer-fields hidden>
  <fieldset><legend>输入框高度</legend>
    ${numberField('minHeight','输入最小高度','px')}
    ${numberField('maxHeight','输入最大高度','px')}
  </fieldset>
  <fieldset><legend>输入文字样式</legend>
    <label class="field">字体<select data-composer-font-source><option value="inherit">跟随共用外观</option><option value="library">从字体库选择</option></select></label>
    <p class="subtle" data-composer-font-inheritance>共用字体未设置时，沿用酒馆输入框字体。</p>
    <div data-composer-fonts hidden>
      <label class="field">选择字体<select data-composer-value="font"><option value="" disabled>选择字体</option>${options}</select></label>
    </div>
    ${numberField('size','字号','px')}
    ${numberField('weight','字重')}
    ${colorField('color','文字颜色')}
    ${numberField('lineHeight','行高')}
  </fieldset>
  <fieldset><legend>背景与圆角</legend>
    <label class="field">启用输入框背景<select data-composer-background><option value="off">关闭</option><option value="on">启用</option></select></label>
    <div data-composer-background-fields hidden>
      ${colorField('backgroundColor','底色')}
      ${numberField('opacity','不透明度','%')}
      <p class="subtle" data-composer-opacity-note hidden>设置底色后可调整不透明度。</p>
      ${numberField('radius','圆角','px')}
    </div>
  </fieldset>
  <p role="status" data-composer-status></p>
</div>`;

export function createComposerEditor(shadow,update) {
  const find = selector=>shadow.querySelector(selector);
  const fields = [...shadow.querySelectorAll('[data-composer-value]')];
  const pickers = [...shadow.querySelectorAll('[data-composer-picker]')];
  const source = find('[data-composer-font-source]');
  const background = find('[data-composer-background]');
  const status = find('[data-composer-status]');
  const backgroundKeys = ['backgroundColor','opacity','radius'];
  let choosingFont = false;

  function apply(key,value,preview,control) {
    const message = update(key,value,preview);
    control.toggleAttribute('aria-invalid',!!message);
    status.textContent = message || '';
  }
  for (const control of fields) {
    const key = control.dataset.composerValue;
    const color = ['color','backgroundColor'].includes(key);
    if (key === 'font') {
      control.addEventListener('change',()=>{
        if (!control.value) return;
        choosingFont = false;
        apply(key,control.value,false,control);
      });
      continue;
    }
    function change(preview) {
      const value = !control.value && !control.validity.badInput ? undefined
        : color ? editColor(control.value) : composerNumber(key,Number(control.value));
      if (value === null) {
        control.setAttribute('aria-invalid','true');
        status.textContent = color ? '请输入六位 HEX 色号，留空沿用酒馆相应颜色。' : '数值超出可用范围。';
        return;
      }
      apply(key,value,preview,control);
    }
    control.addEventListener('input',()=>change(true));
    control.addEventListener('change',()=>change(false));
  }
  pickers.forEach(picker=>{
    picker.addEventListener('input',()=>apply(picker.dataset.composerPicker,picker.value,true,picker));
    picker.addEventListener('change',()=>apply(picker.dataset.composerPicker,picker.value,false,picker));
  });
  source.addEventListener('change',()=>{
    choosingFont = source.value === 'library';
    find('[data-composer-fonts]').hidden = !choosingFont;
    find('[data-composer-font-inheritance]').hidden = choosingFont;
    if (!choosingFont) apply('font',undefined,false,source);
  });
  background.addEventListener('change',()=>apply('enabled',background.value === 'on',false,background));

  return {
    present(settings,editable) {
      settings ??= {};
      source.disabled = background.disabled = !editable;
      source.value = choosingFont || settings.font ? 'library' : 'inherit';
      background.value = settings.background?.enabled ? 'on' : 'off';
      find('[data-composer-fonts]').hidden = source.value !== 'library';
      find('[data-composer-font-inheritance]').hidden = source.value !== 'inherit';
      find('[data-composer-background-fields]').hidden = background.value !== 'on';
      find('[data-composer-opacity-note]').hidden = !!settings.background?.color;
      const valueFor = key=>backgroundKeys.includes(key) ? settings.background?.[key === 'backgroundColor' ? 'color' : key] : settings[key];
      for (const control of fields) {
        control.disabled = !editable || control.dataset.composerValue === 'opacity' && !settings.background?.color;
        if (shadow.activeElement !== control) control.value = valueFor(control.dataset.composerValue) ?? '';
      }
      for (const picker of pickers) {
        picker.disabled = !editable;
        picker.value = valueFor(picker.dataset.composerPicker) ?? '#000000';
      }
    },
    reset() {
      choosingFont = false;
      status.textContent = '';
      for (const field of fields) field.removeAttribute('aria-invalid');
    },
  };
}
