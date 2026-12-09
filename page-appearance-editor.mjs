import {TAVERN_PAGES,pageObjectId} from './tavern-page-roots.mjs';
import {createSharedTextEditor,textFieldsMarkup} from './shared-text-editor.mjs';
import {createSharedTitlesEditor,sharedTitlesMarkup} from './shared-titles-editor.mjs';
import {buttonFieldsMarkup,createSharedButtonsEditor} from './shared-buttons-editor.mjs';
import {createSharedFieldsEditor,sharedFieldsMarkup} from './shared-fields-editor.mjs';
import {createPagePanelEditor,pageGlassMarkup,pageImageMarkup,pagePanelMarkup} from './page-surfaces-editor.mjs';
import {headGroups} from './page-head-native-editor.mjs';
import {NATIVE_TITLE_TEXT} from './page-head-native.mjs';
import {headContentGroups,homeHeadContentGroups} from './page-head-content-editor.mjs';
import {presetContentGroups} from './preset-content-editor.mjs';
import {PAGE_TOOLBAR_LABELS} from './page-toolbar-layout.mjs';

const groups = {
  text:{name:'字体与文字颜色',section:'页面基础',setting:'字体、字号与颜色设置',shared:'字体与文字颜色',
    follows:'字体、字号、默认文字颜色、辅助文字颜色，以及勾选框与滑块颜色'},
  titles:{name:'标题文字与背景',section:'页面顶部美化 / 美化酒馆原生标题',setting:'标题与文本框',shared:'各页面标题',
    follows:'字号、字重、文字颜色，以及文本框的底色和圆角'},
  buttons:{name:'按钮样式',section:'页面基础',setting:'按钮外观设置',shared:'按钮样式',
    follows:'文字与图形颜色、底色、边框颜色、悬停／选中底色和圆角'},
  fields:{name:'输入框与下拉框',section:'页面基础',setting:'输入框与下拉框外观设置',shared:'输入框与下拉框',
    follows:'文字颜色、背景色、边框颜色、选中时边框颜色和圆角'},
  panel:{name:'页面背景',section:'页面基础',setting:'背景颜色与边框',shared:'共用背景板',
    follows:'背景颜色、边框颜色、边框粗细和圆角'},
  glass:{name:'玻璃效果',section:'页面基础'},
};
const deleteThemeButton = {name:'删除主题按钮',section:'设置 / 页面基础',group:'deleteThemeButton',setting:'按钮外观设置',nativeOnly:true};
const headingGroups = page=>Object.hasOwn(NATIVE_TITLE_TEXT,page) ? Object.keys(headGroups) : ['titleLayout'];
const pageHeadingSection = '页面顶部美化 / 美化酒馆原生标题';
const foldArrows = {name:'展开与收起箭头',section:'设置 / '+pageHeadingSection,group:'foldArrows',setting:'箭头外观设置',nativeOnly:true};
const homeTitleControls = '酒馆标志、版本与按钮';
const homeDecor = '新增一块顶部装饰区域';
const headSizeGroup = group=>group === 'headHeight' || group === 'headSpacing';
const headContentSection = '页面顶部美化 / 新增一块顶部装饰区域';
export const homeHeadObjects = Object.fromEntries(Object.entries(homeHeadContentGroups).map(([group,name])=>[
  pageObjectId('home',group),{page:'home',group,name,field:'',headContent:true,
    section:'首页 / '+(group === 'homePlacement' ? homeTitleControls : homeDecor),
    absent:'此处当前没有可预览的顶部内容，可继续编辑。'},
]));
export const homeHeadDirectory = (placements=false)=>Object.entries(homeHeadObjects)
  .filter(([,item])=>(item.group === 'homePlacement') === placements)
  .map(([id,item])=>`<button type="button" data-object="${id}">${item.name}</button>`).join('');
export const worldEntryGroups = {worldEntry:'卡片背景与边框',worldTitle:'条目标题外观',worldSpacing:'卡片间距与留白',
  worldControls:'操作按钮与输入框',worldDisabled:'停用条目外观'};
