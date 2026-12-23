const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
export const whole=(w,h)=>({x:0,y:0,width:w,height:h});
export function frameAt(w,h,width,height,cx,cy){
  return {width,height,x:clamp(cx-width/2,0,w-width),y:clamp(cy-height/2,0,h-height)};
}
export function fitRatio(r,w,h,ratio){
  const width=Math.min(r.width,r.height*ratio);
  return frameAt(w,h,width,width/ratio,r.x+r.width/2,r.y+r.height/2);
}
// Keep the opposite corner (or the opposite edge midpoint) fixed.
export function resizeFrame(r,w,h,handle,dx,dy,ratio,min){
  const sx=handle.includes('e')?1:handle.includes('w')?-1:0;
  const sy=handle.includes('s')?1:handle.includes('n')?-1:0;
  const x=r.x+(1-sx)*r.width/2,y=r.y+(1-sy)*r.height/2;
  const bound=(p,sign,size)=>sign>0?size-p:sign<0?p:2*Math.min(p,size-p);
  const maxW=bound(x,sx,w),maxH=bound(y,sy,h);
  let width=r.width+sx*dx,height=r.height+sy*dy;
  if(ratio){
    const limit=Math.min(maxW,maxH*ratio);
    width=clamp(!sx?height*ratio:!sy?width:(width+height/ratio)/(1+1/ratio**2),
      Math.min(limit,min*Math.max(1,ratio),r.width),limit);
    height=width/ratio;
  }else{
    width=clamp(width,Math.min(min,r.width),maxW);
    height=clamp(height,Math.min(min,r.height),maxH);
  }
  return {x:x-(1-sx)*width/2,y:y-(1-sy)*height/2,width,height};
}
