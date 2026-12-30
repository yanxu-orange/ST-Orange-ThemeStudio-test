import {paperHeight} from './illustration-paper.mjs';
import {chatCount} from './chat-extra-layers.mjs';
import {avatarRoomCss,avatarPaintInsets,outerPaint,roomLeft,roomRight,roomTop} from './theme-export-avatar-room.mjs';
import {needsFooterRich} from './theme-footer-rich.mjs';
import {pageHostSlots,HEAD_SLOT,headCount,pinnedCharacters} from './page-extra-layers.mjs';
import {standaloneAttachedImage,attachedBackground,needsFittedBox} from './theme-export-attached-plane.mjs';
import {avatarLayoutFallback,orderedAvatarImageSlot} from './theme-avatar-layout.mjs';
import {avatarPaintPlan,avatarPaintRuns} from './avatar-layer-order.mjs';
import {decorationCss,hasTextBox} from './decoration-text.mjs';
import {hasExplicitAvatarGeometry,wideBodyCompanion} from './chat-avatar.mjs';
import {avatarLayerSlots,fittedAvatarHosts} from './theme-export-avatar-slots.mjs';
import {messageAnchors,messageAnchorScope,messageHeadingAnchors} from './theme-export-anchors.mjs';
import {METADATA_ITEMS,metadataArrangement,metadataCaption,metadataItem} from './chat-metadata.mjs';
import {attachedForRole,AVATAR_IN_ORDER} from './avatar-attached.mjs';
import {avatarScopedValue,portableAvatarAttachmentGeometry} from './chat-avatar.mjs';
import {CHAT_CARD} from './chat-layout.mjs';
import {FOOTER_ART_BASE} from './footer-text-paint.mjs';
import {footerTextCss,FOOTER_TEXT_DEFAULTS,visibleFooterText} from './footer-text.mjs';
import {fontFamily} from './font-library.mjs';
import {sharedFontId} from './shared-text.mjs';
import {validImageUrl} from './image-sources.mjs';
import {dataUrlToBlob,inspectImageBlob} from './image-processing.mjs';
import {canReplaceNativePageTitle,headContentFont,homeWordBox,pageWorkshopTitle,PAGE_HEAD_HOSTS,PAGE_HEAD_IMAGE_PX} from './page-head-content.mjs';
import {SEND_FRAME} from './send-frame.mjs';
import {centeredBox,edgeOffsets,xEdge,yEdge,anchoredBackground} from './art-position.mjs';
import {unitCss} from './send-art-model.mjs';
import {shapeDataUrl} from './shape-assets.mjs';
import {TAVERN_PAGES} from './tavern-page-roots.mjs';
import {themeCssString} from './theme-export-resources.mjs';
import {artTransform,assemblyMarkup,layerEnvelope,orderedLayerRuns,wrappedArtwork} from './theme-export-art-layer.mjs';

const px = value=>value+'px';
const lantaiTail = ':is(.lantai-latest-summary,.lantai-workshop-results,.lantai-round-record,.lantai-world-briefing)';
const nativeTail = ':is(.otl-footer,.otl-native-footer,'+lantaiTail+')';
// The name line may be a narrower query container for text alignment.
// Its decorative pseudos still measure in card units. Only rewrite generated
// lengths, never user text, image URLs, fonts or resource references.
function declaration(target,style){
  const onLine=target.endsWith('.alignItemsBaseline::before')||target.endsWith('.alignItemsBaseline::after');
  const property=([key,value])=>{
    if(onLine&&typeof value==='string'&&value.includes('cqi')&&!['content','background-image','font-family'].includes(key))
      value=value.replace(/(-?(?:\d+\.)?\d+)cqi\b/g,'calc($1 * var(--hj-heading-card-unit,1cqi))');
    return key+':'+value+'!important';
  };
  return 'html '+target+'{'+Object.entries(style).map(property).join(';')+'}';
}
const imageUrl = source=>'url('+JSON.stringify(source)+')';
const roleCard = role=>CHAT_CARD+'[is_user="'+(role==='user')+'"]';
const visible = layer=>layer.visible !== false && layer.opacity > 0;
const matchesRole = (layer,role)=>visible(layer) && (layer.scope === 'both' || layer.scope === role);

function extent(value,unit) { return value+unitCss(unit); }

function artBox(layer,footer=false,design) {
  const size = layer.imageSizing;
  if (layer.cover) return {width:'100%',height:'100%',left:'0px',top:'0px'};
  const length = (value,unit)=>design && unit==='px' ? 100*value/design+'cqi' : extent(value,unit);
  const width = length(layer.width,layer.widthUnit);
  const heightValue = layer.kind === 'shape' ? layer.height : size.height;
  const heightUnit = layer.kind === 'shape' ? layer.heightUnit : size.heightUnit;
  const footerBase = typeof footer==='number' ? footer : footer===true ? FOOTER_ART_BASE : undefined;
  const height = footerBase && heightUnit === 'percent' ? px(heightValue*footerBase/100) : length(heightValue,heightUnit);
  const offset=edgeOffsets(layer);
  const x = length(offset.x,layer.offsetUnit);
  const y = footerBase && layer.offsetUnit === 'percent' ? px(offset.y*footerBase/100) : length(offset.y,layer.offsetUnit);
  return {width:size?.lockRatio&&size.driver==='height' ? 'auto' : width,
    height:size?.lockRatio&&size.driver==='width' ? 'auto' : paperHeight(layer,height),[xEdge(layer)]:x,[yEdge(layer)]:y,
    ...size?.lockRatio ? {'aspect-ratio':size.ratio} : {}};
}

// Unit-opacity layers that already have a usable image aspect can share one paint plane.
function canSharePlane(layer) {
  if (layer.rotation || layer.flipX || layer.opacity !== 100) return false;
  if (layer.cover) return true;
  const box = artBox(layer);
  if (layer.offsetUnit==='percent' && !backgroundOffsets(layer,box)) return false;
  return layer.kind === 'shape' || !layer.imageSizing.lockRatio && layer.imageSizing.fit === 'fill';
}

// Coordinates in the editor are percentages of the area, not percentages
// of the free space left around an image in a CSS background.
const token = value=>/^(-?(?:\d+\.?\d*|\.\d+))(px|cqi|%)$/u.exec(value);
const rounded = n=>String(Number(n.toFixed(8)));
function naturalLength(value,other,ratio) {
  if (value!=='auto') return value;
  const length=token(other);
  return length && length[2]!=='%' && ratio ? rounded(Number(length[1])*ratio)+length[2] : '';
}
function backgroundOffset(offset,extent) {
  if (!offset.endsWith('%') || parseFloat(offset)===0) return offset;
  const shift = parseFloat(offset), size = token(extent);
  if (!size) return null;
  const n = Number(size[1]);
  if (size[2]==='%') return n===100 ? null : rounded(shift/(1-n/100))+'%';
  return 'calc('+offset+' + '+rounded(shift*n/100)+size[2]+')';
}
function backgroundOffsets(layer,box) {
  const ratio=layer.imageSizing?.ratio;
  const x=backgroundOffset(box[xEdge(layer)],naturalLength(box.width,box.height,ratio));
  const y=backgroundOffset(box[yEdge(layer)],naturalLength(box.height,box.width,ratio ? 1/ratio : undefined));
  return x!==null && y!==null ? {x,y} : null;
}

function artPlanes(layers) {
  const planes = [];
  for (const layer of layers) {
    const shared = canSharePlane(layer);
    if (shared && planes.at(-1)?.shared) planes.at(-1).layers.push(layer);
    else planes.push({shared,layers:[layer]});
  }
  return planes;
}

async function sources(layers,images,store,region,field,imageSlot) {
  return Promise.all(layers.map(async layer=>layer.kind === 'shape' ? shapeDataUrl(layer) :
    store.image(images[layer.asset],region,'local-image',false,
      {key:imageSlot ? imageSlot(layer.id) : field.replaceAll('.','-')+'-layer-'+layer.id,name:layer.name})));
}

const decorative = {content:'""',display:'block','pointer-events':'none','box-sizing':'border-box'};

function groupedPlane(target,layers,urls,placement,footer,design) {
  return declaration(target,{...decorative,...placement,...groupedBackground(layers,urls,footer,design)});
}

function groupedBackground(layers,urls,footer=false,design) {
  return background(layers.map((layer,index)=>backgroundEntry(layer,urls[index],footer,design)).reverse());
}

function backgroundEntry(layer,url,footer,design) {
  const size = layer.imageSizing, box = artBox(layer,footer,design);
  const offsets = !layer.cover && backgroundOffsets(layer,box);
  if (!layer.cover && !offsets) throw Error('装饰需要单独定位。');
  return {image:imageUrl(url),size:layer.cover ? 'cover' : box.width+' '+box.height,
    position:layer.cover ? size.focalX+'% '+size.focalY+'%' : xEdge(layer)+' '+anchoredBackground(layer.side,offsets.x)+' '+yEdge(layer)+' '+anchoredBackground(layer.vertical,offsets.y)};
}

const background = entries=>({'background-image':entries.map(v=>v.image).join(','),
  'background-size':entries.map(v=>v.size).join(','),'background-position':entries.map(v=>v.position).join(','),
  'background-repeat':'no-repeat',...entries.some(v=>v.extends)&&{
    'background-origin':'content-box','background-clip':entries.map(v=>v.extends?'border-box':'content-box').join(','),
  }});

function independentPlane(target,layer,url,placement,box=artBox(layer),region) {
  const size = layer.imageSizing;
  const fit = layer.kind === 'shape' || size.fit === 'fill' && !layer.cover ? '100% 100%' : layer.cover ? 'cover' : size.fit;
  const focus = size ? size.focalX+'% '+size.focalY+'%' : 'center';
  const {inset,...plane} = placement;
  return declaration(target,{...decorative,...plane,...centeredBox(layer,box,region),
    'background-image':imageUrl(url),'background-size':fit,'background-position':focus,'background-repeat':'no-repeat',
    opacity:layer.opacity/100,transform:artTransform(layer)});
}

const isResponsiveLock = layer=>layer.imageSizing?.lockRatio &&
  (layer.imageSizing.driver==='width' ? layer.widthUnit : layer.imageSizing.heightUnit)==='percent';

function assemblyImage(layer,box,src) {
  const size=layer.imageSizing;
  return {src,box:centeredBox(layer,box),
    fit:layer.kind==='shape' ? 'fill' : layer.cover ? 'cover' : size.fit,
    focus:size ? size.focalX+'% '+size.focalY+'%' : 'center',rotation:layer.rotation,flipX:layer.flipX,opacity:layer.opacity/100};
}

async function packPlanes(layers,images,design,footer=false,preserveImages=false) {
  const planes = [];
  const eligible = new Map();
  for (const layer of layers) {
    const box = artBox(layer,footer,design);
    const src = layer.kind==='shape' ? shapeDataUrl(layer) : images[layer.asset].image;
    const directLink = validImageUrl(src) && !layer.rotation && !layer.flipX && layer.opacity===100 &&
      layer.imageSizing?.lockRatio && layer.imageSizing.fit==='contain' && backgroundOffsets(layer,box);
    const directly=canSharePlane(layer) || !!directLink;
    const canCompose = async ()=>{
      if (layer.kind==='shape') return true;
      if (preserveImages || validImageUrl(src)) return false;
      if (!eligible.has(src)) eligible.set(src,inspectImageBlob(dataUrlToBlob(src)).then(info=>!info.animated).catch(()=>false));
      return await eligible.get(src);
    };
    const envelope = !layer.cover && !directly && layerEnvelope(layer,box);
    const wrapper = envelope && await canCompose() ? await wrappedArtwork(layer,box,envelope,src) : undefined;
    // Keep a true responsive rectangle instead of committing a made-up width at export.
    const composite = !directly && !wrapper && await canCompose();
    const shared = !!wrapper || directly || composite;
    const entry = {layer,wrapper,composite};
    if (shared && planes.at(-1)?.shared) planes.at(-1).entries.push(entry);
    else planes.push({shared,entries:[entry]});
  }
  return planes;
}

// A background stack cannot set opacity per image. Only when we run out
// of hosts, fade eligible linked images towards a transparent gradient.
// It has no intrinsic size, so auto/cover retain the image's proportions.
function compactLinkedPlanes(planes,images) {
  const compact=[];
  for (const plane of planes) {
    const [{layer}]=plane.entries;
    const size=layer.imageSizing;
    const fade=!plane.shared && layer.kind==='image' && layer.opacity<100 &&
      !layer.rotation && !layer.flipX && validImageUrl(images[layer.asset].image) &&
      (layer.cover || ((size.lockRatio ? size.fit==='contain' : size.fit==='fill') &&
        backgroundOffsets(layer,artBox(layer))));
    const shared=plane.shared || !!fade;
    const entries=fade ? [{layer,fade:true}] : plane.entries;
    if (shared && compact.at(-1)?.shared) compact.at(-1).entries.push(...entries);
    else compact.push({shared,entries:[...entries]});
  }
  return compact.length<planes.length ? compact : planes;
}

