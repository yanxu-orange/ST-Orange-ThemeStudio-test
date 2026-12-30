import {imageSizeStyle} from './image-sizing.mjs';
/** Recolorable vector layers. All SVG content is generated from validated values. */
export const ORNAMENT_DIVIDER = 'ornament-divider';
export const BOOK_DIVIDER = 'book-divider';
export const SHAPES = Object.freeze(['rectangle','star','heart','line','dashed','dotted','wave',ORNAMENT_DIVIDER,BOOK_DIVIDER]);
export const SHAPE_NAMES = Object.freeze({rectangle:'矩形',star:'星形',heart:'爱心',line:'实线',dashed:'虚线',dotted:'点线',wave:'波浪线',[ORNAMENT_DIVIDER]:'星饰分隔线',[BOOK_DIVIDER]:'书页分隔线'});
export const isOrnamentDivider=shape=>shape===ORNAMENT_DIVIDER||shape===BOOK_DIVIDER;
export const isLineShape = shape => ['line','dashed','dotted','wave'].includes(shape);
export const lineHeightFactor = shape => shape === 'wave' ? 6 : 1;
// The same cubic wave can be stroked as a line or closed as a repeating card edge.
export function waveCurve(halfWave,y,amplitude) {
  return `M0 ${y} C${halfWave/3} ${y-amplitude} ${halfWave*2/3} ${y-amplitude} ${halfWave} ${y} C${halfWave*4/3} ${y+amplitude} ${halfWave*5/3} ${y+amplitude} ${halfWave*2} ${y}`;
}
export function percentWaveGeometry(height) {
  const stroke = height/6, halfWave = Math.max(stroke*6,1), y = height/2, amplitude = height/2-stroke/2;
  const path = waveCurve(halfWave,y,amplitude);
  return {stroke,width:halfWave*2,path};
}
// Keep saved height as the real artwork box; expose stroke thickness in the editor.
export function lineThicknessTarget(layer) {
  return {get height(){return layer.height / lineHeightFactor(layer.shape);},set height(value){layer.height=value*lineHeightFactor(layer.shape);}};
}
export const SHAPE_DEFAULTS = Object.freeze({
  shape:'rectangle',height:90,heightUnit:'px',cornerRadius:12,
  fillMode:'solid',color:'#e5b3b1',color2:'#e9ca81',gradientAngle:90,
});
export const SHAPE_KEYS = Object.freeze(Object.keys(SHAPE_DEFAULTS));
const hex = value => typeof value==='string' && /^#[0-9a-f]{6}$/i.test(value);
const range = (value,min,max) => Number.isFinite(value) && value>=min && value<=max;
const decimal = value => String(Number(value.toFixed(6)));

/** Missing shape settings are invalid, rather than silently migrating old artwork. */
export function validateShapeSettings(layer,{limit=500}={}){
  if(!layer||typeof layer!=='object'||Array.isArray(layer)||layer.kind!=='shape'||!SHAPES.includes(layer.shape))throw Error('形状类型无效');
  if(!['solid','gradient'].includes(layer.fillMode)||!['px','percent'].includes(layer.heightUnit))throw Error('形状填色或高度单位无效');
  if(isOrnamentDivider(layer.shape)&&(layer.fillMode!=='solid'||layer.heightUnit!=='px'))throw Error('装饰分隔线使用两种纯色和像素高度');
  if(!range(layer.height,1,limit)||!range(layer.cornerRadius,0,250)||!range(layer.gradientAngle,0,360))throw Error('形状参数超出范围');
  if(!hex(layer.color)||!hex(layer.color2))throw Error('形状颜色无效');
  return Object.fromEntries(SHAPE_KEYS.map(key=>[key,layer[key]]));
}

