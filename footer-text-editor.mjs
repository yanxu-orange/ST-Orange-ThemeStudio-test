import {specialCaptionFields,bindSpecialCaption} from './caption-special-editor.mjs';
import {DECORATION_TEXT_MAX} from './decoration-text.mjs';
import {layerButtons} from './layer-buttons.mjs';
import {bindDecoration,typeFields,boxFields} from './decoration-text.mjs';
import {FONT_LIBRARY} from './font-library.mjs';
import {FOOTER_TEXT_DEFAULTS,FOOTER_TEXT_LIMIT,FOOTER_TEXT_NUMBERS} from './footer-text.mjs';

const select = (key,label,options)=>`<label class="field">${label}<select data-footer-text-value="${key}">${options.map(([value,text])=>`<option value="${value}">${text}</option>`).join('')}</select></label>`;
function number(key,label,unit) {
  const [min,max,step] = FOOTER_TEXT_NUMBERS[key];
  return `<label class="field">${label}<span class="composer-value"><input type="number" min="${min}" max="${max}" step="${step}" data-footer-text-value="${key}">${unit}</span></label>`;
}
const spacing='<label class="field">段前间距<span class="composer-value"><input type="number" min="0" max="60" step="1" data-footer-text-value="gapBefore">px</span></label>';
const fonts = Object.entries(FONT_LIBRARY).map(([id,font])=>[id,font.label]);
const weights = Array.from({length:9},(_,i)=>[100*(i+1),100*(i+1)]);
export const footerTextMarkup = `<div class="composer-fields" data-footer-text-fields hidden>
  <fieldset><legend>内容与管理</legend>
    <div data-footer-text-manage hidden>
      <div data-caption-input>
        <div data-content-title><span>文字内容</span>${layerButtons('footer-text')}</div>
        <textarea aria-label="文字内容" data-footer-text-value="content" rows="3" maxlength="${DECORATION_TEXT_MAX}"></textarea>
      </div>
      ${select('scope','应用于',[['both','AI 和用户'],['ai','仅 AI'],['user','仅用户']])}
      ${select('visible','显示文案',[['true','显示'],['false','隐藏']])}

    </div>
    <button type="button" data-footer-text-add>新增文案</button>
    <div class="art-layer-list" data-footer-text-list aria-label="装饰文字列表"></div>
  </fieldset>
  <div data-footer-text-style hidden>
    <fieldset><legend>尺寸</legend>
      ${select('widthMode','文案宽度',[['full','占满消息底部'],['custom','指定宽度']])}
      ${number('scaleX','文案横向缩放','倍')}
      <div data-footer-text-width hidden>${number('width','文案宽度占比','%')}</div>
    </fieldset>
    <fieldset><legend>位置</legend>
      ${number('x','文案左右移动','%')}
      ${number('y','文案上下移动','px')}
      ${spacing}
    </fieldset>
    <fieldset><legend>文字外观</legend>
      ${select('fontSource','字体',[['inherit','沿用共用外观'],['library','从字体库选择'],['mono','系统等宽字体']])}
      <p class="subtle" data-footer-font-inherit>共用字体未设置时，沿用酒馆文字字体。</p>
      <div data-footer-font-choice hidden>${select('font','选择字体',[['','选择字体'],...fonts])}</div>
      ${select('weight','字重',[['','沿用所在区域的字重'],...weights])}
      ${number('size','文案字号','px')}
      ${number('lineHeight','文案行高','倍')}
      <div class="field"><span>文案颜色</span><span class="composer-color">
        <input type="color" data-footer-text-picker aria-label="选择文案颜色">
        <input type="text" maxlength="7" data-footer-text-value="color" aria-label="文案颜色 HEX" placeholder="沿用酒馆文字颜色" spellcheck="false">
      </span></div>
      ${typeFields}
    </fieldset>
    ${boxFields}
    ${specialCaptionFields}
  </div>
  <p role="status" data-footer-text-status></p>
</div>`;

export const avatarTextMarkup = footerTextMarkup.replace(spacing,'').replace('data-footer-text-fields','data-avatar-text-fields')
  .replace('<option value="full">占满消息底部</option>','<option value="auto">自动宽度</option>')
  .replace('文案左右移动','文案横向位置').replace('文案上下移动','文案纵向位置');

