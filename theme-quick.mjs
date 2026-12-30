import {createDeviceCalendar} from './theme-device-calendar.mjs';
import {createQuickLayout,normalizeQuickLayout} from './theme-quick-layout.mjs';
import {validGlassChoice,currentGlassChoice,glassPresetEffects} from './theme-glass-presets.mjs';
import {createHeadRich} from './theme-head-rich.mjs';
import {createFooterRich} from './theme-footer-rich.mjs';
import {createChatExtras} from './chat-extra-layers.mjs';
import {createPageExtras} from './page-extra-layers.mjs';
import {createQuickAvatarLayout} from './theme-quick-avatar-layout.mjs';
import {createFooterRows} from './footer-rows.mjs';
import {createThemeMusic} from './theme-music.mjs';
import {normalizeMusicOrder,normalizePlaylistOrder,normalizeLocalMusicTracks,normalizePersonalPlaylist,effectiveLocalMusic,localMusicSource} from './theme-local-music.mjs';
import {makeLocalAvatarEffect,mergeQuickEffects,openAvatarEffectRoles,validQuickParameter} from './theme-quick-effect-settings.mjs';
import {createThemeQuickPanel} from './theme-quick-panel.mjs';
import {createThemeQuickEffects,legacyLiquidDefault,migrationEffectDefaults} from './theme-quick-effects.mjs';
import {quickCss,quickCssValue,quickEffectKey,themeQuickFields} from './theme-quick-settings.mjs';

import {createQuickPortrait,validPortraitValue,validPortraitFrame,validFraming,framingFields} from './theme-quick-portrait.mjs';

import {createQuickWallpaper,normalizeQuickWallpaper} from './theme-quick-wallpaper.mjs';
import {normalizeWallpaperWeather,wallpaperWeatherCss,WEATHER_TAKEOVER} from './wallpaper-weather.mjs';

