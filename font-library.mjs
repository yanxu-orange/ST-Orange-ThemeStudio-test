export const FONT_LIBRARY = Object.freeze({
  'source-han-sans-cn': {label:'思源黑体',family:'Huijing2SourceHanSans',file:'SourceHanSansCN-VF.ttf.woff2',weight:'100 900'},
  'source-han-serif-cn': {label:'思源宋体',family:'Huijing2SourceHanSerif',file:'SourceHanSerifCN-VF.ttf.woff2',weight:'250 900'},
  'bodoni-moda': {label:'Bodoni Moda',family:'Huijing2BodoniModa',file:'bodoni-moda-24pt.woff2',weight:'400'},
  'poem-serif-light': {label:'春日来信 · 诗句宋体',family:'Huijing2PoemSerifLight',file:'poem-serif-light.ttf',format:'truetype',weight:'300'},
});

// Only the plugin entry opts in. Keep the same IDs in projects on both hosts.
const hostedFonts = new Map();
export function usePluginFontLinks() {
  for (const id of ['source-han-sans-cn','source-han-serif-cn']) {
    hostedFonts.set(id,'https://assets.lemonadeonice.com/fonts/files/'+id+'-v1.woff2');
  }
}
export const hostedFontUrl = id=>hostedFonts.get(id);

export const isExternalFontId = id=>typeof id === 'string' && /^work-font-[a-z0-9_-]{1,80}$/u.test(id);
export const isFontId = id=>typeof id === 'string' && (Object.hasOwn(FONT_LIBRARY,id) || isExternalFontId(id));
export const workFontId = revision=>'work-font-'+revision;
const externalFamily = id=>'Huijing2Font-'+id;
export const fontFamily = id=>isExternalFontId(id) ? externalFamily(id) : Object.hasOwn(FONT_LIBRARY,id) ? FONT_LIBRARY[id].family : '';
const object = value=>!!value && typeof value === 'object' && !Array.isArray(value);

export function fontFileURL(value) {
  if (typeof value !== 'string' || value.length > 2048 || /[\u0000-\u001f\u007f]|%0[ad]/iu.test(value)) throw Error('请填写有效的字体文件链接。');
  let url;
  try {url = new URL(value.trim());}
  catch {throw Error('请填写有效的字体文件链接。');}
  if (!['http:','https:'].includes(url.protocol) || url.username || url.password || url.href.includes('#'))
    throw Error('请使用无账号密码或片段的 HTTP(S) 字体文件链接。');
  return url.href;
}

function weightRange(raw) {
  if (typeof raw !== 'string' || !/^\d{1,3}(?: \d{1,3})?$/u.test(raw)) throw Error('请选择有效的字体文件字重。');
  const [min,max=min] = raw.split(' ').map(Number);
  if (min < 100 || max > 900 || min > max || min === max && raw.includes(' '))
    throw Error('字体文件字重须为 100–900，可变范围的起点须小于终点。');
  return {min,max,text:min === max ? String(min) : min+' '+max};
}

export function normalizeFontDescriptor(value) {
  if (!object(value) || Object.keys(value).some(key=>!['name','faces'].includes(key)) ||
      typeof value.name !== 'string' || !value.name.trim() || value.name.length > 80 || /[\u0000-\u001f\u007f]/u.test(value.name) ||
      !Array.isArray(value.faces) || !value.faces.length || value.faces.length > 9) throw Error('请填写字体名称及至少一个字体文件。');
  const faces = value.faces.map(entry=>{
    if (!object(entry) || Object.keys(entry).some(key=>!['url','weight'].includes(key))) throw Error('字体文件记录无效。');
    return {range:weightRange(entry.weight),url:fontFileURL(entry.url)};
  }).sort((a,b)=>a.range.min-b.range.min);
  if (faces.some(({range},i)=>i > 0 && faces[i-1].range.max >= range.min)) throw Error('同一字体的文件字重不能重复或重叠。');
  return {name:value.name.trim(),faces:faces.map(({url,range})=>({url,weight:range.text}))};
}