async function packedBackground(entries,images,store,region,design,field,footer=false,expanded,imageSlot) {
  const paint = [];
  let run=[];
  const flatten=()=>{
    if (!run.length) return;
    const items=run.map(({layer})=>assemblyImage(layer,artBox(layer,footer,design),
      layer.kind==='shape' ? shapeDataUrl(layer) : images[layer.asset].image));
    const svg=assemblyMarkup(items);
    const source=store.derivedArtwork('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg),region,
      run.map(({layer})=>layer.name).join('、').slice(0,120));
    paint.push({size:'100% 100%',position:'left top',image:imageUrl(source)});
    run=[];
  };
  for (const {layer,wrapper,composite,fade} of entries) {
    if (composite) {run.push({layer});continue;}
    flatten();
    if (!wrapper) {
      const [url] = await sources([layer],images,store,region,field,imageSlot);
      const entry=backgroundEntry(layer,url,footer,design);
      if (fade) entry.image='-webkit-cross-fade('+entry.image+',linear-gradient(transparent,transparent),'+rounded(100-layer.opacity)+'%)';
      paint.push({...entry,extends:expanded?.has(layer)});
    } else {
      const source=store.derivedArtwork(wrapper.source,region,layer.name);
      paint.push({size:wrapper.size,position:wrapper.position,image:imageUrl(source)});
    }
  }
  flatten();
  return background(paint.reverse());
}

function needsPackedPlanes(planes,limit) {
  return planes.length > limit || planes.some(plane=>!plane.shared && isResponsiveLock(plane.layers[0]));
}

const sendFill = layer=>layer.kind==='image' && !layer.cover && !layer.imageSizing.lockRatio &&
  layer.imageSizing.fit==='fill' && canSharePlane(layer);
const edgeFraction = {left:0,top:0,center:0.5,right:1,bottom:1};

function sendOutsets(layers) {
  const sides = [[],[],[]];
  const amount = (pct,px,block)=>block
    // A percent block offset is relative to the form's own height; padding uses its width.
    // Use the visible viewport as its upper bound so both the outset and padding remain equal.
    ? 'calc('+rounded(Math.max(0,pct))+'vh + '+rounded(px)+'px)'
    : 'calc('+rounded(pct)+'% + '+rounded(px)+'px)';
  const axis = (offset,offsetUnit,size,sizeUnit,align,block)=>{
    const q=offsetUnit==='percent'?offset:0, x=offsetUnit==='px'?offset:0;
    const r=sizeUnit==='percent'?size:0, w=sizeUnit==='px'?size:0;
    const a=edgeFraction[align],b=1-a;
    return [amount(-q + a*(r-100),-x+a*w,block),amount(q+b*(r-100),x+b*w,block)];
  };
  for (const layer of layers) {
    const [left,right] = axis(layer.x,layer.offsetUnit,layer.width,layer.widthUnit,layer.side,false);
    const [top] = axis(layer.y,layer.offsetUnit,layer.imageSizing.height,layer.imageSizing.heightUnit,layer.vertical,true);
    sides[0].push(top);sides[1].push(right);sides[2].push(left);
  }
  const [top,right,left] = sides.map(values=>'max(0px,'+values.join(',')+')');
  // The native composer ends at the chat viewport's bottom edge. An outward
  // bottom inset would add a scrollbar to the surrounding chat shell.
  return [top,right,'0px',left];
}

// A normal Markdown paragraph needs no anchors. Its absolutely positioned
// pseudos use the reasoning body as their containing block, including the
// body's own clipping and scrolling. For plain text, borrow the open details
// instead, and account for the difference between its anchor's border box
// and the original padding box (stock SillyTavern has a 2px left border).
function reasoningExtraHost(target,body,stack) {
  const details=target.slice(0,-' > .mes_reasoning'.length)+':not(:has(> .reasoning_edit_textarea))';
  const paragraph=' > p:first-child:not([hidden],[style],[class])';
  const fallback=details+':not(:has(> .mes_reasoning'+paragraph+'))'+
    (stack?':not(:has(> .mes_reasoning > '+stack+'))':'');
  const anchor='--hj-reasoning-art';
  const margin=body?.borderWidth!==undefined ? px(body.borderWidth) : body?.borderStyle ? '3px 3px 3px 2px' : '0 0 0 2px';
  const prepare=[declaration(details,{'anchor-scope':anchor}),declaration(target,{'anchor-name':anchor})];
  for (const suffix of ['::before','::after']) {
    prepare.push(declaration(fallback+suffix,{'position-anchor':anchor,'position-area':'center',margin}));
    prepare.push('@supports not ((position-area:center) and (anchor-scope:'+anchor+')){'+
      declaration(fallback+suffix,{visibility:'hidden'})+'}');
  }
  return {selector:':is('+target+(stack?':not(:has(> '+stack+'))':'')+paragraph+','+fallback+')',z:[3,4],prepare};
}

async function paintPlanes(layers,images,target,store,region,warn,field,{expandSendArt=false,extraHost,thought}={}) {
  const slots=[];
  const native = artPlanes(layers);
  const packed = needsPackedPlanes(native,2);
  let planes = packed ? await packPlanes(layers,images) :
    native.map(({shared,layers:items})=>({shared,entries:items.map(layer=>({layer}))}));
  if (planes.length>2) planes=compactLinkedPlanes(planes,images);
  const reasoning=field.startsWith('reasoningArt.');
  const capacity=reasoning ? 4 : !extraHost ? 2 : extraHost.afterOnly ? 3 : 4;
  // Switch the whole affected stack atomically. In particular an extra
  // element cannot be ordered after its own parent's ::after at equal z.
  const companion=planes.length>capacity || (reasoning && planes.length>2);
  const key=field.replace('.','-');
  const marker='span[data-huijing-art-stack="'+key+'"]';
  const stack=target+' > '+marker;
  const fallback=companion ? target+':not(:has(> '+marker+'))' : target;
  slots.push({pseudo:fallback+'::before',z:1},{pseudo:fallback+'::after',z:2});
  const setup=[];
  if(companion){
    setup.push(':root{'+chatCount(key)+':'+planes.length+';}',
      declaration(stack,{display:'block',position:'absolute',inset:0,margin:0,padding:0,border:0,
        'pointer-events':'none','user-select':'none','z-index':2}));
    // Appending a paint stack changes which child matches Tavern's last-child
    // rule. Preserve the original paragraph spacing without overriding inline
    // margins or the author's !important text styles.
    if(reasoning)setup.push('.mes_reasoning > *:has(+ '+marker+'){margin-bottom:0}');
    const missing=planes.slice(capacity).flatMap(p=>p.entries.map(e=>e.layer.name));
    if(missing.length)warn(field,region+' · '+missing.join('、'),
      '这些装饰需要支持多图的绘境插件。','companion');
  }
  if(reasoning && planes.length>2)extraHost=reasoningExtraHost(target,thought,companion&&marker);
  if (planes.length>slots.length && extraHost) {
    const {selector,z,prepare=[],between=false,afterOnly=false}=extraHost;
    const host=reasoning ? selector : selector.replace(target,fallback);
    const extra=['::before','::after'].slice(afterOnly?1:0).map((suffix,i)=>({pseudo:host+suffix,z:z[i]}));
    if (between) slots.splice(1,0,...extra);
    else slots.push(...extra);
    setup.push(...prepare);
  }
  const result = [];
  for (const [index,plane] of planes.entries()) {
    const [first] = plane.entries;
    const placement = {position:'absolute',inset:'0'};
    let draw;
    if (plane.shared) {
      const extended = expandSendArt ? plane.entries.filter(entry=>!entry.wrapper && !entry.composite && sendFill(entry.layer)).map(entry=>entry.layer) : [];
      const outset = extended.length ? sendOutsets(extended) : [];
      const pad = outset.length ? {inset:outset.map(x=>'calc(-1 * '+x+')').join(' '),padding:outset.join(' ')} : {};
      const background=await packedBackground(plane.entries,images,store,region,undefined,field,false,extended.length?new Set(extended):undefined);
      draw=(selector,z)=>declaration(selector,{...decorative,...placement,...pad,...background,'z-index':z});
    } else {
      const [url] = await sources([first.layer],images,store,region,field);
      draw=(selector,z)=>independentPlane(selector,first.layer,url,{...placement,'z-index':z});
    }
    const slot=slots[index];
    if(slot)result.push(draw(slot.pseudo,slot.z));
    if(companion)result.push(draw(stack+' > span[data-huijing-art-plane="'+index+'"]',index+1));
  }
  return {css:[...setup,...result].join('\n'),used:Math.min(planes.length,slots.length)};
}

function footerHeight(layers,minimum) {
  return Math.max(minimum??0,...layers.map(layer=>{
    const {top,height} = artBox(layer,minimum??true);
    const drawn = height==='auto' ? layer.width/layer.imageSizing.ratio : parseFloat(height);
    return parseFloat(top)+drawn;
  }));
}

// The first companion in a multi-panel tail clears the reserved body/art
// tracks; the remaining companions flow into subsequent rows in DOM order.
function footerCompanionRows(root,firstRow) {
  const tail=root+' > '+nativeTail;
  const multi=root+':has(> '+lantaiTail+' ~ '+lantaiTail+')';
  return [
    declaration(tail,{'grid-row':firstRow,'grid-column':1}),
    declaration(multi+' > '+nativeTail,{'grid-row':'auto',order:91}),
    declaration(multi+' > '+nativeTail+':not('+nativeTail+' ~ '+nativeTail+')',{'grid-row':'span '+firstRow}),
  ];
}

const footerHosts = ['.mes_media_wrapper','.mes_file_wrapper','.mes_bias'];
const MAX_FOOTER_WORDS = 2 * footerHosts.length;

async function complexFooter(block,layers,words,images,store,values,warn,role,label) {
  const minimum=values.cardLayout?.footerHeight;
  const output=[], field='footerArt.'+role, tail='消息底部装饰';
  const planes=await packPlanes(layers,images,undefined,'viewport');
  const supported=planes.filter(plane=>plane.shared).flatMap(plane=>plane.entries);
  const omitted=planes.filter(plane=>!plane.shared).flatMap(plane=>plane.entries).map(({layer})=>layer.name);
  if (omitted.length) warn(field,label+tail+' · '+omitted.join('、'),'这组装饰的尺寸随区域变化或素材无法预绘制，未全部带入。','omitted');
  const paint=supported.length ? await packedBackground(supported,images,store,label+tail,undefined,field,'viewport') : {};
  // A completed message provides up to three empty native placeholders. Reuse
  // only empty nodes and recompute the available slots through CSS as media arrives.
  const wordStyles=await Promise.all(words.map(async word=>{
    const item={...FOOTER_TEXT_DEFAULTS,...word};
    const font=item.fontSource==='library' && item.font;
    if (font) await store.fontFace(font,fontFamily(font),values.fontRefs,label+tail);
    return {item,sizing:Object.fromEntries(footerTextCss(word).split(';').map(entry=>{
      const colon=entry.indexOf(':');return [entry.slice(0,colon),entry.slice(colon+1)];
    }))};
  }));
  if (words.length>1)
    warn('footerText.'+role+'.availableRows',label+'消息底部的装饰文字','没有媒体或附件占位的普通消息最多保留六段；原生节点不足时会减少可摆放的段数。','conditional');
  const fallbackRows=[];
  for(const row of wordStyles){
    const {item}=row, previous=fallbackRows.at(-1);
    const key=!item.firstIndent&&!item.gapBefore&&!hasTextBox(item)&&item.y===0&&item.x===0&&item.scaleX===1&&item.widthMode==='full'&&item.content===item.content.trim()?footerTextCss(item):null;
    if(key!==null&&previous?.key===key)previous.item.content+='\n'+item.content;
    else fallbackRows.push({...row,item:{...item},key});
  }
  const dynamicHeight=supported.some(({layer})=>isResponsiveLock(layer));
  const occupiedHeight=({layer,wrapper})=>{
    if (layer.cover) return px(minimum??FOOTER_ART_BASE);
    const box=artBox(layer,minimum??true);
    const size=wrapper ? wrapper.size.split(' ').at(-1) : box.height==='auto' ?
      layer.widthUnit==='percent' ? layer.width/layer.imageSizing.ratio+'cqi' : px(layer.width/layer.imageSizing.ratio) : box.height;
    const top=Math.max(0,parseFloat(box.top ?? box.bottom) || 0);
    return 'calc('+size+' + '+px(top)+')';
  };
  // The preview uses 96px as a positioning surface, not a minimum for top-aligned rules.
  const needsSurface=supported.some(({layer:l})=>l.cover||l.vertical!=="top"||l.offsetUnit==="percent"&&l.y!==0||l.heightUnit==="percent");
  const minArtHeight=supported.length?'max('+px(minimum??(needsSurface?FOOTER_ART_BASE:0))+', '+supported.map(occupiedHeight).join(', ')+')':px(minimum??0);
  const gap='calc(12px + var(--huijing-theme-controls-space,0px))';
  if(wordStyles.length) {
    const marker='[data-huijing-footer-host]', hostSelector=' > '+marker+(words.some(needsFooterRich)?':not([data-huijing-footer-rich])':''), joined=block+':has(>'+marker+')', row=100;
    output.push(declaration(block,{'--huijing-footer-row-count':wordStyles.length}),
      declaration(joined,{display:'grid','grid-template-columns':'minmax(0,1fr)',...dynamicHeight&&{'container-type':'inline-size'}}),
      declaration(joined+hostSelector,{display:'contents'}),
      ...footerCompanionRows(joined,row+wordStyles.length+1),
      declaration(joined+'::after',{...decorative,...paint,position:'relative','grid-row':row+' / span '+wordStyles.length,'grid-column':1,
        'min-block-size':minArtHeight,'margin-block-start':gap,'z-index':0}));
    for (const [i,{item,sizing}] of wordStyles.entries())
      output.push(declaration(joined+hostSelector+' > :nth-child('+(i+1)+')::before',{...decorative,...sizing,
        content:themeCssString(item.content)+' / ""',position:'relative','grid-column':1,'grid-row':row+i,'z-index':1,'min-width':'0',
        'white-space':'pre-wrap','overflow-wrap':'anywhere','transform-origin':'left top',...(i===0?{'margin-block-start':gap}:{}),'margin-block-end':px(Math.max(0,item.y))}),
      declaration(joined+hostSelector+' > :nth-child('+(i+1)+')',{display:'contents'}));
  }
  // Only text uses empty native hosts. A background alone always has
  // the same grid, independent of the attachment and bias contents.
  const hosts=wordStyles.length ? footerHosts : [];
  for (let mask=0;mask<(1<<hosts.length);mask++) {
    const active=hosts.filter((_,i)=>mask & (1<<i));
    const ready=hosts.map((host,i)=>mask & (1<<i) ? ':has(> '+host+':empty)' : ':not(:has(> '+host+':empty))').join('');
    const root=block+':not(:has(>[data-huijing-footer-host]))'+ready;
    const slots=active.flatMap(host=>['::before','::after'].map(p=>root+' > '+host+':empty'+p));
    const rows=wordStyles.length>slots.length?fallbackRows:wordStyles;
    const count=Math.min(rows.length,MAX_FOOTER_WORDS,slots.length);
    const useFallback=!count && rows.length;
    if (!supported.length && !count && !useFallback) continue;
    const row=100;
    output.push(declaration(root,{display:'grid','grid-template-columns':'minmax(0,1fr)',...dynamicHeight && {'container-type':'inline-size'}}),
      ...footerCompanionRows(root,row+Math.max(1,count)+1));
    const backdrop=root+'::after';
    const backdropStyle={...decorative,...paint,position:'relative','grid-row':row+' / span '+Math.max(1,count),'grid-column':1,
      'min-block-size':minArtHeight,'margin-block-start':gap,'z-index':0};
    if (useFallback) {
      const {item,sizing}=rows[0];
      Object.assign(backdropStyle,sizing,{content:themeCssString(item.content)+' / ""','white-space':'pre-wrap','overflow-wrap':'anywhere'});
    }
    output.push(declaration(backdrop,backdropStyle));
    for (const host of active.slice(0,Math.ceil(count/2)))
      output.push(declaration(root+' > '+host+':empty',{display:'contents'}));
    for (let i=0;i<count;i++) {
      const {item,sizing}=rows[i];
      output.push(declaration(slots[i],{...decorative,...sizing,content:themeCssString(item.content)+' / ""',position:'relative',
        'grid-column':1,'grid-row':row+i,'z-index':1,'min-width':'0','white-space':'pre-wrap','overflow-wrap':'anywhere','transform-origin':'left top',
        ...(i===0?{'margin-block-start':gap}:{}),
        'margin-block-end':px(Math.max(0,item.y))}));
    }
  }
  return output;
}

