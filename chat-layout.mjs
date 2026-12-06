const CHAT = '#sheld > #chat';
const FORM = '#sheld > #form_sheld';
const MESSAGE = '.mes[mesid]:not([mesid=""],[type="assistant_message"],[type="welcome_prompt"],[is_system="true"],[is_system="1"],[data-system="true"],[hidden],.displayNone)';
export const CHAT_CARD = CHAT+' > '+MESSAGE;

export const CHAT_WIDTH = Object.freeze({min:320,max:2000,default:780});
export const CARD_DIMENSIONS = Object.freeze({max:[320,900],gap:[0,120],gutter:[0,80],padding:[0,80]});
export const DEFAULT_CARD_WIDTH = 740;
const MIN_CARD_CONTENT = 144;

const object = value=>!!value && typeof value === 'object' && !Array.isArray(value);
const range = (n,min,max)=>Number.isFinite(n) && n >= min && n <= max;

export function normalizeChatWidth(value) {
  if (!object(value) || Object.keys(value).some(key=>!['mode','max'].includes(key)) ||
      !['native','shared'].includes(value.mode)) throw Error('聊天与输入区宽度设置无效。');
  if (value.max !== undefined && !range(value.max,CHAT_WIDTH.min,CHAT_WIDTH.max)) throw Error('共用最大宽度应为 320–2000 px。');
  return value.max === undefined ? {mode:value.mode} : {mode:value.mode,max:value.max};
}

export function normalizeCardLayout(value) {
  if (!object(value) || Object.keys(value).some(key=>key !== 'mode' && !Object.hasOwn(CARD_DIMENSIONS,key)) ||
      value.mode !== undefined && !['fill','limit'].includes(value.mode)) throw Error('卡片宽度与间距设置无效。');
  const result = {};
  if (value.mode !== undefined) result.mode = value.mode;
  for (const [key,bounds] of Object.entries(CARD_DIMENSIONS)) {
    if (value[key] === undefined) continue;
    if (!range(value[key],...bounds)) throw Error('卡片数值应为 '+bounds[0]+'–'+bounds[1]+' px。');
    result[key] = value[key];
  }
  return result;
}

export function chatLayoutCss(scope,shared,card) {
  const rules = [];
  const target = scope+' '+CHAT_CARD;
  if (shared?.mode === 'shared') {
    const max = shared.max ?? CHAT_WIDTH.default;
    rules.push(scope+' '+CHAT+','+scope+' '+FORM+
      '{box-sizing:border-box!important;width:100%!important;min-width:0!important;max-width:'+max+'px!important;margin-inline:auto!important}');
  }
  const sizing = [];
  const gutter = card?.gutter;
  if (card?.mode || gutter !== undefined) {
    const width = gutter === undefined ? '100%' : 'max(0px,calc(100% - '+2*gutter+'px))';
    sizing.push('margin-inline:auto','min-width:0','width:'+width);
    if (card?.mode) sizing.push('max-width:'+(card.mode === 'fill' ? 'none' : (card.max ?? DEFAULT_CARD_WIDTH)+'px'));
  }
  if (card?.padding !== undefined) {
    const cap = card.mode === 'limit' ? card.max ?? DEFAULT_CARD_WIDTH : Infinity;
    const horizontal = Math.min(card.padding,(cap-MIN_CARD_CONTENT)/2);
    const available = 'max(0px,calc((100% - '+(2*(gutter ?? 0)+MIN_CARD_CONTENT)+'px) / 2))';
    sizing.push('padding-block:'+card.padding+'px','padding-inline:min('+horizontal+'px,'+available+')');
  }
  if (sizing.length) rules.push(target+'{box-sizing:border-box!important;'+sizing.join('!important;')+'!important}');
  if (card?.gap !== undefined) {
    rules.push(target+':has(+ '+MESSAGE+'){margin-bottom:'+card.gap+'px!important}',
      target+' + '+MESSAGE+'{margin-top:0!important}');
  }
  return rules.join('\n');
}
