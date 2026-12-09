import {TAVERN_PAGES} from './tavern-page-roots.mjs';
import {normalizeSharedText} from './shared-text.mjs';
import {normalizeSharedTitles} from './shared-titles.mjs';
import {normalizeSharedButtons} from './shared-buttons.mjs';
import {normalizeSharedFields} from './shared-fields.mjs';
import {normalizeSharedPanel} from './shared-panel.mjs';

const object = value=>value && typeof value === 'object' && !Array.isArray(value);
export const SETTINGS_FOLD_ARROW = '.inline-drawer-toggle > .inline-drawer-icon';
function normalizeFoldArrows(value) {
  if (!object(value) || Object.keys(value).some(key=>key !== 'color')) throw Error('展开与收起箭头设置无效。');
  return normalizeSharedButtons(value);
}
export function settingsFoldArrowsCss(scope,entry) {
  const color = entry?.mode === 'custom' && entry.values?.color;
  return color ? scope+' '+TAVERN_PAGES.settings.root+' '+SETTINGS_FOLD_ARROW+'{color:'+color+'!important}' : '';
}
const groups = {
  text: {shared:'sharedText',normalize:normalizeSharedText},
  titles: {shared:'sharedTitles',normalize:normalizeSharedTitles},
  buttons: {shared:'sharedButtons',normalize:normalizeSharedButtons},
  deleteThemeButton: {normalize:normalizeSharedButtons},
  foldArrows: {normalize:normalizeFoldArrows},
  fields: {shared:'sharedFields',normalize:normalizeSharedFields},
  panel: {shared:'sharedPanel',normalize:normalizePagePanel},
};

export function normalizePagePanel(value) {
  if (!object(value)) throw Error('页面背景板设置无效。');
  const {alpha,...settings} = value;
  const result = normalizeSharedPanel(settings);
  if (alpha !== undefined) {
    if (!Number.isInteger(alpha) || alpha < 0 || alpha > 100) throw Error('底色不透明度须为 0–100 的整数。');
    result.alpha = alpha;
  }
  return result;
}

export function normalizePageAppearance(value) {
  if (!object(value)) throw Error('页面外观设置无效。');
  const result = {};
  for (const [id,page] of Object.entries(value)) {
    if (!Object.hasOwn(TAVERN_PAGES,id) || !object(page)) throw Error('页面外观对象无效。');
    const active = {};
    for (const [group,entry] of Object.entries(page)) {
      if (!Object.hasOwn(groups,group) || (['deleteThemeButton','foldArrows'].includes(group) && id !== 'settings') || !object(entry) || Object.keys(entry).some(key=>key !== 'mode' && key !== 'values') ||
          (entry.mode !== undefined && entry.mode !== 'custom')) throw Error('页面外观分组无效。');
      const values = groups[group].normalize(entry.values === undefined ? {} : entry.values);
      if (entry.mode === 'custom' || Object.keys(values).length)
        active[group] = {...(entry.mode === 'custom' ? {mode:'custom'} : {}),values};
    }
    if (Object.keys(active).length) result[id] = active;
  }
  return result;
}

export function pageAppearanceValue(overrides,id,group) {
  const shared = overrides[groups[group].shared];
  const entry = overrides.pageAppearance?.[id]?.[group];
  if (entry?.mode !== 'custom') return shared;
  if (group === 'text' && entry.values.fontSource !== 'library') {
    const {font,fontSource,...values} = entry.values;
    return {...values,font:shared?.font,fontSource:shared?.fontSource};
  }
  return entry.values;
}

export function pageAppearanceRegions(overrides,group) {
  return Object.entries(TAVERN_PAGES).map(([id,page])=>({id,owner:page.root,value:pageAppearanceValue(overrides,id,group)}));
}
