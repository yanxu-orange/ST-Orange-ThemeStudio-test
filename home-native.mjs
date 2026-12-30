import {fontFamily,isExternalFontId,isFontId} from './font-library.mjs';

const header = '#chat > .welcomePanel > .welcomeHeaderTitle > ';
export const HOME_OBJECTS = Object.freeze({
  homeLogo:{name:'酒馆标志',selector:header+'.welcomeHeaderLogo'},
  homeRecentTitle:{name:'最近聊天标题',selector:'#chat > .welcomePanel > .welcomeHeader > .recentChatsTitle'},
  homeVersion:{name:'版本文字',selector:header+'.welcomeHeaderVersionDisplay'},
  gear:{name:'设置按钮',selector:header+'.recentChatsSettings'},
  homeShow:{name:'展开按钮',selector:header+'.showRecentChats'},
  homeHide:{name:'收起按钮',selector:header+'.hideRecentChats'},
});
export const HOME_BUTTONS = ['gear','homeShow','homeHide'];
export const HOME_DIMENSIONS = Object.freeze({
  logoSize:[8,200],radius:[0,100],x:[-100,100],y:[-400,400],buttonWidth:[16,200],versionWidth:[10,100],size:[8,200],initialSize:[8,200],
});
export const HOME_WEIGHTS = [100,200,300,400,500,600,700,800,900];
const rootFields = Object.keys(HOME_OBJECTS);
const versionFields = ['x','y','versionWidth','size','color','weight','fontSource','font','initial','initialSizeSource','initialSize','initialColorSource','initialColor'];
const own = (record,key)=>Object.hasOwn(record,key);
const object = value=>!!value && typeof value === 'object' && !Array.isArray(value);

