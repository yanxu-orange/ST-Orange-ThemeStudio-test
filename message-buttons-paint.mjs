import {CHAT_CARD} from './chat-layout.mjs';
import {messageButtonRole,MESSAGE_BUTTONS} from './message-buttons.mjs';
import {BUILTIN_ICONS} from './send-icon-assets.mjs';
import {buttonIconArtwork} from './send-icon-style.mjs';
import {createWorkImageSource} from './work-image-source.mjs';

const block = ' > .mes_block', head = block+' > .ch_name', normal = head+' > .mes_buttons';
const paths = {edit:normal+' > .mes_edit',more:normal+' > .extraMesButtonsHint'};
export const MESSAGE_BUTTON_TARGETS = Object.values(paths).map(path=>CHAT_CARD+path).join(',');
const trayPath = normal+' > .extraMesButtons', toolbarPath = head+' > .mes_edit_buttons';
const footer = ':is([data-huijing-v2-footer-text],.otl-footer,.otl-native-footer,.lantai-latest-summary,.lantai-workshop-results,.lantai-round-record,.lantai-world-briefing):not([data-huijing-v2-floral-divider])';
const shifted = 'data-huijing-v2-message-shift', artwork = 'data-huijing-v2-message-art', expanded = 'data-huijing-v2-message-tools';
const reserve = 'data-huijing-v2-message-button-space', textMark = '[data-huijing-v2-message-label]';
const tx = '--huijing-v2-message-x', ty = '--huijing-v2-message-y', width = '--huijing-v2-message-lane';
const glyphSize = '--huijing-v2-message-glyph-scale', labelSize = '--huijing-v2-message-label-size';
const sized = 'data-huijing-v2-message-size';
const positioned = item=>item && (item.region !== undefined || item.align !== undefined || item.x !== undefined || item.y !== undefined);
const clamp = (n,min,max)=>Math.max(min,Math.min(max,n));

export function messageButtonsCss(scope,settings,drawable) {
  if (!settings) return '';
  const rule = (target,css)=>`${scope} ${target}{${css}}`;
  const output = [];
  const set = new Set(settings.scope === 'separate' ? ['ai','user'] : ['common']);
  for (const role of set) {
    const group = settings.roles[role];
    if (!group) continue;
    const card = CHAT_CARD+(role === 'common' ? '' : `[is_user="${role === 'user'}"]`);
    const size = group.appearance?.fontSize, color = group.appearance?.colorSource === 'custom' && group.appearance.color;
    for (const selector of [...Object.values(paths),trayPath+' > .mes_button',toolbarPath+' > .menu_button']) {
      if (color) output.push(rule(card+selector,`color:${color}!important`));
      if (size !== undefined) output.push(rule(card+selector+`[${sized}]::before`,'display:inline-block;scale:var('+glyphSize+',1)'));
    }
    for (const [id,path] of Object.entries(paths)) {
      const data = drawable[role+'-'+id];
      if (!data) continue;
      const target = card+path+`[${artwork}]`;
      const mark = target+' > '+textMark;
      output.push(rule(target+'::before','visibility:hidden!important'));
      output.push(rule(target+`[${artwork}="static"]:not([${shifted}])`,'position:relative!important;inset:auto!important'));
      output.push(rule(mark,'position:absolute!important;inset:50% auto auto 50%!important;transform:translate(-50%,-50%)!important;display:block!important;pointer-events:none!important;margin:0!important;padding:0!important;box-sizing:border-box!important;'));
      if (data.text) output.push(rule(mark,'inline-size:100%!important;max-block-size:100%!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;text-align:center!important;line-height:1!important;font:inherit!important;font-family:var(--mainFontFamily,sans-serif)!important;font-size:var('+labelSize+',1em)!important;font-weight:600!important;'));
      else output.push(rule(mark,'inline-size:min(var('+labelSize+',1em),100%)!important;block-size:min(var('+labelSize+',1em),100%)!important;'+buttonIconArtwork(data.kind,data.url)));
    }
  }
  output.push(rule(CHAT_CARD+`[${expanded}]`+normal,'overflow:visible!important'));
  for (const path of [...Object.values(paths),trayPath,toolbarPath]) {
    output.push(rule(CHAT_CARD+path+`[${shifted}]`,'position:absolute!important;inset:0 auto auto 0!important;translate:var('+tx+',0px) var('+ty+',0px)!important;max-inline-size:var('+width+',100%)!important;transition-property:opacity!important;z-index:4!important;'));
  }
  for (const path of [trayPath,toolbarPath]) output.push(rule(CHAT_CARD+path+`[${shifted}]`,'inline-size:max-content!important;flex-wrap:wrap!important;overflow:visible!important;'));
  output.push(rule(CHAT_CARD+block+` > [${reserve}]`,'display:block;flex:none;pointer-events:none;margin:0;padding:0;border:0;min-height:0;'));
  return output.join('\n');
}

