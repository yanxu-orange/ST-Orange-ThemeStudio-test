import {FONT_LIBRARY} from './font-library.mjs';
import {SHARED_TITLE_WEIGHTS} from './shared-titles.mjs';
import {nativeTitleLabel,NATIVE_TITLE_TEXT,SUBTITLE_LIMITS,SUBTITLE_TEXT_MAX,TITLE_DECORATION_DEFAULTS,
  TITLE_DECORATION_LIMITS,TITLE_DECORATION_SHAPES} from './page-head-native.mjs';

export const headGroups = Object.freeze({titleLayout:'修改排版',subtitle:'增加副标题',titleDecoration:'页面标题装饰'});
const fonts = Object.entries(FONT_LIBRARY).map(([id,font])=>`<option value="${id}">${font.label}</option>`).join('');
const weights = SHARED_TITLE_WEIGHTS.map(weight=>`<option value="${weight}">${weight}</option>`).join('');
const shapes = Object.entries(TITLE_DECORATION_SHAPES).map(([id,label])=>`<option value="${id}">${label}</option>`).join('');
const titles = Object.entries(nativeTitleLabel).map(([id,label])=>`<option value="${id}">${label}</option>`).join('');

const color = (scope,label)=>`<div class="field"><span>${label}</span><span class="composer-color">
  <input type="color" data-head-${scope}-picker aria-label="选择${label}">
  <input type="text" maxlength="7" spellcheck="false" data-head-${scope}-value="color" aria-label="${label} HEX">
</span></div>`;
const number = (scope,key,label,range,{unit='',step=1,placeholder=''}={})=>`<label class="field">${label}<span class="composer-value">
  <input type="number" min="${range[0]}" max="${range[1]}" step="${step}" placeholder="${placeholder}" data-head-${scope}-value="${key}">${unit}</span></label>`;

export const pageHeadNativeMarkup = `<div class="composer-fields" data-page-head-native hidden>
  <div data-head-layout hidden>
    <label class="field"><span data-layout-label>修改排版</span><input type="checkbox" role="switch" data-head-layout-mode></label>
    <p class="subtle" data-settings-tip hidden>版本号单独一行。窄屏下语言、账户和搜索分行显示，帮助入口保留。</p><p class="subtle" data-original-tip><span data-pc-path="调整酒馆原标题和同排控件的排列。要切换原标题和自定义标题，请到「顶部装饰区 → 标题」。">调整酒馆原生标题与同排控件的排列。标题显示方式在「新增一块顶部装饰区域」中设置。</span></p>
  </div>
  <p class="subtle" data-head-original-hidden hidden>酒馆原标题已隐藏。可在「标题显示」中选择同时显示原标题和自定义标题。</p>
  <div data-head-subtitle hidden>
    <fieldset><legend data-head-subtitle-legend>文案与标题</legend>
      <label class="field" data-head-subtitle-target-row hidden>给哪个标题加文案<select data-head-subtitle-target>${titles}</select></label>
      <label class="field"><span data-head-subtitle-copy-label>文案内容</span><textarea rows="2" maxlength="${SUBTITLE_TEXT_MAX}" data-head-subtitle-copy></textarea></label>
      <p class="subtle" data-head-subtitle-api-note hidden>各标题的文案独立，外观共用。</p>
    </fieldset>
    <fieldset><legend>字体来源</legend>
      <label class="field">字体<select data-head-subtitle-value="fontSource"><option value="">跟随本页字体</option><option value="library">从字体库选择</option></select></label>
      <label class="field" data-head-subtitle-font-row hidden>选择字体<select data-head-subtitle-value="font"><option value="">选择字体</option>${fonts}</select></label>
    </fieldset>
    <fieldset><legend>文字外观</legend>
      ${number('subtitle','size','字号',SUBTITLE_LIMITS.size,{unit:'px',placeholder:'12'})}
      ${color('subtitle','颜色')}
      ${number('subtitle','lineHeight','行高',SUBTITLE_LIMITS.lineHeight,{step:.1,placeholder:'1.3'})}
      ${number('subtitle','letterSpacing','字间距',SUBTITLE_LIMITS.letterSpacing,{unit:'px',step:.1,placeholder:'0'})}
      <label class="field">字重<select data-head-subtitle-value="weight"><option value="">沿用字体</option>${weights}</select></label>
    </fieldset>
  </div>
  <div data-head-decoration hidden>
    <label class="field">显示装饰<select data-head-decoration-mode><option value="off">关闭</option><option value="on">开启</option></select></label>
    <div data-head-decoration-extra hidden>
      <label class="field">形状<select data-head-decoration-value="shape">${shapes}</select></label>
      ${color('decoration','颜色')}
      ${number('decoration','size','大小',TITLE_DECORATION_LIMITS.size,{unit:'px',placeholder:'8'})}
      ${number('decoration','x','横向位置',TITLE_DECORATION_LIMITS.x,{unit:'px',placeholder:'0'})}
      ${number('decoration','y','纵向位置',TITLE_DECORATION_LIMITS.y,{unit:'px',placeholder:'0'})}
    </div>
  </div>
  <p role="status" data-head-status></p>
</div>`;