export const pageObjects = {...homeHeadObjects,...Object.fromEntries(Object.entries(TAVERN_PAGES).flatMap(([page,entry])=>{
  const common = {page,field:'',absent:'打开'+entry.name+'页可查看实际效果。'};
  return [
    ...Object.entries(groups).map(([group,info])=>[pageObjectId(page,group),{...info,...common,group,section:entry.name+' / '+info.section}]),
    ...(page === 'settings' ? [deleteThemeButton,foldArrows].map(item=>[pageObjectId(page,item.group),{...common,...item}]) : []),
    ...headingGroups(page).map(group=>[pageObjectId(page,group),{...common,group,section:entry.name+' / '+pageHeadingSection,
      name:headGroups[group],header:true}]),
    ...Object.entries(headContentGroups).map(([group,name])=>[pageObjectId(page,group),{...common,group,name,
      section:entry.name+' / '+headContentSection+(headSizeGroup(group) ? ' / 区域尺寸' : ''),headContent:true}]),
    ...(page !== 'worldbook' ? [] : Object.entries(worldEntryGroups).map(([group,name])=>[pageObjectId(page,group),
      {...common,group,name,section:entry.name+' / 内容分组 / 世界书条目卡片',worldEntry:true}])),
    ...(page !== 'presets' ? [] : Object.entries(presetContentGroups).map(([group,{name,section}])=>[pageObjectId(page,group),
      {...common,group,name,section:entry.name+' / '+section,presetContent:true}])),
    ...(page !== 'settings' ? [] : [[pageObjectId(page,'settingsPanels'),
      {...common,group:'settingsPanels',name:'设置面板',section:entry.name,settingsPanels:true}]]),
    ...(Object.hasOwn(PAGE_TOOLBAR_LABELS,page) ? [[pageObjectId(page,'toolbar'),
      {...common,group:'toolbar',name:PAGE_TOOLBAR_LABELS[page],section:entry.name+' / 内容分组',toolbar:true}]] : []),
  ];
}))};

const pageHeadLeaf = (page,[group,label])=>`<button type="button" data-object="${pageObjectId(page,group)}">${label}</button>`;
const headFields = Object.entries(headContentGroups);
export const pageAppearanceDirectory = Object.entries(TAVERN_PAGES).map(([page,{name}])=>`
  <details open><summary>页面 · ${name}</summary><div class="subtree">
    <details open><summary>页面基础</summary><div class="subtree">
      ${['text','panel','buttons','fields','glass'].map(group=>`<button type="button" data-object="${pageObjectId(page,group)}">${groups[group].name}</button>`).join('')}
      ${page === 'settings' ? pageHeadLeaf(page,[deleteThemeButton.group,deleteThemeButton.name]) : ''}
      ${page === 'presets' ? `<button type="button" data-object="${pageObjectId(page,'presetSlider')}">${presetContentGroups.presetSlider.name}</button>` : ''}
    </div></details>
    <details open><summary>页面顶部美化</summary><div class="subtree">
      <details open><summary>美化酒馆原生标题</summary><div class="subtree">
        ${['titleLayout','titles',...headingGroups(page).slice(1)].map(group=>
          `<button type="button" data-object="${pageObjectId(page,group)}">${groups[group]?.name ?? headGroups[group]}</button>`).join('')}
        ${page === 'settings' ? pageHeadLeaf(page,[foldArrows.group,foldArrows.name]) : ''}
      </div></details>
      <details open><summary>新增一块顶部装饰区域</summary><div class="subtree">
        ${headFields.filter(([group])=>!headSizeGroup(group)).map(field=>pageHeadLeaf(page,field)).join('')}
        <details open><summary>区域尺寸</summary><div class="subtree">
          ${headFields.filter(([group])=>headSizeGroup(group)).map(field=>pageHeadLeaf(page,field)).join('')}
        </div></details>
      </div></details>
    </div></details>
    ${page === 'worldbook' ? `<details open><summary>内容分组</summary><div class="subtree">
      <details open><summary>世界书条目卡片</summary><div class="subtree">
        ${Object.entries(worldEntryGroups).map(([group,label])=>`<button type="button" data-object="${pageObjectId(page,group)}">${label}</button>`).join('')}
      </div></details>
    </div></details>` : ''}
    ${page === 'presets' ? `<details open><summary>内容分组</summary><div class="subtree"><button type="button" data-object="${pageObjectId(page,'presetEntry')}">${presetContentGroups.presetEntry.name}</button></div></details>
      <details open><summary>柏宝箱</summary><div class="subtree"><button type="button" data-object="${pageObjectId(page,'baiGroup')}">${presetContentGroups.baiGroup.name}</button></div></details>` : ''}
    ${page === 'extensions' ? '<button type="button" data-object="extensionManager">管理扩展弹窗</button><button type="button" data-object="regexEditor">正则编辑弹窗</button>' : ''}
    ${page === 'settings' ? `<button type="button" data-object="${pageObjectId(page,'settingsPanels')}">设置面板</button>` : ''}
    ${Object.hasOwn(PAGE_TOOLBAR_LABELS,page) ? `<details open><summary>内容分组</summary><div class="subtree">
      <button type="button" data-object="${pageObjectId(page,'toolbar')}">${PAGE_TOOLBAR_LABELS[page]}</button>
    </div></details>` : ''}
  </div></details>`).join('');

