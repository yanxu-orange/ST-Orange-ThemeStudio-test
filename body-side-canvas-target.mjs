import {BODY_TEXT} from './body-text.mjs';
import {bodySideDragOffset,bodySideInitialOffset,bodySideInset,normalizeBodySideOrnament,sideActive,sideAsset} from './body-side-ornament.mjs';
import {validImageUrl} from './image-sources.mjs';

const bodySelector=BODY_TEXT+':not(:has(> #curEditTextarea))';
const sides=['left','right'];
const widthOf=r=>r.width??r.right-r.left;
const box=(left,top,width,height)=>({x:left,y:top,left,top,right:left+width,bottom:top+height,width,height});
const hit=(point,target)=>point.x>=target.left&&point.x<=target.right&&point.y>=target.top&&point.y<=target.bottom;
const clip=(a,b)=>box(Math.max(a.left,b.left),Math.max(a.top,b.top),Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left)),Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)));

export function bodySideCanvasRows(value){
  if(!value)return [];
  const current=normalizeBodySideOrnament(value);
  return sides.filter(side=>sideActive(current,side)).map(side=>({side,asset:sideAsset(current,side),outward:current.offsets?.[side]}));
}

// Caller supplies a viewport-space rectangle function; the phone frame bridge
// maps the iframe's document coordinates without exposing the letterbox offset.
export function bodySideCanvasTargets(document,model,{getRect=node=>node.getBoundingClientRect(),frame,point,side,includeClipped=false}={}){
  const value=model.bodySideOrnament&&normalizeBodySideOrnament(model.bodySideOrnament);
  if(!value||!frame)return [];
  const targets=[];
  for(const body of document.querySelectorAll(bodySelector)){
    const style=body.ownerDocument.defaultView.getComputedStyle(body),bounds=getRect(body);
    if(style.visibility!=='visible'||!body.offsetWidth||!body.clientHeight||!widthOf(bounds))continue;
    const scale=widthOf(bounds)/body.offsetWidth,step=value.size+value.gap;
    const count=Math.floor(Math.max(0,body.clientHeight-6+value.gap)/step);
    if(!count)continue;
    const height=(count*step-value.gap)*scale;
    for(const edge of sides){
      if(side&&edge!==side||!sideActive(value,edge))continue;
      const inset=bodySideInset(model,value,edge);
      const edgeBorder=parseFloat(style[edge==='left'?'borderLeftWidth':'borderRightWidth'])||0;
      const topBorder=parseFloat(style.borderTopWidth)||0;
      const art=box(edge==='left'?bounds.left+(inset+edgeBorder)*scale:bounds.right-(inset+value.size+edgeBorder)*scale,bounds.top+(3+topBorder)*scale,value.size*scale,height);
      const linked=validImageUrl(sideAsset(value,edge)?.image);
      const carrier=linked?body.querySelector('[data-huijing-linked-side='+edge+']'):null;
      const ink=carrier?getRect(carrier):art;
      const visible=clip(ink,frame);
      const hasVisibleInk=visible.width>0&&visible.height>0;
      // A selected rail keeps its keyboard target outside the preview; pointer hits remain clipped.
      if(point?(!hasVisibleInk||!hit(point,visible)):(!hasVisibleInk&&!includeClipped))continue;
      // The rail anchor and drag use the painted padding rather than requiring
      // the card border or calculating a min/max range from the card.
      const padding=parseFloat(edge==='left'?style.paddingLeft:style.paddingRight);
      if(!Number.isFinite(padding))continue;
      const outward=value.offsets?.[edge]??bodySideInitialOffset({padding,width:value.size,inset});
      targets.push({body,side:edge,carrier,box:ink,visible,scale,outward,current:value,measure:()=>getRect(body)});
    }
  }
  return targets.sort((a,b)=>(b.visible.width*b.visible.height)-(a.visible.width*a.visible.height));
}

export function bodySideApplyCanvasDelta(target,viewportDx){
  if(!target?.body.isConnected||!Number.isFinite(viewportDx)||!target.scale)return null;
  const next=bodySideDragOffset(target.outward,viewportDx/target.scale,target.side);
  if(next===null||next===Math.round(target.outward))return null;
  return normalizeBodySideOrnament({...target.current,offsets:{...target.current.offsets,[target.side]:next}});
}