export function createFooterTextEditor(document,shadow,actions,{avatar=false}={}) {
  const panel = shadow.querySelector(avatar ? '[data-avatar-text-fields]' : '[data-footer-text-fields]');
  const find = selector=>panel.querySelector(selector);
  const list = find('[data-footer-text-list]');
  const fields = [...panel.querySelectorAll('[data-footer-text-value]')];
  const picker = find('[data-footer-text-picker]');
  const status = find('[data-footer-text-status]');
  const presentSpecial=bindSpecialCaption(panel,edit);
  const presentDecoration=bindDecoration(panel,edit);
  let selected = '';

  function notify(text='') { status.textContent = text; }
  function edit(control,key,value,tracking) {
    const error = actions.edit(selected,key,value,tracking);
    control.toggleAttribute('aria-invalid',!!error);
    notify(error);
  }
  find('[data-footer-text-add]').addEventListener('click',()=>actions.add());
  find('[data-footer-text-copy]').addEventListener('click',()=>actions.copy(selected));
  find('[data-footer-text-remove]').addEventListener('click',()=>actions.remove(selected));
  for (const control of fields) for (const type of ['input','change']) {
    if (type === 'input' && control.tagName === 'SELECT') continue;
    control.addEventListener(type,()=>{
      const key = control.dataset.footerTextValue;
      if (control.validity.badInput || !control.validity.valid || control.type==='number' && !control.value) {
        actions.cancel();
        control.setAttribute('aria-invalid','true');
        notify('请输入有效的数值。');
        return;
      }
      const raw = control.value;
      const value = key === 'content' ? raw : raw === '' ? undefined : key === 'visible' ? raw==='true' :
        control.type==='number' || key==='weight' ? Number(raw) : raw;
      edit(control,key,value,type==='input');
    });
  }
  for (const type of ['input','change']) picker.addEventListener(type,()=>edit(picker,'color',picker.value,type==='input'));
  return {
    notify,
    focusContent() { find('[data-footer-text-value=content]').focus({preventScroll:true}); },
    focusCurrent(id) { ([...list.children].find(node=>node.dataset.footerEditorId===id) ?? find('[data-footer-text-add]')).focus({preventScroll:true}); },
    present(items,selectedId,editable) {
      const captions = items ?? [];
      const nodes = [...list.children];
      selected = selectedId;
      const caption = captions.find(item=>item.id === selected);
      if (nodes.length !== captions.length || nodes.some((node,index)=>node.dataset.footerEditorId !== captions[index].id)) {
        list.replaceChildren(...captions.map(item=>{
          const button = document.createElement('button');
          button.type = 'button';
          button.dataset.footerEditorId = item.id;
          button.addEventListener('click',()=>actions.select(item.id));
          return button;
        }));
      }
      [...list.children].forEach((button,index)=>{
        const item = captions[index];
        button.setAttribute('aria-pressed',String(item.id === selected));
        button.disabled = !editable;
        const title = item.name || item.content.trim().replace(/\s+/gu,' ').slice(0,30);
        const label = title || '空白文案 '+(index+1);
        if (button.textContent !== label) button.textContent = label;
      });
      const full = captions.length >= FOOTER_TEXT_LIMIT;
      find('[data-footer-text-add]').disabled = find('[data-footer-text-copy]').disabled = !editable || full;
      find('[data-footer-text-remove]').disabled = !editable;
      find('[data-footer-text-manage]').hidden = find('[data-footer-text-style]').hidden = !caption;
      if (!caption) return;
      presentSpecial(caption,editable);
      presentDecoration(caption,editable);
      const state = {gapBefore:0,...FOOTER_TEXT_DEFAULTS,...avatar && {widthMode:'auto'},...caption};
      find('[data-footer-text-width]').hidden = state.widthMode !== 'custom';
      find('[data-footer-font-choice]').hidden = state.fontSource !== 'library';
      find('[data-footer-font-inherit]').hidden = state.fontSource !== 'inherit';
      for (const control of fields) {
        control.disabled = !editable;
        if (shadow.activeElement !== control) control.value = state[control.dataset.footerTextValue] ?? '';
      }
      picker.disabled = !editable;
      picker.value = state.color ?? '#555555';
    },
    reset() {
      for (const control of [...fields,picker]) control.removeAttribute('aria-invalid');
      notify();
    },
  };
}
