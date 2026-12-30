import {messageLook,themeScrollbarCss} from './common-tools.mjs';
import {paperInkCss} from './paper-ink.mjs';
import {paperDefinitions} from './glass-material.mjs';
import {pageArtwork} from './page-surfaces-paint.mjs';
import {portableCaptions} from './caption-special.mjs';
import {artworkKind} from './send-icon-assets.mjs';
import {staticBodySideOrnamentCss} from './body-side-ornament.mjs';
import {avatarBackdropCss} from './avatar-backdrop.mjs';
import {clearIcon,swipeArtworkCss} from './button-readability.mjs';
import {operationAppearanceCss} from './operation-appearance.mjs';
import {AVATAR_FRAME_PAIRS} from './avatar-framing.mjs';
import {avatarMaskKind,rasterMaskSvg} from './avatar-mask-paint.mjs';
import {CARD_SURFACE} from './card-appearance.mjs';
import {chatAvatarCss} from './chat-avatar.mjs';
import {CHAT_CARD} from './chat-layout.mjs';
import {metadataFonts,metadataStyleCss} from './chat-metadata.mjs';
import {staticMetadataPlacement} from './theme-export-metadata.mjs';
import {fontFamily} from './font-library.mjs';
import {glassCss,resolveSendMaterial,rgba} from './glass-material.mjs';
import {homeNativeCss,homeVersionFont} from './home-native.mjs';
import {dataUrlToBlob,inspectImageBlob} from './image-processing.mjs';
import {inputCopyForState,INPUT_SELECTOR} from './input-placeholder.mjs';
import {maidenStatIcon,STAT_ITEMS} from './native-stats.mjs';
import {pageAppearanceRegions,pageAppearanceValue,drawerAppearanceCss,innerPanelCss} from './page-appearance.mjs';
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
import {pageToolIconsCss} from './page-tool-icons.mjs';
import {deleteButtonsCss,sharedButtonsCss,recentButtonsCss} from './shared-buttons.mjs';
import {sharedFieldsCss,fieldBackground} from './shared-fields.mjs';
import {iconAppearanceCss} from './icon-appearance.mjs';
import {recentStyleCss} from './recent-chat.mjs';
import {RECENT_CHAT_CARD,sharedPanelCss} from './shared-panel.mjs';
import {sharedFontId,sharedTextCss,sharedMessageWeightCss} from './shared-text.mjs';
import {sharedTitlesCss} from './shared-titles.mjs';
import {separateSwipeStyle,swipeImageSize} from './swipe-buttons.mjs';
import {independentCounterStyle,independentPrefixStyle} from './swipe-counter.mjs';
import {swipeButtonTargets,swipeCounterTargets} from './swipe-group-paint.mjs';
import {TAVERN_PAGES,TAVERN_PLAIN_POPUP,TAVERN_WELCOME} from './tavern-page-roots.mjs';
import {themeCssString} from './theme-export-resources.mjs';
import {exportCssSection} from './theme-export-format.mjs';
import {staticSelect2Css} from './theme-export-select2.mjs';
import {staticReasoningEntry} from './theme-export-reasoning-entry.mjs';
import {staticIslandCss} from './theme-export-island.mjs';
import {staticArtCss,staticArtFields,staticPageHeads} from './theme-export-art.mjs';
import {staticMessageButtonsCss} from './theme-export-message-buttons.mjs';
import {nativeStatOff,staticMessageLayout} from './theme-export-message-layout.mjs';
import {TOPBAR_BACK,TOPBAR_HOLDER,topbarSurfaceCss} from './topbar-appearance.mjs';
import {topbarIconCss} from './topbar-icons.mjs';
import {worldEntriesCss} from './world-entries-paint.mjs';

// SillyTavern 1.18 marks completed details with data-state but has no data-has-content.
const nativeReasoningContent = ':is([data-has-content="true"],'+
  '[data-state="done"]:not([data-has-content]):has(> .mes_reasoning:not(:empty)))';
export const nativeReasoningTitle = reasoningHeaderTarget(nativeReasoningContent)+' > .mes_reasoning_header_title';
const nativeReasoningBody = ' > .mes_block > details.mes_reasoning_details[open]'+nativeReasoningContent+' > .mes_reasoning';

