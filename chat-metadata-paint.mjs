import {paintCaptionText} from './caption-special.mjs';
import {resolveAvatarLayers} from './avatar-layer-order.mjs';
import {AVATAR_STACK_DEPTH,AVATAR_STACK_RANK} from './avatar-decor-paint.mjs';
import {layoutBounds as bounds} from './chat-bounds.mjs';
import {CHAT_CARD} from './chat-layout.mjs';
import {METADATA_ACTION_GAP,METADATA_ITEMS,METADATA_LINE,arrangedMetadata,metadataArrangement,metadataCaption,metadataItem,metadataPlacement} from './chat-metadata.mjs';
import {avatarTextCss} from './avatar-decor.mjs';
import {avatarScopedValue,METADATA_HEADING_RESERVE} from './chat-avatar.mjs';

const MARK = 'data-huijing-v2-metadata-position';
const SLOT = 'data-huijing-v2-metadata-reserve';
export const GROUP_CAPTION = '[data-huijing-v2-metadata-caption]';
export const GROUP_CAPTION_TARGET = CHAT_CARD+' > .mes_block > .ch_name > '+GROUP_CAPTION;
const scopeCard = CHAT_CARD+':is([is_user="true"],[is_user="false"])';
const positions = {left:0,center:.5,right:1};
const roleOf = card=>card.getAttribute('is_user') === 'true' ? 'user' : 'ai';
const clamp = (value,min,max)=>Math.min(max,Math.max(min,value));

function usable(node,view) {
  if (!node?.getClientRects().length) return false;
  const css = view.getComputedStyle(node);
  return css.display !== 'none' && !['hidden','collapse'].includes(css.visibility);
}

// Placement is written in layout pixels. Keep screen coordinates for guide overlays and hit testing.
const screenBounds=node=>node?.getBoundingClientRect();
export function metadataGeometry(card,view,area,slot,bounds=screenBounds) {
  const header = card.querySelector(':scope > .mes_block > .ch_name');
  const body = card.querySelector(':scope > .mes_block > .mes_text');
  if (!header || !body || !card.getClientRects().length) return null;
  const pixels = (css,key)=>parseFloat(css[key]) || 0;
  const cardStyle = view.getComputedStyle(card), cardRect = bounds(card);
  const boundaryLeft = cardRect.left+card.clientLeft+pixels(cardStyle,'paddingLeft');
  const contentWidth = card.clientWidth-pixels(cardStyle,'paddingLeft')-pixels(cardStyle,'paddingRight');
  if (!(contentWidth > 0)) return null;
  if (area === 'body') {
    const rect = bounds(body), css = view.getComputedStyle(body);
    const left = rect.left+body.clientLeft+pixels(css,'paddingLeft');
    const width = body.clientWidth-pixels(css,'paddingLeft')-pixels(css,'paddingRight');
    return {left,top:rect.top-(bounds(slot)?.height ?? 0),width:Math.max(1,width),contentWidth,boundaryLeft};
  }
  const rect = bounds(header);
  const buttons = [...header.querySelectorAll(':scope > :is(.mes_buttons,.mes_edit_buttons)')]
    .filter(node=>usable(node,view)).map(node=>bounds(node)).filter(bounds=>bounds.width > 0 && bounds.height > 0);
  const nativeRow = bounds(header.querySelector(':scope > .flex1'));
  const rowTop = nativeRow?.top ?? rect.top;
  const rightSide = buttons.filter(bounds=>bounds.left > rect.left+24 && bounds.top < rowTop+Math.max(18,nativeRow?.height ?? 0) && bounds.bottom > rowTop);
  const fullRowEnd = Math.max(rect.top,...buttons.filter(bounds=>bounds.left <= rect.left+24).map(bounds=>bounds.bottom));
  const right = Math.min(rect.right,...rightSide.map(bounds=>bounds.left-METADATA_ACTION_GAP));
  return {left:rect.left,top:rect.top,width:Math.max(1,right-rect.left),contentWidth,boundaryLeft,fullRowEnd};
}

