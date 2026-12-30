import {gridPosition} from './grid-inspector.mjs';
import {FONT_LIBRARY} from './font-library.mjs';
import {STAT_ICON_SIZE,STAT_LIMITS} from './native-stats.mjs';

const choice = (key,label,options)=>`<label class="field" data-stat-row="${key}">${label}<select data-stat-value="${key}">${options.map(([value,text])=>`<option value="${value}">${text}</option>`).join('')}</select></label>`;
const number = (key,label)=>{
  const [min,max] = key === 'icon.size' ? STAT_ICON_SIZE : STAT_LIMITS[key.split('.').at(-1)];
  return `<label class="field">${label}<span class="composer-value"><input type="number" data-stat-value="${key}" min="${min}" max="${max}" step="any"><span>px</span></span></label>`;
};
const input = (key,label,limit)=>`<label class="field">${label}<input type="text" data-stat-value="${key}" maxlength="${limit}"></label>`;
const color = key=>`<div class="field" data-stat-row="${key}"><span>文字颜色</span><span class="composer-color"><input type="color" aria-label="选择颜色" data-stat-color="${key}"><input type="text" aria-label="颜色 HEX" data-stat-value="${key}" maxlength="7" placeholder="#RRGGBB" spellcheck="false"></span></div>`;
const fonts = [['','选择字体'],...Object.entries(FONT_LIBRARY).map(([id,{label}])=>[id,label])];
const weights = [['','酒馆默认字重'],...Array.from({length:9},(_,i)=>[(i+1)*100,(i+1)*100])];
const appearance = (key,family)=>
  choice(key+'.fontSource','字体',[['common',family],['library','从字体库选择']])+
  choice(key+'.font','选择字体',fonts)+number(key+'.size','字号')+
  choice(key+'.weight','字重',weights)+
  choice(key+'.colorSource','颜色来源',[['theme','沿用主题颜色'],['custom','自定义']])+color(key+'.color');

export const nativeStatsMarkup = `<div class="composer-fields" data-native-stats-fields hidden>
  <fieldset data-stat-scope hidden><legend>适用对象</legend>
  ${choice('scope','AI 与用户',[['common','一起设置'],['separate','分开设置']])}
  ${choice('role','正在编辑',[['ai','AI'],['user','用户']])}</fieldset>
  <div data-stat-item hidden>
  <fieldset data-stat-floor hidden><legend>显示内容</legend>${input('before','前缀',24)}${input('after','后缀',24)}</fieldset>
  <fieldset><legend>附加文字</legend>${input('prefix.text','文字内容',60)}
  <p class="subtle" data-stat-example></p>
  <div data-stat-prefix hidden>
  ${choice('prefix.source','样式来源',[['common','沿用主文字样式'],['custom','独立设置']])}
  ${number('prefix.gap','与数字的间距')}
  <div data-stat-prefix-style hidden>${appearance('prefix','沿用主文字字体')}</div></div></fieldset>
  <fieldset><legend>位置</legend>
  ${choice('region','所在区域',[['avatar','头像区'],['footer','消息底部']])}
  <p class="subtle" data-grid-hidden hidden>已在消息卡片布局中隐藏。</p>
  ${choice('align','横向对齐',[['','默认位置'],['left','靠左'],['center','居中'],['right','靠右']])}
  ${number('x','左右移动')}${number('y','上下移动')}
  </fieldset>
  <fieldset><legend>文字样式</legend>
  ${choice('appearance.source','样式来源',[['common','沿用共用外观'],['custom','独立设置']])}
  <p class="subtle">沿用共用外观时，字体取自「共用外观 → 页面外观 → 字体与颜色」。</p>
  <div data-stat-number-style hidden>${appearance('appearance','沿用共用字体')}</div>
  ${choice('icon.style','数字前的图标',[['','沿用酒馆数字前的图标'],['maiden','星形图标']])}
  <div data-stat-icon-size hidden>${number('icon.size','图标大小')}</div>
  </fieldset>
  </div><p role="status" data-stat-status></p></div>`;

