import {normalizeSwipeCounter,SWIPE_COUNTER_LIMITS} from './swipe-counter.mjs';

export const STAT_ITEMS = Object.freeze({
  floor:{name:'消息编号',selector:'.mesIDDisplay'},
  tokens:{name:'Token 数',selector:'.tokenCounterDisplay'},
  time:{name:'生成耗时',selector:'.mes_timer'},
});
export const STAT_LIMITS = SWIPE_COUNTER_LIMITS;
export const STAT_ICON_SIZE = [8,36];
export const maidenStatIcon = id=>Object.hasOwn(STAT_ITEMS,id) ? new URL('./materials/reading/maiden-footer/'+id+'.svg',import.meta.url).href : undefined;
export const statObjectId = id=>'stats'+id[0].toUpperCase()+id.slice(1);
const roles = ['common','ai','user'];
const record = value=>!!value && typeof value === 'object' && !Array.isArray(value);
const invalid = ()=>Error('请检查统计文字、颜色或位置数值。');
const within = (value,[min,max])=>Number.isFinite(value) && value >= min && value <= max;

export function normalizeNativeStats(value) {
  if (!record(value) || Object.keys(value).some(key=>!['scope','roles'].includes(key)) ||
      value.scope !== undefined && !['common','separate'].includes(value.scope) ||
      value.roles !== undefined && !record(value.roles)) throw invalid();
  const parsed = {};
  for (const [role,group] of Object.entries(value.roles ?? {})) {
    if (!roles.includes(role) || !record(group)) throw invalid();
    const next = {};
    for (const [id,item] of Object.entries(group)) {
      if (!Object.hasOwn(STAT_ITEMS,id) || !record(item)) throw invalid();
      const clean = {};
      for (const [key,raw] of Object.entries(item)) {
        if (key === 'appearance' || key === 'prefix') {
          try { Object.assign(clean,normalizeSwipeCounter({[key]:raw})); }
          catch { throw invalid(); }
        } else if (key === 'icon') {
          if (!record(raw) || Object.keys(raw).some(field=>!['style','size'].includes(field)) ||
              raw.style !== undefined && raw.style !== 'maiden' || raw.size !== undefined && !within(raw.size,STAT_ICON_SIZE)) throw invalid();
          if (Object.keys(raw).length) clean.icon = {...raw};
        } else if (key === 'region' && raw === 'footer' || key === 'align' && ['left','center','right'].includes(raw) ||
            ['x','y'].includes(key) && within(raw,STAT_LIMITS[key])) clean[key] = raw;
        else if (id === 'floor' && ['before','after'].includes(key) && typeof raw === 'string' && raw.length <= 24 &&
            !/[\u0000-\u001f\u007f]/u.test(raw)) clean[key] = raw;
        else throw invalid();
      }
      if (Object.keys(clean).length) next[id] = clean;
    }
    if (Object.keys(next).length) parsed[role] = next;
  }
  return {...(value.scope === 'separate' ? {scope:'separate'} : {}),...(Object.keys(parsed).length ? {roles:parsed} : {})};
}

export const statRole = (settings,isUser)=>settings?.scope === 'separate' ? isUser ? 'user' : 'ai' : 'common';

export function editNativeStats(value,role,id,field,raw) {
  if (field === 'scope') {
    const next = normalizeNativeStats({...value,scope:raw});
    return Object.keys(next).length ? next : null;
  }
  if (!roles.includes(role) || !Object.hasOwn(STAT_ITEMS,id)) throw invalid();
  const content = {...value?.roles?.[role]}, item = {...content[id]};
  const [key,child] = field.split('.');
  const target = child ? item[key] = {...item[key]} : item;
  if (raw === undefined) delete target[child ?? key];
  else target[child ?? key] = raw;
  const next = normalizeNativeStats({...value,roles:{...value?.roles,[role]:{...content,[id]:item}}});
  return Object.keys(next).length ? next : null;
}

export function parseNativeStat(id,value) {
  const raw = String(value ?? '').trim();
  if (id === 'floor') return /^#\s*(\d+)$/u.exec(raw)?.[1];
  if (id === 'tokens') return /^\d+\s*t$/iu.test(raw) ? raw : undefined;
  if (id === 'time') return /^\d+(?:[.,]\d+)?\s*s$/iu.test(raw) ? raw : undefined;
}

export function statFonts(settings) {
  const roles = settings?.scope === 'separate' ? ['ai','user'] : ['common'];
  return roles.flatMap(role=>Object.values(settings?.roles?.[role] ?? {}).flatMap(item=>
    [item.appearance,item.prefix?.text ? item.prefix : undefined]
      .filter(style=>style?.source === 'custom' && style.fontSource === 'library').map(style=>style.font)));
}
