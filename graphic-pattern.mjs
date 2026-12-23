import {MAX_UPLOAD_BYTES,MAX_UPLOAD_PIXELS,inspectImageBlob,decodeImageBlob,verifyDecodedImage,blobToDataUrl} from './image-processing.mjs';

// A pattern is a static local texture. Limit the copy stored in each card so that
// undo, underlying drafts, and the raster export don't carry the full upload.
const MAX_TEXTURE_EDGE=1024,MAX_TEXTURE_BYTES=192*1024;
const blank=()=>new DOMException('图片处理已取消。','AbortError');
const encode=(canvas,type,quality)=>new Promise((resolve,reject)=>{
  canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('无法生成图片花纹。')),type,quality);
});
export async function prepareGraphicPattern(file,valid=()=>true) {
  if (!file?.size) throw Error('图片文件为空。');
  if (file.size>MAX_UPLOAD_BYTES) throw Error('单张图片不能超过 16 MiB。');
  const info=await inspectImageBlob(file);
  if(!valid())throw blank();
  if (info.width*info.height>MAX_UPLOAD_PIXELS) throw Error('单张图片不能超过 1600 万像素。');
  if (info.animated) throw Error('请选择静态 PNG、JPG 或 WebP。');
  const source=file.type===info.mime?file:new Blob([file],{type:info.mime});
  const image=await decodeImageBlob(source),canvas=document.createElement('canvas');
  try{
    verifyDecodedImage(image);
    const width=image.width||image.naturalWidth,height=image.height||image.naturalHeight;
    let scale=Math.min(1,MAX_TEXTURE_EDGE/Math.max(width,height));
    for(let pass=0;pass<8;pass++,scale*=.72) {
      if(!valid())throw blank();
      canvas.width=Math.max(1,Math.round(width*scale));canvas.height=Math.max(1,Math.round(height*scale));
      const ctx=canvas.getContext('2d');
      if(!ctx)throw Error('这个浏览器暂时不能处理图片花纹。');
      ctx.imageSmoothingQuality='high';ctx.drawImage(image,0,0,canvas.width,canvas.height);
      // Canvas encodes PNG automatically if a browser cannot encode WebP.
      const blob=await encode(canvas,'image/webp',.91);
      if(blob.size>MAX_TEXTURE_BYTES)continue;
      const check=await inspectImageBlob(blob);
      if(check.width!==canvas.width||check.height!==canvas.height||check.animated||
         !['image/png','image/webp'].includes(check.mime))throw Error('无法生成图片花纹。');
      const result={source:await blobToDataUrl(blob),width:check.width,height:check.height,
        name:file.name.replace(/[\u0000-\u001f\u007f]/gu,'').slice(0,52)};
      if(!valid())throw blank();
      return result;
    }
    throw Error('这张图片太复杂，换一张尺寸较小的图片试试。');
  }finally{image.close?.();canvas.width=canvas.height=0;}
}
