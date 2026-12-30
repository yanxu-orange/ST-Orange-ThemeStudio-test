import {linkFill} from './palette-fill.mjs';
import {edgingMarkup,createEdgingEditor} from './card-edging-editor.mjs';
import {CARD_EDGES} from './card-appearance.mjs';
import {localMaterialMarkup} from './glass-editor.mjs';
import {resolveSendMaterial} from './glass-material.mjs';

const select = (key,label,options)=>`<label class="field">${label}<select data-card-look="${key}">${options.map(([value,text])=>`<option value="${value}">${text}</option>`).join('')}</select></label>`;
const number = (key,label,max,unit,hint='')=>`<label class="field">${label}${hint}<span class="composer-value"><input
  type="number" min="0" max="${max}" step="any" data-card-look="${key}" placeholder="沿用酒馆${label}"> ${unit}</span></label>`;
const color = (key,label)=>`<div class="field"><span>${label}</span><span class="composer-color">
  <input type="color" data-card-picker="${key}" aria-label="选择${label}">
  <input type="text" maxlength="7" data-card-look="${key}" aria-label="${label} HEX" placeholder="沿用酒馆${label}" spellcheck="false">
</span></div>`;
const edges = {top:'上边',right:'右边',bottom:'下边',left:'左边'};

export const cardAppearanceMarkup = layout=>`<div data-card-appearance>
  <p class="subtle">改的是头像和正文背后的整张消息卡片。只改正文底色，<span data-pc-path="请到「正文排版」">请到「正文」</span>。</p>
  ${edgingMarkup}
  <fieldset><legend>基础外观</legend>
    <div data-card-base>
    ${color('baseColor','底色')}${number('baseOpacity','不透明度',100,'%')}
    <p class="subtle" data-card-base-note hidden>设置底色后可调整不透明度。</p>
  </div>
    <div data-card-material-guide hidden>
      <p class="subtle"></p>
      <button type="button"></button>
    </div>
    <div data-card-plain-edge>
    ${number('radius','圆角',40,'px','（0–40）')}
    ${select('borderRange','边框范围',[['','沿用酒馆边框范围'],['off','关闭'],['all','四周'],['sides','指定边']])}
    <div data-card-border-details hidden>
      <div class="card-border-edges" data-card-border-edges hidden>${CARD_EDGES.map(edge=>`<label>
        <input type="checkbox" data-card-edge="${edge}">${edges[edge]}</label>`).join('')}</div>
      ${select('borderSource','颜色来源',[['default','默认半透明白'],['custom','自定义颜色']])}
      <div data-card-custom-border hidden>${color('borderColor','边框颜色')}</div>
      ${number('borderWidth','边框粗细',12,'px')}
      ${select('borderStyle','边框线型',[['solid','实线'],['dashed','虚线'],['dotted','点线']])}
    </div>
    </div>
  </fieldset>
  ${layout}
  ${localMaterialMarkup('card','卡片材质',`
    ${select('shadow','阴影',[['','沿用酒馆阴影'],['true','显示'],['false','隐藏']])}
    ${color('accent','强调颜色')}
    <p class="subtle">影响正文引用块的边线与浅底。</p>
  `)}
  <p role="status" data-card-look-status></p>
</div>`;

