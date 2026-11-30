import {iconFill, iconStyle} from './icon-style.mjs';
import {NATIVE_ART_FIELDS, effectiveNativeMode, nativeArtDimensions, nativeArtField, nativeIconUrl, nativeImageUrl, validateNativeArt} from './native-art.mjs';

export const REASONING_ACTIONS = Object.freeze({
  closeAll: {label:'收起全部', selector:'.mes_reasoning_close_all'},
  copy: {label:'复制', selector:'.mes_reasoning_copy'},
  edit: {label:'编辑', selector:'.mes_reasoning_edit'},
  confirm: {label:'确认（编辑时）', selector:'.mes_reasoning_edit_done'},
  remove: {label:'删除（编辑时）', selector:'.mes_reasoning_delete'},
  cancel: {label:'取消（编辑时）', selector:'.mes_reasoning_edit_cancel'},
});
const PAINT = ['foreground','background','borderColor','borderWidth'];
const BUTTON_FIELDS = [...PAINT, ...NATIVE_ART_FIELDS];
const available = ':not([disabled]):not(:disabled):not([aria-disabled="true"]):not(.disabled)';

function fields(value, allowed) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || Object.keys(value).some(key => !allowed.includes(key))) {
    throw Error('思维按钮设置无效');
  }
}

function validatePaint(value) {
  for (const key of ['foreground','background','borderColor']) {
    if (value[key] !== undefined && (typeof value[key] !== 'string' || !/^#[a-f0-9]{6}$/i.test(value[key]))) throw Error('思维按钮颜色无效');
  }
  if (value.borderWidth !== undefined && (!Number.isFinite(value.borderWidth) || value.borderWidth < 0 || value.borderWidth > 4)) {
    throw Error('思维按钮边框无效');
  }
}

export function validateReasoningActions(value) {
  if (value === undefined) return;
  fields(value, ['appearance','buttons']);
  if (value.appearance !== undefined) {
    fields(value.appearance, PAINT);
    validatePaint(value.appearance);
    if (PAINT.some(key => value.appearance[key] === undefined)) throw Error('思维按钮组外观不完整');
  }
  if (value.buttons === undefined) return;
  fields(value.buttons, Object.keys(REASONING_ACTIONS));
  for (const button of Object.values(value.buttons)) {
    fields(button, BUTTON_FIELDS);
    validatePaint(button);
    if (!['default','icon','image'].includes(button.mode)) throw Error('思维按钮图标方式无效');
    validateNativeArt(button, {max:40});
  }
}

export function reasoningActionAppearance(c) {
  const explicit = c.reasoningStyle.actions?.appearance;
  if (explicit) return explicit;
  const {entry,body} = c.reasoningStyle;
  if (!entry.headerOverlay || !c.headerCanvas || entry.background.mode !== 'image' || !entry.background.source) return null;
  return {foreground:c.accent, background:body.container.color, borderColor:body.container.borderColor, borderWidth:1};
}

export function newReasoningAction(c) {
  return {
    mode:'default', source:null, imageSize:16,
    ...(reasoningActionAppearance(c) || {foreground:c.accent, background:c.surface, borderColor:c.accent, borderWidth:1}),
  };
}

const liveSource = button => {
  const url = button.mode === 'icon' ? nativeIconUrl(button) : nativeImageUrl(button.source);
  return `url(${JSON.stringify(url)})`;
};

export function reasoningActionsCss(card, c, source = liveSource) {
  const appearance = reasoningActionAppearance(c);
  const buttons = c.reasoningStyle.actions?.buttons || {};
  if (!appearance && Object.keys(buttons).length === 0) return '';
  const tools = card+' > .mes_block > .mes_reasoning_details[open] > .mes_reasoning_summary > .mes_reasoning_actions';
  const paint = (selector, value) => `${selector}{${[
    value.foreground&&`color:${value.foreground}!important`,
    value.background&&`background-color:${value.background}!important`,
    value.borderColor&&`border-color:${value.borderColor}!important`,
    value.borderWidth!==undefined&&`border-width:${value.borderWidth}px!important;border-style:solid!important`,
  ].filter(Boolean).join(';')}}`;
  const enabled = (selector, value) => `${selector}${available}{opacity:1!important;filter:none!important}${
    value.background&&value.foreground?`${selector}${available}:hover{background-color:color-mix(in srgb,${value.background},${value.foreground} 10%)!important}`:''
  }`;
  const out = [];
  if (appearance) {
    const all = tools+' > :is(.mes_button,.edit_button)';
    out.push(
      `${tools}{margin:5px 0 0 auto!important;gap:5px!important;flex-wrap:wrap!important;justify-content:flex-end!important}`,
      `${all}{box-sizing:border-box!important;width:28px!important;height:27px!important;padding:0!important;font-size:12px!important;line-height:25px!important;text-align:center!important;border-radius:5px!important;text-shadow:none!important}`,
      paint(all,appearance), enabled(all,appearance),
    );
  }
  for (const [key, button] of Object.entries(buttons)) {
    const selector = tools+' > '+REASONING_ACTIONS[key].selector;
    const mode = effectiveNativeMode(button);
    out.push(paint(selector,button),enabled(selector,button));
    if (mode === 'default') continue;
    const {width,height} = nativeArtDimensions(button,16,mode);
    const url = source(button,'reasoningStyle.actions.buttons.'+key+'.'+nativeArtField(button));
    const art = mode==='icon' && iconStyle(button).tint
      ? `background:${iconFill(button)}!important;mask:${url} center/contain no-repeat!important`
      : `background:${url} center/contain no-repeat!important`;
    out.push(
      `${selector}{position:relative!important;font-size:0!important}`,
      `${selector}::before{font-size:0!important}`,
      `${selector}::after{content:""!important;position:absolute!important;inset:50% auto auto 50%!important;transform:translate(-50%,-50%)!important;width:${width}px!important;height:${height}px!important;pointer-events:none!important;${art}}`,
    );
  }
  return out.join('\n');
}
