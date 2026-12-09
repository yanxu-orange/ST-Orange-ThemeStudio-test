import {SEND_FRAME_SIZES,editColor} from './work-model.mjs';
import {sendMaterialMarkup} from './glass-editor.mjs';

function numberField(key,label,unit) {
  const [min,max,step] = SEND_FRAME_SIZES[key];
  return `<label class="field">${label}<span class="composer-value">
    <input type="number" data-send-frame-value="${key}" min="${min}" max="${max}" step="${step}" placeholder="沿用酒馆${label}"> ${unit}
  </span></label>`;
}
function colorField(key,label,description=label) {
  return `<div class="field"><span>${label}</span><span class="composer-color">
    <input type="color" data-send-frame-picker="${key}" aria-label="选择${description}">
    <input type="text" data-send-frame-value="${key}" aria-label="${description} HEX" maxlength="7" placeholder="沿用酒馆${description}" spellcheck="false">
  </span></div>`;
}

export const sendFrameMarkup = `<div class="composer-fields" data-send-frame-fields hidden>
  <fieldset><legend>排版与尺寸</legend>
    <label class="field" data-send-frame-layout-row>输入区排版
      <select data-send-frame-value="layout">
        <option value="">沿用酒馆输入区排版</option><option value="inline">输入框与按钮同排</option>
        <option value="stacked">输入框在上，按钮在下</option>
      </select>
    </label>
    ${numberField('width','输入区宽度','%')}
    ${numberField('leftGap','左侧留白','px')}
    ${numberField('rightGap','右侧留白','px')}
    <p class="subtle">左右留白先保留，宽度最多占用剩余空间。</p>
    ${numberField('padX','左右内边距','px')}
    ${numberField('padY','上下内边距','px')}
  </fieldset>
  ${sendMaterialMarkup}
  <fieldset><legend>边框与底色</legend>
    <p class="subtle">改的是输入框和按钮背后的整条底板。只想改打字那一框，请到「输入框」。</p>
    <div data-send-frame-normal-tint>
      ${colorField('color','底色')}
      ${numberField('opacity','底色不透明度','%')}
      <p class="subtle" data-send-frame-opacity-note hidden>设置底色后可调整不透明度。</p>
    </div>
    <label class="field">边框颜色
      <select data-send-frame-value="borderColorMode">
        <option value="">沿用酒馆边框颜色</option><option value="solid">自定义颜色</option><option value="transparent">透明</option>
      </select>
    </label>
    <div data-send-frame-border-color hidden>${colorField('borderColor','色号','边框颜色')}</div>
    ${numberField('borderWidth','边框粗细','px')}
    ${numberField('radius','圆角','px')}
  </fieldset>
  <p role="status" data-send-frame-status></p>
</div>`;

export function createSendFrameEditor(shadow,update) {
  const fields = [...shadow.querySelectorAll('[data-send-frame-value]')];
  const pickers = [...shadow.querySelectorAll('[data-send-frame-picker]')];
  const status = shadow.querySelector('[data-send-frame-status]');
  const normalTint = shadow.querySelector('[data-send-frame-normal-tint]');
  const opacityNote = shadow.querySelector('[data-send-frame-opacity-note]');
  const borderColor = shadow.querySelector('[data-send-frame-border-color]');
  function edit(control,key,value,preview) {
    const message = update(key,value,preview);
    control.toggleAttribute('aria-invalid',!!message);
    status.textContent = message || '';
  }
  for (const control of fields) {
    const key = control.dataset.sendFrameValue;
    function change(preview) {
      const raw = control.value;
      const empty = raw === '' && !control.validity.badInput;
      const value = empty ? undefined : control.type === 'number' ? control.validity.badInput ? NaN : Number(raw)
        : control.type === 'text' ? editColor(raw) : raw;
      edit(control,key,value,preview);
    }
    if (control.tagName !== 'SELECT') control.addEventListener('input',()=>change(true));
    control.addEventListener('change',()=>change(false));
  }
  for (const picker of pickers) {
    picker.addEventListener('input',()=>edit(picker,picker.dataset.sendFramePicker,picker.value,true));
    picker.addEventListener('change',()=>edit(picker,picker.dataset.sendFramePicker,picker.value,false));
  }
  return {
    present(settings,editable,activeGlass) {
      settings ??= {};
      normalTint.hidden = activeGlass;
      opacityNote.hidden = !!settings.color;
      const solidBorder = settings.borderColorMode === 'solid';
      borderColor.hidden = !solidBorder;
      for (const control of fields) {
        const key = control.dataset.sendFrameValue;
        control.disabled = !editable || key === 'opacity' && !settings.color || key === 'borderColor' && !solidBorder;
        if (shadow.activeElement === control && control.tagName !== 'SELECT') continue;
        const value = settings[key];
        control.value = value ?? '';
      }
      for (const picker of pickers) {
        picker.disabled = !editable || picker.dataset.sendFramePicker === 'borderColor' && !solidBorder;
        picker.value = settings[picker.dataset.sendFramePicker] ?? '#000000';
      }
    },
    reset() {
      status.textContent = '';
      for (const control of [...fields,...pickers]) control.removeAttribute('aria-invalid');
    },
  };
}
