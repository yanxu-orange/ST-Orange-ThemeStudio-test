import {normalizeBodyPaper} from './body-paper.mjs';
import {CHAT_CARD} from './chat-layout.mjs';
import {PARALLEL_FOOTER} from './chat-layout.mjs';
import {fontFamily,isFontId} from './font-library.mjs';
import {BODY_ART_FADE_SUPPORT,bodyPanelArtCss,normalizeBodyPanelArt} from './body-panel-art.mjs';
import {rgba} from './glass-material.mjs';

export const BODY_TEXT = CHAT_CARD+' > .mes_block > .mes_text';
const READING = BODY_TEXT+':not(:has(> #curEditTextarea))';
const SPECIAL = ['blockquote','pre','code','ul','ol','li','details','summary','table','thead','tbody','tfoot','tr','td','th','figure','figcaption',
  '.mes_reasoning','.mes_reasoning_details','.mes_buttons','.mes_edit_buttons','form','button','[role="button"]','[contenteditable]:not([contenteditable="false"])'];
const EMBEDDED = 'pre,code,ul,ol,li,blockquote,details,summary,table,img,picture,video,audio,iframe,svg,canvas,object,embed,form,button,input,select,textarea,[contenteditable],a[role="button"]';
export const BODY_NUMBERS = Object.freeze({
  weight:[100,900,50],size:[12,28,1],lineHeight:[1.2,2.6,.05],paragraphGap:[0,80,1],
  inset:[0,80,1],paddingLeft:[0,100,1],paddingRight:[0,100,1],lineWidth:[0,12,.25],
});
export const BODY_PANEL_DEFAULTS = Object.freeze({color:'#fffaf5',opacity:100,borderColor:'#ead6cf',radius:10,paddingY:12});

export function activeBodyFont(value) { return value?.fontSource === 'library' ? value.font : undefined; }

export function normalizeBodyText(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value) ||
      Object.keys(value).some(key=>!Object.hasOwn(BODY_NUMBERS,key) && !['fontSource','font','weightMode','indent','lineColor','dialogueColor','flow','inheritInlineInk'].includes(key)))
    throw Error('正文文字与排版设置无效。');
  const result = {};
  if (Object.hasOwn(value,'inheritInlineInk')) {
    if (value.inheritInlineInk !== true) throw Error('正文行内文字颜色设置无效。');
    result.inheritInlineInk = true;
  }
  if (Object.hasOwn(value,'flow')) {
    if (value.flow !== 'wide') throw Error('正文宽度选项无效。');
    result.flow = value.flow;
  }
  for (const [key,options] of [
    ['fontSource',['inherit','library']],['weightMode',['inherit','custom']],
  ]) if (Object.hasOwn(value,key)) {
    if (!options.includes(value[key])) throw Error('正文的字体或字重选项无效。');
    result[key] = value[key];
  }
  if (Object.hasOwn(value,'font')) {
    if (!isFontId(value.font)) throw Error('正文的字体选项无效。');
    result.font = value.font;
  }
  for (const [key,[min,max,step]] of Object.entries(BODY_NUMBERS)) if (Object.hasOwn(value,key)) {
    const n = value[key], steps = (n-min)/step;
    if (!Number.isFinite(n) || n < min || n > max || Math.abs(steps-Math.round(steps)) > 1e-8)
      throw Error('正文数值应为 '+min+'–'+max+'，步长为 '+step+'。');
    result[key] = n;
  }
  if (Object.hasOwn(value,'indent')) {
    if (typeof value.indent !== 'boolean') throw Error('首行缩进选项无效。');
    result.indent = value.indent;
  }
  for (const [key,label] of [['lineColor','线条颜色'],['dialogueColor','对白颜色']]) if (Object.hasOwn(value,key)) {
    if (typeof value[key] !== 'string' || !/^#[a-f0-9]{6}$/iu.test(value[key])) throw Error(label+'需要六位 HEX 色号。');
    result[key] = value[key].toLowerCase();
  }
  if (result.fontSource === 'inherit' && !result.font) delete result.fontSource;
  if (result.weightMode === 'inherit' && result.weight === undefined) delete result.weightMode;
  return result;
}

export function normalizeBodyPanel(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || typeof value.enabled !== 'boolean' ||
      Object.keys(value).some(key=>!['enabled','artwork','bodyPaper','paper'].includes(key) && !Object.hasOwn(BODY_PANEL_DEFAULTS,key))) throw Error('正文背景卡片设置无效。');
  const result = {enabled:value.enabled};
  if (value.bodyPaper !== undefined) result.bodyPaper=normalizeBodyPaper(value.bodyPaper);
  if (value.paper !== undefined && value.paper !== 1) {
    if(!Number.isInteger(value.paper)||value.paper<0||value.paper>3)throw Error('正文底纹无效。');
    result.paper=value.paper;
  }
  if (value.artwork !== undefined) result.artwork = normalizeBodyPanelArt(value.artwork);
  if (Object.hasOwn(value,'opacity')) {
    if (!Number.isInteger(value.opacity) || value.opacity < 0 || value.opacity > 100)
      throw Error('正文背景卡片的底色不透明度应为 0–100 的整数。');
    result.opacity = value.opacity;
  }
  for (const key of ['color','borderColor']) if (Object.hasOwn(value,key)) {
    if (typeof value[key] !== 'string' || !/^#[a-f0-9]{6}$/iu.test(value[key])) throw Error('背景卡片颜色需要六位 HEX 色号。');
    result[key] = value[key].toLowerCase();
  }
  for (const key of ['radius','paddingY']) if (Object.hasOwn(value,key)) {
    if (!Number.isFinite(value[key]) || value[key] < 0 || value[key] > 40) throw Error('背景卡片尺寸应为 0–40 px。');
    result[key] = value[key];
  }
  return result;
}

