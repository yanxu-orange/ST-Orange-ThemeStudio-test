import {operationAppearanceCss} from './operation-appearance.mjs';
import {AVATAR_FRAME_PAIRS} from './avatar-framing.mjs';
import {avatarMaskKind} from './avatar-mask-paint.mjs';
import {CARD_SURFACE} from './card-appearance.mjs';
import {chatAvatarCss} from './chat-avatar.mjs';
import {CHAT_CARD} from './chat-layout.mjs';
import {metadataArrangement,metadataFonts,metadataItem,metadataPlacement,metadataStyleCss,METADATA_ITEMS} from './chat-metadata.mjs';
import {fontFamily} from './font-library.mjs';
import {glassCss,resolveSendMaterial,rgba} from './glass-material.mjs';
import {homeNativeCss,homeVersionFont} from './home-native.mjs';
import {dataUrlToBlob,inspectImageBlob} from './image-processing.mjs';
import {inputCopyForState,INPUT_SELECTOR} from './input-placeholder.mjs';
import {maidenStatIcon,STAT_ITEMS} from './native-stats.mjs';
import {pageAppearanceRegions,pageAppearanceValue,settingsFoldArrowsCss} from './page-appearance.mjs';
import {nativeTitleFonts,pageHeadNativeCss} from './page-head-native-paint.mjs';
import {pageSurfaceCss,settingsPanelsCss} from './page-surfaces-paint.mjs';
import {pageToolbarLayoutCss} from './page-toolbar-layout.mjs';
import {presetContentCss} from './preset-content-paint.mjs';
import {REASONING_ACTIONS} from './reasoning-actions.mjs';
import {reasoningActionTarget} from './reasoning-actions-paint.mjs';
import {reasoningFonts} from './reasoning-style.mjs';
import {reasoningHeaderTarget,reasoningStyleCss,REASONING_HEADER} from './reasoning-style-paint.mjs';
import {BUILTIN_ICONS} from './send-icon-assets.mjs';
import {sendFrameCss} from './send-frame.mjs';
import {buttonIconArtwork,sendIconCss} from './send-icon-style.mjs';
import {SEND_BUTTON_TARGETS,sendToolsCss} from './send-tools.mjs';
import {deleteButtonsCss,sharedButtonsCss} from './shared-buttons.mjs';
import {sharedFieldsCss} from './shared-fields.mjs';
import {RECENT_CHAT_CARD,sharedPanelCss} from './shared-panel.mjs';
import {sharedFontId,sharedTextCss} from './shared-text.mjs';
import {sharedTitlesCss} from './shared-titles.mjs';
import {separateSwipeStyle} from './swipe-buttons.mjs';
import {independentCounterStyle,independentPrefixStyle} from './swipe-counter.mjs';
import {swipeButtonTargets,swipeCounterTargets} from './swipe-group-paint.mjs';
import {TAVERN_PAGES,TAVERN_PLAIN_POPUP,TAVERN_WELCOME} from './tavern-page-roots.mjs';
import {themeCssString} from './theme-export-resources.mjs';
import {staticArtCss,staticArtFields,staticPageHeads} from './theme-export-art.mjs';
import {staticMessageButtonsCss} from './theme-export-message-buttons.mjs';
import {TOPBAR_BACK,TOPBAR_HOLDER,topbarSurfaceCss} from './topbar-appearance.mjs';
import {topbarIconCss} from './topbar-icons.mjs';
import {worldEntriesCss} from './world-entries-paint.mjs';

// SillyTavern 1.18 marks completed details with data-state but has no data-has-content.
const nativeReasoningContent = ':is([data-has-content="true"],'+
  '[data-state="done"]:not([data-has-content]):has(> .mes_reasoning:not(:empty)))';
export const nativeReasoningTitle = reasoningHeaderTarget(nativeReasoningContent)+' > .mes_reasoning_header_title';
const nativeReasoningBody = ' > .mes_block > details.mes_reasoning_details[open]'+nativeReasoningContent+' > .mes_reasoning';

