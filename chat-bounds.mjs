// Convert screen rectangles to layout pixels before combining them with CSS offsets.
export function layoutBounds(node){
  if(!node)return;
  const rect=node.getBoundingClientRect(),zoom=node.currentCSSZoom||1;
  if(zoom===1)return rect;
  return {left:rect.left/zoom,right:rect.right/zoom,top:rect.top/zoom,bottom:rect.bottom/zoom,
    width:rect.width/zoom,height:rect.height/zoom};
}
