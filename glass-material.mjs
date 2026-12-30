import {hoverableSurfaceBackground} from './shared-panel.mjs';
import {PAPER_DEFAULTS,PAPER_KINDS,PAPER_STYLES,paperPrint,paperPattern,paperKey,paperSize,hasPattern} from './paper-texture.mjs';
import {SEND_FRAME} from './send-frame.mjs';

export const GLASS_DEFAULTS = Object.freeze({color:'#103948',opacity:22,blur:0,refraction:15,highlight:65});
export const GLASS_LIMITS = Object.freeze({opacity:100,blur:24,refraction:30,highlight:100});
const fields = ['type',...Object.keys(GLASS_DEFAULTS)];
const types = ['none','frosted','liquid'];
const object = raw => !!raw && typeof raw === 'object' && !Array.isArray(raw);

export function normalizePaper(raw) {
  if (!object(raw) || raw.type!=='paper' || Object.keys(raw).some(k=>!Object.hasOwn(PAPER_DEFAULTS,k)&&k!=='markStrength'&&k!=='markEnabled'))
    throw Error('纸张材质设置无效。');
  const style=PAPER_STYLES[raw.kind];
  const p={...PAPER_DEFAULTS,...style&&{strength:50,color:style.color,opacity:style.opacity??100},...raw};
  if (typeof p.kind!=='string'||!Object.hasOwn(PAPER_KINDS,p.kind)) throw Error('纸张类型无效。');
  if (typeof p.color!=='string'||!/^#[a-f0-9]{6}$/iu.test(p.color)) throw Error('纸张底色需要六位 HEX 色号。');
  for(const [k,min,max] of [['scale',50,200],['opacity',0,100],['strength',0,100]]) {
    if(!Number.isInteger(p[k]) || p[k]<min || p[k]>max) throw Error('请输入 '+min+'–'+max+' 的整数。');
  }
  return {...p,...paperPrint(p),color:p.color.toLowerCase()};
}

export function normalizeGlass(raw, allowNone = true) {
  if (allowNone && raw?.type==='paper') return normalizePaper(raw);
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
  if (!object(raw) || Object.keys(raw).some(key=>!['mode','source','custom','paper'].includes(key)) ||
      !['native','regular','glass','paper'].includes(raw.mode) || !['shared','custom'].includes(raw.source)) throw Error(region+'材质设置无效。');
  const result = {mode:raw.mode,source:raw.source};
  if (Object.hasOwn(raw,'custom')) result.custom = normalizeGlass(raw.custom,false);
  if (Object.hasOwn(raw,'paper')) result.paper = normalizePaper(raw.paper);
  if (raw.mode==='paper' && raw.source==='custom' && !result.paper) throw Error('请选择'+region+'的纸张类型。');
  if (raw.mode === 'glass' && raw.source === 'custom' && !result.custom) throw Error('请选择'+region+'的玻璃类型。');
  return result;
}

export const defaultGlassBlur = (type,liquidSupported = true)=>type === 'liquid' && liquidSupported ? 0 : 8;

export function resolveSendMaterial(settings,shared,liquidSupported = true) {
  if (!settings || settings.mode === 'native') return null;
  if (settings.mode === 'regular') return {type:'none'};
  const glass = settings.source === 'shared' ? shared : settings.mode==='paper' ? settings.paper : settings.custom;
  if (glass?.type==='paper') return {...PAPER_DEFAULTS,...glass};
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

export function paperDefinitions(scope,values) {
  const areas=[values.cardAppearance?.material,values.sendMaterial,values.homeRecentMaterial,
    values.topbarIsland?.enabled ? values.topbarIsland.appearance?.material : values.topbarAppearance?.material,
    ...Object.values(values.pageSurfaces?.pages??{}).map(page=>page.material)];
  const tiles = new Map();
  for(const area of areas) {
    const p=resolveSendMaterial(area,values.sharedGlass);
    if(p?.type!=='paper'||!hasPattern(p))continue;
    const key=paperKey(p);
    if(!tiles.has(key))tiles.set(key,'url("'+paperPattern(p).image+'")');
  }
  return tiles.size ? scope+'{'+Array.from(tiles,([k,v])=>k+':'+v).join(';')+'}' : '';
}

export function paperBackground(p,art) {
  const tile=hasPattern(p)?'var('+paperKey(p)+')':'none';
  const size=paperSize(p).replace(/^(\S+) \1$/,'$1');
  const layers=art ? [tile+','+art.image,size+','+art.size,'repeat,no-repeat','0 0,'+art.position] :
    [tile,size,'repeat','0 0'];
  return ['image','size','repeat','position'].map((k,i)=>'background-'+k+':'+layers[i]+'!important').join(';');
}

export function glassCss(scope,material,liquidSupported,{target=SEND_FRAME,filterId=FILTER_ID,detachedHighlight=false,preserveNativeHover=false,art}={}) {
  if (!material) return '';
  const selector = scope+' '+target;
  if (material.type === 'none') return selector+'{'+filtered('none')+'}';
  const {color,opacity,blur,highlight} = material;
  if (material.type==='paper') {
    const tint='background-color:'+rgba(color,opacity/100)+'!important';
    const bg=paperBackground(material,art)+';'+filtered(material.kind==='vellum'&&opacity>0&&opacity<100?'blur(3px)':'none');
    return selector+'{'+tint+';'+bg+'}';
  }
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
  return (local,shared,allowLiquid=true,art)=>{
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
    return glassCss(scope,material,liquidSupported,art?{...options,art}:options);
  };
}

export const createSendGlassPaint = createSurfaceGlassPaint;
