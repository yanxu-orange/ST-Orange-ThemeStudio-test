import {artworkKind} from './send-icon-assets.mjs';
import {movesSwipeGroup} from './swipe-group.mjs';
import {swipeArtworkCss} from './button-readability.mjs';
import {fontFamily} from './font-library.mjs';
import {BUILTIN_ICONS} from './send-icon-assets.mjs';
import {buttonIconArtwork} from './send-icon-style.mjs';
import {sharedFontFamily} from './shared-text.mjs';
import {swipeImageSize,separateSwipeStyle,SWIPE_BUTTONS} from './swipe-buttons.mjs';
import {swipeButtonTargets} from './swipe-group-paint.mjs';
import {createWorkImageSource} from './work-image-source.mjs';

const overlay = '[data-huijing-v2-swipe-mark]';
const anchor = 'data-huijing-v2-swipe-anchor';
const names = Object.keys(SWIPE_BUTTONS);
const selectors = Object.fromEntries(names.map(side=>[side,swipeButtonTargets(side)]));

function familyOf(value,shared) {
  const chosen = value?.fontSource === 'library' ? fontFamily(value.font) : null;
  return chosen ? '"'+chosen+'",var(--mainFontFamily,sans-serif)' :
    sharedFontFamily(shared) || 'var(--mainFontFamily,sans-serif)';
}

export function swipeButtonsCss(scope,value,shared,drawable,group) {
  const css = [];
  const rule = (selector,declarations)=>{
    const present = declarations.filter(Boolean);
    if (present.length) css.push(scope+' '+selector+'{'+present.join('!important;')+'!important}');
  };
  for (const side of names) {
    const item = value?.style?.[side], own = separateSwipeStyle(value,side), view = drawable[side];
    for (const target of selectors[side]) {
      rule(target,[own?.colorSource === 'custom' && own.color && 'color:'+own.color,
        !view && own?.fontSize !== undefined && 'font-size:'+own.fontSize+'px']);
      if (!view) continue;
      css.push(swipeArtworkCss(scope,target,view.text,movesSwipeGroup(group),own?.fontSize??group?.size));
      const paint = target+' > '+overlay;
      rule(target+'['+anchor+']',['position:relative','inset:auto']);
      rule(target+':has(> '+overlay+')::before',['visibility:hidden']);
      rule(paint,[
        'position:absolute','z-index:1','inset:50% auto auto 50%','transform:translate(-50%,-50%)',
        'display:block','box-sizing:border-box','pointer-events:none','margin:0','padding:0','border:0',
      ]);
      if (view.text) rule(paint,[
        'inline-size:100%','max-block-size:100%','overflow:hidden','white-space:nowrap','text-overflow:ellipsis','text-align:center','line-height:1',
        'font-family:'+familyOf(own,shared),'font-weight:'+(own?.weight ?? 400),
        'font-size:min('+(own?.fontSize === undefined ? (movesSwipeGroup(group)?'1em':(group?.size??12)+'px') : own.fontSize+'px')+',var(--huijing-v2-swipe-mark-height,48px))',
      ]);
      else {
        const size = swipeImageSize(item,group)+'px';
        rule(paint,['inline-size:min(100%,'+size+')','block-size:min(100%,'+size+')']);
        css.push(scope+' '+paint+'{'+buttonIconArtwork(view.kind,view.url)+'}');
      }
    }
  }
  return css.join('\n');
}

