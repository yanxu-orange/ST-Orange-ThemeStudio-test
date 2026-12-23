import {createPageImageEditor,createPagePanelEditor,pageImageMarkup,pagePanelMarkup} from './page-surfaces-editor.mjs';
import {createSharedTitlesEditor,titleColorField,titleFieldsMarkup} from './shared-titles-editor.mjs';
import {WORLD_ENTRY_BORDER,WORLD_ENTRY_FILL} from './world-entries.mjs';

const options = values=>Object.entries(values).map(([id,label])=>`<option value="${id}">${label}</option>`).join('');
export const worldEntriesMarkup = `<div class="composer-fields" data-world-entry-fields hidden>
  <div data-world-entry-card hidden>
    <label class="field">条目底色、边框与圆角<select data-world-entry-source="card">
      <option value="page">沿用本页背景与边框</option><option value="custom">独立设置</option>
    </select></label>
    <p class="subtle" data-world-entry-follow="card">沿用「<span data-pc-path="页面基础 → 页面背景与边框">页面基础 → 页面背景</span>」实际生效的底色、边框和圆角。</p>
    <label class="field">条目边框<select data-world-entry-border>
      ${options(WORLD_ENTRY_BORDER)}
    </select></label>
    ${pagePanelMarkup}
    ${pageImageMarkup}
  </div>
  <div data-world-entry-title hidden>
    <label class="field">条目标题文字、底色与圆角<select data-world-entry-source="title">
      <option value="page">沿用页面标题外观</option><option value="custom">独立设置</option>
    </select></label>
    <p class="subtle" data-world-entry-follow="title">沿用「<span data-pc-path="页面顶部 → 酒馆原标题 → 文字与背景">页面顶部美化 → 美化酒馆原生标题 → 标题文字与背景</span>」生效的字号、字重、文字颜色、底色和圆角。</p>
    ${titleFieldsMarkup(`
      <label class="field">背景色<select data-world-entry-fill>${options(WORLD_ENTRY_FILL)}</select></label>
      <div data-world-entry-solid>${titleColorField('background','颜色')}</div>
      <div data-world-entry-gradient hidden>${titleColorField('left','左侧颜色')}${titleColorField('right','右侧颜色')}</div>
    `)}
  </div>
  <p role="status" data-world-entry-status></p>
</div>`;

export function createWorldEntriesEditor(shadow,actions) {
  const root = shadow.querySelector('[data-world-entry-fields]');
  const find = selector=>root.querySelector(selector);
  const card = find('[data-world-entry-card]'), title = find('[data-world-entry-title]');
  const border = find('[data-world-entry-border]'), fill = find('[data-world-entry-fill]');
  const image = createPageImageEditor(shadow,card,actions);
  const panel = createPagePanelEditor(shadow,card,(key,value,tracking)=>actions.update('card','values',key,value,tracking));
  const titleFields = createSharedTitlesEditor(shadow,(key,value,tracking)=>
    actions.update('title',key === 'left' || key === 'right' ? '' : 'values',key,value,tracking),title);
  const status = find('[data-world-entry-status]');
  function select(control,group,key) {
    control.addEventListener('change',()=>{
      const message = actions.update(group,'',key,control.value,false);
      control.toggleAttribute('aria-invalid',!!message);
      status.textContent = message;
    });
  }
  for (const control of root.querySelectorAll('[data-world-entry-source]')) select(control,control.dataset.worldEntrySource,'source');
  select(border,'card','border');
  select(fill,'title','fill');
  return {
    present(group,settings,editable) {
      card.hidden = group !== 'worldEntry';
      title.hidden = group !== 'worldTitle';
      const source = group === 'worldEntry' ? 'card' : 'title';
      const values = settings?.[source];
      const independent = values?.source === 'custom';
      const mode = find('[data-world-entry-source='+source+']');
      // Unset display follows the page when changed to an explicit source or when related controls are used.
      mode.value = values?.source ?? 'page';
      mode.disabled = !editable;
      find('[data-world-entry-follow='+source+']').hidden = independent;
      if (source === 'card') {
        find('[data-page-image-fields]').hidden = false;
        image.present(values?.image,settings?.images,editable);
        border.value = values?.border ?? 'all';
        border.disabled = !editable;
        find('[data-page-panel-fields]').hidden = !independent;
        for (const name of ['borderColor','borderWidth'])
          find('[data-page-panel-value='+name+']').closest('.field').hidden = values?.border === 'none';
        panel.present(values?.values,editable,false,false);
      } else {
        find('[data-shared-titles-fields]').hidden = !independent;
        fill.value = values?.fill ?? 'solid';
        fill.disabled = !editable;
        find('[data-world-entry-solid]').hidden = fill.value !== 'solid';
        find('[data-world-entry-gradient]').hidden = fill.value !== 'gradient';
        titleFields.present({...values?.values,left:values?.left,right:values?.right},editable);
      }
    },
    reset() {
      status.textContent = '';
      for (const node of root.querySelectorAll('[aria-invalid]')) node.removeAttribute('aria-invalid');
      image.reset();
      panel.reset();
      titleFields.reset();
    },
  };
}
