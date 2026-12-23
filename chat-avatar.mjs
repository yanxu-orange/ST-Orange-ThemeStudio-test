import {layoutBounds} from './chat-bounds.mjs';
import {CHAT_CARD} from './chat-layout.mjs';
import {avatarFramingCss,normalizeAvatarFraming} from './avatar-framing.mjs';
import {normalizeAvatarDecor} from './avatar-decor.mjs';
import {attachedForRole,attachedPixelDesign} from './avatar-attached.mjs';
import {designedMetadata,metadataItem,normalizeMetadata} from './chat-metadata.mjs';

const role = Object.freeze({ai:'false',user:'true'});
export const CHAT_AVATAR = CHAT_CARD+' > .mesAvatarWrapper > .avatar';
export const METADATA_HEADING_RESERVE='--huijing-metadata-heading-reserve';
const headerMinimum=value=>'min-block-size:max('+value+',var('+METADATA_HEADING_RESERVE+',0px))';
export const AVATAR_MEASUREMENT = 'data-huijing-v2-measure-native-avatar';
export const AVATAR_RATIOS = Object.freeze({'1':'方形 1:1','0.8':'竖幅 4:5','0.75':'竖幅 3:4','1.3333333333333333':'横幅 4:3'});
export const AVATAR_AREA_HEIGHT = [40,1000];
export const AVATAR_FILL_HEIGHT = 240;
export const AVATAR_DESIGN_WIDTH = [1,2000];
export const AVATAR_DIMENSIONS = Object.freeze({
  widthPx:[40,600],widthPercent:[1,100],height:[1,600],scale:[25,300],x:[-AVATAR_DESIGN_WIDTH[1],AVATAR_DESIGN_WIDTH[1]],y:[-80,80],rotation:[-20,20],
  radius:[0,150],borderWidth:[0,15],
});
const roleKeys = ['common','ai','user'];
const selections = {widthUnit:['px','percent'],heightMode:['ratio','fixed'],ratio:Object.keys(AVATAR_RATIOS),display:['normal','fill']};
const toggles = ['bottom','border','shadow'];
const geometryKeys = ['widthUnit','widthPx','widthPercent','heightMode','ratio','height','scale','x','y','bottom','rotation'];
export const hasExplicitAvatarGeometry = photo=>!!photo && geometryKeys.some(key=>Object.hasOwn(photo,key));
export const wideBodyCompanion = ':is(.otl-footer,.otl-native-footer,.lantai-latest-summary,.lantai-workshop-results,.lantai-round-record,.lantai-world-briefing)';

const object = value=>!!value && typeof value === 'object' && !Array.isArray(value);

function scoped(raw,normalize) {
  if (!object(raw) || !['common','separate'].includes(raw.mode) ||
      Object.keys(raw).some(key=>key !== 'mode' && !roleKeys.includes(key))) throw Error('头像区适用范围无效。');
  const next={mode:raw.mode};
  for (const key of roleKeys) if (Object.hasOwn(raw,key)) {
    const value = normalize(raw[key]);
    if (value !== undefined) next[key] = value;
  }
  return next;
}

export function avatarScopedValue(value,id) {
  return value?.[value.mode === 'separate' ? id : 'common'];
}

function range(value,[min,max],label) {
  if (!Number.isFinite(value) || value < min || value > max) throw Error(label+'应在 '+min+'–'+max+' 之间。');
  return value;
}

export function normalizeAvatarArea(raw) {
  return scoped(raw,value=>range(value,AVATAR_AREA_HEIGHT,'头像区高度'));
}

