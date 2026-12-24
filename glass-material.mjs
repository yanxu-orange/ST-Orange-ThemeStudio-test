import {SEND_FRAME} from './send-frame.mjs';
import {hoverableSurfaceBackground} from './shared-panel.mjs';

export const GLASS_DEFAULTS = Object.freeze({color:'#103948',opacity:22,blur:0,refraction:15,highlight:65});
export const GLASS_LIMITS = Object.freeze({opacity:100,blur:24,refraction:30,highlight:100});
const fields = ['type',...Object.keys(GLASS_DEFAULTS)];
const types = ['none','frosted','liquid'];
const object = raw => !!raw && typeof raw === 'object' && !Array.isArray(raw);

export function normalizeGlass(raw, allowNone = true) {
  if (!object(raw) || Object.keys(raw).some(key=>!fields.includes(key)) ||
      !types.slice(allowNone ? 0 : 1).includes(raw.type)) throw Error('玻璃效果设置无效。');
  const result = {type:raw.type};
  if (Object.hasOwn(raw,'color')) {
    if (typeof raw.color !== 'string' || !/^#[a-f0-9]{6}$/iu.test(raw.color)) throw Error('玻璃底色需要六位 HEX 色号。');
    result.color = raw.color.toLowerCase();
  }
  for (const [key,max] of Object.entries(GLASS_LIMITS)) if (Object.hasOwn(raw,key)) {
    const value = raw[key];
    if (!Number.isFinite(value) || value < 0 || value > max) throw Error('玻璃数值超出范围。');
    result[key] = value;
  }
  return result;
}

export function normalizeSendMaterial(raw,region = '输入区') {
  if (!object(raw) || Object.keys(raw).some(key=>!['mode','source','custom'].includes(key)) ||
      !['native','regular','glass'].includes(raw.mode) || !['shared','custom'].includes(raw.source)) throw Error(region+'材质设置无效。');
  const result = {mode:raw.mode,source:raw.source};
  if (Object.hasOwn(raw,'custom')) result.custom = normalizeGlass(raw.custom,false);
  if (raw.mode === 'glass' && raw.source === 'custom' && !result.custom) throw Error('请选择'+region+'的玻璃类型。');
  return result;
}

export const defaultGlassBlur = (type,liquidSupported = true)=>type === 'liquid' && liquidSupported ? 0 : 8;

export function resolveSendMaterial(settings,shared,liquidSupported = true) {
  if (!settings || settings.mode === 'native') return null;
  if (settings.mode === 'regular') return {type:'none'};
  const glass = settings.source === 'shared' ? shared : settings.custom;
  return glass ? {...GLASS_DEFAULTS,blur:defaultGlassBlur(glass.type,liquidSupported),...glass} : null;
}

export function supportsLiquidGlass(view) {
  // Feature detection only: device labels and viewport size do not establish
  // whether the browser accepts an SVG backdrop filter.
  const value = 'url("#huijing-v2-input-glass")';
  const supportsUrl = view.CSS?.supports('backdrop-filter',value) ||
    view.CSS?.supports('-webkit-backdrop-filter',value);
  if (!supportsUrl) return false;
  // Confirm the SVG filter primitives this renderer actually needs exist.
  // CSS.supports checks syntax, not rendered pixels; users can turn the
  // effect off if an engine advertises support but renders it poorly.
  return typeof view.SVGFEDisplacementMapElement === 'function' &&
    typeof view.SVGFETurbulenceElement === 'function' &&
    typeof view.SVGFEGaussianBlurElement === 'function';
}

const FILTER_ID = 'huijing-v2-input-glass';
const svgNamespace = 'http://www.w3.org/2000/svg';
const filtered = value => '-webkit-backdrop-filter:'+value+'!important;backdrop-filter:'+value+'!important';
export const rgba = (color,opacity)=>'rgba('+[1,3,5].map(index=>parseInt(color.slice(index,index+2),16)).join(',')+','+opacity+')';

export function glassCss(scope,material,liquidSupported,{target=SEND_FRAME,filterId=FILTER_ID,detachedHighlight=false,preserveNativeHover=false}={}) {
  if (!material) return '';
  const selector = scope+' '+target;
  if (material.type === 'none') return selector+'{'+filtered('none')+'}';
  const {color,opacity,blur,highlight} = material;
  const liquid = material.type === 'liquid' && liquidSupported;
  const fallback = filtered('blur('+blur+'px)');
  const cyan = Math.min(1,Number((0.48*highlight/65).toFixed(6)));
  const edge = liquid && highlight > 0 ? 'box-shadow:inset 1px 1px 2px '+rgba('#ffffff',highlight/100)+
    ',inset -1px -1px 3px rgba(117,185,211,'+cyan+')!important' : '';
  const innerEdge = detachedHighlight && edge ? selector+
    '::after{content:"";position:absolute;inset:0;border-radius:inherit;z-index:var(--huijing-v2-card-glass-edge-z,auto);pointer-events:none;'+edge+'}' : '';
  const tint = 'background-color:'+rgba(color,opacity/100)+'!important';
  const background = preserveNativeHover ? hoverableSurfaceBackground(selector,tint) : '';
  return background+selector+'{'+(preserveNativeHover ? '' : tint+';')+fallback+
    (liquid ? ';'+filtered('url("#'+filterId+'")')+(!detachedHighlight && edge ? ';'+edge : '') : '')+'}'+innerEdge;
}

export function createSurfaceGlassPaint(document,scope,options = {}) {
  const browserSupportsLiquid = supportsLiquidGlass(document.defaultView);
  const filterId = options.filterId ?? FILTER_ID;
  let svg, displacement, blur, prior;
  function node(tag,attrs) {
    const element = document.createElementNS(svgNamespace,tag);
    for (const [key,value] of Object.entries(attrs)) element.setAttribute(key,value);
    return element;
  }
  function addFilter() {
    svg = node('svg',{'data-huijing-v2-glass':'','aria-hidden':'true',width:'0',height:'0',
      style:'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none'});
    const defs = node('defs',{});
    const filter = node('filter',{id:filterId,x:'-20%',y:'-20%',width:'140%',height:'140%','color-interpolation-filters':'sRGB'});
    const noise = node('feTurbulence',{type:'fractalNoise',baseFrequency:'.012 .018',numOctaves:'1',seed:'8',result:'noise'});
    displacement = node('feDisplacementMap',{in:'SourceGraphic',in2:'noise',xChannelSelector:'R',yChannelSelector:'G',result:'refracted'});
    blur = node('feGaussianBlur',{in:'refracted'});
    filter.append(noise,displacement,blur);
    defs.append(filter);
    svg.append(defs);
    document.body.append(svg);
  }
  return (local,shared,allowLiquid=true)=>{
    const liquidSupported = browserSupportsLiquid && allowLiquid;
    const material = resolveSendMaterial(local,shared,liquidSupported);
    if (liquidSupported && material?.type === 'liquid') {
      if (!svg?.isConnected) { addFilter(); prior = null; }
      if (prior?.refraction !== material.refraction) displacement.setAttribute('scale',String(material.refraction));
      if (prior?.blur !== material.blur) blur.setAttribute('stdDeviation',String(material.blur));
      prior = material;
    } else if (svg) {
      svg.remove();
      svg = displacement = blur = prior = null;
    }
    return glassCss(scope,material,liquidSupported,options);
  };
}

export const createSendGlassPaint = createSurfaceGlassPaint;