/** Same dimension declarations in all preview and live artwork destinations. */
export function layerSizeStyle(layer){
  return imageSizeStyle(layer)||{
    width:layer.width+(layer.widthUnit==='percent'?'%':'px'),
    height:layer.kind==='shape'?layer.height+(layer.heightUnit==='percent'?'%':'px'):layer.heightPercent?layer.heightPercent+'%':'auto',
    objectFit:layer.kind==='shape'?'fill':'contain',aspectRatio:'auto',objectPosition:layer.side+' '+layer.vertical,
  };
}

/** CSS angle convention: 0 points upward, 90 rightward, 180 downward. */
export function gradientVector(angle,width=100,height=100){
  if(!range(angle,0,360)||!range(width,1,4000)||!range(height,1,4000))throw Error('渐变方向或尺寸无效');
  const radians=angle*Math.PI/180,dx=Math.sin(radians),dy=-Math.cos(radians);
  // Project all corners onto the gradient direction, matching CSS linear-gradient.
  const span=Math.abs(width*dx)+Math.abs(height*dy);
  return {x1:Number(decimal((width-dx*span)/2)),y1:Number(decimal((height-dy*span)/2)),x2:Number(decimal((width+dx*span)/2)),y2:Number(decimal((height+dy*span)/2))};
}