const shadowOptions = '<option value="">沿用原样</option><option value="off">关闭阴影</option><option value="soft">浅阴影</option>';
export const pageAppearanceMarkup = `<div data-page-appearance hidden>
  ${pageImageMarkup}${pageGlassMarkup}
  <div class="composer-fields" data-page-appearance-source>
    <label class="field"><span data-page-appearance-label></span><select data-page-appearance-mode>
      <option value="">沿用共用外观</option><option value="custom">独立设置</option>
    </select></label>
    <p class="subtle" data-page-appearance-help></p>
  </div>
  ${textFieldsMarkup(true)}${sharedTitlesMarkup}${buttonFieldsMarkup(true)}${sharedFieldsMarkup}${pagePanelMarkup}
  <div class="composer-fields" data-settings-field-shadow-fields hidden>
    <label class="field">输入框与下拉框阴影<select data-settings-field-shadow>${shadowOptions}</select></label>
  </div>
  <div class="composer-fields" data-fold-arrows-fields hidden>
    <label class="field">箭头样式<select data-fold-arrow-setting="style">
      <option value="">沿用酒馆</option><option value="plain">只显示箭头</option>
    </select></label>
    <label class="field">分组标题阴影<select data-fold-arrow-setting="shadow">${shadowOptions}</select></label>
    <div class="field"><span>箭头颜色</span><span class="composer-color">
      <input type="color" data-fold-arrow-picker aria-label="选择箭头颜色">
      <input type="text" maxlength="7" data-fold-arrow-color aria-label="箭头颜色 HEX" placeholder="沿用酒馆箭头颜色" spellcheck="false">
    </span></div>
    <p role="status" data-fold-arrow-status></p>
  </div>
</div>`;

function createFoldArrowsEditor(root,shadow,update) {
  const field = root.querySelector('[data-fold-arrow-color]');
  const picker = root.querySelector('[data-fold-arrow-picker]');
  const status = root.querySelector('[data-fold-arrow-status]');
  const selectors = [...root.querySelectorAll('[data-fold-arrow-setting]')];
  function set(value,tracking=false,key='color') {
    const error = update(key,value,tracking);
    status.textContent = error ?? '';
    field.toggleAttribute('aria-invalid',!!error);
  }
  for (const select of selectors) select.addEventListener('change',()=>set(select.value || undefined,false,select.dataset.foldArrowSetting));
  field.addEventListener('change',()=>set(field.value.trim() || undefined));
  for (const type of ['input','change']) picker.addEventListener(type,()=>set(picker.value,type === 'input'));
  return {
    present(value,editable,force) {
      field.disabled = picker.disabled = !editable;
      for (const select of selectors) {
        select.disabled = !editable;
        select.value = value?.[select.dataset.foldArrowSetting] ?? '';
      }
      if (force || shadow.activeElement !== field) field.value = value?.color ?? '';
      picker.value = value?.color ?? '#000000';
    },
    reset() { field.removeAttribute('aria-invalid'); status.textContent = ''; },
  };
}