export const staticExportFields = ['bodySideOrnament',
  'avatarBackdrop',
  'sendTools','sendFrame','sendIcons','themeScrollbars','commonControls','operationIcons','sharedGlass','savedMaterials','sendMaterial','sharedText','sharedPanel','sharedTitles','sharedButtons','sharedDeleteButtons',
  'sharedFields','extensionManager','regexEditor','operationNotices','commonPopup','pageAppearance','pageSurfaces','pageHeaderAppearance','pageToolbars','worldEntries','presetContent',
  'topbarAppearance','topIcons','homeNative','homeRecentMaterial','homeRecentStyle','iconAppearance','reasoningStyle','reasoningActions','nativeStats',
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
    warn(field,label,'独立主题携带磨砂保底外观。液态折射需要配套插件。','enhancement');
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
        warn(field+'reflection',name+'倒影','倒影需要配套插件。','enhancement');
      if (fx?.kind && (fx.intensity ?? 1)>0)
        warn(field+'fx',name+'的动态特效','动态特效需要配套插件。','enhancement');
      const mask = avatarMaskKind(clean);
      const pair = AVATAR_FRAME_PAIRS[clean.frame];
      if (pair) {
        material.set(pair.frame,await store.png(new URL(pair.frame),pair.name,name+'框'));
        if (mask === 'frame') {
          const label = name+'框遮罩', key = pair.mask+'|'+(clean.feather ?? 0);
          if (!masks.has(key)) {
            let url;
            if (clean.feather) {
              const {blob,source} = await store.pngData(new URL(pair.mask),label);
              const {width,height} = await inspectImageBlob(blob);
              url = store.softMask(rasterMaskSvg(source,width,height,clean.feather),label+'（柔化）');
            } else url = await store.png(new URL(pair.mask),pair.name+'遮罩',label);
            masks.set(key,{url,ratio:pair.ratio});
          }
        }
      }
      if (mask === 'custom' && clean.mask.asset) {
        const {asset} = clean.mask;
        const source = values.avatarMaskAssets.images[asset];
        const {width,height} = await inspectImageBlob(dataUrlToBlob(source.image));
        const label = name+'自定义遮罩';
        const url = clean.feather
          ? store.softMask(rasterMaskSvg(source.image,width,height,clean.feather),label+'（柔化）')
          : await store.image(source,label);
        masks.set(asset+'|'+(clean.feather ?? 0),{url,ratio:width/height});
      }
    }
  }
  const scaling = scale && {...scale,working:{...scale.working,avatarPhoto:photos}};
  return chatAvatarCss(scope,values.avatarArea,photos,values.cardLayout?.padding,scaling,
    (asset,ratio,feather)=>masks.get(asset+'|'+(feather ?? 0)),
    values.bodyText?.flow,url=>url.endsWith('-mask.png') ? url : material.get(url),!!values.messageGrid&&!scaling);
}

