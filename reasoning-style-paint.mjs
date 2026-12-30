import {validImageUrl} from './image-sources.mjs';
import {CHAT_CARD} from './chat-layout.mjs';
import {fontFamily} from './font-library.mjs';
import {sharedFontFamily} from './shared-text.mjs';
import {createWorkImageSource} from './work-image-source.mjs';
import {createArtImages} from './art-images.mjs';
import {textReasoningEntry} from './theme-export-reasoning-entry.mjs';
import {createReasoningAvatarEntry,reasoningAvatarEntryCss,usesReasoningIcon} from './reasoning-avatar-entry.mjs';

const details = CHAT_CARD+'.reasoning > .mes_block > details.mes_reasoning_details';
const row = ' > summary > .mes_reasoning_header_block > .mes_reasoning_header';
export const REASONING_READING_DETAILS = details+'[data-has-content="true"]';
export const REASONING_HEADER = details+row;
export const REASONING_BODY = REASONING_READING_DETAILS+'[open] > .mes_reasoning';
export const reasoningHeaderTarget = hasContent=>details+hasContent+row;
const titleText = ' > .mes_reasoning_header_title';
const lines = '[data-huijing-v2-reasoning-lines]';
const customLine = key=>lines+' > [data-huijing-v2-reasoning-line="'+key+'"]';

const px = value=>value+'px';
const numeric = (rule,value,format=px)=>value === undefined ? '' : rule+':'+format(value);
const selectedColor = (value,shared,fallback)=>value.colorSource === 'shared' ? shared?.color :
  value.colorSource === 'custom' ? value.color ?? fallback : fallback;
function typography(value,shared,legacy) {
  const font = value.fontSource === 'library' ? fontFamily(value.font) : null;
  const family = font ? '"'+font+'",var(--mainFontFamily,sans-serif)' :
    value.fontSource === 'shared' ? sharedFontFamily(shared) : '';
  const color = selectedColor(value,shared,legacy);
  return [family && 'font-family:'+family,numeric('font-size',value.size),
    numeric('font-weight',value.weight,String),color && 'color:'+color];
}

