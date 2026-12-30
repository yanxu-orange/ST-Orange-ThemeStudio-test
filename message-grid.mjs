import {springOverlay,paperEdge} from './illustration-paper.mjs';
import {gridWithAvatar} from './layout-grid-seed.mjs';
import {fontFamily} from './font-library.mjs';
import {sharedFontId} from './shared-text.mjs';
import {CHAT_CARD} from './chat-layout.mjs';
import {cardFillOverride} from './theme-ink.mjs';
import {normalizeBodyPaper} from './body-paper.mjs';
import {paperPattern,hasPattern} from './paper-texture.mjs';
import {bodyPanelArtCss} from './body-panel-art.mjs';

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
 if(raw.paging!==undefined){
  if(!['dual','ends','numbered','right'].includes(raw.paging))invalid();
  out.paging=raw.paging;
 }
 if(raw.bodyPaper!==undefined)out.bodyPaper=normalizeBodyPaper(raw.bodyPaper);
 for(const key of ['art','userArt']){
  const image=raw[key];
  if(image===undefined)continue;
  if(typeof image!=='string'||image.length>4500000||!/^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/]+={0,2}$/.test(image))invalid();
  out[key]=image;
 }
 if(raw.splitArt!==undefined&&!bool(raw.splitArt))invalid();
 if(raw.splitArt)out.splitArt=true;
 if(raw.pose===4&&(!out.art||out.splitArt&&!out.userArt))invalid();
 for(const [k,max] of Object.entries({artAlign:2,artBase:2000,alignThink:2,customThink:1,thinkWidth:100,thinkTop:200,thinkBottom:200,rt0:100,rt1:100,rt2:100,rt3:100})){
  if(raw[k]===undefined)continue;
  if(!Number.isInteger(raw[k])||raw[k]<0||raw[k]>max)invalid();
  out[k]=raw[k];
 }
 for(const k of ['showArrow','rtLink','artFlow','artSerif'])if(raw[k]!==undefined){if(!bool(raw[k]))invalid();out[k]=raw[k]}
 for(const k of ['percent','ax','ay'])if(raw[k]!==undefined){
  if(!Number.isFinite(raw[k])||(k==='percent'?(raw[k]<0||raw[k]>100):Math.abs(raw[k])>2000))invalid();
  out[k]=raw[k];
 }
 if(out.artBase&&out.artBase<160)invalid();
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
  timestamp_model_icon:s.icon,show_swipe_num_all_messages:!s.paging&&s.pg[0][1],expand_message_actions:s.expand};
}
const elements=['.mesIDDisplay','.tokenCounterDisplay','.mes_timer','.mes_buttons > .mes_edit','.mes_buttons > .extraMesButtonsHint','.timestamp','.name_text','.swipe_left','.swipes-counter','.swipe_right'];
// The two labels follow the illustrated edge only while the suggested grid is intact.
export function illustrationCells(align){
 return align===0?[null,null,5,6,null,null]:align===2?[5,null,null,null,null,6]:[null,5,null,6,null,null];
}
export function illustrationLabels(s,w,h,px,inside=false){
 const a=s.artAlign??1,g=s.g[0];
 if(!s.artFlow||s.pose!==4||a===1||g.r!==2||g.c!==3||g.a.join()!==illustrationCells(a).join())return {};
 const edge=a===0?'left':'right',opposite=a===0?'right':'left';
 const inset=k=>inside?0:k==='left'?s.cl:s.cr;

 const face=s.show[10],gap=face?Math.min(12,Math.round(w*.13)):0;
 const reach=face&&s.percent?s.percent+'%':px(face?w:0);
 const label=(id,key,x,y,size,weight,width)=>{
  const [dx,dy]=s.off[id];
  return {position:'absolute',left:'auto',right:'auto',[key]:'calc('+inset(key)+'px + '+x+' + '+px(key==='left'?dx:-dx)+')',
   top:'calc('+(inside?0:s.ct)+'px + '+px(y+dy)+')',transform:'translateY(-50%)',
   'font-size':px(size),'font-weight':weight,'line-height':'1.2','max-width':width,
   overflow:'hidden','text-overflow':'ellipsis','white-space':'nowrap',
   ...(s.artSerif?{'font-family':'Huijing2SourceHanSerif,"Songti SC",SimSun,serif',...s.auto&&{color:id===6?'#623a3b':'#634545'}}:{}),
   ...(id===5?{'text-shadow':'0 0 3px #fff,0 0 6px #fff'}:{})};
 };
 const seam=s.head-(face?h/2:0);
 return {
  6:label(6,edge,reach+' + '+px(gap),Math.max(s.nameFS*.6,Math.min(s.head-s.nameFS*.6,seam+(face?h*.23:-s.nameFS))),s.nameFS,700,s.artSerif?'17%':'48%'),
  5:label(5,opposite,px(5),Math.max(s.timeFS*.65,seam-s.timeFS*1.4),s.timeFS,500,'49%')
 };
}
const ruling=[
 ['radial-gradient(#8095b545 1px,transparent 1px)'],[],
 ['linear-gradient(#8796ba20 1px,transparent 1px)','linear-gradient(90deg,#8796ba20 1px,transparent 1px)'],
 ['linear-gradient(#8796ba30 1px,transparent 1px)']
];
export function gridPaperLayers(pattern,sheet){
 const layers=ruling[pattern].map(image=>[image,'left top','16px 16px','repeat']);
 if(hasPattern(sheet)){
  const {size,image}=paperPattern(sheet);
  layers.push(['url("'+image+'")','left top',size,'repeat']);
 }
 return layers;
}
export function gridLetterFont(item,shared){
 const id=item?.fontSource==='library'?item.font:item?.fontSource==='inherit'?sharedFontId(shared):null;
 const family=fontFamily(id);
 return family?'"'+family+'",var(--mainFontFamily,serif)':'';
}
export function gridBodyWeight(values){
 return values.bodyText?.weightMode==='custom' ? values.bodyText.weight??400 : values.sharedText?.weight;
}
// Use only the contiguous paging space around the counter (or an arrow).
// The actual grid and its collapse mask stay untouched, including manual offsets.
export function gridPager(s){
 if(!s.paging)return null;
 let z=1,j=-1;
 for(const key of [8,9,7]){
  const index=s.g.findIndex(g=>g.a.includes(key));
  if(index!==-1){z=index;j=s.g[z].a.indexOf(key);break}
 }
 const g=s.g[z];
 if(j<0)j=g.a.lastIndexOf(null);
 const vacant=k=>g.a[k]===null||g.a[k]>=7;
 const row=j<0?g.r-1:Math.floor(j/g.c);
 let a=j,b=j;
 while(a>row*g.c&&vacant(a-1))a--;
 while(b>=0&&b+1<(row+1)*g.c&&vacant(b+1))b++;
 const start=j<0?0:(a%g.c)/g.c,end=j<0?1:(b%g.c+1)/g.c;
 const center=(start+end)/2,span=end-start;
 const step=Math.max(42,2*s.font+12,s.actionFS+10);
 function place(i,single=false){
  const side=i-8;
  if(s.paging==='dual')return [center,single?0:step*side];
  if(s.paging==='right')return [end,-step*(1.5-side)];
  return [center+side*span*.4,0];
 }
 return {z,row,place};
}

