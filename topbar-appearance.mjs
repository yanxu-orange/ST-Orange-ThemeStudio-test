import {createSurfaceGlassPaint,normalizeSendMaterial,resolveSendMaterial,rgba} from './glass-material.mjs';

export const TOPBAR_BACK = '#top-bar';
export const TOPBAR_HOLDER = '#top-settings-holder';
export const TOPBAR_DIMENSIONS = Object.freeze({iconSize:[12,40],buttonSize:[28,64],gap:[0,16],padY:[0,16],borderWidth:[0,6],radius:[0,40],alpha:[0,100]});
const declarationKeys = ['background','borderColor','border','shadow','material',...Object.keys(TOPBAR_DIMENSIONS)];
const scopeChildren = holder=>holder+' > .drawer';

export function normalizeTopbarAppearance(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || Object.keys(value).some(key=>!declarationKeys.includes(key)))
    throw Error('顶栏样式无效。');
  const normalized = {};
  for (const [key,[min,max]] of Object.entries(TOPBAR_DIMENSIONS)) if (value[key] !== undefined) {
    if (!Number.isInteger(value[key]) || value[key] < min || value[key] > max) throw Error('请输入 '+min+'–'+max+' 的整数。');
    normalized[key] = value[key];
  }
  for (const key of ['background','borderColor']) if (value[key] !== undefined) {
    if (typeof value[key] !== 'string' || !/^#[0-9a-f]{6}$/iu.test(value[key])) throw Error('请输入完整的 6 位颜色代码。');
    normalized[key] = value[key].toLowerCase();
  }
  if (value.border !== undefined) {
    if (!['show','hide'].includes(value.border)) throw Error('顶栏边框设置无效。');
    normalized.border = value.border;
  }
  if (value.shadow !== undefined) {
    if (value.shadow !== 'hide') throw Error('顶栏阴影设置无效。');
    normalized.shadow = value.shadow;
  }
  if (value.material !== undefined) normalized.material = normalizeSendMaterial(value.material,'顶栏');
  return normalized;
}

export function topbarMetrics(width,settings,nativeIcon=30) {
  const gap = settings.gap === undefined ? undefined : Math.min(settings.gap,Math.max(0,(width-9*22)/8));
  const available = Math.max(1,(width-(gap ?? 0)*8)/9);
  const button = settings.buttonSize === undefined ? undefined : Math.min(settings.buttonSize,available);
  const iconRoom = Math.max(8,(button ?? available)-4);
  const needsFit = button !== undefined || (gap !== undefined && iconRoom < nativeIcon);
  const icon = settings.iconSize !== undefined || needsFit ? Math.min(settings.iconSize ?? nativeIcon,iconRoom) : undefined;
  return {gap,available,button,icon};
}