export const staticArtFields = ['sendArt','cardArt','reasoningArt','footerArt','footerText','pageHeadContent','avatarDecor','avatarDecorAssets'];

const headingText = {'white-space':'pre-wrap','overflow-wrap':'anywhere',overflow:'hidden'};

async function headWordStyle(word,store,refs,region) {
  const {font,align,color,size,weight,lineHeight,scaleX}=word;
  const family = fontFamily(font);
  if (family) await store.fontFace(font,family,refs,region);
  return {...headingText,...decorationCss(word),'font-size':px(size),'line-height':lineHeight,'font-weight':weight,'text-align':align,
    ...(color ? {color} : {}),...(family ? {'font-family':themeCssString(family)+',var(--mainFontFamily,sans-serif)'} : {}),
    ...(scaleX !== undefined && scaleX!==1 ? {scale:scaleX+' 1','transform-origin':'left top'} : {})};
}

// Anchor to the actual ::before surface. Without anchors the stock welcome
// panel has a 10px inset on each side (native/css/welcome.css).
function homeWordPosition(word,anchored,height) {
  const {left,edge,limit,translate,origin}=homeWordBox(word);
  const start=anchored?'anchor(left)':'10px',span=anchored?'anchor-size(width)':'(100% - 20px)';
  const boxed=hasTextBox(word),width='calc('+span+' * '+limit+')';
  // Bare captions own a known fraction of the row. Clip the translated,
  // scaled text in its local coordinates, without changing line wrapping.
  // A fitted plate instead measures the distance to the panel edge in cqi.
  function clipSide(fraction,room) {
    const distance=room/word.scaleX;
    if(fraction*limit<=distance)return '0px';
    if(boxed)return 'max(0px, '+fraction*100+'% - '+rounded(100*distance)+'cqi)';
    return limit ? rounded(100*(fraction-distance/limit))+'%' : '100%';
  }
  const clip=[px(Math.max(0,-word.y)),clipSide(1-edge,1-left),
    'max(0px, 100% - '+px(height-word.y)+')',clipSide(edge,left)];
  const offset=boxed ? left : left-edge*limit;
  return {left:'calc('+start+' + '+span+' * '+rounded(offset)+')',
    width:boxed?'max-content':width,'max-width':width,...boxed && {translate},
    'transform-origin':origin,'clip-path':'inset('+clip.join(' ')+')'};
}

function layeredFallbackHeading(node,first,title) {
  if (title || !first) return '';
  const anchor='--huijing-theme-layered-page';
  return '@supports (anchor-scope:'+anchor+') and (top:anchor(top)){'+
    declaration(node,{content:'""',padding:0,scale:'none'})+'}';
}

async function layeredPageCss({page,root,anchorNode,layers,height,basePaint,images,store,values,field,name,warn}) {
  const pinned=page==='characters'&&root.endsWith(' > #rm_PinAndTabs');
  const runs=orderedLayerRuns(layers), slots=pageHostSlots(root,page), anchor='--huijing-theme-layered-page';
  const owner=pinned?root.slice(0,-' > #rm_PinAndTabs'.length):root;
  const head='120';
  const css=[declaration(owner,{...page==='home'?{position:'relative'}:{},'anchor-scope':anchor}),
    declaration(anchorNode,{'background-image':'none',...basePaint,'anchor-name':anchor})];
  if (page==='home') css.push(declaration(root+' > .welcomeHeaderTitle',{position:'relative','z-index':head}));
  const supplement=[];
  let extra=0;
  const takeExtra=names=>{
    supplement.push(...names);
    return root+' > ['+HEAD_SLOT+'="'+(extra++)+'"]';
  };
  const bounds='anchor(top) anchor(right) anchor(bottom) anchor(left)';
  for (const run of runs) {
    const place={position:'absolute','position-anchor':anchor,inset:'auto','z-index':2+run.index,margin:0};
    if (run.word) {
      const slot=slots.shift()??takeExtra([run.word.text.slice(0,24)])+'::before';
      const word=run.word;
      const typography=await headWordStyle({...word,font:word.fontSource==='library' ? word.font : undefined},store,values.fontRefs,name+'装饰文字');
      css.push(declaration(slot,{...decorative,...typography,...place,content:themeCssString(word.text)+' / ""',
        'white-space':'pre-wrap','overflow-wrap':'anywhere',
        top:'calc(anchor(top) + '+px(word.y)+')',
        left:'calc(anchor(left) + anchor-size(width) * '+word.x/100+')',
        width:word.widthMode==='percent' ? 'calc(anchor-size(width) * '+word.width/100+')' : 'auto','max-width':'anchor-size(width,100%)',
        ...page==='home' && word.widthMode==='auto' && homeWordPosition(word,true,height)}));
      continue;
    }
    const groups=await packPlanes(run.art,images,undefined);
    for(const {shared,entries} of groups){
      const layer=entries[0].layer;
      const position={...place,inset:bounds,'z-index':2+layers.indexOf(layer)};
      if(shared){
        const slot=slots.shift()??takeExtra(entries.map(({layer})=>layer.name))+'::before';
        css.push(declaration(slot,{...decorative,...position,
          ...await packedBackground(entries,images,store,name,undefined,field)}));
      }else{
        // A live external image with its own rotation/fit needs two boxes.
        // Use the generated parent for the page clip, keep the URL editable.
        const box=takeExtra([layer.name]);
        const [url]=await sources([layer],images,store,name,field);
        css.push(declaration(box,{...position,display:'block',overflow:'clip','pointer-events':'none'}),
          independentPlane(box+'::before',layer,url,{position:'absolute'}));
      }
    }
  }
  let manifest='';
  if(extra){
    const key=pinned?pinnedCharacters:page;
    manifest=':root{'+headCount(key)+':'+extra+';}';
    warn(field+'.extraLayers',name+' · '+supplement.join('、'),
      '这些图层需要独立定位。只导入主题时不会显示，配套绘境插件可补齐。','companion');
  }
  warn(field+'.layerBrowser',name+'的图文叠放',
    '支持 CSS 锚点的浏览器保留独立的图文顺序；个别酒馆页面中的原生布局变化可能减少可绘制位置。','conditional');
  return manifest+'@supports (anchor-scope:'+anchor+') and (top:anchor(top)){'+css.join('\n')+'}';
}

