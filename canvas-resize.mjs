import {imageDimensions,editImageSize} from './image-sizing.mjs';
import {offsetLimit} from './art-position.mjs';

const anchor={left:0,top:0,center:.5,right:1,bottom:1};
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const round=n=>Math.round(n*1e4)/1e4;

// Work in the unzoomed surface. A "right" anchor still stores signed, screen-axis offsets.
export function imageGrip(target) {
  const {layer,units,region,section}=target;
  if(target.members||units?.kind!=='art'||layer?.kind!=='image'||layer.cover||layer.imageSizing?.mode!=='manual')return;
  const scale=units.scale||1;
  const area={width:region.width/scale,height:region.height/scale,ratio:layer.imageSizing.ratio,
    limit:section==='avatarAttached'?20000:500,min:section==='avatarAttached' ? .01 : 1};
  const {width,height}=imageDimensions(layer,area);
  if(![width,height,area.width,area.height].every(n=>Number.isFinite(n)&&n>0))return;
  const angle=layer.rotation*Math.PI/180;
  return {area,scale,width,height,c:Math.cos(angle),s:Math.sin(angle)};
}

export function imageCorner(grip,key) {
  const {width,height,c,s,scale}=grip;
  const x=(key[1]==='e'?1:-1)*width/2, y=(key[0]==='s'?1:-1)*height/2;
  return {x:(c*x-s*y)*scale,y:(s*x+c*y)*scale};
}

// Project the pointer onto the layer axes. Keep the opposite corner fixed, even for
// rotated, flipped, percentage-sized or center/right anchored images. Never resample the crop.
export function resizeImageLayer(target,key,delta,keepRatio=false) {
  const {layer}=target, grip=imageGrip(target);
  if(!grip)return;
  const {width,height,area,scale,c,s}=grip;
  const sizing=layer.imageSizing;
  const signX=key[1]==='e'?1:-1, signY=key[0]==='s'?1:-1;
  const dx=signX*(c*delta.x+s*delta.y)/scale,dy=signY*(c*delta.y-s*delta.x)/scale;
  const unit=(mode,axis)=>mode==='percent'?area[axis]/100:1;
  function edit(image,axis,size) {
    const mode=axis==='width'?layer.widthUnit:sizing.heightUnit;
    const value=round(size/unit(mode,axis));
    return editImageSize(image,axis,clamp(value,mode==='px'?area.min:1,mode==='px'?area.limit:500),area);
  }
  let next;
  if(sizing.lockRatio||keepRatio){
    let ratio=1+(width*dx+height*dy)/(width*width+height*height);
    if(sizing.lockRatio)next=edit(layer,sizing.driver,ratio*(sizing.driver==='width'?width:height));
    else {
      // Shift temporarily preserves the visible ratio without changing the lock preference.
      const limits=(n,mode)=>mode==='percent'?[1/n,500/n]:[area.min/n,area.limit/n];
      const [minX,maxX]=limits(layer.width,layer.widthUnit),[minY,maxY]=limits(sizing.height,sizing.heightUnit);
      ratio=clamp(ratio,Math.max(minX,minY),Math.min(maxX,maxY));
      next=edit(edit(layer,'width',width*ratio),'height',height*ratio);
    }
  }else{
    next=edit(edit(layer,'width',width+dx),'height',height+dy);
  }
  const size=imageDimensions(next,area);
  const dw=size.width-width,dh=size.height-height;
  if(Math.abs(dw)+Math.abs(dh)<1e-6)return;
  const x=(signX*dw*c-signY*dh*s)/2+(anchor[layer.side]-.5)*dw;
  const y=(signX*dw*s+signY*dh*c)/2+(anchor[layer.vertical]-.5)*dh;
  const offset=(axis,d)=>round(layer[axis]+d/unit(layer.offsetUnit,axis==='x'?'width':'height'));
  const result={x:offset('x',x),y:offset('y',y),width:next.width,imageSizing:next.imageSizing};
  if(Math.max(Math.abs(result.x),Math.abs(result.y))>offsetLimit(layer))throw Error('已到图层的移动边界。');
  return result;
}
