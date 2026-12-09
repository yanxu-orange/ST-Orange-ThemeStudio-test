import {collectThemeEffects,exportThemeEffectsCss} from './theme-export-effects.mjs';
import {activeBodyFont,bodyTextCss} from './body-text.mjs';
import {cardAppearanceCss} from './card-appearance.mjs';
import {chatLayoutCss} from './chat-layout.mjs';
import {composerCss} from './composer-style.mjs';
import {fontFamily} from './font-library.mjs';
import {sharedFontId} from './shared-text.mjs';
import {BODY,GEAR} from './tavern-paint.mjs';
import {createThemeResources,themeCssString} from './theme-export-resources.mjs';
import {nativeReasoningTitle,staticExportFields,staticThemeCss} from './theme-export-static.mjs';
import {normalizeWork} from './work-model.mjs';
import {wallpaperWeatherCss,wallpaperWeatherToken,WEATHER_PROPERTY,WEATHER_TAKEOVER} from './wallpaper-weather.mjs';
import {CHAT_WALLPAPER_TARGET} from './chat-wallpaper.mjs';
import {staticWideBodyCss} from './theme-export-body-flow.mjs';
import {floralMobileFinishCss} from './floral-mobile-finish.mjs';
import {BODY_ART_FIELDS,createThemeExportFormat,exportCssSection} from './theme-export-format.mjs';

const exported = new Set(['gear','body','reasoning','bodyText','bodyPanel','chatWidth','cardLayout','cardAppearance','composer','fontRefs',
  'topbarIsland','chatWallpaper','floralMobileFinish',...staticExportFields]);
const names = {
  input:'输入框自定义文案',sendTools:'发送按钮与工具尺寸',sendFrame:'消息输入区外框',sendIcons:'发送按钮与工具图标',
  sharedGlass:'共用玻璃',sendMaterial:'输入外框材质',sendArt:'输入区装饰',cardArt:'整条消息装饰',footerArt:'楼尾图片与形状',footerText:'楼尾装饰文字',
  sharedText:'页面共用字体与颜色',sharedPanel:'共用背景板',sharedTitles:'各页面标题',sharedButtons:'页面按钮样式',sharedFields:'输入框与下拉框',
  pageAppearance:'各页面独立外观',pageSurfaces:'页面背景与玻璃',pageHeaderAppearance:'页面原生标题美化',pageHeadContent:'页面顶部装饰',
  worldEntries:'世界书条目外观',presetContent:'预设提示词与柏宝箱',pageToolbars:'角色与扩展操作排版',
  topIcons:'酒馆顶栏图标',topbarAppearance:'酒馆顶栏外观',topbarIsland:'顶栏悬浮岛',homeNative:'首页原生标题与按钮',homeRecentMaterial:'最近聊天卡片材质',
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
  const {name,overrides} = normalizeWork(input);
  const exportName = nativeThemeName(name);
  const store = createThemeResources(dependencies);
  const diagnostics = Object.keys(overrides).filter(key=>!exported.has(key)).map(key=>({
    field:key,label:names[key],
    reason:'这一项尚未转换为独立主题。',category:'omitted',
  }));
  const warn = (field,label,reason='这一项尚未转换为独立主题。',category)=>diagnostics.push({
    field,label:label ?? names[field] ?? field,reason,category:category ?? (
      /anchorSupport|^(messageButtons\..*\.placement|metadata\..*\.reading)$/.test(field) ? 'conditional' :
      /保底|沿用|原生位置|留位|磨砂|较大|可能|原生页码|原生顶栏/.test(reason) ? 'fallback' : 'omitted')
  });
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
  if (wallpaper?.mode==='image' && wallpaper.images[wallpaper.asset])
    warn('chatWallpaper.image','聊天壁纸图片','壁纸图片可单独导入酒馆，不会内嵌到主题。','separate');
  const solidWallpaper=wallpaper?.mode==='solid';
  const wallpaperCss = solidWallpaper ?
    'html '+CHAT_WALLPAPER_TARGET+'{background-image:var('+WEATHER_PROPERTY+',none)!important;'+
     (wallpaper.weather?'background-size:cover;background-position:center;background-repeat:no-repeat;':'')+
     'background-color:'+wallpaper.color+'!important}' : '';
  const weatherLayer=solidWallpaper?'chat':'native';
  const weatherCss=wallpaper?.weather ? wallpaperWeatherToken(wallpaper.weather,weatherLayer)+
    wallpaperWeatherCss('html:not(['+WEATHER_TAKEOVER+'])',wallpaper.weather,weatherLayer) : '';

  let floral = '';
  if (overrides.floralMobileFinish === true) {
    if (!overrides.bodyText?.dialogueColor) ref('dialogueInk','var(--huijing-theme-body-ink,'+(overrides.body ?? '#583b3d')+')');
    const files = Object.fromEntries(await Promise.all(['divider-mobile-aligned','frame','book','quill','body-book']
      .map(async name=>[name,await store.png(new URL('./materials/builtin-works/images/reading/floral-reference/'+name+'.png',import.meta.url),
        '少女之书原生装饰','移动端欢迎卡') ])));
    floral = floralMobileFinishCss('html',overrides,name=>'url('+themeCssString(files[name])+')',{portable:true});
    warn('floralMobileFinish.portrait','少女之书手机端头像清晰度','独立主题保留酒馆现有头像图片，不会自动换成高清原图。','fallback');
  }
  const baseline = exportCssSection('聊天背景与布局',[wallpaperCss,weatherCss,chatLayoutCss('html',overrides.chatWidth,overrides.cardLayout)]);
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
  const companion = exportCssSection('配套特效设置',[exportThemeEffectsCss(effects)]);
  const css = [companion,baseline,common,messages,controls,pages,work].filter(Boolean).join('\n');

  return {
    name,exportName,resources:store.list(),diagnostics,available:!!css,
    compile(replacements={}) {
      if (!css) throw Error('这份工程还没有可独立导出的美化。');
      const customCss = store.render(css,replacements,format.print()+'\n:root{--huijing-theme-export-name:'+themeCssString(exportName)+';}');
      return {file:exportName+'.json',theme:{name:exportName,custom_css:customCss,...staticFields.native}};
    },
  };
}