export function createPageAppearanceEditor(shadow,{update,cancel,updateFieldShadow}) {
  const root = shadow.querySelector('[data-page-appearance]');
  const mode = root.querySelector('[data-page-appearance-mode]');
  const label = root.querySelector('[data-page-appearance-label]');
  const help = root.querySelector('[data-page-appearance-help]');
  const sourcePane = root.querySelector('[data-page-appearance-source]');
  const shadowPane = root.querySelector('[data-settings-field-shadow-fields]');
  const fieldShadow = shadowPane.querySelector('select');
  fieldShadow.addEventListener('change',()=>updateFieldShadow(fieldShadow.value || undefined));
  const editors = [
    ['text','[data-shared-text-fields]',createSharedTextEditor(shadow,{update,cancel},root)],
    ['titles','[data-shared-titles-fields]',createSharedTitlesEditor(shadow,update,root)],
    ['buttons','[data-shared-buttons-fields]',createSharedButtonsEditor(shadow,update,root)],
    ['foldArrows','[data-fold-arrows-fields]',createFoldArrowsEditor(root,shadow,update)],
    ['fields','[data-shared-fields]',createSharedFieldsEditor(shadow,update,root)],
    ['panel','[data-page-panel-fields]',createPagePanelEditor(shadow,root.querySelector('[data-page-panel-fields]'),update)],
  ].map(([group,selector,editor])=>({group,element:root.querySelector(selector),editor}));
  let last;
  const inheritOption = mode.querySelector('option[value=""]');
  mode.addEventListener('change',()=>update('mode',mode.value || undefined));
  return {
    present(info,entry,editable,glassActive,fieldShadowValue) {
      const switched = info !== last;
      last = info;
      const custom = entry?.mode === 'custom';
      const live = editable && custom;
      shadowPane.hidden = info.page !== 'settings' || info.group !== 'fields';
      fieldShadow.disabled = !editable;
      fieldShadow.value = fieldShadowValue ?? '';
      sourcePane.hidden = info.group === 'glass';
      if (!sourcePane.hidden) {
        label.textContent = info.setting;
        inheritOption.textContent = info.group === 'deleteThemeButton' ? '沿用共用删除按钮样式' :
          info.nativeOnly ? '沿用酒馆' : '沿用共用外观';
        const source = '「共用外观 → 页面默认样式 → '+info.shared+'」';
        const titleFrame = '文本框指标题背后的有色框。';
        if (custom) {
          help.textContent = info.group === 'text' ? '字号和颜色可单独设定，字体仍可沿用共用字体。'
            : info.group === 'titles' ? titleFrame : '';
        } else {
          const inherited = '沿用'+source+'里的'+info.follows+'。';
          help.textContent = info.nativeOnly ? '' : (info.page === 'presets' && info.group === 'titles' ? '预设页标题和柏宝箱分组标题一起' : '')+
            inherited+(info.group === 'titles' ? titleFrame : '');
        }
        help.hidden = !help.textContent;
        mode.disabled = !editable;
        mode.value = custom ? 'custom' : '';
      }
      for (const {group,element,editor} of editors) {
        const selected = info.group === group || (info.group === 'deleteThemeButton' && group === 'buttons');
        element.hidden = !custom || !selected;
        if (selected) editor.present(entry?.values,live,switched,glassActive);
      }
      return switched;
    },
    reset() { last = undefined; for (const {editor} of editors) editor.reset(); },
  };
}
