import {roomLeft,roomRight,roomTop} from './theme-export-avatar-room.mjs';
import {themeCssString} from './theme-export-resources.mjs';

const px=value=>value+'px';
const constant=value=>Number(value.toFixed(10));
const axes={left:0,top:0,center:.5,right:1,bottom:1};

// The square's height is the live avatar-area height plus enough room to
// paint the entire image. A square lets both polygon axes use a percentage
// of the same live height, so inverse-rotating the crop keeps it rectangular
// in card coordinates even when the header grows.
export function standaloneAttachedImage(layer,photo,design,edge,head,source){
  if(!photo)return;
  const sizing=layer.imageSizing??layer;
  const length=(value,unit,extent)=>unit==='percent'?'calc('+extent+' * '+constant(value/100)+')':
    design?constant(100*value/design)+'cqi':px(value);
  let width=length(layer.width,layer.widthUnit,photo.width);
  let height=length(sizing.height,sizing.heightUnit,photo.height);
  if(layer.cover){width=photo.width;height=photo.height;}
  else if(sizing.lockRatio){
    if(sizing.driver==='height')width='calc('+height+' * '+sizing.ratio+')';
    else height='calc('+width+' / '+sizing.ratio+')';
  }
  const w='var(--hj-follow-w)',h='var(--hj-follow-h)',span='var(--hj-follow-span)';
  const relative=(extent,size,offset,alignment)=>
    'calc(('+extent+' - '+size+') * '+axes[alignment]+' + '+offset+' + ('+size+' - '+extent+') / 2)';
  const x=layer.cover?'0px':relative(photo.width,w,length(layer.x,layer.offsetUnit,photo.width),layer.side);
  const y=layer.cover?'0px':relative(photo.height,h,length(layer.y,layer.offsetUnit,photo.height),layer.vertical);
  const radians=photo.angle*Math.PI/180, angle=photo.angle+layer.rotation;
  const c=constant(Math.cos(radians)*photo.scale),s=constant(Math.sin(radians)*photo.scale);
  const cos=constant(Math.cos(angle*Math.PI/180)/photo.scale),sin=constant(Math.sin(angle*Math.PI/180)/photo.scale);
  const cx='var(--hj-follow-x)',cy='var(--hj-follow-y)';
  const cropHeight='calc(100% - '+span+')';
  const left='calc(0px - '+roomLeft+')',top='calc(0px - '+roomTop+')',right='calc(100cqi + '+roomRight+')';
  const corners=[[left,top],[right,top],[right,cropHeight],[left,cropHeight]];
  // Undo the horizontal reflection on the local x coordinate of each clip corner.
  const sign=layer.flipX===true?-1:1;
  const inverse=corners.map(([left,top])=>
    'calc('+w+' / 2 + ('+left+' - '+cx+') * '+(sign*cos)+' + ('+top+' - '+cy+') * '+(sign*sin)+') '+
    'calc('+h+' / 2 + ('+left+' - '+cx+') * '+(-sin)+' + ('+top+' - '+cy+') * '+cos+')');
  return {
    '--hj-follow-w':width,'--hj-follow-h':height,'--hj-follow-span':'max('+w+','+h+')',
    '--hj-follow-x':'calc('+photo.centerX+' + '+x+' * '+c+' - '+y+' * '+s+')',
    '--hj-follow-y':'calc('+photo.centerY+' + '+x+' * '+s+' + '+y+' * '+c+')',
    left:'anchor('+edge+' left)',top:'anchor('+edge+' top)',
    bottom:'calc(min(anchor('+head+' bottom), anchor('+edge+' bottom)) - '+span+')',
    // Without a cross-axis term, only the y crop uses the live header height.
    // Avoid growing horizontal scroll extent with an otherwise empty square.
    width:sin?'auto':w,height:'auto','aspect-ratio':sin?'1':'auto','transform-origin':'0 0',
    transform:'translate('+cx+', '+cy+') rotate('+angle+'deg) scale('+photo.scale+')'+(layer.flipX===true?' scaleX(-1)':'')+' translate(calc('+w+' / -2), calc('+h+' / -2))',
    ...source&&attachedBackground(layer,source),opacity:layer.opacity/100,
    'clip-path':'polygon('+inverse.join(',')+')',
  };
}

export function needsFittedBox(layer){
  return layer.kind==='image'&&(layer.cover||layer.imageSizing.fit!=='fill');
}

// Intrinsic sizing needs the authored image box, not the larger square
// used to invert the clip. Leave the URL live for replacements and animation.
export function attachedBackground(layer,source){
  const fitted=needsFittedBox(layer),size=layer.imageSizing;
  return {'background-image':'url('+themeCssString(source)+')','background-repeat':'no-repeat',
    'background-size':fitted?(layer.cover?'cover':size.fit):'var(--hj-follow-w) var(--hj-follow-h)',
    'background-position':fitted?size.focalX+'% '+size.focalY+'%':'left top'};
}
