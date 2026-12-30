import {paintCaptionText} from './caption-special.mjs';
import {decorationCss,hasTextBox} from './decoration-text.mjs';
import {validImageUrl} from './image-sources.mjs';
import {dataUrlToBlob} from './image-processing.mjs';
import {fontFamily} from './font-library.mjs';
import {headContentFont,homeWordBox,pageHeadSizing,pageWorkshopTitle,PAGE_HEAD_HOSTS,PAGE_HEAD_IMAGE_PX} from './page-head-content.mjs';
import {TAVERN_WELCOME} from './tavern-page-roots.mjs';
import {createArtImages} from './art-images.mjs';

const pageRoots = Object.values(PAGE_HEAD_HOSTS).join(',');
const ownSelector = '[data-huijing-v2-page-head]';
const overlaySelector = ownSelector+'[data-huijing-v2-home-head-overlay]';
const paintValues = new WeakMap();
const styles = (node,values)=>{
  const previous = paintValues.get(node) ?? {};
  for (const [key,value] of Object.entries(values)) if (previous[key] !== value) node.style[key] = value;
  paintValues.set(node,{...previous,...values});
};

export function createPageHeadContentPaint(document,onChange) {
  const view = document.defaultView;
  const records = new Map(), urls = new Map();
  const artwork = createArtImages(document,{trackAnimation:true,skipFailed:true});
  let pending = false, watching = false;
  function post() {
    if (pending) return;
    pending = true;
    queueMicrotask(()=>{ pending = false; if (watching) onChange(); });
  }
  const resize = view.ResizeObserver && new view.ResizeObserver(post);
  const changes = view.MutationObserver && new view.MutationObserver(records=>{
    if (records.some(record=>record.type === 'attributes' ? record.target.matches(pageRoots) || record.attributeName==='data-hj-page' :
      [...record.addedNodes,...record.removedNodes].some(node=>node.nodeType === 1 &&
        (node.matches(pageRoots) || node.querySelector(pageRoots))) ||
      [...record.removedNodes].some(node=>node.nodeType === 1 && node.matches(ownSelector)))) post();
  });

  function createRecord(host,id) {
    const frame = document.createElement('div');
    frame.dataset.huijingV2PageHead = id;
    styles(frame,{position:'relative',boxSizing:'border-box',width:'min(100%, var(--huijing-v2-page-head-preview-width,100%))',minWidth:'0px',flex:'0 0 auto',
      gridColumn:'1 / -1',pointerEvents:'none',overflow:'hidden'});
    const surface = document.createElement('div');
    surface.dataset.huijingV2PageHeadSurface = '';
    styles(surface,{position:'relative',boxSizing:'border-box',minWidth:'0px',overflow:'hidden'});
    frame.append(surface);
    resize?.observe(host);
    resize?.observe(surface);
    const decor = document.createElement('div');
    decor.dataset.huijingV2PageHeadDecor = '';
    styles(decor,{position:'absolute',inset:'0px 0px auto',isolation:'isolate',overflow:'hidden',pointerEvents:'none'});
    return {host,frame,surface,decor,words:new Map(),art:new Map(),source:null,image:null,loaded:false,failed:false,title:null};
  }

  function setSource(id,entry,source,url) {
    if (entry.source === source) return;
    entry.image?.remove();
    entry.source = source;
    entry.image = null;
    entry.loaded = false;
    entry.failed = false;
    if (!source) return;
    const image = document.createElement('img');
    entry.image = image;
    image.alt = '';
    image.draggable = false;
    image.dataset.huijingV2PageMainImage = '';
    const active = ()=>records.get(id) === entry && entry.image === image && entry.source === source;
    image.addEventListener('load',()=>{
      if (!active() || !image.complete || !image.naturalWidth || !image.naturalHeight) return;
      entry.loaded = true;
      post();
    });
    image.addEventListener('error',()=>{
      if (!active()) return;
      entry.loaded = false;
      entry.failed = true;
      entry.image = null;
      image.remove();
      image.removeAttribute('src');
      post();
    });
    image.src = url;
  }

  function paintDecor(entry,layers,assets,used,height) {
    const {decor,surface,words,art} = entry;
    entry.layers = layers;
    if (!layers.length) {
      decor.remove();
      decor.replaceChildren();
      words.clear();
      art.clear();
      return false;
    }
    if (decor.parentElement !== surface) surface.append(decor);
    styles(decor,{display:'block',height:height+'px'});
    artwork.paint(decor,art,layers.filter(layer=>layer.kind !== 'text'),assets,used,post,{width:decor.clientWidth,height});
    const wanted = new Set();
    for (const [index,layer] of layers.entries()) {
      if (layer.kind !== 'text') {
        styles(art.get(layer.id),{position:'absolute',margin:'0',minWidth:'0',maxWidth:'none',maxHeight:'none',zIndex:String(index)});
        continue;
      }
      if (!layer.text.trim()) continue;
      wanted.add(layer.id);
      let node = words.get(layer.id);
      if (!node) {
        node = document.createElement('div');
        node.dataset.huijingV2PageHeadWord = layer.id;
        decor.append(node);
        words.set(layer.id,node);
      }
      paintCaptionText(node,layer);
      const font = layer.fontSource === 'library' && fontFamily(layer.font);
      const decoration=decorationCss(layer);
      node.style.removeProperty('border-style');
      for (const key of ['font-style','text-indent','letter-spacing','text-decoration','background-color','border','border-radius','padding','box-sizing']) {
        if (decoration[key]) node.style.setProperty(key,decoration[key]);
        else node.style.removeProperty(key);
      }
      if (decoration['border-style']) node.style.setProperty('border-style',decoration['border-style']);
      const auto=entry.frame.dataset.huijingV2PageHead==='home' && layer.widthMode==='auto' ? homeWordBox(layer) : null;
      node.toggleAttribute('data-huijing-home-word-box',!!auto && hasTextBox(layer));
      styles(node,{position:'absolute',left:(auto ? auto.left*100 : layer.x)+'%',top:layer.y+'px',zIndex:String(index),
        width:auto ? 'max-content' : layer.widthMode === 'percent' ? layer.width+'%' : 'auto',
        maxWidth:auto ? auto.limit*100+'%' : '',translate:auto?.translate ?? '',
        transform:'scaleX('+layer.scaleX+')',transformOrigin:auto?.origin ?? 'top left',
        whiteSpace:'pre-wrap',overflowWrap:'anywhere',fontFamily:decoration['font-family'] || (font ? '"'+font+'",var(--mainFontFamily,sans-serif)' : ''),fontSize:layer.size+'px',
        lineHeight:String(layer.lineHeight),fontWeight:layer.weight === 'inherit' ? '' : String(layer.weight),
        textAlign:layer.align,color:layer.color ?? ''});
    }
    for (const [id,node] of words) if (!wanted.has(id)) { node.remove(); words.delete(id); }
    const bounds = decor.getBoundingClientRect();
    const intersects = node=>{
      const box = node?.getBoundingClientRect();
      return !!box?.width && !!box.height && box.right > bounds.left && box.left < bounds.right && box.bottom > bounds.top && box.top < bounds.bottom;
    };
    const visible = layers.some(layer=>{
      if (layer.kind === 'text') return intersects(words.get(layer.id));
      return layer.opacity > 0 && artwork.intersectsPixels(art.get(layer.id),layer,bounds);
    });
    if (!visible) styles(decor,{display:'none'});
    return visible;
  }

  function pick(event) {
    const {clientX:x,clientY:y,target} = event;
    const contains = node=>{
      const box = node?.getBoundingClientRect();
      return box && x>=box.left && x<box.right && y>=box.top && y<box.bottom;
    };
    for (const [page,{host,decor,layers,words,art}] of records) {
      if (!host.contains(target) || !contains(decor)) continue;
      // The decoration is click-through in the host. Ask the browser about
      // clipping and foreground controls without leaving a hit area behind.
      const previous = decor.style.pointerEvents;
      try {
        decor.style.pointerEvents = 'auto';
        if (!decor.contains(document.elementFromPoint(x,y))) continue;
      } finally { decor.style.pointerEvents = previous; }
      for (let i=layers.length-1;i>=0;i--) {
        const layer = layers[i], text = layer.kind==='text';
        const node = (text ? words : art).get(layer.id);
        if (!contains(node) || !text && (!layer.opacity || !artwork.paintedAt(node,layer,event))) continue;
        if (text && page==='home' && layer.widthMode==='auto' && !hasTextBox(layer)) {
          const range=document.createRange();
          range.selectNodeContents(node);
          if (![...range.getClientRects()].some(box=>x>=box.left && x<box.right && y>=box.top && y<box.bottom)) continue;
        }
        return {page,node};
      }
    }
  }

  function place(entry,id,settings,assets,used) {
    const {frame,surface,host,image,loaded} = entry;
    const hasTitle = !!settings.title?.text?.trim();
    entry.geometryState = {mainImage:loaded,decoration:false,title:hasTitle};
    if (!hasTitle) clearTitle(entry);
    const layers = settings.layers ?? [];
    if (!loaded && !hasTitle && !layers.length && !settings.geometry?.reserve) { frame.remove(); return; }
    const geometry = settings.geometry;
    styles(frame,{paddingBottom:(geometry?.bottom??0)+'px',paddingTop:(geometry?.top ?? 0)+'px'});
    styles(surface,{marginInline:geometry?.side ? `min(${geometry.side}px, max(0px, 50% - 16px))` : '0px'});
    const pinRow = id === 'characters' && host.querySelector(':scope > #rm_PinAndTabs');
    if (pinRow) { if (pinRow.nextElementSibling !== frame) pinRow.after(frame); }
    else if (host.firstElementChild !== frame) host.prepend(frame);
    const hasLayers = paintDecor(entry,layers,assets,used,geometry?.height ?? PAGE_HEAD_IMAGE_PX);
    entry.geometryState.decoration = hasLayers;
    const pending = !loaded && !hasTitle && !hasLayers && !geometry?.reserve;
    if (id === 'home') frame.toggleAttribute('data-huijing-v2-home-head-overlay',!pending && settings.placement?.mode === 'overlay');
    styles(frame,{position:pending ? 'absolute' : 'relative',visibility:pending ? 'hidden' : '',
      insetInlineStart:pending ? '0px' : '',maxHeight:pending ? '0px' : ''});
    if (pending) {
      styles(surface,{height:'0px',aspectRatio:''});
      return;
    }
    const {height,ratio} = pageHeadSizing(geometry,loaded ? image : null,hasLayers);
    const constrained = height !== 'auto' || !!ratio;
    styles(surface,{height,aspectRatio:ratio});
    if (loaded) {
      styles(image,{display:'block',position:'absolute',inset:'0px',width:'100%',height:'100%',objectFit:settings.image.fit ?? 'cover',
        objectPosition:(settings.image.x ?? 50)+'% '+(settings.image.y ?? 50)+'%',pointerEvents:'none'});
      if (image.parentElement !== surface) surface.prepend(image);
    } else image?.remove();
    if (hasTitle) {
      if (!entry.title) {
        entry.title = document.createElement('div');
        entry.title.dataset.huijingV2PageNewTitle = '';
        entry.title.setAttribute('role','heading');
        entry.title.setAttribute('aria-level','2');
        entry.titleText = document.createElement('span');
        styles(entry.titleText,{display:'block',minWidth:'0px',width:'100%',flexShrink:'0'});
        entry.title.append(entry.titleText);
        surface.append(entry.title);
        resize?.observe(entry.titleText);
      }
      const {title} = entry;
      const {text,size,color,align,weight,lineHeight,letterSpacing} = settings.title;
      const font = fontFamily(headContentFont(settings.title));
      if (entry.titleText.textContent !== text) entry.titleText.textContent = text;
      styles(title,{position:constrained ? 'absolute' : 'relative',inset:constrained ? '0px' : '',display:'flex',
        flexDirection:'column',justifyContent:constrained ? 'safe center' : '',textAlign:align ?? 'left',overflowY:constrained ? 'auto' : '',
        minWidth:'0px',padding:'8px 12px',zIndex:'1',whiteSpace:'pre-wrap',overflowWrap:'anywhere',fontSize:(size ?? 22)+'px',
        color:color ?? '',fontFamily:font ? '"'+font+'",var(--mainFontFamily,sans-serif)' : '',
        fontWeight:String(weight ?? 400),lineHeight:String(lineHeight ?? 1.35),letterSpacing:letterSpacing === undefined ? '' : letterSpacing+'px'});
    }
    if (entry.title) {
      const overflow = constrained && entry.title.scrollHeight > entry.title.clientHeight + 1;
      styles(entry.title,{pointerEvents:overflow ? 'auto' : ''});
      if (overflow) entry.title.tabIndex = 0;
      else if (entry.title.hasAttribute('tabindex')) entry.title.removeAttribute('tabindex');
    }
  }

  function clearTitle(entry) {
    if (!entry.title) return;
    resize?.unobserve(entry.titleText);
    entry.title.remove();
    entry.title = null;
    entry.titleText = null;
  }

  function clean(id,entry) {
    entry.frame.remove();
    entry.image?.removeAttribute('src');
    resize?.unobserve(entry.host);
    resize?.unobserve(entry.surface);
    clearTitle(entry);
    records.delete(id);
  }

  function render(content,values) {
    const wanted = new Set(), needed = new Set(), usedArtwork = new Set(), replacements = {};
    for (const [id,saved] of Object.entries(content?.pages ?? {})) {
      const settings = {...saved,
        image:saved.image?.visible === false ? undefined : saved.image,
        title:pageWorkshopTitle(saved,id,values),
        layers:saved.layers?.filter(layer=>layer.visible !== false),
      };
      const source = settings.image && content.images[settings.image.asset]?.image;
      const host = document.querySelector(PAGE_HEAD_HOSTS[id]);
      if (!host || !source && !settings.title?.text?.trim() && !settings.layers?.length && !saved.geometry?.reserve) continue;
      wanted.add(id);
      let entry = records.get(id);
      if (entry?.host !== host) {
        if (entry) clean(id,entry);
        entry = createRecord(host,id);
        records.set(id,entry);
      }
      if (source && !validImageUrl(source) && (entry.source !== source || !entry.failed)) {
        needed.add(source);
        if (!urls.has(source)) urls.set(source,view.URL.createObjectURL(dataUrlToBlob(source)));
      }
      setSource(id,entry,source ?? null,validImageUrl(source) ? source : urls.get(source));
      place(entry,id,settings,content.images,usedArtwork);
      if (saved.titleDisplay==='image' && entry.loaded && entry.image?.isConnected) replacements[id]=entry.image;
      else if (entry.title?.isConnected) replacements[id] = entry.title;
    }
    for (const [id,entry] of records) if (!wanted.has(id)) clean(id,entry);
    artwork.prune(usedArtwork);
    for (const [source,url] of urls) if (!needed.has(source)) { view.URL.revokeObjectURL(url); urls.delete(source); }
    const active = Object.entries(content?.pages ?? {}).some(([id,page])=>page.image && page.image.visible !== false ||
      page.geometry?.reserve || pageWorkshopTitle(page,id) || page.layers?.some(layer=>layer.visible !== false));
    if (active !== watching) {
      watching = active;
      if (active) changes?.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','style','hidden','data-hj-page']});
      else changes?.disconnect();
    }
    return replacements;
  }
  return Object.assign(render,{pick,geometryState:page=>records.get(page)?.geometryState});
}

// Only an opted-in player enlarges the shared surface. Decoration geometry stays unchanged.
export const sharedHeadMusicCss = `
[data-huijing-v2-page-head-surface]:has(> [data-huijing-head-music-shared]){min-height:min-content!important}
`;

export function homeHeadOverlayCss(scope) {
  const welcome = scope+' '+TAVERN_WELCOME+':has(> '+overlaySelector+')';
  return `
${welcome}{display:grid!important;grid-template-columns:minmax(0,1fr)}
${welcome} > ${overlaySelector},${welcome} > .welcomeHeaderTitle{grid-row:1;grid-column:1;min-width:0}
${welcome} > .welcomeHeaderTitle{position:relative;align-self:start;z-index:2}
`;
}
