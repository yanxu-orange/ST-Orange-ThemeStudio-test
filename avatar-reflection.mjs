export const REFLECTION_DEFAULTS = Object.freeze({height:35,gap:6,strength:30});
export const REFLECTION_RANGES = Object.freeze({height:[10,60],gap:[0,40],strength:[0,80]});

export function normalizeAvatarReflection(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || Object.entries(value).some(([key,item])=>{
    if (key === 'enabled') return typeof item !== 'boolean';
    const range = REFLECTION_RANGES[key];
    return !Object.hasOwn(REFLECTION_RANGES,key) || !Number.isFinite(item) || item < range[0] || item > range[1];
  })) throw Error('头像倒影设置无效。');
  return {...value};
}

export function reflectGeometry(matrix,avatar,slot,visible,reflection) {
  const {a,b,c,d} = matrix;
  const scale = Math.hypot(a,b);
  const w = avatar.width, h = avatar.height;
  const left = avatar.left-Math.min(0,a*w,c*h,a*w+c*h)-slot.left;
  const top = avatar.top-Math.min(0,b*w,d*h,b*w+d*h)-slot.top;
  const height = (visible.bottom-visible.top)*h*reflection.height/100;
  const sourceBottom = h*visible.bottom;
  const y = sourceBottom+reflection.gap/scale;
  const x0 = left+c*y, y0 = top+d*y;
  const bottom = y0+Math.max(b*w*visible.left,b*w*visible.right)+Math.max(0,d*height);
  return {height,reserve:Math.max(0,Math.ceil(bottom)),sourceTop:sourceBottom-h,
    transform:`matrix(${a},${b},${c},${d},${x0},${y0})`};
}

export const FULL_PORTRAIT = Object.freeze({left:0,right:1,top:0,bottom:1});

export function visiblePortraitBounds(data,width,height) {
  let left=width,right=0,top=height,bottom=0;
  for (let y=0;y<height;y++) for (let x=0;x<width;x++) {
    if (data[(y*width+x)*4+3] < 5) continue;
    left=Math.min(left,x);right=Math.max(right,x+1);top=Math.min(top,y);bottom=y+1;
  }
  return bottom > 0 ? {left:left/width,right:right/width,top:top/height,bottom:bottom/height} : null;
}

export function samplePortrait(document,image,box,framing,mask) {
  const factor = 96/Math.max(box.width,box.height);
  const width = Math.max(1,Math.round(box.width*factor)), height = Math.max(1,Math.round(box.height*factor));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d',{willReadFrequently:true});
  if (!context) return FULL_PORTRAIT;
  const {x=50,y=50,zoom=100,fade,fadeStart=40} = framing;
  function paint(includeSource) {
    if (includeSource) {
      let w=width,h=height;
      if (box.fit === 'cover' || box.fit === 'contain') {
        const scale = (box.fit === 'cover' ? Math.max : Math.min)(width/image.naturalWidth,height/image.naturalHeight);
        w = image.naturalWidth*scale;
        h = image.naturalHeight*scale;
      }
      context.save();
      context.translate(width*x/100,height*y/100);
      context.scale(zoom/100,zoom/100);
      context.translate(-width*x/100,-height*y/100);
      context.drawImage(image,(width-w)*x/100,(height-h)*y/100,w,h);
      context.restore();
    } else context.fillRect(0,0,width,height);
    context.globalCompositeOperation = 'destination-in';
    if (mask) {
      const layer = document.createElement('canvas');
      layer.width = width;
      layer.height = height;
      const target = layer.getContext('2d');
      let w=width,h=height;
      if (mask.ratio) {
        w = Math.min(width,height*mask.ratio);
        h = Math.min(height,width/mask.ratio);
      }
      target.drawImage(mask.image,(width-w)/2,(height-h)/2,w,h);
      context.drawImage(layer,0,0);
    }
    if (fadeStart < 100 && ['down','left','right'].includes(fade)) {
      const points = {down:[0,0,0,height],left:[width,0,0,0],right:[0,0,width,0]}[fade];
      const gradient = context.createLinearGradient(...points);
      gradient.addColorStop(fadeStart/100,'black');
      gradient.addColorStop(1,'transparent');
      context.fillStyle = gradient;
      context.fillRect(0,0,width,height);
    }
    return visiblePortraitBounds(context.getImageData(0,0,width,height).data,width,height);
  }
  try {
    // Animated sources can start on an empty frame. Keep this case conservative.
    return paint(!/\.gif(?:$|[?#])|^data:image\/gif/iu.test(image.currentSrc));
  } catch {
    canvas.width = width;
    try { return paint(false); }
    catch { return FULL_PORTRAIT; }
  }
}