export function collectFontRefs(overrides) {
  const used = new Set();
  function visit(value) {
    if (!value || typeof value !== 'object') return;
    for (const [key,item] of Object.entries(value)) {
      if (key === 'font' && isExternalFontId(item)) used.add(item);
      else if (key !== 'fontRefs') visit(item);
    }
  }
  visit(overrides);
  return used;
}

export function normalizeFontRefs(value,used) {
  if (value !== undefined && !object(value)) throw Error('工程外链字体清单无效。');
  const validated = {};
  for (const [id,record] of Object.entries(value ?? {})) {
    if (!isExternalFontId(id)) throw Error('工程外链字体编号无效。');
    validated[id] = normalizeFontDescriptor(record);
  }
  return Object.fromEntries([...used].map(id=>{
    if (!Object.hasOwn(validated,id)) throw Error('工程缺少已使用的外链字体。');
    return [id,validated[id]];
  }));
}

export function workFontFaceCss(refs,...activeIds) {
  return [...new Set(activeIds)].flatMap(id=>isExternalFontId(id) && Object.hasOwn(refs ?? {},id) ?
    normalizeFontDescriptor(refs[id]).faces.map(({url,weight})=>'@font-face{font-family:"'+externalFamily(id)+
      '";src:url('+JSON.stringify(url)+');font-weight:'+weight+';font-style:normal;font-display:swap}') : []).join('\n');
}

// Keep face objects alive across preview stylesheet replacements. Each document
// (including the phone and grid frames) owns its own, lazily loaded collection.
const previewFaces=new WeakMap();
export function ensurePreviewFonts(doc,ids,refs){
 let installed=previewFaces.get(doc);
 if(!installed){
  previewFaces.set(doc,installed=new Map());
  const sheet=doc.createElement('style');
  sheet.textContent=fontFaceCss(...Object.keys(FONT_LIBRARY));
  doc.head.append(sheet);
 }
 if(!refs)return;
 for(const id of new Set(ids)){
  if(!id)continue;
  const css=workFontFaceCss(refs,id);
  if(!css||installed.get(id)?.textContent===css)continue;
  const sheet=installed.get(id)??doc.createElement('style');
  sheet.textContent=css;
  if(!sheet.isConnected)doc.head.append(sheet);
  installed.set(id,sheet);
 }
}

// A previously loaded face covers the swap interval. Never replace it with a
// still-loading intermediate selection when the user cycles through fonts.
export function previewFontStack(doc){
 const slots=new Map();
 return (slot,stack)=>{
  const family=stack?.match(/^"(Huijing2[^"]+)"/)?.[1];
  const prev=slots.get(slot);
  const prop='--hj-preview-font-'+slot;
  const style=doc.documentElement.style;
  if(!family||!doc.fonts?.load){
   if(prev)style.removeProperty(prop);
   slots.delete(slot);
   return stack;
  }
  if(prev?.family===family && prev.ready===family)return stack;
  const loaded=name=>Array.from(doc.fonts).some(f=>f.family.replace(/["']/g,'')===name&&f.status==='loaded');
  const entry={family,ready:prev?.ready};
  slots.set(slot,entry);
  if(loaded(family)){
   style.removeProperty(prop);
   entry.ready=family;
   return stack;
  }
  const pending=(prev?.family===family && prev.pending)||doc.fonts.load('16px "'+family+'"');
  entry.pending=pending;
  pending.then(faces=>{
   if(slots.get(slot)!==entry)return;
   if(faces.length)entry.ready=family;
   style.removeProperty(prop);
  }).catch(()=>{if(slots.get(slot)===entry)style.removeProperty(prop)});
  if(!entry.ready||!loaded(entry.ready)){style.removeProperty(prop);return stack}
  style.setProperty(prop,'"'+entry.ready+'"');
  return 'var('+prop+','+stack+')';
 };
}

export function fontFaceCss(...ids) {
  return [...new Set(ids)].flatMap(id=>{
    const font = Object.hasOwn(FONT_LIBRARY,id) && FONT_LIBRARY[id];
    if (!font) return [];
    const url = hostedFontUrl(id) ?? new URL('./fonts/'+font.file,import.meta.url).href;
    return ['@font-face{font-family:"'+font.family+'";src:url("'+url+'") format("'+(font.format ?? 'woff2')+'");font-weight:'+font.weight+';font-display:swap}'];
  }).join('');
}