export function normalizeAvatarPhoto(raw,designSpace=false) {
  return scoped(raw,photo=>{
    if (!object(photo)) throw Error('头像设置无效。');
    const next = {};
    for (const [key,value] of Object.entries(photo)) {
      if (Object.hasOwn(AVATAR_DIMENSIONS,key)) {
        const limits = designSpace && key === 'widthPx' ? AVATAR_DESIGN_WIDTH : AVATAR_DIMENSIONS[key];
        next[key] = range(value,limits,'头像数值');
      }
      else if (Object.hasOwn(selections,key) && selections[key].includes(value)) next[key] = value;
      else if (toggles.includes(key) && typeof value === 'boolean') next[key] = value;
      else if (key === 'borderColor' && typeof value === 'string' && /^#[a-f0-9]{6}$/iu.test(value)) next[key] = value.toLowerCase();
      else if (key === 'framing') {
        const framing = normalizeAvatarFraming(value);
        if (Object.keys(framing).length) next.framing = framing;
      }
      else throw Error('头像设置无效。');
    }
    return Object.keys(next).length ? next : undefined;
  });
}

export function normalizeAvatarScale(raw) {
  if (!object(raw) || Object.keys(raw).some(key=>!['width','textScale','working','bases'].includes(key)) ||
      !['follow','fixed'].includes(raw.textScale) || !object(raw.working) ||
      Object.keys(raw.working).some(key=>!['avatarArea','avatarPhoto','avatarDecor','metadata'].includes(key)) || !object(raw.bases))
    throw Error('头像区缩放设置无效。');
  const bases = {};
  for (const [id,base] of Object.entries(raw.bases)) {
    if (!Object.hasOwn(role,id) || !object(base) || Object.keys(base).some(key=>!['width','height','header','name','time'].includes(key)))
      throw Error('头像区原生基准无效。');
    bases[id] = {};
    for (const key of ['width','height','header','name','time'])
      bases[id][key] = range(base[key],[1,2000],'头像区原生基准');
  }
  const working = {};
  if (raw.working.avatarArea !== undefined) working.avatarArea = normalizeAvatarArea(raw.working.avatarArea);
  if (raw.working.avatarPhoto !== undefined) {
    working.avatarPhoto = normalizeAvatarPhoto(raw.working.avatarPhoto,true);
    if (roleKeys.some(id=>working.avatarPhoto[id]?.widthUnit === 'percent')) throw Error('缩放状态的头像宽度须使用像素。');
  }
  if (raw.working.avatarDecor !== undefined) working.avatarDecor = normalizeAvatarDecor(raw.working.avatarDecor,true);
  if (raw.working.metadata !== undefined) working.metadata = normalizeMetadata(raw.working.metadata,true);
  return {width:range(raw.width,AVATAR_DESIGN_WIDTH,'设计宽度'),textScale:raw.textScale,bases,working};
}

export function startAvatarScale(width,area,photo,bases,decor,attachedBoxes={},metadata,metadataMeasure) {
  const working = {};
  if (area) working.avatarArea = area;
  if (decor) working.avatarDecor = {...decor,...decor.attached && {attached:attachedPixelDesign(decor.attached,attachedBoxes)}};
  if (metadata) working.metadata = designedMetadata(metadata,metadataMeasure,false,width);
  if (photo) {
    working.avatarPhoto = {mode:photo.mode};
    for (const id of roleKeys) {
      const value = photo[id];
      if (!value) continue;
      const widthPx = Math.max(1,Math.round(width*(value.widthPercent ?? 25))/100);
      working.avatarPhoto[id] = value.widthUnit === 'percent' ? {...value,widthUnit:'px',widthPx} : value;
    }
  }
  return normalizeAvatarScale({width,textScale:'follow',working,bases});
}

const cssPixels = (value,reference)=>reference ? 'calc('+100*value/reference+'cqi)' : value+'px';
const nativeWidth = 'var(--huijing-avatar-native-width,var(--avatar-base-width,50px))';
const nativeHeight = 'var(--huijing-avatar-native-height,var(--avatar-base-height,50px))';
const nativeImage = '> .mesAvatarWrapper > .avatar > img';
const number = value=>Number(value.toFixed(7));
const wideClass = 'data-huijing-v2-wide-body';
const wideProperties = {
  width:'--huijing-v2-wide-avatar-width',height:'--huijing-v2-wide-avatar-height',
  x:'--huijing-v2-wide-avatar-x',y:'--huijing-v2-wide-avatar-y',
};

function photoGeometry(photo,area,padding,reference,base) {
  const px = value=>cssPixels(value,reference);
  const scale = (photo.scale ?? 100)/100;
  const angle = photo.rotation ?? 0;
  const x = photo.x ?? 0, y = photo.y ?? 0;
  const setWidth = photo.widthUnit === 'percent' || photo.widthPx !== undefined;
  const fallbackWidth = base ? px(base.width) : nativeWidth;
  const fallbackHeight = base ? px(base.height) : nativeHeight;
  const preferred = photo.widthUnit === 'percent' ? (photo.widthPercent ?? 25)+'cqi' : photo.widthPx === undefined ? fallbackWidth : px(photo.widthPx);
  const radians = angle*Math.PI/180;
  const sine = number(Math.abs(Math.sin(radians))*scale), cosine = number(Math.abs(Math.cos(radians))*scale);
  const budget = 'max(1px, calc(100cqi - min(144px, 45cqi)))';
  const ratio = photo.heightMode !== 'fixed' && (photo.ratio ?? (setWidth ?
    base ? base.width/base.height : 'var(--huijing-avatar-native-ratio,1)' : null));
  let width,height;
  if (ratio) {
    const visualWidthFactor = Number.isFinite(Number(ratio)) ? number(cosine+sine/Number(ratio)) : `calc(${cosine} + ${sine} / ${ratio})`;
    width = `min(${preferred}, calc(${budget} / ${visualWidthFactor}))`;
    height = `calc(${width} / ${ratio})`;
  } else {
    const fixed = photo.heightMode === 'fixed' && photo.height !== undefined ? px(photo.height) : fallbackHeight;
    height = sine ? `min(${fixed}, calc((${budget} - min(${preferred} * ${cosine}, ${budget} * .5)) / ${sine}))` : fixed;
    width = `min(${preferred}, calc((${budget} - ${height} * ${sine}) / ${cosine}))`;
  }
  const paintedHeight = `calc(${height} * ${cosine} + ${width} * ${sine})`;
  const paintedWidth = `calc(${width} * ${cosine} + ${height} * ${sine})`;
  const reserve = `max(${area === undefined ? '0px' : px(area)}, calc(${paintedHeight} + ${px(photo.bottom ? 0 : Math.max(0,y))}))`;
  const visualY = photo.bottom ? `max(0px, calc(${reserve} - ${paintedHeight}))` : `max(-${padding}px, ${px(y)})`;
  const requestedX = `clamp(-${padding}px, ${px(x)}, max(0px, calc(${budget} - ${paintedWidth})))`;
  const shiftY = `calc(${visualY} + (${paintedHeight} - ${height}) / 2)`;
  const shiftX = `calc(${requestedX} + (${paintedWidth} - ${width}) / 2)`;
  const statsGap = `max(0px, calc(${visualY} + ${paintedHeight} - ${height}))`;
  const lane = `max(1px, calc(${paintedWidth} + ${requestedX}))`;
  return {width,height,reserve,statsGap,lane,shiftX,shiftY,transform:`translate(${shiftX}, ${shiftY}) rotate(${angle}deg) scale(${scale})`};
}

// Centered, oversized attachments must be painted outside the portrait clip.
export function hasOuterAvatarFrame(values,id,includeInset=false) {
  const source=values.avatarScale?.working??values;
  const photo=avatarScopedValue(source.avatarPhoto,id);
  if(photo?.display==='fill')return false;
  const width=photo?.widthUnit==='percent'?undefined:photo?.widthPx;
  const height=photo?.heightMode==='fixed'?photo.height:width/Number(photo?.ratio??1);
  const scene=source.avatarDecor?.attached;
  return scene?.layers.some(raw=>{
    const layer=attachedForRole(scene,raw,id);
    if(layer.visible===false || layer.cover || layer.kind!=='image' ||
       (layer.scope!==id && layer.scope!=='both') || layer.side!=='center' || layer.vertical!=='center')return false;
    const size=layer.imageSizing;
    return includeInset || (layer.widthUnit==='px'?layer.width>width:layer.width>100) ||
      (size?.heightUnit==='px'?size.height>height:size?.height>100);
  })??false;
}

// Use the photo's existing outer geometry. Framing zoom and the photo mask
// affect only the native image inside that geometry, not its attached layers.
export function portableAvatarAttachmentGeometry(values,id) {
  const scale=values.avatarScale;
  const photo=avatarScopedValue(scale?scale.working.avatarPhoto:values.avatarPhoto,id);
  const area=avatarScopedValue(scale?scale.working.avatarArea:values.avatarArea,id);
  if(photo?.display==='fill'){
    const width='100cqi',height=cssPixels(area??AVATAR_FILL_HEIGHT,scale?.width);
    return {fill:true,width,height,centerX:'50cqi',centerY:'calc('+height+' / 2)',angle:0,scale:1};
  }
  if(!hasExplicitAvatarGeometry(photo))return;
  if(values.bodyText?.flow!=='wide' && (!hasOuterAvatarFrame(values,id,true) ||
     photo.rotation || photo.x || photo.y || photo.bottom || photo.scale))return;
  const box=photoGeometry(photo,area,values.cardLayout?.padding??10,scale?.width,scale?.bases[id]);
  return {fill:false,width:box.width,height:box.height,centerX:'calc('+box.shiftX+' + '+box.width+' / 2)',
    centerY:'calc('+box.shiftY+' + '+box.height+' / 2)',angle:photo.rotation??0,scale:(photo.scale??100)/100};
}

function block(selector,values) {
  return values.length ? selector+'{'+values.map(value=>value+'!important').join(';')+'}' : '';
}

export function chatAvatarCss(scope,areas,photos,cardPadding=10,scaling,resolveRaster,bodyFlow,portableFrame,grid=false) {
  const css = [];
  const measuring = scope+'['+AVATAR_MEASUREMENT+'] '+CHAT_AVATAR;
  if (!portableFrame) scope += ':not(['+AVATAR_MEASUREMENT+'])';
  const px = value=>cssPixels(value,scaling?.width);
  if (scaling) {
    areas = scaling.working.avatarArea;
    photos = scaling.working.avatarPhoto;
  }
  let geometricPhoto = false;
  for (const [id,isUser] of Object.entries(role)) {
    const area = avatarScopedValue(areas,id), photo = avatarScopedValue(photos,id);
    const base = scaling?.bases[id];
    if (area === undefined && !photo && !base && bodyFlow !== 'wide') continue;
    const target = CHAT_CARD+'[is_user="'+isUser+'"]';
    const card = scope+' body:not(.documentstyle) '+target;
    const photoCard = scope+' body:not(.documentstyle,.hideChatAvatars) '+target+':has('+nativeImage+')';
    const wrapper = photoCard+' > .mesAvatarWrapper';
    const avatar = wrapper+' > .avatar';
    const img = card+' > .mesAvatarWrapper > .avatar > img';
    const imageStyle = [];
    const explicitGeometry = hasExplicitAvatarGeometry(photo);
    const geometry = !grid && (base || explicitGeometry);
    const nameLine = ' > .mes_block > .ch_name';
    const fill = photo?.display === 'fill';
    let photoLane, widePhotoTransform, avatarReserve = area !== undefined || base ? px(area ?? base.header) : '0px';
    if (area !== undefined) {
      const owners = fill ? [
        scope+' body.hideChatAvatars:not(.documentstyle) '+target+nameLine,
        card+':not(:has('+nativeImage+'))'+nameLine,
      ] : [card+nameLine];
      css.push(block(owners.join(','),[headerMinimum(px(area)),'align-items:flex-start']));
    }
    if (scaling) {
      css.push(block(card,['container-type:inline-size']));
      if (base && scaling.textScale === 'follow') {
        const metadata=scaling.working.metadata;
        if(metadataItem(metadata,id,'name')?.size===undefined)
          css.push(block(card+nameLine+' .name_text',['font-size:'+px(base.name)]));
        if(metadataItem(metadata,id,'time')?.size===undefined)
          css.push(block(card+nameLine+' .timestamp',['font-size:'+px(base.time)]));
      }
    }
    if (fill) {
      css.push(block(photoCard,['flex-direction:column']),
        block(wrapper,['inline-size:100%','flex:0 0 auto','min-inline-size:0']),
        block(avatar,['inline-size:100%','block-size:'+px(area ?? AVATAR_FILL_HEIGHT),'transition:none']),
        block(avatar+' > img',['box-sizing:border-box','display:block','inline-size:100%','block-size:100%',
          'object-fit:cover','object-position:center','border:0','border-radius:0','box-shadow:none','transition:none']),
        avatarFramingCss(avatar,photo,true,px,resolveRaster,portableFrame));
      continue;
    }
    if (geometry) {
      geometricPhoto = true;
      // Keep existing side-by-side layouts and their legacy positions. The card-wide
      // amount is safe only on the dedicated layout where the body is below the avatar.
      const sidePhoto = photo?.x === undefined ? photo : {...photo,x:Math.max(-80,Math.min(80,photo.x))};
      const g = photoGeometry(sidePhoto ?? {},area,cardPadding,scaling?.width,base);
      if (explicitGeometry) {
        const wideGeometry = bodyFlow === 'wide' ? photoGeometry(photo,area,cardPadding,scaling?.width,base) : g;
        photoLane = wideGeometry.lane;widePhotoTransform = wideGeometry.transform;avatarReserve = g.reserve;
      }
      const editing = photoCard+' > .mes_block:has(> .mes_text > #curEditTextarea)';
      css.push(block(photoCard,['container-type:inline-size']),
        explicitGeometry && block(wrapper,['flex:0 0 '+g.lane,'min-inline-size:0']),
        block(avatar,['inline-size:'+g.width,'block-size:'+g.height,'margin-block-end:'+g.statsGap,
          'transform:'+g.transform,'transform-origin:50% 50%','transition:none','position:relative']),
        block(avatar+' > img',['box-sizing:border-box','display:block','inline-size:100%','block-size:100%','object-fit:cover','transition:none']),
        block(photoCard+nameLine,[headerMinimum(explicitGeometry ? g.reserve : px(area ?? base.header)),'align-items:flex-start']),
        block(editing+' > .ch_name',['flex-wrap:wrap']),
        block(editing+' > .ch_name > .flex1',['flex-basis:100%','min-inline-size:0']),
        block(editing+' > .ch_name > .mes_edit_buttons',['flex-wrap:wrap','max-inline-size:100%','row-gap:5px']));
    }
    if (!grid && bodyFlow === 'wide' && portableFrame && explicitGeometry) {
      // Keep the full-width body even when the exported footer makes .mes_block a grid.
      const wide = photoCard+':not(.selected):not(:has(> .mes_block > '+wideBodyCompanion+'))';
      const pad = cardPadding+'px';
      css.push(block(wide,['position:relative']),
        block(photoCard+':not(:has(> .mes_block > '+wideBodyCompanion+')) > .del_checkbox',['position:relative','z-index:1000']),
        block(wide+' > .mesAvatarWrapper',['position:absolute','inset-inline-start:'+pad,'inset-block-start:'+pad,'inline-size:'+photoLane]),
        block(wide+' > .mesAvatarWrapper > .avatar',['transform:'+widePhotoTransform]),
        block(wide+' > .mes_block',['position:relative','inline-size:100%','min-inline-size:0']),
        block(wide+nameLine,['margin-inline-start:'+photoLane,headerMinimum(avatarReserve)]));
    }
    if (!grid && bodyFlow === 'wide') {
      const wide = photoCard+'['+wideClass+']';
      const stable = portableFrame ? wide+':not(.selected):not(:has(> .mes_block > '+wideBodyCompanion+'))' : wide;
      const prop = name=>'var('+wideProperties[name]+',0px)';
      css.push(block(stable+' > .mesAvatarWrapper',['position:absolute','inset-inline-start:'+prop('x'),'inset-block-start:'+prop('y'),
        'inline-size:'+(photoLane ?? 'max-content')]),
        widePhotoTransform && block(stable+' > .mesAvatarWrapper > .avatar',['transform:'+widePhotoTransform]),
        block(stable+' > .mes_block',['inline-size:100%']),
        block(stable+nameLine,['margin-inline-start:'+prop('width'),headerMinimum('max('+avatarReserve+','+prop('height')+')')]));
    }
    if (photo?.radius !== undefined) imageStyle.push('border-radius:'+px(photo.radius));
    if (photo?.border === false) imageStyle.push('border:0');
    if (photo?.border === true) imageStyle.push('border:'+px(photo.borderWidth ?? 1)+' solid '+(photo.borderColor ?? 'var(--SmartThemeBorderColor)'));
    if (photo?.shadow !== undefined)
      imageStyle.push('box-shadow:'+(photo.shadow ? '0 0 5px var(--black50a,rgba(0,0,0,.5))' : 'none'));
    if (imageStyle.length) css.push(block(img,['box-sizing:border-box',...imageStyle]));
    css.push(avatarFramingCss(avatar,photo,false,px,resolveRaster,portableFrame));
  }
  if (geometricPhoto) css.push(block(scope+' body.big-avatars',[
    '--huijing-avatar-native-width:calc(var(--avatar-base-width,50px) * var(--big-avatar-width-factor,1.2))',
    '--huijing-avatar-native-height:calc(var(--avatar-base-height,50px) * var(--big-avatar-height-factor,1.8))',
    '--huijing-avatar-native-ratio:calc(var(--big-avatar-width-factor,1.2) / var(--big-avatar-height-factor,1.8))',
  ]), '@supports (width:calc(1px * (1px / 1px))){'+block(scope+' body:not(.big-avatars),'+scope+' body.big-avatars',[
    '--huijing-avatar-native-ratio:calc('+nativeWidth+' / '+nativeHeight+')',
  ])+'}');
  if (!portableFrame && (geometricPhoto || Object.keys(role).some(id=>avatarScopedValue(photos,id)?.display === 'fill')))
    css.push(block(measuring+','+measuring+' > img',['transition:none']));
  return css.filter(Boolean).join('\n');
}

export function createWideBodyPaint(document) {
  const view = document.defaultView, cards = new Map();
  let photos, enabled = false, frame, chat;
  const original = '.mesAvatarWrapper';
  const schedule = ()=>{
    if (enabled && frame === undefined) frame = view.requestAnimationFrame(()=>{
      frame = undefined;
      sync();
    });
  };
  const size = view.ResizeObserver && new view.ResizeObserver(schedule);
  const changes = view.MutationObserver && new view.MutationObserver(entries=>{
    if (entries.some(entry=>entry.type === 'attributes' ? entry.target===chat||entry.target.matches('body,.mes,'+original+',.avatar,.avatar > img') : [...entry.addedNodes,...entry.removedNodes]
      .some(node=>node.nodeType === 1 && (node.matches('.mes,'+original+',.avatar,.avatar > img') ||
        node.querySelector(original))))) schedule();
  });
  function release(card,wrapper) {
    size?.unobserve(wrapper);
    card.removeAttribute(wideClass);
    for (const key of Object.values(wideProperties)) card.style.removeProperty(key);
    cards.delete(card);
  }
  function sync() {
    const eligible = new Map();
    if (!document.body.matches('.documentstyle,.hideChatAvatars')) {
      for (const card of chat?.querySelectorAll(':scope > .mes[is_user][mesid]') ?? []) {
        if (!card.matches(CHAT_CARD) || avatarScopedValue(photos,card.getAttribute('is_user') === 'true' ? 'user':'ai')?.display === 'fill') continue;
        const wrapper = card.querySelector(':scope > '+original+':has(> .avatar > img)');
        if (wrapper?.querySelector(':scope > .avatar > img')?.getClientRects().length) eligible.set(card,wrapper);
      }
    }
    // Enable wide flow first. Measure the resulting column for every eligible
    // card before committing any lengths, including after a theme switch.
    for (const [card,wrapper] of eligible) {
      if (cards.get(card) === wrapper) continue;
      if (cards.has(card)) release(card,cards.get(card));
      cards.set(card,wrapper);
      size?.observe(wrapper);
      card.setAttribute(wideClass,'');
    }
    const measured=[];
    for (const [card,wrapper] of eligible) {
      const style=view.getComputedStyle(card);
      measured.push([card,{
        width:layoutBounds(wrapper).width,height:wrapper.offsetHeight,
        x:parseFloat(style.paddingInlineStart)||0,y:parseFloat(style.paddingBlockStart)||0,
      }]);
    }
    for(const [card,measurements] of measured){
      for(const [key,number] of Object.entries(measurements)){
        const property=wideProperties[key],value=number+'px';
        if(card.style.getPropertyValue(property)!==value)card.style.setProperty(property,value);
      }
    }
    for (const [card,wrapper] of cards) if (!eligible.has(card)) release(card,wrapper);
  }
  return (on,settings,scale)=>{
    photos = scale ? scale.working.avatarPhoto : settings;
    if (on === enabled) { schedule();return; }
    enabled = on;
    if (!enabled) {
      if (frame !== undefined) view.cancelAnimationFrame(frame);
      frame = undefined;
      for (const [card,wrapper] of cards) release(card,wrapper);
      size?.disconnect();
      changes?.disconnect();
      chat = null;
      return;
    }
    chat = document.querySelector('#chat');
    if (chat) {
      size?.observe(chat);
      changes?.observe(chat,{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden','data-hj-page']});
    }
    changes?.observe(document.body,{attributes:true,attributeFilter:['class']});
    schedule();
  };
}
