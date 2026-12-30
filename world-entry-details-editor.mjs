import {WORLD_ENTRY_ARROW_SIZE,WORLD_ENTRY_CONTROL_COLORS,WORLD_ENTRY_SPACE_LIMIT,WORLD_ENTRY_SPACING} from './world-entries.mjs';

const options = entries=>entries.map(([value,label])=>`<option value="${value}">${label}</option>`).join('');
const select = (key,label,entries)=>`<label class="field">${label}<select data-world-entry-detail="${key}">${options(entries)}</select></label>`;
const size = (key,label,min,max)=>`<label class="field">${label}<span class="composer-value">
  <input type="number" min="${min}" max="${max}" step="1" placeholder="沿用现有" data-world-entry-detail="${key}"> px</span></label>`;
const color = (key,label=WORLD_ENTRY_CONTROL_COLORS[key])=>`<div class="field"><span>${label}</span><span class="composer-color">
  <input type="color" data-world-entry-pick="${key}" aria-label="选择${label}">
  <input type="text" maxlength="7" placeholder="沿用酒馆${label}" spellcheck="false" data-world-entry-detail="${key}" aria-label="${label} HEX">
</span></div>`;

export const worldEntryDetailsMarkup = `<div class="composer-fields" data-world-entry-details hidden>
  <div data-world-entry-detail-group="spacing" hidden>
    ${select('source','条目卡片间距与留白',[['native','保持现有排版'],['custom','独立设置']])}
    <p class="subtle">条目间距只调整相邻卡片之间的距离。展开后，各组表单之间的距离保持不变。</p>
    <fieldset data-world-entry-spacing-values hidden><legend>尺寸与排版</legend>
      ${Object.entries(WORLD_ENTRY_SPACING).map(([key,label])=>size(key,label,0,WORLD_ENTRY_SPACE_LIMIT)).join('')}
    </fieldset>
  </div>
  <div data-world-entry-detail-group="controls" hidden>
    <fieldset><legend>操作按钮</legend>
      ${color('arrowColor')}${color('actionColor')}
      ${size('arrow','展开箭头大小',...WORLD_ENTRY_ARROW_SIZE)}
      ${select('icons','操作图标外观',[['button','沿用按钮样式'],['plain','只显示图标']])}
    </fieldset>
    <fieldset><legend>删除按钮</legend>
      ${color('deleteColor')}${color('deleteBackground')}${color('deleteBorder')}
    </fieldset>
    <fieldset><legend>条目正文</legend>
      ${color('contentColor')}${color('contentBackground')}${size('contentSize','正文字号',10,40)}
      <p class="subtle">只影响展开后的正文框。留空时沿用输入框样式。</p>
    </fieldset>
    <fieldset><legend>输入框</legend>
      ${select('inputFont','字体与字号',[['page','沿用页面字体与字号'],['native','使用酒馆原有设置']])}
      <p class="subtle">条目标题的字号以<span data-pc-path="「条目标题」">「条目标题外观」</span>中的设置为准。</p>
    </fieldset>
  </div>
  <div data-world-entry-detail-group="disabled" hidden>
    ${select('disabled','停用条目的文字和标题背景',[['native','保持现有外观'],['muted','使用辅助文字色']])}
    <p class="subtle">选「使用辅助文字色」时，停用条目的标题背景也会沿用页面输入框的底色。</p>
  </div>
  <p role="status" data-world-entry-detail-status></p>
</div>`;

const defaults = {source:'native',icons:'button',inputFont:'page',disabled:'native'};
export const worldEntryDetailGroups = {worldSpacing:'spacing',worldControls:'controls',worldDisabled:'disabled'};
export function createWorldEntryDetailsEditor(shadow,update) {
  const root = shadow.querySelector('[data-world-entry-details]');
  const panes = [...root.querySelectorAll('[data-world-entry-detail-group]')];
  const status = root.querySelector('[data-world-entry-detail-status]');
  let last;
  function edit(control,group,key,value,tracking=false) {
    const message = update(group,key,value,tracking);
    status.textContent = message;
    control.toggleAttribute('aria-invalid',!!message);
  }
  for (const pane of panes) {
    const group = pane.dataset.worldEntryDetailGroup;
    for (const control of pane.querySelectorAll('[data-world-entry-detail]')) control.addEventListener('change',()=>{
      const value = control.value.trim();
      edit(control,group,control.dataset.worldEntryDetail,control.validity.badInput ? NaN : !value ? undefined :
        control.type === 'number' ? Number(value) : value);
    });
    for (const picker of pane.querySelectorAll('[data-world-entry-pick]')) {
      const key = picker.dataset.worldEntryPick;
      picker.addEventListener('input',()=>edit(picker,group,key,picker.value,true));
      picker.addEventListener('change',()=>edit(picker,group,key,picker.value));
    }
  }
  return {
    present(section,value,editable) {
      const group = worldEntryDetailGroups[section];
      const changed = group !== last;
      last = group;
      for (const pane of panes) {
        pane.hidden = pane.dataset.worldEntryDetailGroup !== group;
        if (pane.hidden) continue;
        const settings = group === 'disabled' ? {disabled:value?.disabled} : value?.[group];
        if (group === 'spacing') pane.querySelector('[data-world-entry-spacing-values]').hidden = settings?.source !== 'custom';
        for (const control of pane.querySelectorAll('[data-world-entry-detail]')) {
          control.disabled = !editable;
          const key = control.dataset.worldEntryDetail;
          if (changed || control !== shadow.activeElement) control.value = settings?.[key] ?? defaults[key] ?? '';
        }
        for (const picker of pane.querySelectorAll('[data-world-entry-pick]')) {
          picker.value = settings?.[picker.dataset.worldEntryPick] ?? '#000000';
          picker.disabled = !editable;
        }
      }
    },
    reset() {
      last = undefined;
      status.textContent = '';
      for (const node of root.querySelectorAll('[aria-invalid]')) node.removeAttribute('aria-invalid');
    },
  };
}
