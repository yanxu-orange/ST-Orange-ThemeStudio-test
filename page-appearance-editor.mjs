import {controlFields} from './drawer-control-fields.mjs';
import {controlTypes,pageControls,foldPages} from './drawer-controls.mjs';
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
import {pageSharedAppearanceKey} from './page-appearance.mjs';
import {PAGE_TOOLBAR_LABELS} from './page-toolbar-layout.mjs';

const sharedEntryTitles = {
  sharedText:'共用字体与文字颜色',sharedTitles:'共用页面标题',sharedButtons:'共用按钮样式',
  sharedFields:'共用输入框与下拉框',sharedPanel:'共用页面背景',sharedDeleteButtons:'共用删除按钮样式',
};

const groups = {
  text:{name:'字体与文字颜色',section:'页面基础',setting:'字体、字号与颜色设置'},
  titles:{name:'标题文字与背景',section:'页面顶部美化 / 美化酒馆原生标题',setting:'标题与文本框'},
  buttons:{name:'按钮样式',section:'页面基础',setting:'按钮外观设置'},
  fields:{name:'输入框与下拉框',section:'页面基础',setting:'输入框与下拉框外观设置'},
  panel:{name:'页面背景',section:'页面基础',setting:'底色与边框'},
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
    ...Object.keys(pageControls[page]??{}).map(group=>{
      const name=controlTypes[group]?.name??'多行文本框';
      return [pageObjectId(page,group),{...common,group,name,setting:name+'外观',section:entry.name+' / 页面基础',nativeOnly:true}];
    }),
    ...(page!=='settings'&&foldPages.includes(page)?[[pageObjectId(page,'foldArrows'),{...common,...foldArrows,section:entry.name+' / '+pageHeadingSection}]]:[]),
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
      ${Object.keys(pageControls[page]??{}).map(key=>pageHeadLeaf(page,[key,pageObjects[pageObjectId(page,key)].name])).join('')}
      ${page === 'settings' ? pageHeadLeaf(page,[deleteThemeButton.group,deleteThemeButton.name]) : ''}
      ${page === 'presets' ? ['range','check','presetPin'].map(key=>pageHeadLeaf(page,[key,presetContentGroups[key].name])).join('') : ''}
      ${page === 'presets' ? `<button type="button" data-object="${pageObjectId(page,'presetSlider')}">${presetContentGroups.presetSlider.name}</button>` : ''}
    </div></details>
    <details open><summary>页面顶部美化</summary><div class="subtree">
      <details open><summary>美化酒馆原生标题</summary><div class="subtree">
        ${['titleLayout','titles',...headingGroups(page).slice(1)].map(group=>
          `<button type="button" data-object="${pageObjectId(page,group)}">${groups[group]?.name ?? headGroups[group]}</button>`).join('')}
        ${foldPages.includes(page) ? pageHeadLeaf(page,[foldArrows.group,foldArrows.name]) : ''}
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
    ${page === 'presets' ? `<details open><summary>内容分组</summary><div class="subtree"><button type="button" data-object="${pageObjectId(page,'presetEntry')}">${presetContentGroups.presetEntry.name}</button>${pageHeadLeaf(page,['presetSwitch',presetContentGroups.presetSwitch.name])}</div></details>
      <details open><summary>柏宝箱</summary><div class="subtree"><button type="button" data-directory-keywords="百宝箱 分组" data-object="${pageObjectId(page,'baiGroup')}">${presetContentGroups.baiGroup.name}</button><button type="button" data-directory-keywords="百宝箱 全局库" data-object="${pageObjectId(page,'baiLibrary')}">${presetContentGroups.baiLibrary.name}</button></div></details>` : ''}
    ${page === 'extensions' ? '<button type="button" data-object="extensionManager">管理扩展弹窗</button><button type="button" data-object="regexEditor">正则编辑弹窗</button>' : ''}
    ${page === 'settings' ? `<button type="button" data-object="${pageObjectId(page,'settingsPanels')}">设置面板</button>` : ''}
    ${page!=='worldbook' && Object.hasOwn(PAGE_TOOLBAR_LABELS,page) ? `<details open><summary>内容分组</summary><div class="subtree">
      <button type="button" data-object="${pageObjectId(page,'toolbar')}">${PAGE_TOOLBAR_LABELS[page]}</button>
    </div></details>` : ''}
  </div></details>`).join('');

const shadowOptions = '<option value="">沿用原样</option><option value="off">关闭阴影</option><option value="soft">浅阴影</option>';
export const pageAppearanceMarkup = `<div data-page-appearance hidden>
  ${pageGlassMarkup}
  <div class="composer-fields" data-page-appearance-source>
    <label class="field"><span data-page-appearance-label></span><select data-page-appearance-mode>
      <option value="">沿用共用外观</option><option value="custom">独立设置</option>
    </select></label>
    <button type="button" data-page-shared-entry hidden>
      <span class="shared-scope-icon" aria-hidden="true"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="7" y="7" width="9" height="9" rx="2"/><path d="M5 13H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v1"/></svg></span>
      <span class="shared-scope-copy"><strong data-page-shared-title></strong><span>也会影响沿用的其他页面</span></span>
      <span class="shared-scope-action">编辑</span>
    </button>
    <p class="subtle" data-page-appearance-help></p>
  </div>
  ${textFieldsMarkup(true)}${sharedTitlesMarkup}${buttonFieldsMarkup(true)}${sharedFieldsMarkup}${pagePanelMarkup}${pageImageMarkup}
  ${Object.keys(controlTypes).map(key=>`<div class="composer-fields" data-control-fields="${key}" hidden>
    ${controlFields(controlTypes[key])}<p role="status" data-page-panel-status></p>
  </div>`).join('')}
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

export function createPageAppearanceEditor(shadow,{update,cancel,updateFieldShadow,openShared}) {
  const root = shadow.querySelector('[data-page-appearance]');
  const mode = root.querySelector('[data-page-appearance-mode]');
  const label = root.querySelector('[data-page-appearance-label]');
  const help = root.querySelector('[data-page-appearance-help]');
  const sourcePane = root.querySelector('[data-page-appearance-source]');
  const sharedEntry = root.querySelector('[data-page-shared-entry]');
  const sharedTitle = root.querySelector('[data-page-shared-title]');
  sharedEntry.addEventListener('click',()=>{
    if (!sharedEntry.hidden && !sharedEntry.disabled) openShared(sharedEntry.dataset.pageSharedEntry);
  });
  const shadowPane = root.querySelector('[data-settings-field-shadow-fields]');
  const fieldShadow = shadowPane.querySelector('select');
  fieldShadow.addEventListener('change',()=>updateFieldShadow(fieldShadow.value || undefined));
  const editors = [
    ...Object.keys(controlTypes).map(key=>{
      const selector='[data-control-fields="'+key+'"]';
      return [key,selector,createPagePanelEditor(shadow,root.querySelector(selector),update)];
    }),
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
        inheritOption.textContent = info.group==='multiline'?'沿用本页输入框样式':info.group === 'deleteThemeButton' ? '沿用共用删除按钮样式' :
          info.nativeOnly ? '沿用酒馆' : '沿用共用外观';
        const sharedKey = !custom && pageSharedAppearanceKey(info.group);
        sharedEntry.hidden = !sharedKey;
        sharedEntry.disabled = !editable;
        sharedEntry.dataset.pageSharedEntry = sharedKey || '';
        if (sharedKey) sharedTitle.textContent = sharedEntryTitles[sharedKey];
        const titleFrame = '文本框指标题背后的有色框。';
        if (custom) {
          help.textContent = info.group === 'text' ? '字号和颜色可单独设定，字体仍可沿用共用字体。'
            : info.group === 'titles' ? titleFrame : '';
        } else {
          help.textContent = (info.page==='presets'&&info.group==='titles'?'柏宝箱单独设置的标题优先。':'')+(info.group === 'titles' ? titleFrame : '');
        }
        if(info.group==='tiles')help.textContent='边框粗细用于普通缩略图。选中和锁定时保留酒馆的状态标记。悬停可看名称。';
        if(info.group==='characterSwitch')help.textContent='调整左上角列表按钮和详情内的返回箭头。切到「体验」点角色查看详情，再点列表按钮返回。';
        if(info.group==='quickSwap')help.textContent='这里显示酒馆中收藏的角色。试衣间头像仅为示例，不会写进主题。';
        if(info.group==='characterRows')help.textContent='要用方形头像、名称和简介的组合，请在「角色列表排版」选择「大头像图文」。这里可以继续微调。';
        if(info.group==='personaRows')help.textContent='仅影响人设列表。名称和简介来自酒馆中的人设资料。';
        if(info.group==='tileMenu')help.textContent='悬停在缩略图上查看操作栏。删除按钮沿用共用删除样式。';
        if(info.group==='backgroundTabs')help.textContent='只调整背景页的「全局」「聊天」两个标签。切到体验可切换标签。';
        if(info.group==='radio')help.textContent='设置本页单选按钮的大小与选中颜色，具体外形由浏览器绘制。';
        if(['extensions','presets'].includes(info.page)&&info.group==='foldArrows')help.textContent='编辑时点箭头改外观。切到「体验」可以展开或收起分组。';
        if(info.group==='extensionBody')help.textContent='调整扩展分组展开后的内容区。分组标题在「酒馆原标题」里调整。';
        if(info.group==='connectionStatus')help.textContent='连接结果由酒馆决定。试衣间显示未连接，建议为两种状态选用容易区分的颜色。';
        if(info.group==='range')help.textContent='只影响本页参数滑块。轨道是滑块下方的横条。';
        if(info.group==='check')help.textContent='只影响本页复选框。设置选中底色后，勾选标记默认自动配黑色或白色。';
        if(info.group==='multiline')help.textContent='只调整本页多行文本框。未填写的属性继续使用本页输入框样式。';
        help.hidden = !help.textContent;
        mode.disabled = !editable;
        mode.value = custom ? 'custom' : '';
      }
      for (const {group,element,editor} of editors) {
        const selected = info.group === group || (info.group==='multiline'&&group==='fields') || (info.group === 'deleteThemeButton' && group === 'buttons');
        element.hidden = !custom || !selected;
        if (selected) editor.present(entry?.values,live,switched,glassActive);
      }
      return switched;
    },
    reset() { last = undefined; for (const {editor} of editors) editor.reset(); },
  };
}
