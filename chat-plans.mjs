import {cardPlans,restoreCard} from './card-plans.mjs';
import {normalizeReasoningStyle} from './reasoning-style.mjs';
import {normalizeTopbarIsland} from './topbar-island.mjs';
import {normalizeSendFrame,normalizeSendTools,normalizeComposer} from './work-model.mjs';

const inputPlans=[
  {id:'native',label:'酒馆原生',description:'排列、内边距和工具大小跟随酒馆。'},
  {id:'inline',label:'左右并排',description:'工具在左，发送在右，输入框居中。',height:44,padding:4,gap:5,size:36},
  {id:'stacked',label:'工具栏置底',description:'上方写消息，下方放工具和发送按钮。',height:50,padding:8,gap:6,size:38}
];
function omit(value,keys){
  const result={...value};
  for(const key of keys)delete result[key];
  return result;
}
const optional=value=>Object.keys(value).length?value:null;
function inputChanges(get,p){
  const frame=omit(get('sendFrame'),['layout','padX','padY']);
  const composer=omit(get('composer'),['minHeight']);
  if(p.height){
    Object.assign(frame,{layout:p.id,padX:8,padY:p.padding});
    composer.minHeight=p.height;
    composer.size??=16;
    composer.weight??=400;
  }
  return {
    sendFrame:optional(normalizeSendFrame(frame)),
    sendTools:p.height?normalizeSendTools({size:p.size,gap:p.gap,iconSize:19}):null,
    composer:optional(normalizeComposer(composer))
  };
}

// Only move the active roles. Retain captions, icon assets and independent appearance settings.
function inputSample(p){
  return '<div class="input-example '+p.id+'"><span>☰　✧</span><span>写一条消息…</span><svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true"><path d="M22 2 2 10l8 3 8-7-6 9 1 7 4-5 4 2z"/></svg></div>';
}
const reasoningPlans=[
  {id:'native',label:'酒馆原生',description:'使用酒馆的标题和展开样式。'},
  {id:'note',label:'旁注',description:'小标题配细侧线，留出阅读间距。'},
  {id:'panel',label:'折页',description:'圆角标题，展开后以虚线框包住思考内容。'}
];
function reasoningChanges(get,p){
  if(p.id==='native')return {reasoningStyle:null,reasoningActions:null,reasoningArt:null,reasoning:null};
  const current=get('reasoningStyle'),title=omit(current?.title,['paddingX','paddingY','minHeight','radius','widthMode','width','overlay','x','y','background','arrow']),
    body=omit(current?.body,['paddingX','paddingY','radius','borderWidth','borderStyle']);
  title.arrow=true;
  if(p.id!=='native'){
    const panel=p.id==='panel';
    Object.assign(title,{paddingX:panel?16:8,paddingY:6,radius:panel?16:3,minHeight:32,widthMode:'auto',size:title.size??14,weight:title.weight??'600',fontSource:title.fontSource??'shared'});
    Object.assign(body,{paddingX:14,paddingY:10,radius:panel?10:0,borderWidth:panel?1:2,borderStyle:panel?'dashed':'solid',size:body.size??15,fontSource:body.fontSource??'shared'});
  }
  return {reasoningStyle:optional(normalizeReasoningStyle({title,body}))};
}
function barChanges(get,p){
  const old=get('topbarIsland');
  return {topbarIsland:p.id==='native'?(old?{...old,enabled:false}:null):normalizeTopbarIsland({...old,enabled:true,
    appearance:{...old?.appearance,radius:20,buttonSize:36,iconSize:19,padY:4,gap:2}})};
}
function cardSample(p,user=false){
  const url=new URL('./materials/layout-samples/card-'+(user?'user-':'')+p.id+'.webp',import.meta.url);
  return '<img class="card-example" alt="'+p.label+'的消息示例" src="'+url.href+'">';
}
export const chatPlans={
  bar:{label:'酒馆顶栏',target:'topbarAppearance',items:[{id:'native',label:'常规顶栏',description:'在页面顶部横向排列。'},{id:'island',label:'灵动岛',description:'将按钮收进角落的悬浮栏。'}],
    sample:p=>'<div class="bar-example '+p.id+'"><span>☷　♧　A　◫　⚙　▧　◇　☺　▤</span></div>',changes:barChanges,note:'灵动岛的小球收放和拖动需要配套插件。'},
  card:{label:'消息卡片',target:'cardLayout',items:cardPlans,sample:cardSample,changes:(get,p)=>p.patch??restoreCard(get,p.saved),note:'同时应用头像、思维链、正文和底栏。可撤销。'},
  reasoning:{label:'思维链',target:'reasoning',items:reasoningPlans,changes:reasoningChanges,note:'',
    sample:p=>'<div class="thought-example '+p.id+'"><b>思考过程　⌃</b><div>想了想，还是把那片叶子也寄给你吧。</div></div>'},
  input:{label:'消息输入区',target:'sendFrame',items:inputPlans,sample:inputSample,changes:inputChanges,note:''}
};
