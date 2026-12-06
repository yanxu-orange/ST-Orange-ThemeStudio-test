import {createPagePanelEditor,pagePanelMarkup} from './page-surfaces-editor.mjs';

export const presetContentGroups = {
  presetSlider:{name:'“单击滑块以手动输入值”的位置',section:'页面基础'},
  presetEntry:{name:'提示词条目外观',section:'内容分组'},
  baiGroup:{name:'柏宝箱外观设置',section:'柏宝箱'},
};
export const baiPresetLinks = {
  titles:'分组标题 · 文字美化',
  panel:'分组边线 · 页面背景',
  fields:'分组内部底色 · 输入框与下拉框',
  text:'分组状态文字和强调颜色 · 字体与文字颜色',
  presetEntry:'分组里的单条提示词 · 提示词条目外观',
};
export const presetContentMarkup = `<div class="composer-fields" data-preset-content hidden>
  <div data-preset-content-pane="presetSlider" hidden>
    <label class="field">显示位置<select data-preset-slider>
      <option value="native">酒馆默认位置</option><option value="flow">随页面内容排列</option>
    </select></label>
  </div>
  <div data-preset-content-pane="presetEntry" hidden>
    <label class="field">条目底色、边框、圆角设置<select data-preset-entry-source>
      <option value="" disabled>当前酒馆样式</option>
      <option value="page">沿用页面背景板</option><option value="custom">独立设置</option>
    </select></label>
    <p class="subtle" data-preset-entry-follow>沿用「页面基础 → 页面背景」生效的底色、边框和圆角。</p>
    ${pagePanelMarkup}
  </div>
  <div data-preset-content-pane="baiGroup" hidden>
    <p class="subtle">和预设页共用同一份设置。</p>
    <div class="art-layer-list">${Object.entries(baiPresetLinks).map(([group,label])=>
      `<button type="button" data-bai-preset-jump="${group}">${label}</button>`).join('')}</div>
  </div>
  <p role="status" data-preset-content-status></p>
</div>`;

export function createPresetContentEditor(shadow,{update,jump}) {
  const root = shadow.querySelector('[data-preset-content]');
  const find = selector=>root.querySelector(selector);
  const slider = find('[data-preset-slider]'), source = find('[data-preset-entry-source]');
  const status = find('[data-preset-content-status]');
  const panel = createPagePanelEditor(shadow,root,(key,value,tracking)=>update('entry',key,value,tracking));
  function choose(control,group,key) {
    control.addEventListener('change',()=>{
      const message = update(group,key,control.value,false);
      status.textContent = message;
      control.toggleAttribute('aria-invalid',!!message);
    });
  }
  choose(slider,'slider','mode');
  choose(source,'entry','source');
  for (const button of root.querySelectorAll('[data-bai-preset-jump]'))
    button.addEventListener('click',()=>jump(button.dataset.baiPresetJump));
  return {
    present(group,value,editable) {
      for (const pane of root.querySelectorAll('[data-preset-content-pane]')) pane.hidden = pane.dataset.presetContentPane !== group;
      if (group === 'presetSlider') {
        slider.value = value?.slider ?? 'native';
        slider.disabled = !editable;
      } else if (group === 'presetEntry') {
        const independent = value?.entry?.source === 'custom';
        source.value = value?.entry?.source ?? '';
        source.disabled = !editable;
        find('[data-preset-entry-follow]').hidden = value?.entry?.source !== 'page';
        find('[data-page-panel-fields]').hidden = !independent;
        panel.present(value?.entry?.values,editable,false,false);
      }
    },
    reset() {
      status.textContent = '';
      slider.removeAttribute('aria-invalid');
      source.removeAttribute('aria-invalid');
      panel.reset();
    },
  };
}