export const staticExportFields = [
  'sendTools','sendFrame','sendIcons','sharedGlass','sendMaterial','sharedText','sharedPanel','sharedTitles','sharedButtons','sharedDeleteButtons',
  'sharedFields','extensionManager','regexEditor','operationNotices','pageAppearance','pageSurfaces','pageHeaderAppearance','pageToolbars','worldEntries','presetContent',
  'topbarAppearance','topIcons','homeNative','homeRecentMaterial','reasoningStyle','reasoningActions','nativeStats',
  'swipeGroup','swipeButtons','swipeCounter',
  'input','avatarArea','avatarPhoto','avatarScale','avatarMaskAssets','messageButtons','metadata',...staticArtFields,
];
const scope = 'html';
const px = value=>value === undefined ? undefined : value+'px';
const color = (value,alpha=100)=>value ? rgba(value,alpha/100) : undefined;
const rule = (target,properties)=>{
  const style = Object.entries(properties).filter(([,value])=>value !== undefined && value !== false && value !== null)
    .map(([key,value])=>key+':'+value+'!important').join(';');
  return style ? scope+' '+target+'{'+style+'}' : '';
};

function publicGlass(value,shared,field,label,warn) {
  const selected = resolveSendMaterial(value,shared,false);
  if (selected?.type === 'liquid')
    warn(field,label,'独立主题携带磨砂保底外观。液态折射需要配套插件。');
  return selected;
}

function sendToolRules(value) {
  if (!value) return '';
  const {gap,...style} = value;
  const shown = ':not([hidden],.displayNone,[style*="display: none"],[style*="display:none"])';
  const gapCss = gap === undefined ? '' : rule(SEND_BUTTON_TARGETS.options_button+shown+' + #extensionsMenuButton'+shown,{'margin-inline-start':px(gap)});
  return sendToolsCss(scope,style)+gapCss;
}

function inputCopyCss(value,warn) {
  const ordinary = inputCopyForState(value), generating = inputCopyForState(value,true);
  if (!ordinary && !generating) return '';
  const parent = '#form_sheld:not(.isExecutingCommandsFromChatInput) > #send_form:not(.no-connection) > #nonQRFormItems';
  const field = '#send_textarea:placeholder-shown:not(:disabled,[readonly])';
  const allowed = ':has(> '+field+')';
  const active = 'body[data-generating]:not([data-swiping]) ';
  const within = (prefix,text)=>text ? rule(prefix+parent+allowed+'::after',{content:themeCssString(text)+' / ""'})+
    rule(prefix+parent+' > '+field+'::placeholder',{color:'transparent',opacity:0}) : '';
  warn('input.anchorSupport','输入框自定义文案','浏览器支持 CSS 锚点定位时可显示自定义文案。');
  return '@supports (left:anchor(left)){'+rule(INPUT_SELECTOR,{'anchor-name':'--huijing-theme-send-input'})+
    rule(parent,{position:'relative'})+
    rule(parent+allowed+'::after',{
      position:'absolute','position-anchor':'--huijing-theme-send-input',inset:'anchor(top) anchor(right) anchor(bottom) anchor(left)',
      display:'block','pointer-events':'none',overflow:'hidden','box-sizing':'border-box','z-index':2,
      padding:'4px 10px','white-space':'pre-wrap','overflow-wrap':'anywhere',
      color:value.color ?? 'var(--SmartThemeEmColor)','font-size':px(value.size) ?? 'var(--mainFontSize)',
    })+within('body:is(:not([data-generating]),[data-swiping]) ',ordinary)+
    within(active,generating)+'}';
}