const px = value=>Number(value.toFixed(3))+'px';
export function topbarAppearanceCss(scope,settings,shared,width,nativeIcon) {
  if (!settings) return '';
  const back = scope+' '+TOPBAR_BACK, holder = scope+' '+TOPBAR_HOLDER;
  const children = scopeChildren(holder), toggle = children+' > .drawer-toggle';
  const icon = toggle+' > .drawer-icon';
  const css = [topbarSurfaceCss(scope,settings,shared)];
  const metrics = topbarMetrics(width,settings,nativeIcon);
  const layout = [];
  if (metrics.button !== undefined) {
    const size = px(metrics.button);
    css.push(toggle+'{box-sizing:border-box;inline-size:'+size+';block-size:'+size+
      ';display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr);place-items:center}');
    css.push(children+'{min-width:0}');
  }
  if (metrics.gap !== undefined) {
    layout.push('column-gap:'+px(metrics.gap));
    if (metrics.button === undefined) css.push(children+'{min-width:0}',toggle+'{min-width:0;max-inline-size:'+px(metrics.available)+'}');
  }
  if (metrics.button !== undefined || metrics.gap !== undefined) {
    const limit = px(metrics.button ?? metrics.available);
    css.push(icon+'{box-sizing:border-box;min-inline-size:0;max-inline-size:'+limit+
      (metrics.button === undefined ? '' : ';max-block-size:'+limit)+'}');
  }
  if (metrics.icon !== undefined) {
    const scale = Number((metrics.icon/(nativeIcon || 30)).toFixed(5));
    css.push(icon+'{--huijing-v2-topbar-glyph-size:'+px(metrics.icon)+'}',
      icon+'::before{display:inline-block;transform:scale('+scale+');transform-origin:center center}');
  }
  if (metrics.button !== undefined || settings.padY !== undefined) {
    const pad = settings.padY === undefined ? undefined : px(settings.padY);
    const added = pad ? '2 * '+pad : metrics.button === undefined ? '0px' : 'var(--topBarBlockPadding,0px)';
    const baseline = metrics.button === undefined ? 'var(--huijing-v2-native-topbar-height)' : px(metrics.button);
    css.push(scope+'{--huijing-v2-native-topbar-height:var(--topBarBlockSize)}',
      scope+' body{--topBarBlockSize:calc('+baseline+' + '+added+')!important}',
      back+'{height:var(--topBarBlockSize)!important;box-sizing:border-box}');
    if (pad !== undefined) layout.push('padding-block:'+pad,'box-sizing:border-box');
  }
  if (layout.length) css.push(holder+'{'+layout.join(';')+'}');
  return css.filter(Boolean).join('\n');
}

export function topbarSurfaceCss(scope,settings,shared) {
  const back = scope+' '+TOPBAR_BACK;
  const material = resolveSendMaterial(settings.material,shared);
  const glass = material && material.type !== 'none';
  const colors = [];
  if (settings.shadow === 'hide') colors.push('box-shadow:none!important');
  if (!glass && settings.background) colors.push('background-color:'+rgba(settings.background,(settings.alpha ?? 100)/100)+'!important');
  if (settings.radius !== undefined) colors.push('border-radius:'+px(settings.radius)+'!important');
  if (settings.border !== undefined || settings.borderColor || settings.borderWidth !== undefined) {
    colors.push('box-sizing:border-box');
    if (settings.border === 'hide') colors.push('border-style:none!important');
    else {
      if (settings.border === 'show' || settings.borderWidth > 0) colors.push('border-style:solid!important');
      if (settings.borderWidth !== undefined) colors.push('border-width:'+px(settings.borderWidth)+'!important');
      else if (settings.border === 'show') colors.push('border-width:1px!important');
      if (settings.borderColor) colors.push('border-color:'+settings.borderColor+'!important');
    }
  }
  return colors.length ? back+'{'+colors.join(';')+'}' : '';
}

export function createTopbarAppearancePaint(document,scope,onLayout) {
  const glass = createSurfaceGlassPaint(document,scope,{target:TOPBAR_BACK,filterId:'huijing-v2-topbar-glass',detachedHighlight:true});
  const view = document.defaultView;
  let observed, width, liquid = true;
  const resize = view.ResizeObserver && new view.ResizeObserver(()=>{
    if (observed && observed.clientWidth !== width) onLayout();
  });
  return {
    render(settings,shared) {
      const holder = settings && document.querySelector(TOPBAR_HOLDER);
      if (holder !== observed) {
        resize?.disconnect();
        observed = holder;
        if (holder) resize?.observe(holder);
      }
      width = holder?.clientWidth ?? 0;
      liquid = width > 600 && view.innerWidth > 600;
      const node = holder?.querySelector(':scope > .drawer > .drawer-toggle > .drawer-icon');
      const nativeIcon = node ? parseFloat(view.getComputedStyle(node).fontSize) || 30 : 30;
      return topbarAppearanceCss(scope,settings,shared,width,nativeIcon)+glass(settings?.material,shared,liquid);
    },
    liquidAllowed() { return (observed?.clientWidth ?? 0) > 600 && view.innerWidth > 600; },
  };
}
