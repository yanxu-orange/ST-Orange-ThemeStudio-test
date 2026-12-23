import {actionMinimum} from './button-readability.mjs';
import {movesSwipeGroup} from './swipe-group.mjs';

const CHAT = '#sheld > #chat';
const FORM = '#sheld > #form_sheld';
const MESSAGE = '.mes[mesid]:not([mesid=""],[type="assistant_message"],[type="welcome_prompt"],[is_system="true"],[is_system="1"],[data-system="true"],[hidden],.displayNone)';
export const CHAT_CARD = CHAT+' > '+MESSAGE;

export const CHAT_WIDTH = Object.freeze({min:320,max:2000,default:780});
export const CARD_DIMENSIONS = Object.freeze({max:[320,900],gap:[0,120],gutter:[0,80],padding:[0,80],footerHeight:[1,1000]});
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
  if (!object(value) || Object.keys(value).some(key=>!['mode','footerBar'].includes(key) && !Object.hasOwn(CARD_DIMENSIONS,key)) ||
      value.mode !== undefined && !['fill','limit'].includes(value.mode)) throw Error('卡片宽度与间距设置无效。');
  const result = {};
  if(value.footerBar!==undefined){
    if(![true,false,'outline','split','paper'].includes(value.footerBar))throw Error('卡片底栏设置无效。');
    result.footerBar=value.footerBar;
  }
  if (value.mode !== undefined) result.mode = value.mode;
  for (const [key,bounds] of Object.entries(CARD_DIMENSIONS)) {
    if (value[key] === undefined) continue;
    if (!range(value[key],...bounds)) throw Error('卡片数值应为 '+bounds[0]+'–'+bounds[1]+' px。');
    result[key] = value[key];
  }
  return result;
}

// The scrollbar is cosmetic. Keep wheel, touch and keyboard scrolling native.
export function chatScrollbarCss(scope,hidden){
  const chat=scope+' '+CHAT;
  return hidden
    ? chat+'{scrollbar-width:none!important;scrollbar-gutter:auto!important}'+chat+'::-webkit-scrollbar{display:none!important;width:0!important}'
    : chat+'{scrollbar-gutter:stable both-edges!important}';
}

export const PARALLEL_FOOTER = Object.freeze({
  gap:6, row:32, statInset:2, actionInset:10, actionTop:7,
  nativeTail:':is(.otl-footer,.otl-native-footer,.lantai-latest-summary,.lantai-workshop-results,.lantai-round-record,.lantai-world-briefing)',
  space:'--huijing-parallel-footer-space', top:'--huijing-parallel-footer-action-top',
  edge:'--huijing-parallel-footer-action-edge', paragraphEnd:'--huijing-parallel-footer-paragraph-end',
});

export const PAPER_STACK_WIDTH=340;
export function paperStackWidth(pair) {
  const shift=pair?.more?.region==='footer'?Math.max(0,-(pair.more.x??0)-48):0;
  return PAPER_STACK_WIDTH+shift+2*(actionMinimum(pair)-48);
}
export function footerDivider(swipes) {
  const ink=swipes?.colorSource==='custom' && swipes.color || 'currentColor';
  return '1px solid color-mix(in srgb,'+ink+' 24%,transparent)';
}