function ornamentDividerSvg(height,lineColor,ornamentColor,book=false){
  const middle=decimal(height/2),radius=Math.min(7,height/2),joint=decimal(radius*.25),gap=book?24:radius+4;
  const point=`M0 ${decimal(-radius)} Q${joint} ${-Number(joint)} ${decimal(radius)} 0 Q${joint} ${joint} 0 ${decimal(radius)} Q${-Number(joint)} ${joint} ${decimal(-radius)} 0 Q${-Number(joint)} ${-Number(joint)} 0 ${decimal(-radius)}Z`;
  // Each image establishes its own viewport and mask. Percent x centres a fixed px star.
  const centered=child=>`<svg x="50%" width="1" height="${height}" overflow="visible">${child}</svg>`;
  const hole=centered(`<rect x="${decimal(-gap)}" width="${decimal(gap*2)}" height="${height}" fill="#000000"/>`);
  const artwork=centered(book?`<g transform="translate(0 ${middle})" fill="none" stroke="${ornamentColor}" stroke-width="1.15" stroke-linejoin="round"><path d="M0-4C-3-7-7-7-10-6l-1.7 10C-7 3-3 4 0 6 3 4 7 3 11.7 4L10-6C7-7 3-7 0-4v10"/><path d="m-18-2 2 2-2 2-2-2z m36 0 2 2-2 2-2-2z"/></g>`:
      `<path d="${point}" transform="translate(0 ${middle})" fill="${ornamentColor}"/>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="${height}"><defs><mask id="divider" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="${height}"><rect width="100%" height="${height}" fill="#ffffff"/>${hole}</mask></defs><line x1="0" x2="100%" y1="${middle}" y2="${middle}" stroke="${lineColor}" stroke-width="1"${book?'':' stroke-dasharray="2 2"'} mask="url(#divider)"/>${artwork}</svg>`;
}

export function shapeSvg(layer){
  const shape=validateShapeSettings(layer,{limit:4000});
  if(!range(layer.width,1,4000))throw Error('形状宽度无效');
  const width=layer.width,height=shape.height;
  if(isOrnamentDivider(shape.shape))return ornamentDividerSvg(height,shape.color,shape.color2,shape.shape===BOOK_DIVIDER);
  let defs='',fill=shape.color;
  if(shape.fillMode==='gradient'){
    const vector=gradientVector(shape.gradientAngle,width,height);
    defs=`<defs><linearGradient id="fill" gradientUnits="userSpaceOnUse" x1="${vector.x1}" y1="${vector.y1}" x2="${vector.x2}" y2="${vector.y2}"><stop offset="0" stop-color="${shape.color}"/><stop offset="1" stop-color="${shape.color2}"/></linearGradient></defs>`;
    fill='url(#fill)';
  }
  // Relative widths are resolved by the browser, not by treating the percentage
  // number as pixels. A user-space pattern repeats at a fixed wavelength.
  if(shape.shape==='wave' && layer.widthUnit==='percent' && shape.heightUnit==='px'){
    const wave=percentWaveGeometry(height);
    const pattern=`<pattern id="wave-pattern" patternUnits="userSpaceOnUse" width="${wave.width}" height="${height}"><path d="${wave.path}" fill="none" stroke="white" stroke-width="${wave.stroke}"/></pattern><mask id="wave-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="${height}"><rect width="100%" height="${height}" fill="url(#wave-pattern)"/></mask>`;
    const paint=shape.fillMode==='gradient'
      ? `<foreignObject width="100%" height="${height}" mask="url(#wave-mask)"><div xmlns="http://www.w3.org/1999/xhtml" style="width:100%;height:100%;background:linear-gradient(${shape.gradientAngle}deg,${shape.color},${shape.color2})"></div></foreignObject>`
      : `<rect width="100%" height="${height}" fill="${fill}" mask="url(#wave-mask)"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="${height}"><defs>${pattern}</defs>${paint}</svg>`;
  }
  let path;
  if(isLineShape(shape.shape)){
    const stroke=height/lineHeightFactor(shape.shape), y=height/2;
    const strokeSizing=shape.heightUnit==='px'?' vector-effect="non-scaling-stroke"':'';
    if(shape.shape==='line')path=`<rect width="${width}" height="${height}" fill="${fill}"/>`;
    else if(shape.shape==='dashed')path=`<path d="M0 ${y}H${width}" fill="none" stroke="${fill}" stroke-width="${stroke}"${strokeSizing} stroke-dasharray="${stroke*4} ${stroke*3}"/>`;
    else if(shape.shape==='dotted')path=`<path d="M${Math.min(stroke/2,width/2)} ${y}H${Math.max(width/2,width-stroke/2)}" fill="none" stroke="${fill}" stroke-width="${stroke}"${strokeSizing} stroke-linecap="round" stroke-dasharray="0 ${stroke*3}"/>`;
    else {
      const halfWave=Math.max(stroke*6,1), amplitude=height/2-stroke/2;
      let d=`M0 ${y}`, x=0, sign=-1;
      while(x<width){const end=Math.min(width,x+halfWave), span=end-x;d+=` C${decimal(x+span/3)} ${decimal(y+sign*amplitude)} ${decimal(x+span*2/3)} ${decimal(y+sign*amplitude)} ${decimal(end)} ${y}`;x=end;sign*=-1;}
      path=`<path d="${d}" fill="none" stroke="${fill}" stroke-width="${stroke}"${strokeSizing}/>`;
    }
  }else if(shape.shape==='rectangle'){
    const radius=Math.min(shape.cornerRadius,width/2,height/2);
    path=`<rect width="${width}" height="${height}" rx="${decimal(radius)}" fill="${fill}"/>`;
  }else{
    const outline=shape.shape==='star'?'M50 0 61.8034 34.5492 100 38.1966 72.3607 61.8034 80.9017 100 50 78.6475 19.0983 100 27.6393 61.8034 0 38.1966 38.1966 34.5492Z':'M50 100C43 92 0 64 0 30C0 0 35-10 50 17C65-10 100 0 100 30C100 64 57 92 50 100Z';
    // Transform the path coordinates rather than the gradient coordinate system.
    path=`<path d="${outline}" transform="scale(${decimal(width/100)} ${decimal(height/100)})" fill="${fill}"/>`;
    if(shape.fillMode==='gradient'){
      // The path transform also transforms its paint; compensate to retain the angle.
      defs=defs.replace('gradientUnits="userSpaceOnUse"',`gradientUnits="userSpaceOnUse" gradientTransform="scale(${decimal(100/width)} ${decimal(100/height)})"`);
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none">${defs}${path}</svg>`;
}

export function shapeDataUrl(layer){
  return layer?.kind==='shape'?'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(shapeSvg(layer)):'';
}
