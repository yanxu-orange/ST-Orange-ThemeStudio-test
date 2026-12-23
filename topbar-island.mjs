import {createSurfaceGlassPaint,resolveSendMaterial,rgba} from './glass-material.mjs';
import {installLauncherDrag} from './island-drag.mjs';
import {BUILTIN_ICONS} from './send-icon-assets.mjs';
import {TOPBAR_BACK,TOPBAR_HOLDER,normalizeTopbarAppearance,topbarSurfaceCss} from './topbar-appearance.mjs';

export const ISLAND_ATTRIBUTE = 'data-huijing-v2-topbar-island';
export const ISLAND_BALL = '[data-huijing-v2-island-ball]';
export const ISLAND_CORNERS = Object.freeze({'top-left':'左上','top-right':'右上','bottom-left':'左下','bottom-right':'右下'});
const scope = 'html['+ISLAND_ATTRIBUTE+']';
const back = scope+' '+TOPBAR_BACK;
const holder = scope+' '+TOPBAR_HOLDER;
const drawers = holder+' > .drawer';
const toggles = drawers+' > .drawer-toggle';
const icon = toggles+' > .drawer-icon';
const ballSelector = scope+' '+ISLAND_BALL;
const isRecord = value => !!value && typeof value === 'object' && !Array.isArray(value);
const clamp = (value,min,max)=>Math.max(min,Math.min(value,max));
const px = value => Number(value.toFixed(3))+'px';
const defaultCorner = 'top-right';

