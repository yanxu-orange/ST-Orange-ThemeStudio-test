import {specialCaptionKeys,normalizeSpecialCaption} from './caption-special.mjs';
import {DECORATION_TEXT_MAX} from './decoration-text.mjs';
import {decorationKeys,validateDecoration,decorationCss} from './decoration-text.mjs';
import {layerBundle,nameOkay} from './send-art-model.mjs';
import {fontFamily,isFontId} from './font-library.mjs';
import {uniqueId} from './unique-id.mjs';

export const FOOTER_TEXT_LIMIT = 20;
export const FOOTER_TEXT_NUMBERS = Object.freeze({
  width:[10,100,1],scaleX:[.5,2,.001],x:[-100,100,1],y:[-400,400,1],size:[8,200,1],lineHeight:[1,3,.05],
});
export const FOOTER_TEXT_DEFAULTS = Object.freeze({
  scope:'both',visible:true,widthMode:'full',width:100,scaleX:1,x:0,y:0,fontSource:'inherit',size:14,lineHeight:1.6,
});
const allowed = [...specialCaptionKeys,...decorationKeys,'id','name','bundle','gapBefore','content','scope','visible','widthMode','fontSource','font','weight','color',...Object.keys(FOOTER_TEXT_NUMBERS)];

export function normalizeFooterText(items,{avatar=false}={}) {
  if (!Array.isArray(items) || items.length > FOOTER_TEXT_LIMIT) throw Error('最多添加 20 条装饰文字。');
  const ids = new Set();
  return items.map(item=>{
    if (!item || typeof item !== 'object' || Array.isArray(item) || Object.keys(item).some(key=>!allowed.includes(key)) ||
        typeof item.id !== 'string' || !/^[\w-]{1,80}$/u.test(item.id) || ids.has(item.id) ||
        typeof item.content !== 'string' || item.content.length > DECORATION_TEXT_MAX || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/u.test(item.content))
      throw Error('装饰文字无效，每条最多输入 '+DECORATION_TEXT_MAX+' 个字符。');
    ids.add(item.id);
    validateDecoration(item);
    if(item.gapBefore!==undefined&&(avatar||!Number.isInteger(item.gapBefore)||item.gapBefore<0||item.gapBefore>60))throw Error('楼尾段距应为 0–60 px。');
    if (item.name !== undefined && !nameOkay(item.name)) throw Error('图层名称无效。');
    const next = {id:item.id,content:item.content.replace(/\r\n?/gu,'\n')};
    Object.assign(next,normalizeSpecialCaption(item,next.content));
    for (const key of decorationKeys) if (Object.hasOwn(item,key)) next[key]=item[key];
    if(item.gapBefore)next.gapBefore=item.gapBefore;
    if (item.name) next.name=item.name.trim();
    if (item.bundle !== undefined) next.bundle=layerBundle(item.bundle);
    for (const [key,options] of [
      ['scope',['both','ai','user']],['visible',[false,true]],['widthMode',[avatar ? 'auto' : 'full','custom']],
      ['fontSource',['inherit','library','mono']],
      ['weight',[100,200,300,400,500,600,700,800,900]],
    ]) if (Object.hasOwn(item,key)) {
      if (!options.includes(item[key])) throw Error('装饰文字选项无效。');
      next[key] = item[key];
    }
    if (Object.hasOwn(item,'font')) {
      if (!isFontId(item.font)) throw Error('装饰文字字体无效。');
      next.font = item.font;
    }
    for (const [key,[min,max,step]] of Object.entries(FOOTER_TEXT_NUMBERS)) if (Object.hasOwn(item,key)) {
      const value = item[key], steps=(value-min)/step;
      if (!Number.isFinite(value) || value < min || value > max || Math.abs(steps-Math.round(steps)) > 1e-8)
        throw Error('装饰文字数值应为 '+min+'–'+max+'，步长为 '+step+'。');
      next[key] = value;
    }
    if (Object.hasOwn(item,'color')) {
      if (typeof item.color !== 'string' || !/^#[a-f0-9]{6}$/iu.test(item.color)) throw Error('文案颜色需要六位 HEX 色号。');
      next.color = item.color.toLowerCase();
    }
    if (next.fontSource === 'inherit' && !next.font) delete next.fontSource;
    return next;
  });
}

export function createFooterText(id = uniqueId()) { return {id,content:''}; }

export function visibleFooterText(items,role) {
  return (items ?? []).filter(item=>item.visible !== false && item.content.trim() &&
    (!item.scope || item.scope === 'both' || item.scope === role));
}

export function footerTextFonts(items) {
  return (items ?? []).filter(item=>item.visible !== false && item.content.trim()).flatMap(item=>[item,item.inlineTitle].filter(part=>part?.fontSource==='library').map(part=>part.font));
}

export function footerTextCss(item) {
  const values = {...FOOTER_TEXT_DEFAULTS,...item};
  const font = values.fontSource === 'library' && fontFamily(values.font);
  const width = values.widthMode === 'custom' ? values.width : 100;
  const declarations = {
    ...decorationCss(item),
    ...(item.gapBefore?{'margin-block-start':item.gapBefore+'px'}:{}),
    width:width+'%',left:values.x+'%',transform:'translateY('+values.y+'px) scaleX('+values.scaleX+')',
    'font-size':values.size+'px','line-height':values.lineHeight,
    ...(font ? {'font-family':'"'+font+'",var(--mainFontFamily,serif)'} : {}),
    ...(values.weight ? {'font-weight':values.weight} : {}),
    ...(values.color ? {color:values.color} : {}),
  };
  return Object.entries(declarations).map(([key,value])=>key+':'+value).join(';');
}

export function footerTextClearance(rows,flowHeight) {
  const top = Math.min(0,...rows.map(row=>row.top+row.shift));
  const end = Math.max(flowHeight,...rows.map(row=>row.top+row.height+row.shift));
  return {before:Math.max(12,-top),after:Math.max(0,end-flowHeight)};
}
