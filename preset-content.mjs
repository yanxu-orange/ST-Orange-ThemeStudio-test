import {normalizePagePanel} from './page-appearance.mjs';

const object = value=>value && typeof value === 'object' && !Array.isArray(value);
const allowed = (value,keys)=>object(value) && Object.keys(value).every(key=>keys.includes(key));

export function normalizePresetContent(value) {
  if (!allowed(value,['slider','entry']) || value.slider !== undefined && !['native','flow'].includes(value.slider))
    throw Error('预设内容设置无效。');
  const result = {};
  if (value.slider === 'flow') result.slider = value.slider;
  if (value.entry !== undefined) {
    const entry = value.entry;
    if (!allowed(entry,['source','values']) || !['page','custom'].includes(entry.source)) throw Error('提示词条目底色与边框来源无效。');
    result.entry = {source:entry.source,values:normalizePagePanel(entry.values ?? {})};
  }
  return result;
}
