import {isFontId} from './font-library.mjs';
import {sameWorkImage,workImageEntry,normalizeWorkImages} from './send-icon-assets.mjs';
import {uniqueId} from './unique-id.mjs';

export const REASONING_NUMBERS = Object.freeze({
  size:[8,60],x:[-500,500],y:[-500,500],width:[20,100],minHeight:[0,160],radius:[0,40],
  paddingX:[0,40],paddingY:[0,40],borderWidth:[0,12],opacity:[0,100],focalX:[0,100],focalY:[0,100],
});

export const REASONING_OVERLAY_LIMITS = {center:[0,100],rise:[10,120],size:[20,72],minWidth:[0,900]};

const typography = {
  fontSource:['shared','library'],font:'font',size:REASONING_NUMBERS.size,
  weight:[100,200,300,400,500,600,700,800,900].map(String),colorSource:['shared','custom'],color:'hex',
};
const offset = {x:REASONING_NUMBERS.x,y:REASONING_NUMBERS.y};
const spacing = {paddingX:REASONING_NUMBERS.paddingX,paddingY:REASONING_NUMBERS.paddingY};
const definitions = {
  title:{...typography,...offset,content:'content',arrow:'flag',widthMode:['auto','manual'],
    width:REASONING_NUMBERS.width,minHeight:REASONING_NUMBERS.minHeight,radius:REASONING_NUMBERS.radius,...spacing,
    overlay:{mode:['avatar','time'],...REASONING_OVERLAY_LIMITS},
    second:{enabled:'flag',content:'content',size:REASONING_NUMBERS.size,colorSource:typography.colorSource,
      color:'hex',align:['left','center','right'],...offset},
    background:{mode:['none','color','image'],color:'hex',asset:'asset',fit:['cover','contain'],
      focalX:REASONING_NUMBERS.focalX,focalY:REASONING_NUMBERS.focalY,opacity:REASONING_NUMBERS.opacity}},
  body:{...typography,background:['none','color'],backgroundColor:'hex',radius:REASONING_NUMBERS.radius,
    borderWidth:REASONING_NUMBERS.borderWidth,borderColor:'hex',borderStyle:['solid','dashed','dotted'],...spacing},
};

function normalizeFields(value,rules) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error('思维链设置无效。');
  const result = {};
  for (const [key,raw] of Object.entries(value)) {
    if (!Object.hasOwn(rules,key)) throw Error('思维链设置包含未知字段。');
    const rule = rules[key];
    if (typeof rule === 'object' && !Array.isArray(rule)) {
      const nested = normalizeFields(raw,rule);
      if (Object.keys(nested).length) result[key] = nested;
      continue;
    }
    let valid, item = raw;
    if (Array.isArray(rule)) {
      valid = typeof rule[0] === 'number' ? Number.isFinite(raw) && raw >= rule[0] && raw <= rule[1] : rule.includes(raw);
    } else if (rule === 'flag') valid = typeof raw === 'boolean';
    else if (rule === 'font') valid = isFontId(raw);
    else if (rule === 'hex') {
      valid = typeof raw === 'string' && /^#[0-9a-f]{6}$/iu.test(raw);
      if (valid) item = raw.toLowerCase();
    } else if (rule === 'asset') valid = typeof raw === 'string' && /^[\w-]{1,80}$/u.test(raw) && !Object.hasOwn(Object.prototype,raw);
    else {
      valid = typeof raw === 'string' && raw.length <= 300 && !/[\u0000-\u0009\u000b-\u001f\u007f]/u.test(raw);
      if (valid && !raw.trim()) continue;
    }
    if (!valid) throw Error('请检查思维链文案、颜色或数值。');
    result[key] = item;
  }
  return result;
}

export function normalizeReasoningStyle(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value) ||
      Object.keys(value).some(key=>!['title','body','images'].includes(key))) throw Error('思维链设置无效。');
  const result = {};
  for (const key of ['title','body']) if (value[key] !== undefined) {
    const group = normalizeFields(value[key],definitions[key]);
    if (Object.keys(group).length) result[key] = group;
  }
  const id = result.title?.background?.asset;
  const images = normalizeWorkImages(value.images ?? {},new Set(id ? [id] : []),{external:true});
  if (id) result.images = images;
  return result;
}

export function editReasoningStyle(settings,section,field,value) {
  const next = {...settings,[section]:{...settings?.[section]}};
  const [key,child] = field.split('.');
  const container = child ? next[section][key] = {...next[section][key]} : next[section];
  if (value === undefined) delete container[child ?? key];
  else container[child ?? key] = value;
  if (child === 'asset' && value === undefined) delete next.images;
  const normalized = normalizeReasoningStyle(next);
  return Object.keys(normalized).length ? normalized : null;
}

export function replaceReasoningImage(settings,asset,makeId=uniqueId) {
  const title = settings?.title, background = title?.background;
  const same = sameWorkImage(settings?.images?.[background?.asset],asset);
  const id = same ? background.asset : makeId();
  return normalizeReasoningStyle({...settings,title:{...title,background:{...background,asset:id}},
    images:{[id]:workImageEntry(asset)}});
}

export function reasoningFonts(value) {
  return [value?.title,value?.body].filter(group=>group?.fontSource === 'library').map(group=>group.font);
}
