import {linkFields} from './palette-fill.mjs';
import {SHARED_PANEL_NUMBERS} from './shared-panel.mjs';

const color = (key,label)=>`<div class="field"><span>${label}${key==='background'?'<small data-panel-origin hidden><br>沿用酒馆</small>':''}</span><span class="composer-color">
  <input type="color" data-shared-panel-picker="${key}" aria-label="选择${label}">
  <input type="text" maxlength="7" data-shared-panel-value="${key}" aria-label="${label} HEX" placeholder="沿用酒馆${label}" spellcheck="false">
</span></div>`;
const number = (key,label)=>`<label class="field">${label}<span class="composer-value">
  <input type="number" data-shared-panel-value="${key}" min="${SHARED_PANEL_NUMBERS[key][0]}" max="${SHARED_PANEL_NUMBERS[key][1]}"
    step="1" placeholder="沿用酒馆${label}"> px</span></label>`;
export const sharedPanelMarkup = `<div class="composer-fields" data-shared-panel-fields hidden>
  <fieldset data-regular-background><legend>页面底色</legend>
  ${color('background','底色')}
  <label class="field">底色不透明度<span class="composer-value">
    <input type="number" min="0" max="100" step="1" data-shared-panel-value="alpha" placeholder="100"> %</span></label>
  <p class="subtle" data-shared-panel-material hidden></p>
  </fieldset>
  <fieldset><legend>边框与圆角</legend>
  ${color('borderColor','边框颜色')}
  ${number('borderWidth','边框粗细')}
  ${number('radius','圆角')}
  <p class="subtle">圆角设为 0 时显示直角。</p>
  </fieldset>
  <p role="status" data-shared-panel-status></p>
</div>`;

export function createSharedPanelEditor(shadow,update) {
  const root = shadow.querySelector('[data-shared-panel-fields]');
  const fields = [...root.querySelectorAll('[data-shared-panel-value]')];
  const pickers = [...root.querySelectorAll('[data-shared-panel-picker]')];
  linkFields(pickers,fields,'sharedPanel',update);
  const status = root.querySelector('[data-shared-panel-status]');
  function edit(field,key,value,tracking=false) {
    const message = update(key,value,tracking);
    field.toggleAttribute('aria-invalid',!!message);
    status.textContent = message ?? '';
  }
  for (const field of fields) {
    const key = field.dataset.sharedPanelValue;
    const apply = event=>{
      const raw = field.value.trim();
      const value = field.validity.badInput ? NaN : !raw ? undefined : field.type === 'number' ? Number(raw) : raw;
      edit(field,key,value,event.type==='input');
    };
    if (key==='alpha') field.addEventListener('input',apply);
    field.addEventListener('change',apply);
  }
  for (const field of pickers) {
    const key = field.dataset.sharedPanelPicker;
    field.addEventListener('input',()=>edit(field,key,field.value,true));
    field.addEventListener('change',()=>edit(field,key,field.value));
  }
  return {
    present(value,editable,materials=[],tone) {
      const background=root.querySelector('[data-shared-panel-value=background]');
      const tint=panelTint(root.ownerDocument,tone);
      root.querySelector('[data-panel-origin]').hidden=!!value?.background;
      background.placeholder=tint;

      const note=root.querySelector('[data-shared-panel-material]');
      note.hidden=!materials.length;
      const targets=[];
      if(materials.includes('shared'))targets.push('「页面背景与材质」');
      if(materials.includes('custom'))targets.push('对应页面的「页面背景与材质」');
      note.textContent=targets.length?'已用纸张或玻璃的页面，请在'+targets.join('或')+'调整底色和不透明度。':'';
      for (const field of fields) {
        field.disabled = !editable;
        if (shadow.activeElement !== field) field.value = value?.[field.dataset.sharedPanelValue] ?? '';
      }
      for (const field of pickers) {
        field.disabled = !editable;
        field.value = value?.[field.dataset.sharedPanelPicker] ?? (field.dataset.sharedPanelPicker==='background'?tint:'#000000');
      }
    },
    reset() {
      for (const field of fields) field.removeAttribute('aria-invalid');
      status.textContent = '';
    },
  };
}

// Pin the inherited tint and its first opacity edit in a single undo step.
export function resolvePanelTint(next,key,value,document,tone) {
  if (key==='background' && value===undefined) delete next.alpha;
  if (key!=='alpha' || value===undefined || next.background) return;
  next.background=panelTint(document,tone);
}

function panelTint(document,tone) {
  const tint=document.defaultView.getComputedStyle(document.body).getPropertyValue('--SmartThemeBlurTintColor').trim();
  const rgb=tint.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  return rgb ? '#'+rgb.slice(1,4).map(n=>Number(n).toString(16).padStart(2,'0')).join('') :
    tone==='light'?'#f6f7fa':'#171717';
}