async function avatarRules(values,store,warn) {
  const scale = values.avatarScale;
  const raw = scale ? scale.working.avatarPhoto : values.avatarPhoto;
  let photos;
  const material = new Map(), masks = new Map();
  if (raw) {
    photos = {mode:raw.mode};
    for (const role of raw.mode === 'common' ? ['common'] : ['ai','user']) {
      const photo = raw[role];
      if (!photo) continue;
      photos[role] = photo;
      if (!photo.framing) continue;
      const {reflection,fx,...rest} = photo.framing;
      const clean = {...rest};
      photos[role] = {...photo,framing:clean};
      const field = 'avatarPhoto.'+role+'.framing.';
      const name = role === 'common' ? '头像' : (role === 'ai'?'AI ':'用户')+'头像';
      if (reflection?.enabled && (reflection.strength ?? 30)>0)
        warn(field+'reflection',name+'倒影','倒影需要配套插件。');
      if (fx?.kind && (fx.intensity ?? 1)>0)
        warn(field+'fx',name+'的动态特效','动态特效需要配套插件。');
      const mask = avatarMaskKind(clean);
      const pair = AVATAR_FRAME_PAIRS[clean.frame];
      if (pair) {
        material.set(pair.frame,await store.png(new URL(pair.frame),pair.name,name+'框'));
        if (mask === 'frame') material.set(pair.mask,await store.png(new URL(pair.mask),pair.name+'遮罩',name+'框遮罩'));
      }
      if (mask === 'custom' && clean.mask.asset) {
        const {asset} = clean.mask;
        const source = values.avatarMaskAssets.images[asset];
        const dimensions = await inspectImageBlob(dataUrlToBlob(source.image));
        masks.set(asset,{url:await store.image(source,name+'自定义遮罩'),ratio:dimensions.width/dimensions.height});
      }
      if (clean.feather && (mask === 'frame' || mask === 'custom')) {
        delete clean.feather;
        warn(field+'feather',name+'的图片遮罩柔化','图片遮罩保留，柔化暂需绘境运行。');
      }
    }
  }
  const scaling = scale && {...scale,working:{...scale.working,avatarPhoto:photos}};
  return chatAvatarCss(scope,values.avatarArea,photos,values.cardLayout?.padding,scaling,
    (asset,ratio)=>ratio ? {url:asset,ratio} : masks.get(asset),undefined,url=>material.get(url));
}

function topbarRules(value) {
  if (!value) return '';
  const holder = TOPBAR_HOLDER;
  const toggle = holder+' > .drawer > .drawer-toggle';
  const glyph = toggle+' > .drawer-icon';
  const {buttonSize,gap,padY,iconSize} = value;
  const width = 'min(100dvw,var(--sheldWidth,100dvw))';
  const usedGap = gap === undefined ? '0px' : 'clamp(0px,calc(('+width+' - 198px)/8),'+px(gap)+')';
  const available = 'max(1px,calc(('+width+' - '+usedGap+' * 8)/9))';
  const size = buttonSize === undefined ? undefined : 'min('+px(buttonSize)+','+available+')';
  const limit = size ?? available;
  const icon = iconSize === undefined && gap === undefined && buttonSize === undefined ? undefined :
    'min('+ (iconSize === undefined ? 'var(--topBarIconSize)' : px(iconSize))+', max(8px,calc('+limit+' - 4px)))';
  const height = size || padY !== undefined ? 'calc('+ (size ?? 'var(--topBarIconSize)')+' + '+
    (padY === undefined ? 'var(--topBarBlockPadding,0px)' : px(padY*2))+')' : undefined;
  return [
    rule(holder,{'column-gap':gap === undefined ? undefined : usedGap,'padding-block':px(padY),
      'box-sizing':padY === undefined ? undefined : 'border-box'}),
    rule(toggle,{'box-sizing':size && 'border-box','inline-size':size,'block-size':size,
      'min-inline-size':size || gap !== undefined ? '0' : undefined,
      'max-inline-size':size || (gap === undefined ? undefined : limit),
      'display':size && 'grid','place-items':size && 'center'}),
    rule(glyph,{'min-inline-size':gap !== undefined || size ? '0' : undefined,
      'max-inline-size':gap !== undefined || size ? limit : undefined,'--huijing-v2-topbar-glyph-size':icon}),
    rule(glyph+'::before',{'font-size':icon,'line-height':icon && '1'}),
    rule('body',{'--topBarBlockSize':height}),
    rule(TOPBAR_BACK,{height:height && 'var(--topBarBlockSize)','box-sizing':height && 'border-box'}),
  ].join('');
}

