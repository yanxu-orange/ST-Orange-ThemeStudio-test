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
import {layerEnvelope,wrappedArtwork} from './theme-export-art-layer.mjs';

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
  const height = footer && heightUnit === 'percent' ? px(heightValue*FOOTER_ART_BASE/100) : length(heightValue,heightUnit);
  const x = length(layer.x,layer.offsetUnit);
  const y = footer && layer.offsetUnit === 'percent' ? px(layer.y*FOOTER_ART_BASE/100) : length(layer.y,layer.offsetUnit);
  return {width:size?.lockRatio&&size.driver==='height' ? 'auto' : width,
    height:size?.lockRatio&&size.driver==='width' ? 'auto' : height,[layer.side]:x,[layer.vertical]:y,
    ...size?.lockRatio ? {'aspect-ratio':size.ratio} : {}};
}

// Unit-opacity layers that already have a usable image aspect can share one paint plane.
function canSharePlane(layer) {
  if (layer.rotation || layer.opacity !== 100) return false;
  return layer.kind === 'shape' || layer.cover || layer.imageSizing.fit === 'fill' || layer.imageSizing.lockRatio;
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

async function sources(layers,images,store,region) {
  return Promise.all(layers.map(async layer=>layer.kind === 'shape' ? shapeDataUrl(layer) :
    store.image(images[layer.asset],region+' · '+layer.name)));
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
  return {image:imageUrl(url),size:layer.cover ? 'cover' : box.width+' '+box.height,
    position:layer.cover ? size.focalX+'% '+size.focalY+'%' : layer.side+' '+box[layer.side]+' '+layer.vertical+' '+box[layer.vertical]};
}

const background = entries=>({'background-image':entries.map(v=>v.image).join(','),
  'background-size':entries.map(v=>v.size).join(','),'background-position':entries.map(v=>v.position).join(','),
  'background-repeat':'no-repeat'});

function independentPlane(target,layer,url,placement,box=artBox(layer)) {
  const size = layer.imageSizing;
  const fit = layer.kind === 'shape' || size.fit === 'fill' && !layer.cover ? '100% 100%' : layer.cover ? 'cover' : size.fit;
  const focus = size ? size.focalX+'% '+size.focalY+'%' : 'center';
  const {inset,...plane} = placement;
  const width = box.width==='auto' ? 'calc('+box.height+' * '+size.ratio+')' : box.width;
  const height = box.height==='auto' ? 'calc('+box.width+' / '+size.ratio+')' : box.height;
  return declaration(target,{...decorative,...plane,...box,width,height,
    'background-image':imageUrl(url),'background-size':fit,'background-position':focus,'background-repeat':'no-repeat',
    opacity:layer.opacity/100,transform:'rotate('+layer.rotation+'deg)'});
}

const isResponsiveLock = layer=>layer.imageSizing?.lockRatio &&
  (layer.imageSizing.driver==='width' ? layer.widthUnit : layer.imageSizing.heightUnit)==='percent';

async function packPlanes(layers,images,design) {
  const planes = [];
  for (const layer of layers) {
    const box = artBox(layer,false,design);
    const envelope = !layer.cover && !canSharePlane(layer) && layerEnvelope(layer,box);
    const wrapper = envelope ? await wrappedArtwork(layer,box,envelope,
      layer.kind==='shape' ? shapeDataUrl(layer) : images[layer.asset].image) : undefined;
    const shared = !!wrapper || canSharePlane(layer);
    const entry = {layer,wrapper};
    if (shared && planes.at(-1)?.shared) planes.at(-1).entries.push(entry);
    else planes.push({shared,entries:[entry]});
  }
  return planes;
}

async function packedBackground(entries,images,store,region,design) {
  const paint = [];
  for (const {layer,wrapper} of entries) {
    if (!wrapper) {
      const [url] = await sources([layer],images,store,region);
      paint.push(backgroundEntry(layer,url,false,design));
    }
    else {
      if (layer.kind==='image') await store.image(images[layer.asset],region+' · '+layer.name,'local-image',true);
      paint.push({...wrapper,image:imageUrl(wrapper.source)});
    }
  }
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
    if (result.length >= slots.length || !plane.shared && isResponsiveLock(first.layer)) {
      const names = plane.entries.map(({layer})=>layer.name).join('、');
      warn(field,region+' · '+names,'独立主题需要额外响应式绘制层，暂未携带这些图层。');
      continue;
    }
    const pseudo = target+slots[result.length], placement = {position:'absolute',inset:'0','z-index':1+result.length};
    if (plane.shared) {
      result.push(declaration(pseudo,{...decorative,...placement,...await packedBackground(plane.entries,images,store,region)}));
    } else {
      const [url] = await sources([first.layer],images,store,region);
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

export const staticArtFields = ['sendArt','cardArt','reasoningArt','footerArt','footerText','pageHeadContent','avatarDecor','avatarDecorAssets'];

const headingText = {'white-space':'pre-wrap','overflow-wrap':'anywhere',overflow:'hidden'};

async function headWordStyle({font,align,color,size,weight,lineHeight,scaleX},store,refs,region) {
  const family = fontFamily(font);
  if (family) await store.fontFace(font,family,refs,region);
  return {...headingText,'font-size':px(size),'line-height':lineHeight,'font-weight':weight,'text-align':align,
    ...(color ? {color} : {}),...(family ? {'font-family':themeCssString(family)+',var(--mainFontFamily,sans-serif)'} : {}),
    ...(scaleX !== undefined && scaleX!==1 ? {scale:scaleX+' 1','transform-origin':'left top'} : {})};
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
    const recognized = layers.filter(layer=>layer.kind==='text' || canSharePlane(layer));
    const artworks = recognized.filter(layer=>layer.kind!=='text');
    const words = recognized.filter(layer=>layer.kind==='text');
    const mixed = recognized.some((layer,index)=>layer.kind==='text' && recognized.slice(index+1).some(item=>item.kind!=='text'));
    const draftWords = mixed ? [] : words.slice(0,title ? 1 : 2);
    if (mixed || recognized.length!==layers.length || draftWords.length!==words.length)
      warn(field+'.layers',name+'的部分图层','旋转、交错叠放或超出独立绘制位置的图层需要工作台。');
    if (!image && !title && !artworks.length && !draftWords.length) continue;
    const target = PAGE_HEAD_HOSTS[page];
    const pin = page==='characters' ? target+' > #rm_PinAndTabs' : '';
    const geometry = entry.geometry;
    const side = 'min('+px(geometry?.side ?? 0)+',max(0px,50% - 16px))';
    const top = px(geometry?.top ?? 0);
    const style = {...decorative,'inline-size':'calc(100% - '+side+' * 2)','margin-inline':'auto','margin-block-start':top,
      'grid-column':'1 / -1','flex':'0 0 auto',overflow:'hidden'};
    const url = image && await store.image(content.images[image.asset],name+'主图');
    if (url || artworks.length) {
      const urls = await sources(artworks,content.images,store,name);
      const main = url && {image:imageUrl(url),size:image.fit ?? 'cover',position:(image.x ?? 50)+'% '+(image.y ?? 50)+'%'};
      const paint = artworks.length ? groupedBackground(artworks,urls) : {};
      if (main) {
        const base = background([main]);
        for (const key of Object.keys(base)) paint[key] = paint[key] ? paint[key]+','+base[key] : base[key];
      }
      Object.assign(style,paint);
    }
    const fixed = artworks.length || draftWords.length || geometry?.mode==='fixed' || url && geometry?.mode!=='ratio';
    if (fixed) style['block-size'] = px(geometry?.height ?? PAGE_HEAD_IMAGE_PX);
    else if (url && geometry?.mode==='ratio') {
      const {width,height} = await inspectImageBlob(dataUrlToBlob(content.images[image.asset].image));
      style['aspect-ratio'] = width+' / '+height;
    }
    if (page==='home' && entry.placement?.mode==='overlay')
      warn(field+'.placement',name+'与首页按钮叠放','独立主题使用独立头图，原生按钮保持可用。');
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
    for (const word of draftWords) {
      if (pin) {
        warn(field+'.extraText',name+'的第二段装饰文字','独立主题把头图留在角色页签下，额外一段文字需工作台。');
        break;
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
  const portrait = root+' > .mesAvatarWrapper > .avatar';
  const heading = root+' > .mes_block > .ch_name';
  const host = fill ? root+' > .mesAvatarWrapper' : heading;
  const art = new Map(decor.art.filter(layer=>matchesRole(layer,role)).map(layer=>['art:'+layer.id,layer]));
  const words = new Map(visibleFooterText(decor.text,role).map(word=>['text:'+word.id,word]));
  const sequence = decor.order.filter(key=>art.has(key)||words.has(key));
  const layers = sequence.flatMap(key=>art.has(key) ? [art.get(key)] : []);
  const caption = sequence.filter(key=>words.has(key));
  const label = (role==='ai' ? 'AI' : '用户')+'头像区';
  const css = [];
  const anchor = '--huijing-theme-avatar-heading';
  const avatarAnchor = (rules,measureWidth=false)=>'@supports (anchor-scope:'+anchor+') and (bottom:anchor(bottom)){'+
    declaration(root,{position:'relative','anchor-scope':anchor,...measureWidth && {'container-type':'inline-size'}})+
    declaration(heading,{'anchor-name':anchor+', --huijing-theme-controls-head'})+rules+'}';
  if (layers.length) {
    const planes = artPlanes(layers);
    const slots = reserved ? ['::after'].slice(Math.min(reserved-1,1)) : ['::before','::after'].slice(2-planes.length);
    const gutter = px(values.cardLayout?.padding ?? 10);
    const supported = plane=>plane.shared || plane.layers.every(layer=>layer.offsetUnit==='px' &&
      layer.imageSizing?.heightUnit!=='percent' && !layer.cover);
    if (planes.length<=slots.length && planes.every(supported)) {
      const rendered = [];
      for (const [index,plane] of planes.entries()) {
        const [layer] = plane.layers, target = root+slots[index];
        const urls = await sources(plane.layers,images,store,label+'装饰');
        const placement = {position:'absolute',overflow:'clip','z-index':2+index};
        if (plane.shared) {
          rendered.push(groupedPlane(target,plane.layers,urls,{...placement,top:gutter,left:gutter,right:gutter,
            bottom:'anchor('+anchor+' bottom)'},false,design));
        } else {
          const box = artBox(layer,false,design);
          if (box.width.endsWith('%')) box.width = parseFloat(box.width)+'cqi';
          const horizontal = box[layer.side];
          box[layer.side] = 'calc('+gutter+' + '+box[layer.side]+')';
          box[layer.vertical] = layer.vertical==='top' ? 'calc('+gutter+' + '+box.top+')' :
            'calc(anchor('+anchor+' bottom) + '+box.bottom+')';
          const length = value=>design ? 100*value/design+'cqi' : px(value);
          const clipping = ['top','right','bottom','left'].map(edge=>{
            if (edge===layer.side) return length(Math.max(0,-layer.x));
            if (edge===layer.vertical) return length(Math.max(0,-layer.y));
            if ((edge==='left'||edge==='right') && box.width!=='auto') return 'max(0px,calc('+box.width+' + '+horizontal+' - 100cqi))';
            return '0px';
          });
          rendered.push(independentPlane(target,layer,urls[0],{...placement,'clip-path':'inset('+clipping.join(' ')+')'},box));
        }
      }
      css.push(avatarAnchor(rendered.join('\n'),planes.some(plane=>!plane.shared)));
    } else if (planes.length===1 && planes[0].shared) {
        const urls = await sources(layers,images,store,label+'装饰');
        const placement = fill ? {inset:'0',height:'calc(100% + 22px)'} :
          {'position-anchor':anchor,inset:'anchor(top) anchor(right) anchor(bottom) anchor(left)'};
        const plane = groupedPlane(host+'::before',layers,urls,{position:'absolute',...placement,'z-index':1},false,design);
        css.push(fill ? declaration(host,{position:'relative'})+plane : avatarAnchor(plane));
        warn('avatarDecor.'+role+'.clipping',label+'装饰区的左沿','整卡绘制占用了第二层，头像装饰在原生标题区域内显示。');
    } else warn('avatarDecor.'+role+'.art',label+'的部分图片与形状','这组装饰需要单独计算多个头像绘制层。');
  }
  const ordered = !caption.length || sequence.slice(sequence.indexOf(caption[0])).every(key=>words.has(key));
  if (caption.length===1 && ordered) {
    const item = {...FOOTER_TEXT_DEFAULTS,...words.get(caption[0])};
    const length = value=>design ? 100*value/design+'cqi' : px(value);
    const relativeText = design && values.avatarScale.textScale==='follow';
    const appearance = await headWordStyle({font:item.fontSource==='library' ? item.font : undefined,align:'left',
      color:item.color,size:item.size,weight:item.weight ?? 'inherit',lineHeight:item.lineHeight,scaleX:item.scaleX},
    store,values.fontRefs,label+'装饰文字');
    if (relativeText) appearance['font-size'] = length(item.size);
    const placement = fill ? {top:length(item.y),left:item.x+'%',width:item.widthMode==='custom' ? item.width+'%' : 'auto'} :
      {'position-anchor':anchor,top:'calc(anchor(top) + '+length(item.y)+')',
        left:'calc(anchor(left) + anchor-size(width) * '+item.x/100+')',
        width:item.widthMode==='custom' ? 'calc(anchor-size(width) * '+item.width/100+')' : 'auto'};
    const word = declaration(host+'::after',{...decorative,...appearance,content:themeCssString(item.content)+' / ""',
      position:'absolute',...placement,'max-width':'100%','z-index':4});
    css.push(fill ? declaration(host,{position:'relative'})+word : avatarAnchor(word));
  } else if (caption.length) warn('avatarDecor.'+role+'.text',label+'的部分装饰文字','多条独立文字及图文交错顺序需要工作台。');
  if (layers.length || caption.length===1 && ordered) {
    css.push(declaration(root+' > .mesAvatarWrapper',{'z-index':5}),
      declaration(heading+' :is(.name_text,.timestamp)',{'z-index':5}),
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
    if (taken || !group.every(canSharePlane)) {
      warn('avatarDecor.'+role+'.attached.'+index,label+'随头像移动的装饰','头像框、过渡或独立混合层需要同一绘制位置。');
      continue;
    }
    const urls = await sources(group,images,store,label+'随头像移动的装饰');
    css.push(declaration(portrait,{position:'relative',isolation:'isolate'}),
      declaration(portrait+' > img',{position:'relative','z-index':0}),
      groupedPlane(portrait+(index===0?'::before':'::after'),group,urls,{position:'absolute',inset:'0','z-index':index===0?-1:1},false,design));
  }
  return css.filter(Boolean).join('\n');
}

export async function staticArtCss(values,store,warn,reasoningBody) {
  const css = [];
  const send = values.sendArt;
  const sendLayers = send?.layers.filter(visible) ?? [];
  if (sendLayers.length) {
    const target = SEND_FRAME;
    const {css:paint} = await paintPlanes(sendLayers,send.images,target,['::before','::after'],store,'输入区装饰',warn,'sendArt');
    if (paint) css.push(declaration(target,{position:'relative',isolation:'isolate'}),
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
      if (paint) css.push(declaration(target,{position:'relative'}),paint,
        declaration(target+' > :is(.mesAvatarWrapper,.swipe_left,.swipeRightBlock,.del_checkbox)',{'z-index':3}),
        declaration(target+' > .mes_block :is(.mes_buttons,.mes_edit_buttons,summary,a,button,textarea,input,select,.mes_text:has(> #curEditTextarea))',{'z-index':3}));
    }
    css.push(await avatarArtCss(values,store,warn,role,cardPlanes));
    const thought = values.reasoningArt?.layers.filter(item=>matchesRole(item,role)) ?? [];
    if (thought.length) {
      const target = card+reasoningBody;
      const {css:paint} = await paintPlanes(thought,values.reasoningArt.images,target,['::before','::after'],store,label+'思维链装饰',warn,'reasoningArt.'+role);
      if (paint) css.push(declaration(target,{position:'relative'}),paint);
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
    if (hasShiftingTail)
      warn('footerArt.'+role,label+'楼尾图片与形状','这组图层需要按各楼尾的实时尺寸计算，原生主题未转换这组。');
    else if (footerLayers.length) {
      const urls = await sources(footerLayers,values.footerArt.images,store,label+'楼尾图片与形状');
      css.push(groupedPlane(block+'::after',footerLayers,urls,{'min-height':px(footerHeight(footerLayers)),
        width:'100%',order:90,'margin-block-start':'calc(12px + var(--huijing-theme-controls-space,0px))'},true));
    }
    if (sameWords && pairable) {
      const word = words[0], item = {...FOOTER_TEXT_DEFAULTS,...word};
      const font = item.fontSource==='library' && item.font;
      if (font) await store.fontFace(font,fontFamily(font),values.fontRefs,label+'楼尾装饰文字');
      const rules = footerTextCss({...word,y:0});
      const target = block+'::after';
      css.push(declaration(target,{...decorative,content:themeCssString(words.map(item=>item.content).join('\n'))+' / ""',position:'relative',
        'margin-block-start':'calc(12px + var(--huijing-theme-controls-space,0px))','padding-block-start':px(item.y),
        'white-space':'pre-wrap','overflow-wrap':'anywhere','transform-origin':'left top',order:90}));
      css.push('html '+target+'{'+rules+'}');
    } else if (words.length) warn('footerText.'+role,label+'楼尾装饰文字','这组文字的位置或不同样式需要独立绘制层，原生主题未转换这组。');
    if (sameWords&&pairable || footerLayers.length&&!hasShiftingTail) {
      const companion = block+':has(> '+nativeTail+')';
      css.push(declaration(companion,{display:'flex','flex-direction':'column'}),
        declaration(companion+' > '+nativeTail,{order:91}),
        declaration(companion+'::after',{'margin-block-start':'12px'}));
    }
  }
  return css.filter(Boolean).join('\n');
}