export function createPageHeadNativeEditor(shadow,update) {
  const root = shadow.querySelector('[data-page-head-native]');
  const find = selector=>root.querySelector(selector);
  const layout = find('[data-head-layout-mode]');
  const status = find('[data-head-status]');
  const subtitleTarget = find('[data-head-subtitle-target]');
  const copy = find('[data-head-subtitle-copy]');
  const showDecoration = find('[data-head-decoration-mode]');
  const targets = {};
  let current, record;
  const targetId = ()=>targets[current.page] ?? Object.keys(NATIVE_TITLE_TEXT[current.page])[0];
  function edit(control,group,key,value,tracking=false) {
    const message = update(group,key,value,tracking);
    control.toggleAttribute('aria-invalid',!!message);
    status.textContent = message;
  }
  layout.addEventListener('change',()=>edit(layout,'layout',null,layout.checked));
  subtitleTarget.addEventListener('change',()=>{
    if (!current || !Object.hasOwn(NATIVE_TITLE_TEXT[current.page],subtitleTarget.value)) return;
    targets[current.page] = subtitleTarget.value;
    copy.value = record?.subtitle?.texts[targetId()] ?? '';
    copy.removeAttribute('aria-invalid');
    status.textContent = '';
  });
  for(const type of ['input','change']){
    copy.addEventListener(type,()=>edit(copy,'texts',targetId(),copy.value,type==='input'));
  }
  showDecoration.addEventListener('change',()=>edit(showDecoration,'decoration','enabled',showDecoration.value === 'on'));

  const editors = ['subtitle','decoration'].map(group=>{
    const fields = [...root.querySelectorAll('[data-head-'+group+'-value]')];
    const picker = find('[data-head-'+group+'-picker]');
    const metadata = control=>control.getAttribute('data-head-'+group+'-value');
    const section = group === 'subtitle' ? 'style' : group;
    for (const control of fields) control.addEventListener('change',()=>{
      const key = metadata(control);
      const input = control.value.trim();
      const value = control.validity.badInput ? NaN : !input ? undefined : control.type === 'number' || key === 'weight' ? Number(input) : input;
      edit(control,section,key,value);
    });
    picker.addEventListener('input',()=>edit(picker,section,'color',picker.value,true));
    picker.addEventListener('change',()=>edit(picker,section,'color',picker.value));
    return {fields,picker,metadata,section};
  });

  return {
    present(info,next,enabled,primaryHidden=false) {
      const changed = info !== current;
      current = info;
      record = next;
      const decorating = !!record?.decoration?.enabled;
      find('[data-head-layout]').hidden = info.group !== 'titleLayout';
      find('[data-head-subtitle]').hidden = info.group !== 'subtitle';
      find('[data-head-decoration]').hidden = info.group !== 'titleDecoration';
      find('[data-head-original-hidden]').hidden = !primaryHidden || info.group==='titleLayout';
      find('[data-head-decoration-extra]').hidden = !decorating;
      const settings=info.page==='settings';
      find('[data-layout-label]').textContent=settings?'版本与工具分行':'修改排版';
      find('[data-settings-tip]').hidden=!settings;
      find('[data-original-tip]').hidden=settings;
      layout.checked = !!record?.modifyLayout;
      layout.disabled = !enabled;
      showDecoration.value = decorating ? 'on' : 'off';
      showDecoration.disabled = !enabled;
      if (info.group === 'subtitle') {
        const target = targetId();
        find('[data-head-subtitle-legend]').textContent = info.page === 'presets' ? '文案' : '文案与标题';
        find('[data-head-subtitle-copy-label]').textContent = '副标题文字';
        const keys=Object.keys(NATIVE_TITLE_TEXT[info.page]);
        find('[data-head-subtitle-target-row]').hidden = keys.length<2;
        for(const option of subtitleTarget.options)option.hidden=option.disabled=!keys.includes(option.value);
        find('[data-head-subtitle-api-note]').hidden = info.page !== 'connection';
        find('[data-head-subtitle-font-row]').hidden = record?.subtitle?.style?.fontSource !== 'library';
        subtitleTarget.value = target;
        subtitleTarget.disabled = copy.disabled = !enabled;
        if (changed || shadow.activeElement !== copy) copy.value = record?.subtitle?.texts[target] ?? '';
      }
      for (const {fields,picker,metadata,section} of editors) {
        const entry = section === 'style' ? record?.subtitle?.style : record?.decoration;
        const canEdit = enabled && (section === 'style' || decorating);
        picker.value = entry?.color ?? (section === 'style' ? '#000000' : TITLE_DECORATION_DEFAULTS.color);
        picker.disabled = !canEdit;
        for (const control of fields) {
          const key = metadata(control);
          control.disabled = !canEdit;
          if (changed || shadow.activeElement !== control) control.value = entry?.[key] ?? (key === 'shape' ? TITLE_DECORATION_DEFAULTS.shape : '');
        }
      }
    },
    reset() {
      current = undefined;
      for (const node of root.querySelectorAll('[aria-invalid]')) node.removeAttribute('aria-invalid');
      status.textContent = '';
    },
  };
}
