import {keepWheelScrolling} from './number-entry.mjs';
import {CARD_DIMENSIONS,CHAT_WIDTH,DEFAULT_CARD_WIDTH} from './chat-layout.mjs';
import {cardAppearanceMarkup} from './card-appearance-editor.mjs';

const number = (key,label,min,max)=>`<label class="field">${label}<span class="composer-value">
  <input type="number" min="${min}" max="${max}" step="any" data-layout-value="${key}" placeholder="沿用酒馆${label}"> px
</span></label>`;
export const chatLayoutMarkup = `<div class="composer-fields" data-chat-layout hidden>
  <label class="field">聊天与输入区宽度<select data-chat-width-mode>
    <option value="native">沿用酒馆</option><option value="shared">共用最大宽度</option>
  </select></label>
  <div data-chat-width-limit hidden>${number('chatMax','共用最大宽度',CHAT_WIDTH.min,CHAT_WIDTH.max)}
    <p class="subtle">聊天区和输入区一起居中，宽度随可用空间缩小。</p>
  </div>
  <p data-layout-status role="status"></p>
</div>`;
export const cardLayoutMarkup = `<div class="composer-fields" data-card-layout hidden>
  ${cardAppearanceMarkup(`  <fieldset><legend>尺寸与排版</legend>
    <fieldset class="card-width-choices"><legend>卡片宽度</legend>
      <label><input type="radio" name="card-width" data-card-mode value="fill">铺满聊天区</label>
      <label><input type="radio" name="card-width" data-card-mode value="limit">指定最大宽度</label>
    </fieldset>
    <p data-card-stock class="subtle">消息卡片沿用酒馆原有宽度。</p>
    <div data-card-width-limit hidden>${number('max','卡片最大宽度',...CARD_DIMENSIONS.max)}</div>
    <button type="button" data-card-restore hidden>恢复酒馆卡片宽度</button>
    ${number('gap','消息间距',...CARD_DIMENSIONS.gap)}
    ${number('gutter','卡片两侧留白',...CARD_DIMENSIONS.gutter)}
    ${number('padding','内边距',...CARD_DIMENSIONS.padding)}
    ${number('footerHeight','尾部装饰区高度',...CARD_DIMENSIONS.footerHeight)}
    <label class="field">消息底栏<select data-card-footer><option value="">分行排列</option><option value="bar">统计与操作并排</option><option value="paper">紧凑统计与文字操作</option><option value="outline">统计与操作并排（带边框）</option><option value="split">统计在上，操作与翻页在下</option></select></label>
    <p class="subtle">空间不足时缩小左右内边距，为头像和正文留出空间。</p>
  </fieldset>
  <p data-layout-status role="status"></p>
`)}
</div>`;

export function createChatLayoutEditor(shadow,{update,cancel}) {
  const find = selector=>shadow.querySelector(selector);
  const chat = find('[data-chat-layout]');
  const card = find('[data-card-layout]');
  const controls = [...shadow.querySelectorAll('[data-layout-value]')];
  for(const control of controls)keepWheelScrolling(control);
  let gridGap;
  const sharedMode = find('[data-chat-width-mode]');
  const footer=card.querySelector('[data-card-footer]');
  footer.onchange=()=>edit('footerBar',footer.value==='bar'||footer.value||undefined);
  const cardModes = [...card.querySelectorAll('[data-card-mode]')];
  const restore = find('[data-card-restore]');
  function edit(key,value,tracking = false) {
    const pane = key.startsWith('chat') ? chat : card;
    const message = update(key,value,tracking);
    pane.querySelector('[data-layout-status]').textContent = message || '';
    return !!message;
  }
  sharedMode.addEventListener('change',()=>edit('chatMode',sharedMode.value));
  for (const control of cardModes) control.addEventListener('change',()=>edit('cardMode',control.value));
  restore.addEventListener('click',()=>{
    edit('cardMode',undefined);
    cardModes[0].focus({preventScroll:true});
  });
  for (const control of controls) for (const type of ['input','change']) control.addEventListener(type,()=>{
    const key = control.dataset.layoutValue;
    if (control.validity.badInput || control.value && !control.validity.valid) {
      cancel(key);
      control.closest('[data-chat-layout],[data-card-layout]').querySelector('[data-layout-status]').textContent = '数值超出可用范围。';
      control.setAttribute('aria-invalid','true');
      return;
    }
    const value = control.value === '' ? undefined : Number(control.value);
    control.toggleAttribute('aria-invalid',edit(key,value,type === 'input'));
    if(type==='change'&&key==='gap'&&value===undefined&&gridGap!==undefined)control.value=gridGap;
  });
  return {
    present(shared,layout,editable,grid) {
      gridGap=grid?.space;
      sharedMode.value = shared?.mode ?? 'native';
      sharedMode.disabled = !editable;
      find('[data-chat-width-limit]').hidden = sharedMode.value !== 'shared';
      find('[data-card-width-limit]').hidden = layout?.mode !== 'limit';
      find('[data-card-stock]').hidden = !!layout?.mode;
      restore.hidden = !layout?.mode;
      restore.disabled = !editable;
      footer.disabled=!editable;
      footer.value=layout?.footerBar===true?'bar':layout?.footerBar||'';
      for (const option of cardModes) {
        option.checked = option.value === layout?.mode;
        option.disabled = !editable;
      }
      for (const control of controls) {
        control.disabled = !editable;
        if (shadow.activeElement === control) continue;
        const key = control.dataset.layoutValue;
        if(key==='gap'&&grid){
          control.value=grid.space;
          continue;
        }
        control.value = (key === 'chatMax' ? shared?.max ?? CHAT_WIDTH.default :
          key === 'max' ? layout?.max ?? DEFAULT_CARD_WIDTH : layout?.[key]) ?? '';
      }
    },
    reset() {
      chat.querySelector('[data-layout-status]').textContent = '';
      card.querySelector('[data-layout-status]').textContent = '';
      for (const control of controls) control.removeAttribute('aria-invalid');
    },
  };
}
