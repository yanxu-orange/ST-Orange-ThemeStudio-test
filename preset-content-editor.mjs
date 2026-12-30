import {layouts,composeLayout} from './preset-layouts.mjs';
import {controlFields} from './drawer-control-fields.mjs';
import {metricInputs,rowMetrics} from './control-metrics.mjs';
import {createPagePanelEditor,panelFields,color} from './page-surfaces-editor.mjs';

import {followsSharedControl,presetControls,presetPinLabels,presetSwitchFields} from './preset-content.mjs';
export const presetContentGroups = {
  ...Object.fromEntries(Object.entries(presetControls).map(([key,{name}])=>[key,{name,section:key.startsWith('bai')?'柏宝箱':'页面基础'}])),
  presetPin:{name:'固定面板图标 · 预设、世界书、角色',section:'页面基础'},
  presetSwitch:{name:'提示词开关',section:'内容分组'},
  presetSlider:{name:'“单击滑块以手动输入值”的位置',section:'页面基础'},
  presetEntry:{name:'提示词条目外观',section:'内容分组'},
};
export const baiPresetLinks = {
  titles:'<span data-pc-path="分组标题 · 酒馆原标题 → 文字与背景">分组标题 · 标题文字与背景</span>',
  panel:'<span data-pc-path="分组边线 · 页面背景与材质">分组边线 · 页面背景</span>',
  fields:'分组内部底色 · 输入框与下拉框',
  text:'分组状态文字和强调颜色 · 字体与文字颜色',
  presetEntry:'分组里的单条提示词 · 提示词条目外观',
};
// The global library files prompts for later use. It has no power control.
const visibleControlFields=(key,colors,sizes)=>key==='baiLibrary'?{
  colors:Object.fromEntries(Object.entries(colors).filter(([name])=>name!=='on'&&name!=='off')),
  sizes:Object.fromEntries(Object.entries(sizes).filter(([name])=>name!=='iconSize')),
}:{colors,sizes};
// The former quick-layout choices change only the group, never the palette or prompt entries.
const baiTemplates=['左侧线','圆角信纸','直角细框','细线分隔'];
const baiTemplateMarkup=`<fieldset><legend>分组样式</legend>
  <div style="clear:both;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px">
    ${baiTemplates.map((label,i)=>`<button type="button" data-bai-template="${i+1}">${label}</button>`).join('')}
  </div>
</fieldset>`;
export const presetContentMarkup = `<div class="composer-fields" data-preset-content hidden>
  <div data-bai-preview hidden></div>
  ${Object.entries(presetControls).map(([key,{name,colors,sizes}])=>`<div data-preset-content-pane="${key}" hidden>
    <p class="subtle">${['range','check'].includes(key)?'留空沿用共用外观。':key.startsWith('bai')?'只改'+name+'，留空沿用预设页样式。实际效果需要安装柏宝箱。':'只影响预设页的'+name+'。留空时沿用原有样式。'}</p>
    ${key==='baiGroup'?baiTemplateMarkup:''}
    ${controlFields(visibleControlFields(key,colors,sizes))}
    <button type="button" data-reset-preset>重置${name}外观</button><p role="status" data-page-panel-status></p>
  </div>`).join('')}
  <div data-preset-content-pane="presetPin" hidden>
    <p class="subtle">预设、世界书、角色共用图标，固定状态各自保留。未选图片的状态保留酒馆原样。</p>
    ${Object.entries(presetPinLabels).map(([key,label])=>`<fieldset><legend>${label}</legend>
      <p class="subtle" style="overflow-wrap:anywhere" data-pin-name="${key}"></p>
      <div class="bar-actions"><button type="button" data-pick-pin="${key}">选择图片</button><button type="button" data-clear-pin="${key}">恢复原样</button></div>
    </fieldset>`).join('')}
  </div>
  <div data-preset-content-pane="presetSwitch" hidden>
    <label class="field">开关样式<select data-preset-switch-style>
      <option value="">原样</option><option value="round">滑块</option><option value="square">滑块 · 直角轨道</option>
    </select></label>
    <div data-preset-switch-custom hidden>
      <p class="subtle">用于提示词条目以及柏宝箱分组的开关。柏宝箱已单独设置的启用、停用颜色优先。</p>
      ${controlFields(presetSwitchFields)}<p role="status" data-page-panel-status></p>
    </div>
  </div>
  <div data-preset-content-pane="presetSlider"  hidden>
    <label class="field">显示位置<select data-preset-slider>
      <option value="native">酒馆默认位置</option><option value="flow">随页面内容排列</option>
    </select></label>
  </div>
  <div data-preset-content-pane="presetEntry" hidden>
    <label class="field">条目外观与排版<select data-preset-entry-source>
      <option value="">沿用酒馆样式</option>
      <option value="page">沿用本页背景与边框</option><option value="custom">独立设置</option>
    </select></label>
    <p class="subtle" data-preset-entry-follow>沿用「<span data-pc-path="页面基础 → 页面背景与材质">页面基础 → 页面背景与材质</span>」生效的底色、边框和圆角。</p>
    ${panelFields(color('fadeTo','渐变结束色')+color('color','条目文字颜色')+color('iconColor','名称前图标')+color('tokenColor','用量数字')+color('hoverBackground','悬停底色'),`<fieldset><legend>尺寸与排版</legend>${metricInputs('data-page-panel-value',rowMetrics,Object.keys(rowMetrics))}</fieldset>`)}
  </div>
  <div data-bai-links hidden>
    <p class="subtle">以下入口会修改整个预设页的默认样式。</p>
    <div class="art-layer-list">${Object.entries(baiPresetLinks).map(([group,label])=>
      `<button type="button" data-bai-preset-jump="${group}">${label}</button>`).join('')}</div>
  </div>
  <p role="status" data-preset-content-status></p>
</div>`;

