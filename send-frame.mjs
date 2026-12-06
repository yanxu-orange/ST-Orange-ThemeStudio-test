export const SEND_FRAME = '#form_sheld > #send_form';
const layoutContainer = 'huijing-input-frame';

function declarations(values) {
  return Object.entries(values).filter(([,value]) => value !== undefined)
    .map(([property,value]) => `${property}:${value}!important`).join(';');
}

export function sendFrameCss(scope, settings) {
  if (!settings) return '';
  const {layout,width,leftGap,rightGap,padX,padY,color,opacity,borderColorMode,borderColor,borderWidth,radius} = settings;
  const horizontal = [width,leftGap,rightGap,padX].some(value=>value !== undefined);
  const mayStack = !!layout || horizontal;
  const sized = horizontal || padY !== undefined;
  const outer = scope+' '+SEND_FRAME;
  const grid = outer+' > #nonQRFormItems';
  const area = grid+' > #send_textarea';
  const left = grid+' > #leftSendForm';
  const right = grid+' > #rightSendForm';
  const gapsSet = leftGap !== undefined || rightGap !== undefined;
  const alpha = Math.round((opacity ?? 100)*255/100).toString(16).padStart(2,'0');
  const px = value => value === undefined ? undefined : value+'px';
  const surface = declarations({
    'box-sizing':sized ? 'border-box' : undefined,
    width:width === undefined ? undefined : width+'%',
    'max-width':gapsSet ? `max(1px,calc(100% - ${(leftGap ?? 0)+(rightGap ?? 0)}px))` : undefined,
    'margin-left':px(leftGap),
    'margin-right':px(rightGap),
    'padding-inline':px(padX),
    'padding-block':px(padY),
    'background-color':color === undefined ? undefined : color+alpha,
    'border-color':borderColorMode === 'transparent' ? 'transparent' : borderColorMode === 'solid' ? borderColor : undefined,
    'border-style':borderWidth > 0 ? 'solid' : undefined,
    'border-width':px(borderWidth),
    'border-radius':px(radius),
    'container-type':mayStack ? 'inline-size' : undefined,
    'container-name':mayStack ? layoutContainer : undefined,
  });
  if (!surface) return '';
  const protectInput = `${grid}{flex-wrap:wrap!important;row-gap:4px!important}
${area}{box-sizing:border-box!important;min-inline-size:min(100%,72px)!important;flex-basis:0!important}
${left},${right}{flex-shrink:0!important;max-inline-size:100%!important}`;
  const inline = `${grid}{display:flex!important;align-items:center!important}
${area}{order:2!important;flex:1 1 0!important}
${left}{order:1!important}${right}{order:3!important}`;
  const stacked = `${grid}{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important;align-items:end!important;row-gap:4px!important}
${area}{grid-column:1/-1!important;grid-row:1!important;width:100%!important;min-width:0!important}
${left}{grid-column:1!important;grid-row:2!important;min-width:0!important;flex-wrap:wrap!important}
${right}{grid-column:2!important;grid-row:2!important;min-width:0!important;flex-wrap:wrap!important;justify-content:flex-end!important}`;
  const smallest = `${left}{grid-column:1/-1!important}${right}{grid-column:1/-1!important;grid-row:3!important}`;
  return `${outer}{${surface}}
${layout === 'inline' ? protectInput+inline : layout === 'stacked' ? stacked : horizontal ? protectInput : ''}
${mayStack && layout !== 'stacked' ? `@container ${layoutContainer} (max-width:272px){${stacked}}` : ''}
${mayStack ? `@container ${layoutContainer} (max-width:150px){${smallest}}` : ''}`;
}
