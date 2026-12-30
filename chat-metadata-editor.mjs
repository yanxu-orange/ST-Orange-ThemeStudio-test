import {gridPosition} from './grid-inspector.mjs';
import {FONT_LIBRARY} from './font-library.mjs';
import {METADATA_GROUP_WIDTH,METADATA_LAYOUTS,METADATA_LIMITS,METADATA_WIDTH,metadataArrangement,metadataItem,metadataScope} from './chat-metadata.mjs';

const defaults = {region:'header',flow:'reserve',align:'left',widthMode:'auto',fontSource:'inherit'};
const fonts = Object.entries(FONT_LIBRARY).map(([id,font])=>[id,font.label]);
const weights = Array.from({length:9},(_,i)=>[(i+1)*100,(i+1)*100]);
const options = items=>items.map(([value,label])=>`<option value="${value}">${label}</option>`).join('');
const select = (key,label,items)=>`<label class="field">${label}<select data-metadata-value="${key}">${options(items)}</select></label>`;
const number = (key,label,range,unit)=>`<label class="field">${label}<span class="composer-value"><input type="number" data-metadata-value="${key}" min="${range[0]}" max="${range[1]}" step="any"><span data-metadata-unit="${key}">${unit}</span></span></label>`;

export const metadataEditorMarkup = `
<div class="composer-fields" data-metadata-scope hidden>
  <fieldset><legend>适用对象</legend>
    ${select('mode','AI 与用户',[['common','一起设置'],['separate','分开设置']])}
    <label class="field" data-metadata-role-row>正在编辑<select data-metadata-role>${options([['ai','AI'],['user','用户']])}</select></label>
  </fieldset>
  <p role="status" data-metadata-scope-status></p>
</div>
<div class="composer-fields" data-metadata-item hidden>
  <fieldset data-metadata-prefix hidden><legend>显示内容</legend>
    <label class="field">前缀<input type="text" maxlength="40" data-metadata-value="prefix"></label>
  </fieldset>
  <fieldset data-metadata-position><legend>位置与尺寸</legend>
    <p class="subtle" data-grid-unavailable hidden></p>
    ${select('region','所在区域',[['header','头像区'],['body','正文区域顶部']])}
    <div data-metadata-independent>
      ${select('flow','文字摆放',[['reserve','占用空间'],['overlay','叠放']])}
      <p class="subtle">占用空间会推开下方内容，叠放则不会。</p>
      ${select('align','横向对齐',[['left','靠左'],['center','居中'],['right','靠右']])}
      ${number('x','左右移动',METADATA_LIMITS.x,'px')}
      ${number('y','上下移动',METADATA_LIMITS.y,'px')}
      ${select('widthMode','文字宽度',[['auto','自动'],['manual','自定义']])}
      <div data-metadata-width hidden>${number('width','宽度',METADATA_WIDTH.percent,'%')}</div>
    </div>
    <p class="subtle" data-metadata-group-position hidden></p>
    <button type="button" data-grid-metadata-launch hidden>消息卡片布局</button>
  </fieldset>
  <fieldset><legend>文字样式</legend>
    ${select('fontSource','字体',[['inherit','沿用共用字体'],['library','从字体库选择']])}
    <div data-metadata-font hidden>${select('font','选择字体',[['','选择字体'],...fonts])}</div>
    ${number('size','字号',METADATA_LIMITS.size,'px')}
    <div class="field"><span>颜色</span><span class="composer-color">
      <input type="color" data-metadata-picker aria-label="选择文字颜色">
      <input type="text" data-metadata-value="color" aria-label="文字颜色 HEX" maxlength="7" spellcheck="false" placeholder="跟随配色">
    </span></div>
    ${select('weight','字重',[['','默认字重'],...weights])}
  </fieldset>
  <p role="status" data-metadata-status></p>
</div>
<div class="composer-fields" data-metadata-layout hidden>
  <div data-metadata-grid-plan hidden>
    <p class="subtle">在「消息卡片布局 → 排格子」中排列名字与时间。</p>
    <button type="button" data-grid-metadata-launch>消息卡片布局</button>
  </div>
  <fieldset><legend>文字排列</legend>
    ${select('arrangement','排列方式',Object.entries(METADATA_LAYOUTS))}
    <div data-metadata-arrangement-options hidden>
      <label class="field" data-metadata-group-caption>和名字、时间一起排列的装饰文字<select data-metadata-value="captionId"></select></label>
      <div data-metadata-row-position hidden>${select('belowAvatar','名字与时间位置',[['custom','自定义位置'],['below','接在铺满头像下方']])}</div>
      ${number('maxWidth','最大宽度',METADATA_GROUP_WIDTH,'px')}
    </div>
  </fieldset>
  <p role="status" data-metadata-layout-status></p>
</div>`;