export function reasoningStyleCss(scope,value,shared,legacy,image,hasContent) {
  const rule = (selector,list)=>{
    const css = list.filter(Boolean).map(entry=>entry+'!important').join(';');
    return css ? scope+' '+selector+'{'+css+'}' : '';
  };
  const title = value?.title, body = value?.body, css = [];
  if (title) {
    const background = title.background;
    const hasLines = title.content || title.second?.enabled && title.second.content;
    const geometry = ['widthMode','minHeight','paddingX','paddingY'].some(key=>title[key] !== undefined);
    const hasImage = background?.mode === 'image' && image;
    if (geometry || hasLines) css.push(
      rule(details+' > summary',['flex-wrap:wrap','min-inline-size:0']),
      rule(details+' > summary > .mes_reasoning_header_block',['flex:1 1 min(120px,100%)','min-inline-size:0']),
      rule(details+' > summary > .mes_reasoning_actions',['margin-inline-start:auto','flex-wrap:wrap','max-inline-size:100%']),
    );
    const ray = title.arrow === false;
    css.push(rule(REASONING_HEADER,[
      geometry && 'box-sizing:border-box',
      title.widthMode === 'manual' && title.width !== undefined && 'inline-size:calc('+title.width+'% - 4px)',
      numeric('min-block-size',title.minHeight),numeric('padding-block',title.paddingY),
      numeric('padding-inline-start',title.paddingX),
      ray && title.paddingX===undefined && 'padding-inline-end:14px',
      title.paddingX !== undefined && 'padding-inline-end:'+(!ray ? 'max('+px(title.paddingX)+',calc(.7em + 14px))' : px(title.paddingX)),
      numeric('border-radius',title.radius),
      background?.mode === 'none' && 'background:none',
      background?.mode === 'color' && background.color && 'background:color-mix(in srgb,'+background.color+' '+(background.opacity ?? 100)+'%,transparent)',
      hasImage && 'background:none',hasImage && 'isolation:isolate',
    ]));
    if (hasImage) css.push(rule(REASONING_HEADER+'::before',[
      'content:""','position:absolute','inset:0','pointer-events:none','border-radius:inherit','z-index:-1',
      'background-image:url('+JSON.stringify(image)+')','background-repeat:no-repeat','background-size:'+(background.fit ?? 'cover'),
      'background-position:'+(background.focalX ?? 50)+'% '+(background.focalY ?? 50)+'%',
      'opacity:'+((background.opacity ?? 100)/100),
    ]));
    if (ray) css.push(rule(REASONING_HEADER+' > .mes_reasoning_arrow',['visibility:hidden']));
    css.push(rule(REASONING_HEADER+titleText,typography(title,shared,title.colorSource ? legacy : undefined)));
    if (hasLines) {
      css.push(
        rule(REASONING_HEADER+':has('+lines+' > [data-huijing-v2-reasoning-line="main"])'+titleText,
          ['position:absolute','inline-size:1px','block-size:1px','overflow:hidden','clip-path:inset(50%)','white-space:nowrap']),
        rule(REASONING_HEADER+':has('+lines+')',['display:block','min-inline-size:0']),
        rule(REASONING_HEADER+' > '+lines,['display:block','min-inline-size:0','pointer-events:none']),
        rule(REASONING_HEADER+' > '+lines+' > span',['display:block','white-space:pre-wrap','overflow-wrap:anywhere']),
        rule(REASONING_HEADER+' > '+customLine('main'),['transform:translate('+px(title.x ?? 0)+','+px(title.y ?? 0)+')']),
      );
      if (title.second?.enabled) {
        const second = title.second, color = selectedColor(second,shared);
        css.push(rule(REASONING_HEADER+' > '+customLine('second'),[numeric('font-size',second.size),
          color && 'color:'+color,second.align && 'text-align:'+second.align,
          'transform:translate('+px(second.x ?? 0)+','+px(second.y ?? 0)+')']));
      }
    }
  }
  if (body) css.push(rule(hasContent ? details+hasContent+'[open] > .mes_reasoning' : REASONING_BODY,[
    ...typography(body,shared),
    body.background === 'none' && 'background:none',
    body.background === 'color' && body.backgroundColor && 'background:'+body.backgroundColor,
    numeric('border-radius',body.radius),numeric('border-width',body.borderWidth),
    body.borderStyle && 'border-style:'+body.borderStyle,
    body.borderWidth > 0 && !body.borderStyle && 'border-style:solid',
    body.borderColor && 'border-color:'+body.borderColor,numeric('padding-inline',body.paddingX),numeric('padding-block',body.paddingY),
  ]));
  return css.join('\n');
}