// A centred label can use empty cells up to the row edge, or halfway to its neighbour.
function labelSpan(g,j){
 const start=j-j%g.c,end=start+g.c;
 let a=j,b=j;
 while(a>start&&g.a[a-1]===null)a--;
 while(b+1<end&&g.a[b+1]===null)b++;
 return 1+Math.min((j-a)*(a===start?2:1),(b-j)*(b+1===end?2:1));
}

export function gridCss(scope,v,role,stack=(_,value)=>value){
 const s=v.messageGrid;
 if(!s)return '';
 // Serialize the data URL once for both roles, outside rule()'s semicolon split.
 const textured=!v.bodyPanel?.enabled&&hasPattern(s.bodyPaper);
 let sheet='';
 if(!role&&textured){
  const props=bodyPanelArtCss({},0,null,undefined,gridPaperLayers(s.paper,{...s.bodyPaper,color:s.bodyColor}));
  sheet=scope+' '+CHAT_CARD+'[mesid][is_user] > .mes_block > .mes_text{'+
   Object.entries(props).map(([k,v])=>k+':'+v+'!important').join(';')+'}\n';
 }
 const lettering=s.lettering??(v.avatarScale?.working??v).metadata;
 if(!role&&(s.user||s.pose===4&&s.splitArt||lettering?.mode==='separate'||v.avatarPhoto?.mode==='separate'))return sheet+['false','true'].map(id=>gridCss(scope,{...v,messageGrid:id==='true'?{...s,...s.user}:s},id,stack)).join('\n');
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
 const base=s.pose===4?s.artBase:0;
 const px=n=>base?(n*100/base)+'cqi':n+'px';
 const labels=illustrationLabels(s,w,h,px);
 const type=lettering?.[lettering.mode==='separate'?(role==='true'?'user':'ai'):'common'];
 const face=s.show[10],mid=s.pose===1||s.pose===2;
 const lift=s.pose===2?h/2+s.ct:0;
 const reserve=face&&mid?Math.max(0,h-lift):0;
 const avatar=' > .mesAvatarWrapper > .avatar';
 // Keep explicit surface edits from the property panel in preview and export.
 const cardFill=cardFillOverride(v)?'':';background-color:'+bg(s.cardColor,s.ca);
 const pattern=ruling[s.paper].join(',')||'none';
 const bodyFill=v.bodyPanel?.enabled?'':';background-color:'+bg(s.bodyColor,s.ba)+
  (textured?'':';background-image:'+pattern+';background-size:16px 16px');
 rule('','--mes-right-spacing:0px;position:relative;display:block;box-sizing:border-box;padding:'+edges('c')+';margin-bottom:'+s.space+'px'+(v.cardAppearance?.edging?'':';border-radius:'+radius('rc'))+cardFill);
 rule(' > .mes_block','position:static;width:100%;box-sizing:border-box;padding:'+ (s.head+s.before)+'px 0 '+(s.tail+s.after)+'px;margin:0;transform:none');
 for(const path of [' > .mesAvatarWrapper',' > .mes_block > .ch_name',' > .swipeRightBlock']){
  rule(path,'position:static;margin:0;padding:0;width:0;height:0;min-height:0;min-width:0;overflow:visible;transform:none');
 }
 rule(' > .mes_block > .ch_name :is(.flex1,.alignItemsBaseline,.mes_buttons)','position:static;transform:none;overflow:visible');
 if(!face&&scope!=='html')rule(avatar,'display:none');
 rule(avatar,'position:absolute;z-index:2;top:'+(s.ct+(mid?-lift:(s.head-h)/2))+'px;left:'+(mid?'50%':s.pose===3?'calc(100% - '+(s.cr+w)+'px)':s.cl+'px')+';margin:0;transform:'+(mid?'translateX(-50%)':'none')+';width:'+w+'px;height:'+h+'px');
 // Frames, crop and effects can set position:relative in preview or export.
 // The grid already supplies a positioned parent. Keep its containing block
 // on the message, not on the zero-width wrapper, while retaining isolation.
 rule(' > :is(#chat .mesAvatarWrapper)','position:static');
 rule(' > :is(#chat .mesAvatarWrapper) > .avatar','position:absolute');
 if(s.pose===4){
  const art=s.splitArt&&role==='true'?s.userArt:s.art;
  const align=s.artAlign??1;
  const horizontal=align===1?'left:50%':align===0?'left:'+s.cl+'px':'left:auto;right:'+s.cr+'px';
  const trans=align===1?'translateX(-50%)':'none';
  if(base){
   rule('','container-type:inline-size');
   rule(' > .mes_block','padding-top:calc('+px(s.head)+' + '+s.before+'px)');
   rule(avatar,'width:'+px(w)+';height:'+px(h));
  }
  rule(avatar,'top:calc('+s.ct+'px + '+px(s.head-h)+');'+horizontal+';transform:'+trans);
  const height='max(0px,calc('+s.ct+'px + '+px(s.head-(face?h/2:0))+'))';
  // Preview and exported art both inherit the same container-relative height.
  const paper=base && s.artSerif && v.cardArt?.layers.some(layer=>
    springOverlay(layer,base) && layer.visible!==false && layer.opacity>0);
  if(paper){
   rule('',paperEdge+':'+height);
   rule(' > .mesAvatarWrapper::before','mask-image:linear-gradient(#000 72%,#000d 83%,transparent 100%)');
   if(labels[5]&&s.auto)Object.assign(labels[5],{opacity:'.5','text-shadow':'none'});
  }
  rules.push(card+' > .mesAvatarWrapper::before{content:""!important;position:absolute!important;inset:0 0 auto!important;height:'+height+'!important;border-radius:'+radius('rc').split(' ').slice(0,2).join(' ')+' 0 0!important;background:url("'+art+'") center/cover no-repeat!important;pointer-events:none!important}');
 }
 if(s.showArrow!==undefined){
  const detail=' > .mes_block > details.mes_reasoning_details';
  rule(detail,'width:'+(s.customThink?s.thinkWidth:100)+'%;margin:'+s.thinkTop+'px auto '+s.thinkBottom+'px;border-radius:'+radius('rt'));
  rule(detail+' > summary .mes_reasoning_header_block','justify-content:'+['flex-start','center','flex-end'][s.alignThink]);
  const header=detail+' > summary .mes_reasoning_header_block > .mes_reasoning_header';
  if(s.rt0!==undefined&&v.reasoningStyle?.title?.radius===undefined)rule(header,'border-radius:'+radius('rt'));
  const arrow=s.showArrow && v.reasoningStyle?.title?.arrow!==false;
  const pad=(v.reasoningStyle?.title?.paddingX??14)+'px';
  if(!arrow||s.alignThink===1){
   const inset=arrow?'max('+pad+',calc(.7em + 14px))':pad;
   rule(header,'padding-inline:'+inset+(s.alignThink===1?';justify-content:center;text-align:center':''));
  }
  rule(detail+' .mes_reasoning_arrow','visibility:'+(arrow?'visible':'hidden'));
 }
 if(pct){
  // The inline image baseline must not add a few pixels to a proportional box.
  const edge=s.pose===3?';left:auto;right:'+s.cr+'px':'';
  const place=s.pose===4?'top:calc('+s.ct+'px + '+px(s.head)+');transform:translate('+((s.artAlign??1)===1?'-50%':'0')+',-100%)':
   s.pose===2?'top:0;transform:translate(-50%,-50%)':
   mid?'top:'+s.ct+'px':'top:'+(s.ct+s.head/2)+'px;transform:translateY(-50%)';
  rule(avatar,'width:'+pct+'%;height:'+(fixed?fixed+'px':'auto')+';line-height:0;aspect-ratio:'+w+'/'+h+';'+place+edge);
 }
 if(photo.rotation||photo.scale||photo.bottom)rule(avatar,'rotate:'+(photo.rotation??0)+'deg;scale:'+(photo.scale??100)/100+(photo.bottom?';top:'+(s.ct+s.head-h)+'px':''));
 if(s.ax||s.ay)rule(avatar,'translate:'+(s.ax||0)+'px '+(s.ay||0)+'px');
 rule(avatar+' img','width:100%;height:100%;object-fit:cover;border-radius:'+(s.shape?radius('ra'):'50%'));
 rule(' > .mes_block > .mes_text','box-sizing:border-box;width:100%;margin:0;padding:'+edges('p')+bodyFill+';border-radius:'+radius('rb')+';font:'+s.bodyFS+'px/'+s.leading+'% '+family+';color:'+s.bodyInk);
 const bodyWeight=gridBodyWeight(v);
 if(bodyWeight)rule(' > .mes_block > .mes_text','font-weight:'+bodyWeight);
 rule(' > .mes_block > .mes_text > p','margin:0');
 rule(' > .mes_block > .mes_text > p + p','margin-top:'+s.para+'px');
 const pager=gridPager(s);
 if(pager){
  const {z,row,place}=pager,g=s.g[z];
  const y=(row+.5)/g.r;
  const top=z?'calc(100% - '+(s.cb+s.tail*(1-y))+'px)':'calc('+s.ct+'px + '+px(reserve+(s.head-reserve)*y)+')';
  const left=s.cl+(!z&&face&&s.pose===0&&!pct?w+5:0),right=s.cr+(!z&&face&&s.pose===3&&!pct?w+5:0);
  const anchor=([f,dx])=>{
   const shift=!z&&face&&pct?(s.pose===0?1-f:s.pose===3?-f:0):0;
   return 'left:calc('+(100*f+shift*pct)+'% + '+(left*(1-f)-right*f+dx+(shift?(shift>0?5*(1-f):-5*f):0))+'px)';
  };
  const single='.last_mes:not(:has(> .swipeRightBlock > .swipes-counter.swipe-picker-enabled))';
  for(const i of [7,8,9]){
   const target=' '+elements[i];
   rule(':is(:not(.last_mes),[is_user="true"],[is_user="1"])'+target,'display:none');
   if(i===8&&s.paging==='ends'){rule(target,'display:none');continue}
   rule(target,'position:absolute;inset:auto;'+anchor(place(i))+';top:'+top+';transform:translate(-50%,-50%);translate:none;z-index:3;margin:0;padding:0;width:max-content;min-width:30px;min-height:28px;justify-content:center;align-items:center;text-align:center;transition-property:opacity,visibility;height:auto;white-space:nowrap;line-height:1.2;color:'+(z?s.footerInk:s.headerInk)+';font-size:'+(i===8?s.font:s.actionFS)+'px'+(i===8?';font-family:'+num:''));
   if(i===8)rule(single+target,'display:none');
   if(i!==8&&s.paging==='dual'){
    // A pristine greeting keeps both arrows even with one swipe and no counter.
    const pair='.swipes_visible:has(> .swipe_left:not([hidden],.displayNone)):has(> .swipeRightBlock > .swipe_right:not([hidden],.displayNone))';
    const [center,dx]=place(i);
    rule(single+':not('+pair+')'+target,anchor(place(i,true)));
    rule(single+pair+target,anchor([center,dx/2]));
   }
  }
 }
 for(const [i,path] of elements.entries()){
  if(pager&&i>=7)continue;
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
  const top=z?'calc(100% - '+(s.cb+s.tail*(1-y)-s.off[i][1])+'px)':'calc('+s.ct+'px + '+px(reserve+(s.head-reserve)*y+s.off[i][1])+')';
  const action=[3,4,7,9].includes(i);
  let width='max-content';
  if(i===3||i===4){
   const span=pager?.z===z&&pager.row===row?1:labelSpan(g,j);
   // The same side portrait that shifts the grid origin also narrows the row.
   const room=(shift?100-pct:100)+'% - '+(left+right-(shift?w:0))+'px';
   // Without a text label the variable is unset and the native icon keeps its intrinsic width.
   rule(target,'--hj-grid-label-width:min(var(--hj-message-label-width),max(0px,('+room+') * '+span+' / '+g.c+'))');
   width='var(--hj-grid-label-width,max-content)';
  }
  rule(target,'position:absolute;inset:auto;left:calc('+(f*100+shift*pct)+'% + '+x+'px);top:'+top+';transform:translate(-50%,-50%);translate:none;z-index:3;margin:0;padding:0;width:'+width+';min-width:0;max-width:100%;height:auto;white-space:nowrap;line-height:1.2;color:'+(z?s.footerInk:s.headerInk)+';font-size:'+(action?s.actionFS:i===6?s.nameFS:i===5?s.timeFS:s.font)+'px'+(action?'':';font-family:'+(i===6?family:num)));
  const anchored=!z&&labels[i];
  if(anchored)rule(target,Object.entries(anchored).map(([key,val])=>key+':'+val).join(';'));
  // The grid owns position. Explicit lettering also wins over illustration defaults.
  const item=i===5?type?.time:i===6?type?.name:null;
  if(i===5||i===6){
   const font=stack("grid"+role+i,gridLetterFont(item,v.sharedText)),weight=item?.weight??v.sharedText?.weight;
   if(font)rule(target,'font-family:'+font);
   if(weight)rule(target,'font-weight:'+weight);
  }
  if(item?.color)rule(target,'color:'+item.color+';opacity:1');
  if(anchored)continue;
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
 return sheet+rules.join('\n');
}

// Use the same placement owner in preview and export. The ordinary painters
// still own icons, labels and artwork, but must not reparent grid occupants.
export function gridPresentation(values){
 const s=values.messageGrid;
 const panel=values.bodyPanel,source=s??panel;
 if(panel?.enabled&&(source.bodyPaper||source.paper!==undefined)){
   const sheet=source.bodyPaper&&{...source.bodyPaper,color:panel.color??'#fffaf5'};
   values={...values,bodyPanel:{...panel,paperLayers:gridPaperLayers(source.paper??1,sheet)}};
 }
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
 const [left,number,right]=s.paging?[]:s.pg[0];
 const geometry=gridWithAvatar(values);
 const lettering=(values.avatarScale?.working??values).metadata;
 const projected=lettering?{...geometry,lettering}:geometry;
 const scale=s.pose===4&&s.artBase&&!values.avatarScale&&values.avatarDecor?
  {width:s.artBase,working:{avatarDecor:values.avatarDecor,avatarPhoto:values.avatarPhoto},bases:{},textScale:'follow'}:values.avatarScale;
 return {...values,
   ...scale&&{avatarScale:scale},messageGrid:projected,cardLayout:Object.keys(width).length?width:undefined,
   metadata:undefined,avatarArea:undefined,
   nativeStats:styled(values.nativeStats,['floor','tokens','time']),
   messageButtons:styled(values.messageButtons,['edit','more']),
   swipeGroup:{...swipe,history:left||right?number?'both':'arrows':number?'count':'none'},
   swipeCounter:{...count,format:s.pgFormat?'current':'both',pad:s.pgFormat===2,...(s.paging?{hideSingle:true,latest:s.paging==='ends'?'hide':'show'}:{latest:s.pg[1][1]?'show':'hide'})}
 };
}