export function createMetadataEditor(shadow,{update,updateLayout,setRole,setMode,readColor,readSize}) {
  const scope = shadow.querySelector('[data-metadata-scope]'), item = shadow.querySelector('[data-metadata-item]');
  const plan = shadow.querySelector('[data-metadata-layout]');
  const mode = scope.querySelector('[data-metadata-value=mode]'), role = scope.querySelector('[data-metadata-role]');
  const fields = [...item.querySelectorAll('[data-metadata-value]')], picker = item.querySelector('[data-metadata-picker]');
  const limit = item.querySelector('[data-metadata-value=width]'), status = item.querySelector('[data-metadata-status]');
  const modeStatus = scope.querySelector('[data-metadata-scope-status]');
  const layoutStatus = plan.querySelector('[data-metadata-layout-status]');
  const layoutFields = [...plan.querySelectorAll('[data-metadata-value]')];
  const captionSelect = plan.querySelector('[data-metadata-value=captionId]');
  const fieldFor=id=>item.querySelector('[data-metadata-value="'+id+'"]');
  const region=fieldFor('region'),size=fieldFor('size');
  const launches=shadow.querySelectorAll('[data-grid-metadata-launch]');
  for(const button of launches)button.onclick=()=>shadow.querySelector('[data-message-launch]').click();
  let savedMode = 'common';
  mode.addEventListener('change',()=>{
    const error = setMode(mode.value);
    modeStatus.textContent = error ?? '';
    if (error) mode.value = savedMode;
  });
  role.addEventListener('change',()=>setRole(role.value));
  function apply(control,key,value,tracking=false) {
    const error = update(key,value,tracking);
    status.textContent = error;
    control.toggleAttribute('aria-invalid',!!error);
  }
  for (const field of fields) {
    const key = field.dataset.metadataValue;
    field.addEventListener('change',()=>{
      const raw = key === 'prefix' ? field.value : field.value.trim();
      const value = field.validity.badInput ? NaN : raw === '' ? undefined : field.type === 'number' || key === 'weight' ? Number(raw) : raw;
      apply(field,key,value);
    });
  }
  for (const event of ['input','change']) picker.addEventListener(event,()=>apply(picker,'color',picker.value,event === 'input'));
  for (const field of layoutFields) field.addEventListener('change',()=>{
    const source = field.dataset.metadataValue, key = source === 'arrangement' ? 'mode' : source;
    const value = field.validity.badInput ? NaN : field.value === '' ? undefined : field.type === 'number' ? Number(field.value) :
      key === 'belowAvatar' ? field.value === 'below' : field.value;
    const error = updateLayout(key,value);
    layoutStatus.textContent = error;
    field.toggleAttribute('aria-invalid',!!error);
  });
  return {
    present(selection,settings,actor,editable,scaled,captions,grid) {
      scope.hidden = selection !== 'metadataScope';
      item.hidden = !['metadataName','metadataTime'].includes(selection);
      plan.hidden = selection !== 'metadataLayout';
      if (!scope.hidden) {
        savedMode = mode.value = settings?.mode ?? 'common';
        role.value = actor;
        mode.disabled = role.disabled = !editable;
        scope.querySelector('[data-metadata-role-row]').hidden = mode.value !== 'separate';
      }
      for(const button of launches)button.disabled=!editable;
      plan.querySelector('[data-metadata-grid-plan]').hidden=!grid;
      plan.querySelector('fieldset').hidden=!!grid;
      if (!plan.hidden && !grid) {
        const layout = metadataScope(settings,actor)?.layout ?? {};
        const visible = (captions ?? []).filter(item=>item.visible !== false && item.content.trim() &&
          (!item.scope || item.scope === 'both' || item.scope === actor));
        const choices = [['','仅名字和时间'],...visible.map(item=>[item.id,item.content.trim().replace(/\s+/gu,' ').slice(0,30)])];
        if (layout.captionId && !visible.some(item=>item.id === layout.captionId)) choices.push([layout.captionId,'所选文案当前不可用']);
        plan.querySelector('[data-metadata-group-caption]').hidden = choices.length < 2;
        plan.querySelector('[data-metadata-arrangement-options]').hidden = !layout.mode || layout.mode === 'free';
        plan.querySelector('[data-metadata-row-position]').hidden = layout.mode !== 'row';
        if (captionSelect.options.length !== choices.length || choices.some(([key,label],index)=>
          captionSelect.options[index].value !== key || captionSelect.options[index].textContent !== label)) {
          const document = captionSelect.ownerDocument;
          captionSelect.replaceChildren(...choices.map(([key,label])=>{
            const option = document.createElement('option');option.value = key;option.textContent = label;return option;
          }));
        }
        const shown = {arrangement:layout.mode ?? 'free',captionId:layout.captionId ?? '',belowAvatar:layout.belowAvatar ? 'below' : 'custom',maxWidth:layout.maxWidth ?? ''};
        for (const field of layoutFields) {
          field.disabled = !editable;
          if (field !== shadow.activeElement) field.value = shown[field.dataset.metadataValue];
        }
      }
      if (item.hidden) return;
      const key = selection === 'metadataName' ? 'name' : 'time';
      const position=gridPosition(grid,key==='name'?'name':'timestamp',actor);
      const values = position ? {...metadataItem(settings,actor,key),...position,size:grid[key+'FS']} : metadataItem(settings,actor,key) ?? {};
      if(region.options[0].value!==(grid?'avatar':'header')){
        region.innerHTML=options(grid?[['avatar','头像区'],['footer','消息底部'],['unplaced','未放置']]:[['header','头像区'],['body','正文区域顶部']]);
        if(grid)region.lastElementChild.disabled=true;
      }
      const unavailable=item.querySelector('[data-grid-unavailable]');
      unavailable.hidden=!position||!position.hidden&&position.region!=='unplaced';
      unavailable.textContent=position?.hidden?'已隐藏，可在「消息卡片布局」中开启。':'请选择所在区域。';
      item.querySelector('[data-grid-metadata-launch]').hidden=!grid;
      item.querySelector('[data-metadata-position] legend').firstChild.nodeValue=grid?'位置':'位置与尺寸';
      region.closest('label').hidden=!!position?.hidden;
      for(const id of ['align','flow','widthMode'])fieldFor(id).closest('label').hidden=!!grid;
      item.querySelector('[data-metadata-independent] .subtle').hidden=!!grid;
      for(const id of ['x','y','size']){
        const field=fieldFor(id);
        [field.min,field.max]=grid?id==='size'?[0,64]:[-1000,1000]:METADATA_LIMITS[id];
      }
      size.closest('label').firstChild.nodeValue=grid?'字号（共用）':'字号';

      const layout = metadataArrangement(settings,actor);
      const grouped = !grid && !!layout && values.region !== 'body';
      const independent = item.querySelector('[data-metadata-independent]');
      independent.hidden = grid?!unavailable.hidden:grouped && key === 'time';
      const groupHelp = item.querySelector('[data-metadata-group-position]');
      groupHelp.hidden = !grouped;
      groupHelp.textContent = key === 'name' ? '这里的位置与尺寸设置会调整整组。' :
        metadataItem(settings,actor,'name')?.region === 'body'
          ? '时间随整组排列。把「名字」放回头像区后，可在名字设置中移动整组。'
          : '时间随整组排列。到「名字」的位置与尺寸设置移动整组。';
      item.querySelector('[data-metadata-prefix]').hidden = !!grid || key !== 'name';
      item.querySelector('[data-metadata-width]').hidden = !!grid || values.widthMode !== 'manual';
      item.querySelector('[data-metadata-font]').hidden = values.fontSource !== 'library';
      item.querySelector('[data-metadata-unit=width]').textContent = scaled ? 'px' : '%';
      [limit.min,limit.max] = METADATA_WIDTH[scaled ? 'px' : 'percent'];
      for (const field of fields) {
        const id = field.dataset.metadataValue;
        field.disabled = !editable || independent.hidden && independent.contains(field);
        if (field !== shadow.activeElement) field.value = values[id] ?? defaults[id] ?? '';
        if (id === 'size') field.placeholder = readSize(key,actor) || '沿用酒馆字号';
      }
      picker.disabled = !editable;
      picker.value = values.color ?? readColor(key,actor) ?? '#555555';
    },
    reset() { modeStatus.textContent = status.textContent = layoutStatus.textContent = '';for (const node of [...fields,...layoutFields,picker]) node.removeAttribute('aria-invalid'); },
  };
}
