import {paperChoices,PAPER_STYLES} from './paper-texture.mjs';
import {BODY_ART_SLOTS} from './body-panel-art.mjs';
import {BODY_NUMBERS,BODY_PANEL_DEFAULTS} from './body-text.mjs';
import {FONT_LIBRARY} from './font-library.mjs';
import {numberEntry} from './number-entry.mjs';

const select = (key,label,options)=>`<label class="field">${label}<select data-body-text-value="${key}">${options.map(([value,text])=>`<option value="${value}">${text}</option>`).join('')}</select></label>`;
function number(key,label,unit='') {
  const [min,max,step] = BODY_NUMBERS[key];
  return `<label class="field">${label}<span class="composer-value"><input type="number" min="${min}" max="${max}" step="${step}"
    data-body-text-value="${key}" placeholder="沿用酒馆${label}">${unit}</span></label>`;
}
const fontOptions = Object.entries(FONT_LIBRARY).map(([id,item])=>[id,item.label]);
const surfaceColor = (group,key,label,action='')=>`<div class="field"><span>${label}${action}</span><span class="composer-color">
  <input type="color" data-body-${group}-picker="${key}" aria-label="选择${label}">
  <input type="text" maxlength="7" data-body-${group}-value="${key}" aria-label="${label} HEX" spellcheck="false">
</span></div>`;
const panelNumber = (key,label)=>`<label class="field">${label}<span class="composer-value">
  <input type="number" min="0" max="40" step="any" data-body-panel-value="${key}"> px
</span></label>`;
const percent=(group,key,label,min=0,max=100)=>`<label class="field"><span>${label}</span><span class="composer-value">
  <input type="number" min="${min}" max="${max}" step="1" data-body-${group}-value="${key}"> %
</span></label>`;
const restorePaperColor='<button type="button" data-body-paper-original hidden class="group-reset" title="重置为纸张原色" aria-label="重置为纸张原色" style="width:30px;min-width:0;padding:0;font-size:18px">↺</button>';
export const bodyTextMarkup = `<div class="composer-fields" data-body-text-fields hidden>
  <fieldset><legend>字体与字色</legend>
    ${select('fontSource','字体',[['inherit','沿用共用外观'],['library','从字体库选择']])}
    <p class="subtle" data-body-font-inherit>共用字体未设置时，沿用酒馆正文字体。</p>
    <div data-body-font-choice hidden>${select('font','选择字体',[['','选择字体'],...fontOptions])}</div>
    ${select('weightMode','字重模式',[['inherit','沿用当前'],['custom','自定义']])}
    <div data-body-weight-choice hidden>${number('weight','字重')}</div>
    ${number('size','字号','px')}
    <label class="field" data-color-source-row>文字颜色<select data-body-color-mode>
      <option value="follow">跟随当前酒馆主题</option><option value="custom">自定义</option>
    </select></label>
    <div data-body-color-slot hidden></div>
    <button type="button" data-open-ink></button>
    <label class="field" data-color-source-row>对白颜色<select data-body-dialogue-mode>
      <option value="follow">跟随当前酒馆主题</option><option value="custom">自定义</option>
    </select></label>
    <div class="field" data-body-dialogue-color hidden><span>色号</span><span class="composer-color">
      <input type="color" data-body-dialogue-picker aria-label="选择对白颜色">
      <input type="text" maxlength="7" data-body-text-value="dialogueColor" aria-label="对白颜色 HEX" placeholder="#RRGGBB" spellcheck="false">
    </span></div>
    <p class="subtle">只改酒馆识别为带引号的正文对白。</p>
  </fieldset>
  <fieldset><legend>行距与段落</legend>
    ${number('lineHeight','行高（倍）')}
    ${number('paragraphGap','段落间距','px')}<p class="subtle">段落间距也适用于末段下方。</p>
    ${select('indent','首行缩进',[['','沿用酒馆首行缩进'],['false','关闭'],['true','缩进 2 字']])}
  </fieldset>
  <fieldset><legend>宽度与缩进</legend>
    ${select('flow','正文宽度',[['','沿用酒馆正文宽度'],['wide','占满卡片']])}
    <p class="subtle">普通头像仍留在顶部，正文从头像下开始。</p>
    ${number('inset','整体缩进','px')}
    <p class="subtle"><span aria-hidden="true">→ 正文 ←　</span>两侧向内收，作用于整段文字。</p>
  </fieldset>
  <fieldset><legend>内边距</legend>
    ${number('paddingLeft','左内边距','px')}
    ${number('paddingRight','右内边距','px')}
  </fieldset>
  <fieldset><legend>左侧装饰线</legend>
    ${number('lineWidth','线条粗细','px')}
    <div class="field"><span>线条颜色</span><span class="composer-color">
      <input type="color" data-body-line-picker aria-label="选择线条颜色">
      <input type="text" maxlength="7" data-body-text-value="lineColor" aria-label="线条颜色 HEX" placeholder="#e48fa6" spellcheck="false">
    </span></div>
    <p class="subtle">线条粗细大于 0 时生效。</p>
  </fieldset>
  <fieldset><legend>正文背景卡片</legend>
    <label class="field">显示背景卡片<select data-body-panel-value="enabled">
      <option value="false">关闭</option><option value="true">开启</option>
    </select></label>
    <div data-body-panel-fields hidden>
      ${surfaceColor('panel','color','底色')}
      ${percent('panel','opacity','底色不透明度')}
      ${surfaceColor('panel','borderColor','边框颜色（四边）')}
      ${panelNumber('radius','圆角')}<p class="subtle">0 为直角。</p>
      ${panelNumber('paddingY','上下内边距')}
    </div>
    <fieldset data-body-ruling hidden><legend>正文底纹</legend>
      <label class="field">底纹类型<select data-body-paper-value="paper">
        <option value="0">方点</option><option value="1">无纹理</option><option value="2">方格纸</option><option value="3">细横线</option>
      </select></label>
    </fieldset>
    <fieldset data-body-paper hidden><legend>正文纸张</legend>
      <label class="field" style="grid-template-columns:auto minmax(0,1fr)">纸张类型<select aria-label="纸张类型" data-body-paper-value="kind"></select></label>
      <div data-body-paper-detail hidden>
        ${surfaceColor('paper','color','纸张底色',restorePaperColor)}
        ${percent('paper','opacity','底色不透明度')}
        ${percent('paper','strength','纸纹深浅')}
        ${percent('paper','scale','纹理大小',50,200)}
        <label class="field" data-paper-mark hidden><span></span><input type="checkbox" role="switch" data-body-paper-value="markEnabled"></label>
        ${percent('paper','markStrength','墨迹深浅')}
      </div>
    </fieldset>
    <div data-body-decoration-fields hidden>
      <fieldset><legend>正文图案装饰</legend>
        ${Object.entries(BODY_ART_SLOTS).map(([key,label])=>`<div class="field">
          <span>${label}</span><div class="bar-actions">
          <button type="button" data-body-art-pick="${key}">选择图片</button>
          <button type="button" data-body-art-remove="${key}" aria-label="移除${label}图片" hidden>移除图片</button></div>
        </div>`).join('')}
        <label class="field" data-body-art-shade hidden>装饰淡化<span class="composer-value">
          <input type="number" min="0" max="100" step="any" data-body-panel-value="veil"> %
        </span></label>
      </fieldset>
    </div>
    <p role="status" data-body-panel-status></p>
  </fieldset>
  <p role="status" data-body-text-status></p>
</div>`;

