export const SWIPE_HISTORY = Object.freeze({
  both:'显示按钮和页码',arrows:'只显示按钮',count:'只显示页码',none:'全部隐藏',
});

export const SWIPE_GROUP_LIMITS = Object.freeze({gap:[0,100],x:[-300,300],y:[-300,300],size:[8,48]});
const options = {history:Object.keys(SWIPE_HISTORY),arrangement:['compact','right','ends'],region:['avatar','footer'],
  colorSource:['theme','custom']};
const visibleModes = {
  both:{arrows:true,count:true},arrows:{arrows:true,count:false},
  count:{arrows:false,count:true},none:{arrows:false,count:false},
};

export function swipeHistoryVisibility(mode) { return visibleModes[mode]; }

export function normalizeSwipeGroup(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error('回复翻页共用设置无效。');
  const output = {};
  for (const [key,item] of Object.entries(value)) {
    if (Object.hasOwn(options,key) && options[key].includes(item)) output[key] = item;
    else if (Object.hasOwn(SWIPE_GROUP_LIMITS,key) && Number.isFinite(item) &&
        item >= SWIPE_GROUP_LIMITS[key][0] && item <= SWIPE_GROUP_LIMITS[key][1]) output[key] = item;
    else if (['color','background'].includes(key) && typeof item === 'string' && /^#[0-9a-f]{6}$/iu.test(item)) output[key] = item.toLowerCase();
    else throw Error('请检查翻页显示、颜色或数值。');
  }
  return output;
}

export function movesSwipeGroup(value) {
  return !!value && ['arrangement','region','gap','x','y'].some(key=>Object.hasOwn(value,key));
}

export function editSwipeGroup(settings,key,value) {
  const next = {...settings};
  if (value === undefined) delete next[key];
  else next[key] = value;
  const result = normalizeSwipeGroup(next);
  return Object.keys(result).length ? result : null;
}