export async function staticPageHeads(values,store,warn) {
  const content = values.pageHeadContent;
  const css = [], replacement = new Set();
  for (const [page,entry] of Object.entries(content?.pages ?? {})) {
    const name = (TAVERN_PAGES[page]?.name ?? '首页')+'顶部区域';
    const field = 'pageHeadContent.'+page;
    const title = pageWorkshopTitle(entry,page,values);
    const image = entry.image?.visible!==false && entry.image;
    const layers = (entry.layers ?? []).filter(layer=>layer.kind==='text' ? layer.visible!==false && layer.text.trim() : visible(layer));
    if (!image && !title && !layers.length && !entry.geometry?.reserve) continue;
    const words = layers.filter(layer=>layer.kind==='text');
    const paintEntries=(await packPlanes(layers.filter(layer=>layer.kind!=='text'),content.images,undefined))
      .filter(plane=>plane.shared).flatMap(plane=>plane.entries);
    const firstWordIndex=layers.findIndex(layer=>layer.kind==='text');
    const front=firstWordIndex>=0 && !title && words.length===1 ?
      paintEntries.filter(({layer})=>layers.indexOf(layer)>firstWordIndex) : [];
    const artworks=front.length ? paintEntries.filter(item=>!front.includes(item)) : paintEntries;
    const draftWords=words.slice(0,title || front.length ? 1 : 2);
    const independent=paintEntries.length+words.length!==layers.length;
    // Padding alone cannot move independently aligned text by x, and scaling
    // the whole surface would also scale the background artwork.
    const lead=words[0];
    const separate=page==='home' && lead?.widthMode==='auto' &&
      (lead.scaleX!==1 || lead.y<0 || lead.x<0 || lead.x>0 && lead.align!=='left');
    const expanded=independent || !title && (separate || hasTextBox(lead ?? {})) && (words.length>1 || front.length>0) || words.length>=2 && layers.slice(firstWordIndex+1).some(layer=>layer.kind!=='text') ||
      words.length>(title?1:2);
    const misplaced=firstWordIndex>=0 && !front.length && paintEntries.some(({layer})=>layers.indexOf(layer)>firstWordIndex);
    if (!expanded && (paintEntries.length+words.length!==layers.length || draftWords.length!==words.length || misplaced))
      warn(field+'.layers',name+'的部分图层','已保留可独立绘制的图文，过多交错层或随容器变形的图层仍可能简化。');
    if (!image && !title && !layers.length && !entry.geometry?.reserve) continue;
    // Preserve CSS-only rendering when the plugin is absent or its content is invalid.
    const rich=words.some(layer=>layer.inlineTitle||layer.scriptMarkup||layer.paragraphGap!==undefined);
    const target = PAGE_HEAD_HOSTS[page]+(rich?':not(:where(:has(> [data-huijing-v2-page-head])))':'');
    const pin = page==='characters' && values.pageToolbars?.characterTop!=='art' ? target+' > #rm_PinAndTabs' : '';
    const geometry = entry.geometry;
    const height=geometry?.height ?? PAGE_HEAD_IMAGE_PX;
    if(page==='home' && words.some(word=>word.widthMode==='auto' && hasTextBox(word)))
      css.push(declaration(target,{'container-type':'inline-size'}));
    const side = 'min('+px(geometry?.side ?? 0)+',max(0px,50% - 16px))';
    const top = px(geometry?.top ?? 0);
    const style = {...decorative,'inline-size':'calc(100% - '+side+' * 2)','margin-inline':'auto','margin-block-start':top,'margin-block-end':px(geometry?.bottom??0),
      'grid-column':'1 / -1','flex':'0 0 auto',overflow:'hidden'};
    const url = image && await store.image(content.images[image.asset],name,'local-image',false,{key:'page-head-'+page+'-primary',name:'顶部主图'});
    if (url && entry.titleDisplay==='image' && canReplaceNativePageTitle(page)) replacement.add(page);
    if (url || paintEntries.length) {
      const main = url && {image:imageUrl(url),size:image.fit ?? 'cover',position:(image.x ?? 50)+'% '+(image.y ?? 50)+'%'};
      const paint = paintEntries.length ? await packedBackground(paintEntries,content.images,store,name,undefined,field) : {};
      if (main) {
        const base = background([main]);
        for (const key of Object.keys(base)) paint[key] = paint[key] ? paint[key]+','+base[key] : base[key];
      }
      Object.assign(style,paint);
    }
    const fixed = layers.length || draftWords.length || geometry?.mode==='fixed' || url && geometry?.mode!=='ratio';
    if (fixed) style['block-size'] = px(height);
    else if (url && geometry?.mode==='ratio') {
      const asset = content.images[image.asset];
      if (validImageUrl(asset.image)) {
        if (asset.ratio) style['aspect-ratio'] = String(asset.ratio);
        else { style['block-size'] = px(PAGE_HEAD_IMAGE_PX); warn(field+'.imageRatio',name,'链接主图没有保存原图比例；重新选择同一图片后可保留等比高度。','fallback'); }
      } else {
        const {width,height} = await inspectImageBlob(dataUrlToBlob(asset.image));
        style['aspect-ratio'] = width+' / '+height;
      }
    }
    if (page==='home' && entry.placement?.mode==='overlay') {
      css.push(declaration(target,{display:'grid','grid-template-columns':'minmax(0,1fr)'}),
        declaration(target+' > .welcomeHeaderTitle',{'grid-row':1,'grid-column':1,position:'relative','align-self':'start','z-index':2}));
      Object.assign(style,{'grid-row':1,'grid-column':1,'z-index':0});
    }
    // Only the two-slot fallback can change order. Keep scale off ::before,
    // which also paints the images. Anchored layers retain the original order.
    if(!title && separate && lead.scaleX!==1 && draftWords[1]?.scaleX===1 && !hasTextBox(draftWords[1]))
      draftWords.reverse();
    const first = !title && !hasTextBox(draftWords[0] ?? {}) && (!separate || draftWords.length>1) && draftWords.shift();
    if (title) {
      Object.assign(style,await headWordStyle({font:headContentFont(title),align:title.align ?? 'left',color:title.color,
        size:title.size ?? 22,weight:title.weight ?? 400,lineHeight:title.lineHeight ?? 1.35},store,values.fontRefs,name+'标题'),
        {content:themeCssString(title.text),padding:'8px 12px',display:'flex','align-items':'safe center',
          'justify-content':{left:'start',center:'center',right:'end'}[title.align ?? 'left'],
          ...(title.letterSpacing!==undefined ? {'letter-spacing':px(title.letterSpacing)} : {})});
      if (canReplaceNativePageTitle(page) && entry.titleDisplay==='new') replacement.add(page);
    } else if (first) {
      // In the no-anchor fallback two captions share the surface and ::after.
      // Insetting just one side by 2x moves the center of the row by x.
      const pad=separate && first.widthMode==='auto' && first.align==='center' ? 2*first.x : first.x;
      Object.assign(style,await headWordStyle({...first,font:first.fontSource==='library' ? first.font : undefined},store,values.fontRefs,name+'装饰文字'),
        {content:themeCssString(first.text),'padding-block-start':px(Math.max(0,first.y)),
          'padding-inline-start':Math.max(0,pad)+'%',
          'padding-inline-end':Math.max(0,100-pad-(first.widthMode==='percent' ? first.width : 100))+'%',
          ...separate && {scale:'none'}});
    }
    css.push(declaration(pin ? pin+'::after' : target+'::before',pin ? {...style,order:99,'flex-basis':'100%'} : style));
    // In the exported CSS, the decorative surface is a pseudo-element. Anchor the plugin's
    // real player to the same box; unsupported browsers retain its existing separate row.
    if (values.music?.place==='head:'+page && values.music.headLayout==='overlay' && !values.music.hidden) {
      const name='--huijing-page-head-player-anchor', align=values.music.align ?? 'center';
      const width=Number.isFinite(values.music.width) ? Math.max(50,Math.min(100,values.music.width))/100 : 1;
      // If an enhanced header is mounted, let actual in-flow player height
      // (including its margins) set the minimum, even on older companion builds.
      css.push(declaration(PAGE_HEAD_HOSTS[page]+' [data-huijing-v2-page-head-surface]:has(> [data-huijing-head-music-shared])',{'min-height':'min-content'}));
      if(page==='home'){
        // A grid row grows to the larger of the two items. Keep the original
        // pseudo-element height and artwork coordinates without a player.
        const grid=target+':has(> [data-huijing-head-music-static])';
        css.push(declaration(target,{'--huijing-page-head-music-overlay':'1'}),
          declaration(grid,{display:'grid','grid-template-columns':'minmax(0,1fr)','align-content':'start'}),
          declaration(grid+'::before',{'grid-row':1,'align-self':'start'}),
          declaration(grid+' > [data-huijing-head-music-static]',{
            position:'relative','grid-area':'1 / 1','align-self':'start','justify-self':{left:'start',center:'center',right:'end'}[align],
            width:'min(calc((100% - 2 * '+side+') * '+width+'),480px)',
            'margin-inline':align==='center'?'0':side,'margin-block':'calc('+top+' + 8px) '+px((geometry?.bottom??0)+8),
            'z-index':3,'pointer-events':'none'
          }));
      }else css.push('@supports (anchor-name:'+name+') and (top:anchor(top)) and (width:anchor-size(width)){'+
        declaration(target,{'--huijing-page-head-music-overlay':'1','anchor-scope':name})+
        declaration(pin ? pin+'::after' : target+'::before',{'anchor-name':name,'min-block-size':'var(--huijing-head-player-height,0px)'})+
        declaration(target+' > [data-huijing-head-music-static]',{
          position:'absolute','position-anchor':name,top:'calc(anchor(top) + 8px)',
          left:'anchor('+align+')',width:'min(calc(anchor-size(width) * '+width+'),480px)',margin:'0',
          transform:align==='center'?'translateX(-50%)':align==='right'?'translateX(-100%)':'none','z-index':3,'pointer-events':'none',
        })+'}');
    }
    if (expanded) {
      const root=pin || target, anchorNode=pin ? pin+'::after' : target+'::before';
      const basePaint=url ? background([{image:imageUrl(url),size:image.fit ?? 'cover',position:(image.x ?? 50)+'% '+(image.y ?? 50)+'%'}]) : {};
      css.push(layeredFallbackHeading(anchorNode,first,title));
      css.push(await layeredPageCss({page,root,anchorNode,layers,height,basePaint,images:content.images,store,values,field,name,warn}));
      if(page!=='home'||!draftWords.length||!separate && draftWords[0].widthMode!=='auto') continue;
      draftWords.length=1;
    }
    if (!expanded && front.length) {
      const frontPaint=await packedBackground(front,content.images,store,name,undefined,field);
      const lower=artworks.length ? await packedBackground(artworks,content.images,store,name,undefined,field) : {};
      if (url) {
        const main=background([{image:imageUrl(url),size:image.fit ?? 'cover',position:(image.x ?? 50)+'% '+(image.y ?? 50)+'%'}]);
        for (const key of Object.keys(main)) lower[key]=lower[key] ? lower[key]+','+main[key] : main[key];
      }
      const base=pin || target, anchor='--huijing-theme-page-head-layer';
      css.push('@supports (anchor-scope: '+anchor+') and (top:anchor(top)){'+
        declaration(base,{...pin ? {position:'relative'} : {},'anchor-scope':anchor})+
        declaration(base+(pin?'::after':'::before'),{'background-image':'none',...lower,'anchor-name':anchor})+
        declaration(base+(pin?'::before':'::after'),{...decorative,...frontPaint,position:'absolute','position-anchor':anchor,
          inset:'anchor(top) anchor(right) anchor(bottom) anchor(left)','z-index':1})+'}');
      warn(field+'.frontLayerBrowser',name+'图文叠放','支持 CSS 锚点的浏览器会保留排在装饰文字前面的图片。','conditional');
    }
    for (const word of draftWords) {
      if (pin) {
        const anchor = '--huijing-theme-character-head';
        const wordStyle = await headWordStyle({...word,font:word.fontSource==='library' ? word.font : undefined},store,values.fontRefs,name+'装饰文字');
        css.push('@supports (anchor-scope: '+anchor+') and (top: anchor(top)){'+
          declaration(pin,{position:'relative','anchor-scope':anchor})+
          declaration(pin+'::after',{'anchor-name':anchor})+
          declaration(pin+'::before',{...decorative,...wordStyle,content:themeCssString(word.text)+' / ""',position:'absolute',
            'position-anchor':anchor,top:'calc(anchor(top) + '+px(word.y)+')',
            left:'calc(anchor(left) + anchor-size(width) * '+word.x/100+')',
            width:word.widthMode==='percent' ? 'calc(anchor-size(width) * '+word.width/100+')' : 'auto',
            'max-width':'anchor-size(width,100%)','z-index':2})+'}');
        warn(field+'.extraText',name+'的第二段装饰文字','支持 CSS 锚点的浏览器保留第二行装饰文字。','conditional');
        continue;
      }
      const wordStyle = await headWordStyle({...word,font:word.fontSource==='library' ? word.font : undefined},store,values.fontRefs,name+'装饰文字');
      const homeAuto=page==='home' && word.widthMode==='auto';
      const fallback=(homeAuto ? declaration(target,{position:'relative'}) : '')+
        declaration(target+'::after',{...decorative,...wordStyle,content:themeCssString(word.text),
        position:'absolute',inset:'auto',top:'calc('+top+' + '+px(word.y)+')',left:'calc('+side+' + '+word.x+'%)',
        width:word.widthMode==='percent' ? word.width+'%' : 'auto','max-width':'100%','z-index':2,
        ...homeAuto && {top:px(word.y+10),...homeWordPosition(word,false,height)}});
      if(expanded){
        css.push('@supports not ((anchor-scope:--huijing-theme-layered-page) and (top:anchor(top))){'+fallback+'}');
        continue;
      }
      css.push(fallback);
      // Position a second caption against the actual inset surface, not the
      // drawer's padding box. Retain the preceding fallback for older engines.
      if(page!=='home'||homeAuto){
        const anchor='--huijing-page-caption';
        css.push('@supports (anchor-scope: '+anchor+') and (top:anchor(top)){'+
          declaration(target,{'anchor-scope':anchor})+
          declaration(target+'::before',{'anchor-name':anchor})+
          declaration(target+'::after',{'position-anchor':anchor,top:'calc(anchor(top) + '+px(word.y)+')',
            left:'calc(anchor(left) + anchor-size(width) * '+word.x/100+')',
            width:word.widthMode==='percent'?'calc(anchor-size(width) * '+word.width/100+')':'auto',
            'max-width':'anchor-size(width,100%)',...homeAuto && homeWordPosition(word,true,height)})+'}');
      }
    }
  }
  return {css:css.join('\n'),replacement};
}

function canPairWord(word,art,area){
  return !hasTextBox(word)&&(!word.scaleX||word.scaleX===1)&&(!word.align||word.align==='left')&&
    word.widthMode!=='custom'&&word.x>=0&&word.x<100&&word.y>=0&&word.y<(area??0)&&
    art.every(layer=>!layer.extendToBody&&!layer.cover&&layer.side==='left'&&layer.vertical==='top'&&
      layer.offsetUnit==='px'&&layer.widthUnit==='px'&&(layer.imageSizing??layer).heightUnit==='px');
}

function portraitSideTaken(photo,index){
  const frame=photo?.framing,fill=photo?.display==='fill';
  return index===0 ? fill && frame?.transition?.enabled : !!frame?.frame && frame.frame!=='none' ||
    !fill && photo?.border!==false && !!frame;
}

function portraitBackground(portrait,index,paint){
  return [declaration(portrait,{position:'relative',isolation:'isolate'}),
    declaration(portrait+' > img',{position:'relative','z-index':0}),
    declaration(portrait+(index===0?'::before':'::after'),{...decorative,...outerPaint(paint),position:'absolute',inset:'0','z-index':index===0?-1:1})];
}

