import './music-deck.js';
import './status-card-runtime.js';
import './component-music-skin.js';
const components=globalThis.huijingComponentMusic;
import {TAVERN_PAGES,TAVERN_WELCOME} from './tavern-page-roots.mjs';
const pages={home:{name:'首页',root:TAVERN_WELCOME},...TAVERN_PAGES};
const destinations=Object.fromEntries(Object.entries(pages).map(([id,p])=>['head:'+id,p.name+'顶部装饰区']));
const commonPlaces={home:'首页标题下方',topbar:'全局顶栏',float:'全局悬浮',input:'输入框上方'};
const places={...commonPlaces,...destinations};
const alignments={left:'靠左',center:'居中',right:'靠右'};
import {select,listTracks} from './music-source.mjs';
import {musicPlaylistID} from './theme-playlist.mjs';
import {createTopbarMusicDock,legacyTopbarSlotCss} from './theme-topbar-music.mjs';
import {createLocalMusicQueue,parseLocalLyrics,lyricAt,normalizePlaylistOrder,playlistHint} from './theme-local-music.mjs';
import {createComposerMusicDock} from './theme-music-dock.mjs';

const skins={...globalThis.huijingMusicBuiltInSkins,snow:'雪夜歌单',orbit:'星盘留声'};
const isLetter=skin=>skin==='snowletter-river'||skin==='snowletter-mountain';
function webURL(raw){
 try{const u=new URL(raw);if(u.protocol==='https:'&&!u.username&&!u.password)return u.href;}catch{}
 return '';
}
export function normalizeMusic(raw){
 // Retired private-test identifier: the author CSS layer supplies the actual skin.
 if(raw?.audioSkin==='jinghai')raw={...raw,audioSkin:'plain',audioTitle:raw.audioTitle||'京海雪夜'};
 if(!raw||typeof raw.audioSkin!=='string'||raw.audioSkin!=='custom'&&!Object.hasOwn(skins,raw.audioSkin))throw Error('未知的播放器皮肤');
 const out={audioSkin:raw.audioSkin,audioMode:['playlist','play','local'].includes(raw.audioMode)?raw.audioMode:'decor',place:typeof raw.place==='string'&&Object.hasOwn(places,raw.place)?raw.place:'home'};
 if(raw.audioSkin==='custom'){
  // Export embeds a validated appearance snapshot, independent of its local library record.
  const snapshot=components.componentSkinFile(components.readComponentSkin(raw.componentSkin,Object.keys(skins)));
  if(new Blob([JSON.stringify(snapshot)]).size>components.componentSkinLimit)throw Error('皮肤超过 12 MB，请先缩小图片。');
  out.componentSkin=snapshot;
  if(/^skin-[a-z0-9-]{1,70}$/i.test(raw.componentSkinId||''))out.componentSkinId=raw.componentSkinId;
 }
 if(raw.hidden===true)out.hidden=true;
 if(raw.headLayout==='overlay')out.headLayout='overlay';
 if(Number.isFinite(raw.width))out.width=Math.max(50,Math.min(100,Math.round(raw.width)));
 if(typeof raw.align==='string'&&Object.hasOwn(alignments,raw.align))out.align=raw.align;
 for(const k of ['audioTitle','audioArtist','audioCover','audioPlaylist','audioUrl']){
  const v=raw[k];
  if(k==='audioPlaylist'&&typeof v==='string'&&(/[\x00-\x1f\x7f-\x9f]/.test(v)||v.trim().length>2048))continue;
  if(typeof v==='string'&&v.trim())out[k]=v.trim().slice(0,k==='audioTitle'||k==='audioArtist'?60:2048);
 }
 return out;
}
// A movable island has no persistent row. Preserve the user's authored slot
// in the project while using the existing floating control for this layout.
export function musicPlacement(value,island){
 return island?.enabled&&value?.place==='topbar'?{...value,place:'float'}:value;
}
export function musicCss(value,island){
 if(!value||value.hidden)return '';
 const m=normalizeMusic(musicPlacement(value,island));
 if(!m.place.startsWith('head:'))delete m.headLayout;
 const toolbar=m.place==='topbar';
 if(toolbar){m.place='float';m.dock='topbar';}
 if(m.audioMode!=='play'||!webURL(m.audioUrl))delete m.audioUrl;
 if(m.audioMode!=='playlist'||!musicPlaylistID(m.audioPlaylist))delete m.audioPlaylist;
 if(m.audioSkin==='custom'||m.audioSkin==='tape'||isLetter(m.audioSkin)||!webURL(m.audioCover))delete m.audioCover;
 return '/* 音乐播放器需要绘境插件 */\n:root{--huijing-theme-music:"'+encodeURIComponent(JSON.stringify(m))+'";}'+(toolbar?legacyTopbarSlotCss:'');
}
export function readMusic(token){
 if(!token||token.length>components.componentSkinLimit*3+15000)return;
 try{
  const value=JSON.parse(decodeURIComponent(token.slice(1,-1)));
  if(value.place==='float'&&value.dock==='topbar')return {...normalizeMusic(value),dock:'topbar'};
  return normalizeMusic(value);
 }catch{}
}