async function buttonImages(settings,store,label,isActive=()=>true) {
  const images = new Map(), icons = new Map();
  for (const [target,reference] of Object.entries(settings?.buttons ?? {})) {
    if (!isActive(target)) continue;
    if (reference.kind === 'image') {
      const entry = settings.images[reference.id];
      images.set(entry.image,await store.image(entry,label+' · '+target));
    } else {
      const icon = BUILTIN_ICONS[reference.id];
      icons.set(reference.id,await store.vector(new URL(icon.url),icon.name,label+' · '+target));
    }
  }
  return [value=>images.get(value),id=>icons.get(id)];
}

function worldSources(values,material) {
  const panel = pageAppearanceValue(values,'worldbook','panel');
  const title = pageAppearanceValue(values,'worldbook','titles');
  const text = pageAppearanceValue(values,'worldbook','text');
  const fields = pageAppearanceValue(values,'worldbook','fields');
  const font = fontFamily(sharedFontId(text));
  return {
    card:{backgroundColor:material?.type && material.type !== 'none' ? color(material.color,material.opacity) :
      color(panel?.background,panel?.alpha),borderRadius:px(panel?.radius),
    edges:Array.from({length:4},()=>({width:px(panel?.borderWidth),color:panel?.borderColor,style:panel?.borderWidth>0?'solid':undefined}))},
    title:{fontSize:px(title?.size),fontWeight:title?.weight,color:title?.color,backgroundColor:title?.background,borderRadius:px(title?.radius)},
    text:{fontFamily:font ? themeCssString(font)+',var(--mainFontFamily,sans-serif)' : undefined,fontSize:px(text?.size)},
    muted:text?.muted,fieldBackground:fields?.background,
  };
}

function presetSurface(values,material) {
  const panel = pageAppearanceValue(values,'presets','panel');
  const tinted = material?.type && material.type !== 'none';
  return {surface:[
    ['background-color',tinted ? color(material.color,material.opacity) : color(panel?.background,panel?.alpha)],
    ['border-width',px(panel?.borderWidth)],['border-color',panel?.borderColor],['border-radius',px(panel?.radius)],
  ]};
}

async function styleReasoning(value,shared,legacy,store,warn) {
  if (!value) return '';
  const {content,second,overlay,x,y,...heading} = value.title ?? {};
  const bg = heading.background;
  const url = bg?.mode === 'image' && (bg.opacity ?? 100)>0 ?
    await store.image(value.images[bg.asset],'思维链标题栏') : undefined;
  if (overlay) warn('reasoningStyle.title.overlay','思维入口移到头像区','独立主题中的真实思维入口留在原生标题栏。');
  const title = value.title ? heading : undefined;
  const base = reasoningStyleCss(scope,{title,body:value.body},shared,legacy,url,nativeReasoningContent);
  const secondText = second?.enabled && second.content;
  const nativeTitle = REASONING_HEADER+' > .mes_reasoning_header_title';
  const lines = content ? rule(nativeTitle,{'font-size':'0','display':'block','min-width':'0'})+
    rule(nativeTitle+'::before',{
      content:themeCssString(content)+' / ""','display':'block','font-size':px(heading.size) ?? 'var(--mainFontSize)',
      'white-space':'pre-wrap','overflow-wrap':'anywhere','transform':'translate('+px(x ?? 0)+','+px(y ?? 0)+')',
    }) : '';
  const secondary = secondText ? rule(nativeTitle+'::after',{
    content:themeCssString(secondText),'display':'block','font-size':px(second.size ?? 12),
    color:second.colorSource === 'custom' ? second.color : shared?.color,
    'text-align':second.align,'white-space':'pre-wrap','overflow-wrap':'anywhere',
    transform:'translate('+px(second.x ?? 0)+','+px(second.y ?? 0)+')',
  }) : '';
  return base+lines+secondary;
}

