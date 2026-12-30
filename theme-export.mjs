import {gridCss,gridNative,gridPresentation} from './message-grid.mjs';
import {withThemeInk} from './theme-ink.mjs';
import {exportFooterRich} from './theme-footer-rich.mjs';
import {exportHeadRich} from './theme-head-rich.mjs';
import {hasOuterAvatarFrame} from './chat-avatar.mjs';
import {withAvatarLayerStack} from './avatar-layer-order.mjs';
import {exportAvatarLayout} from './theme-avatar-layout.mjs';
import {transformMaterialExport} from './material-export.mjs';
import {musicCss} from './theme-music.mjs';
import {baseCss,nativeColors} from './theme-base.mjs';
import {collectThemeEffects,exportThemeEffectsCss} from './theme-export-effects.mjs';
import {activeBodyFont,bodyTextCss} from './body-text.mjs';
import {cardAppearanceCss} from './card-appearance.mjs';
import {chatLayoutCss,chatScrollbarCss} from './chat-layout.mjs';
import {pcPanelLayoutCss} from './pc-panel-layout.mjs';
import {composerCss} from './composer-style.mjs';
import {fontFamily} from './font-library.mjs';
import {sharedFontId} from './shared-text.mjs';
import {BODY,GEAR} from './tavern-paint.mjs';
import {createThemeResources,themeCssString} from './theme-export-resources.mjs';
import {nativeReasoningTitle,staticExportFields,staticThemeCss} from './theme-export-static.mjs';
import {normalizeWork,cropLayers} from './work-model.mjs';
import {wallpaperWeatherCss,wallpaperWeatherToken,WEATHER_PROPERTY,WEATHER_TAKEOVER,WEATHER_TOKEN} from './wallpaper-weather.mjs';
import {CHAT_WALLPAPER_TARGET,chatWallpaperCss} from './chat-wallpaper.mjs';
import {validImageUrl} from './image-sources.mjs';
import {staticWideBodyCss} from './theme-export-body-flow.mjs';
import {floralMobileFinishCss} from './floral-mobile-finish.mjs';
import {BODY_ART_FIELDS,createThemeExportFormat,exportCssSection} from './theme-export-format.mjs';

const exported = new Set(['messageGrid','music','baseTone','gear','body','reasoning','bodyText','bodyPanel','chatWidth','pcPanelLayout','cardLayout','cardAppearance','composer','fontRefs',
  'topbarIsland','chatWallpaper','floralMobileFinish',...staticExportFields]);
const names = {
  input:'输入框自定义文案',sendTools:'发送按钮与工具尺寸',sendFrame:'消息输入区外框',sendIcons:'发送按钮与工具图标',
  sharedGlass:'共用材质',sendMaterial:'输入外框材质',sendArt:'输入区装饰',cardArt:'整条消息装饰',footerArt:'楼尾图片与形状',footerText:'楼尾装饰文字',
  sharedText:'页面共用字体与颜色',sharedPanel:'共用背景板',sharedTitles:'各页面标题',themeScrollbars:'主题滚动条',commonControls:'通用控件',operationIcons:'通用操作图标',sharedButtons:'页面按钮样式',sharedFields:'输入框与下拉框',
  pageAppearance:'各页面独立外观',pageSurfaces:'页面背景与材质',pageHeaderAppearance:'页面原生标题美化',pageHeadContent:'页面顶部装饰',
  worldEntries:'世界书条目外观',presetContent:'预设提示词与柏宝箱',pageToolbars:'角色、世界书、扩展与折叠标题排版',
  topIcons:'酒馆顶栏图标',iconAppearance:'独立图标外观',topbarAppearance:'酒馆顶栏外观',topbarIsland:'顶栏悬浮岛',homeNative:'首页原生标题与按钮',homeRecentMaterial:'最近聊天卡片材质',homeRecentStyle:'最近聊天卡片外观',
  avatarArea:'头像区尺寸',avatarPhoto:'头像外观与特效',avatarScale:'头像区等比缩放',avatarMaskAssets:'头像遮罩素材',
  avatarDecor:'头像区文字与图片',avatarDecorAssets:'头像区图片素材',metadata:'名字与时间位置、外观',
  reasoningStyle:'思维链标题栏与展开内容',reasoningActions:'思维链按钮',reasoningArt:'思维链装饰',
  nativeStats:'消息编号、Token、耗时与统计星形',messageButtons:'编辑与更多',swipeGroup:'翻页布局',
  swipeButtons:'翻页按钮外观',swipeCounter:'页码',chatWallpaper:'聊天壁纸',
};