const options=items=>Object.entries(items).map(([v,t])=>'<option value="'+v+'">'+t+'</option>').join('');
const pick=(key,label,items)=>'<label class="field">'+label+'<select data-song="'+key+'">'+options(items)+'</select></label>';
const field=(key,label,max=60)=>'<label class="field">'+label+'<input type="text" maxlength="'+max+'" data-song="'+key+'"></label>';
export const musicMarkup='<div class="composer-fields" data-music-editor hidden><fieldset><legend>音乐播放器</legend>'+
 '<label class="field">位置<select data-song="place"><optgroup label="常用位置">'+options(commonPlaces)+
 '</optgroup><optgroup label="指定页面顶部">'+options(destinations)+'</optgroup></select></label>'+
 '<div data-song-start style="display:grid"><p class="subtle"></p><button type="button" data-song-add style="min-height:40px"></button></div>'+
 '<div data-song-form>'+pick('audioSkin','皮肤',{'':'移除播放器',...skins})+
 '<label class="field" style="display:grid;grid-template-columns:minmax(0,1fr);grid-column:1/-1">导入播放器皮肤<input data-component-skin-import type="file" accept=".json,application/json"></label><p role="status"></p>'+
 pick('headLayout','与顶部装饰的摆放',{'':'放在装饰下方',overlay:'叠放在装饰上方'})+
 pick('width','宽度',{'100':'铺满 · 最宽 480 px','85':'85%','70':'70%','50':'50%'})+
 pick('align','对齐',alignments)+
 pick('audioMode','播放方式',{decor:'仅作装饰',playlist:'播放在线歌单',play:'播放音频直链',local:'由用户填写音源'})+
 field('audioPlaylist','在线歌单',2048)+field('audioUrl','音频 HTTPS 链接',2048)+
 field('audioTitle','标题')+field('audioArtist','副标题')+field('audioCover','封面 HTTPS 链接',2048)+
 '<p data-song-notice></p></div></fieldset></div>';