export function createCardAppearanceEditor(shadow,{update,cancel}) {
  const root = shadow.querySelector('[data-card-appearance]');
  const edging=createEdgingEditor(root,(v,tracking)=>update('edging',v,tracking));
  const find = selector=>root.querySelector(selector);
  const fields = [...root.querySelectorAll('[data-card-look]')];
  const pickers = [...root.querySelectorAll('[data-card-picker]')];
  linkFill(find('[data-card-picker=baseColor]'),find('[data-card-look=baseOpacity]'),
    (color,alpha,tracking)=>update('baseColor',color,tracking,alpha));
  const edgeFields = [...root.querySelectorAll('[data-card-edge]')];
  const status = find('[data-card-look-status]');
  const guide = find('[data-card-material-guide]');
  const jump = guide.querySelector('button');
  let target;
  jump.addEventListener('click',()=>{
    // Focus the row without opening the phone keyboard or editing the number.
    const row = target.closest('.field');
    row.tabIndex = -1;
    row.focus({preventScroll:true});
    row.scrollIntoView({block:'center',inline:'nearest'});
  });
  function edit(control,key,value,tracking) {
    const message = update(key,value,tracking);
    control.toggleAttribute('aria-invalid',!!message);
    status.textContent = message || '';
  }
  for (const control of fields) for (const type of ['input','change']) {
    if (type === 'input' && control.tagName === 'SELECT') continue;
    control.addEventListener(type,()=>{
      if (control.validity.badInput || control.value && !control.validity.valid) {
        cancel();
        control.setAttribute('aria-invalid','true');
        status.textContent = '数值超出可用范围。';
        return;
      }
      const key = control.dataset.cardLook;
      const value = control.value === '' ? undefined : control.type === 'number' ? Number(control.value)
        : key === 'shadow' ? control.value === 'true' : control.value;
      edit(control,key,value,type === 'input');
    });
  }
  for (const control of pickers) for (const type of ['input','change']) {
    control.addEventListener(type,()=>edit(control,control.dataset.cardPicker,control.value,type==='input'));
  }
  for (const control of edgeFields) control.addEventListener('change',()=>edit(control,'borderEdges',
    edgeFields.filter(field=>field.checked).map(field=>field.dataset.cardEdge),false));
  return {
    present(current,shared,editable) {
      const state = current ?? {};
      edging(state.edging,editable);
      find('[data-card-plain-edge]').hidden=!!state.edging;
      const material = resolveSendMaterial(state.material,shared);
      const usesMaterial = !!material && material.type !== 'none';
      find('[data-card-base]').hidden = usesMaterial;
      guide.hidden = !usesMaterial;
      if (usesMaterial) {
        const paper = material.type === 'paper';
        const name = paper ? '纸张' : '玻璃';
        const follows = state.material.source === 'shared';
        guide.querySelector('p').textContent = follows
          ? '底色和不透明度沿用共用外观的'+name+'。只改消息卡片，请在「卡片材质」中选择「'+name+'」。'
          : '卡片底色和不透明度由'+name+'控制。';
        jump.textContent = follows ? '前往卡片材质' : '调整'+name+'不透明度';
        jump.disabled = !editable;
        target = find(follows ? '[data-card-material-mode]' : paper ? '[data-paper-value=opacity]' : '[data-glass-value=opacity]');
      }
      const note=find('[data-card-base-note]');
      note.hidden=false;
      note.textContent=state.base?.color?'不透明度只影响卡片底色。':'设置底色后可调整不透明度。';
      const border = state.border ?? {};
      find('[data-card-border-details]').hidden = !['all','sides'].includes(border.range);
      find('[data-card-border-edges]').hidden = border.range !== 'sides';
      find('[data-card-custom-border]').hidden = border.source !== 'custom';
      const values = {radius:state.radius,baseColor:state.base?.color,baseOpacity:state.base?.opacity,
        borderRange:border.range,borderSource:border.source ?? 'default',borderColor:border.color,borderWidth:border.width,
        borderStyle:border.style ?? 'solid',accent:state.accent,shadow:state.shadow};
      for (const control of fields) {
        const key = control.dataset.cardLook;
        control.disabled = !editable || key === 'baseOpacity' && !state.base?.color;
        if (shadow.activeElement === control) continue;
        control.value = values[key] ?? '';
        if (key === 'borderWidth') control.placeholder = '1';
        if (key === 'baseOpacity') control.placeholder = '100';
      }
      for (const control of pickers) {
        control.value = values[control.dataset.cardPicker] ?? '#ffffff';
        control.disabled = !editable;
      }
      for (const control of edgeFields) {
        control.checked = (border.edges ?? CARD_EDGES).includes(control.dataset.cardEdge);
        control.disabled = !editable;
      }
    },
    reset() {
      status.textContent = '';
      for (const control of [...fields,...pickers]) control.removeAttribute('aria-invalid');
    },
  };
}