export function createSwipeButtonsPaint(document,scope,onChange) {
  const view = document.defaultView;
  const leases = new Map(), images = new Map();
  let drawable = {},nodesChanged,themeChanged,frame;
  const resize = view.ResizeObserver && new view.ResizeObserver(refresh);
  function unanchor(node,lease) {
    if (lease.anchor === undefined || node.getAttribute(anchor) !== '') return;
    if (lease.anchor === null) node.removeAttribute(anchor);
    else node.setAttribute(anchor,lease.anchor);
    lease.anchor = undefined;
  }
  function original(node,lease,key) {
    const current = node.getAttribute(key), owned = lease.readable[key];
    return owned?.value === current ? owned.before : current;
  }
  function readable(node,lease,key,value) {
    const current = node.getAttribute(key), owned = lease.readable[key];
    if (value) {
      const before = original(node,lease,key);
      if (current !== value) node.setAttribute(key,value);
      lease.readable[key] = {value,before};
    } else {
      if (owned?.value === current) {
        if (owned.before === null) node.removeAttribute(key);
        else node.setAttribute(key,owned.before);
      }
      delete lease.readable[key];
    }
  }
  function position(node,lease) {
    lease.anchor = node.getAttribute(anchor);
    node.setAttribute(anchor,'');
  }
  function release(node,lease) {
    unanchor(node,lease);
    for (const key of Object.keys(lease.readable)) readable(node,lease,key,null);
    resize?.unobserve(node);
    lease.mark.remove();
    leases.delete(node);
  }
  function sync() {
    const wanted = new Map();
    const active = names.filter(side=>drawable[side]);
    for (const side of active) for (const node of document.querySelectorAll(selectors[side].join(','))) {
      const style = view.getComputedStyle(node);
      if (style.visibility === 'visible' && style.display !== 'none' && node.getClientRects().length) wanted.set(node,{side,...drawable[side]});
    }
    for (const [node,lease] of leases) {
      if (!wanted.has(node)) release(node,lease);
      else unanchor(node,lease);
    }
    const staticNodes = new Set([...wanted.keys()].filter(node=>view.getComputedStyle(node).position === 'static'));
    for (const [node,record] of wanted) {
      let lease = leases.get(node);
      if (!lease) {
        const mark = document.createElement('span');
        mark.dataset.huijingV2SwipeMark = '';
        mark.setAttribute('aria-hidden','true');
        lease = {mark,readable:{}};leases.set(node,lease);
        resize?.observe(node);
      }
      if (staticNodes.has(node)) position(node,lease);
      if (lease.mark.textContent !== (record.text ?? '')) lease.mark.textContent = record.text ?? '';
      if (lease.mark.parentElement !== node) node.append(lease.mark);
      const hasTitle = !!original(node,lease,'title')?.trim();
      const hasName = original(node,lease,'aria-label') !== null || node.hasAttribute('aria-labelledby') || hasTitle;
      readable(node,lease,'aria-label',hasName ? null : record.text ?? (record.side === 'left' ? '上一版' : '下一版'));
      let tooltip;
      if (record.text) {
        lease.mark.style.setProperty('--huijing-v2-swipe-mark-height',Math.max(1,node.clientHeight)+'px');
        if (!hasTitle && lease.mark.scrollWidth > lease.mark.clientWidth) tooltip = record.text;
      } else lease.mark.style.removeProperty('--huijing-v2-swipe-mark-height');
      readable(node,lease,'title',tooltip);
    }
  }
  function refresh() {
    if (frame || !Object.keys(drawable).length) return;
    frame = view.requestAnimationFrame(()=>{frame=null;sync();});
  }
  function observe() {
    const chat = document.querySelector('#chat');
    if (!view.MutationObserver || !chat || nodesChanged) return;
    const relevant = '.mes,.mes_block,.swipeRightBlock,.swipe_left,.swipe_right,[data-huijing-v2-swipe-group]';
    nodesChanged = new view.MutationObserver(records=>{
      if (records.some(record=>record.type === 'attributes' ? record.target === document.body || record.target.matches(relevant) :
          [...record.addedNodes,...record.removedNodes].some(node=>node.nodeType === 1 && node.matches(relevant)))) refresh();
    });
    nodesChanged.observe(chat,{subtree:true,childList:true,attributes:true,
      attributeFilter:['class','style','hidden','title','aria-label','aria-labelledby','data-huijing-v2-swipe-visible']});
    nodesChanged.observe(document.body,{attributes:true,attributeFilter:['class','data-generating','data-swiping']});
    themeChanged = new view.MutationObserver(records=>{
      const isTheme = node=>node?.matches?.('#custom-style,#customCSS');
      if (records.some(record=>record.type === 'attributes' || isTheme(record.target) || isTheme(record.target.parentElement) ||
          [...record.addedNodes,...record.removedNodes].some(isTheme))) refresh();
    });
    themeChanged.observe(document.head,{subtree:true,childList:true,characterData:true});
    themeChanged.observe(document.documentElement,{attributes:true,attributeFilter:['class','style']});
  }
  function keyFor(icon,assets) {
    return icon.kind === 'icon' ? BUILTIN_ICONS[icon.id]?.url : assets?.[icon.id]?.image;
  }
  return {
    render(settings,shared,group) {
      const needed = new Set(), upcoming = {};
      for (const side of names) {
        const item = settings?.style?.[side], icon = settings?.buttons?.[side];
        if (item?.mode === 'text' && item.text) upcoming[side] = {text:item.text};
        if (item?.mode !== 'material' || !icon) continue;
        const source = keyFor(icon,settings.images);
        if (!source) continue;
        needed.add(source);
        if (!images.has(source)) images.set(source,createWorkImageSource(view,onChange));
        const url = images.get(source).read(source,{builtin:icon.kind === 'icon'});
        if (url) upcoming[side] = {kind:artworkKind(icon),url};
      }
      for (const [source,loader] of images) if (!needed.has(source)) {
        loader.read(undefined);images.delete(source);
      }
      const changed = Object.keys(drawable).some(side=>!upcoming[side]);
      drawable = upcoming;
      if (Object.keys(drawable).length) {
        observe();
        if (changed) sync();
        refresh();
      } else {
        nodesChanged?.disconnect();themeChanged?.disconnect();
        nodesChanged = themeChanged = null;
        if (frame) view.cancelAnimationFrame(frame);
        frame = null;
        if (leases.size) sync();
      }
      return swipeButtonsCss(scope,settings,shared,drawable,group);
    },
    refresh,
    status(icon,assets) {
      return icon ? images.get(keyFor(icon,assets))?.status() : undefined;
    },
  };
}