async function reasoningButtonsCss(settings,store) {
  if (!settings) return '';
  const [image,builtin] = await buttonImages(settings,store,'思维链按钮');
  return Object.keys(REASONING_ACTIONS).map(id=>{
    const item = settings.style[id], icon = settings.buttons[id], target = reasoningActionTarget(id,nativeReasoningContent);
    const source = icon?.kind === 'icon' ? builtin(icon.id) : icon && image(settings.images[icon.id]?.image);
    const tint = icon?.kind === 'icon' && item?.tint === 'solid';
    const border = item?.borderWidth ?? (item?.borderColor ? 1 : undefined);
    const size = item?.size === undefined ? '1em' : 'min('+px(item.size)+',1em)';
    return rule(target,{color:!source && item?.originalColor,'background-color':item?.background})+
      rule(target+':not(:focus-visible)',{'border-color':border===undefined ? undefined : 'transparent',
        'box-shadow':border === undefined ? undefined : border ? 'inset 0 0 0 '+px(border)+' '+(item.borderColor ?? 'currentColor') : 'none'})+
      (source ? rule(target+'::before',{content:'""',display:'inline-block','inline-size':size,'block-size':size,
        color:tint && item?.tintColor,flex:'none','vertical-align':'middle','pointer-events':'none'})+
        scope+' '+target+'::before{'+buttonIconArtwork(tint?'icon':'image',source)+'}' : '');
  }).join('');
}

async function swipeRules(values,store,warn) {
  const {swipeGroup:common,swipeButtons:buttons,swipeCounter:count}=values;
  if (!common && !buttons && !count) return '';
  const rules = [];
  const [image,builtin] = await buttonImages(buttons,store,'翻页按钮',side=>buttons.style[side]?.mode === 'material');
  const chooseFont = async (item,where)=>{
    const id = item?.fontSource === 'library' ? item.font : sharedFontId(values.sharedText);
    const family = fontFamily(id);
    await store.fontFace(id,family,values.fontRefs,where);
    return family ? themeCssString(family)+',var(--mainFontFamily,sans-serif)' : undefined;
  };
  const history = selector=>selector.replace('[is_user="false"]','[is_user="false"]:not(.last_mes)');
  const historyEligible = selector=>history(selector).replace(':not(.last_mes)',
    ':not(.last_mes):has(> .swipeRightBlock > .swipes-counter.swipe-picker-enabled)');
  const colored = value=>value?.colorSource === 'theme' ? 'var(--SmartThemeBodyColor)' :
    value?.colorSource === 'custom' ? value.color : undefined;
  if (common && ['region','x','y','arrangement','gap'].some(key=>common[key] !== undefined))
    warn('swipeGroup.placement','翻页布局','独立主题中翻页控件沿用酒馆的位置。');
  if (count?.format === 'current' || count?.pad || count?.hideSingle)
    warn('swipeCounter.format','页码的格式与单页显隐','独立主题显示原生页码。');
  if (count && ['region','x','y','align'].some(key=>count[key] !== undefined))
    warn('swipeCounter.placement','页码位置','独立主题中页码沿用酒馆的位置。');
  for (const side of ['left','right']) {
    const target = swipeButtonTargets(side)[0], item = separateSwipeStyle(buttons,side);
    const choice = buttons?.style?.[side], icon = choice?.mode === 'material' ? buttons?.buttons?.[side] : undefined;
    const source = icon?.kind === 'icon' ? builtin(icon.id) : icon && image(buttons.images[icon.id]?.image);
    const text = choice?.mode === 'text' && choice.text;
    rules.push(rule(target,{color:colored(item) ?? colored(common)}));
    if (common?.history === 'count' || common?.history === 'none') rules.push(rule(history(target),{display:'none'}));
    if (common?.history === 'both' || common?.history === 'arrows') rules.push(rule(
      'body:not(.hideAllSwipeButtons) '+historyEligible(target)+':not([hidden])',
      {visibility:'visible',opacity:.38,'pointer-events':'none',interactivity:'inert'}));
    if (!source && !text) {
      const originalSize = item?.fontSize ?? common?.size;
      if (originalSize !== undefined) rules.push(rule(target+'::before',{'font-size':px(Math.min(originalSize,24))}));
      if (originalSize > 24) warn('swipeButtons.'+side+'.size','翻页原生图标字号','独立主题按原生按钮可用空间保留显示与命中。');
      continue;
    }
    const font = text && (await chooseFont(item,'翻页按钮文字') ?? 'var(--mainFontFamily,sans-serif)');
    const extent = px(Math.min(25,choice?.imageSize ?? 25));
    rules.push(rule(target+'::before',{
      content:text ? themeCssString(text) : '""',display:'inline-block','pointer-events':'none',
      'max-inline-size':'100%','white-space':'nowrap','text-overflow':text ? 'ellipsis' : undefined,
      overflow:text ? 'hidden' : undefined,'font-size':text ? px(Math.min(item?.fontSize ?? common?.size ?? 12,text.length>=2?12:24)) : undefined,
      'font-family':font,'font-weight':text ? item?.weight ?? 400 : undefined,
      'inline-size':source ? extent : undefined,'block-size':source ? extent : undefined,
    }));
    if (source) rules.push(scope+' '+target+'::before{'+buttonIconArtwork(icon.kind,source)+'}');
  }
  const target = swipeCounterTargets[0], numeric = independentCounterStyle(count), prefix = independentPrefixStyle(count);
  const font = count && await chooseFont(numeric,'页码');
  const size = numeric?.size ?? common?.size;
  rules.push(rule(target,{'font-size':size === undefined ? undefined : px(Math.min(size,14)),'font-weight':numeric?.weight,color:colored(numeric) ?? colored(common),
    'font-style':count?.italic === undefined ? undefined : count.italic ? 'italic' : 'normal','font-family':font}));
  if (size > 14) warn('swipeCounter.height','放大的页码','独立主题维持原生页码区域的留位。');
  if (common?.history === 'none' || common?.history === 'arrows') rules.push(rule(history(target),{display:'none'}));
  if (common?.history === 'both' || common?.history === 'count') rules.push(rule(
    historyEligible(target)+':not([hidden])',{visibility:'visible',opacity:.55,'pointer-events':'auto'}));
  if (count?.latest === 'hide') rules.push(rule(target.replace('[is_user="false"]','[is_user="false"].last_mes'),{display:'none'}));
  if (count?.prefix?.text) {
    const font = await chooseFont(prefix,'页码前文');
    rules.push(rule(target+'::before',{content:themeCssString(count.prefix.text)+' / ""',
      display:'inline','pointer-events':'none','margin-inline-end':px(count.prefix.gap ?? 0),
      'font-family':font,'font-size':px(prefix?.size),'font-weight':prefix?.weight,color:colored(prefix)}));
  }
  return rules.join('');
}

