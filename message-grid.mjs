import {gridWithAvatar} from './layout-grid-seed.mjs';
import {CHAT_CARD} from './chat-layout.mjs';

const limits={
 t:3,style:3,pose:4,shape:3,size:600,head:1000,tail:1000,space:120,
 before:200,after:200,ca:100,ba:100,font:64,nameFS:64,bodyFS:64,timeFS:64,actionFS:64,
 leading:400,para:200,paper:3,wall:5,ref:5,auto:1,family:2,digits:4,pgFormat:2
};
for(const k of ['rc','ra','rb'])for(let i=0;i<4;i++)limits[k+i]=100;
for(const k of ['c','p'])for(const d of 'trbl')limits[k+d]=200;
const flags=['icon','expand','collapse','rcLink','rbLink','raLink'];
const colors=['cardColor','bodyColor','solid','text','manual','headerInk','bodyInk','footerInk'];
const invalid=()=>{throw Error('消息布局的行列、颜色或尺寸无效。')};
const array=(a,n,ok)=>Array.isArray(a)&&a.length===n&&Array.from(a).every(ok);
const bool=x=>typeof x==='boolean';
export function normalizeGrid(raw){
 if(!raw||typeof raw!=='object')invalid();
 const out={};
 if(raw.art!==undefined){
  if(typeof raw.art!=='string'||raw.art.length>4500000||!/^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/]+={0,2}$/.test(raw.art))invalid();
  out.art=raw.art;
 }
 if(raw.pose===4&&!out.art)invalid();
 for(const [k,max] of Object.entries({alignThink:2,customThink:1,thinkWidth:100,thinkTop:200,thinkBottom:200,rt0:100,rt1:100,rt2:100,rt3:100})){
  if(raw[k]===undefined)continue;
  if(!Number.isInteger(raw[k])||raw[k]<0||raw[k]>max)invalid();
  out[k]=raw[k];
 }
 for(const k of ['showArrow','rtLink'])if(raw[k]!==undefined){if(!bool(raw[k]))invalid();out[k]=raw[k]}
 for(const k of ['percent','ax','ay'])if(raw[k]!==undefined){
  if(!Number.isFinite(raw[k])||(k==='percent'?(raw[k]<0||raw[k]>100):Math.abs(raw[k])>2000))invalid();
  out[k]=raw[k];
 }
 if(raw.user!==undefined){
  if(!raw.user||typeof raw.user!=='object'||Array.isArray(raw.user)||Object.keys(raw.user).some(k=>!['g','off','head','size','percent','ax','ay'].includes(k)))invalid();
  const merged=normalizeGrid({...raw,...raw.user,user:undefined});
  out.user=Object.fromEntries(Object.keys(raw.user).map(k=>[k,merged[k]]));
 }
 for(const [k,max] of Object.entries(limits)){
  const v=raw[k];
  if(!Number.isFinite(v)||v<0||v>max||(max<=5&&!Number.isInteger(v)))invalid();
  out[k]=v;
 }
 for(const k of flags){if(!bool(raw[k]))invalid();out[k]=raw[k]}
 for(const k of colors){
  if(typeof raw[k]!=='string'||!/^#[0-9a-f]{6}$/i.test(raw[k]))invalid();
  out[k]=raw[k];
 }
 if(!array(raw.show,11,bool)||!array(raw.pg,2,row=>array(row,3,bool))||
    !array(raw.off,10,row=>array(row,2,n=>Number.isFinite(n)&&Math.abs(n)<=1000)))invalid();
 const seen=new Set();
 if(!array(raw.g,2,g=>g&&Number.isInteger(g.r)&&g.r>=1&&g.r<=3&&Number.isInteger(g.c)&&g.c>=1&&g.c<=5&&
   array(g.a,g.r*g.c,i=>i===null||(Number.isInteger(i)&&i>=0&&i<10&&!seen.has(i)&&seen.add(i)))))invalid();
 return {...out,show:[...raw.show],pg:raw.pg.map(a=>[...a]),off:raw.off.map(a=>[...a]),g:raw.g.map(({r,c,a})=>({r,c,a:[...a]}))};
}
export function gridNative(v){
 const s=v.messageGrid;
 return !s?{}:{chat_display:0,hideChatAvatars_enabled:!s.show[10],timestamps_enabled:s.show[5],
  mesIDDisplay_enabled:s.show[0],message_token_count_enabled:s.show[1],timer_enabled:s.show[2],
  timestamp_model_icon:s.icon,show_swipe_num_all_messages:s.pg[0][1],expand_message_actions:s.expand};
}
const elements=['.mesIDDisplay','.tokenCounterDisplay','.mes_timer','.mes_buttons > .mes_edit','.mes_buttons > .extraMesButtonsHint','.timestamp','.name_text','.swipe_left','.swipes-counter','.swipe_right'];
export function gridCss(scope,v,role){
 const s=v.messageGrid;
 if(!s)return '';
 if(!role&&(s.user||v.avatarPhoto?.mode==='separate'))return ['false','true'].map(id=>gridCss(scope,{...v,messageGrid:id==='true'?{...s,...s.user}:s},id)).join('\n');
 const card=scope+' '+CHAT_CARD+'[mesid]'+(role?'[is_user="'+role+'"]':'[is_user]'),rules=[];
 function rule(path,decl){rules.push(card+path+'{'+decl.split(';').filter(Boolean).join('!important;')+'!important}')}
 const radius=k=>[0,1,2,3].map(i=>s[k+(s[k+'Link']?0:i)]+'px').join(' ');
 const edges=k=>Array.from('trbl',d=>s[k+d]+'px').join(' ');
 const bg=(hex,alpha)=>hex+Math.round(alpha*255/100).toString(16).padStart(2,'0');
 const family=['system-ui','Georgia,SimSun,serif','KaiTi,STKaiti,cursive'][s.family];
 const num=[family,'system-ui','Arial,sans-serif','Georgia,serif','monospace'][s.digits];
 const photo=v.avatarPhoto?.[v.avatarPhoto.mode==='separate'?role==='true'?'user':'ai':'common']??{};
 const fixed=photo.heightMode==='fixed'&&photo.height;
 const w=!fixed&&!photo.ratio&&s.shape===3?s.size*.75:s.size;
 const h=fixed||(photo.ratio?w/Number(photo.ratio):s.shape===2?s.size*.75:s.size);
 const pct=s.percent||0;
 const face=s.show[10],mid=s.pose===1||s.pose===2;
 const lift=s.pose===2?h/2+s.ct:0;
 const reserve=face&&mid?Math.max(0,h-lift):0;
 const avatar=' > .mesAvatarWrapper > .avatar';
 // Keep explicit surface edits from the property panel in preview and export.
 const cardFill=v.cardAppearance?.base?.color?'':';background-color:'+bg(s.cardColor,s.ca);
 const paper=['radial-gradient(#8095b545 1px,transparent 1px)','none','linear-gradient(#8796ba20 1px,transparent 1px),linear-gradient(90deg,#8796ba20 1px,transparent 1px)','linear-gradient(#8796ba30 1px,transparent 1px)'][s.paper];
 const bodyFill=v.bodyPanel?.enabled?'':';background-color:'+bg(s.bodyColor,s.ba)+';background-image:'+paper+';background-size:16px 16px';
 rule('','--mes-right-spacing:0px;position:relative;display:block;box-sizing:border-box;padding:'+edges('c')+';margin-bottom:'+s.space+'px;border-radius:'+radius('rc')+cardFill);
 rule(' > .mes_block','position:static;width:100%;box-sizing:border-box;padding:'+ (s.head+s.before)+'px 0 '+(s.tail+s.after)+'px;margin:0;transform:none');
 for(const path of [' > .mesAvatarWrapper',' > .mes_block > .ch_name',' > .swipeRightBlock']){
  rule(path,'position:static;margin:0;padding:0;width:0;height:0;min-height:0;min-width:0;overflow:visible;transform:none');
 }
 rule(' > .mes_block > .ch_name :is(.flex1,.alignItemsBaseline,.mes_buttons)','position:static;transform:none;overflow:visible');
 if(!face&&scope!=='html')rule(avatar,'display:none');
 rule(avatar,'position:absolute;z-index:2;top:'+(s.ct+(mid?-lift:(s.head-h)/2))+'px;left:'+(mid?'50%':s.pose===3?'calc(100% - '+(s.cr+w)+'px)':s.cl+'px')+';margin:0;transform:'+(mid?'translateX(-50%)':'none')+';width:'+w+'px;height:'+h+'px');
 // The exported avatar frame uses position:relative for its pseudo-element.
 // The grid already supplies a positioned parent. Keep its containing block
 // on the message, not on the zero-width wrapper, while retaining isolation.
 if(scope==='html')rule(' > :is(#chat .mesAvatarWrapper) > .avatar','position:absolute');
 if(s.pose===4){
  const extent=s.ct+s.head;
  rule(avatar,'top:'+(extent-h)+'px;left:50%;transform:translateX(-50%)');
  const height=Math.max(0,extent-(face?h/2:0));
  rules.push(card+' > .mesAvatarWrapper::before{content:""!important;position:absolute!important;inset:0 0 auto!important;height:'+height+'px!important;border-radius:'+radius('rc').split(' ').slice(0,2).join(' ')+' 0 0!important;background:url("'+s.art+'") center/cover no-repeat!important;pointer-events:none!important}');
 }
 if(s.showArrow!==undefined){
  const detail=' > .mes_block > details.mes_reasoning_details';
  rule(detail,'width:'+(s.customThink?s.thinkWidth:100)+'%;margin:'+s.thinkTop+'px auto '+s.thinkBottom+'px;border-radius:'+radius('rt'));
  rule(detail+' > summary .mes_reasoning_header_block','justify-content:'+['flex-start','center','flex-end'][s.alignThink]);
  rule(detail+' .mes_reasoning_arrow','visibility:'+(s.showArrow?'visible':'hidden'));
 }
 if(pct){
  // The inline image baseline must not add a few pixels to a proportional box.
  const edge=s.pose===3?';left:auto;right:'+s.cr+'px':'';
  const place=s.pose===4?'top:'+(s.ct+s.head)+'px;transform:translate(-50%,-100%)':
   s.pose===2?'top:0;transform:translate(-50%,-50%)':
   mid?'top:'+s.ct+'px':'top:'+(s.ct+s.head/2)+'px;transform:translateY(-50%)';
  rule(avatar,'width:'+pct+'%;height:'+(fixed?fixed+'px':'auto')+';line-height:0;aspect-ratio:'+w+'/'+h+';'+place+edge);
 }
 if(photo.rotation||photo.scale||photo.bottom)rule(avatar,'rotate:'+(photo.rotation??0)+'deg;scale:'+(photo.scale??100)/100+(photo.bottom?';top:'+(s.ct+s.head-h)+'px':''));
 if(s.ax||s.ay)rule(avatar,'translate:'+(s.ax||0)+'px '+(s.ay||0)+'px');
 rule(avatar+' img','width:100%;height:100%;object-fit:cover;border-radius:'+(s.shape?radius('ra'):'50%'));
 rule(' > .mes_block > .mes_text','box-sizing:border-box;width:100%;margin:0;padding:'+edges('p')+bodyFill+';border-radius:'+radius('rb')+';font:'+s.bodyFS+'px/'+s.leading+'% '+family+';color:'+s.bodyInk);
 rule(' > .mes_block > .mes_text > p','margin:0');
 rule(' > .mes_block > .mes_text > p + p','margin-top:'+s.para+'px');
 for(const [i,path] of elements.entries()){
  const z=s.g.findIndex(g=>g.a.includes(i)),target=' '+path;
  if(z<0||!s.show[i]){
   if(scope!=='html'||[3,4,6,7,8,9].includes(i))rule(target,'display:none');
   continue;
  }
  const g=s.g[z],j=g.a.indexOf(i),f=(j%g.c+.5)/g.c;
  const left=s.cl+(!z&&face&&s.pose===0?w+5:0),right=s.cr+(!z&&face&&s.pose===3?w+5:0);
  const shift=face&&!z&&pct?(s.pose===0?1-f:s.pose===3?-f:0):0;
  const x=left-(left+right)*f+s.off[i][0]-shift*w;
  const row=Math.floor(j/g.c),y=(row+.5)/g.r;
  const top=z?'calc(100% - '+(s.cb+s.tail*(1-y)-s.off[i][1])+'px)':(s.ct+reserve+(s.head-reserve)*y+s.off[i][1])+'px';
  const action=[3,4,7,9].includes(i);
  rule(target,'position:absolute;inset:auto;left:calc('+(f*100+shift*pct)+'% + '+x+'px);top:'+top+';transform:translate(-50%,-50%);translate:none;z-index:3;margin:0;padding:0;width:max-content;min-width:0;max-width:100%;height:auto;white-space:nowrap;line-height:1.2;color:'+(z?s.footerInk:s.headerInk)+';font-size:'+(action?s.actionFS:i===6?s.nameFS:i===5?s.timeFS:s.font)+'px'+(action?'':';font-family:'+(i===6?family:num)));
  if(s.collapse)for(const [mask,which] of [[s.pg[0],':not(.last_mes)'],[s.pg[1],'.last_mes'],[[false,false,false],'[is_user="true"][is_user]']]){
   const keep=Array.from({length:g.r},(_,r)=>r).filter(r=>{
    const cells=g.a.slice(r*g.c,(r+1)*g.c).filter(n=>n!==null);
    return !cells.length||cells.some(n=>n<7||mask[n-7]);
   });
   if(keep.length!==g.r&&keep.includes(row)){
    const fy=(keep.indexOf(row)+.5)/keep.length;
    rule(which+target,'top:'+(z?'calc(100% - '+(s.cb+s.tail*(1-fy)-s.off[i][1])+'px)':(s.ct+reserve+(s.head-reserve)*fy+s.off[i][1])+'px'));
   }
  }
  if(i>=7)for(const [row,which] of [[0,':not(.last_mes)'],[1,'.last_mes']])if(!s.pg[row][i-7])rule(which+target,'display:none');
 }
 return rules.join('\n');
}