export function createMessageButtonsPaint(document,scope,onChange) {
  const view = document.defaultView;
  const leases = new Map(), lanes = new Map(), sources = new Map();
  let settings,drawable = {},painted,observer,frame,measure;
  const resize = view.ResizeObserver && new view.ResizeObserver(refresh);
  const source = (icon,images)=>icon?.kind === 'icon' ? BUILTIN_ICONS[icon.id]?.url : images?.[icon?.id]?.image;
  const assign = (style,key,next)=>{if (style.getPropertyValue(key) !== next) style.setProperty(key,next);};
  const attr = (node,key,next)=>{
    if (next === null) node.removeAttribute(key);
    else if (node.getAttribute(key) !== next) node.setAttribute(key,next);
  };
  function clearShift(node,lease) {
    if (!lease.moved) return;
    attr(node,shifted,null);
    for (const key of [tx,ty,width]) node.style.removeProperty(key);
    lease.x = lease.y = 0;
    lease.moved = false;
  }
  function clearArt(node,lease) {
    if (!lease.mark) return;
    lease.mark.remove();lease.mark = null;
    attr(node,artwork,null);
    if (lease.description && node.getAttribute('aria-description') === lease.description) attr(node,'aria-description',null);
    lease.description = '';
  }
  function clearSize(node,lease) {
    if (!lease.sized) return;
    attr(node,sized,null);node.style.removeProperty(glyphSize);
    lease.sized = false;
  }
  function clearNode(node,lease) {
    clearShift(node,lease);clearArt(node,lease);clearSize(node,lease);
    resize?.unobserve(node);
    leases.delete(node);
  }
  function registered(node) {
    if (!leases.has(node)) { leases.set(node,{x:0,y:0});resize?.observe(node); }
    return leases.get(node);
  }
  function move(node,span) {
    const lease = registered(node);
    lease.moved = true;
    attr(node,shifted,'');
    assign(node.style,width,span+'px');
    return lease;
  }
  function place(node,lease,x,y) {
    const bounds = node.getBoundingClientRect();
    lease.x = Math.round((x-bounds.left+lease.x)*100)/100;
    lease.y = Math.round((y-bounds.top+lease.y)*100)/100;
    assign(node.style,tx,lease.x+'px');assign(node.style,ty,lease.y+'px');
  }
  function paint(node,data,requested) {
    const lease = registered(node);
    if (!lease.mark) {
      const mark = document.createElement('span');
      mark.dataset.huijingV2MessageLabel = '';
      mark.setAttribute('aria-hidden','true');
      attr(node,artwork,view.getComputedStyle(node).position === 'static' ? 'static' : '');
      node.append(mark);lease.mark = mark;
    }
    const mark = lease.mark;
    if (mark.textContent !== (data.text ?? '')) mark.textContent = data.text ?? '';
    const nativeSize = parseFloat(view.getComputedStyle(node).fontSize) || 14;
    let size = Math.min(requested ?? nativeSize,Math.max(1,node.clientHeight));
    if (data.text && Array.from(data.text).length <= 3) {
      measure ??= document.createElement('canvas').getContext('2d');
      if (measure) {
        measure.font = '600 '+size+'px '+view.getComputedStyle(mark).fontFamily;
        const textWidth = measure.measureText(data.text).width;
        if (textWidth > node.clientWidth) size = Math.max(Math.min(size,8),size*node.clientWidth/textWidth);
      }
    }
    assign(mark.style,labelSize,size+'px');
    const owned = node.getAttribute('aria-description') === lease.description;
    if (data.text && (owned || !node.hasAttribute('aria-description'))) {
      lease.description = data.text;
      attr(node,'aria-description',data.text);
    } else if (!data.text && owned) {
      attr(node,'aria-description',null);lease.description = '';
    }
  }
  function styleSize(node,requested) {
    const lease = registered(node);
    const font = parseFloat(view.getComputedStyle(node,'::before').fontSize) || 14;
    const current = Math.min(requested,Math.max(1,Math.min(node.clientWidth,node.clientHeight)));
    attr(node,sized,'');
    lease.sized = true;
    assign(node.style,glyphSize,String(current/font));
  }
  function space(parent,old,before,size,region) {
    if (size <= 0) {old?.remove();return null;}
    const slot = old ?? document.createElement('span');
    slot.setAttribute(reserve,region);slot.setAttribute('aria-hidden','true');
    assign(slot.style,'height',size+'px');
    if (slot.parentElement !== parent || slot.nextElementSibling !== before) parent.insertBefore(slot,before);
    return slot;
  }
  const visible = node=>node?.getClientRects().length && view.getComputedStyle(node).visibility === 'visible';
  function boxes(card,settingsForCard,seen) {
    const message = card.querySelector(':scope > .mes_block');
    const row = message?.querySelector(':scope > .ch_name');
    const content = [...(message?.querySelectorAll(':scope > :is(.mes_reasoning_details[data-has-content="true"],.mes_text)') ?? [])]
      .find(node=>node.getClientRects().length);
    if (!row || !content || !message.clientWidth) return;
    const menu = row.querySelector(':scope > .mes_buttons');
    const editing = row.querySelector(':scope > .mes_edit_buttons');
    const buttons = {edit:menu?.querySelector(':scope > .mes_edit'),more:menu?.querySelector(':scope > .extraMesButtonsHint')};
    const tray = menu?.querySelector(':scope > .extraMesButtons');
    const {group,role} = settingsForCard;
    const saved = lanes.get(card) ?? {};
    const layout = [['edit',buttons.edit],['more',buttons.more],['more',tray],['edit',editing]].filter(([id,node])=>visible(node) && positioned(group[id]));
    const moveNodes = new Set(layout.map(([,node])=>node));
    const optionalNodes = [buttons.edit,buttons.more,tray,editing].filter(Boolean);
    for (const node of optionalNodes) if (!moveNodes.has(node) && leases.has(node)) clearShift(node,leases.get(node));
    attr(card,expanded,layout.some(([,node])=>node.parentElement === menu) ? '' : null);
    const rect = message.getBoundingClientRect(), rowRect = row.getBoundingClientRect();
    const left = rect.left+message.clientLeft+2, right = rect.left+message.clientWidth-2;
    const originalHeaderEnd = content.getBoundingClientRect().top-(saved.head?.getBoundingClientRect().height ?? 0);
    const avatarBottom = card.querySelector(':scope > .mesAvatarWrapper > .avatar')?.getBoundingClientRect().bottom ?? rowRect.bottom;
    const baseHead = Math.max(rowRect.bottom,avatarBottom,rowRect.top+16);
    const plan = [];
    const span = Math.max(1,right-left);
    const footerBefore = [...message.children].find(node=>node.matches(footer)) ?? null;
    const boundary = (footerBefore?.getBoundingClientRect().top ?? rect.bottom)-(saved.footer?.getBoundingClientRect().height ?? 0);
    const lastContent = [...message.children].slice(0,footerBefore ? [...message.children].indexOf(footerBefore) : undefined)
      .filter(node=>!node.hasAttribute(reserve) && node.getBoundingClientRect().height > 0);
    const freeAboveFoot = Math.max(0,boundary-Math.max(rect.top,...lastContent.map(node=>node.getBoundingClientRect().bottom)));
    const rawSwipe = card.querySelector(':scope > .swipeRightBlock');
    const rightForFooter = rawSwipe && [...rawSwipe.children].some(visible) ? Math.max(left+1,Math.min(right,rawSwipe.getBoundingClientRect().left-4)) : right;
    const otherHead = [buttons.edit,buttons.more].filter(node=>visible(node) && !moveNodes.has(node)).map(node=>node.getBoundingClientRect());
    for (const [id,node] of layout) {
      const item = group[id], region = item.region ?? 'avatar';
      const rightEdge = region === 'footer' ? rightForFooter : right;
      const lease = move(node,region === 'footer' ? rightEdge-left : span);
      seen.add(node);
      const bounds = node.getBoundingClientRect();
      if (!bounds.width || !bounds.height) continue;
      const companion = plan.find(x=>x.region === region);
      let x = clamp(rightEdge-bounds.width+(item.x ?? 0)-(id === 'more' && companion?.id === 'edit' && node !== tray ? companion.w+5 : 0),left,rightEdge-bounds.width);
      const y = region === 'footer' ? Math.max(-freeAboveFoot,item.y ?? 0)
        : Math.max(rowRect.top,rowRect.top+Math.max(0,baseHead-rowRect.top-bounds.height)*({center:.5,bottom:1}[item.align] ?? 0)+(item.y ?? 0));
      let placedY = y;
      if (region === 'avatar') for (const other of otherHead) {
        if (x < other.right+3 && x+bounds.width+3 > other.left && y < other.bottom+3 && y+bounds.height+3 > other.top) {
          if (other.left-bounds.width-3 >= left) x = other.left-bounds.width-3;
          else placedY = Math.max(placedY,other.bottom+3);
        }
      }
      if (companion && x < companion.x+companion.w+3 && x+bounds.width+3 > companion.x && y < companion.y+companion.h+3 && y+bounds.height+3 > companion.y)
        placedY = companion.y+companion.h+3;
      plan.push({id,node,lease,region,x,y:placedY,w:bounds.width,h:bounds.height});
    }
    const topSize = Math.ceil(Math.max(0,...plan.filter(x=>x.region === 'avatar').map(x=>x.y+x.h-originalHeaderEnd)));
    saved.head = space(message,saved.head,content,topSize,'avatar');
    const bottomSize = Math.ceil(Math.max(0,...plan.filter(x=>x.region === 'footer').map(x=>x.y+x.h+2)));
    saved.footer = space(message,saved.footer,footerBefore,bottomSize,'footer');
    if (saved.head || saved.footer || layout.length) lanes.set(card,saved);
    else lanes.delete(card);
    const floor = (footerBefore?.getBoundingClientRect().top ?? message.getBoundingClientRect().bottom)-
      (saved.footer?.getBoundingClientRect().height ?? 0);
    for (const item of plan) place(item.node,item.lease,item.x,item.y+(item.region === 'footer' ? floor : 0));
    for (const [id,node] of Object.entries(buttons)) {
      if (!node) continue;
      const data = drawable[role+'-'+id];
      if (data && visible(node)) {seen.add(node);paint(node,data,group.appearance?.fontSize);}
      else if (leases.has(node)) clearArt(node,leases.get(node));
    }
    const sizeNodes = [
      buttons.edit,buttons.more,...(tray?.querySelectorAll(':scope > .mes_button') ?? []),
      ...(editing?.querySelectorAll(':scope > .menu_button') ?? []),
    ].filter(Boolean);
    for (const node of sizeNodes) {
      const size = group.appearance?.fontSize;
      if (size !== undefined && visible(node)) {seen.add(node);styleSize(node,size);}
      else if (leases.has(node)) clearSize(node,leases.get(node));
    }
  }
  function sync() {
    const seen = new Set(), cards = new Set();
    if (settings) for (const card of document.querySelectorAll(CHAT_CARD)) {
      const role = messageButtonRole(settings,card.getAttribute('is_user') === 'true');
      const group = settings.roles[role] ?? {};
      cards.add(card);boxes(card,{group,role},seen);
    }
    for (const [node,lease] of leases) if (!seen.has(node)) clearNode(node,lease);
    for (const [card,{head,footer}] of lanes) if (!cards.has(card)) {head?.remove();footer?.remove();attr(card,expanded,null);lanes.delete(card);}
  }
  function refresh() {
    if (frame || !settings) return;
    frame = view.requestAnimationFrame(()=>{frame=null;sync();});
  }
  function watch() {
    const chat = document.querySelector('#chat');
    if (observer || !chat) return;
    const selector = '.mes,.mes_block,.ch_name,.mes_buttons,.mes_edit_buttons,.mes_edit,.extraMesButtons,.extraMesButtonsHint,.mesAvatarWrapper,.mes_text,.mes_reasoning_details,[data-huijing-v2-swipe-group],[data-huijing-v2-swipe-counter-row],[data-huijing-v2-stats-row]';
    observer = new view.MutationObserver(records=>{
      if (records.some(record=>record.target === document.body || record.type === 'attributes' && record.target.matches(selector) ||
          record.type === 'childList' && [...record.addedNodes,...record.removedNodes].some(node=>node.nodeType === 1 && (node.matches(selector) || node.matches(footer))))) refresh();
    });
    observer.observe(chat,{childList:true,subtree:true,attributes:true,attributeFilter:['style','class','hidden','open','is_user','data-has-content']});
    observer.observe(document.body,{attributes:true,attributeFilter:['class','data-generating','data-swiping']});
    resize?.observe(chat);
  }
  return {render(value) {
    const needed = new Set(), next = {};
    for (const role of value?.scope === 'separate' ? ['ai','user'] : ['common']) for (const id of Object.keys(MESSAGE_BUTTONS)) {
      const item = value?.roles?.[role]?.[id], material = value?.buttons?.[role+'-'+id];
      if (item?.mode === 'text' && item.text) next[role+'-'+id] = {text:item.text};
      if (item?.mode !== 'material' || !material) continue;
      const key = source(material,value.images);
      if (!key) continue;
      needed.add(key);
      if (!sources.has(key)) sources.set(key,createWorkImageSource(view,onChange));
      const url = sources.get(key).read(key,{builtin:material.kind === 'icon'});
      if (url) next[role+'-'+id] = {url,kind:material.kind};
    }
    for (const [key,loader] of sources) if (!needed.has(key)) {loader.read(undefined);sources.delete(key);}
    if (painted !== value || JSON.stringify(drawable) !== JSON.stringify(next)) {
      drawable = next;painted = value;
      settings = Object.keys(next).length || Object.values(value?.roles ?? {}).some(group=>positioned(group.edit) || positioned(group.more) ||
          group.appearance?.fontSize !== undefined) ? value : null;
      if (settings) {watch();refresh();}
      else {
        observer?.disconnect();observer = null;resize?.disconnect();
        if (frame) view.cancelAnimationFrame(frame);
        frame = null;sync();
      }
    }
    return messageButtonsCss(scope,value,next);
  },refresh,status(material,images) {return sources.get(source(material,images))?.status();}};
}