function topbarRules(value) {
  if (!value) return '';
  const holder = TOPBAR_HOLDER;
  const toggle = holder+' > .drawer > .drawer-toggle';
  const glyph = toggle+' > .drawer-icon';
  const {buttonSize,gap,padY,iconSize} = value;
  const width = 'var(--huijing-theme-topbar-width)';
  const usedGap = gap === undefined ? '0px' : 'clamp(0px,calc(('+width+' - 198px)/8),'+px(gap)+')';
  const available = 'max(1px,calc(('+width+' - '+usedGap+' * 8)/9))';
  const size = buttonSize === undefined ? undefined : 'min('+px(buttonSize)+','+available+')';
  const limit = size ?? available;
  const icon = iconSize === undefined && gap === undefined && buttonSize === undefined ? undefined :
    'min('+ (iconSize === undefined ? 'var(--topBarIconSize)' : px(iconSize))+', max(8px,calc('+limit+' - 4px)))';
  const height = size || padY !== undefined ? 'calc('+ (size ?? 'var(--topBarIconSize)')+' + '+
    (padY === undefined ? 'var(--topBarBlockPadding,0px)' : px(padY*2))+')' : undefined;
  return [
    rule('body',{'--huijing-theme-topbar-width':'var(--huijing-pc-lane,var(--sheldWidth,100dvw))'}),
    '@media screen and (max-width:1000px){'+rule('body',{'--huijing-theme-topbar-width':'var(--huijing-pc-lane,100dvw)'})+'}',
    rule(holder,{'column-gap':gap === undefined ? undefined : usedGap,'padding-block':px(padY),
      'box-sizing':padY === undefined ? undefined : 'border-box'}),
    rule(holder+' > .drawer',{'min-inline-size':size || gap !== undefined ? '0' : undefined}),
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
      icons.set(reference.id,await (icon.png?store.png:store.vector)(new URL(icon.url),icon.name,label+' · '+target));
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
    muted:text?.muted,fieldBackground:fieldBackground(fields),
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
  const url = bg?.mode === 'image' && bg.asset && (bg.opacity ?? 100)>0 ?
    await store.image(value.images[bg.asset],'思维链标题栏') : undefined;
  if (overlay?.mode) warn('reasoningStyle.title.overlayBrowser','思维入口位置','不支持 CSS 锚点的浏览器会保留原来的标题栏位置。','conditional');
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
    const tint = artworkKind(icon) === 'icon' && item?.tint === 'solid';
    const border = item?.borderWidth ?? (item?.borderColor ? 1 : undefined);
    const size = item?.size === undefined ? '1em' : 'min('+px(item.size)+',1em)';
    return (source || item?.originalColor ? clearIcon(scope,target) : '')+rule(target,{color:!source && item?.originalColor,'background-color':item?.background})+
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
  const moved = ['arrangement','region','x','y','gap'].some(k=>common?.[k]!==undefined);
  const countMoved = moved || ['avatar','footer'].includes(count?.region);
  const [image,builtin] = await buttonImages(buttons,store,'回复翻页',side=>buttons.style[side]?.mode === 'material');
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
      if (originalSize !== undefined) rules.push(rule(target+'::before',{'font-size':px(moved?originalSize:Math.min(originalSize,24))}));
      if (!moved && originalSize > 24) warn('swipeButtons.'+side+'.size','翻页原生图标字号','独立主题按原生按钮可用空间保留显示与命中。');
      continue;
    }
    rules.push(swipeArtworkCss(scope,target,text,moved,item?.fontSize??common?.size));
    const font = text && (await chooseFont(item,'翻页按钮文字') ?? 'var(--mainFontFamily,sans-serif)');
    const sizePx=swipeImageSize(choice,common);
    const extent = moved ? 'min('+px(sizePx)+',100%)' : px(Math.min(25,sizePx));
    rules.push(rule(target+'::before',{
      content:text ? themeCssString(text) : '""',display:'inline-block','pointer-events':'none',
      'max-inline-size':'100%','white-space':'nowrap','text-overflow':text ? 'ellipsis' : undefined,
      overflow:text ? 'hidden' : undefined,'font-size':text ? px(item?.fontSize ?? common?.size ?? 12) : undefined,
      'font-family':font,'font-weight':text ? item?.weight ?? 400 : undefined,
      'inline-size':source ? extent : undefined,'block-size':source ? extent : undefined,
    }));
    if (source) rules.push(scope+' '+target+'::before{'+buttonIconArtwork(artworkKind(icon),source)+'}');
  }
  const target = swipeCounterTargets[0], numeric = independentCounterStyle(count), prefix = independentPrefixStyle(count);

  const font = count && await chooseFont(numeric,'翻页计数');
  const size = numeric?.size ?? common?.size;
  rules.push(rule(target,{'font-size':size === undefined ? undefined : px(countMoved?size:Math.min(size,14)),'font-weight':numeric?.weight,color:colored(numeric) ?? colored(common),
    'font-style':count?.italic === undefined ? undefined : count.italic ? 'italic' : 'normal','font-family':font}));
  if (!countMoved && size > 14) warn('swipeCounter.height','放大的页码','独立主题维持原生页码区域的留位。');
  if (common?.history === 'none' || common?.history === 'arrows') rules.push(rule(history(target),{display:'none'}));
  if (common?.history === 'both' || common?.history === 'count') rules.push(rule(
    historyEligible(target)+':not([hidden])',{visibility:'visible',opacity:.55,'pointer-events':'auto'}));
  if (count?.format === 'current') {
    const card = CHAT_CARD+'[is_user="false"][swipeid]';
    const valueKey = '--huijing-export-swipe-index';
    const digits = count.pad ? ', decimal-leading-zero' : '';
    const num = 'huijing-swipe-number';
    rules.push('@supports (z-index: attr(swipeid type(<integer>), 0)){'+
      rule(card,{[valueKey]:'calc(attr(swipeid type(<integer>), 0) + 1)'})+
      rule(target.replace('[is_user="false"]','[is_user="false"][swipeid]')+':not(:empty)',{
        'counter-reset':num+' var('+valueKey+')','font-size':'0px'})+
      rule(target.replace('[is_user="false"]','[is_user="false"][swipeid]')+':not(:empty)::after',{
        content:'counter('+num+digits+') / ""','font-size':px(countMoved ? size : Math.min(size ?? 12,14)) ?? '12px',
        'pointer-events':'none'})+'}');
    warn('swipeCounter.indexBrowser','计数格式','支持读取酒馆回复序号的浏览器可仅显示序号，并按设置补零。旧浏览器保留完整计数。','conditional');
  }
  if (count?.hideSingle) rules.push(rule(target+':not(.swipe-picker-enabled)',{display:'none'}));
  if (count?.latest === 'hide') rules.push(rule(target.replace('[is_user="false"]','[is_user="false"].last_mes'),{display:'none'}));
  if (count?.prefix?.text) {
    const font = await chooseFont(prefix,'页码前文');
    rules.push(rule(target+'::before',{content:themeCssString(count.prefix.text)+' / ""',
      display:'inline','pointer-events':'none','margin-inline-end':px(count.prefix.gap ?? 0),
      'max-inline-size':'65%','text-overflow':'ellipsis',overflow:'hidden',
      'font-family':font,'font-size':px(prefix?.size) ?? (count.format==='current' ? px(size ?? 12) : undefined),'font-weight':prefix?.weight,color:colored(prefix)}));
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
    const target = 'body:not(.'+nativeStatOff[key]+') '+CHAT_CARD+(role === 'common' ? '' : '[is_user="'+(role === 'user')+'"]')+
      ' > .mesAvatarWrapper > '+selector+':not([hidden],.displayNone,:empty)';
    const positioned = item.align || item.x !== undefined || item.y !== undefined;
    if (item.region !== 'footer' && positioned)
      output.push(rule(target,{'text-align':item.align,translate:px(item.x ?? 0)+' '+px(item.y ?? 0)}));
    if (item.region === 'footer' || positioned) native[fields[key]] = true;
    const reformat = key==='floor' && (item.before !== undefined || item.after !== undefined);
    const appearance = rule(target,{'font-size':px(author?.size),'font-weight':author?.weight,
      color:author?.colorSource === 'custom' ? author.color : author?.colorSource === 'theme' ? 'var(--SmartThemeBodyColor)' : undefined,
      'font-family':font ? themeCssString(font)+',var(--mainFontFamily,sans-serif)' : undefined});
    if (appearance) {
      await store.fontFace(id,font,refs,region);
      output.push(appearance);
      native[fields[key]] = true;
    }
    if (reformat) {
      const card = CHAT_CARD+(role === 'common' ? '' : '[is_user="'+(role==='user')+'"]');
      const number = '--huijing-theme-native-floor';
      const display = rule(card+'[mesid]',{[number]:'attr(mesid type(<integer>), 0)'})+
        rule(target,{'counter-reset':'huijing-export-floor var('+number+')','font-size':'0'})+
        rule(target+'::after',{
          content:themeCssString(item.before ?? '#')+' counter(huijing-export-floor) '+themeCssString(item.after ?? '')+' / ""',
          'font-size':px(author?.size) ?? 'calc(var(--mainFontSize,16px) * .75)',
          'font-weight':author?.weight,'white-space':'pre-wrap',
        });
      output.push('@supports (z-index: attr(mesid type(<integer>), 0)){'+display+'}');
      native[fields[key]] = true;
      warn('nativeStats.'+role+'.'+key+'.nativeFormat',region+'前后文案','浏览器支持读取原生楼层编号时应用自定义前后文案，否则保留原生编号。','conditional');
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
      content:themeCssString(prefix ?? '')+' / ""',display:'inline-block','box-sizing':'content-box','vertical-align':'middle',
      'margin-inline-end':px(item.prefix?.gap ?? 4),
      'font-size':px(prefixStyle?.size) ?? (reformat ? 'calc(var(--mainFontSize,16px) * .75)' : undefined),'font-weight':prefixStyle?.weight,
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
  values=portableCaptions(values,warn);
  const native = {}, shared = values.sharedGlass;
  const commonCss = [paperDefinitions(scope,values),paperInkCss(scope,values)], pageCss = [], messageCss = [], barCss = [];
  const font = (id,region)=>store.fontFace(id,fontFamily(id),values.fontRefs,region);
  const glass = (value,field,label)=>publicGlass(value,shared,field,label,warn);
  const recent = glass(values.homeRecentMaterial,'homeRecentMaterial','最近聊天卡片材质');
  const card = glass(values.cardAppearance?.material,'cardAppearance.material','聊天卡片材质');
  const send = glass(values.sendMaterial,'sendMaterial','消息输入区外框材质');
  const topbar = values.topbarIsland?.enabled ? undefined : values.topbarAppearance;
  const bar = glass(topbar?.material,'topbarAppearance.material','酒馆顶栏材质');
  commonCss.push(sharedMessageWeightCss(scope,values.sharedText),sharedTextCss(scope,values.sharedText,[TAVERN_WELCOME]),sharedPanelCss(scope,values.sharedPanel,false,{recentGlass:recent?.type&&recent.type!=='none'}),recentStyleCss(scope,values.homeRecentStyle,recent?.type&&recent.type!=='none'));
  await font(sharedFontId(values.sharedText),'共用文字');
  const materials = {};
  const pageSurfaces = values.pageSurfaces;
  for (const {id,owner,value} of pageAppearanceRegions(values,'text')) {
    pageCss.push(sharedTextCss(scope,value,[owner]));
    await font(sharedFontId(value),(TAVERN_PAGES[id].name)+'文字');
  }
  for (const {id,value} of pageAppearanceRegions(values,'titles')) {
    await font(value?.font,TAVERN_PAGES[id].name+'标题');
    pageCss.push(sharedTitlesCss(scope,value,id));
  }
  for (const {owner,value} of pageAppearanceRegions(values,'buttons')) pageCss.push(sharedButtonsCss(scope,value,owner));
  pageCss.push(themeScrollbarCss(scope,values.themeScrollbars),pageToolIconsCss(scope,values.sharedButtons,values.operationIcons,...await buttonImages(values.operationIcons,store,'通用操作图标')),deleteButtonsCss(scope,values.sharedDeleteButtons,values.pageAppearance?.settings?.deleteThemeButton),
    pageToolbarLayoutCss(scope,values.pageToolbars),drawerAppearanceCss(scope,values.pageAppearance,values.commonControls),innerPanelCss(scope,values),recentButtonsCss(scope,values));
  const fieldRegions = pageAppearanceRegions(values,'fields');
  for (const {owner,value} of fieldRegions) pageCss.push(sharedFieldsCss(scope,value,owner));
  pageCss.push(sharedButtonsCss(scope,values.sharedButtons,TAVERN_PLAIN_POPUP),sharedFieldsCss(scope,values.sharedFields,TAVERN_PLAIN_POPUP));
  pageCss.push(staticSelect2Css(fieldRegions,values.sharedFields));
  for (const {id,owner,value} of pageAppearanceRegions(values,'panel')) {
    const {image,material} = pageSurfaces?.pages[id] ?? {};
    const label = TAVERN_PAGES[id].name;
    const mat = glass(material,'pageSurfaces.'+id+'.material',label+'页面材质');
    materials[id] = mat;
    const url = image?.mode === 'image' && await store.image(pageSurfaces.images[image.asset],label+'页面背景图');
    pageCss.push(pageSurfaceCss(scope,owner,value,image,mat?.type==='paper'?null:url,mat?.type&&mat.type!=='none'),
      glassCss(scope,mat,false,{target:owner,art:mat?.type==='paper'?pageArtwork(image,url):undefined}));
  }
  const subsection = pageSurfaces?.pages.settings?.section?.image;
  const subUrl = subsection?.mode === 'image' && await store.image(pageSurfaces.images[subsection.asset],'设置面板背景图');
  pageCss.push(settingsPanelsCss(scope,values,subUrl));
  const worldImage = values.worldEntries?.card?.image;
  const worldUrl = worldImage?.mode === 'image' && await store.image(values.worldEntries.images[worldImage.asset],'世界书条目卡片背景图');
  const pinUrls={};
  for(const [state,image] of Object.entries(values.presetContent?.images??{}))
    pinUrls[state]=await store.image(image,state==='fixed'?'预设固定图标':'预设未固定图标');
  const heads = await staticPageHeads(values,store,warn);
  const replaced = page=>heads.replacement.has(page);
  pageCss.push(worldEntriesCss(scope,values.worldEntries,worldSources(values,materials.worldbook),worldUrl),
    presetContentCss(scope,values,presetSurface(values,materials.presets),pinUrls),
    pageHeadNativeCss(scope,values.pageHeaderAppearance,replaced,values),heads.css,
    homeNativeCss(scope,values.homeNative),
    glassCss(scope,recent,false,{target:RECENT_CHAT_CARD}));
  messageCss.push(glassCss(scope,card,false,{target:CARD_SURFACE}));
  barCss.push(sendFrameCss(scope,values.sendFrame),glassCss(scope,send,false),
    sendToolRules(values.sendTools),inputCopyCss(values.input,warn));
  for (const id of nativeTitleFonts(values.pageHeaderAppearance,replaced)) await font(id,'页面副标题');
  await font(homeVersionFont(values.homeNative?.homeVersion),'首页版本');
  for (const id of reasoningFonts(values.reasoningStyle)) await font(id,'思维链文字');
  messageCss.push(await styleReasoning(values.reasoningStyle,values.sharedText,values.reasoning,store,warn));
  messageCss.push(await reasoningButtonsCss(values.reasoningActions,store),
    exportCssSection('回复翻页',[await swipeRules(values,store,warn)]),
    exportCssSection('统计信息',[await statsRules(values.nativeStats,values.sharedText,store,values.fontRefs,warn,native)]));
  messageCss.push(await avatarRules(values,store,warn));
  messageCss.push(await staticBodySideOrnamentCss(scope,values,store,warn));
  if(values.avatarBackdrop){
    const url=await store.image(values.avatarBackdrop.images.background,'头像区背景');
    messageCss.push(avatarBackdropCss(scope,values,url));
    warn('avatarBackdrop.anchors','头像区背景','浏览器支持 CSS 锚点定位时可显示头像区背景。','conditional');
  }
  const metadata = values.avatarScale ? values.avatarScale.working.metadata : values.metadata;
  const sharedFont = sharedFontId(values.sharedText);
  messageCss.push(metadataStyleCss(scope,metadata,values.avatarScale,sharedFont,themeCssString));
  for (const id of new Set(metadataFonts(values.messageGrid?.lettering??metadata,sharedFont))) await font(id,'名字与时间');
  messageCss.push(await staticMetadataPlacement(values,metadata,warn,store));
  messageCss.push(await staticMessageButtonsCss(messageLook(values),store,warn,buttonImages,values.cardLayout?.footerBar));
  const art = await staticArtCss(values,store,warn,nativeReasoningBody);
  messageCss.push(...art.message,exportCssSection('统计信息与回复翻页的位置',[staticMessageLayout(values,warn)]),
    staticReasoningEntry(values,nativeReasoningContent));
  barCss.push(...art.send);
  if (topbar) {
    const topbarScope = scope+' body:not([hidden])';
    barCss.push(topbarSurfaceCss(topbarScope,topbar,shared),topbarRules(topbar),glassCss(topbarScope,bar,false,{target:TOPBAR_BACK}));
  }
  if (values.topbarIsland?.enabled) {
    const island=values.topbarIsland;
    const material=glass(island.appearance?.material,'topbarIsland.material','顶栏悬浮岛材质');
    barCss.push(staticIslandCss(island,shared,material));
    warn('topbarIsland.ball','顶栏悬浮岛','独立主题保留角落里的悬浮按钮栏；小球的点击收放和拖动需要配套插件。','enhancement');
  }
  const senderResources = await buttonImages(values.sendIcons,store,'消息输入区图标');
  const topResources = await buttonImages(values.topIcons,store,'酒馆顶栏图标');
  barCss.push(sendIconCss(scope,values.sendIcons,values.sendTools,...senderResources),topbarIconCss(scope,values.topIcons,null,...topResources));
  barCss.push(iconAppearanceCss(scope,values.iconAppearance,values));
  pageCss.push(operationAppearanceCss(scope,values));
  return {commonCss,pageCss,messageCss,barCss,native};
}