async function statsRules(settings,shared,store,refs,warn,native) {
  if (!settings) return '';
  const output = [];
  const roles = settings.scope === 'separate' ? ['ai','user'] : ['common'];
  const fields = {floor:'mesIDDisplay_enabled',tokens:'message_token_count_enabled',time:'timer_enabled'};
  for (const role of roles) for (const [key,item] of Object.entries(settings.roles?.[role] ?? {})) {
    const {name,selector} = STAT_ITEMS[key];
    const author = item.appearance?.source === 'custom' ? item.appearance : undefined;
    const id = author?.fontSource === 'library' ? author.font : sharedFontId(shared);
    const font = fontFamily(id);
    const region = role === 'common' ? name : (role === 'ai'?'AI 的':'用户的')+name;
    const target = CHAT_CARD+(role === 'common' ? '' : '[is_user="'+(role === 'user')+'"]')+
      ' > .mesAvatarWrapper > '+selector+':not([hidden],:empty)';
    if (item.region === 'footer' || item.x !== undefined || item.y !== undefined || item.align)
      warn('nativeStats.'+role+'.'+key+'.placement',region+'的位置','独立主题保留此原生统计的位置。');
    if (item.before !== undefined || item.after !== undefined)
      warn('nativeStats.'+role+'.'+key+'.nativeFormat',region+'的前后文案','原生数字及楼层前缀继续显示。');
    const appearance = rule(target,{'font-size':px(author?.size),'font-weight':author?.weight,
      color:author?.colorSource === 'custom' ? author.color : author?.colorSource === 'theme' ? 'var(--SmartThemeBodyColor)' : undefined,
      'font-family':font ? themeCssString(font)+',var(--mainFontFamily,sans-serif)' : undefined});
    if (appearance) {
      await store.fontFace(id,font,refs,region);
      output.push(appearance);
      native[fields[key]] = true;
    }
    const prefix = item.prefix?.text;
    const icon = item.icon?.style === 'maiden' && await store.vector(new URL(maidenStatIcon(key)),'少女之书 · '+name,region);
    if (!prefix && !icon) continue;
    const size = px(item.icon?.size ?? 14);
    const prefixStyle = item.prefix?.source === 'custom' ? item.prefix : undefined;
    const prefixFont = prefixStyle?.fontSource === 'library' ? prefixStyle.font : undefined;
    const family = fontFamily(prefixFont);
    if (family) await store.fontFace(prefixFont,family,refs,region+'前文');
    output.push(rule(target+'::before',{
      content:themeCssString(prefix ?? ''),display:'inline-block','box-sizing':'content-box','vertical-align':'middle',
      'margin-inline-end':px(item.prefix?.gap ?? 4),
      'font-size':px(prefixStyle?.size),'font-weight':prefixStyle?.weight,
      color:prefixStyle?.colorSource === 'custom' ? prefixStyle.color : prefixStyle?.colorSource === 'theme' ? 'var(--SmartThemeBodyColor)' : undefined,
      'font-family':family ? themeCssString(family)+',var(--mainFontFamily,sans-serif)' : undefined,
      ...icon ? {'min-height':size,'padding-inline-start':size,
        'background':'url('+JSON.stringify(icon)+') left center/'+size+' '+size+' no-repeat'} : {},
    }));
    native[fields[key]] = true;
  }
  return output.join('');
}

