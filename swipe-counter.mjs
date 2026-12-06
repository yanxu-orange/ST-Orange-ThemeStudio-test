import {isFontId} from './font-library.mjs';

export const SWIPE_COUNTER_LIMITS = Object.freeze({size:[8,48],gap:[0,36],x:[-300,300],y:[-300,300]});
const typography = {
  source:['common','custom'],colorSource:['theme','custom'],color:'hex',fontSource:['common','library'],
  font:'font',weight:Array.from({length:9},(_,index)=>String((index+1)*100)),size:SWIPE_COUNTER_LIMITS.size,
};
const schema = {
  latest:['show','hide'],hideSingle:'flag',format:['both','current'],pad:'flag',
  region:['group','avatar','footer'],align:['left','center','right'],x:SWIPE_COUNTER_LIMITS.x,y:SWIPE_COUNTER_LIMITS.y,
  italic:'flag',appearance:typography,prefix:{...typography,text:'text',gap:SWIPE_COUNTER_LIMITS.gap},
};
const invalid = ()=>Error('请检查页码文字、颜色或位置数值。');
const record = value=>!!value && typeof value === 'object' && !Array.isArray(value);

function normalizeFields(value,definitions) {
  if (!record(value)) throw invalid();
  const output = {};
  for (const [key,raw] of Object.entries(value)) {
    if (!Object.hasOwn(definitions,key)) throw invalid();
    const rule = definitions[key];
    if (record(rule)) {
      const group = normalizeFields(raw,rule);
      if (Object.keys(group).length) output[key] = group;
    } else if (rule === 'text' && typeof raw === 'string' && raw.length <= 60 && !/[\u0000-\u001f\u007f]/u.test(raw)) {
      if (raw.trim()) output[key] = raw.trim();
    } else if (rule === 'font' && isFontId(raw)) output[key] = raw;
    else if (rule === 'hex' && typeof raw === 'string' && /^#[0-9a-f]{6}$/iu.test(raw)) output[key] = raw.toLowerCase();
    else if (rule === 'flag' && typeof raw === 'boolean') output[key] = raw;
    else if (Array.isArray(rule) && (typeof rule[0] === 'number' ? Number.isFinite(raw) && raw >= rule[0] && raw <= rule[1] : rule.includes(raw)))
      output[key] = raw;
    else throw invalid();
  }
  return output;
}

export function normalizeSwipeCounter(value) { return normalizeFields(value,schema); }

export function editSwipeCounter(settings,field,value) {
  const next = {...settings};
  const [key,child] = field.split('.');
  const target = child ? next[key] = {...next[key]} : next;
  if (value === undefined) delete target[child ?? key];
  else target[child ?? key] = value;
  const output = normalizeSwipeCounter(next);
  return Object.keys(output).length ? output : null;
}

export function parseSwipeCounter(text) {
  const pair = String(text ?? '').replace(/[\u200b\u200c\u200d\ufeff]/gu,'').trim().match(/^(\d+)\s*\/\s*(\d+)$/u);
  if (!pair) return null;
  const current = Number(pair[1]), total = Number(pair[2]);
  return Number.isSafeInteger(current) && Number.isSafeInteger(total) && current > 0 && current <= total ? {current,total} : null;
}

export function swipeCounterText(raw,settings) {
  const parsed = parseSwipeCounter(raw);
  if (!parsed) return '';
  const {current,total} = parsed;
  if (settings?.format !== 'current') return current+'/'+total;
  return settings.pad ? String(current).padStart(2,'0') : String(current);
}

export function isSwipeCounterSeparate(value) { return ['avatar','footer'].includes(value?.region); }
export function independentCounterStyle(value) { return value?.appearance?.source === 'custom' ? value.appearance : undefined; }
export function independentPrefixStyle(value) { return value?.prefix?.source === 'custom' ? value.prefix : undefined; }
export function swipeCounterFonts(value) {
  return [independentCounterStyle(value),value?.prefix?.text ? independentPrefixStyle(value) : undefined]
    .filter(item=>item?.fontSource === 'library').map(item=>item.font);
}