function paragraphSelector(body,last=false) {
  const exclusions = SPECIAL.map(selector=>selector+' p').join(',');
  const ordinary = ':not(:empty):not(:is('+exclusions+')):not(:has('+EMBEDDED+'))';
  const end=last?':last-child':'';
  return body+' > p'+ordinary+end+','+body+' > :is(.text_segment,.custom-text_segment)'+end+' p'+ordinary+end;
}

function rule(selector,properties) {
  if (!Object.keys(properties).length) return '';
  return selector+'{'+Object.entries(properties).map(([key,value])=>key+':'+value+'!important').join(';')+'}';
}

export function bodyTextCss(scope,value,panel,sharedFont,artUrls={},ref=(_,item)=>item,artRef) {
  if (!value && !panel?.enabled && !sharedFont) return '';
  value ??= {};
  const body = scope+' '+READING;
  const props = {}, paragraphs = {}, geometry = {};
  const font = fontFamily(activeBodyFont(value) ?? sharedFont);
  if (font) props['font-family'] = ref('bodyFont','"'+font+'",var(--mainFontFamily,serif)');
  if (value.size !== undefined) props['font-size'] = 'calc('+ref('bodySize',value.size+'px')+' * var(--fontScale, 1))';
  if (value.weightMode === 'custom') props['font-weight'] = value.weight ?? 400;
  if (value.lineHeight !== undefined) props['line-height'] = value.lineHeight;
  else if (value.size !== undefined) props['line-height'] = 1.5;
  const reserve = panel?.enabled ? 98 : 96;
  const line = value.lineWidth ?? 0;
  const inset = value.inset === undefined ? '0px' : 'min('+value.inset+'px,max(0px,calc((100% - '+(reserve+line)+'px) / 2)))';
  if (value.inset !== undefined) {
    geometry['box-sizing'] = 'border-box';
    geometry.width = 'auto';
    geometry['margin-inline'] = inset;
  }
  const desiredPadding = (value.paddingLeft ?? 0)+(value.paddingRight ?? 0);
  for (const [key,side] of [['paddingLeft','padding-left'],['paddingRight','padding-right']]) if (value[key] !== undefined) {
    const share = desiredPadding ? value[key]/desiredPadding : 0;
    geometry[side] = share ? 'min('+value[key]+'px,max(0px,calc((100% - '+(reserve+line)+'px - 2 * '+inset+') * '+share+')))' : '0px';
  }
  if (value.lineWidth !== undefined) geometry['border-left'] = line ? line+'px solid '+(value.lineColor ?? '#e48fa6') : '0';
  if (value.paragraphGap !== undefined) {
    paragraphs['margin-top'] = '0';
    paragraphs['margin-bottom'] = value.paragraphGap+'px';
  }
  if (value.indent !== undefined) paragraphs['text-indent'] = value.indent ? '2em' : '0';
  const inlineInk = value.inheritInlineInk
    ? rule(body+' :is(em,q):not(:is(blockquote *,pre *,code *))',{color:'inherit','text-shadow':'none'}) : '';
  const dialogueCss = value.dialogueColor
    ? rule(body+' :is(q,q :is(em,i,strong,b)):not(:is(blockquote *,pre *,code *,.mes_reasoning *))',
      {color:ref('dialogueInk',value.dialogueColor),'text-shadow':'none'}) : '';
  const finalParagraph = value.paragraphGap===undefined ? '' : rule(paragraphSelector(body,true),{
    'margin-bottom':'var('+PARALLEL_FOOTER.paragraphEnd+','+value.paragraphGap+'px)',
  });
  const paragraphCss = rule(paragraphSelector(body),paragraphs)+finalParagraph+inlineInk+dialogueCss;
  if (!panel?.enabled) return rule(body,{...props,...geometry})+paragraphCss;
  const current = {...BODY_PANEL_DEFAULTS,...panel};
  const border = '1px solid '+current.borderColor;
  const fill = current.opacity === 100 ? current.color : rgba(current.color,current.opacity/100);
  const surface = scope+' '+BODY_TEXT;
  const fades = artRef ? {} : undefined;
  const art = bodyPanelArtCss(artUrls,current.artwork?.veil,current.color,artRef,current.paperLayers,current.opacity,fades);
  const fadeCss = fades && Object.keys(fades).length ? '@supports ('+BODY_ART_FADE_SUPPORT+'){'+rule(surface,fades)+'}' : '';
  const panelCss = rule(surface,{...geometry,...art,
    'background-color':fill,'border-top':border,'border-right':border,'border-bottom':border,
    'border-left':line ? geometry['border-left'] : border,
    'border-radius':current.radius+'px','padding-block':current.paddingY+'px',
    ...artUrls.top && {'padding-block-start':Math.max(23,current.paddingY)+'px'},
  });
  const editCss = rule(surface+' > textarea#curEditTextarea.edit_textarea',{'background-color':'transparent',color:'inherit'});
  return rule(body,props)+paragraphCss+panelCss+fadeCss+editCss;
}
