import {validImageUrl} from './image-sources.mjs';
import {dataUrlToBlob,inspectImageBlob} from './image-processing.mjs';
import {percentWaveGeometry,shapeDataUrl} from './shape-assets.mjs';
import {centeredBox,edgeOffsets,xEdge,yEdge} from './art-position.mjs';
import {artDimensions,unitCss} from './send-art-model.mjs';
function artCoordinates(image,layer,x,y,width=image.offsetWidth,height=image.offsetHeight,local=false) {
  if (!width || !height) return null;
  const radians = -layer.rotation*Math.PI/180;
  const cos = Math.cos(radians), sin = Math.sin(radians);
  let cx, cy, previewScale=1;
  if(local){
    cx=image.offsetLeft+(layer.side==='center'&&!layer.cover?0:width/2);
    cy=image.offsetTop+(layer.vertical==='center'&&!layer.cover?0:height/2);
  }else{
    const box=image.getBoundingClientRect();
    cx=box.left+box.width/2;cy=box.top+box.height/2;
    // Layout sizes are design pixels, while the mouse/touch and transformed
    // bounds are viewport pixels. Account for zoom without double-applying
    // the rotation already represented by the measured rectangle.
    const rotatedSize=(Math.abs(cos)+Math.abs(sin))*(width+height);
    previewScale=(box.width+box.height)/rotatedSize;
    if(!(previewScale>0))return null;
  }
  const dx=(x-cx)/previewScale, dy=(y-cy)/previewScale;
  const px=(dx*cos-dy*sin)*(layer.flipX?-1:1), py=dx*sin+dy*cos;
  if (!width || !height || Math.abs(px) > width/2 || Math.abs(py) > height/2) return null;
  const fit = layer.kind === 'shape' ? 'fill' : layer.cover ? 'cover' : layer.imageSizing.fit;
  if (fit === 'fill') return [(px+width/2)/width,(py+height/2)/height];
  const factor = Math[fit === 'cover' ? 'max' : 'min'](width/image.naturalWidth,height/image.naturalHeight);
  const paintedWidth = image.naturalWidth*factor, paintedHeight = image.naturalHeight*factor;
  return [(px+width/2-(width-paintedWidth)*layer.imageSizing.focalX/100)/paintedWidth,
    (py+height/2-(height-paintedHeight)*layer.imageSizing.focalY/100)/paintedHeight];
}

