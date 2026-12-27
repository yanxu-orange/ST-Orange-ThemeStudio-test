import {readDeviceCalendar} from './theme-device-calendar.mjs';
import {readQuickSkin,readAuthoredQuickSkin} from './theme-quick-skin.mjs';
import {readGlassPresets,GLASS_PRESET_PROPERTY,validGlassChoice} from './theme-glass-presets.mjs';
import {readHeadRich} from './theme-head-rich.mjs';
import {readFooterRich} from './theme-footer-rich.mjs';
import {readChatExtras} from './chat-extra-layers.mjs';
import {readPageExtras} from './page-extra-layers.mjs';
import {AVATAR_LAYOUT_TOKEN,readAvatarLayout} from './theme-avatar-layout.mjs';
import {readMusic} from './theme-music.mjs';
import {readAuthoredMusicAppearance} from './theme-music-appearance.mjs';
import {readWallpaperWeather,WEATHER_TOKEN} from './wallpaper-weather.mjs';
import {isLegacyJinghaiSnowSource} from './snow-jinghai.mjs';
import {FONT_LIBRARY} from './font-library.mjs';
import {publicThemeUrl,themeCssString} from './theme-export-resources.mjs';
import {THEME_EFFECTS_PROPERTY,readThemeEffectsToken} from './theme-export-effects.mjs';

