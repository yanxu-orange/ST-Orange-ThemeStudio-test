import {rgba} from './glass-material.mjs';
import {TAVERN_DRAWERS,TAVERN_PLAIN_POPUP,TAVERN_WELCOME} from './tavern-page-roots.mjs';

export const SHARED_PANEL_NUMBERS = Object.freeze({borderWidth:[0,4],radius:[0,32]});
const properties = {background:'background-color',borderColor:'border-color',borderWidth:'border-width',radius:'border-radius'};
const drawer = ':is('+TAVERN_DRAWERS.join(',')+')';
export const RECENT_CHAT_CARD = TAVERN_WELCOME+' .welcomeRecent .recentChatList > .recentChat';

export function normalizeSharedPanel(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || Object.keys(value).some(key=>key!=='alpha' && !Object.hasOwn(properties,key)))
    throw Error('共用背景板设置无效。');
  const result = {};
  for (const key of Object.keys(properties)) {
    const raw = value[key];
    if (raw === undefined) continue;
    if (Object.hasOwn(SHARED_PANEL_NUMBERS,key)) {
      const [min,max] = SHARED_PANEL_NUMBERS[key];
      if (!Number.isInteger(raw) || raw < min || raw > max) throw Error('请输入 '+min+'–'+max+' px 的整数。');
      result[key] = raw;
    } else {
      const hex = typeof raw === 'string' && raw.trim();
      if (!hex || !/^#[\da-f]{6}$/iu.test(hex)) throw Error('请输入完整的 6 位颜色代码。');
      result[key] = hex.toLowerCase();
    }
  }
  if (value.alpha !== undefined) {
    if (!Number.isInteger(value.alpha) || value.alpha < 0 || value.alpha > 100) throw Error('底色不透明度须为 0–100 的整数。');
    result.alpha = value.alpha;
  }
  return result;
}

export function panelBorderCss(value) {
  return ['borderColor','borderWidth','radius'].flatMap(key=>{
    const raw = value?.[key];
    return raw === undefined ? [] : properties[key]+':'+raw+(key === 'borderColor' ? '' : 'px')+'!important';
  }).join(';');
}

export function panelBackground(value) {
  return value?.background && value.alpha !== undefined ? rgba(value.background,value.alpha/100) : value?.background;
}

export function hoverableSurfaceBackground(selector,declaration) {
  return '@media (hover:hover){'+selector+':not(:hover){'+declaration+'}}\n'+
    '@media (hover:none){'+selector+'{'+declaration+'}}';
}

export function sharedPanelCss(scope,value,withDrawers=true,{recentGlass=false}={}) {
  const background = value?.background && properties.background+':'+panelBackground(value)+'!important';
  const border = panelBorderCss(value);
  const popup = scope+' '+TAVERN_PLAIN_POPUP;
  const surfaces = withDrawers ? scope+' '+drawer+','+popup : popup;
  const card = scope+' '+RECENT_CHAT_CARD;
  const css = [];
  if (value?.popupInk) css.push(popup+'{color:'+value.popupInk+'!important}');
  if (background || border) css.push(surfaces+'{'+[background,border].filter(Boolean).join(';')+'}');
  if (border) css.push(card+'{'+border+'}');
  if (background && !recentGlass) css.push(hoverableSurfaceBackground(card,background));
  return css.join('\n');
}
