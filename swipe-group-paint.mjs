import {messageFooterOffset} from './message-footer-offset.mjs';
import {CHAT_CARD} from './chat-layout.mjs';
import {movesSwipeGroup,swipeHistoryVisibility} from './swipe-group.mjs';
import {compactSwipeDimensions,independentSwipeColor,separateSwipeStyle} from './swipe-buttons.mjs';
import {independentCounterStyle,isSwipeCounterSeparate} from './swipe-counter.mjs';

const cardSelector = CHAT_CARD+'[is_user="false"]';
const row = '[data-huijing-v2-swipe-group]';
const countRow = '[data-huijing-v2-swipe-counter-row]';
const countPaths = [' > .swipeRightBlock > .swipes-counter',' > .mes_block > '+row+' > .swipes-counter',' > .mes_block > '+countRow+' > .swipes-counter'];
const historyCard = cardSelector+':not(.last_mes):has('+countPaths.map(path=>path+'.swipe-picker-enabled').join(',')+')';
const buttonPaths = {
  left:[' > .swipe_left',' > .mes_block > '+row+' > .swipe_left'],
  right:[' > .swipeRightBlock > .swipe_right',' > .mes_block > '+row+' > .swipe_right'],
};
const arrowPaths = Object.values(buttonPaths).flat();
const pending = 'data-huijing-v2-swipe-measuring';
const present = 'data-huijing-v2-swipe-visible';
const allNodes = ':is(.swipe_left,.swipe_right,.swipes-counter)';
const footerNodes = ':is([data-huijing-v2-stats-row],[data-huijing-v2-message-button-space="footer"],[data-huijing-v2-footer-text],.otl-footer,.otl-native-footer,.lantai-latest-summary,.lantai-workshop-results,.lantai-round-record,.lantai-world-briefing):not([data-huijing-v2-floral-divider])';
export const SWIPE_GROUP_TARGET = cardSelector+' > .mes_block > '+row+','+cardSelector+countPaths[0];
export const swipeButtonTargets = side=>buttonPaths[side].map(path=>cardSelector+path);
export const swipeCounterTargets = countPaths.map(path=>cardSelector+path);
const compactOwner = row+'[data-arrangement="compact"]';
const endsOwner = row+'[data-arrangement="ends"]';

