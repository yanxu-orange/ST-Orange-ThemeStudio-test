import {messageFooterOffset} from './message-footer-offset.mjs';
import {layoutBounds} from './chat-bounds.mjs';
import {CHAT_CARD} from './chat-layout.mjs';
import {fontFamily} from './font-library.mjs';
import {sharedFontFamily} from './shared-text.mjs';
import {maidenStatIcon,STAT_ITEMS,parseNativeStat,statRole} from './native-stats.mjs';

const wrapper = ' > .mesAvatarWrapper', block = ' > .mes_block';
const row = 'data-huijing-v2-stats-row', cell = 'data-huijing-v2-stats-cell';
const active = 'data-huijing-v2-stat', caption = 'data-huijing-v2-stat-caption', format = 'data-huijing-v2-stat-format';
const aligned = 'data-huijing-v2-stat-align';
const size = '--huijing-v2-stat-size', x = '--huijing-v2-stat-x', y = '--huijing-v2-stat-y';
const trailing = ':is([data-huijing-v2-message-button-space="footer"],[data-huijing-v2-footer-text],.otl-footer,.otl-native-footer,.lantai-latest-summary,.lantai-workshop-results,.lantai-round-record,.lantai-world-briefing):not([data-huijing-v2-floral-divider])';
const selectors = Object.values(STAT_ITEMS).map(item=>item.selector).join(',');
const nativeOff = {floor:'no-mesIDDisplay',tokens:'no-tokenCount',time:'no-timer'};
const rowSelector = '['+row+']', cellSelector = '['+cell+']', keySelector = id=>'['+active+'="'+id+'"]';
export const statTargets = id=>[
  CHAT_CARD+wrapper+' > '+STAT_ITEMS[id].selector,
  CHAT_CARD+block+' > '+rowSelector+' > '+cellSelector+' > '+STAT_ITEMS[id].selector,
].join(',');

function face(style,shared,defaultFamily) {
  const font = style?.fontSource === 'library' ? fontFamily(style.font) : undefined;
  return font ? '"'+font+'",var(--mainFontFamily,sans-serif)' : defaultFamily ? sharedFontFamily(shared) : undefined;
}