// Workbench order is back to front, including the actual photo. Allocate
// full-area backgrounds in consecutive runs so unrelated layers cannot be
// hoisted across either a text layer or the photo.
async function orderedAvatarArtCss(values,store,warn,role,reserved,footerOwnsHosts) {
  const scale=values.avatarScale, design=scale?.width;
  const decor=scale?.working.avatarDecor ?? values.avatarDecor;
  const photo=avatarScopedValue(scale?.working.avatarPhoto ?? values.avatarPhoto,role);
  const metadata=scale?.working.metadata ?? values.metadata;
  const label=(role==='ai'?'AI':'用户')+'头像区';
  const caption=metadataCaption(metadataArrangement(metadata,role),decor.text,role);
  const plan=avatarPaintPlan(decor,role);
  const {layers,ranks}=plan;
  const root='body:not(.documentstyle,.hideChatAvatars) '+roleCard(role)+':not(.selected):has(> .mesAvatarWrapper > .avatar > img)';
  const block=root+' > .mes_block', heading=block+' > .ch_name';
  const wrapper=root+' > .mesAvatarWrapper', portrait=wrapper+' > .avatar';
  const row=heading+' > .flex1 > .alignItemsBaseline';
  const {avatarHeading:head,avatarWrapper:edge}=messageAnchors;
  const anchors=messageAnchorScope+', --hj-ordered-header-body, --hj-ordered-portrait';
  const photos=layers.find(layer=>layer.kind==='photo');
  const z=index=>String(6+index);
  const high=z(decor.stack.order.length+1);
  const length=value=>design ? 100*value/design+'cqi' : px(value);
  const insets=avatarPaintInsets(values), top=insets.top;
  const avatarArea=avatarScopedValue(scale?.working.avatarArea??values.avatarArea,role);
  const localWrapper=photo?.display!=='fill'&&hasExplicitAvatarGeometry(photo)&&values.bodyText?.flow==='wide';
  const localHeight='max(100%,anchor-size('+head+' height,'+(avatarArea===undefined?'0px':length(avatarArea))+'))';
  const left=values.messageGrid?insets.left:'calc((100% - 100cqi) / 2)';
  const bottom='min(anchor('+head+' bottom, 100%), anchor('+edge+' bottom, 100%))';
  const bodyBottom='anchor(--hj-ordered-header-body bottom, 100%)';
  const images=values.avatarDecorAssets?.images;
  const rules=[
    declaration(root,{position:'relative','anchor-scope':anchors,'container-type':'inline-size'}),
    declaration(heading,{'anchor-name':messageHeadingAnchors}),
    declaration(wrapper,{'anchor-name':edge+', '+messageAnchors.fillCaption,'z-index':'auto',isolation:'auto'}),
    declaration(portrait,{'anchor-name':'--hj-ordered-portrait',position:'relative','z-index':z(photos.index)}),
    declaration(block+' > .mes_text',{'anchor-name':'--hj-ordered-header-body, --huijing-theme-controls-content'}),
    declaration(heading+' :is(.name_text,.timestamp,.mes_buttons,.mes_edit_buttons)',{'z-index':high}),
    declaration(wrapper+' > :is(.mesIDDisplay,.mes_timer,.tokenCounterDisplay)',{'z-index':high}),
    '@layer huijing-native-avatar-priority{html '+heading+' :is(.name_text,.timestamp),html '+wrapper+' > :is(.mesIDDisplay,.mes_timer,.tokenCounterDisplay){position:relative}}',
  ];
  const controls=values.messageButtons?.roles?.[values.messageButtons?.scope==='separate'?role:'common'];
  const blockOwned=METADATA_ITEMS.some(key=>metadataItem(metadata,role,key)?.region==='body') ||
    ['edit','more'].some(key=>['region','align','x','y'].some(field=>controls?.[key]?.[field]!==undefined));
  const tailOwned=blockOwned || !!values.cardLayout?.footerHeight || !!values.cardLayout?.footerBar || visibleFooterText(values.footerText,role).length>0 ||
    (values.footerArt?.layers??[]).some(layer=>matchesRole(layer,role));
  const slots=avatarLayerSlots(root,{cardUsed:reserved,captionOwned:!!caption,blockOwned,tailOwned,
    textOwned:!!values.bodyPanel?.enabled,wrapperOwned:!!values.floralMobileFinish,separatorOwned:true});
  let portableFollowing=false;
  const fileHost=block+' > .mes_file_wrapper';
  const fittedCount=layers.filter(({kind,layer})=>kind==='attached'&&needsFittedBox(layer)).length;
  const fileFitted=fittedCount>2;
  const followingHosts=footerOwnsHosts||fileFitted?[]:['::before','::after'].map(side=>fileHost+side);
  const photoGeometry=portableAvatarAttachmentGeometry(values,role);
  // In a side-by-side layout we may not know the rotated photo's position.
  // Reuse the portrait itself for adjacent backgrounds, without crossing
  // a word or fixed layer. Independent crops still need their own plane.
  const onPortrait=new Set();
  if(!photoGeometry&&photo?.rotation){
    const pivot=layers.indexOf(photos);
    for(const side of [0,1]){
      if(portraitSideTaken(photo,side))continue;
      const adjacent=[];
      for(let i=side?pivot+1:pivot-1;layers[i]?.kind==='attached';i+=side?1:-1)
        adjacent.push(attachedForRole(decor.attached,layers[i].layer,role));
      if(!adjacent.length)continue;
      const planes=await packPlanes(side?adjacent:adjacent.reverse(),images,design,false,true);
      const supported=planes.filter(plane=>plane.shared).flatMap(plane=>plane.entries);
      if(!supported.length)continue;
      const paint=await packedBackground(supported,images,store,label+'随头像素材',design,'avatar-area.'+role,
        false,undefined,id=>orderedAvatarImageSlot('attached',id));
      rules.push(...portraitBackground(portrait,side,paint));
      for(const {layer} of supported)onPortrait.add('attached:'+layer.id);
    }
  }
  const fittedHosts=footerOwnsHosts?[]:fittedAvatarHosts(root);
  if(fileFitted&&!footerOwnsHosts)fittedHosts.push({selector:fileHost+':empty:not([hidden],.displayNone)',file:true});
  const usedHosts=new Set();
  const conditional=[];
  const nested=slot=>slot.region!=='card'&&!(slot.region==='wrapper'&&localWrapper);
  const position=slot=>nested(slot)?{position:'fixed','position-anchor':edge,'position-visibility':'anchors-visible'}:{position:'absolute'};
  function claim(canUseWrapper=true){
    const index=slots.findIndex(slot=>canUseWrapper||slot.region!=='wrapper');
    const slot=index<0?undefined:slots.splice(index,1)[0];
    if(slot?.region)usedHosts.add(slot.region);
    return slot;
  }
  if(caption){
    const index=decor.stack.order.indexOf('text:'+caption.id);
    rules.push(declaration(row+'::after',{'z-index':z(index)}));
  }
  const runs=avatarPaintRuns(plan);
  // Text paints above its own background. Under pressure reuse exactly that
  // relationship for an adjacent left/top art run, retaining live CSS URLs.
  // Preserve the original line width with a trailing clip, never reflow text
  // into the space remaining after the authored horizontal offset.
  const entries=[];
  const compact=runs.length-1>slots.length+followingHosts.length+fittedHosts.length;
  for(const item of runs){
    const prev=entries.at(-1);
    if(compact&&item.kind==='text'&&item.layer!==caption&&prev?.kind==='art'&&
      canPairWord(item.layer,prev.run,avatarArea)){
      const planes=await packPlanes(prev.run,images,design,false,true);
      if(planes.length===1&&planes[0].shared){
        item.behind=planes[0].entries;
        entries.pop();
      }
    }
    entries.push(item);
  }
  const skipped=[],missing=[];
  const omit=(id,layer,reason)=>{
    missing.push(role+':'+id);
    const index=ranks.get(id);
    skipped.push('第 '+(index+1)+' 层「'+(layer.name??layer.content.slice(0,24))+'」'+reason);
  };
  const local=slot=>localWrapper&&slot.region==='wrapper';
  const origin=slot=>local(slot)?{left:'0px',top:'0px'}:
    {left:'anchor('+edge+' left, '+left+')',top:'anchor('+edge+' top, '+top+')'};
  const range=(slot,offset='0px',bottomEdge=bottom)=>local(slot)
    ? {height:'max(0px,calc('+localHeight+' - '+offset+'))'} : {bottom:bottomEdge};
  for (const item of entries) {
    const {kind,index,layer}=item;
    if(kind==='photo'||layer===caption||onPortrait.has(item.id))continue;
    if(kind==='text'){
      const slot=claim();
      if(!slot){
        for(const {layer:art} of item.behind??[])omit('art:'+art.id,art,'没有空闲的原生绘制位置');
        omit(item.id,layer,'没有空闲的原生绘制位置');continue;
      }
      const area=origin(slot);
      const word={...FOOTER_TEXT_DEFAULTS,...layer};
      const appearance=await headWordStyle({...word,font:word.fontSource==='library'?word.font:sharedFontId(values.sharedText),
        align:word.align??'left',weight:word.weight??'inherit'},store,values.fontRefs,label+'装饰文字');
      if(design&&scale.textScale==='follow')appearance['font-size']=length(word.size);
      const paired=item.behind&&{
        ...area,...range(slot),width:'calc(100cqi + '+word.x+'cqi)','max-width':'none',
        'padding-left':word.x+'cqi','padding-top':length(word.y),'clip-path':'inset(0 '+word.x+'cqi 0 0)',
        ...await packedBackground(item.behind,images,store,label+'装饰',design,'avatar-area.'+role,false,undefined,
          id=>orderedAvatarImageSlot('art',id)),
      };
      rules.push(declaration(slot.selector,{...decorative,...appearance,...position(slot),inset:'auto',
        content:themeCssString(word.content)+' / ""','z-index':z(index),
        top:'calc('+area.top+' + '+length(word.y)+')',left:'calc('+area.left+' + '+word.x+'cqi)',
        ...range(slot,length(word.y)),width:word.widthMode==='custom'?word.width+'cqi':'max-content','max-width':'100cqi',
        'clip-path':'inset(max(0px,calc(0px - '+length(word.y)+' - '+roomTop+')) max(0px,calc(100% - '+(100-word.x)+'cqi - '+roomRight+')) 0 max(0px,calc('+(-word.x)+'cqi - '+roomLeft+')))',
        overflow:'clip','white-space':'pre-wrap','overflow-wrap':'anywhere',...paired}));
      continue;
    }
    if(kind==='attached'&&photoGeometry){
      const art=attachedForRole(decor.attached,layer,role);
      const fitted=needsFittedBox(art);
      const host=fitted?fittedHosts.shift():null;
      const single=fitted?null:followingHosts.shift()??claim(false)?.selector;
      if(!host&&!single){
        omit(item.id,layer,footerOwnsHosts?'可用原生位置已分配给楼尾和其他图层':
          fitted?'需要独立取景框和旋转裁切面，空闲容器已分配':'没有空闲的旋转裁切面');
        continue;
      }
      const [url]=await sources([art],images,store,label+'随头像素材','avatar-area.'+role,id=>orderedAvatarImageSlot(kind,id));
      const paint=standaloneAttachedImage(art,photoGeometry,design,edge,head,single?url:null);
      const native=photoGeometry.fill?root:root+':not(:has(> .mes_block > '+wideBodyCompanion+'))';
      const plane={...decorative,position:'fixed','position-anchor':edge,'position-visibility':'anchors-visible',
        inset:'auto','z-index':z(index),...paint};
      if(host){
        for(const selector of [host.selector,host.fallback].filter(Boolean)){
          const target=selector.replace(root,native);
          rules.push(declaration(target,{...plane,margin:0,padding:0,border:0,'max-width':'none','max-height':'none'}),
            declaration(target+'::before',{...decorative,position:'absolute',inset:'0 auto auto 0',
              width:'var(--hj-follow-w)',height:'var(--hj-follow-h)',...attachedBackground(art,url)}));
        }
        conditional.push('第 '+(index+1)+' 层「'+layer.name+'」需要'+(host.file?'文件容器空闲':host.fallback?'媒体或偏置其中一个容器空闲':'媒体和偏置两个容器均空闲'));
      }else rules.push(declaration(single.replace(root,native),plane));
      usedHosts.add('block');portableFollowing=true;continue;
    }
    if(kind==='attached' && photo?.rotation){omit(item.id,layer,'需要随头像一起旋转和裁切');continue;}
    const art=kind==='attached'?[attachedForRole(decor.attached,layer,role)]:item.run;
    for(const plane of await packPlanes(art,images,design,false,true)){
      const first=plane.entries[0].layer;
      if(kind==='attached'&&!plane.shared){omit(item.id,layer,'需要独立的随头像取景和裁切');continue;}
      const slot=claim(kind==='art'&&!first.extendToBody&&plane.shared);
      if(!slot){
        for(const entry of plane.entries)omit(kind+':'+entry.layer.id,entry.layer,'没有空闲的原生绘制位置');
        continue;
      }
      const area=origin(slot),imageSlot=id=>orderedAvatarImageSlot(kind,id);
      const placement={...position(slot),inset:'auto','z-index':z(ranks.get(kind+':'+first.id))};
      const extentBottom=layer.extendToBody?bodyBottom:bottom;
      if(plane.shared){
        const bounds=kind==='attached'
          ? {inset:'anchor(--hj-ordered-portrait top) anchor(--hj-ordered-portrait right) anchor(--hj-ordered-portrait bottom) anchor(--hj-ordered-portrait left)'}
          : {...area,width:'100cqi',...range(slot,'0px',extentBottom)};
        rules.push(declaration(slot.selector,{...decorative,...placement,...bounds,overflow:'clip',
          ...outerPaint(await packedBackground(plane.entries,images,store,label+'装饰',design,'avatar-area.'+role,false,undefined,imageSlot))}));
        continue;
      }
      const [src]=await sources([first],images,store,label+'装饰','avatar-area.'+role,imageSlot);
      const box=artBox(first,false,design), x=xEdge(first), y=yEdge(first);
      const regionHeight='100% - '+area.top+' - '+bottom;
      const horizontal=value=>value.endsWith('%')?parseFloat(value)+'cqi':value;
      const vertical=value=>value.endsWith('%')?'calc(('+regionHeight+') * '+parseFloat(value)/100+')':value;
      // Independent art has no full-width clipping parent like the workbench.
      // Clip in place, keeping even negative offsets and intrinsic widths intact.
      if(kind==='art'&&!first.rotation&&!first.cover&&!first.extendToBody){
        const offset=horizontal(box[x]);
        const near='max(0px,calc(0px - '+offset+'))';
        const far='max(0px,calc(100% + '+offset+' - 100cqi))';
        const [leftClip,rightClip]=first.side==='center'
          ? ['-','+'].map(sign=>'max(0px,calc(50% - 50cqi '+sign+' '+offset+'))')
          : x==='left'?[near,far]:[far,near];
        // A clip path lives in the layer's own coordinates, before reflection.
        const left='max(0px,calc('+leftClip+' - '+roomLeft+'))';
        const right='max(0px,calc('+rightClip+' - '+roomRight+'))';
        const upper=first.vertical==='top'&&!box[y].endsWith('%')?'max(0px,calc(0px - '+box[y]+' - '+roomTop+'))':'0';
        placement['clip-path']='inset('+upper+' '+(first.flipX?left:right)+' 0 '+(first.flipX?right:left)+')';
      }
      // In a right inset, anchor(left) measures back from the containing
      // block's right edge. Move from the wrapper's left to the area right.
      const inset=x==='left'?area.left:'anchor('+edge+' left, calc((100% + 100cqi) / 2)) - 100cqi';
      box[x]='calc('+inset+' + '+horizontal(box[x])+')';
      box[y]='calc('+(y==='top'?area.top:bottom)+' + '+vertical(box[y])+')';
      box.width=horizontal(box.width);box.height=vertical(box.height);
      rules.push(independentPlane(slot.selector,first,src,placement,box,{width:'100cqi',height:regionHeight}));
    }
  }
  if(usedHosts.has('block')||usedHosts.has('text'))rules.push(declaration(block,{overflow:'visible'}));
  if(usedHosts.has('text'))rules.push(declaration(block+' > .mes_text',{overflow:'visible'}));
  if(portableFollowing){
    // In Tavern an empty file host is hidden. Contents exposes its out-of-flow
    // pseudo without creating a row; a real attachment keeps its display.
    if(!fileFitted&&!footerOwnsHosts)rules.push(declaration(fileHost+':empty:not([hidden],.displayNone)',{display:'contents'}));
    warn('avatarDecor.'+role+'.nativeFollowing',label+' · 随头像图片',
    photoGeometry.fill?'需要浏览器支持 CSS 锚点。':'需要打开酒馆的浏览器支持 CSS 锚点。若其他扩展替换了整个楼尾，此图层由配套绘境插件补齐。','conditional');
  }
  if(conditional.length)warn('avatarDecor.'+role+'.fittedLayers',label+' · 图片取景',
    conditional.join('；')+'。该位置已有内容时，配套绘境插件可以补齐对应图片。','conditional');
  if(skipped.length)warn('avatarDecor.'+role+'.orderedLayers',label+' · '+skipped.length+' 个图层需要插件',
    '只导入酒馆主题时，以下图层不会显示。'+skipped.join('；')+'。','companion',missing);
  return '@supports (anchor-scope: '+head+') and (bottom:anchor(bottom)){'+rules.join('').replace(/html (?=body)/g,avatarLayoutFallback+' ')+'}';
}

