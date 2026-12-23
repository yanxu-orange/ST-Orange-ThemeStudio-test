import {dataUrlToBlob,MAX_UPLOAD_BYTES} from './image-processing.mjs';
export const MAX_IMAGE_DATA_LENGTH = 4 * Math.ceil(MAX_UPLOAD_BYTES / 3) + 23;
export const MAX_IMAGE_URL_LENGTH = 8192;

export function validEmbeddedImage(value) {
  return typeof value === 'string' && value.length <= MAX_IMAGE_DATA_LENGTH &&
    /^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(value);
}

/** Keep remote sources verbatim, including signed queries. Never accept active schemes. */
export function validImageUrl(value) {
  if (typeof value !== 'string' || !value || value.length > MAX_IMAGE_URL_LENGTH ||
      !/^https?:\/\/[^/?#]+(?:[/?#]|$)/i.test(value) || /[\s\u0000-\u001f\u007f-\u009f\\"'<>]/u.test(value)) return false;
  try {
    const url = new URL(value);
    const authority = value.replace(/^https?:\/\//i, '').split(/[/?#]/, 1)[0];
    return ['https:', 'http:'].includes(url.protocol) && !!url.hostname && !authority.includes('@') && !url.username && !url.password;
  } catch { return false; }
}

export function normalizeImageUrl(value) {
  const url = typeof value === 'string' ? value.trim() : '';
  if (!validImageUrl(url)) throw Error('请输入有效的 HTTP(S) 图片链接，建议使用 HTTPS；不支持带账号密码的链接。');
  return url;
}

export function validImage(value) {
  return validEmbeddedImage(value) || validImageUrl(value);
}


// Fetch only when an editing action requires readable pixels. A host may
// allow a display-only <img> while denying cross-origin pixel access.
export async function readImagePixels(source,view,valid=()=>true) {
  if (!valid()) return null;
  if (!validImageUrl(source)) return dataUrlToBlob(source);
  const controller = new view.AbortController();
  const timeout = view.setTimeout(()=>controller.abort(),10000);
  try {
    const response = await view.fetch(source,{credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:controller.signal});
    if (!response.ok || !response.body || Number(response.headers.get('content-length'))>MAX_UPLOAD_BYTES)
      throw Error('无法读取图片。');
    const reader = response.body.getReader(), chunks=[];
    let bytes=0;
    while (valid()) {
      const {done,value}=await reader.read();
      if (done) break;
      bytes+=value.byteLength;
      if (bytes>MAX_UPLOAD_BYTES) { controller.abort();throw Error('图片超过上传大小限制。'); }
      chunks.push(value);
    }
    if (!valid()) { controller.abort();return null; }
    return new view.Blob(chunks,{type:response.headers.get('content-type')?.split(';')[0] ?? ''});
  } finally { view.clearTimeout(timeout); }
}
