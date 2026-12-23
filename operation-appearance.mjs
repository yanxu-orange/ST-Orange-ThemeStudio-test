import {samplePicker} from './popup-fitting.mjs';
import {usableButtonSuffix as usable} from './shared-buttons.mjs';
import {TAVERN_PLAIN_POPUP} from './tavern-page-roots.mjs';

// These settings paint native UI only. They never trigger extension actions or change notification behavior.
const colorPattern = /^#[0-9a-f]{6}$/iu;
const limited = max=>value=>Number.isFinite(value) && value >= 0 && value <= max;
export const operationDefaults = {
  commonPopup:{background:'#ffffff',text:'#30354a',border:'#d6d9e7',radius:12,backdrop:'#232634',backdropOpacity:32,
    primary:'#635298',buttonBackground:'#f0edf9',buttonText:'#423b60',fieldBackground:'#f6f6fb',fieldText:'#30354a'},
  extensionManager:{background:'#ffffff',text:'#344567',border:'#ccd5e8',radius:8,backdrop:'#354561',backdropOpacity:32,
    cardBackground:'#ffffff',cardBorder:'#c5cee2',cardRadius:10,buttonColor:'#72809a',buttonBackground:'#f4f5fb',
    buttonSelected:'#e2e9f9',checked:'#7489b7',closeBackground:'#657aa5'},
  regexEditor:{background:'#ffffff',text:'#344567',border:'#ccd5e8',radius:8,backdrop:'#354561',backdropOpacity:32,
    fieldBackground:'#f7f9fc',fieldText:'#344567',fieldBorder:'#b9c6dc',fieldFocus:'#536c9a',checked:'#647aa6',
    buttonText:'#344567',buttonBackground:'#f2f5fb',buttonHover:'#e7edf9',buttonSelected:'#ccd9f0',saveBackground:'#657aa5'},
  operationNotices:{background:'#ffffff',text:'#344567',border:'#d4dced',radius:4,info:'#788bb7',success:'#6b977d',warning:'#b39762',error:'#b57780'},
};
const groups = {
  commonPopup:[
    ['弹窗',[['background','底色'],['text','文字颜色'],['border','边框颜色'],['radius','圆角',32]]],
    ['操作按钮',[['primary','确认按钮底色'],['buttonBackground','其他按钮底色'],['buttonText','其他按钮文字']]],
    ['输入与选择',[['fieldBackground','输入框底色'],['fieldText','输入框文字']]],
    ['背景遮罩',[['backdrop','遮罩颜色'],['backdropOpacity','不透明度',100,'%']]],
  ],
  extensionManager:[
    ['弹窗',[['background','底色'],['text','文字颜色'],['border','边框颜色'],['radius','圆角',32],['backdrop','遮罩颜色'],['backdropOpacity','遮罩不透明度',100,'%']]],
    ['扩展列表',[['cardBackground','列表卡片底色'],['cardBorder','列表卡片边框'],['cardRadius','列表卡片圆角',32],['checked','勾选颜色']]],
    ['操作按钮',[['buttonColor','图标颜色'],['buttonBackground','按钮底色'],['buttonSelected','悬停与选中底色'],['closeBackground','关闭按钮底色']]],
  ],
  regexEditor:[
    ['弹窗',[['background','底色'],['text','文字颜色'],['border','边框颜色'],['radius','圆角',32],['backdrop','遮罩颜色'],['backdropOpacity','遮罩不透明度',100,'%']]],
    ['输入框和勾选框',[['fieldBackground','输入框底色'],['fieldText','输入框文字颜色'],['fieldBorder','输入框边框'],['fieldFocus','输入时边框颜色'],['checked','勾选颜色']]],
    ['测试模式与底部按钮',[['buttonText','按钮文字颜色'],['buttonBackground','按钮底色'],['buttonHover','悬停底色'],['buttonSelected','测试模式开启时底色'],['saveBackground','保存按钮底色']]],
  ],
  operationNotices:[
    ['通知外观',[['background','底色'],['text','文字颜色'],['border','边框颜色'],['radius','圆角',32]]],
    ['分类颜色',[['info','提示'],['success','成功'],['warning','警告'],['error','错误']]],
  ],
};
export function normalizeOperationAppearance(kind,raw) {
  if (!Object.hasOwn(groups,kind) || !raw || typeof raw !== 'object' || Array.isArray(raw)) throw Error('外观设置无效。');
  const rules = new Map(groups[kind].flatMap(([,fields])=>fields).map(([id,,max])=>[id,max===undefined ? value=>typeof value==='string'&&colorPattern.test(value) : limited(max)]));
  const result = {};
  for (const [id,value] of Object.entries(raw)) {
    if (!rules.get(id)?.(value)) throw Error('颜色或数值超出可用范围。');
    result[id] = typeof value === 'string' ? value.toLowerCase() : value;
  }
  return result;
}
const contrast=hex=>{
  const [r,g,b] = [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(c=>c<=.04045 ? c/12.92 : ((c+.055)/1.055)**2.4);
  return .2126*r+.7152*g+.0722*b > .179 ? '#151a25' : '#fff';
};
// Regex uses an .extensions_info description too; identify the actual extension list.
const managerSelector=TAVERN_PLAIN_POPUP+':has(.extensions_info :is(.extension_block,.extensions_toolbar))';
const regexSelector=TAVERN_PLAIN_POPUP+':has(#regex_editor_template .regex_editor)';
const noticeSelector='#toast-container > .toast';
export const OPERATION_APPEARANCE_TARGETS=Object.freeze({
  extensionManager:managerSelector,regexEditor:regexSelector,operationNotices:noticeSelector,
});
const icons = {
  info:'M12 11v5m0-8h.01',success:'m7.5 12 3 3 6-6',warning:'M12 7v5m0 4h.01',error:'m8 8 8 8m0-8-8 8',
};
function icon(type) {
  return "url(\"data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="'+icons[type]+'"/></svg>')+'\")';
}

function extensionManagerCss(scope,style,example) {
  if (!style || !Object.keys(style).length) return '';
  const v = {...operationDefaults.extensionManager,...style};
  const root=scope+' '+(example ? '[data-operation-manager-example]' : managerSelector);
  const info=root+' .extensions_info';
  const buttons=info+' :is(.extension_actions,.extensions_toolbar,.third_party_toolbar) .menu_button:not(:is(.red_button,.redWarningBG,.btn_delete,.btn_clean,[disabled],.disabled,[aria-disabled=true]))';
  const close=root+' :is(.popup-button-close,.popup-button-ok)';
  const checked=info+' .extension_toggle input[type=checkbox]:checked:not(:disabled)';
  return `
${root}{background-color:${v.background}!important;color:${v.text}!important;border:1px solid ${v.border}!important;border-radius:${v.radius}px!important}
${root}::backdrop{background-color:color-mix(in srgb,${v.backdrop} ${v.backdropOpacity}%,transparent)!important}
${root} .popup-controls{border-color:${v.border}!important}
${info} .extensions_toolbar{background-color:${v.background}!important;color:${v.text}!important}
${info} .extension_block{background-color:${v.cardBackground}!important;color:${v.text}!important;border:1px solid ${v.cardBorder}!important;border-radius:${v.cardRadius}px!important}
${buttons}{background-color:${v.buttonBackground}!important;color:${v.buttonColor}!important;border-color:${v.cardBorder}!important}
${buttons}:is(.active,.toggled,[aria-pressed=true],[aria-selected=true],:focus-visible){background-color:${v.buttonSelected}!important}
@media(hover:hover){${buttons}:hover{background-color:${v.buttonSelected}!important}}
${checked}{accent-color:${v.checked}!important;background-color:${v.checked}!important;border-color:${v.checked}!important;--SmartThemeCheckboxTickColor:${contrast(v.checked)}}
${checked}::before{box-shadow:inset 1em 1em ${contrast(v.checked)}!important}
${close}{background-color:${v.closeBackground}!important;color:${contrast(v.closeBackground)}!important;border-color:${v.closeBackground}!important}
`;
}

function regexEditorCss(scope,style,example) {
  if (!style || !Object.keys(style).length) return '';
  const v = {...operationDefaults.regexEditor,...style};
  const root = scope+' '+(example ? '[data-operation-regex-example]' : regexSelector);
  const editor = root+' .regex_editor';
  const field = editor+' :is(input:not([type=checkbox],[type=radio],[type=button],[type=submit]),textarea,select):not(:disabled)';
  const toggle = editor+' #regex_test_mode_toggle';
  const active = editor+':has(#regex_test_mode:not(.displayNone,[hidden])) #regex_test_mode_toggle';
  const cancel = root+' .popup-controls .popup-button-cancel';
  const save = root+' .popup-controls .popup-button-ok';
  const checked = editor+' input[type=checkbox]:checked:not(:disabled)';
  return `
${root}{background-color:${v.background}!important;color:${v.text}!important;border:1px solid ${v.border}!important;border-radius:${v.radius}px!important}
${root}::backdrop{background-color:color-mix(in srgb,${v.backdrop} ${v.backdropOpacity}%,transparent)!important}
${root} .popup-controls{border-color:${v.border}!important}
${editor} :is(h3,label,small,.info-block){color:${v.text}!important}
${field}{background-color:${v.fieldBackground}!important;color:${v.fieldText}!important;border-color:${v.fieldBorder}!important}
${field}::placeholder{color:color-mix(in srgb,${v.fieldText} 80%,${v.fieldBackground})!important;opacity:1}
${field}:focus{border-color:${v.fieldFocus}!important}
${checked}{accent-color:${v.checked}!important;background-color:${v.checked}!important;border-color:${v.checked}!important;--SmartThemeCheckboxTickColor:${contrast(v.checked)}}
${checked}::before{box-shadow:inset 1em 1em ${contrast(v.checked)}!important}
${toggle},${cancel}{background-color:${v.buttonBackground}!important;color:${v.buttonText}!important;border-color:${v.border}!important}
@media(hover:hover){${toggle}:hover,${cancel}:hover{background-color:${v.buttonHover}!important}}
${active},${active}:hover,${root} [data-regex-sample-selected]{background-color:${v.buttonSelected}!important;color:${v.buttonText}!important;border-color:${v.border}!important}
${save}{background-color:${v.saveBackground}!important;color:${contrast(v.saveBackground)}!important;border-color:${v.saveBackground}!important}
`;
}

function noticesCss(scope,style,example) {
  if (!style || !Object.keys(style).length) return '';
  const v = {...operationDefaults.operationNotices,...style};
  const root=scope+' '+(example ? '[data-operation-toasts] > .toast' : noticeSelector);
  return `
${root}{--hj-toast-accent:${v.info};position:relative;max-inline-size:calc(100vw - 24px);background-color:${v.background}!important;color:${v.text}!important;border:1px solid ${v.border}!important;border-inline-start:3px solid var(--hj-toast-accent)!important;border-radius:${v.radius}px!important;background-image:none!important}
${root}:is(.toast-info,.toast-success,.toast-warning,.toast-error)::before{content:"";pointer-events:none;position:absolute;inset-inline-start:15px;inset-block-start:50%;transform:translateY(-50%);width:22px;height:22px;background:var(--hj-toast-accent);mask:var(--hj-toast-icon) center/contain no-repeat}
${root} :is(.toast-title,.toast-message,.toast-close-button){color:${v.text}!important;text-shadow:none}
${root} .toast-message a{color:inherit!important;text-decoration:underline}
${root} .toast-progress{background-color:var(--hj-toast-accent)!important}
${Object.keys(icons).map(type=>root+'.toast-'+type+'{--hj-toast-accent:'+v[type]+';--hj-toast-icon:'+icon(type)+'}').join('\n')}
`;
}
function commonPopupCss(scope,style){
  if(!style)return '';
  const v={...operationDefaults.commonPopup,...style};
  const root=scope+' '+TAVERN_PLAIN_POPUP+':not(:has(.extensions_info :is(.extension_block,.extensions_toolbar),#regex_editor_template .regex_editor))';
  const button=root+' :is(.popup-button-ok,.popup-button-cancel,.popup-button-custom,.popup-button-close)'+usable;
  const field=root+' :is(textarea,select,input:is([type=text],[type=number])):not(:disabled)';
  return `
${root}{background:${v.background}!important;color:${v.text}!important;border:1px solid ${v.border}!important;border-radius:${v.radius}px!important}
${root}::backdrop{background-color:${v.backdrop}${Math.round(v.backdropOpacity*255/100).toString(16).padStart(2,'0')}!important}
${root} .popup-controls{flex-wrap:wrap;justify-content:center;gap:8px}
${button}{color:${v.buttonText}!important;background:${v.buttonBackground}!important;text-shadow:none!important;opacity:1!important;filter:none!important}
${button}.popup-button-ok{background:${v.primary}!important;color:${contrast(v.primary)}!important}
${button}:is(:hover,:focus-visible),${field}:focus-visible{outline:2px solid ${v.primary};outline-offset:1px}
${field}{background:${v.fieldBackground}!important;color:${v.fieldText}!important}
${root} input:is([type=checkbox],[type=radio]){accent-color:${v.primary}}
`;
}
export const operationAppearanceCss=(scope,values,example=false)=>
  (example?'':commonPopupCss(scope,values.commonPopup))+extensionManagerCss(scope,values.extensionManager,example)+regexEditorCss(scope,values.regexEditor,example)+noticesCss(scope,values.operationNotices,example);

const managerSample=`<div data-operation-manager-example><div class="extensions_info">
  <div class="extension_block"><span class="extension_toggle"><input type="checkbox" checked tabindex="-1"></span>
    <span>绘境 2.0 测试版</span><span class="extension_actions"><span class="menu_button">↻</span></span></div>
  <div class="extension_block"><span class="extension_toggle"><input type="checkbox" tabindex="-1"></span>
    <span>酒馆笔记</span><span class="extension_actions"><span class="menu_button">↻</span></span></div>
  </div><div class="popup-controls"><span class="popup-button-close menu_button">关闭</span></div></div>`;
const regexSample=`<div data-operation-regex-example><div class="regex_editor">
  <strong>正则编辑</strong>
  <div class="bar-actions"><span id="regex_test_mode_toggle" class="menu_button">测试模式</span><span data-regex-sample-selected class="menu_button">测试模式 · 已开启</span></div>
  <label>查找表达式<input class="text_pole" type="text" value="示例文字" tabindex="-1"></label>
  <label><input type="checkbox" checked tabindex="-1">仅改变显示</label>
  </div><div class="popup-controls bar-actions"><span class="popup-button-ok menu_button">保存</span><span class="popup-button-cancel menu_button">取消</span></div></div>`;
const noticeSample=`<div data-operation-toasts><div class="toast toast-info"><strong class="toast-title">扩展操作进行中</strong><div class="toast-message">正在下载更新。</div></div>
  <div class="toast toast-success"><strong class="toast-title">已完成</strong><div class="toast-message">更新已下载。</div></div>
  <div class="toast toast-warning"><strong class="toast-title">需要重开酒馆</strong><div class="toast-message">重开后生效。</div></div>
  <div class="toast toast-error"><strong class="toast-title">更新失败</strong><div class="toast-message">请检查网络后重试。</div></div></div>`;
export const operationAppearanceMarkup=Object.entries(groups).map(([kind,sections])=>`<section class="composer-fields" data-operation-editor="${kind}" hidden>
  ${kind==='commonPopup'?samplePicker:''}
  <label class="field">外观<select data-operation-mode><option value="">${kind==='operationNotices'?'沿用酒馆外观':'沿用共用外观'}</option><option value="custom">独立设置</option></select></label>
  <p class="subtle">${kind==='commonPopup'?'示例共用一套外观。选择独立设置后，可点选弹窗中的元素。':kind==='extensionManager'?'在酒馆的「扩展」里打开「管理扩展」即可查看。':kind==='regexEditor'?'在酒馆的「扩展／正则」里打开一条正则即可查看。':'美化酒馆弹出的提示、成功、警告和错误消息。'}</p>
  <div data-operation-settings hidden>${sections.map(([name,fields])=>`<fieldset><legend>${name}</legend>${fields.map(([id,label,max,unit])=>
    `<label class="field">${label}<span class="composer-value"><input data-operation-value="${id}" ${max===undefined?'type="color"':`type="number" min="0" max="${max}" step="1"`}> ${unit??(max===undefined?'':'px')}</span></label>`).join('')}</fieldset>`).join('')}
    ${kind==='commonPopup'?'':`<fieldset><legend>示意预览</legend><div data-operation-example inert>${kind==='extensionManager'?managerSample:kind==='regexEditor'?regexSample:noticeSample}</div></fieldset>`}
  </div><p data-operation-status role="status"></p></section>`).join('');
export const operationAppearanceStyles=`
[data-operation-manager-example]{padding:8px}
[data-operation-manager-example] .extension_block{display:flex;align-items:center;gap:8px;padding:7px;margin-block:4px;min-width:0}
[data-operation-manager-example] .extension_actions{margin-inline-start:auto}
[data-operation-manager-example] .menu_button{display:inline-block;padding:3px 8px;border:1px solid;border-radius:4px}
[data-operation-manager-example] .popup-controls{text-align:center;border-top:1px solid;padding-top:6px;margin-top:7px}
[data-operation-regex-example]{padding:8px}
[data-operation-regex-example] label{display:block;margin-block:6px}
[data-operation-regex-example] input[type=text]{display:block;width:100%;box-sizing:border-box;border:1px solid}
[data-operation-regex-example] .menu_button{display:inline-block;padding:4px 7px;border:1px solid;border-radius:4px}
[data-operation-regex-example] .popup-controls{border-top:1px solid;padding-top:6px;margin-top:7px}
[data-operation-toasts] .toast{padding:7px 8px 7px 45px;margin-bottom:5px}
`;

export function createOperationAppearanceEditor(root,{update}) {
  const sampleStyle = root.ownerDocument.createElement('style');
  root.append(sampleStyle);
  const panels = [...root.querySelectorAll('[data-operation-editor]')].map(pane=>{
    const id = pane.dataset.operationEditor;
    const mode = pane.querySelector('[data-operation-mode]');
    const settings = pane.querySelector('[data-operation-settings]');
    const controls = [...pane.querySelectorAll('[data-operation-value]')];
    const status = pane.querySelector('[data-operation-status]');
    mode.addEventListener('change',()=>{status.textContent = update(id,mode.value ? {...operationDefaults[id]} : null) || '';});
    for (const control of controls) control.addEventListener('change',()=>{
      const current = Object.fromEntries(controls.map(input=>[input.dataset.operationValue,input.type==='number' ? Number(input.value) : input.value]));
      if (control.type==='number' && !control.value.trim()) current[control.dataset.operationValue]=operationDefaults[id][control.dataset.operationValue];
      status.textContent = update(id,current) || '';
    });
    return {id,pane,mode,settings,controls,status};
  });
  return {
    present(id,style,editable) {
      for (const panel of panels) {
        const active = panel.id === id;
        panel.pane.hidden = !active;
        if (!active) { panel.status.textContent='';continue; }
        panel.mode.value = style ? 'custom' : '';
        panel.mode.disabled = !editable;
        panel.settings.hidden = !style;
        for (const control of panel.controls) {
          control.disabled = !editable;
          const value = style?.[control.dataset.operationValue] ?? operationDefaults[id][control.dataset.operationValue];
          if (String(value) !== control.value && (root.activeElement !== control || control.validity.valid)) control.value = value;
        }
      }
      const css = style && Object.hasOwn(groups,id) ? operationAppearanceCss('[data-operation-example]',{[id]:style},true) : '';
      if (sampleStyle.textContent !== css) sampleStyle.textContent = css;
    },
  };
}