// Extend only the original artwork group that owns this clip range. Never
// render another copy from the top of the body. Non-extending planes keep their
// former origin and legacy viewport; separate only where crop ranges differ.
async function avatarArtCss(values,store,warn,role,reserved,footerOwnsHosts) {
  const decor=values.avatarScale?.working.avatarDecor ?? values.avatarDecor;
  if(decor?.stack)return orderedAvatarArtCss(values,store,warn,role,reserved,footerOwnsHosts);
  const visible=(decor?.art ?? []).filter(layer=>matchesRole(layer,role));
  if(!visible.some(layer=>layer.extendToBody))return baseAvatarArtCss(values,store,warn,role,reserved);
  const baselineDiagnostics=[];
  const fallback=await baseAvatarArtCss(values,store,(...args)=>baselineDiagnostics.push(args),role,reserved);
  const label=(role==='ai'?'AI':'用户')+'头像区装饰';
  const unavailable=(detail)=>{
    for(const args of baselineDiagnostics)warn(...args);
    warn('avatarDecor.'+role+'.extendToBody',label,detail+'。本次独立主题未应用延伸；原工程中的延伸设置与素材不变。','fallback');
    return fallback;
  };
  const design=values.avatarScale?.width, photo=avatarScopedValue(design ? values.avatarScale.working.avatarPhoto : values.avatarPhoto,role);
  const metadata=design ? values.avatarScale.working.metadata : values.metadata;
  const controls=values.messageButtons?.roles?.[values.messageButtons?.scope==='separate'?role:'common'];
  const blockOwned=METADATA_ITEMS.some(key=>metadataItem(metadata,role,key)?.region==='body') ||
    ['edit','more'].some(key=>['region','align','x','y'].some(field=>controls?.[key]?.[field]!==undefined));
  const images=values.avatarDecorAssets.images;
  const captionId=metadataCaption(metadataArrangement(metadata,role),decor.text,role)?.id;
  if(visibleFooterText(decor.text,role).some(word=>word.id!==captionId))
    return unavailable('头像图文使用交错顺序，暂未证明不会与文字共用画层');
  const wideWords=values.bodyText?.flow==='wide' && photo?.display!=='fill' && hasExplicitAvatarGeometry(photo);
  const root='body:not(.documentstyle,.hideChatAvatars) '+roleCard(role)+':not(.selected):has(> .mesAvatarWrapper > .avatar > img)';
  const block=root+' > .mes_block', body=block+' > .mes_text', heading=block+' > .ch_name';
  const lookup=new Map(visible.map(layer=>['art:'+layer.id,layer]));
  const groups=[];
  for(const id of decor.order){
    const layer=lookup.get(id);if(!layer)continue;
    const extendsDown=layer.extendToBody===true;
    if(groups.at(-1)?.extendsDown===extendsDown)groups.at(-1).layers.push(layer);
    else groups.push({extendsDown,layers:[layer]});
  }
  const {avatarHeading:head,avatarWrapper:wrapper,fillCaption}=messageAnchors;
  const end='--hj-avatar-background-body', rail='--huijing-body-side-rail';
  const pad=avatarPaintInsets(values);
  const oldBottom=wideWords?'anchor('+head+' bottom)':'min(anchor('+head+' bottom),anchor('+wrapper+' bottom))';
  const high=6+decor.order.length*2+1;
  const separatorOwned=!!values.avatarBackdrop&&(values.avatarBackdrop.scope==='both'||values.avatarBackdrop.scope===role);
  // A direct URL can't be read/flattened into a transformed bitmap by the exporter.
  // Use the same positioned-and-clipped image path as percentage/center images instead.
  const needsIndependentImage=layer=>layer.kind==='image' && validImageUrl(images[layer.asset]?.image) &&
    (layer.rotation!==0||layer.flipX||layer.opacity!==100||(!layer.imageSizing.lockRatio&&layer.imageSizing.fit!=='fill'));
  const measured=g=>g.extendsDown && g.layers.some(layer=>needsIndependentImage(layer)||layer.vertical!=='top'||layer.cover||layer.offsetUnit!=='px'||layer.imageSizing?.heightUnit==='percent');
  const regularSlots=['::before','::after'].slice(reserved).map(pseudo=>[root+pseudo,false]);
  if(!blockOwned&&!wideWords)regularSlots.push([block+'::before',true]);
  if(wideWords&&!blockOwned)regularSlots.push([heading+'::after',false,'wide-heading']);
  // Each run owns a reference rectangle and a clip rectangle. Ordinary groups use the original
  // paint slots; relative groups use one native empty host that keeps those rectangles separate.
  const allocations=[];
  for(const g of groups){
    if(measured(g)) { allocations.push({type:'reference',...g});continue; }
    for(const plane of await packPlanes(g.layers,images,design)){
      if(!plane.shared || g.extendsDown && plane.entries.some(({composite,wrapper})=>composite||wrapper?.size.includes('%')))
        return unavailable('此排列仍需要独立响应式绘制，暂未找到不会改变素材尺寸的原生位置');
      allocations.push({type:'packed',...g,...plane});
    }
  }
  const referenced=allocations.filter(item=>item.type==='reference');
  const packed=allocations.filter(item=>item.type==='packed');
  const refHost=root+' > .for_checkbox:empty';
  if (referenced.length && (referenced.length>1 || separatorOwned ||
    referenced[0].layers.length>2 ||
    referenced[0].layers.some(layer=>layer.kind!=='image') ||
    (!wideWords && (photo?.display==='fill'||hasExplicitAvatarGeometry(photo)))))
    return unavailable('这些装饰需要独立的参照高度或交错裁切，现有原生绘制位置尚不能同时保留全部原样');
  if (!referenced.length && !separatorOwned && !wideWords && packed.length===regularSlots.length+1 && packed.at(-1)?.extendsDown===false)
    regularSlots.push([refHost+'::after',false]);
  if (packed.length>regularSlots.length)
    return unavailable('原生绘制位置已被整卡、头像或消息功能占用，尚不能同时保留这些装饰的原裁切');
  const support='(anchor-scope:'+end+') and (bottom:anchor('+end+' bottom))'+(referenced.length?' and (width:anchor-size('+head+' height)) and (width:1cqw) and (clip-path:inset(0 calc(100% - 1cqi) 0 0))':'');
  const rules=[
    declaration(root,{position:'relative','anchor-scope':messageAnchorScope+', '+end+', '+rail,...(design||referenced.length)&&{'container-type':'inline-size'}}),
    declaration(heading,{'anchor-name':messageHeadingAnchors,'z-index':high+1}),
    declaration(root+' > .mesAvatarWrapper',{'anchor-name':wrapper+', '+fillCaption}),
    declaration(body,{'anchor-name':end+', '+rail}),
    declaration(body+' > *',{'z-index':high,position:'relative'}),
    declaration(block+' > .mes_reasoning_details',{'z-index':high,position:'relative'}),
    '@layer huijing-native-avatar-priority{html '+heading+'{position:relative}}',
  ];
  if(regularSlots.slice(0,packed.length).some(x=>x[1]))rules.push(declaration(block,{position:'static'}));
  if (regularSlots.slice(0,packed.length).some(x=>x[2]==='wide-heading')) {
    rules.push(declaration(heading,{'z-index':'auto',position:'static'}),
      declaration(heading+' > *',{'z-index':high+1}));
  }
  const active=root+':not(:has(#curEditTextarea)):has(> .mes_block > .mes_text:not(:empty))';
  const z=layer=>6+decor.order.indexOf('art:'+layer.id)*2;
  for(const [i,plane] of packed.entries()){
    const [slot,,wideSlot]=regularSlots[i], first=plane.entries[0].layer;
    const selector=plane.extendsDown?slot.replace(root,active):slot;
    rules.push(declaration(selector,{...decorative,position:'absolute',overflow:'clip',
      'z-index':z(first),top:wideSlot?'0px':pad.top,left:wideSlot?'0px':pad.left,right:wideSlot?'0px':pad.right,
      bottom:plane.extendsDown?'anchor('+end+' bottom, 100%)':oldBottom,
      ...outerPaint(await packedBackground(plane.entries,images,store,label,design,'avatar-area.'+role))}));
  }
  if (referenced.length) {
    const {layers}=referenced[0], host=refHost.replace(root,active);
    const h='100cqw', w='var(--hj-export-willow-inline)';
    // Use an inherited typed length to retain original horizontal percent positions inside the
    // measurement host, whose width deliberately equals the avatar's reference height.
    rules.push('@property --hj-export-willow-inline{syntax:"<length>";inherits:true;initial-value:0px}',
      declaration(host,{position:'absolute',top:pad.top,bottom:'anchor('+end+' bottom, 100%)',
        left:pad.left,width:'anchor-size('+head+' height)','container-type':'inline-size',
        '--hj-export-willow-inline':'100cqi',overflow:'visible','clip-path':'inset(calc(0px - '+roomTop+') calc(100% - 100cqi - '+roomRight+') 0 calc(0px - '+roomLeft+'))',
        'pointer-events':'none','z-index':z(layers[0])}));
    const relative=(value,axis)=>typeof value==='string' && value.endsWith('%')
      ? 'calc('+(axis==='x'?w:h)+' * '+Number(parseFloat(value)/100)+')'
      : typeof value==='string' && value.endsWith('cqi') ? 'calc('+w+' * '+Number(parseFloat(value)/100)+')' : value;
    for(const [i,layer] of layers.entries()){
      const box=artBox(layer,false,design);
      for(const key of ['width','left','right','height','top','bottom'])
        if(key in box)box[key]=relative(box[key],['width','left','right'].includes(key)?'x':'y');
      if(box.right!==undefined)box.right='calc(100% - '+w+' + '+box.right+')';
      if(box.bottom!==undefined)box.bottom='calc(100% - '+h+' + '+box.bottom+')';
      const [url]=await sources([layer],images,store,label,'avatar-area.'+role);
      rules.push(independentPlane(host+(i?'::after':'::before'),layer,url,{position:'absolute','z-index':i},box,{height:h,width:w}));
    }
  }
  warn('avatarDecor.'+role+'.extendToBody.browser',label,'延伸只在支持所需 CSS 定位功能的浏览器中显示；其他浏览器使用旧版独立主题样式，可能不显示部分头像区装饰。','conditional');
  for(const [field,name,reason,category] of baselineDiagnostics){
    if(category==='omitted'||field.endsWith('.art'))
      warn(field+'.legacyBrowser',name,'只在浏览器不支持所需定位并使用旧版样式时，这些装饰可能不显示；新版布局保留图片。','conditional');
  }
  return '@supports not ('+support+'){'+fallback+'}@supports '+support+'{'+rules.join('')+'}';
}