// Use the same placement owner in preview and export. The ordinary painters
// still own icons, labels and artwork, but must not reparent grid occupants.
export function gridPresentation(values){
 const s=values.messageGrid;
 if(!s)return values;
 function styled(field,keys){
  if(!field?.roles)return field;
  const roles={};
  for(const [role,group] of Object.entries(field.roles)){
   const next=roles[role]={...group};
   for(const key of keys)if(group[key]){
    const {region,x,y,align,...style}=group[key];
    if(Object.keys(style).length)next[key]=style;
    else delete next[key];
   }
  }
  return {...field,roles};
 }
 const {footerBar,footerHeight,gap,padding,...width}=values.cardLayout??{};
 const {x,y,region,arrangement,gap:spacing,...swipe}=values.swipeGroup??{};
 const {region:zone,x:cx,y:cy,align,...count}=values.swipeCounter??{};
 const [left,number,right]=s.pg[0];
 return {...values,messageGrid:gridWithAvatar(values),cardLayout:Object.keys(width).length?width:undefined,
   metadata:undefined,avatarArea:undefined,
   nativeStats:styled(values.nativeStats,['floor','tokens','time']),
   messageButtons:styled(values.messageButtons,['edit','more']),
   swipeGroup:{...swipe,history:left||right?number?'both':'arrows':number?'count':'none'},
   swipeCounter:{...count,format:s.pgFormat?'current':'both',pad:s.pgFormat===2,latest:s.pg[1][1]?'show':'hide'}
 };
}