export async function staticThemeCss(values,store,warn) {
  const native = {}, shared = values.sharedGlass, css = [];
  const font = (id,region)=>store.fontFace(id,fontFamily(id),values.fontRefs,region);
  const glass = (value,field,label)=>publicGlass(value,shared,field,label,warn);
  const recent = glass(values.homeRecentMaterial,'homeRecentMaterial','最近聊天卡片材质');
  const card = glass(values.cardAppearance?.material,'cardAppearance.material','聊天卡片材质');
  const send = glass(values.sendMaterial,'sendMaterial','消息输入区外框材质');
  const topbar = values.topbarIsland?.enabled ? undefined : values.topbarAppearance;
  const bar = glass(topbar?.material,'topbarAppearance.material','酒馆顶栏材质');
  css.push(sharedTextCss(scope,values.sharedText,[TAVERN_WELCOME]),sharedPanelCss(scope,values.sharedPanel,false,{recentGlass:recent?.type&&recent.type!=='none'}));
  await font(sharedFontId(values.sharedText),'共用文字');
  const materials = {};
  const pageSurfaces = values.pageSurfaces;
  for (const {id,owner,value} of pageAppearanceRegions(values,'text')) {
    css.push(sharedTextCss(scope,value,[owner]));
    await font(sharedFontId(value),(TAVERN_PAGES[id].name)+'文字');
  }
  for (const {id,value} of pageAppearanceRegions(values,'titles')) css.push(sharedTitlesCss(scope,value,id));
  for (const {owner,value} of pageAppearanceRegions(values,'buttons')) css.push(sharedButtonsCss(scope,value,owner));
  css.push(deleteButtonsCss(scope,values.sharedDeleteButtons,values.pageAppearance?.settings?.deleteThemeButton),
    settingsFoldArrowsCss(scope,values.pageAppearance?.settings?.foldArrows));
  for (const {owner,value} of pageAppearanceRegions(values,'fields')) css.push(sharedFieldsCss(scope,value,owner));
  css.push(sharedButtonsCss(scope,values.sharedButtons,TAVERN_PLAIN_POPUP),sharedFieldsCss(scope,values.sharedFields,TAVERN_PLAIN_POPUP));
  if (values.sharedFields || Object.values(values.pageAppearance ?? {}).some(page=>page.fields?.mode === 'custom'))
    warn('fields.externalSelect2','弹出到页面外的部分下拉列表','页面内的输入框与下拉框照常携带外观。');
  for (const {id,owner,value} of pageAppearanceRegions(values,'panel')) {
    const {image,material} = pageSurfaces?.pages[id] ?? {};
    const label = TAVERN_PAGES[id].name;
    const mat = glass(material,'pageSurfaces.'+id+'.material',label+'页面材质');
    materials[id] = mat;
    const url = image?.mode === 'image' && await store.image(pageSurfaces.images[image.asset],label+'页面背景图');
    css.push(pageSurfaceCss(scope,owner,value,image,url,mat?.type&&mat.type!=='none'),glassCss(scope,mat,false,{target:owner}));
  }
  const subsection = pageSurfaces?.pages.settings?.section?.image;
  const subUrl = subsection?.mode === 'image' && await store.image(pageSurfaces.images[subsection.asset],'设置面板背景图');
  css.push(settingsPanelsCss(scope,values,subUrl));
  const worldImage = values.worldEntries?.card?.image;
  const worldUrl = worldImage?.mode === 'image' && await store.image(values.worldEntries.images[worldImage.asset],'世界书条目卡片背景图');
  const heads = await staticPageHeads(values,store,warn);
  const replaced = page=>heads.replacement.has(page);
  css.push(worldEntriesCss(scope,values.worldEntries,worldSources(values,materials.worldbook),worldUrl),
    presetContentCss(scope,values,presetSurface(values,materials.presets)),
    pageHeadNativeCss(scope,values.pageHeaderAppearance,replaced),heads.css,
    pageToolbarLayoutCss(scope,values.pageToolbars),homeNativeCss(scope,values.homeNative),
    glassCss(scope,recent,false,{target:RECENT_CHAT_CARD,preserveNativeHover:true}),
    glassCss(scope,card,false,{target:CARD_SURFACE}),sendFrameCss(scope,values.sendFrame),glassCss(scope,send,false),
    sendToolRules(values.sendTools),inputCopyCss(values.input,warn));
  for (const id of nativeTitleFonts(values.pageHeaderAppearance,replaced)) await font(id,'页面副标题');
  await font(homeVersionFont(values.homeNative?.homeVersion),'首页版本');
  for (const id of reasoningFonts(values.reasoningStyle)) await font(id,'思维链文字');
  css.push(await styleReasoning(values.reasoningStyle,values.sharedText,values.reasoning,store,warn));
  css.push(await reasoningButtonsCss(values.reasoningActions,store),await swipeRules(values,store,warn));
  css.push(await statsRules(values.nativeStats,values.sharedText,store,values.fontRefs,warn,native));
  css.push(await avatarRules(values,store,warn));
  const metadata = values.avatarScale ? values.avatarScale.working.metadata : values.metadata;
  const sharedFont = sharedFontId(values.sharedText);
  css.push(metadataStyleCss(scope,metadata,values.avatarScale,sharedFont,themeCssString));
  for (const id of new Set(metadataFonts(metadata,sharedFont))) await font(id,'名字与时间');
  for (const role of ['ai','user']) if (metadataArrangement(metadata,role) ||
      METADATA_ITEMS.some(id=>metadataPlacement(metadataItem(metadata,role,id))))
    warn('metadata.'+role+'.placement',(role==='ai'?'AI':'用户')+'名字与时间的位置',
      '独立主题携带外观与前文，保留酒馆姓名和时间的原生位置。');
  css.push(await staticMessageButtonsCss(values.messageButtons,store,warn,buttonImages));
  css.push(await staticArtCss(values,store,warn,nativeReasoningBody));
  if (topbar) {
    const topbarScope = scope+' body:not([hidden])';
    css.push(topbarSurfaceCss(topbarScope,topbar,shared),topbarRules(topbar),glassCss(topbarScope,bar,false,{target:TOPBAR_BACK}));
  }
  if (values.topbarIsland?.enabled)
    warn('topbarIsland.position','顶栏悬浮岛','独立主题使用酒馆原生顶栏。');
  const senderResources = await buttonImages(values.sendIcons,store,'消息输入区图标');
  const topResources = await buttonImages(values.topIcons,store,'酒馆顶栏图标');
  css.push(sendIconCss(scope,values.sendIcons,values.sendTools,...senderResources),topbarIconCss(scope,values.topIcons,null,...topResources));
  css.push(operationAppearanceCss(scope,values));
  return {css:css.filter(Boolean).join('\n'),native};
}
