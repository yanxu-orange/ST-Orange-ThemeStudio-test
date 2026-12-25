import {installRecentRoleGroups} from './theme-quick-recent-groups.mjs';
import {recentLayoutCss} from './recent-layout.mjs';
export const inputModes=['native','A','B'];
export const recentModes=['list','cards','pair','auto'];
export function normalizeQuickLayout(raw){return {input:inputModes.includes(raw?.input)?raw.input:null,avatar:['A','B'].includes(raw?.avatar)?raw.avatar:null,recent:recentModes.includes(raw?.recent)?raw.recent:null,grouped:raw?.grouped!==false};}
const inputCss=`
html[data-huijing-input-layout] #form_sheld > #send_form > #nonQRFormItems{display:grid!important;grid-auto-flow:row!important;align-items:center!important;min-width:0!important;grid-template-rows:auto!important}
html[data-huijing-input-layout] #nonQRFormItems > :is(#leftSendForm,#rightSendForm){order:0!important;width:auto!important;min-width:0!important;align-self:center!important}
html[data-huijing-input-layout] #nonQRFormItems > #leftSendForm{justify-self:start!important}
html[data-huijing-input-layout] #nonQRFormItems > #rightSendForm{justify-self:end!important}
html[data-huijing-input-layout] #nonQRFormItems > #send_textarea{order:0!important;width:100%!important;min-width:0!important}
html[data-huijing-input-layout=single] #nonQRFormItems{grid-template-columns:auto minmax(0,1fr) auto!important;grid-template-rows:auto!important}
html[data-huijing-input-layout=single] #leftSendForm{grid-row:1!important;grid-column:1!important}
html[data-huijing-input-layout=single] #send_textarea{grid-row:1!important;grid-column:2!important}
html[data-huijing-input-layout=single] #rightSendForm{grid-row:1!important;grid-column:3!important}
html[data-huijing-input-layout=double] #nonQRFormItems{grid-template-columns:minmax(0,1fr) auto!important;grid-template-rows:auto auto!important}
html[data-huijing-input-layout=double] #leftSendForm{grid-row:2!important;grid-column:1!important}
html[data-huijing-input-layout=double] #send_textarea{grid-row:1!important;grid-column:1 / -1!important}
html[data-huijing-input-layout=double] #rightSendForm{grid-row:2!important;grid-column:2!important}`;
// Generic defaults use low specificity so a declared theme can supply its own look.
const groupCss=`:where(#chat>.welcomePanel[data-jh-recent-grouped=true]) .jh-recent-role-head{width:100%;display:flex;align-items:center;gap:8px;text-align:left;background:var(--SmartThemeBlurTintColor);color:var(--SmartThemeBodyColor);border:1px solid currentColor;padding:8px;min-width:0}
:where(#chat>.welcomePanel[data-jh-recent-grouped=true]) .jh-recent-role-avatar{width:40px;height:40px;flex:none;display:grid;overflow:hidden}
:where(#chat>.welcomePanel[data-jh-recent-grouped=true]) .jh-recent-role-avatar img{width:100%;height:100%;object-fit:cover}
:where(#chat>.welcomePanel[data-jh-recent-grouped=true]) .jh-recent-group-avatar{grid-template-columns:repeat(2,minmax(0,1fr));gap:1px}
:where(#chat>.welcomePanel[data-jh-recent-grouped=true]) .jh-recent-role-copy{display:grid;flex:1;min-width:0}
:where(#chat>.welcomePanel[data-jh-recent-grouped=true]) .jh-recent-role-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
:where(#chat>.welcomePanel[data-jh-recent-grouped=true]) .jh-recent-role-detail{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:.8em;opacity:.8}
:where(#chat>.welcomePanel[data-jh-recent-grouped=true]) .jh-recent-role-count{display:grid;text-align:end}
:where(#chat>.welcomePanel[data-jh-recent-grouped=true]) .jh-recent-records{display:grid;gap:8px;min-width:0}
:where(#chat>.welcomePanel[data-jh-recent-grouped=true]) :is(.jh-recent-count,.jh-recent-index-heading){display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:.85em;border-bottom:1px solid currentColor;padding:5px 2px}
:where(#chat>.welcomePanel[data-jh-recent-grouped=true]) .jh-latest-letter{border:1px solid currentColor;padding:8px}
:where(#chat>.welcomePanel[data-jh-recent-grouped=true]) .jh-latest-open{display:flex;gap:10px;width:100%;text-align:left;color:inherit;background:none;border:0;padding:6px}
:where(#chat>.welcomePanel[data-jh-recent-grouped=true]) .jh-latest-info{display:grid;min-width:0}
:where(#chat>.welcomePanel[data-jh-recent-grouped=true]) .jh-latest-summary{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
:where(#chat>.welcomePanel[data-jh-recent-grouped=true]) .jh-latest-actions{display:flex;align-items:center;gap:5px}
:where(#chat>.welcomePanel[data-jh-recent-grouped=true]) .jh-recent-expand-all{margin:auto;padding:6px 12px;cursor:pointer}`;
// Group directory always spans one track. Layout is applied to the contained native records.
export const groupTracks=`html body #chat>.welcomePanel[data-jh-recent-ready][data-jh-recent-grouped=true] .recentChatList{display:grid!important;align-items:start!important;grid-template-columns:minmax(0,1fr)!important}
html body #chat>.welcomePanel[data-jh-recent-ready][data-jh-recent-grouped=true] .jh-recent-role-group{grid-column:1/-1!important;align-self:start!important;min-width:0!important}
html body #chat>.welcomePanel[data-jh-recent-ready][data-jh-recent-grouped=true] .jh-recent-records{grid-template-columns:minmax(0,1fr);min-width:0!important;container-type:inline-size}
html body #chat>.welcomePanel[data-jh-recent-ready][data-jh-recent-grouped=true] .jh-recent-role-group{container-type:inline-size}
html body #chat>.welcomePanel[data-jh-recent-ready][data-jh-recent-grouped=true] :is(.jh-recent-role-group,.jh-recent-records,.jh-latest-letter,.jh-recent-count,.jh-recent-index-heading,.jh-recent-expand-all)[hidden]{display:none!important}
html body #chat>.welcomePanel[data-jh-recent-ready][data-jh-recent-grouped=true] .jh-recent-records>.recentChat:not([hidden]){display:flex!important;min-width:0;max-width:100%;width:100%}
html body #chat>.welcomePanel[data-jh-recent-ready][data-jh-recent-grouped=true] .recentChatList>.showMoreChats{display:none!important}
body.hideChatAvatars #chat>.welcomePanel[data-jh-recent-ready] .jh-recent-role-avatar{display:none!important}
@container (min-width:338px){html body #chat>.welcomePanel[data-jh-recent-ready][data-jh-recent-grouped=true][data-jh-recent-layout=pair] .jh-recent-records{grid-template-columns:repeat(2,minmax(0,1fr))!important}}
@container (min-width:480px){html body #chat>.welcomePanel[data-jh-recent-ready][data-jh-recent-grouped=true][data-jh-recent-layout=auto] .jh-recent-records{grid-template-columns:repeat(2,minmax(0,1fr))!important}}
@container (min-width:650px){html body #chat>.welcomePanel[data-jh-recent-ready][data-jh-recent-grouped=true][data-jh-recent-layout=auto] .jh-recent-records{grid-template-columns:repeat(3,minmax(0,1fr))!important}}
html body #chat>.welcomePanel[data-jh-recent-ready][data-jh-recent-grouped=true] :is(.jh-recent-role-copy,.jh-recent-role-detail,.jh-recent-role-overline){min-width:0;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}`;
export function createQuickLayout(doc,onChange){
 const view=doc.defaultView,root=doc.documentElement,style=doc.createElement('style');style.dataset.huijingQuickLayout='';doc.head.append(style);
 let groups=null,active,settings=normalizeQuickLayout(),imageKey='',usable=false,wallpaperOverride='';
 const prop=(key)=>view.getComputedStyle(root).getPropertyValue(key).trim();
 const avatarAvailable=()=>!!active&&usable;
 const inputAvailable=()=>!!doc.querySelector('#nonQRFormItems > #send_textarea')&&!!doc.querySelector('#nonQRFormItems > #leftSendForm')&&!!doc.querySelector('#nonQRFormItems > #rightSendForm');
 function imageCheck(){
   const marker=active?.layoutMarkers?.avatar;const sheet=style.sheet;if(sheet)sheet.disabled=true;const raw=wallpaperOverride||prop('--huijing-theme-avatar-decoration-image');if(sheet)sheet.disabled=false;
   const valid=active?.layoutMarkers?.decoration&&['A','B'].includes(marker)&&/^url\(.*\)$/i.test(raw)&&!raw.includes('__transparent.png');
   const key=valid?raw:''; if(key===imageKey)return;imageKey=key;usable=false;
   if(key){const img=new view.Image();img.onload=()=>{if(imageKey===key){usable=img.naturalWidth>0;paint();onChange?.();}};img.onerror=()=>{if(imageKey===key){usable=false;paint();onChange?.();}};img.src=key.replace(/^url\(\s*["']?|["']?\s*\)$/gi,'');}
 }
 function paint(){
   if(!active){style.textContent='';delete root.dataset.huijingInputLayout;delete root.dataset.jhAvatarMode;groups?.apply(null);return;}
   const authoredInput=active.layoutMarkers?.input,authoredRecent=active.layoutMarkers?.recent;
   const withInputMarker=['A','B','原生'].includes(authoredInput),withRecentMarker=recentModes.includes(authoredRecent);
   const input=settings.input, recent=settings.recent??(withRecentMarker?authoredRecent:'list');
   const rules=[];if(inputAvailable()&&input&&!withInputMarker){root.dataset.huijingInputLayout=(input==='native'?!!doc.querySelector('#send_form.compact'):input==='A')?'single':'double';rules.push(inputCss);}else delete root.dataset.huijingInputLayout;
   if(input&&withInputMarker)rules.push('html{--huijing-theme-input-layout:'+(input==='native'?'原生':input)+'!important}');
   if(settings.recent&&withRecentMarker)rules.push('html{--huijing-theme-recent-layout:'+recent+'!important}');
   if(settings.recent&&!withRecentMarker)rules.push(recentLayoutCss('html',{layout:recent}));
   if(settings.grouped){rules.push(groupCss,groupTracks);}
   const marker=active.layoutMarkers?.avatar;if(['A','B'].includes(marker)&&active.layoutMarkers?.decoration){const choice=usable?(settings.avatar??marker):'A';root.dataset.jhAvatarMode=choice;rules.push('html{--huijing-theme-avatar-mode:'+choice+'!important'+(wallpaperOverride&&usable&&/^url\(.*\)$/i.test(wallpaperOverride)?';--huijing-theme-avatar-decoration-image:'+wallpaperOverride+'!important'+(active.layoutMarkers.legacyWallpaperBridge?';--jh-active-wallpaper:'+wallpaperOverride+'!important':''):'')+'}');}else delete root.dataset.jhAvatarMode;
   const next=rules.join('\n');if(style.textContent!==next)style.textContent=next;
   groups??=installRecentRoleGroups(doc);groups?.apply(settings.grouped?{grouped:true,layout:recent}:null);
 }
 const nativeForm=doc.getElementById('send_form');if(nativeForm)new view.MutationObserver(()=>{if(active&&settings.input==='native')paint();}).observe(nativeForm,{attributes:true,attributeFilter:['class']});
 return {apply(theme,state,wallpaperForced=false){active=theme;settings=normalizeQuickLayout(state);wallpaperOverride=wallpaperForced&&doc.getElementById('bg1')?view.getComputedStyle(doc.getElementById('bg1')).backgroundImage:'';imageCheck();paint();},avatarAvailable,inputAvailable,values(){return {...settings,input:settings.input??(active?.layoutMarkers?.input==='原生'?'native':active?.layoutMarkers?.input),recent:settings.recent??active?.layoutMarkers?.recent,avatar:avatarAvailable()?(settings.avatar??active?.layoutMarkers?.avatar):'A'};}};
}