const STORE='huijing.quick-theme.v1';
const MASTER='huijing.quick-effects.enabled.v1';
const prefix='--huijing-theme-';
const nativeSurfaceEffects=new Set(['mist','windowlight','petals']);
const empty=()=>({fields:Object.create(null),effects:Object.create(null),params:Object.create(null),portrait:Object.create(null),added:Object.create(null),musicOff:true,musicVisibilitySet:false,musicLinks:null,musicPlaylist:null,musicSource:null,musicOrder:"sequence",playlistOrder:"list",paused:false,weather:null,petalColors:null,wallpaper:null,glassMaterial:null,layout:normalizeQuickLayout()});
export function createThemeQuick(document,shadow,notify,pluginSettings={}) {
  const view=document.defaultView,root=document.documentElement;
  const music=createThemeMusic(document,true),footerRows=createFooterRows(document);
  const deviceCalendar=createDeviceCalendar(document);
  const headRich=createHeadRich(document),footerRich=createFooterRich(document);
  const chatExtras=createChatExtras(document);
  const avatarLayout=createQuickAvatarLayout(document),pageExtras=createPageExtras(document);
  const fx=createThemeQuickEffects(document),portrait=createQuickPortrait(document);
  const legacyDefault=legacyLiquidDefault(view);
  const layout=createQuickLayout(document,()=>panel.present(workbenchActive?undefined:theme,state));
  const overrides=document.createElement('style');overrides.dataset.huijingQuickOverrides='';
  const weatherStyle=document.createElement('style');weatherStyle.dataset.huijingQuickWeather='';
  document.head.append(overrides,weatherStyle);
  let theme,state=empty(),workbenchActive=false,queued=false,selectionBlocked=false,expectedName='',
    latestSheet,activeName,confirmedName='',persistTimer,foreignWallpaper=false;
  const wallpaper=createQuickWallpaper(document,{change:()=>{
    paintWallpaper();
    paintWeather();paintLayout();
    panel.wallpaperChanged();
  }});
  let enabled=true;
  try{enabled=view.localStorage.getItem(MASTER)!=='false';}catch{}
  function setEnabled(on){
    enabled=on;try{view.localStorage.setItem(MASTER,String(enabled));}catch{}
    paint(true);notify?.();
  }
  const remembered=new Map();
  const localized=name=>name.trim().slice(0,200);
  try {
    const items=JSON.parse(view.localStorage.getItem(STORE)??'[]');
    for(const pair of Array.isArray(items)?items.slice(-25):[]){
      if(!Array.isArray(pair)||pair.length!==2||typeof pair[0]!=='string'||!pair[1]||typeof pair[1]!=='object')continue;
      const value=pair[1];
      let weather=null;
      try{if(value.weather)weather=normalizeWallpaperWeather(value.weather);}catch{}
      let musicLinks=null,musicPlaylist=null;try{musicLinks=normalizeLocalMusicTracks(value.musicLinks);}catch{}try{musicPlaylist=normalizePersonalPlaylist(value.musicPlaylist);}catch{}
      remembered.set(pair[0],{musicLinks,musicPlaylist,musicSource:localMusicSource(value.musicSource,musicLinks,musicPlaylist),musicOrder:normalizeMusicOrder(value.musicOrder),playlistOrder:normalizePlaylistOrder(value.playlistOrder),layout:normalizeQuickLayout(value.layout),glassMaterial:validGlassChoice(value.glassMaterial)?value.glassMaterial:null,wallpaper:normalizeQuickWallpaper(value.wallpaper),fields:{...value.fields},effects:{...value.effects},params:{...value.params},portrait:{...value.portrait},added:{...value.added},musicOff:value.musicVisibilitySet===true?value.musicOff!==false:(value.musicOff===true||(!musicPlaylist&&!musicLinks?.length)),musicVisibilitySet:value.musicVisibilitySet===true,paused:value.paused===true,weather,petalColors:weather?.colors??(Array.isArray(value.petalColors)&&value.petalColors.length===2&&value.petalColors.every(c=>/^#[0-9a-f]{6}$/i.test(c))?value.petalColors:null),source:typeof value.source==='string'?value.source:''});
    }
  } catch {}
  function persist() {
    view.clearTimeout(persistTimer);
    persistTimer=view.setTimeout(flush,130);
  }
  function flush() {
    try{view.localStorage.setItem(STORE,JSON.stringify([...remembered].slice(-25)));}catch{}
  }
  view.addEventListener('pagehide',flush);
  function currentValue(field) {return view.getComputedStyle(root).getPropertyValue(field.properties?.[0]??prefix+field.key).trim();}
  const panel=createThemeQuickPanel(document,shadow,{
    pluginSettings,
    currentValue,
    playback:music.subscribe,
    togglePlayback:music.togglePlayback,
    stepTrack:music.stepTrack,
    openPlaylist:music.openPlaylist,
    toggleLyrics:music.toggleLyrics,
    cycleOrder:music.cycleOrder,
    enabled:()=>enabled,
    setEnabled,
    liquidAvailable:fx.allowed,
    layoutValues:layout.values,layoutAvatarAvailable:layout.avatarAvailable,layoutInputAvailable:layout.inputAvailable,
    layoutChoice(key,value){if(!theme||!['input','avatar','recent','grouped'].includes(key))return;state.layout=normalizeQuickLayout({...state.layout,[key]:value});paintLayout();persist();},
    resetLayout(key){const next={...state.layout};if(key==='input')next.input=null;else if(key==='avatar')next.avatar=null;else if(key==='recent'){next.recent=null;next.grouped=normalizeQuickLayout().grouped;}else return;state.layout=normalizeQuickLayout(next);paintLayout();persist();},
    glassChoice:()=>currentGlassChoice(theme?.glassPresets,state),
    selectGlassMaterial(value){
      if(!theme?.glassPresets||!validGlassChoice(value))return;
      state.glassMaterial=value;paintFields();paintEffects();persist();
    },
    resetGlassMaterial(){
      if(!theme?.glassPresets)return;
      state.glassMaterial=null;paintFields();paintEffects();persist();
    },
    portraitAvailable:portrait.available,
    portrait(role,key,value){
      if(!theme||!validPortraitValue(role,key,value))return;
      const next={...state.portrait[role]};
      if(value===100)delete next[key];else next[key]=value;
      state.portrait[role]=next;
      paintPortrait();if(effective().some(e=>e.id==='avatar-reflection'))paintEffects();persist();
    },
    portraitSample:portrait.sample,
    portraitAppearance(role,key,value){
      if(!theme||!['ai','user'].includes(role)||!(key==='hd'?typeof value==='boolean':validFraming(key,value)))return;
      const next={...state.portrait[role]};
      if(value===(key==='hd'?false:framingFields[key].initial))delete next[key];else next[key]=value;
      state.portrait[role]=next;paintPortrait();persist();
    },
    resetFraming(role){
      const next={...state.portrait[role]};
      for(const key of Object.keys(framingFields))delete next[key];
      state.portrait[role]=next;paintPortrait();persist();
    },
    portraitFrame(role,id){
      if(!theme||!validPortraitFrame(role,id))return;
      const next={...state.portrait[role]};
      if(id==='original')delete next.frame;else next.frame=id;
      state.portrait[role]=next;paintPortrait();persist();
    },
    resetPortrait(role){
      const next={...state.portrait[role]};delete next.brightness;delete next.saturation;state.portrait[role]=next;
      paintPortrait();if(effective().some(e=>e.id==='avatar-reflection'))paintEffects();persist();
    },
    authoredValue(field){return state.fields[field.key] ? field.authored : currentValue(field);},
    field(field,value){
      if(!theme)return;
      if(quickCssValue(field,value)) state.fields[field.key]=value;
      else delete state.fields[field.key];
      paintFields();persist();
    },
    effect(key,value){if(!theme || !effective().some(e=>quickEffectKey(e)===key))return;
      state.effects[key]=value;paintEffects();persist();},
    parameter(key,field,value){
      const effect=effective().find(e=>quickEffectKey(e)===key);
      if(!effect||!validQuickParameter(effect,field,value))return;
      state.params[key]={...state.params[key],[field]:value};
      paintEffects();persist();
    },
    resetEffect(key){
      delete state.params[key];delete state.effects[key];paintEffects();persist();
    },
    effective,
    addable(){return theme ? openAvatarEffectRoles(effective()) : [];},
    canChooseAvatar(role){return !!theme&&openAvatarEffectRoles(theme.effects).includes(role);},
    avatarChoice(role,kind){
      const e=makeLocalAvatarEffect(role,kind);
      if(!e||!theme||!openAvatarEffectRoles(theme.effects).includes(role))return;
      const key=quickEffectKey(e);
      if(state.added[role]!==kind)delete state.params[key];
      state.added[role]=kind;state.effects[key]=true;
      paintEffects();persist();
    },
    avatarNone(role){
      if(!theme||!['ai','user'].includes(role))return;
      for(const e of effective())if(e.target==='avatar:'+role)state.effects[quickEffectKey(e)]=false;
      paintEffects();persist();
    },
    add(role,kind){
      const e=makeLocalAvatarEffect(role,kind);
      if(!e||!theme||!openAvatarEffectRoles(effective()).includes(role))return;
      state.added[role]=kind;delete state.effects[quickEffectKey(e)];delete state.params[quickEffectKey(e)];
      paintEffects();persist();
    },
    remove(key){
      const e=effective().find(entry=>quickEffectKey(entry)===key&&entry.local);
      if(!e)return;
      delete state.added[e.target.slice(7)];delete state.effects[key];delete state.params[key];
      paintEffects();persist();
    },
    music(on){state.musicOff=!on;state.musicVisibilitySet=true;paint();persist();},
    musicLinks(value,order){if(!theme?.music)return false;state.musicLinks=normalizeLocalMusicTracks(value);state.musicOrder=normalizeMusicOrder(order);state.musicSource=localMusicSource('links',state.musicLinks,state.musicPlaylist);paint();persist();return true;},
    musicPlaylist(value,order){if(!theme?.music)return false;state.musicPlaylist=normalizePersonalPlaylist(value);state.playlistOrder=normalizePlaylistOrder(order);state.musicSource=localMusicSource('playlist',state.musicLinks,state.musicPlaylist);paint();persist();return true;},
    musicReset(){if(!theme?.music)return false;state.musicLinks=null;state.musicPlaylist=null;state.musicSource=null;state.musicOrder="sequence";state.playlistOrder="list";paint();persist();return true;},
    wallpaperReset(){if(!theme)return false;state.wallpaper=null;paintWallpaper();paintWeather();paintLayout();persist();return true;},
    wallpaperStatus:wallpaper.status,
    wallpaperBackgrounds:wallpaper.backgrounds,
    wallpaperSelect(value){
      if(!theme||workbenchActive||selectionBlocked)return false;
      const choice=normalizeQuickWallpaper(value);
      if(!choice)return false;
      state.wallpaper=choice;
      paintWallpaper();paintWeather();paintLayout();persist();
      return true;
    },
    async wallpaperUpload(file,active){
      const current=state,forTheme=theme?.name;
      const stillActive=()=>!!forTheme&&theme?.name===forTheme&&state===current&&!workbenchActive&&!selectionBlocked&&active();
      const result=await wallpaper.upload(file,stillActive);
      if(!result||!stillActive())return false;
      current.wallpaper=normalizeQuickWallpaper(result);
      paintWallpaper();paintWeather();paintLayout();persist();
      return true;
    },
    weather(value){
      if(!theme)return;
      try{state.weather=value?normalizeWallpaperWeather(value):null;}catch{return;}
      if(state.weather?.kind==="petals")state.petalColors=state.weather.colors??null;
      paintWeather();persist();notify?.();
    },
    reset(){
      if(!theme)return;
      Object.assign(state,empty());
      paint();persist();
    },
  });
  music.subscribe(v=>{
    if(v.sourceMode==='playlist'&&v.order&&state.playlistOrder!==v.order){state.playlistOrder=normalizePlaylistOrder(v.order);persist();}
    if(v.sourceMode==='local-links'&&v.sequential){
      const order=v.order==='random'?'shuffle':'sequence';
      if(state.musicOrder!==order){state.musicOrder=order;persist();}
    }
  });
  function effective(){return theme ? glassPresetEffects(migrationEffectDefaults(mergeQuickEffects(theme.effects,state),legacyDefault),theme.glassPresets,state) : [];}
  function paintLayout(){layout.apply(enabled&&!workbenchActive&&!selectionBlocked?theme:undefined,state.layout,wallpaper.overridesSurface());}
  function paintFields() {
    const css=(enabled && !workbenchActive && theme && !selectionBlocked)?quickCss(theme,state):'';
    if(overrides.textContent!==css) overrides.textContent=css;
    const active=!workbenchActive&&!selectionBlocked?theme:undefined;
    headRich(active?.headRich);
    avatarLayout(active?.avatarLayout);
  }
  function paintEffects() {
    const active=enabled&&!!theme&&!workbenchActive&&!selectionBlocked&&!state.paused;
    fx.apply(active?effective():[],state,!active);
  }
  function paintPortrait(recheck=false){portrait.apply(enabled&&theme&&!workbenchActive&&!selectionBlocked?state.portrait:undefined,recheck);}
  function weatherActive(){const kind=(state.weather??theme?.wallpaper?.weather)?.kind;return !!kind&&kind!=='none';}
  function paintWallpaper(){wallpaper.render(!workbenchActive&&!selectionBlocked?theme:undefined,state.wallpaper);}
  function weatherLayer(){
    if(wallpaper.overridesSurface())return wallpaper.weatherLayer();
    if(theme.wallpaper?.layer==='chat')return 'chat';
    if(!nativeSurfaceEffects.has(state.weather?.kind))return 'native';
    const chat=document.getElementById('chat'),sheet=weatherStyle.sheet;
    if(!chat)return 'native';
    // Treat an authored background image as occupied, including CSS gradients.
    // Temporarily ignore only our prior rule while measuring; never edit the theme.
    const previous=sheet?.disabled;
    if(sheet)sheet.disabled=true;
    try{return view.getComputedStyle(chat).backgroundImage==='none'?'chat-surface':'native';}
    finally{if(sheet)sheet.disabled=previous;}
  }
  function paintWeather(){
    const unavailable=workbenchActive||selectionBlocked||foreignWallpaper;
    const shiftedAuthored=wallpaper.overridesSurface()&&theme?.wallpaper&&wallpaper.weatherLayer()!==theme.wallpaper.layer;
    const weather=state.weather??(shiftedAuthored?theme?.wallpaper?.weather:null);
    const owned=unavailable||enabled&&(!!weather||!!(state.paused&&theme?.wallpaper));
    root.toggleAttribute(WEATHER_TAKEOVER,owned);
    const css=enabled&&theme&&!unavailable&&weather&&!state.paused
      ?wallpaperWeatherCss('html['+WEATHER_TAKEOVER+']',weather,weatherLayer()):'';
    if(weatherStyle.textContent!==css)weatherStyle.textContent=css;
  }
  function paint(recheck=false){
    const active=!workbenchActive&&!selectionBlocked?theme:undefined;
    deviceCalendar.render(active?.deviceCalendar);
    pageExtras(active?.pageExtras);
    chatExtras(active?.chatExtras);
    footerRich(active?.footerRich);
    if(active)footerRows.refresh();else footerRows.clear();
    music.render(enabled&&!workbenchActive&&!selectionBlocked?effectiveLocalMusic(theme?.music,state.musicLinks,state.musicPlaylist,state.musicSource,state.musicOrder,true,state.playlistOrder):null,undefined,theme?.name,state.musicOff===false);paintFields();paintPortrait(recheck);paintEffects();paintWallpaper();paintWeather();paintLayout();}
  function refresh(force=false) {
    const select=document.getElementById('themes');
    const name=localized(select?.value||'');
    const style=document.getElementById('custom-style');
    if(!force && name===activeName && style?.sheet===latestSheet)return;
    activeName=name;latestSheet=style?.sheet;
    const read=!selectionBlocked && name && themeQuickFields(latestSheet);
    // Native themes can omit custom_css; that selection must not inherit the last
    // theme's companion effects. For new exports, an origin hint also covers reloads.
    const expected=read?.exportName;
    const valid=read && (!expected || expected===name || confirmedName===name || remembered.get(name)?.source===expected);
    foreignWallpaper=!!read?.wallpaper&&!valid;
    const prev=theme;
    const next=valid?{name,...read}:name?{name,fields:[],effects:[],external:true}:undefined;
    if((prev?.name!==next?.name)||!next)fx.clear();
    theme=next;
    if(next){
      state=remembered.get(name)??empty();
      remembered.delete(name);remembered.set(name,state);
      if(remembered.size>25)remembered.delete(remembered.keys().next().value);
      if(expected && confirmedName===name && state.source!==expected){state.source=expected;persist();}
    }else state=empty();
    paint(true);
    panel.present(workbenchActive?undefined:theme,state);
    notify?.();
  }
  function queue(){
    if(queued)return;
    queued=true;view.queueMicrotask(()=>{queued=false;refresh(true)});
  }
  new view.MutationObserver(records=>{
    if(!records.some(r=>(r.target.id==='custom-style'||r.target.parentElement?.id==='custom-style')||[...r.addedNodes,...r.removedNodes].some(n=>n.id==='custom-style')))return;
    const name=localized(document.getElementById('themes')?.value||'');
    if(selectionBlocked && expectedName===name){
      selectionBlocked=false;confirmedName=name;
    }
    queue();
  }).observe(document.head,{childList:true,subtree:true,characterData:true});
  // Options and CSS may be initialized asynchronously as Tavern loads settings.
  const select=document.getElementById('themes');
  if(select)new view.MutationObserver(queue).observe(select,{childList:true});
  document.addEventListener('change',event=>{
    if(event.target.id!=='themes')return;
    const name=localized(event.target.value||'');
    if(name!==activeName){
      selectionBlocked=true;expectedName=name;confirmedName='';
      deviceCalendar.render(null);music.render(null);avatarLayout();headRich();footerRich();footerRows.clear();pageExtras();chatExtras();fx.clear();portrait.apply();paintWallpaper();paintWeather();paintLayout();overrides.textContent='';panel.present(undefined,empty());
    }
    queue();
  },true);
  queue();
  return {
    available:()=>!!theme&&!workbenchActive,
    canPause:()=>enabled&&(!!effective().length||!!weatherActive()),
    isPaused:()=>state.paused,
    toggle(){if(!enabled)return;if(!effective().length&&!weatherActive())return;state.paused=!state.paused;paintEffects();paintWeather();persist();notify?.();},
    open(trigger){refresh(true);panel.open(trigger);},close:panel.close,visible:panel.visible,
    setWorkbenchActive(value){
      if(workbenchActive===value)return;
      workbenchActive=value;
      if(value)panel.close(false);
      paint();
      panel.present(value?undefined:theme,state);
    },
  };
}
