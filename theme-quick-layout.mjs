import {installRecentRoleGroups} from './theme-quick-recent-groups.mjs';
import {recentLayoutCss} from './recent-layout.mjs';
export const inputModes=['native','A','B'];
export const recentModes=['list','cards','pair','auto'];
export function normalizeQuickLayout(raw){return {input:inputModes.includes(raw?.input)?raw.input:null,avatar:['A','B'].includes(raw?.avatar)?raw.avatar:null,recent:recentModes.includes(raw?.recent)?raw.recent:null,grouped:raw?.grouped===true};}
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
const groupCss=`#chat>.welcomePanel[data-jh-recent-ready][data-jh-recent-grouped=true] .recentChatList{display:grid!important;grid-template-columns:minmax(0,1fr);gap:8px;align-items:start}
#chat>.welcomePanel[data-jh-recent-ready] .jh-recent-role-group{min-width:0;align-self:start;grid-column:auto!important}
#chat>.welcomePanel[data-jh-recent-ready] .jh-recent-role-head{width:100%;display:flex;align-items:center;gap:8px;text-align:left;background:var(--SmartThemeBlurTintColor);color:var(--SmartThemeBodyColor);border:1px solid currentColor;padding:8px;min-width:0}
#chat>.welcomePanel[data-jh-recent-ready] .jh-recent-role-avatar{width:40px;height:40px;flex:none;display:grid;overflow:hidden}#chat>.welcomePanel[data-jh-recent-ready] .jh-recent-role-avatar img{width:100%;height:100%;object-fit:cover}
#chat>.welcomePanel[data-jh-recent-ready] .jh-recent-role-copy{display:grid;flex:1;min-width:0}#chat>.welcomePanel[data-jh-recent-ready] .jh-recent-role-name{overflow-wrap:anywhere}#chat>.welcomePanel[data-jh-recent-ready] .jh-recent-role-count{display:grid;text-align:end}
#chat>.welcomePanel[data-jh-recent-ready] .jh-recent-records{display:grid;gap:6px;min-width:0}#chat>.welcomePanel[data-jh-recent-ready] .jh-recent-records[hidden],#chat>.welcomePanel[data-jh-recent-ready] .jh-recent-role-group[hidden]{display:none!important}
#chat>.welcomePanel[data-jh-recent-ready] .jh-recent-records>.recentChat{min-width:0;max-width:100%;width:100%}
#chat>.welcomePanel[data-jh-recent-ready][data-jh-recent-grouped=true]:is([data-jh-recent-layout=pair],[data-jh-recent-layout=auto]) .recentChatList{grid-template-columns:repeat(2,minmax(0,1fr))}
@media(min-width:900px){#chat>.welcomePanel[data-jh-recent-ready][data-jh-recent-grouped=true][data-jh-recent-layout=auto] .recentChatList{grid-template-columns:repeat(auto-fit,minmax(220px,1fr))}}`;
// Structural rules are shared even for authored styling: groups themselves occupy
// stable tracks, expanded records stay inside that track (no grid span/reordering).
const groupTracks=`html body #chat>.welcomePanel[data-jh-recent-ready][data-jh-recent-grouped=true] :is(.jh-recent-role-head,.jh-recent-role-copy,.jh-recent-role-name,.jh-recent-role-overline){min-width:0!important;max-width:100%!important}
html body #chat>.welcomePanel[data-jh-recent-ready][data-jh-recent-grouped=true] .jh-recent-role-overline{overflow:hidden!important;text-overflow:ellipsis!important;white-space:nowrap!important}
body.hideChatAvatars #chat>.welcomePanel[data-jh-recent-ready] .jh-recent-role-avatar{display:none!important}
html body #chat>.welcomePanel[data-jh-recent-ready][data-jh-recent-grouped=true] .recentChatList{display:grid!important;align-items:start!important;grid-template-columns:minmax(0,1fr)!important}
html body #chat>.welcomePanel[data-jh-recent-ready][data-jh-recent-grouped=true]:is([data-jh-recent-layout=pair],[data-jh-recent-layout=auto]) .recentChatList{grid-template-columns:repeat(2,minmax(0,1fr))!important}
html body #chat>.welcomePanel[data-jh-recent-ready][data-jh-recent-grouped=true] .jh-recent-role-group{grid-column:auto!important;align-self:start!important;min-width:0!important}
html body #chat>.welcomePanel[data-jh-recent-ready][data-jh-recent-grouped=true] .jh-recent-records{grid-template-columns:minmax(0,1fr)!important;min-width:0!important}
html body #chat>.welcomePanel[data-jh-recent-ready][data-jh-recent-grouped=true] :is(.jh-recent-role-group,.jh-recent-records)[hidden]{display:none!important}
@media(min-width:900px){html body #chat>.welcomePanel[data-jh-recent-ready][data-jh-recent-grouped=true][data-jh-recent-layout=auto] .recentChatList{grid-template-columns:repeat(auto-fit,minmax(220px,1fr))!important}}
@media(max-width:600px){html body #chat>.welcomePanel[data-jh-recent-ready][data-jh-recent-grouped=true]:is([data-jh-recent-layout=pair],[data-jh-recent-layout=auto]) .jh-recent-role-head{display:grid!important;grid-template-columns:32px minmax(0,1fr)!important;grid-template-rows:auto auto!important;gap:6px!important;padding:8px!important;min-height:0!important;align-items:center!important}
html body #chat>.welcomePanel[data-jh-recent-ready][data-jh-recent-grouped=true]:is([data-jh-recent-layout=pair],[data-jh-recent-layout=auto]) .jh-recent-role-avatar{grid-column:1!important;grid-row:1!important;width:32px!important;height:32px!important}
html body #chat>.welcomePanel[data-jh-recent-ready][data-jh-recent-grouped=true]:is([data-jh-recent-layout=pair],[data-jh-recent-layout=auto]) .jh-recent-role-copy{grid-column:2!important;grid-row:1!important;display:block!important;overflow:hidden!important}
html body #chat>.welcomePanel[data-jh-recent-ready][data-jh-recent-grouped=true]:is([data-jh-recent-layout=pair],[data-jh-recent-layout=auto]) .jh-recent-role-name{display:block!important;font-size:13px!important;letter-spacing:normal!important;line-height:1.3!important;white-space:nowrap!important;text-overflow:ellipsis!important;overflow:hidden!important;word-break:normal!important}
html body #chat>.welcomePanel[data-jh-recent-ready][data-jh-recent-grouped=true]:is([data-jh-recent-layout=pair],[data-jh-recent-layout=auto]) .jh-recent-role-overline{display:none!important}
html body #chat>.welcomePanel[data-jh-recent-ready][data-jh-recent-grouped=true]:is([data-jh-recent-layout=pair],[data-jh-recent-layout=auto]) .jh-recent-role-count{grid-column:1/-1!important;grid-row:2!important;display:flex!important;align-items:center!important;justify-content:flex-start!important;gap:5px!important;border:0!important;padding:0!important;min-width:0!important}
html body #chat>.welcomePanel[data-jh-recent-ready][data-jh-recent-grouped=true]:is([data-jh-recent-layout=pair],[data-jh-recent-layout=auto]) .jh-recent-role-count-number{font-size:14px!important;line-height:1!important}
body.hideChatAvatars #chat>.welcomePanel[data-jh-recent-ready] .jh-recent-role-copy{grid-column:1/-1!important}}`;
export function createQuickLayout(doc,onChange){
 const view=doc.defaultView,root=doc.documentElement,style=doc.createElement('style');style.dataset.huijingQuickLayout='';doc.head.append(style);
 let groups=null,active,settings=normalizeQuickLayout(),imageKey='',usable=false,wallpaperOverride='';
 const prop=(key)=>view.getComputedStyle(root).getPropertyValue(key).trim();
 const avatarAvailable=()=>!!active&&usable;
 const inputAvailable=()=>!!doc.querySelector('#nonQRFormItems > #send_textarea')&&!!doc.querySelector('#nonQRFormItems > #leftSendForm')&&!!doc.querySelector('#nonQRFormItems > #rightSendForm');
 function imageCheck(){
   const marker=active?.layoutMarkers?.avatar;const sheet=style.sheet;if(sheet)sheet.disabled=true;const raw=wallpaperOverride||prop('--jh-active-wallpaper')||prop('--huijing-theme-avatar-decoration-image');if(sheet)sheet.disabled=false;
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
   if(settings.grouped){if(!withRecentMarker)rules.push(groupCss);rules.push(groupTracks);}
   const marker=active.layoutMarkers?.avatar;if(['A','B'].includes(marker)&&active.layoutMarkers?.decoration){const choice=usable?(settings.avatar??marker):'A';root.dataset.jhAvatarMode=choice;rules.push('html{--huijing-theme-avatar-mode:'+choice+'!important'+(wallpaperOverride&&usable&&/^url\(.*\)$/i.test(wallpaperOverride)?';--jh-active-wallpaper:'+wallpaperOverride+'!important':'')+'}');}else delete root.dataset.jhAvatarMode;
   const next=rules.join('\n');if(style.textContent!==next)style.textContent=next;
   groups??=installRecentRoleGroups(doc);groups?.apply(settings.grouped?{grouped:true,layout:recent}:null);
 }
 const nativeForm=doc.getElementById('send_form');if(nativeForm)new view.MutationObserver(()=>{if(active&&settings.input==='native')paint();}).observe(nativeForm,{attributes:true,attributeFilter:['class']});
 return {apply(theme,state,wallpaperForced=false){active=theme;settings=normalizeQuickLayout(state);wallpaperOverride=wallpaperForced&&doc.getElementById('bg1')?view.getComputedStyle(doc.getElementById('bg1')).backgroundImage:'';imageCheck();paint();},avatarAvailable,inputAvailable,values(){return {...settings,input:settings.input??(active?.layoutMarkers?.input==='原生'?'native':active?.layoutMarkers?.input),recent:settings.recent??active?.layoutMarkers?.recent,avatar:avatarAvailable()?(settings.avatar??active?.layoutMarkers?.avatar):'A'};}};
}