export function nativeStatsCss(scope,settings,shared) {
  const sharedFamily = sharedFontFamily(shared);
  if (!settings && !sharedFamily) return '';
  const css = [], rule = (selector,items)=>{
    const keys = items.filter(Boolean);
    if (keys.length) css.push(scope+' '+selector+'{'+keys.join('!important;')+'!important}');
  };
  const track = CHAT_CARD+block+' > '+rowSelector;
  rule(track,['display:flex','flex-wrap:wrap','align-items:baseline','column-gap:8px','row-gap:4px','min-inline-size:0','position:relative','z-index:2','max-inline-size:100%','padding-inline:2px','box-sizing:border-box']);
  rule(track+' > '+cellSelector,['display:flex','min-inline-size:0','max-inline-size:100%','align-items:baseline']);
  for (const [alignment,justify] of [['left','flex-start'],['center','center'],['right','flex-end']]) {
    rule(track+' > '+cellSelector+'['+aligned+'="'+alignment+'"]',['flex-basis:100%','justify-content:'+justify]);
    rule(CHAT_CARD+wrapper+' > ['+active+']['+aligned+'="'+alignment+'"]',['align-self:'+justify]);
  }
  const roles = settings?.scope === 'separate' ? ['ai','user'] : ['common'];
  for (const role of roles) {
    const card = CHAT_CARD+(role === 'common' ? '' : '[is_user="'+(role === 'user')+'"]');
    for (const [id,{selector}] of Object.entries(STAT_ITEMS)) {
      const cfg = settings?.roles?.[role]?.[id];
      if (!cfg && !sharedFamily) continue;
      const numeric = cfg?.appearance?.source === 'custom' ? cfg.appearance : undefined;
      const authoredPrefix = cfg?.prefix?.source === 'custom' ? cfg.prefix : undefined;
      const family = face(numeric,shared,true);
      const prefixFace = face(authoredPrefix,null,false);
      for (const [path,footer] of [[wrapper,false],[block+' > '+rowSelector+' > '+cellSelector,true]]) {
        const target = 'body:not(.'+nativeOff[id]+') '+card+path+' > '+selector+keySelector(id)+':not([hidden])';
        rule(target,[
          family && 'font-family:'+family,numeric?.size !== undefined && 'font-size:'+numeric.size+'px',
          numeric?.weight && 'font-weight:'+numeric.weight,
          numeric?.colorSource === 'custom' && numeric.color && 'color:'+numeric.color,
          numeric?.colorSource === 'theme' && 'color:var(--SmartThemeBodyColor)',
          (cfg?.x !== undefined || cfg?.y !== undefined) &&
            'translate:var('+x+',0px) '+(footer ? 'min(0px,var('+y+',0px))' : 'var('+y+',0px)'),
          footer && cfg?.y !== undefined && 'margin-block-start:max(0px,var('+y+',0px))',
          footer && 'max-inline-size:100%',
        ]);
        rule(target+'['+caption+']',[
          'display:flex','align-items:baseline','justify-content:center','box-sizing:border-box',
          'min-inline-size:0','max-inline-size:100%','white-space:nowrap',
        ]);
        rule(target+'['+caption+']::before',[
          'content:attr('+caption+') / ""','font-size:'+(authoredPrefix?.size === undefined ? 'var('+size+',1em)' : authoredPrefix.size+'px'),
          prefixFace && 'font-family:'+prefixFace,authoredPrefix?.weight && 'font-weight:'+authoredPrefix.weight,
          authoredPrefix?.colorSource === 'custom' && authoredPrefix.color && 'color:'+authoredPrefix.color,
          authoredPrefix?.colorSource === 'theme' && 'color:var(--SmartThemeBodyColor)',
          'pointer-events:none','min-inline-size:0','flex:0 1 auto','overflow:hidden','text-overflow:ellipsis',
          'margin-inline-end:'+(cfg?.prefix?.gap ?? 0)+'px',
        ]);
        if (cfg?.icon?.style === 'maiden') {
          const icon = (cfg.icon.size ?? 14)+'px';
          rule(target+'::before',[
            'display:inline-block','box-sizing:content-box','min-block-size:'+icon,'padding-inline-start:'+icon,
            'background-image:url('+JSON.stringify(maidenStatIcon(id))+')','background-position:left center',
            'background-size:'+icon+' '+icon,'background-repeat:no-repeat',
          ]);
          rule(target+':not(['+caption+'])::before',['content:""','margin-inline-end:4px','vertical-align:middle']);
        }
        rule(target+'['+format+']',['font-size:0','display:flex','min-inline-size:0','max-inline-size:100%','white-space:nowrap','justify-content:center','align-items:baseline']);
        rule(target+'['+format+']::after',[
          'content:attr('+format+') / ""','font-size:var('+size+',13px)','flex:0 1 auto',
          'min-inline-size:0','overflow:hidden','text-overflow:ellipsis','pointer-events:none',
        ]);
      }
    }
  }
  return css.join('\n');
}

