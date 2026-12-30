import {fontFamily,isFontId} from './font-library.mjs';
import {CHAT_CARD} from './chat-layout.mjs';

const roles = ['ai','user'];
export const METADATA_ACTION_GAP=6;
export const METADATA_ITEMS = ['name','time'];
export const METADATA_LIMITS = Object.freeze({x:[-400,400],y:[-400,1600],size:[8,200]});
export const METADATA_WIDTH = Object.freeze({percent:[10,100],px:[.1,20000]});
export const METADATA_GROUP_WIDTH = Object.freeze([40,1000]);
export const METADATA_LAYOUTS = {free:'自由摆放',vertical:'纵向排列',row:'名字与时间横排'};
const nodes = {name:'.name_text',time:'.timestamp'};
export const METADATA_LINE = ' > .mes_block > .ch_name > .flex1 > .alignItemsBaseline';
export const METADATA_TARGETS = Object.fromEntries(METADATA_ITEMS.map(key=>[key,CHAT_CARD+METADATA_LINE+' > '+nodes[key]]));
const record = value=>value && typeof value === 'object' && !Array.isArray(value);
const range = (value,[min,max])=>Number.isFinite(value) && value >= min && value <= max;
const enumFields = {region:['header','body'],flow:['reserve','overlay'],align:['left','center','right'],
  widthMode:['auto','manual'],fontSource:['inherit','library']};
const weights = [100,200,300,400,500,600,700,800,900];

export function metadataScope(settings,role) {
  return settings?.[settings.mode === 'separate' ? role : 'common'];
}

function normalizeItem(value,key,scaled) {
  if (!record(value)) throw Error('名字或时间的设置无效。');
  const next = {};
  for (const [field,item] of Object.entries(value)) {
    if (Object.hasOwn(enumFields,field) && enumFields[field].includes(item) ||
        Object.hasOwn(METADATA_LIMITS,field) && range(item,METADATA_LIMITS[field]) ||
        field === 'width' && range(item,METADATA_WIDTH[scaled && value.widthUnit !== 'percent' ? 'px' : 'percent']) ||
        field === 'widthUnit' && scaled && item === 'percent' && Object.hasOwn(value,'width') || field === 'weight' && weights.includes(item) ||
        field === 'font' && isFontId(item) ||
        field === 'color' && typeof item === 'string' && /^#[a-f\d]{6}$/iu.test(item) ||
        field === 'prefix' && key === 'name' && typeof item === 'string' && item.length <= 40 && !/[\x00-\x1f\x7f]/u.test(item)) {
      next[field] = item;
    } else throw Error('名字或时间的设置无效，检查输入和数值范围。');
  }
  return next;
}

function normalizeLayout(value) {
  if (!record(value) || Object.entries(value).some(([key,item])=>{
    if (key === 'mode') return typeof item !== 'string' || !Object.hasOwn(METADATA_LAYOUTS,item);
    if (key === 'captionId') return typeof item !== 'string' || !/^[\w-]{1,80}$/u.test(item);
    if (key === 'belowAvatar') return typeof item !== 'boolean';
    return key !== 'maxWidth' || !range(item,METADATA_GROUP_WIDTH);
  })) throw Error('名字与时间的排列设置无效。');
  return {...value};
}

export function normalizeMetadata(raw,scaled=false) {
  if (!record(raw) || !['common','separate'].includes(raw.mode) ||
      Object.keys(raw).some(key=>!['mode','common',...roles,...scaled ? ['widths'] : []].includes(key)))
    throw Error('名字与时间的适用对象无效。');
  const result = {mode:raw.mode};
  for (const role of ['common',...roles]) {
    if (!Object.hasOwn(raw,role)) continue;
    if (!record(raw[role]) || Object.keys(raw[role]).some(key=>!['layout',...METADATA_ITEMS].includes(key))) throw Error('名字或时间的设置无效。');
    const group = {};
    for (const key of METADATA_ITEMS) if (Object.hasOwn(raw[role],key)) {
      const item = normalizeItem(raw[role][key],key,scaled);
      const active = raw.mode === 'common' ? role === 'common' : role !== 'common';
      if (active && item.widthMode === 'manual' && item.widthUnit === 'percent') throw Error('未换算的名字或时间宽度无效。');
      if (Object.keys(item).length) group[key] = item;
    }
    if (Object.hasOwn(raw[role],'layout')) {
      const layout = normalizeLayout(raw[role].layout);
      if (Object.keys(layout).length) group.layout = layout;
    }
    if (Object.keys(group).length) result[role] = group;
  }
  if (raw.widths !== undefined) {
    if (!record(raw.widths) || Object.keys(raw.widths).some(role=>!roles.includes(role))) throw Error('名字与时间的像素宽度无效。');
    const widths = {};
    for (const [role,items] of Object.entries(raw.widths)) {
      if (!record(items) || Object.entries(items).some(([key,width])=>!METADATA_ITEMS.includes(key) ||
          !range(width,METADATA_WIDTH.px) || result.common?.[key]?.width === undefined)) throw Error('名字与时间的像素宽度无效。');
      if (Object.keys(items).length) widths[role] = {...items};
    }
    if (Object.keys(widths).length) result.widths = widths;
  }
  return result;
}

