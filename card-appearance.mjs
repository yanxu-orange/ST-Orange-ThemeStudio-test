import {normalizeEdging,edgingCss} from './card-edging.mjs';
import {CHAT_CARD} from './chat-layout.mjs';
import {normalizeSendMaterial,rgba} from './glass-material.mjs';

export const CARD_BORDER_COLOR = '#ffffff88';
export const CARD_SHADOW = '0 5px 25px #344b4210';
export const CARD_EDGES = Object.freeze(['top','right','bottom','left']);
export const CARD_SURFACE = CHAT_CARD+':not(.selected)';
const isObject = value=>!!value && typeof value === 'object' && !Array.isArray(value);
const ownsOnly = (value,keys)=>isObject(value) && Object.keys(value).every(key=>keys.includes(key));
const between = (value,max)=>Number.isFinite(value) && value >= 0 && value <= max;
const hex = value=>typeof value === 'string' && /^#[a-f0-9]{6}$/iu.test(value);

function color(value) {
  if (!hex(value)) throw Error('颜色需要六位 HEX 色号。');
  return value.toLowerCase();
}
function number(value,max) {
  if (!between(value,max)) throw Error('数值应为 0–'+max+'。');
  return value;
}
function normalizeBorder(value) {
  const keys = ['range','edges','source','color','width','style'];
  if (!ownsOnly(value,keys)) throw Error('卡片边框设置无效。');
  const border = {};
  for (const [key,options] of [
    ['range',['off','all','sides']],['source',['default','custom']],['style',['solid','dashed','dotted']],
  ]) if (Object.hasOwn(value,key)) {
    if (!options.includes(value[key])) throw Error('卡片边框选项无效。');
    border[key] = value[key];
  }
  if (Object.hasOwn(value,'edges')) {
    const edges = value.edges;
    if (!Array.isArray(edges) || new Set(edges).size !== edges.length || edges.some(edge=>!CARD_EDGES.includes(edge))) throw Error('卡片边框的边无效。');
    border.edges = CARD_EDGES.filter(edge=>edges.includes(edge));
  }
  if (Object.hasOwn(value,'color')) border.color = color(value.color);
  if (Object.hasOwn(value,'width')) border.width = number(value.width,12);
  return border;
}

export function normalizeCardAppearance(value) {
  if (!ownsOnly(value,['material','base','radius','border','shadow','accent','edging'])) throw Error('卡片外观设置无效。');
  const result = {};
  if (Object.hasOwn(value,'edging')) result.edging=normalizeEdging(value.edging);
  if (Object.hasOwn(value,'material')) {
    const material = normalizeSendMaterial(value.material,'卡片');
    if (material.mode !== 'native' || material.paper || material.custom || material.source !== 'shared') result.material = material;
  }
  if (Object.hasOwn(value,'base')) {
    if (!ownsOnly(value.base,['color','opacity'])) throw Error('卡片底色设置无效。');
    const base = {};
    if (Object.hasOwn(value.base,'color')) base.color = color(value.base.color);
    if (Object.hasOwn(value.base,'opacity')) base.opacity = number(value.base.opacity,100);
    if (Object.keys(base).length) result.base = base;
  }
  if (Object.hasOwn(value,'radius')) result.radius = number(value.radius,40);
  if (Object.hasOwn(value,'border')) {
    const border = normalizeBorder(value.border);
    if (Object.keys(border).length) result.border = border;
  }
  if (Object.hasOwn(value,'shadow')) {
    if (typeof value.shadow !== 'boolean') throw Error('卡片阴影设置无效。');
    result.shadow = value.shadow;
  }
  if (Object.hasOwn(value,'accent')) result.accent = color(value.accent);
  return result;
}

export function cardAppearanceCss(scope,value) {
  if (!value) return '';
  const card = scope+' '+CHAT_CARD;
  const rules = [];
  const declarations = [];
  if (value.radius !== undefined) declarations.push('border-radius:'+value.radius+'px');
  const b = value.border;
  if (b?.range === 'off') declarations.push('border-width:0');
  if (b?.range === 'all' || b?.range === 'sides') {
    const edges = b.range === 'all' ? CARD_EDGES : b.edges ?? CARD_EDGES;
    const widths = CARD_EDGES.map(edge=>edges.includes(edge) ? (b.width ?? 1)+'px' : '0').join(' ');
    declarations.push('border-width:'+widths,'border-style:'+(b.style ?? 'solid'),
      'border-color:'+(b.source === 'custom' ? b.color ?? CARD_BORDER_COLOR : CARD_BORDER_COLOR));
  }
  if (value.shadow !== undefined) declarations.push('box-shadow:'+(value.shadow ? CARD_SHADOW : 'none'));
  if (declarations.length) rules.push(card+'{'+declarations.join('!important;')+'!important}');
  if (value.base?.color) rules.push(scope+' '+CARD_SURFACE+'{background-color:'+rgba(value.base.color,(value.base.opacity ?? 100)/100)+'!important}');
  if (value.accent) rules.push(card+' > .mes_block > .mes_text blockquote{border-left-color:'+value.accent+
    '!important;background-color:'+rgba(value.accent,.08)+'!important}');
  if (value.edging) rules.push(edgingCss(card+':not(.selected)',value.edging));
  return rules.join('\n');
}