export function createMusicEditor(root,commit,choosePlace){
 const panel=root.querySelector('[data-music-editor]');
 const inputs=[...panel.querySelectorAll('[data-song]')];
 const add=panel.querySelector('[data-song-add]'),form=panel.querySelector('[data-song-form]');
 let current,target;
 let savedSkins=new Map(),enabledNow=false,loadVersion=0;
 const skinInput=panel.querySelector('[data-song=audioSkin]'),importer=panel.querySelector('[data-component-skin-import]');
 function fillSkinPicker(){
  const selected=current?.audioSkin==='custom'?'custom:'+(current.componentSkinId||'snapshot'):current?.audioSkin||'';
  for(const o of skinInput.querySelectorAll('optgroup'))o.remove();
  const group=skinInput.ownerDocument.createElement('optgroup');group.label='我的播放器皮肤';
  const addOption=(id,name)=>{const opt=skinInput.ownerDocument.createElement('option');opt.value='custom:'+id;opt.textContent=name;group.append(opt)};
  for(const [id,entry] of savedSkins)addOption(id,entry.name);
  if(current?.audioSkin==='custom'&&!savedSkins.has(current.componentSkinId))addOption(current.componentSkinId||'snapshot',current.componentSkin.name);
  if(group.children.length)skinInput.append(group);
  skinInput.value=selected;
 }
 async function loadSavedSkins(){
  const version=++loadVersion,rows=await components.readSavedSkins();
  if(version!==loadVersion)return;
  const parsed=new Map();
  for(const row of rows)try{
   const candidate=normalizeMusic({audioSkin:'custom',componentSkin:components.componentSkinFile(row.skin),componentSkinId:row.id});
   parsed.set(row.id,{name:candidate.componentSkin.name,portable:candidate.componentSkin});
  }catch{}
  savedSkins=parsed;fillSkinPicker();
 }
 function applyCustom(portable,id){
  commit(normalizeMusic({...current,audioSkin:'custom',componentSkin:portable,componentSkinId:id,place:current?.place||target,hidden:false}));
 }
 importer.onchange=async ()=>{
  const f=importer.files?.[0];importer.value='';
  if(!f||!enabledNow)return;
  try{
   if(f.size>components.componentSkinLimit)throw Error('皮肤超过 12 MB，请先缩小图片。');
   const skin=components.readComponentSkin(JSON.parse(await f.text()),Object.keys(skins));
   const entry=await components.savePortableSkin(skin);
   await loadSavedSkins();
   if(enabledNow)applyCustom(components.componentSkinFile(skin),entry.id);
  }catch(error){panel.querySelector('[role=status]').textContent=error.message||'没有导入这份播放器皮肤。'}
 };
 skinInput.addEventListener('focus',()=>void loadSavedSkins());
 try{const channel=new BroadcastChannel('page-and-paw.shared-materials.v1');channel.onmessage=()=>void loadSavedSkins()}catch{}
 void loadSavedSkins();

 add.onclick=()=>commit(normalizeMusic({...current,audioSkin:current.audioSkin||'plain',place:target,hidden:false}));
 for(const input of inputs)input.onchange=()=>{
  if(!enabledNow)return;
  if(input.dataset.song==='place'&&form.hidden)return choosePlace(input.value);
  if(input===skinInput&&input.value.startsWith('custom:')){
   const id=input.value.slice(7),entry=savedSkins.get(id);
   if(entry)applyCustom(entry.portable,id);return;
  }
  const next={...current,[input.dataset.song]:input.dataset.song==='width'?Number(input.value):input.value};
  commit(next.audioSkin?normalizeMusic(next):null);
 };
 return (value,enabled,pendingPlace,island)=>{
  current=value||{};enabledNow=enabled;importer.disabled=!enabled;
  target=pendingPlace||current.place||'home';
  const elsewhere=!!value&&current.place!==target;
  form.hidden=!value||elsewhere||!!current.hidden;
  panel.querySelector('[data-song-start]').hidden=!form.hidden;
  panel.querySelector('[data-song-start] p').textContent=elsewhere?'播放器已放在「'+places[current.place]+'」。移动会保留皮肤和音源。':current.hidden?'播放器已在图层中隐藏。':'选择位置后添加。每个作品可放置一个播放器。';
  add.disabled=!enabled;
  add.textContent=elsewhere?'将播放器移到这里':current.hidden?'显示播放器':'添加音乐播放器';
  panel.querySelector('[data-song-notice]').textContent=['playlist','play'].includes(current.audioMode)
    ?'试衣间仅演示。音源链接会随主题公开。'
    :'更改位置会移动当前播放器，保留皮肤和音源。';
  if(current.place==='topbar'&&island?.enabled)panel.querySelector('[data-song-notice]').textContent='顶栏已收为悬浮岛，播放器暂用全局悬浮。恢复常规顶栏后自动归位。';
  if(current.audioMode==='playlist'&&musicPlaylistID(current.audioPlaylist))panel.querySelector('[data-song-notice]').textContent+='换源时会用歌名和歌手在其他平台查找。';
  for(const el of inputs){
   const key=el.dataset.song;
   el.disabled=!enabled;
   el.value=current[key]??({width:100,align:'center'}[key]??'');
   if(key==='audioSkin')fillSkinPicker();
   if(key==='place'){el.value=target;continue;}
   if(key==='width'||key==='align'||key==='headLayout'){el.parentElement.hidden=!current.place?.startsWith('head:');continue;}
   el.parentElement.hidden=key==='audioPlaylist'?current.audioMode!=='playlist':key==='audioUrl'?current.audioMode!=='play':key==='audioCover'&&(current.audioSkin==='custom'||current.audioSkin==='tape'||isLetter(current.audioSkin));
  }
  panel.querySelector('[role=status]').textContent=current.audioMode==='playlist'&&!musicPlaylistID(current.audioPlaylist)?playlistHint:
   current.audioMode==='play'&&!webURL(current.audioUrl)?'请填入 HTTPS 音频直链。':current.audioSkin!=='custom'&&current.audioSkin!=='tape'&&!isLetter(current.audioSkin)&&current.audioCover&&!webURL(current.audioCover)?'请检查封面链接。':'';
 };
}