export function metadataItem(settings,role,key) {
  const item = metadataScope(settings,role)?.[key];
  const width = settings?.mode === 'common' ? settings.widths?.[role]?.[key] : undefined;
  return width === undefined ? item : {...item,width};
}

export function designedMetadata(value,measure,alreadyScaled=false,designWidth) {
  if (!value) return undefined;
  const next = structuredClone(value), extra = next.widths ?? {};
  for (const [scope,used] of [['common',roles],['ai',['ai']],['user',['user']]]) for (const key of METADATA_ITEMS) {
    const item = next[scope]?.[key];
    if (item?.width === undefined || alreadyScaled && item.widthUnit !== 'percent') continue;
    const active = value.mode === 'common' ? scope === 'common' : scope !== 'common';
    if (!active || item.widthMode !== 'manual') { item.widthUnit = 'percent';continue; }
    if (scope === 'common') for (const row of Object.values(extra)) delete row[key];
    let anchor;
    for (const role of used) {
      const box = measure(role,item.region ?? 'header');
      if (!(box?.width > 0)) throw Error('请先打开含对应身份的消息，再换算名字与时间的宽度。');
      const logicalWidth = box.width*(designWidth && box.contentWidth > 0 ? designWidth/box.contentWidth : 1);
      const pixels = Math.round(item.width*logicalWidth*100)/10000;
      if (anchor === undefined) anchor = pixels;
      else if (pixels !== anchor && scope === 'common') (extra[role] ??= {})[key] = pixels;
    }
    item.width = anchor;
    delete item.widthUnit;
  }
  return normalizeMetadata({...next,widths:extra},true);
}

export function metadataFonts(settings,share) {
  if (!settings) return [];
  return ['ai','user'].flatMap(role=>METADATA_ITEMS.map(key=>{
    const item = metadataItem(settings,role,key);
    return item?.fontSource === 'library' ? item.font : item?.fontSource === 'inherit' ? share : undefined;
  }));
}

export function metadataStyleCss(scope,settings,scale,share,serializeText=JSON.stringify,stack=(_,value)=>value) {
  if (!settings) return '';
  const css = [];
  for (const role of roles) for (const key of METADATA_ITEMS) {
    const item = metadataItem(settings,role,key);
    if (!item) continue;
    const card = scope+' '+CHAT_CARD+'[is_user="'+String(role === 'user')+'"]';
    const selector = card+METADATA_LINE+' > '+nodes[key];
    const font = fontFamily(item.fontSource === 'library' ? item.font : item.fontSource === 'inherit' ? share : '');
    const styles = [];
    const family=stack(role+key,font && '"'+font+'",var(--mainFontFamily,serif)');
    if (family) styles.push('font-family:'+family);
    if (item.color) styles.push('color:'+item.color);
    if (item.weight !== undefined) styles.push('font-weight:'+item.weight);
    if (item.size !== undefined) {
      if (scale?.textScale === 'follow') {
        css.push(card+'{container-type:inline-size!important}');
        styles.push('font-size:calc('+100*item.size/scale.width+'cqi)');
      } else styles.push('font-size:'+item.size+'px');
    }
    if (styles.length) css.push(selector+'{'+styles.map(style=>style+'!important').join(';')+'}');
    if (item.prefix) css.push(selector+':not(:empty)::before{content:'+serializeText(item.prefix)+';white-space:pre-wrap}');
  }
  return css.join('\n');
}

export function metadataPlacement(item) {
  return !!item && (item.region === 'body' || ['align','x','y'].some(key=>Object.hasOwn(item,key)) || item.widthMode === 'manual' && item.width !== undefined);
}

export function metadataArrangement(settings,role) {
  const layout = metadataScope(settings,role)?.layout;
  return layout?.mode && layout.mode !== 'free' ? layout : null;
}

export function metadataCaption(layout,items,role) {
  return items?.find(item=>item.id === layout?.captionId && item.visible !== false && item.content.trim() &&
    (!item.scope || item.scope === 'both' || item.scope === role)) ?? null;
}

export function arrangedMetadata(items,width,mode,gap=4) {
  const cells = [];
  const inlineGap = 8;
  let used = 0, y = 0, rowHeight = 0, x = 0;
  for (const item of items) {
    const w = Math.min(width,item.width);
    if (x && (mode !== 'row' || item.key === 'caption' || x+w > width+.1)) {
      y += rowHeight+gap;
      rowHeight = x = 0;
    }
    cells.push({x,y,width:w});
    used = Math.max(used,x+w);
    rowHeight = Math.max(rowHeight,item.height);
    x += w+inlineGap;
  }
  return {cells,width:used,height:y+rowHeight};
}