export function createReasoningStylePaint(document,onAssetChange) {
  const view = document.defaultView;
  const image = createWorkImageSource(view,onAssetChange);
  const avatarEntry = createReasoningAvatarEntry(document);
  const entryArtwork = createArtImages(document);
  const active = new Map();
  let observer,themeObserver,title,linesKey,typographyKey,baselineDirty,frame;
  function syncTypography() {
    if (!baselineDirty || !active.size) return;
    baselineDirty = false;
    for (const [header,pair] of active) {
      const native = header.querySelector(':scope > .mes_reasoning_header_title');
      if (!native) continue;
      const {fontFamily,fontSize,fontWeight,color} = view.getComputedStyle(native);
      Object.assign(pair.wrap.style,{fontFamily,fontSize,fontWeight,color});
    }
  }
  function scheduleTypography() {
    baselineDirty = true;
    if (!frame) frame = view.requestAnimationFrame(()=>{
      frame = null;
      syncTypography();
    });
  }
  function renderLines() {
    const main = title?.content, second = title?.second?.enabled && title.second.content;
    if (!main && !second) {
      for (const pair of active.values()) pair.wrap.remove();
      active.clear();
      return;
    }
    const wanted = new Set();
    for (const header of document.querySelectorAll(REASONING_READING_DETAILS+':not([data-state="thinking"])'+row)) {
      wanted.add(header);
      let pair = active.get(header);
      if (!pair) {
        const wrap = document.createElement('span');
        wrap.setAttribute('data-huijing-v2-reasoning-lines','');
        wrap.setAttribute('aria-hidden','true');
        pair = {wrap};active.set(header,pair);
        baselineDirty = true;
      }
      for (const [key,text] of [['main',main],['second',second]]) {
        if (text) {
          if (!pair[key]) {
            const line = document.createElement('span');
            line.setAttribute('data-huijing-v2-reasoning-line',key);
            pair[key] = line;
          }
          if (pair[key].textContent !== text) pair[key].textContent = text;
          if (pair[key].parentElement !== pair.wrap) pair.wrap.insertBefore(pair[key],key === 'main' ? pair.wrap.firstElementChild : null);
        } else pair[key]?.remove();
      }
      if (pair.wrap.parentElement !== header) header.append(pair.wrap);
    }
    for (const [header,pair] of active) if (!wanted.has(header)) {
      pair.wrap.remove();active.delete(header);
    }
  }
  function render(scope,value,shared,legacy,values) {
    title = value?.title;
    const wantLines = title?.content || title?.second?.enabled && title.second.content;
    if (wantLines && !observer && view.MutationObserver) {
      const host = document.querySelector('#chat');
      if (host) {
        observer = new view.MutationObserver(changes=>{
          if (changes.some(change=>change.type === 'attributes' ? change.target.matches('details.mes_reasoning_details') :
            [...change.addedNodes,...change.removedNodes].some(node=>node.nodeType === 1 &&
              node.matches('.mes,.mes_block,.mes_reasoning_details,.mes_reasoning_header_block,.mes_reasoning_header,.mes_reasoning_header_title')))) {
            renderLines();
            scheduleTypography();
          }
        });
        observer.observe(host,{subtree:true,childList:true,attributes:true,attributeFilter:['data-has-content','data-state']});
        themeObserver = new view.MutationObserver(changes=>{
          const isTheme = node=>node?.matches?.('#custom-style, #customCSS');
          if (changes.some(change=>change.type === 'attributes' || isTheme(change.target) || isTheme(change.target.parentElement) ||
              [...change.addedNodes,...change.removedNodes].some(isTheme))) scheduleTypography();
        });
        themeObserver.observe(document.head,{subtree:true,childList:true,characterData:true});
        for (const node of [document.documentElement,document.body]) themeObserver.observe(node,{attributes:true,attributeFilter:['class','style']});
      }
    } else if (!wantLines && observer) { observer.disconnect();themeObserver?.disconnect();observer = themeObserver = null; }
    const nextLines = JSON.stringify([title?.content,title?.second?.enabled ? title.second.content : undefined]);
    if (nextLines !== linesKey) { linesKey = nextLines;renderLines(); }
    const key = JSON.stringify(typography(title ?? {},shared,legacy));
    if (key !== typographyKey) { typographyKey = key;baselineDirty = true; }
    const background = title?.background;
    const source=background?.mode === 'image' ? value.images?.[background.asset]?.image : undefined;
    const url=image.read(source,{builtin:validImageUrl(source)});
    const overlay = title?.overlay;
    const overlayReady = usesReasoningIcon(title) && !!url && entryArtwork.occupied(image.decoded());
    avatarEntry(overlay,overlayReady,values?.avatarScale?.width);
    return reasoningStyleCss(scope,value,shared,legacy,url)+(overlayReady ? reasoningAvatarEntryCss(scope) : textReasoningEntry(scope,values,'[data-has-content="true"]'));
  }
  return {render,syncTypography,status:image.status,dimensions:()=>{
    const img=image.decoded();return img&&{width:img.naturalWidth,height:img.naturalHeight};
  }};
}
