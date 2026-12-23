import {validImageUrl} from './image-sources.mjs';
import {exportCssSection} from './theme-export-format.mjs';
import {blobToDataUrl} from './image-processing.mjs';
import {FONT_LIBRARY,hostedFontUrl} from './font-library.mjs';
import {imageBytes,verifyWorkImages} from './send-icon-assets.mjs';
import {themeSha256} from './theme-export-sha256.mjs';

const fontAssets = {
  'source-han-sans-cn': ['LICENSE-SourceHanSans.txt',7711988,
    'f971e3bff46f76b49e1d5510556c2297c618ec4b491a295a4e741cdd38257799','fcac737e761ec63dbfbdce11030a1780161920d80315edba9c8beff1c2bac5a2'],
  'source-han-serif-cn': ['LICENSE-SourceHanSerif.txt',11035128,
    '556749ba783b148fa1f48644e8883e5b9351f01abd0d1faad0ba24a21185e76a','9ff5bb567e1b92c801fc1069e5fbf992ff8efccacb9db94e5959a5b3ba9bb903'],
  'bodoni-moda': ['LICENSE-Bodoni-Moda.txt',7184,
    'd3bb49a3e5f9ff28a16dcf08ca246cf38b3036aae19275d8aa4688a8c5583f5e','168275cd53aae64c041564dce71fa336387fef85df825e84cfa80c638ea9bd38'],
  'poem-serif-light': ['LICENSE-Poem-Serif-Light.txt',13332,
    'd41fa23088f7c14f23c4630c4168ee1bb97e819f2281c3daca4a990cc281eab2','12f444bfe5ac067b14d576075ab44efb9f787098d5704069141fdcf668e41213'],
};
const fontDirectory = new URL('./fonts/',import.meta.url);
export function themeCssString(value) {
  // SillyTavern also searches raw theme text for CSS import statements.
  return '"'+String(value).replace(/[\x00-\x1f\x7f@"\\]/g,char=>'\\'+char.codePointAt(0).toString(16)+' ')+'"';
}

export function publicThemeUrl(value) {
  if (typeof value !== 'string' || value.length > 2048 || /[\x00-\x1f\x7f]/u.test(value))
    throw Error('请输入完整的公开图片或字体网址。');
  let url;
  try { url = new URL(value); } catch { throw Error('请输入完整的公开图片或字体网址。'); }
  const host = url.hostname.toLowerCase().replace(/\.$/u,'');
  const privateNetwork = host.startsWith('[') ? !/^\[[23][a-f0-9]{3}:/u.test(host) :
    !host.includes('.') || host.endsWith('.localhost') || host.endsWith('.local') ||
    host.endsWith('.internal') || /^(?:0|10|127|169\.254|192\.168|172\.(?:1[6-9]|2\d|3[01]))\./u.test(host);
  if (!['http:','https:'].includes(url.protocol) || url.username || url.password || privateNetwork ||
      /^\/scripts\/extensions\//iu.test(url.pathname)) throw Error('请使用可公开访问的网址。');
  return value.trim();
}

const imageReference = /url\("urn:huijing-export:(asset-\d+|slot-[\w-]+)"\)/gu;

// Count generated references before URL substitution. Single-use embedded
// chat images can skip inherited CSS variables during incremental layout.
// Keep named slots and resources shared with other sections addressable.
function singleUseChatImages(messages,css,header,slots) {
  const direct = new Set();
  for (const [,id] of messages.matchAll(imageReference))
    if (id.startsWith('asset-')) direct.add(id);
  if (!direct.size) return direct;
  for (const {asset} of slots.values()) direct.delete(asset.id);
  const seen = new Set();
  for (const section of [css,header]) {
    for (const [,id] of section.matchAll(imageReference)) {
      if (seen.has(id)) direct.delete(id);
      else seen.add(id);
    }
  }
  return direct;
}

export class ThemeResourceReadError extends Error {}

export function createThemeResources({fetchFile=fetch,encode=blobToDataUrl,verify=verifyWorkImages}={}) {
  const active = new Map(), faces = new Map(), licenses = new Map(), vectors = new Map(), verified = new Map(), slots = new Map();
  function resource(name,kind,source,region,bytes=null,requiresEmbedding=false) {
    const key = (requiresEmbedding ? 'embedded-' : '')+kind+':'+source;
    if (!active.has(key)) {
      const id = 'asset-'+(active.size+1);
      active.set(key,{id,name,kind,source,regions:new Set(),bytes,...requiresEmbedding && {requiresEmbedding}});
    }
    const item = active.get(key);
    if (region) item.regions.add(region);
    return item;
  }
  async function image(value,region,kind='local-image',requiresEmbedding=false,slot) {
    if (!value?.image) throw Error(region+'缺少图片。');
    const linked = validImageUrl(value.image) && !requiresEmbedding;
    const bytes = linked ? null : imageBytes(value.image);
    if (!linked && !bytes) throw Error(region+'的图片格式或大小无效。');
    if (!linked) {
      if (!verified.has(value.image)) verified.set(value.image,Promise.resolve().then(()=>verify({images:{item:value}})));
      try { await verified.get(value.image); }
      catch (error) { throw Error(region+'的图片无法读取。',{cause:error}); }
    }
    const item = resource(value.name,linked ? 'external-image' : kind,linked ? publicThemeUrl(value.image) : value.image,slot ? null : region,bytes,requiresEmbedding);
    if (slot) {
      const {key,name} = slot;
      if (!/^[\w-]{1,140}$/u.test(key) || requiresEmbedding) throw Error('导出的图片位置无效。');
      const id = 'slot-'+key;
      const existing = slots.get(id);
      if (existing && existing.asset !== item) throw Error('重复的图片位置。');
      slots.set(id,{id,name,kind,asset:item,regions:[region]});
      return 'urn:huijing-export:'+id;
    }
    return 'urn:huijing-export:'+item.id;
  }
  async function readResource(url,label,format='arrayBuffer') {
    let response;
    try {
      response=await fetchFile(url);
      if (response.ok) return await response[format]();
    } catch (cause) {
      throw new ThemeResourceReadError('未能读取'+label+'。请检查网络连接后重试。',{cause});
    }
    throw new ThemeResourceReadError('未能读取'+label+'（HTTP '+response.status+'）。请稍后重试。');
  }
  async function pngData(url,region) {
    const blob = new Blob([await readResource(url,region+'的内置图片')],{type:'image/png'});
    return {blob,source:await encode(blob)};
  }
  async function png(url,name,region) {
    const {source} = await pngData(url,region);
    return image({name,image:source},region,'builtin-image');
  }
  function softMask(svg,region) {
    const source = 'data:image/svg+xml,'+encodeURIComponent(svg);
    const item = resource(region,'local-image',source,region,source.length,true);
    return 'urn:huijing-export:'+item.id;
  }
  function derivedArtwork(source,region,name) {
    // Only the internal artwork renderer calls this with its encoded SVG output.
    if (!source.startsWith('data:image/svg+xml;charset=utf-8,'))
      throw Error('无法读取预绘制的装饰。');
    const item = resource(name,'local-image',source,region,source.length,true);
    return 'urn:huijing-export:'+item.id;
  }
  async function vector(url,name,region) {
    if (!vectors.has(url)) {
      const svg = await readResource(url,region+'的内置图标「'+name+'」','text');
      const tags = [...svg.matchAll(/<\/?([a-z][\w:-]*)/giu)].map(match=>match[1]);
      const allowed = ['svg','path','circle','ellipse','line','polyline','polygon','rect','g','title','desc','defs','clippath'];
      if (svg.length > 12000 || !/^\s*<svg\b[\s\S]*<\/svg>\s*$/iu.test(svg) ||
          /<!|<\?|\b(?:href|src|style|on\w+)\s*=|url\s*\(/iu.test(svg) ||
          tags.some(tag=>!allowed.includes(tag.toLowerCase()))) throw Error(region+'的内置图标无法独立携带。');
      const blob = new Blob([svg],{type:'image/svg+xml'});
      vectors.set(url,{source:await encode(blob),bytes:blob.size});
    }
    const {source,bytes} = vectors.get(url);
    const item = resource(name,'builtin-image',source,region,bytes);
    return 'urn:huijing-export:'+item.id;
  }
  async function bundled(id) {
    const font = FONT_LIBRARY[id];
    const [licenseFile,length,fontHash,licenseHash] = fontAssets[id];
    const [data,license] = await Promise.all([
      readResource(new URL(font.file,fontDirectory),'内置字体「'+font.label+'」'),
      readResource(new URL(licenseFile,fontDirectory),'「'+font.label+'」的字体许可证'),
    ]);
    if (data.byteLength !== length || license.byteLength > 10000 ||
        await themeSha256(data) !== fontHash || await themeSha256(license) !== licenseHash)
      throw Error(font.label+'的字体或许可证未通过完整性校验。');
    const mime = font.format === 'truetype' ? 'font/ttf' : 'font/woff2';
    const source = await encode(new Blob([data],{type:mime}));
    licenses.set(id,new TextDecoder().decode(license));
    return {source,bytes:data.byteLength};
  }
  async function fontFace(id,family,refs,region) {
    if (!id || !family) return;
    if (!faces.has(id)) {
      const builtin = Object.hasOwn(FONT_LIBRARY,id);
      const link = hostedFontUrl(id);
      if (link) {
        const font=FONT_LIBRARY[id];
        faces.set(id,[{family,weight:font.weight,asset:resource(font.label,'external-font',publicThemeUrl(link),region)}]);
      } else if (builtin) {
        const font=FONT_LIBRARY[id], asset=await bundled(id);
        faces.set(id,[{family,asset:resource(font.label,'builtin-font',asset.source,region,asset.bytes),weight:font.weight,format:font.format ?? 'woff2'}]);
      } else {
        const descriptor = refs?.[id];
        if (!descriptor) throw Error(region+'缺少选定字体的来源。');
        faces.set(id,descriptor.faces.map(({url,weight})=>({
          family,weight,asset:resource(descriptor.name,'external-font',publicThemeUrl(url),region),
        })));
      }
    }
    for (const face of faces.get(id)) face.asset.regions.add(region);
  }
  function list() {
    return [...[...active.values()].filter(item=>item.regions.size).map(({source,regions,...item})=>({...item,regions:[...regions],
      url:item.kind.startsWith('external-') ? source : '',
      editable:!item.kind.startsWith('builtin-') && !item.requiresEmbedding})),
      ...[...slots.values()].map(({asset,...slot})=>({...slot,bytes:null,url:asset.kind==='external-image' ? asset.source : '',editable:true}))];
  }
  function render(css,replacements={},header='',{messages='',omitBundledFonts=false}={}) {
    const byId = new Map([...active.values()].map(item=>[item.id,item]));
    for (const id of Object.keys(replacements)) {
      const item = slots.get(id) ?? byId.get(id);
      if (!item || item.kind.startsWith('builtin-')) throw Error('待替换的素材已失效。');
      if (item.requiresEmbedding) throw Error('「'+item.name+'」需内嵌才能保留其旋转、透明度或取景。请清空本次替代链接。');
    }
    const url = item=>themeCssString(Object.hasOwn(replacements,item.id) ? publicThemeUrl(replacements[item.id]) : item.source);
    const fontRules = [...faces.values()].flatMap(family=>family.filter(({asset})=>!omitBundledFonts||asset.kind!=='builtin-font').map(({family,asset,weight,format})=>
      '@font-face{font-family:'+themeCssString(family)+';src:url('+url(asset)+')'+(format?' format('+themeCssString(format)+')':'')+
      ';font-weight:'+weight+';font-style:normal;font-display:swap}'));
    const usedImages = new Set(), usedSlots = new Map();
    const direct = singleUseChatImages(messages,css,header,slots);
    const resolve = text=>text.replace(imageReference,(_,id)=>{
      const slot = slots.get(id);
      if (slot) {
        if (Object.hasOwn(replacements,id)) usedSlots.set(id,'url('+url(slot)+')');
        else {
          usedImages.add(slot.asset);
          usedSlots.set(id,'var(--huijing-theme-'+slot.asset.id+')');
        }
      } else {
        const image = byId.get(id);
        if (!image) throw Error('无法解析导出的图片引用。');
        if (direct.has(id) && image.kind==='local-image' && image.source.startsWith('data:image/') &&
            !Object.hasOwn(replacements,id)) return 'url('+url(image)+')';
        usedImages.add(image);
      }
      return 'var(--huijing-theme-'+id+')';
    });
    const rendered = resolve(css), renderedHeader = resolve(header);
    const imageVars = usedImages.size ? 'html{'+[...usedImages].map(item=>'--huijing-theme-'+item.id+':url('+url(item)+')').join(';')+'}' : '';
    const slotVars = usedSlots.size ? '/* 图片素材与装饰位置 */\nhtml{'+[...usedSlots].flatMap(([id,value])=>['--huijing-theme-'+id+':'+value,'--huijing-theme-slot-name-'+id.slice(5)+':'+themeCssString(slots.get(id).name)]).join(';\n')+'}' : '';
    const attribution = omitBundledFonts ? [] : [...licenses.values()].map(text=>'/*\n'+text.replace(/\*\//gu,'* /')+'\n*/');
    const sources = exportCssSection('字体与图片资源',[...attribution,...fontRules,imageVars]);
    return [renderedHeader,slotVars,rendered,sources].filter(Boolean).join('\n');
  }
  return {image,png,pngData,softMask,derivedArtwork,vector,fontFace,list,render};
}