const stem = '--huijing-theme-';
const fixed = Object.freeze({
  'body-font':['font','正文','字体'],'body-size':['size','正文','字号'],'body-ink':['color','正文','颜色'],
  'dialogue-ink':['color','对白','颜色'],
  'input-font':['font','输入框','字体'],'input-size':['size','输入框','字号'],'input-ink':['color','输入框','颜色'],
  'art-body-corner':['image','图片','正文右下角插图'],'art-body-top':['image','图片','正文顶部插图'],
  'art-body-top-left':['image','图片','正文左上角插图'],'art-body-top-right':['image','图片','正文右上角插图'],
});
export const quickFonts = {
  serif:'"Songti SC","SimSun","Noto Serif CJK SC",serif',
  sans:'"Microsoft YaHei","PingFang SC",system-ui,sans-serif',
};
const colorPattern = /^#[0-9a-f]{6}$/iu;
const sizePattern = /^(\d+(?:\.\d+)?)px$/iu;
const legacyText = [
  ['body-font','font','正文',['--正文字体']],
  ['body-size','size','正文',['--正文字号','--手机正文字号','--PC正文字号']],
  ['reasoning-font','font','思维链正文',['--思维正文字体']],
  ['reasoning-size','size','思维链正文',['--思维正文字号']],
  ['prompt-font','font','输入框提示文字',['--输入框文案字体']],
  ['prompt-size','size','输入框提示文字',['--输入框文案字号']],
];
const slotPattern = /^slot-[\w-]{1,160}$/u;
const string = value=>{
  const match=/^"((?:[^"\\]|\\[\s\S])*)"$/u.exec(value);
  return match ? match[1].replace(/\\([0-9a-f]{1,6})(?:\r\n|[ \t\n\r\f])?|\\([^\r\n\f])/giu,(_,hex,char)=>{
    if(!hex)return char;const point=Number.parseInt(hex,16);return String.fromCodePoint(point>0&&point<=0x10ffff?point:0xfffd);
  }) : '';
};
const family = value=>/^"([^"]+)"/u.exec(value)?.[1] ?? value.slice(0,80);
export const quickEffectKey = effect=>(effect.local?'local:':'')+effect.id+':'+effect.target;
function legacyFields(roots){
  return legacyText.flatMap(([id,type,group,aliases])=>{
      const properties=aliases.filter(name=>roots.has(name));
      const authored=roots.get(properties[0]);
      if(!authored || (type==='size'&&!sizePattern.test(authored)))return [];
      return [{key:'legacy-'+id,type,group,label:type==='size'?'字号':'字体',authored,properties}];
    });
}
export function themeQuickFields(sheet) {
  const declarations = new Map(), roots = new Map();
  // Only inspect exported root declarations. Existing @font-face and message rules
  // continue to work in Tavern and are not copied, recompiled or rewritten.
  for (const rule of sheet?.cssRules ?? []) {
    if (!['html',':root'].includes(rule.selectorText) || !rule.style) continue;
    for (const name of rule.style) {
      if (!name.startsWith('--')) continue;
      const value=rule.style.getPropertyValue(name).trim();
      roots.set(name,value);
      if (name.startsWith(stem)) declarations.set(name.slice(stem.length),value);
    }
  }
  const glassPresets=readGlassPresets(roots);
  const input=roots.get('--huijing-theme-input-layout'),recent=roots.get('--huijing-theme-recent-layout'),avatar=roots.get('--huijing-theme-avatar-mode');
  const decorationSource=roots.get('--huijing-theme-avatar-decoration-image');
  const layoutMarkers={input:['原生','A','B'].includes(input)?input:undefined,recent:['list','cards','pair','auto'].includes(recent)?recent:undefined,avatar:['A','B'].includes(avatar)?avatar:undefined,decoration:typeof decorationSource==='string'&&decorationSource.trim()!==''&&decorationSource.trim()!=='none'};
  // For old 京海 CSS only: the public declaration explicitly forwards to its private wallpaper variable.
  if(layoutMarkers.decoration&&/var\(\s*--jh-active-wallpaper(?:\s*[,)]|\s*$)/u.test(decorationSource))layoutMarkers.legacyWallpaperBridge=true;
  const hasLayout=!!(layoutMarkers.input||layoutMarkers.recent||(layoutMarkers.avatar&&layoutMarkers.decoration));
  if (declarations.get('format')!=='2') {
    const recognized=roots.has('--正文字体') && (roots.has('--思维入口文案')||roots.has('--思考入口文案')) && roots.has('--输入框文案字号');
    if (!recognized) return glassPresets||hasLayout?{fields:[],effects:[],glassPresets,layoutMarkers}:null;
    const fields=legacyFields(roots);
    return fields.length||glassPresets||hasLayout ? {fields,effects:[],legacy:true,layoutMarkers,...(glassPresets?{glassPresets}:{})} : null;
  }
  const quickSkinCss=readAuthoredQuickSkin(sheet);
  const quickSkin=readQuickSkin(declarations.get('quick-skin'),quickSkinCss);
  const fields = [];
  for (const [key,[type,group,label]] of Object.entries(fixed)) {
    if (!declarations.has(key)) continue;
    fields.push({key,type,group,label,authored:declarations.get(key)});
  }
  if(roots.has('--正文字体')&&(roots.has('--思维入口文案')||roots.has('--思考入口文案'))&&roots.has('--输入框文案字号')){
    const declared=new Set(fields.map(field=>field.key));
    fields.push(...legacyFields(roots).filter(field=>!declared.has(field.key.slice('legacy-'.length))));
  }
  for (const [id,value] of declarations) {
    if (!slotPattern.test(id) || id.startsWith('slot-name-') || fields.length>=160) continue;
    const suffix=id.slice(5);
    const label=string(declarations.get('slot-name-'+suffix) ?? '');
    if (label) fields.push({key:id,type:'image',group:'图片',label:label.slice(0,100),authored:value});
  }
  const effects=readThemeEffectsToken(declarations.get(THEME_EFFECTS_PROPERTY.slice(stem.length)))?.effects ?? [];
  const wallpaper=readWallpaperWeather(declarations.get(WEATHER_TOKEN.slice(stem.length)));
  // The published theme predates the new marker. Identify the actual original
  // snowfall asset, never the theme name, so its first adjustment stays B.
  if(wallpaper?.weather.kind==='snow'&&!wallpaper.weather.style&&isLegacyJinghaiSnowSource(roots.get('--jh-snow-image')))wallpaper.weather.style='B';
  const deviceCalendar=readDeviceCalendar(roots);
  const music=readMusic(declarations.get('music'));
  const appearance=music&&music.audioSkin!=='custom'?readAuthoredMusicAppearance(sheet,declarations.get('music-layout'),declarations.get('music-art')):null;
  if(appearance)music.authoredMusic=appearance;
  const avatarLayout=readAvatarLayout(roots.get(AVATAR_LAYOUT_TOKEN));
  const pageExtras=readPageExtras(roots),chatExtras=readChatExtras(roots);
  const headRich=readHeadRich(roots),footerRich=readFooterRich(roots);
  return quickSkin||fields.length||effects.length||glassPresets||hasLayout||wallpaper||music||avatarLayout||pageExtras||chatExtras||headRich||footerRich||deviceCalendar ? {
    ...(quickSkin?{quickSkin,...(quickSkin==='custom'?{quickSkinCss}:{})}:{}),layoutMarkers,...(glassPresets?{glassPresets}:{}),...(chatExtras?{chatExtras}:{}),...(headRich?{headRich}:{}),...(footerRich?{footerRich}:{}),...(pageExtras?{pageExtras}:{}),...(music?{music}:{}),...(deviceCalendar?{deviceCalendar}:{}),fields,effects,...(avatarLayout?{avatarLayout}:{}),...(wallpaper?{wallpaper}:{}),exportName:string(declarations.get('export-name')??'')} : null;
}
export function quickFontLabel(value) {
  const face=family(value);
  return Object.values(FONT_LIBRARY).find(f=>f.family===face)?.label ?? (/^Huijing2Font-/u.test(face)?'主题外链字体':face);
}
export function quickCssValue(field,value) {
  if (typeof value!=='string') return '';
  if (field.type==='font') return Object.hasOwn(quickFonts,value)?quickFonts[value]:'';
  if (field.type==='size' && sizePattern.test(value) && Number.parseFloat(value)>=8 && Number.parseFloat(value)<=72) return value;
  if (field.type==='color' && colorPattern.test(value)) return value;
  if (field.type==='image') {
    try {return 'url('+themeCssString(publicThemeUrl(value))+')';} catch {return '';}
  }
  return '';
}
export function quickCss(theme,state) {
  const out=theme.fields.flatMap(field=>{
    const value=quickCssValue(field,state.fields?.[field.key]);
    return value ? (field.properties??[stem+field.key]).map(name=>name+':'+value+'!important') : [];
  });
  if(theme.glassPresets&&validGlassChoice(state.glassMaterial))out.push(GLASS_PRESET_PROPERTY+':'+state.glassMaterial+'!important');
  return out.length?'html{'+out.join(';')+'}':'';
}
