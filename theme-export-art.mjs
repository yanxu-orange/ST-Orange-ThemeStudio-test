import {hasExplicitAvatarGeometry,wideBodyCompanion} from './chat-avatar.mjs';
import {avatarLayerSlots} from './theme-export-avatar-slots.mjs';
import {messageAnchors,messageAnchorScope,messageHeadingAnchors} from './theme-export-anchors.mjs';
import {METADATA_ITEMS,metadataArrangement,metadataCaption,metadataItem} from './chat-metadata.mjs';
import {attachedForRole,AVATAR_IN_ORDER} from './avatar-attached.mjs';
import {avatarScopedValue} from './chat-avatar.mjs';
import {CHAT_CARD} from './chat-layout.mjs';
import {FOOTER_ART_BASE} from './footer-text-paint.mjs';
import {footerTextCss,FOOTER_TEXT_DEFAULTS,visibleFooterText} from './footer-text.mjs';
import {fontFamily} from './font-library.mjs';
import {dataUrlToBlob,inspectImageBlob} from './image-processing.mjs';
import {canReplaceNativePageTitle,headContentFont,pageWorkshopTitle,PAGE_HEAD_HOSTS,PAGE_HEAD_IMAGE_PX} from './page-head-content.mjs';
import {SEND_FRAME} from './send-frame.mjs';
import {unitCss} from './send-art-model.mjs';
import {shapeDataUrl} from './shape-assets.mjs';
import {TAVERN_PAGES} from './tavern-page-roots.mjs';
import {themeCssString} from './theme-export-resources.mjs';
import {assemblyMarkup,layerEnvelope,orderedLayerRuns,wrappedArtwork} from './theme-export-art-layer.mjs';

const px = value=>value+'px';
const nativeTail = ':is(.otl-footer,.otl-native-footer,.lantai-latest-summary,.lantai-workshop-results,.lantai-round-record,.lantai-world-briefing)';
const declaration = (target,style)=>'html '+target+'{'+Object.entries(style)
  .map(([key,value])=>key+':'+value+'!important').join(';')+'}';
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
  const height = footer === true && heightUnit === 'percent' ? px(heightValue*FOOTER_ART_BASE/100) : length(heightValue,heightUnit);
  const x = length(layer.x,layer.offsetUnit);
  const y = footer === true && layer.offsetUnit === 'percent' ? px(layer.y*FOOTER_ART_BASE/100) : length(layer.y,layer.offsetUnit);
  return {width:size?.lockRatio&&size.driver==='height' ? 'auto' : width,
    height:size?.lockRatio&&size.driver==='width' ? 'auto' : height,[layer.side]:x,[layer.vertical]:y,
    ...size?.lockRatio ? {'aspect-ratio':size.ratio} : {}};
}

// Unit-opacity layers that already have a usable image aspect can share one paint plane.
function canSharePlane(layer) {
  if (layer.rotation || layer.opacity !== 100) return false;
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
  const x=backgroundOffset(box[layer.side],naturalLength(box.width,box.height,ratio));
  const y=backgroundOffset(box[layer.vertical],naturalLength(box.height,box.width,ratio ? 1/ratio : undefined));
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

async function sources(layers,images,store,region,field) {
  return Promise.all(layers.map(async layer=>layer.kind === 'shape' ? shapeDataUrl(layer) :
    store.image(images[layer.asset],region,'local-image',false,
      {key:field.replaceAll('.','-')+'-layer-'+layer.id,name:layer.name})));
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
    position:layer.cover ? size.focalX+'% '+size.focalY+'%' : layer.side+' '+offsets.x+' '+layer.vertical+' '+offsets.y};
}

const background = entries=>({'background-image':entries.map(v=>v.image).join(','),
  'background-size':entries.map(v=>v.size).join(','),'background-position':entries.map(v=>v.position).join(','),
  'background-repeat':'no-repeat'});

function independentPlane(target,layer,url,placement,box=artBox(layer)) {
  const size = layer.imageSizing;
  const fit = layer.kind === 'shape' || size.fit === 'fill' && !layer.cover ? '100% 100%' : layer.cover ? 'cover' : size.fit;
  const focus = size ? size.focalX+'% '+size.focalY+'%' : 'center';
  const {inset,...plane} = placement;
  return declaration(target,{...decorative,...plane,...box,
    'background-image':imageUrl(url),'background-size':fit,'background-position':focus,'background-repeat':'no-repeat',
    opacity:layer.opacity/100,transform:'rotate('+layer.rotation+'deg)'});
}