export function swipeGroupCss(scope,settings,buttons,counter) {
  if (!settings && !isSwipeCounterSeparate(counter)) return '';
  const css = [];
  const rule = (target,list)=>{
    const style = list.filter(Boolean).map(entry=>entry+'!important').join(';');
    if (style) css.push(scope+' '+target+'{'+style+'}');
  };
  const history = swipeHistoryVisibility(settings?.history);
  if (history) {
    const eligible = 'body:not(.hideAllSwipeButtons) '+historyCard;
    const past=cardSelector+':not(.last_mes)';
    for (const path of arrowPaths) rule((history.arrows ? eligible : past)+path+':not([hidden])',history.arrows ?
      ['visibility:visible','opacity:.38','pointer-events:none','interactivity:inert'] : ['display:none']);
    for (const path of countPaths) rule((history.count?historyCard:past)+path+':not([hidden])',history.count ?
      ['visibility:visible','pointer-events:auto','interactivity:auto','opacity:.55'] : ['display:none']);
  }
  const color = settings?.colorSource === 'custom' && settings.color && 'color:'+settings.color;
  const size = settings?.size !== undefined && 'font-size:'+settings.size+'px';
  const counterStyle = independentCounterStyle(counter);
  for (const path of countPaths) rule(cardSelector+path,[!independentSwipeColor(counterStyle) && color,size]);
  for (const [side,targets] of Object.entries(buttonPaths)) {
    const independent = separateSwipeStyle(buttons,side);
    for (const path of targets) rule(cardSelector+path,[!independentSwipeColor(independent) && color,size]);
  }
  const owner = cardSelector+' > .mes_block > ';
  const baseRow = offset=>['position:relative','z-index:3','min-inline-size:0','max-inline-size:100%','align-items:center',
    'box-sizing:border-box','margin-block-start:'+Math.max(0,offset ?? 0)+'px',
    'translate:var(--huijing-v2-swipe-x,0px) var(--huijing-v2-swipe-y,0px)'];
  function hideVacant(target) {
    rule(owner+target+':not(['+pending+']):not(:has(> ['+present+']))',['display:none']);
    rule(owner+target+':not(['+pending+']) > '+allNodes+':not(['+present+'])',['display:none']);
  }
  if (movesSwipeGroup(settings)) {
    const gap = settings.gap ?? 5, offset = settings.y ?? 0;
    rule(owner+row,[
      'display:grid',...baseRow(offset),'gap:min('+gap+'px,10%)','padding-inline:min(14px,4%)',
    ]);
    hideVacant(row);
    rule(owner+compactOwner,['display:flex','justify-content:center']);
    if(settings.region==='footer'){
      const compact=owner+compactOwner;
      const {height,side,center}=compactSwipeDimensions(settings,buttons,counter);
      rule(compact,['padding-inline:0','gap:min('+gap+'px,6.25%)']);
      rule(compact+' > '+allNodes,['box-sizing:border-box','min-height:'+height+'px','margin:0','align-items:center','justify-content:center','text-align:center','line-height:'+height+'px','font-variant-numeric:tabular-nums']);
      rule(compact+' > :is(.swipe_left,.swipe_right):not([hidden])',['width:min('+side+'px,25%)']);
      rule(compact+' > .swipes-counter',['min-width:0','width:min('+center+'px,calc(100% / 3))','padding:0']);
    }
    const rightGroup=owner+row+'[data-arrangement="right"]';
    rule(rightGroup,['display:flex','justify-content:flex-end','padding-inline:0']);
    rule(rightGroup+' > '+allNodes,['box-sizing:border-box','padding:0','transform:none','translate:none','inset:auto','align-items:center','justify-content:center','line-height:1','min-width:0','height:32px','min-height:32px','text-align:center','font-variant-numeric:tabular-nums']);
    rule(rightGroup+' > :is(.swipe_left,.swipe_right)',['width:min(64px,30%)','flex:0 0 min(64px,30%)']);
    rule(rightGroup+' > .swipes-counter',['width:min(48px,30%)','flex:0 0 min(48px,30%)']);
    rule(owner+endsOwner,['grid-template-columns:minmax(0,1fr) auto minmax(0,1fr)','padding-inline:4px']);
    if(settings.region==='footer')rule(owner+endsOwner+' > :is(.swipe_left,.swipe_right)',[
      'box-sizing:border-box','width:min(84px,100%)','height:36px','line-height:36px','padding:0','justify-content:center','align-items:center'
    ]);
    rule(owner+row+' > '+allNodes,['position:static','margin:0','align-self:center','z-index:auto','grid-row:1']);
    rule(owner+row+' > .swipe_left',['grid-column:1','justify-self:start','text-align:center']);
    rule(owner+row+' > .swipes-counter',['grid-column:2','justify-self:center']);
    rule(owner+row+' > .swipe_right',['grid-column:3','justify-self:end']);
  }
  if (isSwipeCounterSeparate(counter)) {
    const align = {left:'flex-start',center:'center',right:'flex-end'}[counter.align ?? 'center'];
    rule(owner+countRow,['display:flex',...baseRow(counter.y),'justify-content:'+align]);
    hideVacant(countRow);
    rule(owner+countRow+' > .swipes-counter',['position:static','margin:0','align-self:center','z-index:auto']);
  }
  return css.join('\n');
}