export function chatLayoutCss(scope,shared,card,swipes,controls) {
  const rules = [];
  const target = scope+' '+CHAT_CARD;
  if (shared?.mode === 'shared') {
    const max = shared.max ?? CHAT_WIDTH.default;
    rules.push(scope+' '+CHAT+','+scope+' '+FORM+
      '{box-sizing:border-box!important;width:100%!important;min-width:0!important;max-width:'+max+'px!important;margin-inline:auto!important}');
  }
  // Tavern reserves one side for its swipe arrow. A footer owns its own row.
  // Keep the native inset when the user restores side controls.
  if(movesSwipeGroup(swipes) && swipes.region==='footer'){
    rules.push(target+' > .mes_block{--mes-right-spacing:0px}');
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
  if(card?.footerBar){
    const block=target+' > .mes_block',buttons=block+' > .ch_name > .mes_buttons';
    const paper=card.footerBar==='paper';
    const split=card.footerBar==='split', outlined=card.footerBar==='outline';
    const stats=block+' > [data-huijing-v2-stats-row]';
    rules.push(
      target+'{--huijing-footer-bar:1;--huijing-footer-split:'+(split?1:0)+';container-type:inline-size!important}',
      target+' > .mesAvatarWrapper{padding-block-end:0!important}',
      block+'{--hj-action-slot:clamp(var(--hj-min-action,48px),10cqi,74px);padding-inline-start:0!important}',
      target+':is(:not([bookmark_link]),[bookmark_link=""]) .mes_bookmark{display:none!important}',
      buttons+' > .extraMesButtons.visible[data-huijing-v2-message-shift]{box-sizing:border-box!important;background:var(--SmartThemeBlurTintColor,Canvas)!important;backdrop-filter:blur(12px);padding:5px!important;border-radius:6px!important;justify-content:'+(split?'flex-start':'flex-end')+'!important}',
      buttons+' > .extraMesButtons.visible > .mes_button{opacity:.85!important}',
      stats+'{margin-top:'+PARALLEL_FOOTER.gap+'px!important;min-height:'+PARALLEL_FOOTER.row+'px!important;align-items:center!important;'+
        (paper?'padding-left:3px!important;column-gap:clamp(9px,3cqi,18px)!important;row-gap:4px!important;':'column-gap:0!important;')+
        (split?'justify-content:space-between!important;':'padding-right:clamp(var(--hj-reserve-actions,120px),27%,190px)!important;')+
        (outlined?'outline:1px solid color-mix(in srgb,currentColor 22%,transparent);outline-offset:-1px;border-radius:8px;min-height:44px!important;padding-left:8px!important;':'')+'}',
      ...split||paper?[]:[
        stats+' > [data-huijing-v2-stats-cell]:not([data-huijing-v2-stat-align]){flex:1 1 0;min-width:max-content}',
        stats+' > [data-huijing-v2-stats-cell] + [data-huijing-v2-stats-cell]{border-inline-start:1px solid color-mix(in srgb,currentColor 25%,transparent);padding-left:6px}',
      ],
      ...split?[]:[
        stats+' + [data-huijing-v2-message-button-space="footer"]{margin-top:-'+(outlined?44:32)+'px!important;min-height:'+(outlined?44:32)+'px!important}'
      ],
      buttons+' > :is(.mes_edit,.extraMesButtonsHint):not(.displayNone,[hidden],[style*="display: none"]){opacity:1!important;filter:none!important;text-shadow:none!important;width:var(--hj-action-slot)!important;height:28px!important;text-align:center!important;line-height:24px!important;padding:0!important;box-sizing:border-box!important;'+(paper?'font-weight:500!important;':'')+'border-radius:10px!important}',
      target+'.last_mes :is(.swipe_left,.swipe_right,.swipes-counter):not([hidden]){opacity:.95!important;filter:none!important}',
      ...(paper ? (controls?.scope==='separate'?['ai','user']:['common']).map(role=>{
        const width=paperStackWidth(controls?.roles?.[role]);
        const selector=role==='common'?stats:target+'[is_user="'+(role==='user')+'"] > .mes_block > [data-huijing-v2-stats-row]';
        const row=selector+(width>PAPER_STACK_WIDTH?'':':has(> [data-huijing-v2-stats-cell]:nth-child(3))');
        return '@container (width < '+width+'px){'+
          row+'{padding-right:2px!important;--huijing-stack-actions:1}'+
          row+' + [data-huijing-v2-message-button-space="footer"]{margin-top:0!important}}';
      }):[]),
      ...(paper && swipes?.region==='footer' ? [
        block+' > [data-huijing-v2-swipe-group]{border-top:'+footerDivider(swipes)+'!important;width:100%!important;padding-inline:0!important}'
      ]:[]),
      block+' > .ch_name .mes_buttons{opacity:1!important}'
    );
  }
  // An unset fill must not draw a button surface over the card artwork.
  const surface=color=>'background-color:'+(color??'transparent')+'!important;border:0!important;box-shadow:none!important';
  if(card?.footerBar || swipes?.background){
    rules.push(target+' :is(.swipe_left,.swipe_right):not([hidden]){'+surface(swipes?.background)+'}');
  }
  for(const role of controls?.scope==='separate'?['ai','user']:['common']){
    const color=controls?.roles?.[role]?.appearance?.background;
    if(!card?.footerBar && !color)continue;
    const cardRole=role==='common'?'':'[is_user="'+(role==='user')+'"]';
    rules.push(target+cardRole+' > .mes_block > .ch_name > .mes_buttons > :is(.mes_edit,.extraMesButtonsHint){'+surface(color)+'}');
  }
  return rules.join('\n');
}