export function createNativeStatsEditor(shadow,{update,selectRole}) {
  const pane = shadow.querySelector('[data-native-stats-fields]');
  const find = selector=>pane.querySelector(selector);
  const fields = [...pane.querySelectorAll('[data-stat-value]')];
  const status = find('[data-stat-status]');
  let selection,role,position;
  find('[data-stat-value=region]').insertAdjacentHTML('beforeend','<option value="unplaced" hidden disabled>待放置</option>');
  for (const field of fields) field.addEventListener('change',()=>{
    const key = field.dataset.statValue, raw = field.value;
    if (key === 'role') {selectRole(raw);return;}
    const keepEmpty = key === 'before' || key === 'after';
    const baseline = key === 'region' && !position && raw === 'avatar' ||
      /\.(?:source|fontSource)$/u.test(key) && raw === 'common';
    const value = field.validity.badInput ? NaN : baseline || raw === '' && !keepEmpty ? undefined : field.type === 'number' ? Number(raw) : raw;
    const error = update(selection,role,key,value);
    if (error && position && key==='region') field.value=position.region;
    status.textContent = error;
    field.toggleAttribute('aria-invalid',!!error);
  });
  for (const picker of pane.querySelectorAll('[data-stat-color]')) picker.addEventListener('change',()=>{
    const field = find(`[data-stat-value="${picker.dataset.statColor}"]`);
    field.value = picker.value;
    field.dispatchEvent(new shadow.ownerDocument.defaultView.Event('change',{bubbles:true}));
  });
  return {present(target,value,activeRole,editable,grid,viewRole=activeRole) {
    pane.hidden = !target;
    if (selection !== target || role !== activeRole) {
      status.textContent = '';
      for (const field of fields) field.removeAttribute('aria-invalid');
    }
    selection = target;role = activeRole;
    if (!target) return;
    position=gridPosition(grid,target,viewRole);
    const scope = target === 'scope', item = {...value?.roles?.[role]?.[target],...position};
    find('[data-stat-row=align]').hidden=!!position;
    find('[data-grid-hidden]').hidden=!position?.hidden;
    const defaults = {before:'#',after:'',region:'avatar',align:'',scope:value?.scope ?? 'common',role:role === 'user' ? 'user' : 'ai'};
    const read = path=>{
      const [key,child] = path.split('.');
      return child ? item[key]?.[child] ?? ({source:'common',fontSource:'common',colorSource:'theme'}[child] ?? '') : item[key] ?? defaults[key] ?? '';
    };
    find('[data-stat-scope]').hidden = !scope;
    find('[data-stat-row=role]').hidden = value?.scope !== 'separate';
    find('[data-stat-item]').hidden = scope;
    find('[data-stat-example]').textContent = {
      floor:'例如在 12 前加上「NO.」，显示为「NO. 12」。',
      tokens:'例如在 128 前加上「用量」，显示为「用量 128」。',
      time:'例如在耗时前加上「用时」，显示为「用时 3 秒」。'
    }[target] ?? '';
    find('[data-stat-floor]').hidden = target !== 'floor';
    find('[data-stat-prefix]').hidden = !item.prefix?.text;
    find('[data-stat-prefix-style]').hidden = item.prefix?.source !== 'custom';
    find('[data-stat-number-style]').hidden = item.appearance?.source !== 'custom';
    find('[data-stat-icon-size]').hidden = item.icon?.style !== 'maiden';
    for (const group of ['appearance','prefix']) {
      find(`[data-stat-row="${group}.font"]`).hidden = read(group+'.fontSource') !== 'library';
      find(`[data-stat-row="${group}.color"]`).hidden = read(group+'.colorSource') !== 'custom';
    }
    for (const field of fields) {
      const offset=['x','y'].includes(field.dataset.statValue);
      if(offset){
        field.max=position?1000:STAT_LIMITS[field.dataset.statValue][1];
        field.min=-field.max;
      }
      field.disabled = !editable || offset && position?.region==='unplaced';
      if (field !== shadow.activeElement || field.dataset.statValue==='region') field.value = read(field.dataset.statValue);
    }
    for (const picker of pane.querySelectorAll('[data-stat-color]')) {
      picker.disabled = !editable;
      if (picker !== shadow.activeElement) picker.value = read(picker.dataset.statColor) || '#777777';
    }
  }};
}
