import {isFontId} from './font-library.mjs';
import {SHARED_TITLE_WEIGHTS} from './shared-titles.mjs';
import {TAVERN_PAGES} from './tavern-page-roots.mjs';
import {canReplaceNativePageTitle} from './page-head-content.mjs';

export const SUBTITLE_TEXT_MAX = 160;
export const SUBTITLE_LIMITS = Object.freeze({size:[8,60],lineHeight:[1,3],letterSpacing:[-2,10]});
export const TITLE_DECORATION_LIMITS = Object.freeze({size:[2,40],x:[-80,80],y:[-80,80]});
export const TITLE_DECORATION_DEFAULTS = Object.freeze({shape:'square',color:'#b53232',size:8,x:0,y:0});
export const TITLE_DECORATION_SHAPES = Object.freeze({square:'方块',dot:'圆点',line:'线条'});

const presetRows = ['#kobold_api-presets','#novel_api-presets','#openai_api-presets > div','#textgenerationwebui_api-presets'].map(root=>root+' > .standoutHeader');
const span = text=>'span[data-i18n="'+text+'"]';
const main = text=>'h3 > '+span(text);
const presetTitle = row=>row+' > strong > span[data-i18n]';
const settingsTitle = '[name="userSettingsRowOne"] '+main('User Settings');
const characterTitle = '#rm_button_selected_ch > h2';

export const NATIVE_TITLE_TEXT = Object.freeze({
  presets:{openai:presetTitle(presetRows[2]),kobold:presetTitle(presetRows[0]),novel:presetTitle(presetRows[1]),textgen:presetTitle(presetRows[3])},
  connection:{api:'#title_api',profile:main('Connection Profile')},
  formatting:{title:main('Advanced Formatting')},
  worldbook:{title:main('Worlds/Lorebooks')},
  backgrounds:{title:'#bg-header-fixed '+main('Backgrounds')},
  extensions:{title:'.extensions_block > .flex-container > h3[data-i18n="Extensions"]'},
  personas:{title:main('Persona Management')},
});