export function createSwipeGroupPaint(document,scope) {
  const view = document.defaultView;
  const entries = new Map(), disabled = new Map();
  let settings,counterSettings,observer,frame;
  const resizer = view.ResizeObserver && new view.ResizeObserver(schedule);

  function nativeParts(card) {
    const group = card.querySelector(':scope > .swipeRightBlock');
    const left = card.querySelector(':scope > .swipe_left');
    const right = group?.querySelector(':scope > .swipe_right');
    const counter = group?.querySelector(':scope > .swipes-counter');
    return left && right && counter ? {left,right,counter} : null;
  }
  function restoreDisabled(node,previous) {
    for (const [key,{before,applied}] of previous) {
      if (node.getAttribute(key) !== applied) continue;
      if (before === null) node.removeAttribute(key);
      else node.setAttribute(key,before);
    }
    disabled.delete(node);
  }
  function assureDisabled(node) {
    if (!disabled.has(node)) disabled.set(node,new Map());
    const lease = disabled.get(node);
    for (const [key,applied] of [['inert',''],['aria-disabled','true'],['tabindex','-1']]) {
      const before = node.getAttribute(key);
      if (before === applied) continue;
      lease.set(key,{before,applied});
      node.setAttribute(key,applied);
    }
  }
  function release(card,entry) {
    resizer?.unobserve(entry.block);
    for (const node of entry.origins.keys()) restore(entry,node);
    entry.row?.remove();
    entry.counterRow?.remove();
    entries.delete(card);
  }
  function mount(card,parts,block) {
    const entry = {origins:new Map(),parts,block};
    entries.set(card,entry);
    resizer?.observe(block);
    return entry;
  }
  function restore(entry,node) {
    const marker = entry.origins.get(node);
    if (!marker) return;
    if ([entry.row,entry.counterRow].includes(node.parentNode) && marker.parentNode) marker.before(node);
    marker.remove();
    node.removeAttribute(present);
    entry.origins.delete(node);
  }
  function rowFor(entry,key,enabled) {
    if (!enabled) return null;
    if (!entry[key]) {
      const group = document.createElement('div');
      group.setAttribute(key === 'row' ? 'data-huijing-v2-swipe-group' : 'data-huijing-v2-swipe-counter-row','');
      entry[key] = group;
    }
    return entry[key];
  }
  function move(entry,node,destination,before=null) {
    if (!destination) { restore(entry,node);return; }
    if (!entry.origins.has(node)) {
      const marker = document.createComment('');
      node.before(marker);entry.origins.set(node,marker);
    }
    if (node.parentElement !== destination || node.nextElementSibling !== before) destination.insertBefore(node,before);
  }
  function place(entry,wantGroup,wantCount) {
    const {block,parts:{left,right,counter}} = entry;
    const group = rowFor(entry,'row',wantGroup), separate = rowFor(entry,'counterRow',wantCount);
    move(entry,right,group);
    move(entry,counter,separate ?? group,separate ? null : group?.lastElementChild);
    move(entry,left,group,group?.firstElementChild === left ? left.nextElementSibling : group?.firstElementChild);
    if (!group) { entry.row?.remove();entry.row = null; }
    if (!separate) { entry.counterRow?.remove();entry.counterRow = null; }
    if (group) {
      const arrangement = settings.arrangement ?? 'compact';
      if (group.dataset.arrangement !== arrangement) group.dataset.arrangement = arrangement;
    }
    const byRegion = {avatar:[],footer:[]};
    if (group) byRegion[settings.region === 'avatar' ? 'avatar' : 'footer'].push(group);
    if (separate) byRegion[counterSettings.region].push(separate);
    let afterHeading = block.querySelector(':scope > .ch_name')?.nextElementSibling ?? null;
    while (afterHeading && [group,separate].includes(afterHeading)) afterHeading = afterHeading.nextElementSibling;
    function insert(rows,before) {
      for (const item of [...rows].reverse()) {
        if (item.parentElement !== block || item.nextElementSibling !== before) block.insertBefore(item,before);
        before = item;
      }
    }
    const bar=view.getComputedStyle(block).getPropertyValue('--huijing-footer-bar').trim()==='1';
    const footer = block.querySelector(':scope > '+footerNodes+(bar?':not([data-huijing-v2-stats-row],[data-huijing-v2-message-button-space])':''));
    for(const item of [group,separate])item?.toggleAttribute('data-footer-row',byRegion.footer.includes(item));
    insert(byRegion.footer,footer);
    const avatarAnchor = !afterHeading || afterHeading === footer ? byRegion.footer[0] ?? footer : afterHeading;
    insert(byRegion.avatar,avatarAnchor);
  }
  function shift(group,container,visible,options) {
    if (!visible.length) return;
    const isFooter = group.hasAttribute('data-footer-row');
    const {x=0,y:storedY} = isFooter ? messageFooterOffset(options) : options;
    const y = Math.min(0,storedY ?? 0);
    const set = (key,value)=>group.style.setProperty('--huijing-v2-swipe-'+key,value+'px');
    if (isFooter) {set('x',x);set('y',y);return;}
    if (!x && !y) {set('x',0);set('y',0);return;}
    const previousX = parseFloat(group.style.getPropertyValue('--huijing-v2-swipe-x')) || 0;
    const previousY = parseFloat(group.style.getPropertyValue('--huijing-v2-swipe-y')) || 0;
    const block = container.getBoundingClientRect(), bounds = group.getBoundingClientRect();
    const boxes = visible.map(node=>node.getBoundingClientRect());
    const left = Math.min(...boxes.map(box=>box.left))-previousX, right = Math.max(...boxes.map(box=>box.right))-previousX;
    set('x',Math.max(Math.min(0,block.left-left),Math.min(Math.max(0,block.right-right),x)));
    let earlier = group.previousElementSibling;
    while (earlier && !earlier.getClientRects().length) earlier = earlier.previousElementSibling;
    const precedingBottom = earlier?.getBoundingClientRect().bottom ?? block.top;
    set('y',Math.max(Math.min(0,precedingBottom-(bounds.top-previousY)),y));
  }
  function syncRow(group,entry,options) {
    if (!group) return;
    group.setAttribute(pending,'');
    const visible = [...group.children].filter(node=>{
      const style = view.getComputedStyle(node);
      return style.visibility === 'visible' && style.display !== 'none';
    });
    for (const node of group.children) node.toggleAttribute(present,visible.includes(node));
    group.removeAttribute(pending);
    shift(group,entry.block,visible,options);
  }
  function refresh() {
    frame = null;
    const group = movesSwipeGroup(settings), separate = isSwipeCounterSeparate(counterSettings);
    const history = swipeHistoryVisibility(settings?.history);
    const cards = group || separate || history ? [...document.querySelectorAll(cardSelector)] : [];
    const active = new Set(cards), protect = new Set();
    for (const [card,entry] of entries) if (!group && !separate || !active.has(card) ||
        [entry.row,entry.counterRow].some(row=>row && row.parentElement !== entry.block) ||
        [...entry.origins].some(([node,marker])=>!card.contains(marker) || ![entry.row,entry.counterRow].includes(node.parentElement))) release(card,entry);
    for (const card of cards) {
      const previous = entries.get(card), parts = previous?.parts ?? nativeParts(card);
      if (!parts) continue;
      const historical = !card.classList.contains('last_mes') && parts.counter.classList.contains('swipe-picker-enabled');
      if (history?.arrows && historical && !document.body.classList.contains('hideAllSwipeButtons')) {
        for (const arrow of [parts.left,parts.right]) if (!arrow.hidden) protect.add(arrow);
      }
      const block = card.querySelector(':scope > .mes_block');
      const eligible = (card.classList.contains('last_mes') || parts.counter.classList.contains('swipe-picker-enabled')) && block;
      const heading = block?.querySelector(':scope > .ch_name');
      const wantGroup = eligible && group && (settings.region !== 'avatar' || heading);
      const wantCount = eligible && separate && (counterSettings.region !== 'avatar' || heading);
      if (wantGroup || wantCount) {
        const entry = previous ?? mount(card,parts,block);
        place(entry,wantGroup,wantCount);
        syncRow(entry.row,entry,settings);
        syncRow(entry.counterRow,entry,counterSettings);
      } else if (previous) release(card,previous);
    }
    for (const [node,before] of disabled) if (!protect.has(node)) restoreDisabled(node,before);
    for (const node of protect) assureDisabled(node);
  }
  function schedule() {
    if ((settings || counterSettings) && !frame) frame = view.requestAnimationFrame(refresh);
  }
  function transition(event) {
    if (event.target.matches?.(allNodes) && ['visibility','display'].includes(event.propertyName)) schedule();
  }
  function observe() {
    const chat = document.querySelector('#chat');
    if (!chat || !view.MutationObserver) return;
    const interest = '.mes,.mes_block,.ch_name,.swipeRightBlock,.swipe_left,.swipe_right,.swipes-counter,'+footerNodes;
    observer = new view.MutationObserver(records=>{
      if (records.some(record=>record.type === 'attributes' ? record.target === document.body || record.target.matches(interest) :
        [...record.addedNodes,...record.removedNodes].some(node=>node.nodeType === 1 && node.matches(interest)))) schedule();
    });
    observer.observe(chat,{subtree:true,childList:true,attributes:true,
      attributeFilter:['class','hidden','is_user','is_system','type','mesid','style','data-huijing-v2-swipe-single']});
    observer.observe(document.body,{attributes:true,attributeFilter:['class','data-generating','data-swiping']});
    document.addEventListener('transitionend',transition);
  }
  return {
    render(next,buttons,counter) {
      if (settings !== next || counterSettings !== counter) {
        settings = next;
        counterSettings = counter;
        if (movesSwipeGroup(next) || next?.history || isSwipeCounterSeparate(counter)) {
          if (!observer) observe();
          schedule();
        } else {
          observer?.disconnect();observer = null;
          document.removeEventListener('transitionend',transition);
          if (frame) view.cancelAnimationFrame(frame);
          refresh();
        }
      }
      return swipeGroupCss(scope,next,buttons,counter);
    },
    refresh:schedule,
  };
}
