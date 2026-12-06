import {normalizeButtonIcons,replaceButtonIcon} from './send-icon-assets.mjs';

export const REASONING_ACTIONS = Object.freeze({
  closeAll:{name:'收起全部',className:'mes_reasoning_close_all'},
  copy:{name:'复制',className:'mes_reasoning_copy'},
  edit:{name:'编辑',className:'mes_reasoning_edit'},
  done:{name:'确认（编辑时）',className:'mes_reasoning_edit_done'},
  delete:{name:'删除（编辑时）',className:'mes_reasoning_delete'},
  cancel:{name:'取消（编辑时）',className:'mes_reasoning_edit_cancel'},
});
export const REASONING_ICON_SIZE = [8,60];
export const REASONING_BUTTON_BORDER = [0,12];
const colors = ['originalColor','tintColor','background','borderColor'];
const options = ['size','borderWidth','tint',...colors];
const record = value=>!!value && typeof value === 'object' && !Array.isArray(value);
const inRange = (value,[min,max])=>Number.isFinite(value) && value >= min && value <= max;
const error = ()=>Error('思维按钮的图标、颜色或尺寸设置无效。');

export function normalizeReasoningActions(value) {
  if (!record(value) || Object.keys(value).some(key=>!['style','buttons','images'].includes(key)) ||
      value.style !== undefined && !record(value.style)) throw error();
  const style = {};
  for (const [id,settings] of Object.entries(value.style ?? {})) {
    if (!Object.hasOwn(REASONING_ACTIONS,id) || !record(settings) || Object.keys(settings).some(key=>!options.includes(key))) throw error();
    const item = {};
    for (const [key,v] of Object.entries(settings)) {
      if (colors.includes(key)) {
        if (typeof v !== 'string' || !/^#[0-9a-f]{6}$/iu.test(v)) throw error();
        item[key] = v.toLowerCase();
      } else {
        const valid = key === 'tint' ? ['native','solid'].includes(v) :
          inRange(v,key === 'size' ? REASONING_ICON_SIZE : REASONING_BUTTON_BORDER);
        if (!valid) throw error();
        item[key] = v;
      }
    }
    if (Object.keys(item).length) style[id] = item;
  }
  const icons = normalizeButtonIcons({buttons:value.buttons ?? {},images:value.images ?? {}},REASONING_ACTIONS,error().message);
  return {style,...icons};
}

function compact(value) {
  return Object.keys(value.style).length || Object.keys(value.buttons).length ? value : null;
}

export function editReasoningAction(value,id,key,next) {
  const item = {...value?.style?.[id]};
  if (next === undefined) delete item[key];
  else item[key] = next;
  return compact(normalizeReasoningActions({...value,style:{...value?.style,[id]:item}}));
}

export function replaceReasoningActionIcon(value,id,asset,makeId) {
  if (!Object.hasOwn(REASONING_ACTIONS,id)) throw error();
  const icons = replaceButtonIcon(value,id,asset,raw=>normalizeButtonIcons(raw,REASONING_ACTIONS,error().message),makeId);
  return compact(normalizeReasoningActions({style:value?.style,...icons}));
}

export function resetReasoningAction(value,id) {
  if (!Object.hasOwn(REASONING_ACTIONS,id)) throw error();
  const style = {...value?.style};
  delete style[id];
  return replaceReasoningActionIcon({...value,style},id,null);
}