export const nativeTitleLabel = Object.freeze({api:'API',profile:'连接档案',openai:'聊天补全',kobold:'Kobold',novel:'NovelAI',textgen:'文本补全'});
const object = value=>value && typeof value === 'object' && !Array.isArray(value);
function checkKeys(value,keys,message) {
  if (!object(value) || Object.keys(value).some(key=>!keys.includes(key))) throw Error(message);
}
function number(raw,min,max) {
  if (!Number.isFinite(raw) || raw < min || raw > max) throw Error('请输入 '+min+'–'+max+' 的数值。');
  return raw;
}
function color(raw) {
  if (typeof raw !== 'string' || !/^#[a-f0-9]{6}$/iu.test(raw)) throw Error('请输入完整的 6 位颜色代码。');
  return raw.toLowerCase();
}

function normalizeSubtitle(page,value) {
  checkKeys(value,['texts','style'],'页面副标题设置无效。');
  const texts = {}, style = {};
  const inputTexts = value.texts === undefined ? {} : value.texts;
  checkKeys(inputTexts,Object.keys(NATIVE_TITLE_TEXT[page]),'副标题文案目标无效。');
  for (const [target,text] of Object.entries(inputTexts)) {
    if (typeof text !== 'string' || text.length > SUBTITLE_TEXT_MAX) throw Error('副标题最多 160 个字符。');
    if (text.trim()) texts[target] = text;
  }
  const input = value.style === undefined ? {} : value.style;
  checkKeys(input,['fontSource','font','color','weight',...Object.keys(SUBTITLE_LIMITS)],'副标题文字外观无效。');
  if (input.fontSource !== undefined && input.fontSource !== 'library') throw Error('副标题字体来源无效。');
  if (input.fontSource) style.fontSource = input.fontSource;
  if (input.font !== undefined) {
    if (!isFontId(input.font)) throw Error('找不到所选字体。');
    style.font = input.font;
  }
  if (input.color !== undefined) style.color = color(input.color);
  if (input.weight !== undefined) {
    if (!SHARED_TITLE_WEIGHTS.includes(input.weight)) throw Error('副标题字重无效。');
    style.weight = input.weight;
  }
  for (const [key,range] of Object.entries(SUBTITLE_LIMITS)) if (input[key] !== undefined) style[key] = number(input[key],...range);
  return {texts,style};
}

function normalizeDecoration(value) {
  checkKeys(value,['enabled','shape','color',...Object.keys(TITLE_DECORATION_LIMITS)],'页面标题装饰无效。');
  const result = {};
  if (value.enabled !== undefined && typeof value.enabled !== 'boolean') throw Error('显示装饰设置无效。');
  if (value.enabled) result.enabled = true;
  if (value.shape !== undefined) {
    if (!Object.hasOwn(TITLE_DECORATION_SHAPES,value.shape)) throw Error('标题装饰形状无效。');
    result.shape = value.shape;
  }
  if (value.color !== undefined) result.color = color(value.color);
  for (const [key,range] of Object.entries(TITLE_DECORATION_LIMITS)) if (value[key] !== undefined) result[key] = number(value[key],...range);
  return result;
}

export function normalizePageHeaderAppearance(value) {
  checkKeys(value,Object.keys(TAVERN_PAGES),'页面标题设置无效。');
  const result = {};
  for (const [page,entry] of Object.entries(value)) {
    checkKeys(entry,Object.hasOwn(NATIVE_TITLE_TEXT,page)?['modifyLayout','subtitle','decoration']:['modifyLayout'],'页面标题分组无效。');
    const head = {};
    if (entry.modifyLayout !== undefined && typeof entry.modifyLayout !== 'boolean') throw Error('标题排版开关无效。');
    const modifyLayout = entry.modifyLayout ?? false;
    if (entry.subtitle !== undefined) {
      const subtitle = normalizeSubtitle(page,entry.subtitle);
      if (Object.keys(subtitle.texts).length || Object.keys(subtitle.style).length)
        head.subtitle = subtitle;
    }
    if (entry.decoration !== undefined) {
      const decoration = normalizeDecoration(entry.decoration);
      if (Object.keys(decoration).length) head.decoration = decoration;
    }
    if (modifyLayout || Object.keys(head).length) result[page] = {modifyLayout,...head};
  }
  return result;
}

export function headSubtitleFont(style) { return style?.fontSource === 'library' ? style.font : undefined; }

const nativeControls = 'a,button,input,select,textarea,summary,[role="button"],.menu_button,.drag-grabber';
export const primaryTitleSelectors = page=>page === 'connection' ? [NATIVE_TITLE_TEXT.connection.api] :
  Object.values(ALL_NATIVE_PAGE_TITLES[page] ?? {});
export const replaceableTitleSelectors = page=>primaryTitleSelectors(page).map(selector=>selector+':not(:has('+nativeControls+'))');

export function visibleHeaderReplacement(page,mode,node) {
  if (!canReplaceNativePageTitle(page) || !['new','image'].includes(mode) ||
      !node?.isConnected) return false;
  const root = node.closest(TAVERN_PAGES[page].root);
  if (!root || !root.querySelector(replaceableTitleSelectors(page).join(','))) return false;
  if (![...node.getClientRects()].some(rect=>rect.width > 0 && rect.height > 0)) return false;
  if (node.checkVisibility?.({opacityProperty:true,visibilityProperty:true,contentVisibilityAuto:true}) === false) return false;
  const style = node.ownerDocument.defaultView.getComputedStyle(node);
  if (style.visibility !== 'visible' || Number(style.opacity) === 0) return false;
  return mode==='image' ? node.complete && node.naturalWidth>0 : !!node.textContent.trim();
}

export const ALL_NATIVE_PAGE_TITLES = {...NATIVE_TITLE_TEXT,presets:Object.fromEntries(presetRows.map((row,index)=>[index,presetTitle(row)])),
  settings:{title:settingsTitle},characters:{title:characterTitle}};
