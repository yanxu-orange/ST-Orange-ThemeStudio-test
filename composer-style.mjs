import {INPUT_SELECTOR} from './input-placeholder.mjs';
import {fontFaceCss,fontFamily} from './font-library.mjs';

export function composerCss(scope, settings, includeFontFace = true,ref=(_,item)=>item) {
  if (!settings) return '';
  const {minHeight,maxHeight,size,lineHeight,color,weight,background} = settings;
  const font = fontFamily(settings.font);
  const properties = {};
  if (minHeight !== undefined) properties['min-height'] = `min(${minHeight}px,${maxHeight === undefined ? 50 : 60}dvh)`;
  if (maxHeight !== undefined) properties['max-height'] = `min(${maxHeight}px,60dvh)`;
  if (font) properties['font-family'] = ref('inputFont',`"${font}",var(--mainFontFamily,serif)`);
  if (size !== undefined) properties['font-size'] = 'calc('+ref('inputSize',size+'px')+' * var(--fontScale, 1))';
  if (lineHeight !== undefined) properties['line-height'] = lineHeight;
  if (color !== undefined) properties.color = ref('inputInk',color);
  if (weight !== undefined) properties['font-weight'] = weight;
  if (background?.enabled) {
    if (background.color !== undefined) {
      const alpha = Math.round((background.opacity ?? 100)*255/100).toString(16).padStart(2,'0');
      properties['background-color'] = background.color+alpha;
    }
    if (background.radius !== undefined) properties['border-radius'] = background.radius+'px';
  }
  if (!Object.keys(properties).length) return '';
  const fontFace = includeFontFace ? fontFaceCss(settings.font) : '';
  const declarations = Object.entries(properties).map(([property,value])=>`${property}:${value}!important`).join(';');
  return fontFace + `${scope} ${INPUT_SELECTOR}{${declarations}}`;
}

export function createComposerFit(document) {
  if (document.defaultView.CSS?.supports?.('field-sizing','content') !== false) return () => {};
  let loaded, signature = '', ticket = 0, target;
  return (settings,fontEpoch=0) => {
    const node = document.querySelector(INPUT_SELECTOR);
    if (!node) return;
    const metrics = ['minHeight','maxHeight','font','size','lineHeight','weight'].map(key=>settings?.[key]);
    const next = metrics.some(value=>value !== undefined) ? JSON.stringify([...metrics,node.clientWidth,fontEpoch]) : '';
    if ((node === target || !next) && next === signature) return;
    signature = next;
    target = node;
    const current = ++ticket;
    const source = new URL('../../../RossAscends-mods.js',import.meta.url);
    loaded ??= import(source.href).then(module=>module.autoFitSendTextAreaDebounced);
    const font = fontFamily(settings?.font);
    const afterFont = font ? document.fonts?.load(`16px "${font}"`).catch(()=>{}) : null;
    Promise.all([loaded,afterFont]).then(([fit])=>{
      if (current === ticket && node.isConnected) fit?.();
    }).catch(()=>{});
  };
}