export function nativeThemeName(value) {
  const cleaned = value.replace(/[<>:"/\\|?*\x00-\x1f\x7f-\x9f]/gu,'_').replace(/[. ]+$/u,'');
  const encoder = new TextEncoder();
  let result = '', bytes = 0;
  for (const character of cleaned) {
    bytes += encoder.encode(character).length;
    if (bytes > 200) break;
    result += character;
  }
  result = result.replace(/[. ]+$/u,'') || '绘境主题';
  return /^(?:con|prn|aux|nul|com[0-9]|lpt[0-9])(?:\.|$)/iu.test(result) ? '_'+result : result;
}

export async function prepareThemeExport(input,dependencies) {
  let normalized = normalizeWork(input);
  if(cropLayers(normalized.overrides).length){
    normalized=structuredClone(normalized);
    for(const layer of cropLayers(normalized.overrides))delete layer.crop;
  }
  const {name,overrides} = dependencies?.materialExportRegistry
    ? await transformMaterialExport(normalized,dependencies.materialExportRegistry) : normalized;
  const scale=overrides.avatarScale;
  const decor=scale?.working.avatarDecor??overrides.avatarDecor;
  // For rich labels use the existing companion paint plan without migrating the
  // saved project. The same plan also allocates the standalone CSS fallback.
  if(!decor?.stack && decor?.text?.some(layer=>layer.visible!==false && layer.content.trim() &&
    (layer.inlineTitle || (layer.paragraphGap || layer.firstIndent) && layer.paragraphGap!==undefined && /\n[ \t]*\n/.test(layer.content)))){
    const avatarDecor=withAvatarLayerStack(decor);
    return prepareOutput(name,scale?.working.avatarDecor
      ? {...overrides,avatarScale:{...scale,working:{...scale.working,avatarDecor}}}
      : {...overrides,avatarDecor},dependencies);
  }
  const result=await prepareOutput(name,overrides,dependencies);
  if(!decor?.attached||decor.stack)return result;
  // Legacy attachment packing may reject even one independently rotated URL.
  // Use a fresh resource store so abandoned CSS
  // never leaves duplicate or unused replacement fields in the dialog.
  const missing=new Set(result.diagnostics.flatMap(note=>note.missingLayers??[]));
  // A background painted on the portrait cannot draw a frame outside its
  // padding box. The ordered exporter clips at the avatar area instead.
  const outerFrame=['ai','user'].some(id=>hasOuterAvatarFrame(overrides,id));
  if(!missing.size&&!outerFrame)return result;
  const avatarDecor=withAvatarLayerStack(decor);
  const projected=scale?{...overrides,avatarScale:{...scale,working:{...scale.working,avatarDecor}}}
    :{...overrides,avatarDecor};
  const next=await prepareOutput(name,projected,dependencies);
  // Compare role + stable ID, not names or counts. Never trade an existing
  // CSS layer for another. A remaining miss now has an embedded plugin scene.
  if(next.diagnostics.some(note=>note.missingLayers?.some(id=>!missing.has(id))))return result;
  return next;
}

async function prepareOutput(name,overrides,dependencies) {

  overrides=gridPresentation(withThemeInk(overrides));
  const exportName = nativeThemeName(name);
  const store = createThemeResources(dependencies);
  const diagnostics = Object.keys(overrides).filter(key=>!exported.has(key)).map(key=>({
    field:key,label:names[key],
    reason:'这一项尚未转换为独立主题。',category:'omitted',
  }));
  const warn = (field,label,reason='这一项尚未转换为独立主题。',category,missingLayers)=>diagnostics.push({
    ...(missingLayers&&{missingLayers}),field,label:label ?? names[field] ?? field,reason,category:category ?? (
      /anchorSupport|^(messageButtons\..*\.placement|metadata\..*\.reading)$/.test(field) ? 'conditional' :
      /保底|沿用|原生位置|留位|磨砂|较大|可能|原生页码|原生顶栏/.test(reason) ? 'fallback' : 'omitted')
  });
  if(overrides.music&&!overrides.music.hidden)warn('music','音乐播放器',['playlist','play'].includes(overrides.music.audioMode)?'播放器需要绘境插件。音源链接随主题公开。':'播放器需要绘境插件。','enhancement');
  const format = createThemeExportFormat(), {ref} = format;
  const gearCss = overrides.gear ? 'html '+GEAR+' > .fa-gear{color:'+overrides.gear+'!important}' : '';
  const messageColors = [
    [BODY,overrides.body && ref('bodyInk',overrides.body)],
    [nativeReasoningTitle,!overrides.reasoningStyle?.title?.colorSource && overrides.reasoning],
  ].flatMap(([target,value])=>value ? ['html '+target+'{color:'+value+'!important}'] : []);

  const panel = overrides.bodyPanel;
  const urls = {};
  if (panel?.enabled) for (const [position,id] of Object.entries(panel.artwork?.slots ?? {}))
    urls[position] = await store.image(panel.artwork.images[id],'正文背景板 · '+({corner:'右下角',topLeft:'左上角',topRight:'右上角',top:'顶部中间'})[position]);
  const sharedFont = sharedFontId(overrides.sharedText);
  const bodyFont = activeBodyFont(overrides.bodyText) ?? sharedFont;
  const composerFont = overrides.composer?.font ?? sharedFont;
  await store.fontFace(bodyFont,fontFamily(bodyFont),overrides.fontRefs,'正文');
  await store.fontFace(composerFont,fontFamily(composerFont),overrides.fontRefs,'输入框');
  const composer = composerFont ? {...overrides.composer,font:composerFont} : overrides.composer;
  const staticFields = await staticThemeCss(overrides,store,warn);
  const wallpaper = overrides.chatWallpaper;
  const wallpaperImage = wallpaper?.mode==='image' && wallpaper.images[wallpaper.asset];
  const wallpaperSlot={key:'chat-wallpaper',name:'聊天壁纸图片'};
  let wallpaperSource, wallpaperPreparation;
  if (wallpaperImage)
    warn('chatWallpaper.image','聊天壁纸图片','壁纸图片可单独导入酒馆，不会内嵌到主题。','separate');
  function includeWallpaper(){
    if(!wallpaperImage)return Promise.reject(Error('这份作品没有设置聊天壁纸图片。'));
    wallpaperPreparation ??= store.image(wallpaperImage,'聊天背景 · 方案壁纸',
      validImageUrl(wallpaperImage.image)?'external-image':'local-image',false,wallpaperSlot)
      .then(source=>{
        wallpaperSource=source;
        return store.list().find(resource=>resource.id==='slot-'+wallpaperSlot.key);
      }).catch(error=>{wallpaperPreparation=undefined;throw error});
    return wallpaperPreparation;
  }
  const solidWallpaper=wallpaper?.mode==='solid';
  const wallpaperCss = solidWallpaper ?
    'html '+CHAT_WALLPAPER_TARGET+'{background-image:var('+WEATHER_PROPERTY+',none)!important;'+
     (wallpaper.weather?'background-size:cover;background-position:center;background-repeat:no-repeat;':'')+
     'background-color:'+wallpaper.color+'!important}' : '';
  function chatBackground(includeImage){
    const weatherLayer=solidWallpaper||includeImage?'chat':'native';
    const weatherCss=wallpaper?.weather ? wallpaperWeatherToken(wallpaper.weather,weatherLayer)+
      wallpaperWeatherCss('html:not(['+WEATHER_TAKEOVER+'])',wallpaper.weather,weatherLayer) :
      includeImage ? ':root{'+WEATHER_TOKEN+':"none:0:0:chat";}' : '';
    return [includeImage ? chatWallpaperCss('html',wallpaperSource) : wallpaperCss,weatherCss];
  }

  let floral = '';
  if (overrides.floralMobileFinish === true) {
    if (!overrides.bodyText?.dialogueColor) ref('dialogueInk','var(--huijing-theme-body-ink,'+(overrides.body ?? '#583b3d')+')');
    const files = Object.fromEntries(await Promise.all(['divider-mobile-aligned','frame','book','quill','body-book']
      .map(async name=>[name,await store.png(new URL('./materials/builtin-works/images/reading/floral-reference/'+name+'.png',import.meta.url),
        '少女之书原生装饰','移动端欢迎卡') ])));
    floral = floralMobileFinishCss('html',overrides,name=>'url('+themeCssString(files[name])+')',{portable:true});
    warn('floralMobileFinish.portrait','少女之书手机端头像清晰度','独立主题保留酒馆现有头像图片，不会自动换成高清原图。','fallback');
  }
  const baseline = includeImage=>exportCssSection('聊天背景与布局',[baseCss('html',overrides.baseTone,overrides.sharedText?.shadowWidth),!overrides.themeScrollbars&&overrides.cardLayout?chatScrollbarCss('html',true):'',...chatBackground(includeImage),chatLayoutCss('html',overrides.chatWidth,overrides.cardLayout,overrides.swipeGroup,overrides.messageButtons),pcPanelLayoutCss('html',overrides.pcPanelLayout,overrides.chatWidth)]);
  const common = exportCssSection('共用外观',staticFields.commonCss);
  const messages = exportCssSection('聊天',[
    ...messageColors,cardAppearanceCss('html',overrides.cardAppearance),
    bodyTextCss('html',overrides.bodyText,panel,sharedFont,urls,ref,(slot,value)=>ref(BODY_ART_FIELDS[slot],value)),
    ...staticFields.messageCss,staticWideBodyCss(overrides,warn),
  ]);
  const controls = exportCssSection('酒馆顶栏与消息输入区',[
    gearCss,composerCss('html',composer,false,ref),...staticFields.barCss,
  ]);
  const pages = exportCssSection('酒馆页面与弹窗',staticFields.pageCss);
  const work = exportCssSection('作品专用样式',[floral]);
  const effects = collectThemeEffects(overrides);
  function onLimit(field,label){
    for(let i=diagnostics.length-1;i>=0;i--){
      const note=diagnostics[i];
      if(note.category==='enhancement'&&note.field.startsWith(field+'.')&&/\.(inlineTitle|paragraphs)$/.test(note.field))diagnostics.splice(i,1);
    }
    warn(field+'.tooLarge',label,'排版数据过大，安装插件后也只显示独立主题的近似效果。可减少本区文字后重新导出。','fallback');
  }
  const companion = exportCssSection('配套设置',[exportThemeEffectsCss(effects),await exportAvatarLayout(overrides,store,onLimit),
    await exportFooterRich(overrides,store,onLimit),await exportHeadRich(overrides,store,onLimit)]);
  const gridSettings=Object.freeze(gridNative(overrides));
  const outputCss = includeImage=>[companion,musicCss(overrides.music,overrides.topbarIsland),baseline(includeImage),common,messages,controls,pages,work,gridCss('html',overrides)].filter(Boolean).join('\n');

  return {
    name,exportName,resources:store.list(),diagnostics,available:!!outputCss(false),
    ...(overrides.messageGrid ? {gridSettings}:{}),
    ...(wallpaperImage ? {includeWallpaper}:{}),
    compile(replacements={}, {includeChatWallpaper=false,omitBundledFonts=false}={}) {
      if (includeChatWallpaper && !wallpaperSource) throw Error('聊天壁纸图片尚未准备好。');
      const css=outputCss(includeChatWallpaper);
      if (!css) throw Error('这份工程还没有可独立导出的美化。');
      const customCss = store.render(css,replacements,format.print()+'\n:root{--huijing-theme-export-name:'+themeCssString(exportName)+';}',{messages,omitBundledFonts});
      return {file:exportName+'.json',theme:{name:exportName,custom_css:customCss,...nativeColors(overrides.baseTone,overrides.sharedText?.shadowWidth),...staticFields.native,...gridSettings}};
    },
  };
}
