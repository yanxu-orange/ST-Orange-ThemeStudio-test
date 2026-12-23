import {xEdge,yEdge,anchoredBackground} from './art-position.mjs';
import {dataUrlToBlob,inspectImageBlob} from './image-processing.mjs';

const format = value=>String(Number(value.toFixed(7)));
const terms = length=>/^(-?\d+(?:\.\d+)?)(px|cqi)$/u.exec(length);

export function artTransform({rotation,flipX}) {
  return 'rotate('+rotation+'deg)'+(flipX===true?' scaleX(-1)':'');
}

export function layerEnvelope(layer,box) {
  const ratio = layer.imageSizing?.ratio;
  const w = terms(box.width), h = terms(box.height);
  if (box.width !== 'auto' && !w || box.height !== 'auto' && !h ||
      w && h && w[2] !== h[2] || !w && !h) return null;
  const width = w ? Number(w[1]) : Number(h[1])*ratio;
  const height = h ? Number(h[1]) : Number(w[1])/ratio;
  const radians = layer.rotation*Math.PI/180;
  const cosine = Math.abs(Math.cos(radians)), sine = Math.abs(Math.sin(radians));
  const outerWidth = width*cosine+height*sine, outerHeight = width*sine+height*cosine;
  return {width,height,outerWidth,outerHeight,unit:(w ?? h)[2]};
}

function position(offset,inner,outer,unit) {
  const delta = (outer-inner)/2;
  if (offset.endsWith('%')) {
    const fraction = parseFloat(offset)/100;
    // CSS positions percentages against the remaining space after subtracting the image size.
    return 'calc('+offset+' + '+format(fraction*outer-delta)+unit+')';
  }
  return Math.abs(delta)<1e-7 ? offset : 'calc('+offset+' - '+format(delta)+unit+')';
}

export async function wrappedArtwork(layer,box,envelope,source) {
  const {width,height,outerWidth,outerHeight,unit} = envelope;
  let image = {width,height,x:0,y:0};
  if (layer.kind === 'image') {
    const info = await inspectImageBlob(dataUrlToBlob(source));
    if (info.animated) return null;
    const {fit,focalX,focalY} = layer.imageSizing;
    if (fit !== 'fill') {
      const fitScale = Math[fit === 'cover' ? 'max' : 'min'](width/info.width,height/info.height);
      const fittedWidth = info.width*fitScale, fittedHeight = info.height*fitScale;
      image = {width:fittedWidth,height:fittedHeight,x:(width-fittedWidth)*focalX/100,y:(height-fittedHeight)*focalY/100};
    }
  }
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+format(outerWidth)+' '+format(outerHeight)+'">'+
    '<g transform="translate('+format(outerWidth/2)+' '+format(outerHeight/2)+') rotate('+layer.rotation+')'+(layer.flipX===true?' scale(-1 1)':'')+' translate('+
    format(-width/2)+' '+format(-height/2)+')" opacity="'+layer.opacity/100+'">'+
    '<svg width="'+format(width)+'" height="'+format(height)+'" viewBox="0 0 '+format(width)+' '+format(height)+'" overflow="hidden">'+
    '<image href="'+source.replaceAll('&','&amp;').replaceAll('"','&quot;')+'" x="'+format(image.x)+'" y="'+format(image.y)+
    '" width="'+format(image.width)+'" height="'+format(image.height)+'" preserveAspectRatio="none"/></svg></g></svg>';
  return {
    source:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg),
    size:format(outerWidth)+unit+' '+format(outerHeight)+unit,
    position:xEdge(layer)+' '+anchoredBackground(layer.side,position(box[xEdge(layer)],width,outerWidth,unit))+' '+
      yEdge(layer)+' '+anchoredBackground(layer.vertical,position(box[yEdge(layer)],height,outerHeight,unit)),
  };
}

const xml = raw=>String(raw).replace(/[&<>"']/gu,character=>({
  '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;',
}[character]));
const style = props=>xml(Object.entries(props).map(([key,value])=>key+':'+value).join(';'));

export function assemblyMarkup(layers) {
  return '<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">'+
    '<foreignObject width="100%" height="100%"><div xmlns="http://www.w3.org/1999/xhtml" style="position:relative;width:100%;height:100%;container-type:inline-size;overflow:hidden">'+
    layers.map(({src,box,fit,focus,rotation,flipX,opacity})=>'<img alt="" src="'+xml(src)+'" style="'+style({
      ...box,display:'block',position:'absolute','max-width':'none','max-height':'none',margin:0,padding:0,border:0,
      'object-fit':fit,'object-position':focus,transform:artTransform({rotation,flipX}),'transform-origin':'center',opacity,
    })+'"/>').join('')+'</div></foreignObject></svg>';
}

export function orderedLayerRuns(layers) {
  const runs=[];
  for (const [index,layer] of layers.entries()) {
    if (layer.kind==='text') runs.push({word:layer,index});
    else if (runs.at(-1)?.art) runs.at(-1).art.push(layer);
    else runs.push({art:[layer],index});
  }
  return runs;
}