const isResponsiveLock = layer=>layer.imageSizing?.lockRatio &&
  (layer.imageSizing.driver==='width' ? layer.widthUnit : layer.imageSizing.heightUnit)==='percent';

function assemblyImage(layer,box,src) {
  const size=layer.imageSizing;
  return {src,box,
    fit:layer.kind==='shape' ? 'fill' : layer.cover ? 'cover' : size.fit,
    focus:size ? size.focalX+'% '+size.focalY+'%' : 'center',rotation:layer.rotation,opacity:layer.opacity/100};
}

async function packPlanes(layers,images,design,footer=false) {
  const planes = [];
  const eligible = new Map();
  for (const layer of layers) {
    const box = artBox(layer,footer,design);
    const directly=canSharePlane(layer);
    const src = layer.kind==='shape' ? shapeDataUrl(layer) : images[layer.asset].image;
    const canCompose = async ()=>{
      if (layer.kind==='shape') return true;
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

async function packedBackground(entries,images,store,region,design,field,footer=false) {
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
  for (const {layer,wrapper,composite} of entries) {
    if (composite) {run.push({layer});continue;}
    flatten();
    if (!wrapper) {
      const [url] = await sources([layer],images,store,region,field);
      paint.push(backgroundEntry(layer,url,footer,design));
    } else {
      const source=store.derivedArtwork(wrapper.source,region,layer.name);
      paint.push({size:wrapper.size,position:wrapper.position,image:imageUrl(source)});
    }
  }
  flatten();
  return background(paint.reverse());
}

async function paintPlanes(layers,images,target,slots,store,region,warn,field) {
  const native = artPlanes(layers);
  const packed = native.length > slots.length || native.some(plane=>!plane.shared && isResponsiveLock(plane.layers[0]));
  const planes = packed ? await packPlanes(layers,images) :
    native.map(({shared,layers:items})=>({shared,entries:items.map(layer=>({layer}))}));
  const result = [];
  for (const plane of planes) {
    const [first] = plane.entries;
    if (result.length >= slots.length) {
      const names = plane.entries.map(({layer})=>layer.name).join('、');
      warn(field,region+' · '+names,'独立主题需要额外响应式绘制层，暂未携带这些图层。');
      continue;
    }
    const pseudo = target+slots[result.length], placement = {position:'absolute',inset:'0','z-index':1+result.length};
    if (plane.shared) {
      result.push(declaration(pseudo,{...decorative,...placement,...await packedBackground(plane.entries,images,store,region,undefined,field)}));
    } else {
      const [url] = await sources([first.layer],images,store,region,field);
      result.push(independentPlane(pseudo,first.layer,url,placement));
    }
  }
  return {css:result.join('\n'),used:result.length};
}

function footerHeight(layers) {
  return Math.max(0,...layers.map(layer=>{
    const {top,height} = artBox(layer,true);
    const drawn = height==='auto' ? layer.width/layer.imageSizing.ratio : parseFloat(height);
    return parseFloat(top)+drawn;
  }));
}

const footerHosts = ['.mes_media_wrapper','.mes_file_wrapper','.mes_bias'];
const MAX_FOOTER_WORDS = 2 * footerHosts.length;

async function complexFooter(block,layers,words,images,store,values,warn,role,label) {
  const output=[], field='footerArt.'+role, tail='消息底部装饰';
  const planes=await packPlanes(layers,images,undefined,'viewport');
  const supported=planes.filter(plane=>plane.shared).flatMap(plane=>plane.entries);
  const omitted=planes.filter(plane=>!plane.shared).flatMap(plane=>plane.entries).map(({layer})=>layer.name);
  if (omitted.length) warn(field,label+tail+' · '+omitted.join('、'),'这组装饰的尺寸随区域变化或素材无法预绘制，未全部带入。','omitted');
  const paint=supported.length ? await packedBackground(supported,images,store,label+tail,undefined,field,'viewport') : {};
  // A completed message provides up to three empty native placeholders. Reuse
  // only empty nodes and recompute the available slots through CSS as media arrives.
  const wordStyles=await Promise.all(words.slice(0,MAX_FOOTER_WORDS).map(async word=>{
    const item={...FOOTER_TEXT_DEFAULTS,...word};
    const font=item.fontSource==='library' && item.font;
    if (font) await store.fontFace(font,fontFamily(font),values.fontRefs,label+tail);
    return {item,sizing:Object.fromEntries(footerTextCss(word).split(';').map(entry=>{
      const colon=entry.indexOf(':');return [entry.slice(0,colon),entry.slice(colon+1)];
    }))};
  }));
  if (words.length>1)
    warn('footerText.'+role+'.availableRows',label+'消息底部的装饰文字','没有媒体或附件占位的普通消息最多保留六段；原生节点不足时会减少可摆放的段数。','conditional');
  const dynamicHeight=supported.some(({layer})=>isResponsiveLock(layer));
  const occupiedHeight=({layer,wrapper})=>{
    if (layer.cover) return px(FOOTER_ART_BASE);
    const box=artBox(layer,true);
    const size=wrapper ? wrapper.size.split(' ').at(-1) : box.height==='auto' ?
      layer.widthUnit==='percent' ? layer.width/layer.imageSizing.ratio+'cqi' : px(layer.width/layer.imageSizing.ratio) : box.height;
    const top=Math.max(0,parseFloat(box.top ?? box.bottom) || 0);
    return 'calc('+size+' + '+px(top)+')';
  };
  const minArtHeight=supported.length?'max('+px(FOOTER_ART_BASE)+', '+supported.map(occupiedHeight).join(', ')+')':'0px';
  const gap='calc(12px + var(--huijing-theme-controls-space,0px))';
  for (let mask=0;mask<1<<footerHosts.length;mask++) {
    const active=footerHosts.filter((_,i)=>mask & (1<<i));
    const ready=footerHosts.map((host,i)=>mask & (1<<i) ? ':has(> '+host+':empty)' : ':not(:has(> '+host+':empty))').join('');
    const root=block+ready;
    const slots=active.flatMap(host=>['::before','::after'].map(p=>root+' > '+host+':empty'+p));
    const count=Math.min(wordStyles.length,slots.length);
    const useFallback=!count && wordStyles.length;
    if (!supported.length && !count && !useFallback) continue;
    const row=100;
    output.push(declaration(root,{display:'grid','grid-template-columns':'minmax(0,1fr)',...dynamicHeight && {'container-type':'inline-size'}}),
      declaration(root+' > '+nativeTail,{'grid-row':row+Math.max(1,count)+1,'grid-column':1}));
    const backdrop=root+'::after';
    const backdropStyle={...decorative,...paint,position:'relative','grid-row':row+' / span '+Math.max(1,count),'grid-column':1,
      'min-block-size':minArtHeight,'margin-block-start':gap,'z-index':0};
    if (useFallback) {
      const {item,sizing}=wordStyles[0];
      Object.assign(backdropStyle,sizing,{content:themeCssString(item.content)+' / ""','white-space':'pre-wrap','overflow-wrap':'anywhere'});
    }
    output.push(declaration(backdrop,backdropStyle));
    for (const host of active.slice(0,Math.ceil(count/2)))
      output.push(declaration(root+' > '+host+':empty',{display:'contents'}));
    for (let i=0;i<count;i++) {
      const {item,sizing}=wordStyles[i];
      output.push(declaration(slots[i],{...decorative,...sizing,content:themeCssString(item.content)+' / ""',position:'relative',
        'grid-column':1,'grid-row':row+i,'z-index':1,'min-width':'0','white-space':'pre-wrap','overflow-wrap':'anywhere','transform-origin':'left top',
        ...(i===0?{'margin-block-start':gap}:{}),
        'padding-block-end':px(Math.max(0,item.y))}));
    }
  }
  return output;
}

export const staticArtFields = ['sendArt','cardArt','reasoningArt','footerArt','footerText','pageHeadContent','avatarDecor','avatarDecorAssets'];

const headingText = {'white-space':'pre-wrap','overflow-wrap':'anywhere',overflow:'hidden'};

async function headWordStyle({font,align,color,size,weight,lineHeight,scaleX},store,refs,region) {
  const family = fontFamily(font);
  if (family) await store.fontFace(font,family,refs,region);
  return {...headingText,'font-size':px(size),'line-height':lineHeight,'font-weight':weight,'text-align':align,
    ...(color ? {color} : {}),...(family ? {'font-family':themeCssString(family)+',var(--mainFontFamily,sans-serif)'} : {}),
    ...(scaleX !== undefined && scaleX!==1 ? {scale:scaleX+' 1','transform-origin':'left top'} : {})};
}

function pageHostSlots(root,page) {
  // Use existing non-interactive page wrappers, not buttons or inputs.
  const pseudo=node=>[node+'::before',node+'::after'];
  if(page==='home') return [
    root+'::after',...pseudo(root+' > .welcomeHeader'),
    ...pseudo(root+' > .welcomeHeader > .recentChatsTitle'),
    ...pseudo(root+' > .welcomeHeader > .welcomeShortcuts'),
  ];
  if(page==='characters') return [
    root+'::before',...pseudo(root+' > #right-nav-panel-tabs'),
    ...pseudo(root+' > #right-nav-panel-tabs > #rm_button_selected_ch'),
  ];
  const blocks=':is(div,section,header,fieldset):not([hidden],.displayNone,[style*="display: none"],[style*="display:none"])';
  return [root+'::after',...[1,2,3].flatMap(i=>pseudo(root+' > :nth-child('+i+' of '+blocks+')'))];
}

function layeredFallbackHeading(node,first,title) {
  if (title || !first) return '';
  const anchor='--huijing-theme-layered-page';
  return '@supports (anchor-scope:'+anchor+') and (top:anchor(top)){'+
    declaration(node,{content:'""',padding:0,scale:'none'})+'}';
}

async function layeredPageCss({page,root,anchorNode,layers,basePaint,images,store,values,field,name,warn}) {
  const runs=orderedLayerRuns(layers), slots=pageHostSlots(root,page), anchor='--huijing-theme-layered-page';
  const head='120';
  const css=[declaration(root,{...page==='characters'||page==='home'?{position:'relative'}:{},'anchor-scope':anchor}),
    declaration(anchorNode,{'background-image':'none',...basePaint,'anchor-name':anchor})];
  if (page==='home') css.push(declaration(root+' > .welcomeHeaderTitle',{position:'relative','z-index':head}));
  const skipped=[];
  for (const run of runs) {
    const slot=slots.shift();
    if (!slot) { skipped.push(...run.art?.map(l=>l.name) ?? [run.word.text.slice(0,24)]); continue; }
    const place={position:'absolute','position-anchor':anchor,inset:'auto','z-index':2+run.index,margin:0};
    if (run.word) {
      const word=run.word;
      const typography=await headWordStyle({...word,font:word.fontSource==='library' ? word.font : undefined},store,values.fontRefs,name+'装饰文字');
      css.push(declaration(slot,{...decorative,...typography,...place,content:themeCssString(word.text)+' / ""',
        'white-space':'pre-wrap','overflow-wrap':'anywhere',
        top:'calc(anchor(top) + '+px(word.y)+')',
        left:'calc(anchor(left) + anchor-size(width) * '+word.x/100+')',
        width:word.widthMode==='percent' ? 'calc(anchor-size(width) * '+word.width/100+')' : 'auto','max-width':'anchor-size(width,100%)'}));
    } else {
      const groups=await packPlanes(run.art,images,undefined);
      const drawable=groups.filter(plane=>plane.shared).flatMap(plane=>plane.entries);
      skipped.push(...groups.filter(plane=>!plane.shared).flatMap(plane=>plane.entries.map(({layer})=>layer.name)));
      if (drawable.length) css.push(declaration(slot,{...decorative,...place,
        inset:'anchor(top) anchor(right) anchor(bottom) anchor(left)',
        ...await packedBackground(drawable,images,store,name,undefined,field)}));
    }
  }
  if (skipped.length) warn(field+'.layerLimit',name+' · '+skipped.join('、'),
    '这些装饰不会出现在独立导出的主题里。','omitted');
  warn(field+'.layerBrowser',name+'的图文叠放',
    '支持 CSS 锚点的浏览器保留独立的图文顺序；个别酒馆页面中的原生布局变化可能减少可绘制位置。','conditional');
  return '@supports (anchor-scope:'+anchor+') and (top:anchor(top)){'+css.join('\n')+'}';
}

export async function staticPageHeads(values,store,warn) {
  const content = values.pageHeadContent;
  const css = [], replacement = new Set();
  for (const [page,entry] of Object.entries(content?.pages ?? {})) {
    const name = (TAVERN_PAGES[page]?.name ?? '首页')+'顶部区域';
    const field = 'pageHeadContent.'+page;
    const title = pageWorkshopTitle(entry,page);
    const image = entry.image?.visible!==false && entry.image;
    const layers = (entry.layers ?? []).filter(layer=>layer.kind==='text' ? layer.visible!==false && layer.text.trim() : visible(layer));
    if (!image && !title && !layers.length) continue;
    const words = layers.filter(layer=>layer.kind==='text');
    const paintEntries=(await packPlanes(layers.filter(layer=>layer.kind!=='text'),content.images,undefined))
      .filter(plane=>plane.shared).flatMap(plane=>plane.entries);
    const firstWordIndex=layers.findIndex(layer=>layer.kind==='text');
    const front=firstWordIndex>=0 && !title && words.length===1 ?
      paintEntries.filter(({layer})=>layers.indexOf(layer)>firstWordIndex) : [];
    const artworks=front.length ? paintEntries.filter(item=>!front.includes(item)) : paintEntries;
    const draftWords=words.slice(0,title || front.length ? 1 : 2);
    const expanded=words.length>=2 && layers.slice(firstWordIndex+1).some(layer=>layer.kind!=='text') ||
      words.length>(title?1:2);
    const misplaced=firstWordIndex>=0 && !front.length && paintEntries.some(({layer})=>layers.indexOf(layer)>firstWordIndex);
    if (!expanded && (paintEntries.length+words.length!==layers.length || draftWords.length!==words.length || misplaced))
      warn(field+'.layers',name+'的部分图层','已保留可独立绘制的图文，过多交错层或随容器变形的图层仍可能简化。');
    if (!image && !title && !paintEntries.length && !draftWords.length) continue;
    const target = PAGE_HEAD_HOSTS[page];
    const pin = page==='characters' ? target+' > #rm_PinAndTabs' : '';
    const geometry = entry.geometry;
    const side = 'min('+px(geometry?.side ?? 0)+',max(0px,50% - 16px))';
    const top = px(geometry?.top ?? 0);
    const style = {...decorative,'inline-size':'calc(100% - '+side+' * 2)','margin-inline':'auto','margin-block-start':top,
      'grid-column':'1 / -1','flex':'0 0 auto',overflow:'hidden'};
    const url = image && await store.image(content.images[image.asset],name,'local-image',false,{key:'page-head-'+page+'-primary',name:'顶部主图'});
    if (url || paintEntries.length) {
      const main = url && {image:imageUrl(url),size:image.fit ?? 'cover',position:(image.x ?? 50)+'% '+(image.y ?? 50)+'%'};
      const paint = paintEntries.length ? await packedBackground(paintEntries,content.images,store,name,undefined,field) : {};
      if (main) {
        const base = background([main]);
        for (const key of Object.keys(base)) paint[key] = paint[key] ? paint[key]+','+base[key] : base[key];
      }
      Object.assign(style,paint);
    }
    const fixed = paintEntries.length || draftWords.length || geometry?.mode==='fixed' || url && geometry?.mode!=='ratio';
    if (fixed) style['block-size'] = px(geometry?.height ?? PAGE_HEAD_IMAGE_PX);
    else if (url && geometry?.mode==='ratio') {
      const {width,height} = await inspectImageBlob(dataUrlToBlob(content.images[image.asset].image));
      style['aspect-ratio'] = width+' / '+height;
    }
    if (page==='home' && entry.placement?.mode==='overlay') {
      css.push(declaration(target,{display:'grid','grid-template-columns':'minmax(0,1fr)'}),
        declaration(target+' > .welcomeHeaderTitle',{'grid-row':1,'grid-column':1,position:'relative','align-self':'start','z-index':2}));
      Object.assign(style,{'grid-row':1,'grid-column':1,'z-index':0});
    }
    const first = !title && draftWords.shift();
    if (title) {
      Object.assign(style,await headWordStyle({font:headContentFont(title),align:title.align ?? 'left',color:title.color,
        size:title.size ?? 22,weight:title.weight ?? 400,lineHeight:title.lineHeight ?? 1.35},store,values.fontRefs,name+'标题'),
        {content:themeCssString(title.text),padding:'8px 12px',display:'flex','align-items':'safe center',
          'justify-content':{left:'start',center:'center',right:'end'}[title.align ?? 'left'],
          ...(title.letterSpacing!==undefined ? {'letter-spacing':px(title.letterSpacing)} : {})});
      if (canReplaceNativePageTitle(page) && entry.titleDisplay==='new') replacement.add(page);
    } else if (first) {
      Object.assign(style,await headWordStyle({...first,font:first.fontSource==='library' ? first.font : undefined},store,values.fontRefs,name+'装饰文字'),
        {content:themeCssString(first.text),'padding-block-start':px(Math.max(0,first.y)),
          'padding-inline-start':Math.max(0,first.x)+'%',
          'padding-inline-end':Math.max(0,100-first.x-(first.widthMode==='percent' ? first.width : 100))+'%'});
    }
    css.push(declaration(pin ? pin+'::after' : target+'::before',pin ? {...style,order:99,'flex-basis':'100%'} : style));
    if (expanded) {
      const root=pin || target, anchorNode=pin ? pin+'::after' : target+'::before';
      const basePaint=url ? background([{image:imageUrl(url),size:image.fit ?? 'cover',position:(image.x ?? 50)+'% '+(image.y ?? 50)+'%'}]) : {};
      css.push(layeredFallbackHeading(anchorNode,first,title));
      css.push(await layeredPageCss({page,root,anchorNode,layers,basePaint,images:content.images,store,values,field,name,warn}));
      continue;
    }
    if (front.length) {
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
      css.push(declaration(target+'::after',{...decorative,...wordStyle,content:themeCssString(word.text),
        position:'absolute',inset:'auto',top:'calc('+top+' + '+px(word.y)+')',left:'calc('+side+' + '+word.x+'%)',
        width:word.widthMode==='percent' ? word.width+'%' : 'auto','max-width':'100%','z-index':2}));
    }
  }
  return {css:css.join('\n'),replacement};
}

async function avatarArtCss(values,store,warn,role,reserved) {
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
    const tailOwned=blockOwned ||
      visibleFooterText(values.footerText,role).length>0 ||
      (values.footerArt?.layers ?? []).some(layer=>matchesRole(layer,role));
    const wrapperOwned=!!values.floralMobileFinish || !!decor.attached?.layers.some(layer=>matchesRole(layer,role)) ||
      (!!photo?.framing?.frame && photo.framing.frame!=='none') || !!photo?.framing?.transition?.enabled || !!photo?.rotation;
    const slots=avatarLayerSlots(root,{cardUsed:reserved,blockOwned,tailOwned,wrapperOwned});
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
        const appearance=await headWordStyle({font:item.fontSource==='library' ? item.font : undefined,
          align:'left',color:item.color,size:item.size,weight:item.weight ?? 'inherit',lineHeight:item.lineHeight,scaleX:item.scaleX},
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
          ...await packedBackground(group.entries,images,store,label+'装饰',design,'avatar-area.'+role)}));
        else {
          const [src]=await sources([first],images,store,label+'装饰','avatar-area.'+role);
          const box=artBox(first,false,design);
          if (box.width.endsWith('%')) box.width=parseFloat(box.width)+'cqi';
          const horizontal=box[first.side].endsWith('%') ? parseFloat(box[first.side])+'cqi' : box[first.side];
          const right='anchor('+anchor+' right)';
          box[first.side]='calc('+(first.side==='left'?left:right)+' + '+horizontal+')';
          box[first.vertical]='calc('+(first.vertical==='top'?top:bottom)+' + '+box[first.vertical]+')';
          rendered.push(independentPlane(slot,first,src,{position:'absolute','position-anchor':avatarEdge,
            'z-index':stack('art:'+first.id)},box));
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
    const gutter = px(values.cardLayout?.padding ?? 10);
    const headerBottom = 'min(anchor('+anchor+' bottom),anchor('+avatarEdge+' bottom))';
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
        const bounds = {top:gutter,left:gutter,right:gutter,bottom:headerBottom};
        rendered.push(declaration(slot[0],{...decorative,...placement,...bounds,
          ...await packedBackground(plane.entries,images,store,label+'装饰',design,'avatar-area.'+role)}));
      } else {
        const [url] = await sources([layer],images,store,label+'装饰','avatar-area.'+role);
        const box = artBox(layer,false,design);
        if (box.width.endsWith('%')) box.width = parseFloat(box.width)+'cqi';
        const horizontal = box[layer.side];
        box[layer.side] = 'calc('+gutter+' + '+box[layer.side]+')';
        box[layer.vertical] = layer.vertical==='top' ? 'calc('+gutter+' + '+box.top+')' :
          'calc('+headerBottom+' + '+box.bottom+')';
        const length = value=>design ? 100*value/design+'cqi' : px(value);
        const clipping = ['top','right','bottom','left'].map(edge=>{
          if (edge===layer.side) return length(Math.max(0,-layer.x));
          if (edge===layer.vertical) return length(Math.max(0,-layer.y));
          if ((edge==='left'||edge==='right') && box.width!=='auto') return 'max(0px,calc('+box.width+' + '+horizontal+' - 100cqi))';
          return '0px';
        });
        rendered.push(independentPlane(slot[0],layer,url,{...placement,'clip-path':'inset('+clipping.join(' ')+')'},box));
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
    const appearance = await headWordStyle({font:item.fontSource==='library' ? item.font : undefined,align:'left',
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
    const frame = photo?.framing;
    const taken = index===0 ? fill && frame?.transition?.enabled : !!frame?.frame && frame.frame!=='none' ||
      !fill && photo?.border!==false && !!frame;
    const field = 'avatar-attached.'+role, region = label+'随头像移动的装饰';
    const canBorrow = !(photo?.rotation) && !(index===0 && fill && layers.length || index===1 && localFillWord && supportedText.length);
    const nativeSlot = !taken || canBorrow;
    // Keep ordinary layers even if one rotated or partially transparent
    // image cannot be represented in the same drawing slot.
    const packed = nativeSlot ? await packPlanes(group,images,design) : [];
    const supported = packed.filter(plane=>plane.shared).flatMap(plane=>plane.entries);
    const missed = group.filter(layer=>!supported.some(entry=>entry.layer.id===layer.id));
    if (missed.length) warn('avatarDecor.'+role+'.attached.'+index,region+' · '+missed.map(layer=>layer.name).join('、'),
      '独立主题没有合适的绘制位置，未携带这些层。', 'omitted');
    if (!supported.length) continue;
    const paint = await packedBackground(supported,images,store,region,design,field);
    const pseudo = index===0?'::before':'::after';
    if (taken) {
      const edge='--huijing-theme-attached-avatar';
      css.push('@supports (anchor-scope: '+edge+') and (top: anchor(top)){'+
        declaration(wrapper,{position:'relative',isolation:'isolate','anchor-scope':edge})+
        declaration(portrait,{position:'relative','anchor-name':edge,'z-index':2})+
        declaration(wrapper+pseudo,{...decorative,...paint,position:'absolute','position-anchor':edge,
          inset:'anchor(top) anchor(right) anchor(bottom) anchor(left)','z-index':index===0?1:3})+'}');
      warn('avatarDecor.'+role+'.attached.'+index+'.anchors',region,'与头像框或颜色过渡同时使用时，需要浏览器支持 CSS 锚点。','conditional');
    } else css.push(declaration(portrait,{position:'relative',isolation:'isolate'}),
      declaration(portrait+' > img',{position:'relative','z-index':0}),
      declaration(portrait+pseudo,{...decorative,...paint,position:'absolute',inset:'0','z-index':index===0?-1:1}));

  }
  return css.filter(Boolean).join('\n');
}

export async function staticArtCss(values,store,warn,reasoningBody) {
  const sendCss = [], messageCss = [];
  const send = values.sendArt;
  const sendLayers = send?.layers.filter(visible) ?? [];
  if (sendLayers.length) {
    const target = SEND_FRAME;
    const {css:paint} = await paintPlanes(sendLayers,send.images,target,['::before','::after'],store,'输入区装饰',warn,'sendArt');
    if (paint) sendCss.push(declaration(target,{position:'relative',isolation:'isolate'}),
      declaration(target+' > :is(#nonQRFormItems,#qr--bar,.qr--bar,#file_form)',{position:'relative','z-index':3}),paint);
  }
  for (const role of ['ai','user']) {
    const card = roleCard(role), label = role==='ai' ? 'AI' : '用户';
    const whole = values.cardArt?.layers.filter(item=>matchesRole(item,role)) ?? [];
    let cardPlanes = 0;
    if (whole.length) {
      const target = card+':not(.selected)';
      const {css:paint,used} = await paintPlanes(whole,values.cardArt.images,target,['::before','::after'],store,label+'整条消息装饰',warn,'cardArt.'+role);
      cardPlanes = used;
      if (paint) messageCss.push(declaration(target,{position:'relative'}),paint,
        declaration(target+' > :is(.mesAvatarWrapper,.swipe_left,.swipeRightBlock,.del_checkbox)',{'z-index':3}),
        declaration(target+' > .mes_block :is(.mes_buttons,.mes_edit_buttons,summary,a,button,textarea,input,select,.mes_text:has(> #curEditTextarea))',{'z-index':3}));
    }
    messageCss.push(await avatarArtCss(values,store,warn,role,cardPlanes));
    const thought = values.reasoningArt?.layers.filter(item=>matchesRole(item,role)) ?? [];
    if (thought.length) {
      const target = card+reasoningBody;
      const {css:paint} = await paintPlanes(thought,values.reasoningArt.images,target,['::before','::after'],store,label+'思维链装饰',warn,'reasoningArt.'+role);
      if (paint) messageCss.push(declaration(target,{position:'relative'}),paint);
    }
    const footerLayers = values.footerArt?.layers.filter(item=>matchesRole(item,role)) ?? [];
    const words = visibleFooterText(values.footerText,role);
    const block = card+' > .mes_block';
    const hasShiftingTail = footerLayers.some(layer=>!canSharePlane(layer) || layer.y<0 || layer.vertical==='bottom' || layer.cover ||
      layer.imageSizing?.lockRatio && layer.imageSizing.driver==='width' && layer.widthUnit==='percent');
    const sameWords = words.length && words.every(word=>{
      const item = {...FOOTER_TEXT_DEFAULTS,...word};
      return item.y>=0 && (words.length===1 || footerTextCss(word)===footerTextCss(words[0]) && item.y===0);
    });
    const overlays = words.length && footerLayers.length && !hasShiftingTail;
    const pairable = !overlays || words.every(word=>{
      const item = {...FOOTER_TEXT_DEFAULTS,...word};
      return item.x===0 && item.scaleX===1 && (item.widthMode==='full' || item.width===100);
    });
    if (hasShiftingTail || words.length && (!sameWords || !pairable)) {
      messageCss.push(...await complexFooter(block,footerLayers,words,values.footerArt?.images,store,values,warn,role,label));
      continue;
    }
    if (footerLayers.length) {
      const urls = await sources(footerLayers,values.footerArt.images,store,label+'楼尾图片与形状','footer.'+role);
      messageCss.push(groupedPlane(block+'::after',footerLayers,urls,{'min-height':px(footerHeight(footerLayers)),
        width:'100%',order:90,'margin-block-start':'calc(12px + var(--huijing-theme-controls-space,0px))'},true));
    }
    if (sameWords && pairable) {
      const word = words[0], item = {...FOOTER_TEXT_DEFAULTS,...word};
      const font = item.fontSource==='library' && item.font;
      if (font) await store.fontFace(font,fontFamily(font),values.fontRefs,label+'楼尾装饰文字');
      const rules = footerTextCss({...word,y:0});
      const target = block+'::after';
      messageCss.push(declaration(target,{...decorative,content:themeCssString(words.map(item=>item.content).join('\n'))+' / ""',position:'relative',
        'margin-block-start':'calc(12px + var(--huijing-theme-controls-space,0px))','padding-block-start':px(item.y),
        'white-space':'pre-wrap','overflow-wrap':'anywhere','transform-origin':'left top',order:90}));
      messageCss.push('html '+target+'{'+rules+'}');
    }
    if (sameWords&&pairable || footerLayers.length&&!hasShiftingTail) {
      const companion = block+':has(> '+nativeTail+')';
      messageCss.push(declaration(companion,{display:'flex','flex-direction':'column'}),
        declaration(companion+' > '+nativeTail,{order:91}),
        declaration(companion+'::after',{'margin-block-start':'12px'}));
    }
  }
  return {send:sendCss, message:messageCss};
}
