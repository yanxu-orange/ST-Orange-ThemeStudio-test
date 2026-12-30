import {gridPosition} from './grid-inspector.mjs';
import {BUILTIN_ICONS} from './send-icon-assets.mjs';
import {MESSAGE_BUTTONS} from './message-buttons.mjs';

const choice = (key,label,options)=>`<label class="field" data-action-row="${key}">${label}<select name="${key}">${options.map(([value,text])=>`<option value="${value}">${text}</option>`).join('')}</select></label>`;
const number = (key,label,min,max)=>`<label class="field">${label}<span class="composer-value"><input type="number" name="${key}" min="${min}" max="${max}" step="any"><span>px</span></span></label>`;
const action = (id,title)=>`<fieldset data-action-group="${id}"><legend>${title}</legend>
  ${choice('region','所在区域',[['avatar','头像区'],['footer','消息底部']])}
  <p class="subtle" data-grid-hidden hidden>已在消息卡片布局中隐藏。</p>
  ${choice('align','快速放置',[['top','靠上'],['center','居中'],['bottom','靠下']])}
  ${number('x','左右移动',-300,300)}${number('y','上下移动',-300,300)}
  ${choice('mode','外观样式',[['native','酒馆默认'],['text','文字按钮'],['material','图标或图片按钮']])}
  <label class="field" data-action-row="text" hidden>文字<input name="text" type="text" maxlength="40"></label>
  <div data-action-row="material" hidden><div class="bar-actions"><button type="button" data-action-pick>选择素材</button><button type="button" data-action-remove hidden>移除素材</button></div><p class="subtle" data-action-asset hidden></p></div></fieldset>`;

export const messageButtonsMarkup = `<div class="composer-fields" data-message-buttons-fields hidden>
  <fieldset data-action-group="scope"><legend>设置范围</legend>
  ${choice('scope','AI 与用户',[['common','一起设置'],['separate','分开设置']])}
  ${choice('role','正在编辑',[['ai','AI'],['user','用户']])}</fieldset>
  ${Object.entries(MESSAGE_BUTTONS).map(([key,label])=>action(key,label)).join('')}
  <fieldset data-action-group="appearance"><legend>共用外观</legend>
  ${number('fontSize','字号',8,48)}${choice('colorSource','颜色来源',[['theme','沿用主题颜色'],['custom','自定义']])}
  <div class="field" data-action-row="color" hidden><span>颜色</span><span class="composer-color"><input type="color" aria-label="选择消息按钮颜色" data-action-color><input type="text" name="color" aria-label="消息按钮颜色 HEX" placeholder="#RRGGBB" maxlength="7" spellcheck="false"></span></div>
  <div class="field"><span>按钮背景色</span><span class="composer-color" data-button-fill><input type="color" aria-label="选择编辑与更多按钮背景色"><input type="text" name="background" placeholder="无底色" maxlength="7" aria-label="编辑与更多按钮背景色 HEX"></span></div></fieldset>
  <p role="status" data-action-status></p></div>`;

export function createMessageButtonsEditor(shadow,{update,choose,remove,selectRole}) {
  const pane = shadow.querySelector('[data-message-buttons-fields]');
  const groups = [...pane.querySelectorAll('fieldset')];
  const status = pane.querySelector('[data-action-status]');
  const picker = pane.querySelector('[data-action-color]');
  const fill=pane.querySelector('[data-button-fill] input[type=color]');
  const color = pane.querySelector('[name=color]');
  let activeRole, current;
  for (const group of groups) {
    const id = group.dataset.actionGroup;
    group.addEventListener('change',event=>{
      const input = event.target, key = input.name;
      if (input === fill) {
        status.textContent=update(activeRole,id,'background',fill.value);
        return;
      }
      if (input === picker) {
        color.value = picker.value;
        color.dispatchEvent(new shadow.ownerDocument.defaultView.Event('change',{bubbles:true}));
        return;
      }
      if (key === 'role') {selectRole(input.value);return;}
      if (!key) return;
      const raw = input.value;
      const result = update(activeRole,id,key,input.validity.badInput ? NaN : raw === '' ? undefined : input.type === 'number' ? Number(raw) : raw);
      if (result && key==='region') input.value=input.dataset.previous;
      status.textContent = result;
      input.toggleAttribute('aria-invalid',!!result);
    });
    const pick = group.querySelector('[data-action-pick]');
    pick?.addEventListener('click',()=>choose(activeRole,id,pick));
    group.querySelector('[data-action-remove]')?.addEventListener('click',()=>remove(activeRole,id));
  }
  return {present(show,value,role,editable,assetStatus,grid,viewRole=role) {
    if (!show || activeRole !== role || current !== value) {
      status.textContent = '';
      for (const field of pane.querySelectorAll('[aria-invalid]')) field.removeAttribute('aria-invalid');
    }
    pane.hidden = !show;
    activeRole = role;
    current = value;
    if (!show) return;
    for (const group of groups) {
      const id = group.dataset.actionGroup;
      const position=gridPosition(grid,id,viewRole);
      const item = {...value?.roles?.[role]?.[id],...position};
      const region=group.querySelector('[name=region]');
      if(region){
        if(!region.querySelector('[value=unplaced]'))region.insertAdjacentHTML('beforeend','<option value="unplaced" hidden disabled>待放置</option>');
        group.querySelector('[data-grid-hidden]').hidden=!position?.hidden;
        region.dataset.previous=item.region??'avatar';
      }
      const fallback = {scope:value?.scope ?? 'common',role:role === 'user' ? 'user' : 'ai',mode:'native',region:'avatar',align:'top',colorSource:'theme'};
      const visible = {role:value?.scope === 'separate',align:!position && item.region !== 'footer',text:item.mode === 'text',material:item.mode === 'material',color:item.colorSource === 'custom'};
      for (const row of group.querySelectorAll('[data-action-row]')) if (row.dataset.actionRow in visible) row.hidden = !visible[row.dataset.actionRow];
      for (const field of group.querySelectorAll('input,select,button')) {
        const offset=field.name==='x'||field.name==='y';
        if(offset){
          field.max=position?1000:300;
          field.min=-field.max;
        }
        field.disabled = !editable || offset && position?.region==='unplaced';
        if (field.name && (field !== shadow.activeElement || field.name==='region')) field.value = item[field.name] ?? fallback[field.name] ?? '';
      }
      const material = value?.buttons?.[role+'-'+id];
      const pick = group.querySelector('[data-action-pick]');
      if (!pick) continue;
      pick.textContent = material ? '更换素材' : '选择素材';
      group.querySelector('[data-action-remove]').hidden = !material;
      const label = group.querySelector('[data-action-asset]');
      label.hidden = !material;
      label.textContent = !material ? '' : assetStatus(material,value.images) === 'failed' ? '素材加载失败，当前显示原图标。' : material.kind === 'icon' ? BUILTIN_ICONS[material.id].name : value.images[material.id].name;
    }
    fill.value = value?.roles?.[role]?.appearance?.background ?? '#000000';
    picker.value = value?.roles?.[role]?.appearance?.color ?? '#777777';
  }};
}