export function createThemeMusic(d,live=false){
 let key,dispose,host,observer,frame,transport,dock,remount,headSize,measured,visible=true;
  if(!d.querySelector('style[data-huijing-music-visibility]')){const visibilityCss=d.createElement('style');visibilityCss.dataset.huijingMusicVisibility='';visibilityCss.textContent='[data-huijing-player][hidden]{display:none!important}';d.head.append(visibilityCss);}
 const listeners=new Set();
 const idle={available:false,playing:false,busy:false,notice:'',track:'',playlist:false,playableCount:null};let status=idle;
 function update(next){status=next;for(const fn of listeners)fn(next);}
 function subscribe(fn){listeners.add(fn);fn(status);return()=>listeners.delete(fn);}
 function releaseHeight(){
  headSize?.disconnect();headSize=undefined;
  measured?.style.removeProperty('--huijing-head-player-height');measured=undefined;
 }
 function clear(){observer?.disconnect();releaseHeight();remount=undefined;dock?.dispose();dock=undefined;transport=undefined;dispose?.();host?.remove();dispose=host=observer=undefined;update(idle);}
 function layout(bounds){
  frame=bounds;
  if(dock){dock.position();return;}
  if(!host||host.style.position!=='fixed')return;
  if(!bounds){
   // The live tavern can give a transformed containing block zero height.
   // Anchor the floating player to the viewport, including after preview bounds clear.
   if(live)Object.assign(host.style,{
    left:'auto',right:'14px',width:'min(360px,calc(100% - 28px))',
    bottom:'auto',top:'calc(100dvh - 105px)',transform:'translateY(-100%)'
   });
   return;
  }
  const w=Math.max(1,Math.min(360,bounds.width-28));
  host.style.width=w+'px';
  host.style.left=bounds.left+bounds.width-w-14+'px';
  host.style.bottom='auto';
  host.style.top=bounds.top+bounds.height-Math.min(108,bounds.height*.25)+'px';
  host.style.transform='translateY(-100%)';
 }
 function setVisible(value){visible=!!value;if(host&&!dock)host.hidden=!visible;dock?.setVisible?.(visible);}
 function render(value,bounds,scope='',show=true){
  visible=!!show;
  const identity=value?{...value}:null;if(identity){delete identity.playlistOrder;delete identity.localOrder;}
   const next=JSON.stringify([identity,scope]);
   if(next===key){
    remount?.();
    if(value?.audioMode==='playlist')transport?.setOrder?.(normalizePlaylistOrder(value.playlistOrder));
    if(value?.audioMode==='local-links'&&status.sequential)transport?.setOrder?.(value.localOrder==='shuffle'?'random':'list');
    setVisible(show);layout(bounds);return;
   }
  clear();key=next;
  if(!value||value.hidden)return;
  const floating=value.place==='float', composer=value.place==='input', toolbar=value.place==='topbar'||floating&&value.dock==='topbar';
  const overlay=value.headLayout==='overlay';
  const page=value.place?.startsWith('head:')?value.place.slice(5):null;
  const el=(tag,text,cls)=>{const n=d.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;};
  host=el('div');host.dataset.huijingPlayer=live?'live':'demo';if(!composer)host.hidden=!visible;
  const inlineStyle='width:min(100%,480px);margin:12px auto;grid-column:1/-1;flex:none';
  const floatStyle='position:fixed;right:14px;bottom:105px;z-index:10005;width:min(360px,calc(100% - 28px));display:grid;justify-items:end;gap:5px;pointer-events:none';
  const wrap=el('div');wrap.style.cssText='width:100%;pointer-events:auto';host.append(wrap);
  const btn=el('button');btn.type='button';btn.style.cssText='pointer-events:auto;width:36px;height:36px;border:0;border-radius:50%;background:#323443;color:white;font:18px system-ui;cursor:pointer';
  function collapse(small){
   wrap.hidden=small;btn.textContent=small?'♫':'−';btn.title=small?'展开播放器':'收起播放器';
   btn.setAttribute('aria-label',btn.title);btn.setAttribute('aria-expanded',String(!small));
  }
  btn.onclick=()=>collapse(!wrap.hidden);
  const surface=live?d.body:d.documentElement;
  frame=bounds;
  if(page==='presets'){
   // The native help controls and the replacement title use different rows.
   const style=el('style');
   style.textContent=`
    html body #left-nav-panel.openDrawer:has(> [data-huijing-player]:not([data-huijing-head-music-static])){grid-template-rows:auto auto auto auto minmax(0,1fr)!important}
    html body #left-nav-panel.openDrawer > [data-huijing-player]:not([data-huijing-head-music-static]){grid-row:4!important}
    html body #left-nav-panel.openDrawer:has(> [data-huijing-player]:not([data-huijing-head-music-static])) > #clickSlidersTips ~ .scrollableInner{grid-row:5!important;margin-top:0!important}
    html body #left-nav-panel.openDrawer:has(> [data-huijing-player]:not([data-huijing-head-music-static])) > #clickSlidersTips{position:static!important;inset:auto!important;box-sizing:border-box;width:auto!important;margin:4px 32px!important;min-height:22px}
   `;
   wrap.append(style);
  }
  let started=false;
  const margin={left:'0 auto',right:'auto 0',center:'auto'}[value.align||'center'];
  const headStyle='position:relative;grid-column:1/-1;flex:none;min-width:0;box-sizing:border-box;width:min('+(value.width||100)+'%,480px);margin-block:8px;margin-inline:'+margin+';';
  function mountHead(){
   const root=d.querySelector(pages[page].root);
   if(!root||!root.getClientRects().length||d.defaultView.getComputedStyle(root).visibility==='hidden')return false;
   const head=root.querySelector(':scope > [data-huijing-v2-page-head]');
   const decoration=overlay&&head&&head.style.visibility!=='hidden'&&head.querySelector(':scope > [data-huijing-v2-page-head-surface]');
   if(decoration){
    releaseHeight();
    if(host.parentNode!==decoration){
     btn.remove();wrap.hidden=false;delete host.dataset.huijingHeadMusicStatic;
     host.dataset.huijingHeadMusicShared='';
     host.style.cssText=headStyle+'z-index:3;pointer-events:none;display:flow-root;';
     decoration.append(host);
    }
    return true;
   }
   const staticOverlay=overlay&&d.defaultView.getComputedStyle(root).getPropertyValue('--huijing-page-head-music-overlay').trim()==='1';
   if(staticOverlay&&!host.hasAttribute('data-huijing-head-music-static'))host.dataset.huijingHeadMusicStatic='';
   if(!staticOverlay&&host.hasAttribute('data-huijing-head-music-static'))delete host.dataset.huijingHeadMusicStatic;
   // The CSS-only header is a pseudo-element. Reserve the measured block for
   // anchored overlays on drawers. Home uses intrinsic grid sizing instead.
   if(!staticOverlay||measured!==root)releaseHeight();
   if(staticOverlay&&page!=='home'&&!measured&&d.defaultView.ResizeObserver){
    measured=root;
    headSize=new d.defaultView.ResizeObserver(()=>{
     if(measured!==root||!host||host.parentElement!==root||!host.offsetHeight)return;
     const h=host.offsetHeight+16+'px';
     if(root.style.getPropertyValue('--huijing-head-player-height')!==h)root.style.setProperty('--huijing-head-player-height',h);
    });
    headSize.observe(host);
   }
   const preset=page==='presets'&&root.querySelector(':scope > .topRightInset');
   const anchor=preset||head||
     (page==='characters'&&root.querySelector(':scope > #rm_PinAndTabs'));
   if(host.parentNode!==root||(anchor&&host.previousElementSibling!==anchor)){
    btn.remove();wrap.hidden=false;delete host.dataset.huijingHeadMusicShared;host.style.cssText=headStyle;
    if(anchor)anchor.after(host);else root.prepend(host);
   }
   return true;
  }
  function mount(){
   if(toolbar){
    if(!dock)dock=createTopbarMusicDock(d,host,wrap,btn,value.audioTitle||value.componentSkin?.name);
    dock.setVisible(visible);
    return;
   }
   if(composer){if(!dock)dock=createComposerMusicDock(d,host,wrap,btn,(value.authoredMusic?.layout==='compact'),value.audioTitle,()=>transport?.handle('music-toggle'),(value.authoredMusic?.layout||value.audioSkin),!!(value.componentSkin?.layers?.some(l=>!l.hidden&&l.musicText)&&value.componentSkin?.layers?.some(l=>!l.hidden&&l.navAction==='music-lyrics')));dock?.setVisible?.(visible);return;}
   if(measured)releaseHeight();
   if(page&&mountHead())return;
   const header=!page&&!floating&&d.querySelector('#chat > .welcomePanel > .welcomeHeaderTitle');
   if(header){
    if(host.parentNode!==header.parentNode){
     btn.remove();wrap.hidden=false;host.style.cssText=inlineStyle;header.after(host);
    }
   }else if(floating||started){
    if(host.parentNode===surface)return;
    delete host.dataset.huijingHeadMusicShared;delete host.dataset.huijingHeadMusicStatic;host.style.cssText=floatStyle;collapse(!floating);host.append(btn);surface.append(host);layout(frame);
   }else host.remove();
  }
  if(!floating&&!composer&&!toolbar){
   remount=mount;
   // Ignore unrelated animation and chat mutations when a drawer owns the player.
   observer=new d.defaultView.MutationObserver(records=>{
    if(page){
     const root=d.querySelector(pages[page].root);
     if(root&&!records.some(r=>r.target===root||r.target.contains(root)||overlay&&r.target.matches?.('[data-huijing-v2-page-head],[data-huijing-v2-page-head-surface]')))return;
    }
    mount();
   });
   observer.observe(d.body,{childList:true,subtree:true,...(page?{attributes:true,attributeFilter:['class','style','hidden','open','data-hj-page']}: {})});
  }
  mount();
  // The welcome panel is destroyed on chat entry. Keep media outside its subtree.
  const musicPlayers=new Map();
  let musicalLayer='theme';
  const queue=value.audioMode==='local-links'?createLocalMusicQueue(value.localTracks,value.localOrder):null;
   const lyrics=value.audioMode==='local-links'?value.localTracks.map(track=>parseLocalLyrics(track.lyrics??'')):[];
   let lastLyrics='', timedLines=[];
   function updateLyric({index,time,ended,error,lyrics:raw='',lyricsEnabled=true}){
     if(!lyricsEnabled||ended||error){dock?.setLyric?.('');return ''}
    if(queue){
     const line=Number.isInteger(index)?lyricAt(lyrics[index-1]??[],time):'';dock?.setLyric?.(line);
      return line;
    }
    if(raw!==lastLyrics){
     lastLyrics=raw;
     try{timedLines=parseLocalLyrics(raw)}catch{timedLines=[]}
    }
    const line=lyricAt(timedLines,time);dock?.setLyric?.(line);return line;
   }
   const playback={simulate:!live,liveMusic:live,listTracks,pickTrack:queue?(_id,last,direction,options)=>Promise.resolve(queue.select(last,direction,options)):select,orderedTracks:live||!!queue,playlistOrder:value.playlistOrder,localTracks:value.localTracks,localOrder:value.localOrder,changeOrder:queue?mode=>queue.setOrder(mode==='random'?'shuffle':'sequence'):undefined,
    canAdvance:queue?last=>queue.canAdvance(last):undefined,
    onPosition(position){
     const lyric=updateLyric(position);
     if((status.lyric||'')!==lyric)update({...status,lyric});
     return lyric;
    },
   onCollapse:composer?()=>dock?.collapse():undefined,
   audioParent:!floating&&live&&value.audioMode!=='decor'?d.body:null,
   onState(active,busy,notice,info,layer){
    if(layer!==musicalLayer)return;
    update({available:live&&value.audioMode!=='decor'&&!!info.canPlay,playing:active,busy,notice,track:info.track,playlist:['playlist','local-links'].includes(value.audioMode),playableCount:info.playableCount,sourceMode:value.audioMode,order:info.order,sequential:info.sequential,lyricsEnabled:info.lyricsEnabled,lyric:status.lyric});
    dock?.setPlayback(status);
    if(floating||composer||toolbar||started||!(active||busy))return;
    started=true;mount();
   }};
  if(value.audioSkin==='custom'||!value.authoredMusic&&value.audioMode!=='playlist'&&['snow','orbit'].includes(value.audioSkin)){
   playback.onMusicPlayers=players=>{transport=players.get(musicalLayer);};
   const custom=value.audioSkin==='custom';
   const skin=custom?components.readComponentSkin(value.componentSkin,Object.keys(skins)):{
    name:skins[value.audioSkin],width:390,height:92,assets:[],layers:[{kind:'audio',id:'legacy',audioSkin:value.audioSkin,x:0,y:0,w:100,h:100}]};
   const rendering=globalThis.huijingStatusCard,external=el('div'),root=external.attachShadow({mode:'open'});
   const style=el('style',rendering.css),canvas=el('div');root.append(style,canvas);wrap.append(external);
   const config=components.playableComponent(skin,value);
   musicalLayer=config.pages[0].layers.find(x=>x.kind==='audio')?.id;
   rendering.renderCard(canvas,config,{},undefined,false,undefined,new Map(),[],playback);
   dispose=()=>{
    canvas.__ssFoldObserver?.disconnect();
    for(const clear of canvas.__ssMusicDisposers||[])clear();
    for(const audio of root.querySelectorAll('audio'))audio.pause();
   };
   return;
  }
  dispose=globalThis.huijingMusicController({d,el,wrap,l:{...value,id:'theme',audioTitle:value.audioTitle||(isLetter(value.audioSkin)?'':skins[value.audioSkin])},
   apply:(n,k,v)=>n.style.setProperty(k,v),clean:(v,f)=>v||f,webURL,playback,
   layers:[],musicPlayers,musicButtons:[],musicNames:[],node:{__ssMusicDisposers:new Set()},edit:false,
   musicPlaylistID:globalThis.huijingPlaylistID,musicDeck:globalThis.huijingMusicDeck});
  transport=musicPlayers.get('theme');
 }
 return {render,layout,subscribe,openPlaylist:()=>transport?.handle('music-list'),toggleLyrics:()=>transport?.handle('music-lyrics'),cycleOrder:()=>transport?.handle('music-order'),togglePlayback:()=>transport?.handle('music-toggle'),stepTrack:direction=>transport?.handle(direction<0?'music-prev':'music-next')};
}
