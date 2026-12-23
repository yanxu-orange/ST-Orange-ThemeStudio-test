import {normalizeButtonIcons,replaceButtonIcon} from './send-icon-assets.mjs';

export const MESSAGE_BUTTONS = {edit:'编辑按钮',more:'更多按钮'};
const roles = ['common','ai','user'];
const groups = [...Object.keys(MESSAGE_BUTTONS),'appearance'];
const slots = Object.fromEntries(roles.flatMap(role=>Object.keys(MESSAGE_BUTTONS).map(button=>[role+'-'+button,true])));
const choices = {region:['avatar','footer'],align:['top','center','bottom'],mode:['native','text','material'],colorSource:['theme','custom']};
const invalid = '消息按钮的设置无效。';
const object = value=>value && typeof value === 'object' && !Array.isArray(value);
const within = (value,min,max)=>Number.isFinite(value) && value >= min && value <= max;
const icons = value=>normalizeButtonIcons(value,slots,invalid);

export function normalizeMessageButtons(value) {
  if (!object(value) || Object.keys(value).some(key=>!['scope','roles','buttons','images'].includes(key)) ||
      value.scope !== undefined && !['common','separate'].includes(value.scope) || value.roles !== undefined && !object(value.roles)) throw Error(invalid);
  const parsed = {};
  for (const [role,group] of Object.entries(value.roles ?? {})) {
    if (!roles.includes(role) || !object(group)) throw Error(invalid);
    const next = {};
    for (const [button,item] of Object.entries(group)) {
      if (!groups.includes(button) || !object(item)) throw Error(invalid);
      const data = {};
      for (const [key,raw] of Object.entries(item)) {
        const appearance = button === 'appearance';
        const allowed = appearance ? ['fontSize','colorSource','color','background'] : ['region','align','x','y','mode','text'];
        if (!allowed.includes(key)) throw Error(invalid);
        if (Object.hasOwn(choices,key) && choices[key].includes(raw)) data[key] = raw;
        else if (key === 'text' && typeof raw === 'string' && raw.length <= 40 && !/[\u0000-\u001f\u007f]/u.test(raw)) {
          if (raw.trim()) data.text = raw.trim();
        } else if (['color','background'].includes(key) && typeof raw === 'string' && /^#[0-9a-f]{6}$/iu.test(raw)) data[key] = raw.toLowerCase();
        else if (['x','y'].includes(key) && within(raw,-300,300) || key === 'fontSize' && within(raw,8,48)) data[key] = raw;
        else throw Error(invalid);
      }
      if (Object.keys(data).length) next[button] = data;
    }
    if (Object.keys(next).length) parsed[role] = next;
  }
  return {...(value.scope ? {scope:value.scope} : {}),roles:parsed,...icons({buttons:value.buttons ?? {},images:value.images ?? {}})};
}

export const hasMessageButtons = value=>!!(value.scope || Object.keys(value.roles).length || Object.keys(value.buttons).length);
const active = value=>hasMessageButtons(value) ? value : null;
export const messageButtonRole = (value,isUser)=>value?.scope === 'separate' ? isUser ? 'user' : 'ai' : 'common';

export function editMessageButton(value,role,button,key,next) {
  if (key === 'scope') return active(normalizeMessageButtons({...value,scope:next}));
  if (!roles.includes(role) || !groups.includes(button)) throw Error(invalid);
  const group = {...value?.roles?.[role]};
  const item = {...group[button]};
  if (next === undefined) delete item[key];
  else item[key] = next;
  return active(normalizeMessageButtons({...value,roles:{...value?.roles,[role]:{...group,[button]:item}}}));
}

export function replaceMessageButton(value,role,button,asset,makeId) {
  const slot = role+'-'+button;
  if (!Object.hasOwn(slots,slot)) throw Error(invalid);
  const next = replaceButtonIcon(value,slot,asset,icons,makeId);
  return active(normalizeMessageButtons({scope:value?.scope,roles:value?.roles,...next}));
}