function normalizePart(value,fields) {
  if (!object(value) || Object.keys(value).some(key=>!fields.includes(key))) throw Error('首页原生外观设置无效。');
  const result = {};
  for (const key of fields) {
    if (!own(value,key)) continue;
    let field = value[key];
    const limits = HOME_DIMENSIONS[key];
    if (limits && (!Number.isInteger(field) || field<limits[0] || field>limits[1]))
      throw Error('请输入 '+limits[0]+'–'+limits[1]+' 的整数。');
    if (['color','initialColor'].includes(key)) {
      if (typeof field !== 'string' || !/^#[a-f0-9]{6}$/iu.test(field)) throw Error('请输入完整的 6 位颜色代码。');
      field = field.toLowerCase();
    }
    if (key === 'align' && !['left','center','right'].includes(field)) throw Error('标题对齐方式无效。');
    if (key === 'weight' && !HOME_WEIGHTS.includes(field)) throw Error('版本字重无效。');
    if (key === 'fontSource' && !['shared','library'].includes(field) ||
        ['initialSizeSource','initialColorSource'].includes(key) && !['inherit','custom'].includes(field))
      throw Error('首页样式来源无效。');
    if (key === 'font' && !isFontId(field)) throw Error('找不到所选字体。');
    if (['initial','hidden'].includes(key) && typeof field !== 'boolean') throw Error('首页显示设置无效。');
    result[key] = field;
  }
  return result;
}

export function normalizeHomeNative(value) {
  if (!object(value) || Object.keys(value).some(key=>!rootFields.includes(key))) throw Error('首页原生外观设置无效。');
  const result = {};
  for (const [id,entry] of Object.entries(value)) {
    const fields = id === 'homeLogo' ? ['hidden','logoSize','radius','x','y'] :
      id === 'homeRecentTitle' ? ['hidden','size','weight','color','align','x','y'] : id === 'homeVersion' ? ['hidden',...versionFields] :
      ['hidden','x','y','size','buttonWidth',...(id === 'gear' ? [] : ['color'])];
    const normalized = normalizePart(entry,fields);
    if (Object.keys(normalized).length) result[id] = normalized;
  }
  return result;
}

// The three controls share a parent, so a delta keeps their individual offsets.
export function moveHomeButtons(settings,id,axis,value) {
  if (!HOME_BUTTONS.includes(id) || !['x','y'].includes(axis)) throw Error('请选择首页按钮的位置。');
  const delta = (value ?? 0) - (settings?.[id]?.[axis] ?? 0);
  const next = {...settings};
  for (const button of HOME_BUTTONS) {
    const part = {...next[button]};
    const offset = (part[axis] ?? 0) + delta;
    if (offset === 0) delete part[axis];
    else part[axis] = offset;
    next[button] = part;
  }
  return normalizeHomeNative(next);
}

export const homeVersionFont = version=>!version?.hidden && version?.fontSource === 'library' ? version.font : undefined;

function dimensions(value) {
  const rules = [];
  if (value.x !== undefined || value.y !== undefined) {
    rules.push('position:relative');
    if (value.x !== undefined) rules.push('left:'+value.x+'%');
    if (value.y !== undefined) rules.push('top:'+value.y+'px');
  }
  return rules;
}

function cssBlock(selector,rules) {
  return rules.length ? selector+'{'+rules.map(rule=>rule+'!important').join(';')+'}' : '';
}

export function homeNativeCss(scope,settings) {
  const css = [];
  if(settings?.homeLogo?.hidden && settings.homeVersion && !settings.homeVersion.hidden){
    const header=scope+' #chat > .welcomePanel > .welcomeHeaderTitle';
    css.push(`${header}{gap:6px;align-items:center;min-width:0;flex:0 0 auto;padding:4px 0 8px;border-bottom:1px solid var(--SmartThemeBorderColor)}
${header} > :is(.recentChatsSettings,.showRecentChats,.hideRecentChats){position:static;flex:0 0 34px;min-height:34px;margin:0;text-align:center;line-height:34px;opacity:.85;color:inherit}`);
  }
  for (const [id,value] of Object.entries(settings ?? {})) {
    const target = scope+' '+HOME_OBJECTS[id].selector;
    if (value.hidden) {
      css.push(cssBlock(target,['display:none']));
      continue;
    }
    const layout = dimensions(value);
    if (id === 'homeLogo') {
      if (value.logoSize !== undefined) layout.push('width:'+value.logoSize+'px','height:'+value.logoSize+'px','object-fit:contain','flex-shrink:0');
      if (value.radius !== undefined) layout.push('border-radius:'+value.radius+'px');
      css.push(cssBlock(target,layout));
    } else if (id === 'homeRecentTitle') {
      if (value.size !== undefined) layout.push('font-size:'+value.size+'px');
      if (value.weight) layout.push('font-weight:'+value.weight);
      if (value.color) layout.push('color:'+value.color);
      if (value.align) layout.push('text-align:'+value.align);
      css.push(cssBlock(target,layout));
    } else if (id === 'homeVersion') {
      if (value.versionWidth !== undefined)
        layout.push('inline-size:'+value.versionWidth+'%','flex:0 1 auto','min-inline-size:0','white-space:normal','overflow-wrap:anywhere');
      if (value.size !== undefined) layout.push('font-size:'+value.size+'px');
      if (value.color) layout.push('color:'+value.color);
      if (value.weight) layout.push('font-weight:'+value.weight);
      const id = homeVersionFont(value), font = fontFamily(id);
      if (font) layout.push('font-family:"'+font+'",'+(isExternalFontId(id) ? 'var(--mainFontFamily,serif)' : 'serif'));
      const initial = [];
      if (value.initial && value.initialSizeSource === 'custom' && value.initialSize !== undefined)
        initial.push('font-size:'+value.initialSize+'px');
      if (value.initial && value.initialColorSource === 'custom' && value.initialColor)
        initial.push('color:'+value.initialColor);
      if (initial.length) layout.push('display:inline-block');
      css.push(cssBlock(target,layout),cssBlock(target+'::first-letter',initial));
    } else {
      if (value.buttonWidth !== undefined)
        layout.push('inline-size:'+value.buttonWidth+'px','max-inline-size:100%','box-sizing:border-box');
      const glyph = [];
      if (value.size !== undefined) glyph.push('font-size:'+value.size+'px');
      if (value.color) glyph.push('color:'+value.color);
      css.push(cssBlock(target,layout),cssBlock(target+' > i',glyph));
    }
  }
  return css.filter(Boolean).join('\n');
}