export function metadataFreeBox(item,region,dimensions,offset,scale=1,scaled=false) {
  const space = Math.max(1,region.width);
  const maxWidth = item.widthMode === 'manual' && item.width !== undefined ?
    clamp(item.width*(scaled ? scale : space/100),1,space) : space;
  const width = Math.min(maxWidth,dimensions.width);
  const start = item.align ? (space-width)*positions[item.align] : item.region === 'body' ? 0 : offset.x;
  let y = item.region === 'body' ? 0 : offset.y;
  if (item.y !== undefined) y = item.y*scale;
  const x = clamp(start+(item.x ?? 0)*scale,Math.min(0,(region.boundaryLeft ?? region.left)-region.left),space-width);
  return {left:region.left+x,top:region.top+y,width:maxWidth};
}

function cardLocal(region,origin) {
  return {...region,left:region.left-origin.left,top:region.top-origin.top,
    boundaryLeft:region.boundaryLeft-origin.left,
    fullRowEnd:(region.fullRowEnd ?? region.top)-origin.top};
}

export function createMetadataPaint(document) {
  const view = document.defaultView;
  const records = new Map(), byCard = new Map();
  let config, scale, captionScene, captionItems, family, avatarPhotos, changes, resize, style, frame, sequence=0;
  function schedule() { if (style && !frame) frame = view.requestAnimationFrame(()=>{frame=null;reconcile();}); }
  function own(node,offset) {
    let record = records.get(node);
    if (!record) {
      record = {previous:node.getAttribute(MARK),id:String(++sequence),offset:{x:0,y:0}};
      records.set(node,record);
      node.setAttribute(MARK,record.id);
    }
    if (offset) record.offset = offset;
    return record;
  }
  function forget(node,record) {
    if (node.getAttribute(MARK) === record.id) {
      if (record.previous === null) node.removeAttribute(MARK);
      else node.setAttribute(MARK,record.previous);
    }
    records.delete(node);
  }
  function slotFor(card) {
    const block = card.querySelector(':scope > .mes_block');
    const before = block?.querySelector(':scope > .mes_text');
    if (!before) return null;
    let entry = byCard.get(card);
    if (!entry) {
      const slot = document.createElement('div');slot.setAttribute(SLOT,'');slot.setAttribute('aria-hidden','true');
      slot.hidden = true;
      const nodes = [card,card.querySelector(':scope > .mes_block > .ch_name'),card.querySelector(':scope > .mesAvatarWrapper')].filter(Boolean);
      entry = {slot,nodes};byCard.set(card,entry);
      for (const node of nodes) resize?.observe(node);
    }
    if (entry.slot.parentElement !== block || entry.slot.nextSibling !== before) block.insertBefore(entry.slot,before);
    return entry.slot;
  }
  function releaseSlot(card,entry) {
    for (const node of entry.nodes) resize?.unobserve(node);
    entry.slot.remove();entry.caption?.remove();byCard.delete(card);
  }
  function groupedCaption(card,header,caption,factor) {
    const entry = byCard.get(card);
    if (!caption) { entry.caption?.remove();entry.caption = null;return null; }
    let node = entry.caption;
    if (!node) {
      node = document.createElement('div');node.setAttribute('data-huijing-v2-metadata-caption','');
      entry.caption = node;
    }
    if (node.parentElement !== header) header.append(node);
    node.dataset.huijingV2AvatarTextId = caption.id;
    paintCaptionText(node,caption);
    node.style.cssText = avatarTextCss({...caption,widthMode:'auto',x:0,y:0},factor,scale?.textScale === 'fixed');
    node.style.position = 'absolute';
    const layer=captionScene?.stack&&resolveAvatarLayers(captionScene,roleOf(card)).layers.find(item=>item.id==='text:'+caption.id);
    if(layer){
      node.setAttribute(AVATAR_STACK_DEPTH,layer.depth);
      node.setAttribute(AVATAR_STACK_RANK,String(4+layer.index));
    }else{
      node.removeAttribute(AVATAR_STACK_DEPTH);node.removeAttribute(AVATAR_STACK_RANK);
    }
    const inherited = view.getComputedStyle(card);
    if (!node.style.fontFamily) node.style.fontFamily = family || inherited.fontFamily;
    if (!caption.weight) node.style.fontWeight = inherited.fontWeight;
    if (!caption.color) node.style.color = inherited.color;
    return node;
  }
  function readCard(card,{offsets,nativeHeaders}) {
    const line = card.querySelector(':scope'+METADATA_LINE);
    if (!line) return null;
    const role = roleOf(card), items = [], layout = metadataArrangement(config,role);
    const caption = metadataCaption(layout,captionItems,role);
    for (const key of METADATA_ITEMS) {
      const value = metadataItem(config,role,key) ?? {}, node = line.querySelector(':scope > '+(key === 'name' ? '.name_text' : '.timestamp'));
      const grouped = !!layout && value.region !== 'body';
      if (!grouped && !metadataPlacement(value) || !usable(node,view) || !node.textContent.trim()) continue;
      const icon = key === 'time' ? line.querySelector(':scope > .timestamp-icon') : line.querySelector(':scope > .mes_ghost');
      items.push({key,node,value,grouped,icon:usable(icon,view) ? icon : null});
    }
    if (!items.length && !caption) return null;
    const slot = slotFor(card);
    if (!slot) return null;
    const nativeHeader = nativeHeaders.get(card);
    const origin = bounds(card);
    const header = nativeHeader?.geometry ?? metadataGeometry(card,view,'header',slot,bounds);
    const body = metadataGeometry(card,view,'body',slot,bounds);
    if (!header || !body) return null;
    const box = nativeHeader?.geometry ?? cardLocal(header,origin);
    const measuredWidth = scale ? box.contentWidth/scale.width : 1;
    const heading = card.querySelector(':scope > .mes_block > .ch_name');
    const words = groupedCaption(card,heading,caption,measuredWidth);
    if (words) items.push({key:'caption',node:words,value:{},grouped:true,icon:null,scaleX:caption.scaleX ?? 1});
    const anchor = metadataItem(config,role,'name');
    const anchorConfig = anchor?.region === 'body' ? {} : anchor ?? {};
    const measuredLimit = anchorConfig.widthMode === 'manual' && anchorConfig.width !== undefined ?
      anchorConfig.width*(scale ? measuredWidth : box.width/100) : Infinity;
    const groupWidth = layout ? Math.max(1,Math.min(box.width-(anchorConfig.align==='left'?Math.max(0,anchorConfig.x??0)*measuredWidth:0),measuredLimit,(layout.maxWidth ?? Infinity)*measuredWidth)) : box.width;
    for (const item of items) {
      item.region = item.value.region === 'body' ? cardLocal(body,origin) : box;
      item.lease = own(item.node,offsets.get(item.node));
      if (item.icon) item.iconLease = own(item.icon);
      const width = item.value.widthMode === 'manual' && item.value.width !== undefined ?
        clamp(item.value.width*(scale ? measuredWidth : item.region.width/100),1,item.region.width) : item.region.width;
      item.iconWidth = item.icon ? bounds(item.icon).width : 0;
      item.iconGap = item.iconWidth ? 4 : 0;
      item.maxWidth = Math.max(1,((item.grouped ? groupWidth : width)-item.iconWidth-item.iconGap)/(item.scaleX ?? 1));
    }
    let group;
    if (layout && items.some(item=>item.grouped)) {
      const name = items.find(item=>item.key === 'name' && item.grouped);
      const wrapper = card.querySelector(':scope > .mesAvatarWrapper');
      const portrait = wrapper?.querySelector(':scope > .avatar');
      const reflection = wrapper?.querySelector(':scope > [data-huijing-v2-avatar-reflection]:not([hidden]) > div');
      const below = layout.mode === 'row' && layout.belowAvatar && avatarScopedValue(avatarPhotos,role)?.display === 'fill' && usable(portrait,view);
      const bottom = below ? Math.max(bounds(portrait).bottom,bounds(reflection)?.bottom ?? -Infinity)-origin.top : null;
      const editingFloor = box.fullRowEnd > box.top ? box.fullRowEnd : -Infinity;
      group = {layout,width:groupWidth,heading,top:box.top,lease:own(heading),minimum:nativeHeader?.minimum ?? 0,
        region:{...box,top:bottom ?? box.top},anchor:below ? {...anchorConfig,y:Math.max(0,anchorConfig.y ?? 0)} : anchorConfig,
        offset:below ? {x:name?.lease.offset.x ?? 0,y:0} : name?.lease.offset ?? {x:0,y:0},below:!!below,editingFloor};
    }
    const reservesHeader=items.some(item=>!item.grouped&&item.value.region!=='body'&&item.value.flow!=='overlay');
    return {card,slot,items,group,measuredWidth,heading,header:box,headingLease:reservesHeader?own(heading):group?.lease};
  }
  const rule = (lease,props)=>'['+MARK+'="'+lease.id+'"]{'+props.join('!important;')+'!important}';
  function baseStyle(item) {
    const width = !item.grouped && item.value.widthMode === 'manual' && item.value.width !== undefined ? item.maxWidth+'px' : 'max-content';
    return rule(item.lease,['position:absolute','right:auto','bottom:auto','margin:0','inline-size:'+width,
      'max-inline-size:'+item.maxWidth+'px','box-sizing:border-box','white-space:'+(item.key === 'caption' ? 'pre-wrap' : 'normal'),'overflow-wrap:anywhere','z-index:'+(item.node.getAttribute(AVATAR_STACK_RANK)??3)])+
      (item.iconLease ? rule(item.iconLease,['position:absolute','right:auto','bottom:auto','margin:0','z-index:3']) : '');
  }
  function position(node,lease,x,y) {
    const parent = node.offsetParent;
    const origin = bounds(parent) ?? {left:0,top:0};
    const left = origin.left+(parent?.clientLeft ?? 0)-(parent?.scrollLeft ?? 0);
    const top = origin.top+(parent?.clientTop ?? 0)-(parent?.scrollTop ?? 0);
    return rule(lease,['left:'+(x-left)+'px','top:'+(y-top)+'px']);
  }
  function naturalOffsets(cards) {
    const offsets = new Map(), nativeHeaders = new Map(), sheet = style.sheet;
    if (sheet) sheet.disabled = true;
    try {
      for (const card of cards) {
        const line = card.querySelector(':scope'+METADATA_LINE);
        const header = card.querySelector(':scope > .mes_block > .ch_name');
        if (!line || !header) continue;
        const origin = bounds(header);
        const layout = metadataArrangement(config,roleOf(card));
        const geometry = layout && metadataGeometry(card,view,'header',null,bounds);
        if (geometry) nativeHeaders.set(card,{
          geometry:cardLocal(geometry,bounds(card)),
          minimum:parseFloat(view.getComputedStyle(header).minBlockSize) || 0,
        });
        for (const key of METADATA_ITEMS) {
          const item = metadataItem(config,roleOf(card),key);
          if (!layout && !metadataPlacement(item) || item?.align && item.y !== undefined) continue;
          const node = line.querySelector(':scope > '+(key === 'name' ? '.name_text' : '.timestamp'));
          if (!usable(node,view)) continue;
          const rect = bounds(node);
          offsets.set(node,{x:rect.left-origin.left,y:rect.top-origin.top});
        }
      }
    } finally { if (sheet) sheet.disabled = false; }
    return {offsets,nativeHeaders};
  }
  function reconcile() {
    const desired = new Set(), cards = new Set(), layouts = [];
    const messages = [...document.querySelectorAll(scopeCard)];
    const offsets = naturalOffsets(messages);
    for (const card of messages) {
      const layout = readCard(card,offsets);
      if (!layout) continue;
      layouts.push(layout);cards.add(card);
      for (const {node,icon} of layout.items) { desired.add(node);if (icon) desired.add(icon); }
      if (layout.headingLease) desired.add(layout.heading);
    }
    for (const [node,record] of records) if (!desired.has(node)) forget(node,record);
    for (const [card,entry] of byCard) if (!cards.has(card)) releaseSlot(card,entry);
    const common = '['+SLOT+']{display:block;position:relative;pointer-events:none;flex:none;width:100%;margin:0;padding:0;border:0}'+
      '['+SLOT+'][hidden]{display:none!important}'+
      GROUP_CAPTION+'{display:block;pointer-events:none;transform-origin:left center}'+
      '.mes:has(> .mes_block > ['+SLOT+']) > .mesAvatarWrapper{z-index:4}';
    const base = common+layouts.flatMap(layout=>layout.items.map(baseStyle)).join('');
    if (style.textContent !== base) style.textContent = base;
    let reserveRules = '';
    const placements = [];
    for (const {card,items,group,measuredWidth,header,headingLease} of layouts) {
      let minimum=0;
      for(const item of items){
        if(item.grouped||item.value.region==='body')continue;
        const {node,value,region,lease,icon,iconLease,iconWidth,iconGap}=item;
        const rect=bounds(node), iconHeight=bounds(icon)?.height??0;
        const point=metadataFreeBox(value,region,{width:rect.width+iconWidth+iconGap},lease.offset,measuredWidth,!!scale);
        if(value.flow!=='overlay')minimum=Math.max(minimum,point.top+Math.max(rect.height,iconHeight)-header.top);
        placements.push([card,node,lease,point.left,point.top]);
        if(icon)placements.push([card,icon,iconLease,point.left+rect.width+iconGap,point.top+Math.max(0,(rect.height-iconHeight)/2)]);
      }
      if (group) {
        const rows = items.filter(item=>item.grouped).map(item=>{
          const rect = bounds(item.node), icon = bounds(item.icon);
          return {...item,width:rect.width+item.iconWidth+item.iconGap,height:Math.max(rect.height,icon?.height ?? 0),rect,iconRect:icon};
        });
        // Keep a readable name column below a full-width photo. Long names
        // take their natural width, with the timestamp wrapping when needed.
        const name=rows.find(row=>row.key==='name');
        if(group.below && name)name.width=Math.max(name.width,group.width*.4);
        const flow = arrangedMetadata(rows,group.width,group.layout.mode);
        const point = metadataFreeBox(group.anchor,group.region,{width:flow.width},group.offset,measuredWidth,!!scale);
        point.top = Math.max(point.top,group.editingFloor);
        for (const [index,row] of rows.entries()) {
          const cell = flow.cells[index], left = point.left+cell.x, top = point.top+cell.y;
          const center=row.key==='time' && name && cell.x>0 ? Math.max(0,(name.height-row.height)/2) : 0;
          placements.push([card,row.node,row.lease,left,top+center]);
          if (row.iconLease) placements.push([card,row.icon,row.iconLease,left+row.rect.width+row.iconGap,top+center+(row.rect.height-row.iconRect.height)/2]);
        }
        if (group.below || group.anchor.flow !== 'overlay') {
          minimum=Math.max(minimum,group.minimum,point.top+flow.height-group.top);
        }
      }
      if(headingLease&&minimum>0){
        const size=Math.ceil(minimum)+'px';
        reserveRules+=rule(headingLease,[METADATA_HEADING_RESERVE+':'+size,'min-block-size:max(22px,var('+METADATA_HEADING_RESERVE+'))','align-content:start']);
      }
    }
    const reservedStyles = base+reserveRules;
    if (style.textContent !== reservedStyles) style.textContent = reservedStyles;
    for (const {card,slot,items,measuredWidth} of layouts) {
      const body = metadataGeometry(card,view,'body',slot,bounds);
      if (!body) continue;
      const reading = cardLocal(body,bounds(card));
      let latest = reading.top;
      for (const item of items) {
        if (item.grouped || item.value.region!=='body') continue;
        const {node,value,lease,icon,iconLease,iconWidth,iconGap} = item;
        const rect = bounds(node), iconHeight = bounds(icon)?.height ?? 0;
        const point = metadataFreeBox(value,reading,
          {width:rect.width+iconWidth+iconGap},lease.offset,measuredWidth,!!scale);
        if (value.flow !== 'overlay') latest = Math.max(latest,point.top+Math.max(rect.height,iconHeight));
        placements.push([card,node,lease,point.left,point.top]);
        if (icon) placements.push([card,icon,iconLease,point.left+rect.width+iconGap,point.top+Math.max(0,(rect.height-iconHeight)/2)]);
      }
      const reserved = Math.max(0,Math.ceil(latest-reading.top));
      if (slot.style.height !== reserved+'px') slot.style.height = reserved+'px';
      if (reserved) {
        const container = view.getComputedStyle(slot.parentElement);
        const gap = /grid|flex/u.test(container.display) ? parseFloat(container.rowGap) || 0 : 0;
        slot.style.marginBlockEnd = gap ? -gap+'px' : '';
      } else slot.style.marginBlockEnd = '';
      slot.hidden = !reserved;
    }
    const final = reservedStyles+placements.map(([card,node,lease,x,y])=>{
      const origin = bounds(card);
      return position(node,lease,origin.left+x,origin.top+y);
    }).join('');
    if (style.textContent !== final) style.textContent = final;
  }
  function setup() {
    if (style) return;
    style = document.createElement('style');style.dataset.huijingV2MetadataLayout = '';
    document.head.append(style);
    resize = view.ResizeObserver && new view.ResizeObserver(schedule);
    changes = view.MutationObserver && new view.MutationObserver(items=>{
      const needed = '.mes,.mes_block,.ch_name,.name_text,.timestamp,.timestamp-icon,.mes_ghost,.mesAvatarWrapper,.avatar';
      if (items.some(item=>item.type === 'attributes' ? item.target === document.body || item.target.matches(needed) :
          item.target.parentElement?.matches('.name_text,.timestamp') || item.target.matches?.('.name_text,.timestamp') ||
          [...item.addedNodes,...item.removedNodes].some(node=>node.nodeType === 1 && node.matches(needed)))) schedule();
    });
    const tree = document.querySelector('#sheld') ?? document.body;
    changes?.observe(tree,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','hidden','style','is_user','is_system','type']});
    if (tree !== document.body) changes?.observe(document.body,{attributes:true,attributeFilter:['class']});
    document.fonts?.addEventListener('loadingdone',schedule);
  }
  function stop() {
    if (!style) return;
    if (frame) view.cancelAnimationFrame(frame);
    frame = null;resize?.disconnect();changes?.disconnect();document.fonts?.removeEventListener('loadingdone',schedule);
    for (const [node,record] of records) forget(node,record);
    for (const [card,entry] of byCard) releaseSlot(card,entry);
    style.remove();style = null;
  }
  return {
    render(settings,scaling,captions,sharedFamily,photos,scene) {
      scale = scaling;
      config = scale ? scale.working.metadata : settings;
      captionItems = captions;captionScene=scene;family = sharedFamily;
      avatarPhotos = scale ? scale.working.avatarPhoto : photos;
      if (!['ai','user'].some(role=>metadataArrangement(config,role) || METADATA_ITEMS.some(key=>metadataPlacement(metadataItem(config,role,key))))) { stop();return; }
      setup();schedule();
    },
    refresh:schedule,
    pickCaption(event) {
      const card = event.target.closest(scopeCard), node = byCard.get(card)?.caption;
      if (!node) return null;
      const box = node.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX >= box.right || event.clientY < box.top || event.clientY >= box.bottom) return null;
      const range = document.createRange();range.selectNodeContents(node);
      return Array.from(range.getClientRects()).some(line=>event.clientX >= line.left && event.clientX < line.right &&
        event.clientY >= line.top && event.clientY < line.bottom) ? node : null;
    },
    geometry(role,area) {
      const cards = document.querySelectorAll(scopeCard+'[is_user="'+String(role === 'user')+'"]');
      for (const card of cards) {
        const region = metadataGeometry(card,view,area,byCard.get(card)?.slot,bounds);
        if (region) return region;
      }
      return null;
    },
  };
}