async function baseAvatarArtCss(values,store,warn,role,reserved) {
  const design = values.avatarScale?.width;
  const decor = design ? values.avatarScale.working.avatarDecor : values.avatarDecor;
  if (!decor) return '';
  const photo = avatarScopedValue(design ? values.avatarScale.working.avatarPhoto : values.avatarPhoto,role);
  const fill = photo?.display==='fill';
  const images = values.avatarDecorAssets?.images;
  const root = 'body:not(.documentstyle,.hideChatAvatars) '+roleCard(role)+':not(.selected):has(> .mesAvatarWrapper > .avatar > img)';
  const wrapper = root+' > .mesAvatarWrapper';
  const portrait = wrapper+' > .avatar';
  const heading = root+' > .mes_block > .ch_name';
  const host = fill ? root+' > .mesAvatarWrapper' : heading;
  const art = new Map(decor.art.filter(layer=>matchesRole(layer,role)).map(layer=>['art:'+layer.id,layer]));
  const captionId = metadataCaption(metadataArrangement(values.avatarScale?.working.metadata ?? values.metadata,role),decor.text,role)?.id;
  const words = new Map(visibleFooterText(decor.text,role).filter(word=>word.id!==captionId).map(word=>['text:'+word.id,word]));
  const sequence = decor.order.filter(key=>art.has(key)||words.has(key));
  const layers = sequence.flatMap(key=>art.has(key) ? [art.get(key)] : []);
  const caption = sequence.filter(key=>words.has(key));
  const label = (role==='ai' ? 'AI' : '用户')+'头像区';
  const css = [];
  const {avatarHeading:anchor,avatarWrapper:avatarEdge,fillCaption} = messageAnchors;
  const avatarAnchor = (rules,measureWidth=false)=>'@supports (anchor-scope:'+anchor+') and (bottom:anchor(bottom)){'+
    declaration(root,{position:'relative','anchor-scope':messageAnchorScope,...measureWidth && {'container-type':'inline-size'}})+
    declaration(heading,{'anchor-name':messageHeadingAnchors})+
    declaration(wrapper,{'anchor-name':avatarEdge+', '+fillCaption})+rules+'}';
  const stack = key=>6 + sequence.indexOf(key)*2;
  const runs=orderedLayerRuns(sequence.map(key=>art.get(key) ?? {...words.get(key),kind:'text'}));
  const artCount=runs.filter(run=>run.art).length;
  const roleSettings=values.messageButtons?.roles?.[values.messageButtons?.scope==='separate' ? role : 'common'];
  const metadata=values.avatarScale?.working.metadata ?? values.metadata;
  const blockOwned=METADATA_ITEMS.some(key=>metadataItem(metadata,role,key)?.region==='body') ||
    ['edit','more'].some(key=>['region','align','x','y'].some(field=>roleSettings?.[key]?.[field]!==undefined));
  const wideWords=values.bodyText?.flow==='wide' && !fill && hasExplicitAvatarGeometry(photo);
  const expanded=artCount>Math.max(0,2-reserved)+(blockOwned || wideWords ? 0 : 1) || caption.length>3;
  if (expanded) {
    const tailOwned=blockOwned || !!values.cardLayout?.footerHeight ||
      visibleFooterText(values.footerText,role).length>0 ||
      (values.footerArt?.layers ?? []).some(layer=>matchesRole(layer,role));
    const wrapperOwned=!!values.floralMobileFinish || !!decor.attached?.layers.some(layer=>matchesRole(layer,role)) ||
      (!!photo?.framing?.frame && photo.framing.frame!=='none') || !!photo?.framing?.transition?.enabled || !!photo?.rotation;
    const slots=avatarLayerSlots(root,{cardUsed:reserved,blockOwned,tailOwned,wrapperOwned,separatorOwned:reserved>2 || values.avatarBackdrop&&(values.avatarBackdrop.scope==='both'||values.avatarBackdrop.scope===role)});
    const left='anchor('+avatarEdge+' left)', top='min(anchor('+anchor+' top),anchor('+avatarEdge+' top))';
    const bottom='min(anchor('+anchor+' bottom),anchor('+avatarEdge+' bottom))';
    // The width is the content width the workbench uses; avoid fixed gutter approximations.
    const bound={left,top,bottom,width:'100cqi'};
    const length=value=>design ? 100*value/design+'cqi' : px(value);
    const rendered=[declaration(root+' > .mes_block',{overflow:'visible'})], skipped=[];
    const borrowed=new Set(), publicText={};
    const claim=()=>{
      const slot=slots.shift();
      if (slot?.region) borrowed.add(slot.region);
      return slot?.selector;
    };
    for (const run of runs) {
      const groups=run.art ? await packPlanes(run.art,images,design) : [];
      if (run.word) {
        const slot=claim(), item={...FOOTER_TEXT_DEFAULTS,...run.word};
        if (!slot) { skipped.push(item.content.slice(0,24)); continue; }
        const appearance=await headWordStyle({...item,font:item.fontSource==='library' ? item.font : sharedFontId(values.sharedText),
          align:item.align ?? 'left',color:item.color,size:item.size,weight:item.weight ?? 'inherit',lineHeight:item.lineHeight,scaleX:item.scaleX},
          store,values.fontRefs,label+'装饰文字');
        if (design && values.avatarScale.textScale==='follow') appearance['font-size']=length(item.size);
        const entry='--huijing-theme-avatar-'+role+'-word-'+item.id;
        publicText[entry]=themeCssString(item.content);
        rendered.push(declaration(slot,{...decorative,...appearance,content:'var('+entry+') / ""',
          position:'absolute','position-anchor':avatarEdge,inset:'auto',top:'calc('+top+' + '+length(item.y)+')',
          left:'calc('+left+' + '+item.x+'cqi)',width:item.widthMode==='custom'?item.width+'cqi':'auto',
          'max-width':'100cqi','white-space':'pre-wrap','overflow-wrap':'anywhere','z-index':6+run.index*2}));
      } else for (const group of groups) {
        const slot=claim(), first=group.entries[0]?.layer;
        if (!slot) { skipped.push(...group.entries.map(({layer})=>layer.name));continue; }
        if (group.shared) rendered.push(declaration(slot,{...decorative,position:'absolute','position-anchor':avatarEdge,
          inset:'auto',...bound,'z-index':stack('art:'+first.id),
          ...outerPaint(await packedBackground(group.entries,images,store,label+'装饰',design,'avatar-area.'+role))}));
        else {
          const [src]=await sources([first],images,store,label+'装饰','avatar-area.'+role);
          const box=artBox(first,false,design);
          if (box.width.endsWith('%')) box.width=parseFloat(box.width)+'cqi';
          const horizontal=box[xEdge(first)].endsWith('%') ? parseFloat(box[xEdge(first)])+'cqi' : box[xEdge(first)];
          const right='anchor('+anchor+' right)';
          box[xEdge(first)]='calc('+(xEdge(first)==='left'?left:right)+' + '+horizontal+')';
          box[yEdge(first)]='calc('+(yEdge(first)==='top'?top:bottom)+' + '+box[yEdge(first)]+')';
          rendered.push(independentPlane(slot,first,src,{position:'absolute','position-anchor':avatarEdge,
            'z-index':stack('art:'+first.id)},box,{width:'100cqi',height:'100% - '+top+' - '+bottom}));
        }
      }
    }
    if (Object.keys(publicText).length) rendered.push('html{'+Object.entries(publicText).map(([key,value])=>key+':'+value).join(';')+'}');
    if (borrowed.has('wrapper')) {
      // The art borrows the wrapper's pseudo-elements, not the actual portrait.
      // Only the image should be raised; raising the wrapper stacks its two
      // decorative children together and breaks their order relative to siblings.
      rendered.push(declaration(wrapper,{'z-index':'auto'}),
        declaration(portrait,{'z-index':128}),
        '@layer huijing-native-avatar-priority{html '+portrait+'{position:relative}}');
    } else rendered.push(declaration(wrapper,{'z-index':128}));
    if (borrowed.has('text')) rendered.push(declaration(root+' > .mes_block > .mes_text',{overflow:'visible'}));
    if (borrowed.has('separator')) {
      rendered.push(declaration(root+' > .for_checkbox:empty:not([style*="display: none"],[style*="display:none"])',{display:'contents'}));
      // Never make the reserved blank visible in the native deletion view.
      rendered.push(declaration(root+':has(> .del_checkbox[style*="display: grid"],> .del_checkbox[style*="display:grid"]) > .for_checkbox::before',
        {display:'none'}),declaration(root+':has(> .del_checkbox[style*="display: grid"],> .del_checkbox[style*="display:grid"]) > .for_checkbox::after',
        {display:'none'}));
    }
    rendered.push(declaration(heading+' :is(.name_text,.timestamp,.mes_buttons,.mes_edit_buttons)',{'z-index':128}),
      '@layer huijing-native-avatar-priority{html '+heading+' :is(.name_text,.timestamp){position:relative}}');
    if (skipped.length) warn('avatarDecor.'+role+'.layerLimit',label+' · '+skipped.join('、'),
      '这些装饰不会出现在独立导出的主题里。','omitted');
    warn('avatarDecor.'+role+'.layerBrowser',label+'图文顺序','支持 CSS 锚点时可按原顺序定位图文；狭窄头像区的裁切与工作台可能不同。','conditional');
    css.push(avatarAnchor(rendered.join('\n'),true));
  } else if (layers.length) {
    const batches = [];
    for (const key of sequence) {
      if (words.has(key)) { if (batches.at(-1)?.length) batches.push([]);continue; }
      if (!batches.length) batches.push([]);
      batches.at(-1).push(art.get(key));
    }
    const planes = (await Promise.all(batches.map(batch=>packPlanes(batch,images,design))))
      .flat().map(({shared,entries})=>({shared,entries,layers:entries.map(entry=>entry.layer)}));
    const bodyPositioned=blockOwned;
    const slots = [
      ...['::before','::after'].slice(reserved).map(pseudo=>[root+pseudo,false]),
      ...!bodyPositioned ? [[root+' > .mes_block::before',true]] : [],
    ];
    const gutter = avatarPaintInsets(values);
    const headerBottom = wideWords ? 'anchor('+anchor+' bottom)' : 'min(anchor('+anchor+' bottom),anchor('+avatarEdge+' bottom))';
    const rendered = [];
    let i = 0;
    for (const plane of planes) {
      const [layer] = plane.layers;
      const slot = slots[i], nested = slot?.[1];
      const singleSupported = layer.offsetUnit==='px' && layer.imageSizing?.heightUnit!=='percent' && !layer.cover;
      if (!slot || !plane.shared && (nested || !singleSupported)) {
        warn('avatarDecor.'+role+'.art',label+' · '+plane.layers.map(l=>l.name).join('、'),'该装饰需要额外的独立绘制层，未随主题携带。');
        continue;
      }
      i++;
      const placement = {position:'absolute',overflow:'clip','z-index':stack('art:'+layer.id)};
      if (plane.shared) {
        if (nested) rendered.push(declaration(root+' > .mes_block',{position:'static'}));
        const bounds = {...gutter,bottom:headerBottom};
        rendered.push(declaration(slot[0],{...decorative,...placement,...bounds,
          ...outerPaint(await packedBackground(plane.entries,images,store,label+'装饰',design,'avatar-area.'+role))}));
      } else {
        const [url] = await sources([layer],images,store,label+'装饰','avatar-area.'+role);
        const box = artBox(layer,false,design);
        if (box.width.endsWith('%')) box.width = parseFloat(box.width)+'cqi';
        const horizontal = box[xEdge(layer)];
        box[xEdge(layer)] = 'calc('+gutter[xEdge(layer)]+' + '+box[xEdge(layer)]+')';
        box[yEdge(layer)] = yEdge(layer)==='top' ? 'calc('+gutter.top+' + '+box.top+')' :
          'calc('+headerBottom+' + '+box.bottom+')';
        const length = value=>design ? 100*value/design+'cqi' : px(value);
        const clipping = ['top','right','bottom','left'].map(edge=>{
          if ((edge==='left'||edge==='right')&&layer.side==='center' ||
              (edge==='top'||edge==='bottom')&&layer.vertical==='center') return '0px';
          if (edge===xEdge(layer)) return length(Math.max(0,-edgeOffsets(layer).x));
          if (edge===yEdge(layer)) return length(Math.max(0,-edgeOffsets(layer).y));
          if ((edge==='left'||edge==='right') && box.width!=='auto') return 'max(0px,calc('+box.width+' + '+horizontal+' - 100cqi))';
          return '0px';
        });
        for (const [side,space] of [roomTop,roomRight,null,roomLeft].entries())
          if(space&&clipping[side]!=='0px')clipping[side]='max(0px,calc('+clipping[side]+' - '+space+'))';
        if(layer.flipX)[clipping[1],clipping[3]]=[clipping[3],clipping[1]];
        rendered.push(independentPlane(slot[0],layer,url,{...placement,'clip-path':'inset('+clipping.join(' ')+')'},box,
          {width:'100cqi',height:'100% - '+gutter.top+' - '+headerBottom}));
      }
    }
    if (rendered.length) {
      css.push(avatarAnchor(rendered.join('\n'),planes.some(plane=>!plane.shared)));
      warn('avatarDecor.'+role+'.artAnchors',label+'装饰位置','头像区装饰按自己的区域排版；需要浏览器支持 CSS 锚点。','conditional');
    }
  }
  const ordered = !caption.length || sequence.slice(sequence.indexOf(caption[0])).every(key=>words.has(key));
  const localFillWord = fill && ordered;
  const wordSlots = [(localFillWord ? host : heading)+'::after',heading+' > .flex1::after',heading+' > .flex1::before'];
  const supportedText = expanded ? [] : caption.slice(0,wordSlots.length);
  for (const [index,key] of supportedText.entries()) {
    const item = {...FOOTER_TEXT_DEFAULTS,...words.get(key)};
    const length = value=>design ? 100*value/design+'cqi' : px(value);
    const relativeText = design && values.avatarScale.textScale==='follow';
    const appearance = await headWordStyle({...item,font:item.fontSource==='library' ? item.font : sharedFontId(values.sharedText),align:item.align ?? 'left',
      color:item.color,size:item.size,weight:item.weight ?? 'inherit',lineHeight:item.lineHeight,scaleX:item.scaleX},
    store,values.fontRefs,label+'装饰文字');
    if (relativeText) appearance['font-size'] = length(item.size);
    const placement = localFillWord && !index ? {top:length(item.y),left:item.x+'%',width:item.widthMode==='custom' ? item.width+'%' : 'auto'} :
      {'position-anchor':avatarEdge,top:'calc(min(anchor('+avatarEdge+' top),anchor('+anchor+' top)) + '+length(item.y)+')',
        left:'calc(anchor('+avatarEdge+' left) + '+item.x+'cqi)',
        width:item.widthMode==='custom' ? item.width+'cqi' : 'auto'};
    const word = declaration(wordSlots[index],{...decorative,...appearance,content:themeCssString(item.content)+' / ""',
      position:'absolute',...placement,'max-width':'100%','z-index':stack(key)});
    css.push(localFillWord && !index ? declaration(host,{position:'relative'})+word : avatarAnchor(word,true));
    if (wideWords) {
      const wideRoot=root+':not(:has(> .mes_block > '+wideBodyCompanion+'))';
      const direct=wordSlots[index].replace(root,wideRoot);
      // The full-width message block starts at the same inner corner as
      // the workbench's decoration area. It cannot anchor to its sibling avatar.
      css.push(declaration(direct,{'position-anchor':'auto',top:length(item.y),left:item.x+'cqi',
        width:item.widthMode==='custom' ? item.width+'cqi' : 'max-content',scale:'none',
        transform:'scaleX('+item.scaleX+')','transform-origin':'left center'}));
    }
  }
  if (!expanded && caption.length>supportedText.length)
    warn('avatarDecor.'+role+'.text',label+' · '+caption.filter(key=>!supportedText.includes(key)).map(key=>words.get(key).content.slice(0,24)).join('、'),
      '独立主题保留部分装饰文字，其余交错层或超出可用位置的文字未携带。','omitted');
  if (supportedText.length && (!localFillWord || supportedText.length>1))
    warn('avatarDecor.'+role+'.textAnchors',label+'装饰文字','依赖 CSS 锚点定位的文字，仅在支持该功能的浏览器显示。','conditional');
  if (!expanded && (layers.length || supportedText.length)) {
    css.push(declaration(wrapper,{'z-index':64}),
      declaration(heading+' :is(.name_text,.timestamp,.mes_buttons,.mes_edit_buttons)',{'z-index':64}),
      '@layer huijing-native-avatar-priority{html '+heading+' :is(.name_text,.timestamp){position:relative}}');
  }
  const attached = decor.attached;
  const pivot = attached?.order.indexOf(AVATAR_IN_ORDER);
  for (const [index,keys] of [attached?.order.slice(0,pivot),attached?.order.slice(pivot+1)].entries()) {
    if (!keys?.length) continue;
    const byId = new Map(attached.layers.filter(layer=>matchesRole(layer,role)).map(layer=>[layer.id,layer]));
    const group = keys.flatMap(key=>byId.has(key) ? [attachedForRole(attached,byId.get(key),role)] : []);
    if (!group.length) continue;
    const taken = portraitSideTaken(photo,index);
    const field = 'avatar-attached.'+role, region = label+'随头像移动的装饰';
    const canBorrow = !(photo?.rotation) && !(index===0 && fill && layers.length || index===1 && localFillWord && supportedText.length);
    const nativeSlot = !taken || canBorrow;
    // Keep ordinary layers even if one rotated or partially transparent
    // image cannot be represented in the same drawing slot.
    const packed = nativeSlot ? await packPlanes(group,images,design) : [];
    const supported = packed.filter(plane=>plane.shared).flatMap(plane=>plane.entries);
    const missed = group.filter(layer=>!supported.some(entry=>entry.layer.id===layer.id));
    if (missed.length) warn('avatarDecor.'+role+'.attached.'+index,region+' · '+missed.map(layer=>layer.name).join('、'),
      '独立主题没有合适的绘制位置，未携带这些层。','omitted',missed.map(layer=>role+':attached:'+layer.id));
    if (!supported.length) continue;
    const paint = await packedBackground(supported,images,store,region,design,field);
    const pseudo = index===0?'::before':'::after';
    if (taken) {
      const edge='--huijing-theme-attached-avatar';
      css.push('@supports (anchor-scope: '+edge+') and (top: anchor(top)){'+
        declaration(wrapper,{position:'relative',isolation:'isolate','anchor-scope':edge})+
        declaration(portrait,{position:'relative','anchor-name':edge,'z-index':2})+
        declaration(wrapper+pseudo,{...decorative,...outerPaint(paint),position:'absolute','position-anchor':edge,
          inset:'anchor(top) anchor(right) anchor(bottom) anchor(left)','z-index':index===0?1:3})+'}');
      warn('avatarDecor.'+role+'.attached.'+index+'.anchors',region,'与头像框或颜色过渡同时使用时，需要浏览器支持 CSS 锚点。','conditional');
    } else css.push(...portraitBackground(portrait,index,paint));

  }
  return css.filter(Boolean).join('\n');
}