export function createNativeStatsPaint(document,scope) {
  const view = document.defaultView;
  const entries = new Map(), nodes = new Map();
  let settings,shared,observer,themeObserver,frame,readFont,key;
  const resize = view.ResizeObserver && new view.ResizeObserver(refresh);
  const attr = (node,name,value)=>{
    if (value == null) {if (node.hasAttribute(name)) node.removeAttribute(name);}
    else if (node.getAttribute(name) !== value) node.setAttribute(name,value);
  };
  const variable = (node,name,value)=>{
    if (value === undefined) {if (node.style.getPropertyValue(name)) node.style.removeProperty(name);}
    else if (node.style.getPropertyValue(name) !== value) node.style.setProperty(name,value);
  };
  const painted = node=>node?.getClientRects().length && view.getComputedStyle(node).visibility === 'visible';
  function sourceVisible(entry) {
    if (!entry) return true;
    const originalParent = entry.origin.parentElement;
    if (!originalParent) return false;
    const css = view.getComputedStyle(originalParent);
    return css.display === 'contents' ? css.visibility === 'visible' : painted(originalParent);
  }
  function locate(card,id) {
    const entry = entries.get(card)?.items.get(id);
    const original = card.querySelector(':scope > .mesAvatarWrapper > '+STAT_ITEMS[id].selector);
    if (entry && (!card.contains(entry.origin) || original && original !== entry.node)) {
      entry.node.remove();entry.cell.remove();entry.origin.remove();
      entries.get(card).items.delete(id);
      return original;
    }
    return original ?? entry?.node;
  }
  function restore(state,id) {
    const entry = state?.items.get(id);
    if (!entry) return;
    if (entry.origin.parentNode) entry.origin.replaceWith(entry.node);
    entry.cell.remove();state.items.delete(id);
  }
  function place(card,state,id,node,align) {
    const message = card.querySelector(':scope > .mes_block');
    if (!message) return state;
    if (!state) {
      const lane = document.createElement('div');
      lane.setAttribute(row,'');
      state = {lane,items:new Map()};entries.set(card,state);
    }
    if (!state.items.has(id)) {
      const origin = document.createComment('');
      node.before(origin);
      const holder = document.createElement('span');
      holder.setAttribute(cell,id);holder.append(node);
      state.items.set(id,{node,origin,cell:holder});
    }
    const entry = state.items.get(id);
    attr(entry.cell,aligned,align);
    const insideBar=message.ownerDocument.defaultView.getComputedStyle(message).getPropertyValue('--huijing-footer-bar').trim()==='1';
    const before = [...message.children].find(child=>child.matches(trailing) || (insideBar && child.matches('[data-huijing-v2-swipe-group][data-footer-row],[data-huijing-v2-swipe-counter-row][data-footer-row]'))) ?? null;
    if (state.lane.parentElement !== message || state.lane.nextElementSibling !== before) message.insertBefore(state.lane,before);
    return state;
  }
  function release(node) {
    for (const flag of [active,caption,format,aligned]) attr(node,flag,null);
    for (const key of [size,x,y]) variable(node,key,undefined);
    resize?.unobserve(node);nodes.delete(node);
  }
  function show(node,id,cfg,raw,needFont) {
    let owned = nodes.get(node);
    if (!owned) {
      owned = {dx:0};nodes.set(node,owned);resize?.observe(node);
    }
    attr(node,active,id);
    const content = id === 'floor' && (cfg.before !== undefined || cfg.after !== undefined) ?
      (cfg.before ?? '#')+raw+(cfg.after ?? '') : null;
    const text = cfg.prefix?.text;
    if (content !== null && (needFont || !node.hasAttribute(format))) {
      attr(node,format,null);
      variable(node,size,view.getComputedStyle(node).fontSize);
    } else if (content === null) variable(node,size,undefined);
    attr(node,format,content);
    attr(node,caption,text);
    return owned;
  }
  function offset(node,owned,lane,cfg) {
    const footer = lane.matches(rowSelector);
    attr(node,aligned,footer ? null : cfg.align);
    if (footer) {
      const authored = messageFooterOffset(cfg);
      owned.dx = authored.x;owned.dy = authored.y;
      variable(node,x,authored.x ? authored.x+'px' : undefined);
      variable(node,y,authored.y ? authored.y+'px' : undefined);
      return;
    }
    // The export translates avatar statistics from their native positions. Use the
    // same coordinates in preview; confining them to the avatar column loses nudges.
    if (cfg.region !== 'footer') {
      owned.dx = cfg.x ?? 0;
      owned.dy = cfg.y ?? 0;
      variable(node,x,owned.dx ? owned.dx+'px' : undefined);
      variable(node,y,owned.dy ? owned.dy+'px' : undefined);
      return;
    }
    const reference = layoutBounds(lane), here = layoutBounds(node);
    if (cfg.x === undefined) {
      owned.dx = 0;
      variable(node,x,undefined);
    } else {
      const original = here.left-owned.dx;
      const min = Math.min(0,reference.left-original), max = Math.max(0,reference.right-original-here.width);
      owned.dx = Math.max(min,Math.min(max,cfg.x));
      variable(node,x,owned.dx ? owned.dx+'px' : undefined);
    }
    if (cfg.y === undefined) {
      owned.dy = 0;
      variable(node,y,undefined);
      return;
    }
    const baseline = here.top-(owned.dy ?? 0);
    const peers = [...lane.children].filter(peer=>peer !== node && peer !== node.parentElement)
      .map(peer=>layoutBounds(peer)).filter(rect=>rect.height && rect.bottom <= baseline+.5);
    const free = Math.max(0,baseline-Math.max(reference.top,...peers.map(rect=>rect.bottom)));
    owned.dy = Math.max(-free,cfg.y);
    variable(node,y,owned.dy ? owned.dy+'px' : undefined);
  }
  function sync() {
    const seen = new Set();
    const cards = settings || sharedFontFamily(shared) ? document.querySelectorAll(CHAT_CARD) : [];
    const current = new Set(cards);
    for (const card of cards) {
      const role = statRole(settings,card.getAttribute('is_user') === 'true');
      let state = entries.get(card);
      const jobs = [];
      for (const id of Object.keys(STAT_ITEMS)) {
        const cfg = settings?.roles?.[role]?.[id];
        const node = locate(card,id);
        const raw = parseNativeStat(id,node?.textContent);
        if (!node || !raw || !(cfg || sharedFontFamily(shared)) || node.hidden ||
            document.body.classList.contains(nativeOff[id]) || !painted(node) || !sourceVisible(state?.items.get(id))) {
          restore(state,id);continue;
        }
        if (cfg?.region === 'footer') state = place(card,state,id,node,cfg.align);
        else restore(state,id);
        const lane = cfg?.region === 'footer' && state ? state.lane : node.parentElement;
        if (!lane) continue;
        seen.add(node);
        jobs.push({id,node,cfg:cfg ?? {},raw,lane});
      }
      if (state?.items.size) {
        let before = null;
        for (const id of Object.keys(STAT_ITEMS).reverse()) {
          const item = state.items.get(id);
          if (!item) continue;
          if (item.cell.parentElement !== state.lane || item.cell.nextElementSibling !== before) state.lane.insertBefore(item.cell,before);
          before = item.cell;
        }
      } else if (state) {
        state.lane.remove();entries.delete(card);
      }
      for (const {id,node,cfg,raw,lane} of jobs) offset(node,show(node,id,cfg,raw,readFont),lane,cfg);
    }
    for (const [card,state] of entries) if (!current.has(card)) {
      for (const id of state.items.keys()) restore(state,id);
      state.lane.remove();entries.delete(card);
    }
    for (const node of nodes.keys()) if (!seen.has(node)) release(node);
    readFont = false;
  }
  function refresh() {
    if ((!settings && !sharedFontFamily(shared)) || frame) return;
    frame = view.requestAnimationFrame(()=>{frame=null;sync();});
  }
  function watch() {
    const chat = document.querySelector('#chat');
    if (observer || !chat) return;
    const interest = '.mes,.mesAvatarWrapper,.mes_block,'+selectors+','+trailing;
    observer = new view.MutationObserver(records=>{
      if (records.some(record=>record.target === document.body ||
          record.type === 'characterData' && record.target.parentElement?.matches(selectors) ||
          record.target.matches?.(interest) ||
          [...record.addedNodes,...record.removedNodes].some(node=>node.nodeType === 1 && node.matches(interest)))) refresh();
    });
    observer.observe(chat,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','style','hidden','is_user','is_system','type']});
    observer.observe(document.body,{attributes:true,attributeFilter:['class']});
    resize?.observe(chat);
    themeObserver = new view.MutationObserver(records=>{
      const theme = node=>node?.matches?.('#custom-style,#customCSS');
      if (records.some(record=>record.type === 'attributes' || theme(record.target) || theme(record.target.parentElement) ||
          [...record.addedNodes,...record.removedNodes].some(theme))) {readFont = true;refresh();}
    });
    themeObserver.observe(document.head,{subtree:true,childList:true,characterData:true});
    themeObserver.observe(document.documentElement,{attributes:true,attributeFilter:['style','class']});
  }
  return {render(value,sharedText) {
    const signature = JSON.stringify([value,sharedFontFamily(sharedText)]);
    if (signature !== key) {
      key = signature;settings = value;shared = sharedText;readFont = true;
      if (settings || sharedFontFamily(shared)) {watch();refresh();}
      else {
        observer?.disconnect();observer = null;themeObserver?.disconnect();themeObserver = null;
        resize?.disconnect();
        if (frame) view.cancelAnimationFrame(frame);
        frame = null;sync();
      }
    }
    return nativeStatsCss(scope,value,sharedText);
  },refresh};
}
