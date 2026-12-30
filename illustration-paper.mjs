// The built-in paper is drawn to the illustrated avatar seam. A manually
// repositioned or resized layer must keep its own dimensions instead.
export const paperEdge='--huijing-spring-paper-height';

export function springOverlay(layer,base){
  const size=layer.imageSizing;
  return layer.id==='spring-mist' && layer.asset==='spring-mist' && layer.kind==='image' &&
    layer.scope==='both' && layer.side==='left' && layer.vertical==='top' &&
    !layer.cover && !layer.rotation && !layer.flipX && !layer.crop && !layer.x && !layer.y &&
    layer.widthUnit==='percent' && layer.width===100 && size?.fit==='fill' && !size.lockRatio &&
    size.heightUnit==='px' && ((size.height===112 && (!base || base===360)) ||
      (size.height===196 && (!base || base===690)));
}

export function paperHeight(layer,fallback){
  return springOverlay(layer) ? 'var('+paperEdge+', '+fallback+')' : fallback;
}