export async function staticArtCss(values,store,warn,reasoningBody) {
  const sendCss = [], messageCss = [];
  const avatar=values.avatarScale?.working.avatarDecor??values.avatarDecor;
  if(avatar&&(avatar.art.length||avatar.text.length||avatar.attached?.layers.length))messageCss.push(avatarRoomCss(values));
  const send = values.sendArt;
  const sendLayers = send?.layers.filter(visible) ?? [];
  if (sendLayers.length) {
    const target = SEND_FRAME;
    // A static flex/grid item with z-index still stacks its contents, but the
    // absolutely positioned decorations measure from the whole form.
    const selector=target+' > #nonQRFormItems';
    const {css:paint} = await paintPlanes(sendLayers,send.images,target,store,'输入区装饰',warn,'sendArt',{
      expandSendArt:true,extraHost:{selector,z:[-2,-1],prepare:[declaration(selector,{position:'static'})]}
    });
    if (paint) sendCss.push(declaration(target,{position:'relative',isolation:'isolate'}),
      declaration(target+' > :is(#nonQRFormItems,#qr--bar,.qr--bar,#file_form)',{position:'relative','z-index':3}),paint);
  }
  for (const role of ['ai','user']) {
    const card = roleCard(role), label = role==='ai' ? 'AI' : '用户';
    const whole = values.cardArt?.layers.filter(item=>matchesRole(item,role)) ?? [];
    let cardPlanes = 0;
    if (whole.length) {
      const target = card+':not(.selected)';
      // The empty desktop/mobile delete spacer is a static child of the card.
      // A regular backdrop uses ::before. A transparent cut-out needs both.
      const backdrop=values.avatarBackdrop;
      const hasBackdrop=!!backdrop&&(backdrop.scope==='both'||backdrop.scope===role);
      const owned=hasBackdrop&&backdrop.reveal ||
        avatar?.art?.some(item=>item.extendToBody && matchesRole(item,role));
      const spacer=target+':not(:has(> .del_checkbox:is([style*="display: grid"],[style*="display:grid"]))) > .for_checkbox:empty';
      const {css:paint,used} = await paintPlanes(whole,values.cardArt.images,target,store,label+'整条消息装饰',warn,'cardArt.'+role,
        {extraHost:owned?undefined:{selector:spacer,z:[2,2],between:true,afterOnly:hasBackdrop}});
      cardPlanes = used;
      if (paint) messageCss.push(declaration(target,{position:'relative'}),paint,
        declaration(target+' > :is(.mesAvatarWrapper,.swipe_left,.swipeRightBlock,.del_checkbox)',{'z-index':3}),
        declaration(target+' > .mes_block :is(.mes_buttons,.mes_edit_buttons,summary,a,button,textarea,input,select,.mes_text:has(> #curEditTextarea))',{'z-index':3}));
    }
    const thought = values.reasoningArt?.layers.filter(item=>matchesRole(item,role)) ?? [];
    if (thought.length) {
      const target = card+reasoningBody;
      const {css:paint,used} = await paintPlanes(thought,values.reasoningArt.images,target,store,label+'思维链装饰',warn,'reasoningArt.'+role,{
        thought:values.reasoningStyle?.body
      });
      if(used>2) warn('reasoningArt.'+role+'.anchors',label+'思维链装饰','思维链没有普通首段时，部分装饰需要浏览器支持 CSS 锚点或配套绘境插件。','conditional');
      if (paint) messageCss.push(declaration(target,{position:'relative'}),paint);
    }
    const minimum=values.cardLayout?.footerHeight;
    const footerLayers = values.footerArt?.layers.filter(item=>matchesRole(item,role)) ?? [];
    const inherited=sharedFontId(values.sharedText);
    const words = visibleFooterText(values.footerText,role).map(word=>
      inherited && word.fontSource!=='library' ? {...word,fontSource:'library',font:inherited} : word);
    const block = card+' > .mes_block';
    const hasShiftingTail = footerLayers.some(layer=>!canSharePlane(layer) || layer.y<0 || layer.vertical!=='top' || layer.cover ||
      layer.imageSizing?.lockRatio && layer.imageSizing.driver==='width' && layer.widthUnit==='percent');
    const sameWords = words.length && words.every(word=>{
      const item = {...FOOTER_TEXT_DEFAULTS,...word};
      return !hasTextBox(word) && item.y>=0 && (words.length===1 || !item.firstIndent&&!item.gapBefore&&footerTextCss(word)===footerTextCss(words[0]) && item.y===0);
    });
    const overlays = words.length && footerLayers.length && !hasShiftingTail;
    const pairable = !overlays || words.every(word=>{
      const item = {...FOOTER_TEXT_DEFAULTS,...word};
      return item.x===0 && item.scaleX===1 && (item.widthMode==='full' || item.width===100);
    });
    const complex=hasShiftingTail || (minimum && words.some(needsFooterRich)) || words.length && (!sameWords || !pairable);
    // The native footer may dynamically consume any empty media/file/bias
    // host. Never assign its pseudo-elements a second, incompatible job.
    messageCss.push(await avatarArtCss(values,store,warn,role,cardPlanes,complex&&words.length>0));
    if (complex) {
      messageCss.push(...await complexFooter(block,footerLayers,words,values.footerArt?.images,store,values,warn,role,label));
      continue;
    }
    if(minimum && !words.length && !footerLayers.length)
      messageCss.push(declaration(block+'::after',{...decorative,position:'relative','min-height':px(minimum),order:90}));
    if (footerLayers.length) {
      const urls = await sources(footerLayers,values.footerArt.images,store,label+'楼尾图片与形状','footer.'+role);
      if(values.cardLayout?.footerBar)messageCss.push(declaration(card,{'--huijing-footer-art-height':px(footerHeight(footerLayers,minimum))}));
      messageCss.push(groupedPlane(block+'::after',footerLayers,urls,{'min-height':px(footerHeight(footerLayers,minimum)),
        width:'100%',order:90,'margin-block-start':'calc(12px + var(--huijing-theme-controls-space,0px))'},minimum??true));
    }
    if (sameWords && pairable) {
      const word = words[0], item = {...FOOTER_TEXT_DEFAULTS,...word};
      const font = item.fontSource==='library' && item.font;
      if (font) await store.fontFace(font,fontFamily(font),values.fontRefs,label+'楼尾装饰文字');
      const rules = footerTextCss({...word,y:0});
      const rich=words.some(needsFooterRich);
      const marker=':has(> [data-huijing-footer-rich])';
      const target=block+(rich?':not('+marker+')':'')+'::after';
      if(rich){
        const joined=block+marker;
        messageCss.push(declaration(joined,{display:'grid','grid-template-columns':'minmax(0,1fr)'}),
          ...footerCompanionRows(joined,101+words.length));
        if(footerLayers.length)messageCss.push(declaration(joined+'::after',{'grid-row':'100 / span '+words.length,'grid-column':1,'z-index':0}));
      }
      messageCss.push(declaration(target,{...decorative,...minimum&&{'min-height':px(minimum)},content:themeCssString(words.map(item=>item.content).join('\n'))+' / ""',position:'relative',
        'margin-block-start':'calc(12px + var(--huijing-theme-controls-space,0px))','padding-block-start':px(item.y),
        'white-space':'pre-wrap','overflow-wrap':'anywhere','transform-origin':'left top',order:90}));
      messageCss.push('html '+target+'{'+rules+'}');
    }
    if (sameWords&&pairable || footerLayers.length&&!hasShiftingTail) {
      const companion = block+(words.some(needsFooterRich)?':not(:has(> [data-huijing-footer-rich]))':'')+':has(> '+nativeTail+')';
      messageCss.push(declaration(companion,{display:'flex','flex-direction':'column'}),
        declaration(companion+' > '+nativeTail,{order:91}),
        declaration(companion+'::after',{'margin-block-start':'12px'}));
    }
  }
  return {send:sendCss, message:messageCss};
}