export function normalizeTopbarIsland(value) {
  if (!isRecord(value) || typeof value.enabled !== 'boolean' || Object.keys(value).some(key=>!['enabled','appearance','ball'].includes(key)))
    throw Error('灵动岛设置无效。');
  const result = {enabled:value.enabled};
  if (value.appearance !== undefined) {
    const appearance = normalizeTopbarAppearance(value.appearance);
    if (Object.keys(appearance).length) result.appearance = appearance;
  }
  if (value.ball !== undefined) {
    if (!isRecord(value.ball) || Object.keys(value.ball).some(key=>!['corner','icon','source','color'].includes(key)))
      throw Error('小球设置无效。');
    const {corner,icon,source,color} = value.ball;
    if (corner !== undefined && !Object.hasOwn(ISLAND_CORNERS,corner) || icon !== undefined && !Object.hasOwn(BUILTIN_ICONS,icon) ||
        source !== undefined && !['follow','custom'].includes(source) ||
        color !== undefined && (typeof color !== 'string' || !/^#[0-9a-f]{6}$/iu.test(color))) throw Error('小球设置无效。');
    const ball = {};
    if (corner && corner !== defaultCorner) ball.corner = corner;
    if (icon) ball.icon = icon;
    if (source === 'custom') ball.source = source;
    if (color) ball.color = color.toLowerCase();
    if (Object.keys(ball).length) result.ball = ball;
  }
  return result;
}

function geometry(width,appearance) {
  const pad = Math.min(appearance.padY ?? 8,Math.max(0,(width-44)/2));
  const gap = appearance.gap ?? 4;
  const slot = Math.max(1,Math.min(Math.max(44,appearance.buttonSize ?? 44),width-2*pad));
  const columns = clamp(Math.floor((width-2*pad+gap)/(slot+gap)),1,9);
  const rows = Math.ceil(9/columns);
  return {pad,gap,slot,columns,width:columns*slot+(columns-1)*gap+2*pad,height:rows*slot+(rows-1)*gap+2*pad};
}

export function islandPlacement(anchor,appearance = {}) {
  const {area,left,top,width,height} = anchor;
  const gap = 8, leftRoom = left-area.left-gap, rightRoom = area.right-left-width-gap;
  const onLeft = leftRoom >= rightRoom;
  const horizontalSpace = Math.max(leftRoom,rightRoom);
  const besideMenu = geometry(horizontalSpace,appearance);
  const safeHeight = Math.max(1,area.bottom-area.top);
  const beside = horizontalSpace >= 44+2*(appearance.padY ?? 8) && besideMenu.height <= safeHeight;
  const menu = beside ? besideMenu : geometry(area.right-area.left,appearance);
  const x = beside ? onLeft ? left-gap-menu.width : left+width+gap : left+(width-menu.width)/2;
  const belowBall = area.bottom-top-height >= top-area.top;
  const y = beside ? top+(height-menu.height)/2 : belowBall ? top+height+gap : top-gap-menu.height;
  const menuRoom = beside ? safeHeight : Math.max(1,belowBall ? area.bottom-top-height-gap : top-area.top-gap);
  const fullHeight = menu.height;
  menu.height = Math.min(fullHeight,menuRoom);
  menu.scroll = menu.height < fullHeight;
  menu.left = clamp(x,area.left,Math.max(area.left,area.right-menu.width));
  menu.top = clamp(!beside && !belowBall ? top-gap-menu.height : y,area.top,Math.max(area.top,area.bottom-menu.height));
  const below = area.bottom-menu.top-menu.height-gap, above = menu.top-gap-area.top;
  menu.drawerBelow = below >= above;
  menu.drawerHeight = Math.max(1,below,above);
  menu.drawerEdge = menu.drawerBelow ? menu.top+menu.height+gap : menu.top-gap;
  return menu;
}

function layoutCss(anchor,appearance,expanded) {
  const menu = islandPlacement(anchor,appearance);
  const {area} = anchor;
  const room = area.right-area.left;
  const glyph = Math.max(1,Math.min(appearance.iconSize ?? 25,menu.slot-6));
  const width = px(menu.width), height = px(menu.height), slot = px(menu.slot);
  const geometryCss = `position:fixed!important;inset:${px(menu.top)} auto auto ${px(menu.left)}!important;width:${width}!important;height:${height}!important;min-width:0!important;max-width:${width}!important;max-height:${height}!important;margin:0!important;box-sizing:border-box;transform:none!important`;
  // Drawers keep their native nodes and state. The default anchors share the visible preview width.
  // Explicitly moved drawers and the native UI mover retain their own coordinates.
  const open = scope+' body:not(.movingUI) '+TOPBAR_HOLDER+' > .drawer > .drawer-content.openDrawer:not([style*="left:"],[style*="right:"],[style*="bottom:"],[style*="top:"])';
  const drawerSkin = `top:${px(menu.drawerEdge)}!important;bottom:auto!important;max-height:${px(menu.drawerHeight)}!important;min-height:0!important;min-width:0!important;max-width:${px(room)}!important;translate:0 ${menu.drawerBelow?'0':'-100%'}`;
  return `
${scope} body{--topBarBlockSize:0px!important}
${back}{${geometryCss};z-index:10010!important;border-radius:${menu.columns===9?'999px':'22px'};pointer-events:none;${expanded?'':'visibility:hidden!important'}}
${holder}{${geometryCss};display:grid!important;grid-template-columns:repeat(${menu.columns},${slot});grid-auto-rows:${slot};gap:${px(menu.gap)};padding:${px(menu.pad)}!important;align-content:start;justify-content:start;z-index:10011!important;pointer-events:${expanded?'auto':'none'};${menu.scroll?'overflow:auto;scrollbar-width:thin;overscroll-behavior:contain':''}}
${drawers}{min-width:0;min-height:0;position:static}
${toggles}{box-sizing:border-box;place-items:center;width:${slot};height:${slot};max-width:${slot};margin:0;${expanded?'display:grid;pointer-events:auto':'display:none!important'}}
${icon}{font-size:${px(glyph)}!important;--huijing-v2-topbar-glyph-size:${px(glyph)};max-width:100%;line-height:1}
${drawers} > .drawer-content.openDrawer{pointer-events:auto}
${open}{position:fixed!important;${drawerSkin};left:${px(area.left+room/2)}!important;right:auto!important;transform:translateX(-50%)!important}
${open}:is(#WorldInfo,#left-nav-panel){left:${px(area.left)}!important;transform:none!important}
${open}#right-nav-panel{left:auto!important;right:calc(100vw - ${px(area.right)})!important;transform:none!important}
`;
}

export function createTopbarIsland(document,onToggle) {
  const root = document.documentElement;
  const view = document.defaultView;
  const glass = createSurfaceGlassPaint(document,scope,{target:TOPBAR_BACK,filterId:'huijing-v2-island-glass',detachedHighlight:true});
  let current, shared, button, glyph, style, drag, anchor, bounds, expanded = false, events, composerObserver;
  const allowed = ()=>(bounds?.width ?? view.visualViewport?.width ?? view.innerWidth) > 600 && view.innerWidth > 600;
  const stopEvent = event=>event.stopPropagation();
  function present() {
    if (!current || !anchor) return;
    const appearance = current.appearance ?? {};
    const ball = current.ball ?? {};
    const material = resolveSendMaterial(appearance.material,shared,allowed());
    const follow = material && material.type !== 'none' ? rgba(material.color,material.opacity/100) :
      appearance.background && rgba(appearance.background,(appearance.alpha ?? 100)/100);
    const background = (ball.source === 'custom' ? ball.color : follow) || 'var(--SmartThemeBlurTintColor,#343648)';
    const artwork = BUILTIN_ICONS[ball.icon ?? 'outline-menu'].url;
    const original=BUILTIN_ICONS[ball.icon]?.original;
    glyph.style.maskImage = original?'none':'url("'+artwork+'")';
    glyph.style.background = original?'url("'+artwork+'") center/contain no-repeat':'';
    button.setAttribute('aria-expanded',String(expanded));
    button.setAttribute('aria-label',expanded?'收起灵动岛':'展开灵动岛');
    root.setAttribute(ISLAND_ATTRIBUTE,expanded?'expanded':'collapsed');
    const css = layoutCss(anchor,appearance,expanded)+topbarSurfaceCss(scope,appearance,shared)+
      glass(expanded ? appearance.material : undefined,shared,allowed())+
      `${ballSelector}{position:fixed;display:grid;place-items:center;width:44px;height:44px;box-sizing:border-box;padding:0;border:1px solid var(--SmartThemeBorderColor,#777);border-radius:50%;z-index:10020;touch-action:none;cursor:grab;color:var(--SmartThemeBodyColor,#fff);background:${background};--launcher-safe-left:env(safe-area-inset-left,0px);--launcher-safe-right:env(safe-area-inset-right,0px);--launcher-safe-top:env(safe-area-inset-top,0px);--launcher-safe-bottom:env(safe-area-inset-bottom,0px)}
      ${ballSelector}:focus-visible{outline:2px solid #9c9bd4;outline-offset:2px}
      ${ballSelector}[data-dragging]{cursor:grabbing}
      ${ballSelector} > span{width:22px;height:22px;mask-size:contain;mask-position:center;mask-repeat:no-repeat;background:currentColor;pointer-events:none}`;
    if (style.textContent !== css) style.textContent = css;
  }
  function setExpanded(value) {
    if (expanded === value) return;
    const focus = document.activeElement;
    expanded = value;
    present();
    if (!value && focus?.closest(TOPBAR_HOLDER+' > .drawer > .drawer-toggle')) button.focus({preventScroll:true});
    onToggle?.();
  }
  function mount() {
    style = document.createElement('style');
    style.dataset.huijingV2IslandStyle = '';
    document.head.append(style);
    button = document.createElement('button');
    button.type = 'button';
    button.dataset.huijingV2IslandBall = '';
    button.setAttribute('aria-controls',TOPBAR_HOLDER.slice(1));
    glyph = document.createElement('span');
    glyph.setAttribute('aria-hidden','true');
    button.append(glyph);
    document.body.append(button);
    events = new view.AbortController();
    const signal = events.signal;
    button.addEventListener('click',event=>{
      stopEvent(event);
      setExpanded(!expanded);
    },{signal});
    // SillyTavern synthesizes an Enter click on document in addition to native button activation.
    button.addEventListener('keydown',event=>{
      if (event.key === 'Enter') stopEvent(event);
    },{signal});
    button.addEventListener('mousedown',event=>{
      stopEvent(event);
      const focused = document.activeElement;
      if (focused?.closest(TOPBAR_HOLDER+' .drawer-content.openDrawer'))
        event.preventDefault();
    },{signal});
    button.addEventListener('touchstart',stopEvent,{signal,passive:true});
    document.addEventListener('keydown',event=>{
      if (!expanded || event.key !== 'Escape' || event.isComposing || document.querySelector('dialog[open],[aria-modal="true"]:not([hidden])')) return;
      if (event.target !== button && !event.target.closest?.(TOPBAR_HOLDER+' > .drawer > .drawer-toggle')) return;
      event.preventDefault();
      stopEvent(event);
      setExpanded(false);
    },{capture:true,signal});
    const composer = document.querySelector('#send_form');
    const region = ()=>{
      const left = bounds?.left ?? 0, top = bounds?.top ?? 0;
      const right = left+(bounds?.width ?? view.innerWidth);
      const bottom = top+(bounds?.height ?? view.innerHeight);
      const input = composer?.getBoundingClientRect();
      // Both bottom corners must leave the native composer reachable.
      const inputEdge = input?.height > 0 && input.right > left && input.left < right &&
        input.bottom > top && input.top < bottom ? input.top : bottom;
      return {left,top,right,bottom:Math.min(bottom,Math.max(top+60,inputEdge))};
    };
    drag = installLauncherDrag({launcher:button,region,onPosition:position=>{
      anchor = position;
      present();
    }});
    // Initial measurement uses the installed ball dimensions rather than the native button defaults.
    drag.sync();
    if (composer && view.ResizeObserver) {
      composerObserver = new view.ResizeObserver(()=>drag?.sync());
      composerObserver.observe(composer);
    }
  }
  function stop() {
    if (!button) return;
    const wasFocused = document.activeElement === button;
    events.abort();
    composerObserver?.disconnect();
    drag.destroy();
    button.remove();
    style.remove();
    root.removeAttribute(ISLAND_ATTRIBUTE);
    glass(undefined);
    button = glyph = style = drag = anchor = events = composerObserver = undefined;
    expanded = false;
    if (wasFocused) document.querySelector(TOPBAR_HOLDER+' > .drawer > .drawer-toggle')?.focus({preventScroll:true});
  }
  return {
    render(value,nextShared) {
      if (!value?.enabled || !document.querySelector(TOPBAR_HOLDER)) {
        stop();
        current = undefined;
        return;
      }
      current = value;
      shared = nextShared;
      if (!button) mount();
      const corner = current.ball?.corner ?? defaultCorner;
      drag.setDefault({side:corner.endsWith('left')?'left':'right',y:corner.startsWith('top')?0:1});
      present();
    },
    layout(next) {
      bounds = next;
      drag?.sync();
    },
    reset() { drag?.reset(); },
    liquidAllowed:allowed,
  };
}