export function createBodyTextEditor(shadow,{update,cancel,updatePanel,cancelPanel,updateBodyFill,cancelBodyFill,updatePaper,cancelPaper,pickPanelArt,removePanelArt,readDialogueColor}) {
  const root = shadow.querySelector('[data-body-text-fields]');
  const get = selector=>root.querySelector(selector);
  const controls = [...root.querySelectorAll('[data-body-text-value]')];
  const picker = get('[data-body-line-picker]');
  const dialoguePicker = get('[data-body-dialogue-picker]');
  const dialogueMode = get('[data-body-dialogue-mode]');
  const dialogueColor = get('[data-body-dialogue-color]');
  let pendingDialogue = false;
  const dialogueField = get('[data-body-text-value="dialogueColor"]');
  const status = get('[data-body-text-status]');
  const panelFields = [...root.querySelectorAll('[data-body-panel-value]')];
  const paperFields = [...root.querySelectorAll('[data-body-paper-value]')];
  const original=get('[data-body-paper-original]');
  original.onclick=()=>{panelStatus.textContent=updatePaper('original',null,false)||''};
  const paperKind=get('[data-body-paper-value="kind"]');
  const mark=get('[data-paper-mark]');
  const markStrength=get('[data-body-paper-value="markStrength"]').closest('label');
  const panelPickers = [...root.querySelectorAll('[data-body-panel-picker]')];
  const panelStatus = get('[data-body-panel-status]');
  const paperPicker=get('[data-body-paper-picker=color]');
  for(const hex of root.querySelectorAll('[data-body-panel-value=color],[data-body-paper-value=color]')){
    hex.addEventListener('keydown',event=>{
      if(event.key==='Enter'&&!event.isComposing){event.preventDefault();hex.blur();}
    });
  }
  const fillHex=value=>/^[0-9a-f]{6}$/i.test(value)?'#'+value:value;
  const lineHeight = get('[data-body-text-value="lineHeight"]');
  const lineHeightNumber = numberEntry(lineHeight);
  const artControls = Object.keys(BODY_ART_SLOTS).map(slot=>({slot,
    pick:get('[data-body-art-pick="'+slot+'"]'),remove:get('[data-body-art-remove="'+slot+'"]'),
  }));
  for (const {slot,pick,remove} of artControls) {
    pick.setAttribute('aria-label','选择'+BODY_ART_SLOTS[slot]+'图片');
    pick.addEventListener('click',()=>pickPanelArt?.(slot,pick));
    remove.addEventListener('click',()=>removePanelArt?.(slot));
  }

  function edit(control,key,value,tracking,panel=false) {
    if (key === 'dialogueColor' && !tracking && /^#[0-9a-f]{6}$/i.test(value ?? '')) pendingDialogue = false;
    const message = (panel ? updatePanel : update)(key,value,tracking);
    if (control === lineHeight) {
      lineHeightNumber.show(message);
      return;
    }
    control.toggleAttribute('aria-invalid',!!message);
    (panel ? panelStatus : status).textContent = message || '';
  }
  for (const control of [...controls,...panelFields]) for (const type of ['input','change']) {
    if (type === 'input' && control.tagName === 'SELECT') continue;
    control.addEventListener(type,()=>{
      const panel = Object.hasOwn(control.dataset,'bodyPanelValue');
      const key = control.dataset.bodyTextValue ?? control.dataset.bodyPanelValue;
      if (control === lineHeight) {
        const error = lineHeightNumber.validationError();
        if (error) {
          if (type === 'change') {
            const attempted = control.value;
            cancel();
            if (!control.validity.badInput) control.value = attempted;
            lineHeightNumber.show(error);
          }
          return;
        }
      }
      if (control.validity.badInput || control.value && !control.validity.valid) {
        (panel ? cancelPanel : cancel)();
        (panel ? panelStatus : status).textContent = '数值超出可用范围。';
        control.setAttribute('aria-invalid','true');
        return;
      }
      const value = control.value === '' ? undefined : control.type === 'number' ? Number(control.value) :
        ['indent','enabled'].includes(key) ? control.value === 'true' : control.value;
      if (key === 'dialogueColor' && value === undefined) pendingDialogue = true;
      edit(control,key,panel&&key==='color'?fillHex(value):value,type==='input',panel);
    });
  }
  for(const control of [...paperFields,paperPicker])for(const type of ['input','change']){
    if(type==='input'&&(control.type==='checkbox'||control.tagName==='SELECT'))continue;
    control.addEventListener(type,()=>{
      const key=control.dataset.bodyPaperValue??control.dataset.bodyPaperPicker;
      const value=control.type==='number'||key==='paper'?Number(control.value):key==='markEnabled'?control.checked:control.value;
      let error='';
      if(key==='color'){
        const color=fillHex(value);
        if(/^#[0-9a-f]{6}$/i.test(color)){
          error=updateBodyFill(color.toLowerCase(),undefined,type==='input');
        }else{
          cancelBodyFill();
          error='请输入六位色号，例如 #527BC0';
        }
      }else if(control.type==='number'&&(!control.validity.valid||!control.value)){
        (key==='opacity'?cancelBodyFill:cancelPaper)();
        error='请填写 '+control.min+'–'+control.max+' 的整数。';
      }else if(key==='opacity')error=updateBodyFill(undefined,value,type==='input');
      else error=updatePaper(key,value,type==='input');
      panelStatus.textContent=error||'';
      control.toggleAttribute('aria-invalid',!!error);
    });
  }
  dialogueMode.addEventListener('change',()=>{
    if (dialogueMode.disabled) return;
    pendingDialogue = dialogueMode.value === 'custom';
    dialogueField.removeAttribute('aria-invalid');
    if (pendingDialogue) {
      dialogueColor.hidden = false;
      dialoguePicker.value = readDialogueColor?.() || '#f4a261';
    } else edit(dialogueField,'dialogueColor',undefined,false);
  });
  for (const type of ['input','change']) dialoguePicker.addEventListener(type,()=>edit(dialogueField,'dialogueColor',dialoguePicker.value,type==='input'));
  for (const type of ['input','change']) picker.addEventListener(type,()=>edit(picker,'lineColor',picker.value,type==='input'));
  for (const control of panelPickers) for (const type of ['input','change']) {
    control.addEventListener(type,()=>edit(control,control.dataset.bodyPanelPicker,control.value,type==='input',true));
  }
  return {
    present(current,panel,editable,grid) {
      const state = current ?? {};
      get('[data-body-font-choice]').hidden = state.fontSource !== 'library';
      get('[data-body-font-inherit]').hidden = state.fontSource === 'library';
      get('[data-body-weight-choice]').hidden = state.weightMode !== 'custom';
      for (const control of controls) {
        control.disabled = !editable;
        if (shadow.activeElement === control) continue;
        const key = control.dataset.bodyTextValue;
        control.value = state[key] ?? ({fontSource:'inherit',weightMode:'inherit',weight:400})[key] ?? '';
      }
      picker.value = state.lineColor ?? '#e48fa6';
      picker.disabled = !editable;
      const customDialogue = !!state.dialogueColor || pendingDialogue;
      dialogueMode.value = customDialogue ? 'custom' : 'follow';
      dialogueMode.disabled = dialoguePicker.disabled = !editable;
      dialogueColor.hidden = !customDialogue;
      dialoguePicker.value = state.dialogueColor || (customDialogue && readDialogueColor?.()) || '#f4a261';
      const panelValues = {...BODY_PANEL_DEFAULTS,...panel,enabled:!!panel?.enabled};
      get('[data-body-panel-fields]').hidden = get('[data-body-decoration-fields]').hidden = !panelValues.enabled;
      get('[data-body-ruling]').hidden = get('[data-body-paper]').hidden = !panelValues.enabled&&!grid;
      const surface=grid??panelValues,sheet=surface.bodyPaper;
      const stock=PAPER_STYLES[sheet?.kind];
      const visibleKind=sheet?.kind??'';
      if(paperKind.dataset.current!==visibleKind){
        paperKind.dataset.current=visibleKind;
        paperKind.innerHTML='<option value="">不叠加</option>'+Object.entries(paperChoices(visibleKind))
          .map(([id,label])=>'<option value="'+id+'">'+label+'</option>').join('');
      }
      get('[data-body-paper-detail]').hidden=!sheet;
      original.hidden=!sheet;
      original.disabled=!editable;
      mark.hidden=!stock?.mark;
      mark.querySelector('span').textContent=stock?.mark??'';
      markStrength.hidden=!stock?.mark||sheet?.markEnabled===false;
      markStrength.firstElementChild.textContent=visibleKind==='letter'?'墨迹深浅':'透印深浅';
      const usePanel=panelValues.enabled||!grid;
      const paperValues={kind:'',paper:surface.paper??1,markEnabled:true,markStrength:50,...sheet,
        color:usePanel?panelValues.color:grid.bodyColor,opacity:usePanel?panelValues.opacity:grid.ba};
      paperPicker.value=paperValues.color;
      paperPicker.disabled=!editable;
      for(const control of paperFields){
        control.disabled=!editable;
        const key=control.dataset.bodyPaperValue;
        if(key==='markEnabled')control.checked=paperValues[key];
        else if(control.tagName==='SELECT'||shadow.activeElement!==control)control.value=paperValues[key]??'';
      }
      for (const control of panelFields) {
        control.disabled = !editable;
        const key = control.dataset.bodyPanelValue;
        if (shadow.activeElement !== control) control.value = key === 'veil' ? panelValues.artwork?.veil ?? '' : panelValues[key];
      }
      get('[data-body-art-shade]').hidden = !Object.keys(panelValues.artwork?.slots ?? {}).length;
      for (const {slot,pick,remove} of artControls) {
        const present = !!panelValues.artwork?.slots[slot];
        pick.textContent = present ? '更换图片' : '选择图片';
        pick.setAttribute('aria-label',(present?'更换':'选择')+BODY_ART_SLOTS[slot]+'图片');
        remove.hidden = !present;
        remove.disabled = pick.disabled = !editable;
      }
      for (const control of panelPickers) {
        control.value = panelValues[control.dataset.bodyPanelPicker];
        control.disabled = !editable;
      }
    },
    resetColorSource() { pendingDialogue = false; },
    reset() {
      pendingDialogue = false;
      lineHeightNumber.show();
      for (const control of [...controls,picker,...panelFields,...panelPickers,...paperFields,paperPicker]) control.removeAttribute('aria-invalid');
      status.textContent = '';
      panelStatus.textContent = '';
    },
  };
}