export function createPresetContentEditor(shadow,{update,jump,choosePin}) {
  const root = shadow.querySelector('[data-preset-content]');
  const find = selector=>root.querySelector(selector);
  const slider = find('[data-preset-slider]'), source = find('[data-preset-entry-source]');
  const status = find('[data-preset-content-status]');
  const switchStyle=find('[data-preset-switch-style]'), switchCustom=find('[data-preset-switch-custom]');
  const switchEditor=createPagePanelEditor(shadow,switchCustom,(key,value,tracking)=>update('switchStyle',key,value,tracking));
  for(const state of Object.keys(presetPinLabels)){
    const pick=find('[data-pick-pin='+state+']'), clear=find('[data-clear-pin='+state+']');
    pick.addEventListener('click',()=>choosePin(pick,state));
    clear.addEventListener('click',()=>{
      status.textContent=update('images',state,undefined,false);
      if(!status.textContent)pick.focus({preventScroll:true});
    });
  }
  const templates=root.querySelectorAll('[data-bai-template]');
  let currentGroup;
  for(const button of templates)button.addEventListener('click',()=>{
    const template=layouts.baiGroup[Number(button.dataset.baiTemplate)][1];
    const next=composeLayout({baiGroup:currentGroup},{baiGroup:template},false);
    status.textContent=update('baiGroup','template',next.baiGroup,false);
  });
  const controls={};
  for(const group of Object.keys(presetControls)){
    const pane=find('[data-preset-content-pane="'+group+'"]');
    const reset=pane.querySelector('[data-reset-preset]');
    const editor=createPagePanelEditor(shadow,pane,(key,value,tracking)=>update(group,key,value,tracking));
    reset.addEventListener('click',()=>{update(group,'reset');editor.reset();});
    controls[group]={editor,reset,pane};
  }
  const panel = createPagePanelEditor(shadow,find('[data-preset-content-pane=presetEntry]'),(...args)=>update('entry',...args));
  function choose(control,group,key) {
    control.addEventListener('change',()=>{
      const message = update(group,key,control.value,false);
      status.textContent = message;
      control.toggleAttribute('aria-invalid',!!message);
    });
  }
  choose(slider,'slider','mode');
  choose(source,'entry','source');
  choose(switchStyle,'switchStyle','shape');
  for (const button of root.querySelectorAll('[data-bai-preset-jump]'))
    button.addEventListener('click',()=>jump(button.dataset.baiPresetJump));
  return {
    present(group,value,editable) {
      for (const pane of root.querySelectorAll('[data-preset-content-pane]')) pane.hidden = pane.dataset.presetContentPane !== group;
      find('[data-bai-preview]').hidden=find('[data-bai-links]').hidden=!['baiGroup','baiLibrary'].includes(group);
      if(group==='baiGroup'){
        currentGroup=value?.baiGroup;
        for(const button of templates){
          button.disabled=!editable;
          const shape=layouts.baiGroup[Number(button.dataset.baiTemplate)][1];
          const matches=!!currentGroup && !!currentGroup.divider===!!shape.divider &&
            Object.entries(shape).every(([k,v])=>Object.hasOwn(presetControls.baiGroup.colors,k)||currentGroup[k]===v);
          button.setAttribute('aria-pressed',String(matches));
        }
      }
      if(controls[group]){
        if(group==='range'||group==='check'){
          const follows=followsSharedControl(value,group);
          const {pane}=controls[group];
          pane.querySelector('.subtle').textContent=follows?'留空沿用共用外观。':'旧版独立设置。重置本组后沿用共用外观。';
          for(const field of pane.querySelectorAll('[data-page-panel-value]'))
            field.placeholder=follows?'沿用共用外观':'沿用酒馆';
        }
        controls[group].editor.present(value?.[group],editable,false,false);
        controls[group].reset.disabled=!editable||!value?.[group];
      } else if (group === 'presetPin') {
        for(const state of Object.keys(presetPinLabels)){
          const image=value?.images?.[state];
          find('[data-pin-name='+state+']').textContent=image?.name??'酒馆原图标';
          const pick=find('[data-pick-pin='+state+']');
          pick.disabled=!editable;
          pick.textContent=image?'更换图片':'选择图片';
          const clear=find('[data-clear-pin='+state+']');
          clear.hidden=!image;
          clear.disabled=!editable;
        }
      } else if (group === 'presetSwitch') {
        switchStyle.value=value?.switchStyle?.shape??'';
        switchStyle.disabled=!editable;
        switchCustom.hidden=!value?.switchStyle;
        switchEditor.present(value?.switchStyle,editable,false,false);
      } else if (group === 'presetSlider') {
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
      for(const {editor} of Object.values(controls))editor.reset();
      panel.reset();
      switchStyle.removeAttribute('aria-invalid');
      switchEditor.reset();
    },
  };
}