export function createArtImages(document,{trackAnimation=false,skipFailed=false}={}) {
  const view = document.defaultView;
  const urls = new Map(), masks = new Map(), nodeMasks = new WeakMap(), wavePaths = new WeakMap(), animations = new Map();
  const sampleSize = 96;
  const failedSources = new WeakMap(), sources = new WeakMap();
  let waveContext;

  function prune(needed) {
    for (const [source,url] of urls) if (!needed.has(source)) {
      view.URL.revokeObjectURL(url);
      urls.delete(source);
      masks.delete(url);
      animations.delete(url);
    }
    for (const source of masks.keys()) if (source.startsWith('data:') && !needed.has(source)) masks.delete(source);
  }
  function paint(surface,images,layers,assets,used,onLoad,geometry) {
    const ids = new Set(layers.map(layer=>layer.id));
    for (const [id,node] of images) if (!ids.has(id)) { node.remove(); images.delete(id); }
    // A null surface lets the ordered painter own each image's parent.
    // Keep nodes attached while updating attributes and dimensions.
    let next = surface?.firstElementChild;
    for (const layer of layers) {
      const {id,offsetUnit,rotation,opacity} = layer;
      const {x,y}=edgeOffsets(layer);
      let node = images.get(id);
      if (!node) {
        node = document.createElement('img');
        node.dataset.huijingArtLayer = id;
        node.alt = '';
        node.draggable = false;
        node.addEventListener('load',()=>{
          nodeMasks.delete(node);
          onLoad?.();
        });
        if (skipFailed) node.addEventListener('error',()=>{
          const source = sources.get(node);
          if (!source || node.complete && node.naturalWidth) return;
          failedSources.set(node,source);
          node.removeAttribute('src');
          onLoad?.();
        });
        images.set(id,node);
      }
      if (surface && node !== next) surface.insertBefore(node,next);
      next = node.nextElementSibling;
      let src;
      if (layer.kind === 'image') {
        const data = assets[layer.asset].image;
        sources.set(node,data);
        if (failedSources.get(node) === data) continue;
        used.add(data);
        if (!validImageUrl(data) && !urls.has(data)) {
          const blob = dataUrlToBlob(data);
          const url = view.URL.createObjectURL(blob);
          urls.set(data,url);
          if (trackAnimation && /(?:png|gif|webp)$/u.test(blob.type)) {
            animations.set(url,true);
            inspectImageBlob(blob).then(({animated})=>{
              if (urls.get(data) !== url) return;
              animations.set(url,animated);
              onLoad?.();
            }).catch(()=>{});
          }
        }
        src = validImageUrl(data) ? data : urls.get(data);
      } else {
        const size = geometry && (layer.widthUnit === 'percent' || layer.heightUnit === 'percent') ? {
          width:layer.widthUnit === 'percent' ? Math.max(1,Math.min(4000,layer.width*geometry.width/100)) : layer.width,
          height:layer.heightUnit === 'percent' ? Math.max(1,Math.min(4000,layer.height*geometry.height/100)) : layer.height,
          widthUnit:'px',heightUnit:'px',
        } : null;
        const shaped = size ? {...layer,...size} : layer;
        src = shapeDataUrl({...shaped,width:Math.min(4000,Math.max(1,shaped.width)),height:Math.min(4000,Math.max(1,shaped.height))});
        sources.set(node,src);
        if (failedSources.get(node) === src) continue;
        used.add(src);
      }
      if (node.getAttribute('src') !== src) node.src = src;
      const position = layer.cover ? {left:'0',top:'0'} : centeredBox(layer,{[xEdge(layer)]:x+unitCss(offsetUnit),[yEdge(layer)]:y+unitCss(offsetUnit)});
      Object.assign(node.style,{left:'auto',right:'auto',top:'auto',bottom:'auto',...artDimensions(layer),
        translate:'none',...position,opacity:String(opacity/100),transform:'rotate('+rotation+'deg)'+(layer.flipX?' scaleX(-1)':'')});
    }
  }
  function waveHit(image,layer,event,local) {
    const size = view.getComputedStyle(image);
    const width = parseFloat(size.width), height = parseFloat(size.height);
    const point = artCoordinates(image,layer,event.clientX,event.clientY,width,height,local);
    if (!point) return false;
    let wave = wavePaths.get(image);
    if (wave?.height !== layer.height) {
      const geometry = percentWaveGeometry(layer.height);
      wave = {...geometry,height:layer.height,path:new view.Path2D(geometry.path)};
      wavePaths.set(image,wave);
    }
    waveContext ??= document.createElement('canvas').getContext('2d');
    waveContext.lineWidth = wave.stroke;
    return waveContext.isPointInStroke(wave.path,point[0]*width%wave.width,point[1]*wave.height);
  }
  function paintedAt(image,layer,event,local=false) {
    if (!image?.complete || !image.naturalWidth || !image.naturalHeight) return false;
    if (layer.kind === 'shape' && layer.shape === 'wave' && layer.widthUnit === 'percent') return waveHit(image,layer,event,local);
    const point = artCoordinates(image,layer,event.clientX,event.clientY,undefined,undefined,local);
    if (!point || point.some(axis=>axis<0||axis>1)) return false;
    if (animations.get(image.src)) return true;
    const mask = alphaMask(image);
    if (!mask?.data) return validImageUrl(image.src) || layer.kind === 'shape' && layer.shape === 'rectangle' && !layer.cornerRadius;
    const [x,y] = point.map(axis=>Math.min(sampleSize-1,Math.floor(axis*sampleSize)));
    return mask.data[(y*sampleSize+x)*4+3] >= 24;
  }
  function alphaMask(image) {
    if (!image?.complete || !image.naturalWidth || !image.naturalHeight) return null;
    const cache = trackAnimation ? masks : nodeMasks;
    const key = trackAnimation ? image.src : image;
    let mask = cache.get(key);
    if (mask?.source !== image.src) {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = sampleSize;
      const context = canvas.getContext('2d',{willReadFrequently:true});
      try {
        context.drawImage(image,0,0,sampleSize,sampleSize);
        mask = {source:image.src,data:context.getImageData(0,0,sampleSize,sampleSize).data};
      } catch {
        mask = {source:image.src,data:null};
      }
      mask.visible = mask.data?.some((value,index)=>index%4 === 3 && value > 0) ?? true;
      cache.set(key,mask);
    }
    return mask;
  }
  function intersectsPixels(image,layer,bounds) {
    if (!image?.complete || !image.naturalWidth || !image.naturalHeight) return false;
    const box = image.getBoundingClientRect();
    if (!box.width || !box.height || box.right <= bounds.left || box.left >= bounds.right ||
        box.bottom <= bounds.top || box.top >= bounds.bottom) return false;
    if (animations.get(image.src)) return true;
    const mask = alphaMask(image);
    if (!mask?.visible) return false;
    const fit = layer.kind === 'shape' ? 'fill' : layer.cover ? 'cover' : layer.imageSizing.fit;
    // Cover can crop a fully transparent part even when the element is entirely inside the frame.
    if (!mask.data || fit !== 'cover' && box.left >= bounds.left && box.right <= bounds.right &&
        box.top >= bounds.top && box.bottom <= bounds.bottom) return true;
    const measured = view.getComputedStyle(image);
    const width = parseFloat(measured.width), height = parseFloat(measured.height);
    if (!width || !height) return false;
    const factor = fit === 'fill' ? 1 : Math[fit === 'cover' ? 'max' : 'min'](width/image.naturalWidth,height/image.naturalHeight);
    const drawnWidth = fit === 'fill' ? width : image.naturalWidth*factor;
    const drawnHeight = fit === 'fill' ? height : image.naturalHeight*factor;
    const left = fit === 'fill' ? 0 : (width-drawnWidth)*layer.imageSizing.focalX/100;
    const top = fit === 'fill' ? 0 : (height-drawnHeight)*layer.imageSizing.focalY/100;
    const radians = layer.rotation*Math.PI/180, cos = Math.cos(radians), sin = Math.sin(radians);
    const absCos = Math.abs(cos), absSin = Math.abs(sin);
    const targetHalfWidth = bounds.width/2, targetHalfHeight = bounds.height/2;
    const centerX = box.left+box.width/2-bounds.left-targetHalfWidth;
    const centerY = box.top+box.height/2-bounds.top-targetHalfHeight;
    const targetExtentU = targetHalfWidth*absCos+targetHalfHeight*absSin;
    const targetExtentV = targetHalfWidth*absSin+targetHalfHeight*absCos;
    const targetU = centerX*cos+centerY*sin, targetV = -centerX*sin+centerY*cos;
    const stepX = drawnWidth/sampleSize, stepY = drawnHeight/sampleSize;
    for (let row=0;row<sampleSize;row++) {
      const y0 = Math.max(0,top+row*stepY), y1 = Math.min(height,top+(row+1)*stepY);
      if (y1 <= y0) continue;
      const halfY = (y1-y0)/2, y = (y0+y1-height)/2;
      if (Math.abs(y+targetV) >= targetExtentV+halfY) continue;
      for (let column=0;column<sampleSize;column++) {
        if (!mask.data[(row*sampleSize+column)*4+3]) continue;
        const x0 = Math.max(0,left+column*stepX), x1 = Math.min(width,left+(column+1)*stepX);
        if (x1 <= x0) continue;
        const halfX = (x1-x0)/2, x = (x0+x1-width)/2*(layer.flipX?-1:1);
        if (Math.abs(x+targetU) >= targetExtentU+halfX) continue;
        if (Math.abs(centerX+x*cos-y*sin) < targetHalfWidth+halfX*absCos+halfY*absSin &&
            Math.abs(centerY+x*sin+y*cos) < targetHalfHeight+halfX*absSin+halfY*absCos) return true;
      }
    }
    return false;
  }
  return {
    paint, prune, paintedAt, intersectsPixels,
    occupied(image) {
      return !!(image?.complete && image.naturalWidth && (animations.get(image.src) || alphaMask(image)?.visible));
    },
  };
}
