import {textShadowWidth} from './theme-base.mjs';
import {inkFamilies} from './auto-ink.mjs';
import {resolveThemeInk} from './theme-ink.mjs';
import {FONT_LIBRARY} from './font-library.mjs';
import {SHARED_TEXT_SIZE} from './shared-text.mjs';

const fonts = Object.entries(FONT_LIBRARY).map(([id,font])=>'<option value="'+id+'">'+font.label+'</option>').join('');
const colors = {color:'默认文字颜色',muted:'辅助文字颜色',accent:'勾选框与滑块颜色'};
const color = (key,label)=>`<div class="field"><span>${label}</span><span class="composer-color">
  <input type="color" data-shared-text-picker="${key}" aria-label="选择${label}">
  <input type="text" maxlength="7" data-shared-text-value="${key}" aria-label="${label} HEX" placeholder="${key==='inkReference'?'自动推荐':'沿用酒馆'+label}" spellcheck="false">
</span></div>`;
export function textFieldsMarkup(page=false) {
  const font = `<label class="field">字体<select data-shared-text-value="fontSource">
    <option value="native">${page ? '沿用共用字体' : '沿用酒馆字体'}</option><option value="library">从字体库选择</option>
  </select></label>
  <div data-shared-text-font hidden><label class="field">选择字体<select data-shared-text-value="font">
    <option value="">选择字体</option>${fonts}
  </select></label></div>`;
  const auto = page ? '' : `
    <label class="field" data-ink-toggle>自动文字配色<input type="checkbox" role="switch" data-auto-ink></label>
    <p class="subtle" data-ink-coverage></p>
    <div data-ink-options hidden>
      <p class="subtle">选色系只改变文字色调，背景保持原样。</p>
      <div class="ink-families" role="group" aria-label="文字参考色系">
        ${inkFamilies.map(([name,hex])=>`<button type="button" data-family="${hex}">${hex?`<i style="background:${hex}"></i>`:''}${name}</button>`).join('')}
      </div>
      ${color('inkReference','参考色')}
      <p class="subtle">不分析壁纸图片。导出后在酒馆换壁纸，字色保持不变。</p>
    </div>`;
  const appearance = `${auto}
  <div data-ink-manual>
    ${page?'':'<p class="subtle">下方手动配色用于首页和面板。</p>'}
    ${color('color',colors.color)}${color('muted',colors.muted)}
    <p class="subtle">辅助色用于说明和提示的小字。</p>
  </div>
  ${page?'':'<div data-ink-sample>最近聊天　<small>昨天</small></div>'}
  ${color('accent',colors.accent)}`;
  return `<div class="composer-fields" data-shared-text-fields hidden>
  <fieldset><legend>基础外观</legend>${appearance}</fieldset>
  <fieldset><legend>尺寸与排版</legend>${font}<label class="field">字号<span class="composer-value">
    <input type="number" data-shared-text-value="size" min="${SHARED_TEXT_SIZE[0]}" max="${SHARED_TEXT_SIZE[1]}" step="1" placeholder="沿用酒馆字号"> px
  </span></label>
  <label class="field">字重<select data-shared-text-value="weight">
    <option value="">${page?'沿用共用字重':'沿用酒馆字重'}</option>
    ${Array.from({length:9},(_,i)=>(i+1)*100).map(w=>`<option value="${w}">${w}${w===400?' 常规':w===700?' 粗体':''}</option>`).join('')}
  </select></label>
  ${page?'':`<label class="field">文字阴影宽度<select data-shared-text-value="shadowWidth">
    <option value="0">0 px · 关闭</option>
    ${[1,2,3,4,5].map(n=>`<option value="${n}">${n} px</option>`).join('')}
  </select></label>`}
  </fieldset>
  <p role="status" data-shared-text-status></p>
</div>`;
}
export const sharedTextMarkup = textFieldsMarkup();

export function createSharedTextEditor(shadow,{update,cancel},container=shadow) {
  const root = container.querySelector('[data-shared-text-fields]');
  const toggle = root.querySelector('[data-auto-ink]');
  const families = [...root.querySelectorAll('[data-family]')];
  toggle?.addEventListener('change',()=>result(toggle,update('autoInk',toggle.checked)));
  for(const btn of families)btn.addEventListener('click',()=>result(btn,update('inkReference',btn.dataset.family || undefined)));
  const fields = [...root.querySelectorAll('[data-shared-text-value]')];
  const pickers = [...root.querySelectorAll('[data-shared-text-picker]')];
  const status = root.querySelector('[data-shared-text-status]');
  function result(field,message) {
    field.toggleAttribute('aria-invalid',!!message);
    status.textContent = message ?? '';
  }
  for (const field of fields) {
    const key = field.dataset.sharedTextValue;
    field.addEventListener('change',()=>{
      const raw = field.value.trim();
      if (field.type === 'number' && !field.validity.valid) {
        cancel();
        result(field,'字号须为 12–24 px 的整数。');
        return;
      }
      result(field,update(key,raw ? ['size','weight','shadowWidth'].includes(key) ? Number(raw) : raw : undefined));
    });
  }
  for (const field of pickers) {
    const key = field.dataset.sharedTextPicker;
    field.addEventListener('input',()=>result(field,update(key,field.value,true)));
    field.addEventListener('change',()=>result(field,update(key,field.value)));
  }
  return {
    present(value,editable,force=false,overrides={}) {
      const choices = root.querySelector('[data-shared-text-font]');
      const sample = root.querySelector('[data-ink-sample]');
      if (sample) {
        const on = !!value?.autoInk;
        toggle.checked = on;
        toggle.disabled = !editable;
        root.querySelector('[data-ink-options]').hidden = !on;
        root.querySelector('[data-ink-manual]').hidden = on;
        for(const btn of families){
          btn.disabled = !editable;
          btn.setAttribute('aria-pressed',String(btn.dataset.family===(value?.inkReference||'')));
        }
        const resolved = on && resolveThemeInk(overrides);
        root.querySelector('[data-ink-coverage]').textContent = '按正文、首页和各面板的底色分别配字。'+
          (on && overrides.body ? '正文已自定义，改回「跟随自动配色」后生效。' :
           on && !resolved.body ? '正文底色不确定，保留原字色。' : '局部手选颜色优先。');
        const ink = resolved?.recent;
        sample.hidden = on && !ink;
        sample.style.fontWeight = value?.weight ?? '';
        sample.style.background = ink?.background || '#ffffff';
        sample.style.color = (on && overrides.homeRecentStyle?.title) || ink?.color || value?.color || '#303644';
        sample.querySelector('small').style.color = (on && overrides.homeRecentStyle?.date) || ink?.muted || value?.muted || '#687284';
      }
      choices.hidden = value?.fontSource !== 'library';
      for (const field of fields) {
        field.disabled = !editable;
        if (force || shadow.activeElement !== field)
          field.value = value?.[field.dataset.sharedTextValue] ?? (field.dataset.sharedTextValue === 'shadowWidth' ?
            textShadowWidth(overrides) : field.dataset.sharedTextValue === 'fontSource' ? 'native' : '');
      }
      for (const field of pickers) {
        field.disabled = !editable;
        field.value = value?.[field.dataset.sharedTextPicker] ?? '#000000';
      }
    },
    reset() {
      for (const field of fields) field.removeAttribute('aria-invalid');
      status.textContent = '';
    },
  };
}
