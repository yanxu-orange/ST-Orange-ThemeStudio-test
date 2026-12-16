// Shared status and component renderer. Offline export embeds the same function.
globalThis.huijingStatusCard=(()=>{
const musicPlaylistID=(...a)=>globalThis.huijingPlaylistID(...a);
const musicController=(...a)=>globalThis.huijingMusicController(...a);
const musicDeck=(...a)=>globalThis.huijingMusicDeck(...a);
musicDeck.palette=(...a)=>globalThis.huijingMusicDeck.palette(...a);
function readChatRows(raw,keepEmpty=false){
 const rows=[];
 for(const line of String(raw??'').split(/\r?\n/)){
  const match=line.match(/^\s*([左右])\s*[:：]\s*(.*)$/u);
  if(!match)continue;
  const text=match[2].trim();
  if(text||keepEmpty)rows.push({side:match[1]==='右'?'right':'left',text});
 }
 return rows;
}
function readForumPosts(raw,keepEmpty=false){
 const posts=[];
 for(const line of String(raw??'').split(/\r?\n/)){
  const match=line.match(/^\s*(帖|摘要|正文|回复)\s*[:：]\s*(.*)$/u);
  if(!match)continue;
  const [,key,value]=match;
  if(key==='帖'){posts.push({title:value.trim(),summary:'',body:[],replies:[]});continue}
  const post=posts.at(-1);if(!post)continue;
  if(key==='摘要')post.summary=value.trim();
  if(key==='正文')post.body.push(value.trimEnd());
  if(key==='回复'){
   const sep=value.indexOf('｜');
   const author=sep<0?'':value.slice(0,sep).trim(),text=(sep<0?value:value.slice(sep+1)).trim();
   if(text||keepEmpty)post.replies.push({author,text});
  }
 }
 return posts.filter(post=>keepEmpty||post.title).map(post=>({...post,body:post.body.join('\n').trim()}));
}
function readCalendar(raw,edit=false){
 const valid=key=>{
  if(!/^\d{4}-\d{2}-\d{2}$/.test(key))return '';
  const dt=new Date(key+'T00:00:00Z');
  return Number.isFinite(dt.getTime())&&dt.toISOString().slice(0,10)===key?key:'';
 };
 let start='';const entries=[];
 for(const line of String(raw??'').split(/\r?\n/)){
  const m=line.match(/^\s*(日期|安排)[：:]\s*(.*)$/);
  if(!m)continue;
  if(m[1]==='日期'){start=valid(m[2].trim());continue}
  const [key,...rest]=m[2].split('｜'),date=valid(key.trim()),text=rest.join('｜').trim();
  if((date&&text)||edit)entries.push({date,text});
 }
 return {start,entries};
}
function boxFixedLabel(l,f){
 if(typeof l.boxLabel==='string')return l.boxLabel.replace(/[\r\n]+/g,' ').trim().slice(0,48);
 const original=typeof l.text==='string'?l.text.trim():'';
 if(!original||original.length>48||/[\r\n]/.test(original))return '';
 const plain=original.replace(/[：:]+$/,'').trim(),name=String(f?.name||'').trim();
 const timing=v=>/^(?:剧情)?(?:日期|时间|时刻|年月日)$/.test(v);
 return plain===name||timing(plain)&&timing(name)?original:'';
}
function cleanScriptRuns(value,length){
 if(!Array.isArray(value))return [];
 const out=[];
 for(const r of value.slice(0,128).filter(r=>r&&Number.isInteger(r.start)&&Number.isInteger(r.end)&&
  r.start>=0&&r.end>r.start&&r.end<=length&&['sup','sub'].includes(r.kind)).sort((a,b)=>a.start-b.start)){
  const previous=out.at(-1);
  if(!previous||r.start>=previous.end)out.push({start:r.start,end:r.end,kind:r.kind});
 }
 return out;
}
function renderCard(node,p,data,initial,edit,onPick,looks=new Map(),route=[],playback={}){
 const d=node.ownerDocument;
 const el=(tag,text,cls)=>{const n=d.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n};
 const apply=(n,k,v)=>n.style.setProperty(k,v);
 const clean=(value,def)=>/^#[a-f0-9]{6}$/i.test(value||'')?value:def;
 const bound=(value,min,max,def)=>Number.isFinite(Number(value))?Math.max(min,Math.min(max,Number(value))):def;
 function graphicTone(value,def,opacity){
  const rgb=clean(value,def);
  if(opacity===1)return rgb;
  const n=parseInt(rgb.slice(1),16);
  return 'rgba('+[(n>>16)&255,(n>>8)&255,n&255,opacity].join(',')+')';
 }
 function graphicLook(target,l){
  if(l.kind==='shape'){
   const alpha=bound(l.shapeFillOpacity,0,100,100)/100;
   const first=graphicTone(l.color,'#e5bd8b',alpha);
   target.style.background=l.shapeFill==='none'?'transparent':l.shapeFill==='gradient'?
    'linear-gradient('+bound(l.shapeGradientAngle,0,360,135)+'deg,'+first+','+graphicTone(l.shapeGradientEnd,'#fffdfa',alpha)+')':first;
  }
  const style=['dashed','dotted'].includes(l.shapeBorderStyle)?l.shapeBorderStyle:'solid';
  if(l.kind==='line'){
   if(l.commonLine===true&&style!=='solid'){
    // Repeat the same 4:3 dashes and 1:2 dots as the beautification shape.
    const t=bound(l.stroke,1,24,2);
    const ink=graphicTone(l.color,'#647896',1);
    if(style==='dashed')target.style.background='repeating-linear-gradient(to right,'+ink+' 0 '+4*t+'px, transparent '+4*t+'px '+7*t+'px)';
    else{
     target.style.background='radial-gradient(circle at '+(t/2)+'px 50%, '+ink+' 0 '+(t/2)+'px, transparent '+(t/2)+'px) left center / '+3*t+'px '+t+'px repeat-x';
    }
   }else if(style!=='solid'){
    target.style.background='none';target.style.borderTop=bound(l.stroke,1,24,2)+'px '+style+' currentColor';
   }
  }else{
   const width=bound(l.shapeBorderWidth,0,24,0);
   if(width&&l.shapeBorderStyle!=='none')target.style.border=width+'px '+style+' '+clean(l.shapeBorderColor,'#bdc9bd');
  }
  if(['left','right','down','around','custom'].includes(l.shapeShadow)){
   const x=bound(l.shapeShadowX,-48,48,0),y=bound(l.shapeShadowY,-48,48,4),blur=bound(l.shapeShadowBlur,0,48,12);
   const tone=graphicTone(l.shapeShadowColor,'#242233',bound(l.shapeShadowOpacity,0,100,20)/100);
   if(l.kind==='line')target.style.filter='drop-shadow('+x+'px '+y+'px '+(blur/2)+'px '+tone+')';
   else target.style.boxShadow=x+'px '+y+'px '+blur+'px '+tone;
  }
  if(l.shapeOpacity!=null)target.style.opacity=String(bound(l.shapeOpacity,0,100,100)/100);
 }
 const triangleClip='polygon(50% 0%,100% 100%,0% 100%)';
 function drawTriangle(l){
  const outer=el('div',null,'ss-shape');outer.dataset.form='triangle';outer.style.position='relative';
  graphicLook(outer,{...l,kind:'image',shapeBorderWidth:0,shapeShadow:'none'});
  const face=el('div',null,'ss-shape-face');face.style.cssText='width:100%;height:100%';face.style.clipPath=triangleClip;
  graphicLook(face,{...l,shapeBorderWidth:0,shapeShadow:'none',shapeOpacity:100});outer.append(face);
  const width=bound(l.shapeBorderWidth,0,24,0);
  if(width&&l.shapeBorderStyle!=='none'){
   const ns='http://www.w3.org/2000/svg',svg=d.createElementNS(ns,'svg'),outline=d.createElementNS(ns,'path');
   Object.assign(svg.style,{position:'absolute',inset:'0',width:'100%',height:'100%',overflow:'visible',pointerEvents:'none'});
   svg.setAttribute('viewBox','0 0 100 100');svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true');
   outline.setAttribute('d','M50 0L100 100H0Z');
   for(const [key,value] of Object.entries({fill:'none',stroke:clean(l.shapeBorderColor,'#bdc9bd'),'stroke-width':width,'vector-effect':'non-scaling-stroke','stroke-linejoin':'round'}))outline.setAttribute(key,value);
   if(l.shapeBorderStyle==='dashed')outline.setAttribute('stroke-dasharray',width*3+' '+width*2);
   if(l.shapeBorderStyle==='dotted'){outline.setAttribute('stroke-dasharray','0 '+width*2.5);outline.setAttribute('stroke-linecap','round')}
   svg.append(outline);outer.append(svg);
  }
  if(['left','right','down','around','custom'].includes(l.shapeShadow)){
   const tone=graphicTone(l.shapeShadowColor,'#242233',bound(l.shapeShadowOpacity,0,100,20)/100);
   outer.style.filter='drop-shadow('+bound(l.shapeShadowX,-48,48,0)+'px '+bound(l.shapeShadowY,-48,48,4)+'px '+(bound(l.shapeShadowBlur,0,48,12)/2)+'px '+tone+')';
  }
  return outer;
 }
 const cssButton=(label,callback,disabled=false)=>{const b=el('button',label);b.type='button';b.disabled=disabled;b.addEventListener('click',callback);return b};
 const webURL=value=>{
  try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password?u.href:''}catch{return ''}
 };
 const imageSource=l=>{
  const asset=(p.assets||[]).find(asset=>asset.id===l.assetId),src=l.src||asset?.src||'';
  return /^data:image\/(?:png|jpeg|webp|gif);base64,[a-z0-9+/=]+$/i.test(src)||/^data:image\/svg\+xml;charset=utf-8,%3Csvg/i.test(src)?src:webURL(l.url||asset?.url);
 };
 const fonts={sans:'system-ui,sans-serif',serif:'Georgia,"Noto Serif SC","Noto Serif CJK SC","Songti SC",SimSun,serif',mono:'ui-monospace,monospace'};
 function font(wrap,l){
  const standard=fonts[l.font]||fonts.sans;
  if(l.font)apply(wrap,'--font',standard);
  if(l.weight==='normal'||l.weight==='bold')apply(wrap,'--weight',l.weight);
  if(l.italic)apply(wrap,'--style','italic');
  const url=l.font==='web'?webURL(l.fontUrl):'';
  if(!url||!d.defaultView?.FontFace||!d.fonts)return;
  const cache=d.__studioFonts||(d.__studioFonts=new Map());
  const weight=l.weight==='bold'?'700':'400', cacheKey=url+' '+weight;
  if(!cache.has(cacheKey)){
   const name='StatusWebFont'+cache.size,face=new d.defaultView.FontFace(name,'url('+JSON.stringify(url)+')',{weight});
   cache.set(cacheKey,face.load().then(f=>{d.fonts.add(f);return name},()=>null));
  }
  wrap.dataset.fontStatus='loading';
  cache.get(cacheKey).then(name=>{
   if(name)apply(wrap,'--font','"'+name+'", '+standard);
   wrap.dataset.fontStatus=name?'loaded':'fallback';
  });
 }
 node.__ssFoldObserver?.disconnect();
 node.__ssFoldObserver=null;
 function clearMusic(){
  for(const clear of node.__ssMusicDisposers||[])clear();
  node.__ssMusicDisposers=new Set();
 }
 const home=p.pages[0].id;
 const foldStore=playback.folds||new Map();
 const pageExists=id=>p.pages.some(q=>q.id===id);
 const jump=p.pageSwitch;
 let current=pageExists(initial)?initial:home;
 if(!edit&&!playback.stayOnPage&&current===home&&jump?.field&&!route.length){
  const source=p.fields.find(f=>f.id===jump.field&&['short','long','number'].includes(f.type));
  if(source){
   const value=String(data[source.id]??'').trim();
   const rules=Array.isArray(jump.rules)?jump.rules:[];
   const match=value&&rules.find(rule=>rule&&typeof rule.value==='string'&&rule.value.trim()===value&&pageExists(rule.page));
   current=match?.page||(pageExists(jump.fallback)?jump.fallback:home);
  }
 }
 function go(id){
  if(!pageExists(id)||id===current)return;
  route.push(current);if(route.length>100)route.shift();
  show(id);
 }
 function back(){
  while(route.length){
   const id=route.pop();
   if(pageExists(id)&&id!==current){show(id);return}
  }
  if(current!==home)show(home);
 }
 function show(id){
  const q=p.pages.find(x=>x.id===id)||p.pages[0];current=q.id;
  const options=[{id:'',name:q.baseName||'默认造型',layers:q.layers},...(q.looks||[])];
  const look=options.find(x=>x.id===looks.get(q.id))||options[0], layers=look.layers;
  const pageMusicId='@page-music';
  const pageMusic=q.music&&layers.some(l=>!l.hidden&&(l.musicTarget===pageMusicId&&['music-toggle','music-next'].includes(l.navAction)||l.musicNameTarget===pageMusicId&&l.musicText===true))
   ?{...q.music,id:pageMusicId,kind:'audio',audioMode:'playlist',audioSkin:'snow',audioUseArtwork:true}:null;
  const musicSource=id=>id===pageMusicId?pageMusic:layers.find(l=>l.id===id&&l.kind==='audio'&&!l.hidden);
  node.__ssFoldObserver?.disconnect();
  node.__ssFoldObserver=null;
  clearMusic();
  for(const audio of node.querySelectorAll('audio'))audio.pause();
  node.replaceChildren();node.className='ss';node.dataset.page=q.id;node.dataset.look=look.id;
  const drawnWidth=bound(q.width??p.width,260,900,390),widthMode=q.widthMode??p.widthMode;
  const fixedWidth=widthMode==='fixed'||(widthMode!=='fill'&&drawnWidth!==390);
  node.style.maxWidth=fixedWidth?drawnWidth+'px':'';
  node.dataset.canvasWidth=String(drawnWidth);node.dataset.fixedCanvas=String(fixedWidth);
  if(!edit&&options.length>1){
   const switcher=el('div',null,'ss-looks');switcher.setAttribute('role','group');switcher.setAttribute('aria-label','切换造型');
   for(const option of options){
    const control=cssButton(option.name,()=>{
     if(option.id===look.id)return;
     looks.set(q.id,option.id);show(q.id);
     [...node.querySelectorAll('.ss-looks button')].find(b=>b.dataset.lookId===option.id)?.focus({preventScroll:true});
    });
    control.dataset.lookId=option.id;control.setAttribute('aria-pressed',String(option.id===look.id));switcher.append(control);
   }
   node.append(switcher);
  }
  if(edit)node.setAttribute('data-editor','');else node.removeAttribute('data-editor');
  const base=q.baseAssetId&&imageSource({assetId:q.baseAssetId});
  const box=el('div',null,'ss-sheet'+(base||q.shape==='free'?' ss-free':''));
  if(!base&&q.shape==='card'&&['rounded','square','ellipse','pill'].includes(q.outline))box.dataset.outline=q.outline;
  if(!base&&q.shape==='card'&&!['ellipse','pill'].includes(q.outline)&&q.sheetRadius!=null)
   box.style.borderRadius=bound(q.sheetRadius,0,48,8)+'px';
  if(!q.baseAssetId&&q.shape==='card'&&['paper','grain'].includes(q.texture))box.dataset.texture=q.texture;
  if(!q.baseAssetId&&q.shape==='card'&&q.paperStyle==='white')box.dataset.paper='white';
  apply(box,'--ss-paper',clean(q.bg,'#fffaf0'));
  if(q.contentHeight){
   box.dataset.contentHeight='true';
   apply(box,'--sheet-radius',bound(q.sheetRadius,0,48,8)+'px');
   apply(box,'--sheet-border','#eceff1');
   apply(box,'--page-inset',bound(q.inset,0,48,20)+'px');
   apply(box,'--page-gap',bound(q.pageGap,0,48,12)+'px');
  }
  const stage=el('div',null,'ss-stage');stage.style.aspectRatio=drawnWidth+'/'+bound(q.height,48,2400,240);
  if(base){
   const image=el('img',null,'ss-page-base');image.alt=q.baseAlt||'';image.src=base;stage.append(image);
  }
  const stageWindow=el('div',null,'ss-stage-window');stageWindow.append(stage);
  const flow=el('div',null,'ss-flow');box.append(stageWindow,flow);
  const topLayers=layers.filter(l=>!l.parent&&(edit||!l.hidden));
  const flowOnly=topLayers.some(l=>l.flow)&&!topLayers.some(l=>!l.flow);
  const keepBaseline=!base&&q.canvasBaseline&&!q.contentHeight&&flowOnly;
  node.toggleAttribute('data-flow-baseline',!!keepBaseline);
  if(keepBaseline){
   stageWindow.hidden=true;box.dataset.flowBaseline='';
   apply(box,'--sheet-ratio',String(bound(q.height,48,2400,240)/drawnWidth));
  }
  const foldKey=JSON.stringify([q.id,look.id]),savedFold=foldStore.get(foldKey);
  const layerEls=new Map(),toggles=[],reveals=[],collapsed=new Set(savedFold),growingItems=[];
  const children=new Map();
  for(const entry of layers){const key=entry.parent||'';if(!children.has(key))children.set(key,[]);children.get(key).push(entry)}
  const musicPlayers=new Map(),musicNames=[],musicButtons=[];
  const switchGroups=new Map(),switchTargets=new Map(),customSwitches=[],tabBoxes=[];
  const tabState=node.__ssTabState||(node.__ssTabState=new Map());
  for(const area of layers)if(area.kind==='group'&&area.layout==='tabs'&&(edit||!area.hidden))
   for(const child of children.get(area.id)||[])if(edit||!child.hidden)switchTargets.set(child.id,{area,child});
  const updateSwitches=()=>{
   for(const [button,target] of customSwitches){
    const controller=switchGroups.get(target.area.id);
    if(!controller){button.disabled=true;continue}
    button.setAttribute('aria-pressed',String(controller.active()===target.child.id));
   }
  };
  let tabSerial=0;
  function put(l,at,asFlow,depth=0){
   if(depth>24||l.hidden&&!edit)return;
   const isFlow=asFlow;

   const wrap=el('div',null,isFlow?'ss-flow-item':'ss-item');
   wrap.dataset.layer=l.id;layerEls.set(l.id,wrap);
   if(l.componentAudioController){wrap.style.pointerEvents='none';if(edit)wrap.style.visibility='hidden'}
   const rotation=bound(l.rotation,-180,180,0);
   if(rotation)wrap.style.rotate=rotation+'deg';
   if(l.growFromPosition&&!isFlow&&['textbox','chat','forum','calendar','meter','audio'].includes(l.kind))growingItems.push(wrap);
   if(l.componentStyle==='neutral')wrap.dataset.componentStyle='neutral';
   // A visual offset is independent of order, grouping and the space reserved by flow.
   if(isFlow){
    wrap.style.left=bound(l.flowDX,-5000,5000,0)+'px';
    wrap.style.top=bound(l.flowDY,-5000,5000,0)+'px';
   }
   if(l.hidden){wrap.style.opacity='.35';wrap.dataset.editHidden='true'}
   if(l.flexMin)apply(wrap,'--column-min',bound(l.flexMin,100,750,300)+'px');
   if(l.basis){wrap.dataset.fixedBasis='';apply(wrap,'--item-basis',bound(l.basis,8,750,40)+'px')}
   if(l.spaceAfter)wrap.style.marginBlockEnd=bound(l.spaceAfter,0,48,0)+'px';
   if(['text','field','textbox','chat'].includes(l.kind))font(wrap,l);
   if(isFlow&&l.layoutHeight&&['shape','hot'].includes(l.kind))wrap.style.height=bound(l.layoutHeight,14,560,50)+'px';
   if(isFlow&&at===flow&&l.kind==='hot'&&l.flowButtonWidth){
    wrap.style.width='100%';wrap.style.maxWidth=bound(l.flowButtonWidth,24,900,120)+'px';wrap.style.marginInline='auto';
   }
   const flowWidth=l.kind==='textbox'?l.boxWidth:l.flowSizeWidth;
   if(isFlow&&Number(flowWidth)>0){
    wrap.dataset.widthOverride='';wrap.style.width=bound(flowWidth,12,2400,120)+'px';
    wrap.style.maxWidth='100%';
   }
   if(!isFlow){
    for(const [prop,k,min] of [['left','x',-10000],['top','y',-10000],['width','w',0],['height','h',0]])wrap.style[prop]=bound(l[k],min,10000,12)+'%';
    if(growingItems.at(-1)===wrap||l.componentPlayer&&!l.componentFixedHeight)wrap.style.height='auto';
    if(l.componentFixedHeight)wrap.dataset.componentBoxHeight='';
   }
   apply(wrap,'color',clean(l.color,'#473a30'));
   if(l.componentRadius!=null)apply(wrap,'--component-radius',bound(l.componentRadius,0,32,8)+'px');
   if(l.componentBorder)apply(wrap,'--component-border',clean(l.componentBorder,'#ebebeb'));
   apply(wrap,'--size',bound(l.size,9,52,15)+'px');
   const f=p.fields.find(f=>l.field===f.id);
   const val=f&&Object.hasOwn(data,f.id)?String(data[f.id]):'';
   const action=l.navAction??(l.kind==='hot'?'open':'');
   const isReturn=action==='previous'||action==='return-page',hasNav=isReturn||action==='open';
   const destination=action==='return-page'?l.returnTarget:l.target;
   const foldId=(action==='toggle'||(!action&&l.kind==='text'))?l.toggleTarget:'';
   const switchTarget=['show','switch-content'].includes(action)?switchTargets.get(l.switchTarget):null;
   const revealTarget=action==='show'&&!switchTarget&&layers.find(x=>x.id===l.switchTarget&&!x.hidden);
   const disabled=action==='previous'?q.id===home&&!route.some(id=>id!==q.id&&pageExists(id)):!pageExists(destination)||destination===q.id;
   const navigate=()=>action==='previous'?back():go(destination);
   const switchContent=()=>switchGroups.get(switchTarget?.area.id)?.choose(switchTarget.child.id);
   const reveal=()=>{
    collapsed.delete(revealTarget.id);
    foldStore.set(foldKey,new Set(collapsed));syncFold();
   };
   const toggle=()=>{
    if(collapsed.has(foldId))collapsed.delete(foldId);else collapsed.add(foldId);
    foldStore.set(foldKey,new Set(collapsed));syncFold();
   };
   function setTextStyle(node){
    if(Number.isFinite(l.lineHeight))node.style.lineHeight=String(bound(l.lineHeight,1,3,1.6));
    if(l.underline){
     node.style.textDecorationLine='underline';
     node.style.textDecorationStyle=['solid','double','dotted','dashed','wavy'].includes(l.underlineStyle)?l.underlineStyle:'solid';
     if(l.underlineColor)node.style.textDecorationColor=clean(l.underlineColor,'currentColor');
     if(l.underlineThick===true)node.style.textDecorationThickness='2px';
    }
   }
   function appendStyledText(host,text,runs,start,end){
    let pos=start;
    for(const run of runs){
     const from=Math.max(start,run.start),to=Math.min(end,run.end);
     if(to<=from)continue;
     if(from>pos)host.append(d.createTextNode(text.slice(pos,from)));
     host.append(el(run.kind==='sup'?'sup':'sub',text.slice(from,to),'ss-text-script'));pos=to;
    }
    if(pos<end)host.append(d.createTextNode(text.slice(pos,end)));
   }
   if(l.kind==='text'){
    const label=el(foldId&&!edit?'button':'div',l.text||'','ss-content ss-text'+(foldId&&!edit?' ss-text-toggle':''));
    setTextStyle(label);
    const value=l.text||'',runs=l.scriptSource===value?cleanScriptRuns(l.scriptRuns,value.length):[];
    if(runs.length){label.replaceChildren();appendStyledText(label,value,runs,0,value.length)}
    label.style.textAlign=['left','center','right'].includes(l.align)?l.align:'left';wrap.append(label);
    if(edit&&foldId){const tip=el('span','折叠动作','editor-action-badge');tip.title='控制「'+(layers.find(x=>x.id===foldId)?.name||'未找到的组')+'」';label.append(tip)}
    if(label.tagName==='BUTTON'){
     label.type='button';label.toggleAttribute('data-no-arrow',l.showFoldArrow===false);toggles.push([label,foldId]);
     label.addEventListener('click',toggle);
    }
   }else if(l.kind==='field'){
    if(l.showLabel&&f)wrap.append(el('div',f.name,'ss-label'));
    const styleFieldValue=node=>{
     setTextStyle(node);
     if(['left','center','right'].includes(l.align))node.style.textAlign=l.align;
     wrap.append(node);
    };
    if(f?.type==='list'){
     const ul=el('ul',null,'ss-content'+(l.checkList?' ss-checklist':''));for(const item of val.split(/[；;\n]+/).map(s=>s.trim()).filter(Boolean))ul.append(el('li',item));
     if(ul.childNodes.length)styleFieldValue(ul);else wrap.append(el('div','暂无内容','ss-empty'));
    }else if(edit&&!f)wrap.append(el('div','还没选要显示的内容 · 选中后在右侧设置','canvas-binding-hint'));
    else styleFieldValue(el('div',val||'—','ss-content'));
   }else if(l.kind==='textbox'){
    const dynamic=l.boxSource==='field'&&f&&['short','long','number','list'].includes(f.type);
    const paragraph=el('div',dynamic?val||'—':l.text||'','ss-textbox');
    if(dynamic&&f?.type==='list'){
     const entries=val.split(/[；;\n]+/).map(s=>s.trim()).filter(Boolean);
     if(entries.length){
      const list=el('ul',null,l.checkList?'ss-checklist':'');list.style.margin='0';
      for(const entry of entries)list.append(el('li',entry));
      paragraph.replaceChildren(list);
     }
    }
    if(l.align){paragraph.dataset.aligned='';apply(paragraph,'--textbox-align',['left','center','right'].includes(l.align)?l.align:'left')}
    setTextStyle(paragraph);
    const indent=bound(l.firstIndent,0,6,0),gap=bound(l.paragraphGap,0,60,0);
    const text=paragraph.textContent,runs=!dynamic&&l.scriptSource===text?cleanScriptRuns(l.scriptRuns,text.length):[];
    if((indent||gap)&&!paragraph.firstElementChild&&paragraph.textContent.trim()){
     const spans=[...text.matchAll(/\n[ \t]*\n+/g)];let from=0;
     paragraph.replaceChildren();
     for(const split of [...spans,{index:text.length,0:''}]){
      const line=el('p',null,'ss-paragraph');appendStyledText(line,text,runs,from,split.index);paragraph.append(line);
      from=split.index+split[0].length;
     }
     apply(paragraph,'--textbox-indent',indent+'em');apply(paragraph,'--textbox-paragraph-gap',gap+'px');
    }else if(runs.length&&!paragraph.firstElementChild){
     paragraph.replaceChildren();appendStyledText(paragraph,text,runs,0,text.length);
    }
    const label=dynamic?boxFixedLabel(l,f):'';
    if(label){
     const first=paragraph.firstElementChild?.classList.contains('ss-paragraph')?paragraph.firstElementChild:paragraph;
     const title=el('span',label,'ss-textbox-label'),stacked=l.titleLayout==='block';
     const distance=bound(l.titleGap,0,60,stacked?4:0);
     if(['serif','sans','mono'].includes(l.titleFont))title.style.fontFamily=fonts[l.titleFont];
     if(l.titleSize)title.style.fontSize=bound(l.titleSize,9,52,14)+'px';
     if(l.titleColor)title.style.color=clean(l.titleColor,'inherit');
     if(stacked){
      Object.assign(title.style,{display:'block',marginBottom:distance+'px',whiteSpace:'normal',textIndent:'0'});
      paragraph.prepend(title);
     }else{
      title.style.marginRight=distance+'px';
      first.prepend(title);
      if(l.titleGap==null)title.after(d.createTextNode(' '));
     }
    }
    paragraph.style.borderStyle=l.boxBorder&&['solid','dashed','dotted','double'].includes(l.boxBorderStyle)?l.boxBorderStyle:l.boxBorderStyle==='none'?'none':'solid';
    if(l.boxBorderWidth!=null)paragraph.style.borderWidth=bound(l.boxBorderWidth,0,20,1)+'px';
    if(l.boxBorder&&Number.isInteger(l.boxEdges)){
     for(const [i,side] of ['Top','Right','Bottom','Left'].entries())
      if(!(l.boxEdges&1<<i))paragraph.style['border'+side+'Style']='none';
    }
    if(!paragraph.textContent)paragraph.textContent='\u00a0';
    if(!isFlow&&!l.componentFixedHeight)wrap.style.height='auto';
    if(l.boxHeightMode==='fixed'){
     paragraph.dataset.fixed='';
     paragraph.dataset.scrollbar=l.boxScrollbar==='hidden'?'hidden':'thin';
     apply(paragraph,'--textbox-scroll-ink',clean(l.color,'#567096'));
     apply(paragraph,'--textbox-height',bound(l.boxHeight,20,2400,120)+'px');
     if(l.boxVertical==='middle'||l.boxVertical==='bottom'){
      const copy=el('div',null,'ss-textbox-copy');copy.append(...paragraph.childNodes);paragraph.append(copy);paragraph.dataset.vertical=l.boxVertical;
     }
     if(!edit)paragraph.tabIndex=0;
    }
    for(const [key,value] of [['pad',bound(l.boxPadding,0,48,10)+'px'],['radius',bound(l.boxRadius,0,48,8)+'px'],
      ['bg',l.boxFill?clean(l.boxBg,'#fffdf8'):'transparent'],['border',l.boxBorder?clean(l.boxBorderColor,'#dfd7c9'):'transparent']])
     apply(paragraph,'--textbox-'+key,value);
    wrap.append(paragraph);
   }else if(l.kind==='chat'){
    const chatRows=f?.type==='chat'?readChatRows(val):[];
    if(!chatRows.length){
     wrap.append(el('div',edit&&!f?'先在右侧选择聊天内容':'暂无聊天记录','ss-empty'));
    }else{
     const chat=el('ul',null,'ss-chat');
     if(l.chatBubbleRadius!=null)apply(chat,'--chat-bubble-radius',bound(l.chatBubbleRadius,0,32,9)+'px');
     chat.setAttribute('aria-label',f?.name||'聊天记录');chat.setAttribute('role','list');
     for(const [key,color,fallback] of [['bg',l.chatBg,'#eceee9'],['left',l.chatLeft,'#fffdf9'],['right',l.chatRight,'#d4e9c3'],['ink',l.color,'#332f2b']])apply(chat,'--chat-'+key,clean(color,fallback));
     for(const entry of chatRows){
      const right=entry.side==='right', name=String((right?l.chatRightName:l.chatLeftName)||(right?'我':'对方'));
      const line=el('li',null,'ss-chat-row');line.dataset.side=entry.side;
      if(l.chatAvatars!==false){
       const avatar=el('span',Array.from(name)[0],'ss-chat-avatar');avatar.setAttribute('aria-hidden','true');
       const src=webURL(right?l.chatRightUrl:l.chatLeftUrl);
       if(src){const img=el('img');img.alt='';img.src=src;img.loading='lazy';img.onerror=()=>{avatar.textContent=Array.from(name)[0]};avatar.replaceChildren(img)}
       line.append(avatar);
      }
      const bubble=el('div',entry.text,'ss-chat-bubble');bubble.setAttribute('role','group');bubble.setAttribute('aria-label',name);line.append(bubble);chat.append(line);
     }
     wrap.append(chat);
    }
   }else if(l.kind==='forum'){
    const posts=f?.type==='forum'?readForumPosts(val):[];
    if(!posts.length)wrap.append(el('div',edit&&!f?'先在右侧选择帖子内容':'暂无帖子','ss-empty'));
    else{
     const list=el('div',null,'ss-forum');
     for(const [key,value,fallback] of [['paper',l.forumPaper,'#fffaf6'],['accent',l.forumAccent,'#91614a'],['ink',l.color,'#382d2b']])
      apply(list,'--forum-'+key,clean(value,fallback));
     for(const post of posts){
      const details=!!(post.body||post.replies.length);
      const expandable=details&&l.forumCanExpand!==false;
      const card=el(expandable&&!edit?'details':'article',null,'ss-forum-post');
      const head=el(expandable&&!edit?'summary':'div',null,'ss-forum-header');
      head.append(el('div',post.title,'ss-forum-title'));
      if(post.summary)head.append(el('p',post.summary,'ss-forum-summary'));
      if(expandable&&!edit){
       card.open=!!l.forumStartOpen;
       const marker=el('span',null,'ss-forum-marker');marker.setAttribute('aria-hidden','true');head.append(marker);
      }
      card.append(head);
      if(details&&(!expandable||!edit||l.forumStartOpen)){
       const inside=el('div',null,'ss-forum-inside');
       if(post.body)inside.append(el('p',post.body,'ss-forum-body'));
       if(post.replies.length){
        const replies=el('ul',null,'ss-forum-replies');replies.setAttribute('aria-label','回复');replies.setAttribute('role','list');
        for(const reply of post.replies){
         const row=el('li',null,'ss-forum-reply');row.append(el('b',reply.author||'匿名'),el('p',reply.text));replies.append(row);
        }
        inside.append(replies);
       }
       card.append(inside);
      }
      list.append(card);
     }
     wrap.append(list);
    }
   }else if(l.kind==='calendar'){
    const model=readCalendar(f?.type==='calendar'?val:'');
    let choice=model.start||model.entries[0]?.date;
    if(!choice){wrap.append(el('p','暂无日期和日程','ss-empty'))}
    else{
     const cal=el('div',null,'ss-calendar');cal.setAttribute('role','group');cal.setAttribute('aria-label','日历日程');
     apply(cal,'--calendar-paper',clean(l.calPaper,'#faf8f3'));
     apply(cal,'--calendar-active',clean(l.calActive,'#e7dcc9'));
     apply(cal,'--calendar-ink',clean(l.color,'#352f2b'));
     const header=el('div',null,'ss-cal-header'), month=el('strong'), days=el('div',null,'ss-cal-week'), agenda=el('div',null,'ss-cal-events');
     days.setAttribute('role','group');days.setAttribute('aria-label','本周日期');
     const day=86400000, date=key=>new Date(key+'T00:00:00Z');
     const key=ms=>new Date(ms).toISOString().slice(0,10);
     const weekOf=k=>{const d=date(k);return d.getTime()-((d.getUTCDay()+6)%7)*day};
     let monday=weekOf(choice);
     const week=('一二三四五六日').split('');
     function redrawCalendar(focus=false){
      days.replaceChildren();agenda.replaceChildren();
      const d=date(choice);
      month.textContent=d.getUTCFullYear()+' 年 '+(d.getUTCMonth()+1)+' 月';
      for(let i=0;i<7;i++){
       const dt=new Date(monday+i*day),k=key(dt.getTime()),n=dt.getUTCDate();
       const button=cssButton('',(ev)=>{if(!edit){choice=k;redrawCalendar(ev.detail===0)}},edit);
       button.dataset.day=k;button.className='ss-cal-day';button.setAttribute('aria-label',k+' 周'+week[i]);button.setAttribute('aria-pressed',String(k===choice));
       if(model.entries.some(x=>x.date===k))button.dataset.hasEvents='';
       button.append(el('span','周'+week[i],'ss-cal-weekday'),el('span',String(n),'ss-cal-number'));days.append(button);
      }
      agenda.append(el('strong',(d.getUTCMonth()+1)+' 月 '+d.getUTCDate()+' 日'));
      const entries=model.entries.filter(x=>x.date===choice);
      if(entries.length){
       const list=el('ul');for(const item of entries)list.append(el('li',item.text));agenda.append(list);
      }else agenda.append(el('p','这天没有安排'));
      if(focus)[...days.children].find(x=>x.dataset.day===choice)?.focus({preventScroll:true});
     }
     function changeWeek(delta){
      if(edit)return;
      const next=key(date(choice).getTime()+delta*7*day);
      if(!/^\d{4}-/.test(next))return;
      choice=next;monday=weekOf(choice);redrawCalendar();
     }
     const prev=cssButton('‹',()=>changeWeek(-1),edit), next=cssButton('›',()=>changeWeek(1),edit);
     prev.className=next.className='ss-cal-control';
     prev.setAttribute('aria-label','上一周');next.setAttribute('aria-label','下一周');
     header.append(prev,month,next);cal.append(header,days,agenda);wrap.append(cal);redrawCalendar();
    }
   }else if(l.kind==='audio'){
    musicController({l,d,wrap,el,apply,clean,bound,font,webURL,playback,layers,musicPlayers,musicNames,musicButtons,node,edit,cssButton,musicPlaylistID,musicDeck});
   }else if(l.kind==='meter'){
    const num=val.trim()===''?NaN:Number(val), min=Number(f?.min??0),max=Number(f?.max??100),ok=Number.isFinite(num)&&max>min;
    const percent=ok?Math.round(Math.max(0,Math.min(100,(num-min)/(max-min)*100))):0;
    const meter=el('div',null,'ss-meter '+(['hearts','blocks'].includes(l.visual)?l.visual:''));
    const label=el('div',null,'ss-meter-label');label.append(el('span',f?.name||'还没选要显示的数值'),el('b',ok?num+' / '+max:'—'));
    const bar=el('div',null,'ss-meter-track');bar.setAttribute('role','meter');bar.setAttribute('aria-label',f?.name||'进度');bar.setAttribute('aria-valuenow',String(percent));
    apply(meter,'--fill',clean(l.color,'#ab5e50'));
    if(l.meterHeight!=null)apply(meter,'--meter-height',bound(l.meterHeight,3,30,6)+'px');
    if(l.meterInk)apply(meter,'--meter-ink',clean(l.meterInk,'#303030'));
    if(l.meterTrack)apply(meter,'--meter-track',clean(l.meterTrack,'#eeeef0'));
    if(l.meterInk)apply(meter,'--meter-label-size',bound(l.size,10,28,12)+'px');
    if(l.visual==='hearts'){const hearts=Math.round(percent/10);bar.textContent='♥'.repeat(hearts)+'♡'.repeat(10-hearts)}
    else{const fill=el('div',null,'ss-meter-fill');fill.style.width=percent+'%';bar.append(fill)}
    if(l.showLabel!==false)meter.append(label);meter.append(bar);wrap.append(meter);
   }else if(l.kind==='shape'){
    if(l.form==='triangle')wrap.append(drawTriangle(l));
    else{
     const shape=el('div',null,'ss-shape');graphicLook(shape,l);
     shape.style.borderRadius=l.form==='ellipse'?'50%':l.form==='stamp'?'8px 22px 12px 28px':bound(l.shapeRadius??(l.form==='square'?0:8),0,48,8)+'px';wrap.append(shape);
    }
   }else if(l.kind==='line'){
    apply(wrap,'--stroke',bound(l.stroke,1,24,2)+'px');const line=el('div',null,'ss-line');graphicLook(line,l);wrap.append(line);
   }else if(l.kind==='group'){
    const layout=['row','column','wrap','tabs'].includes(l.layout)?l.layout:'free';
    const group=el('div',null,'ss-group '+(layout==='free'?'ss-free-group':'ss-stack ss-'+(layout==='tabs'?'column ss-inset-tabs':layout)));
    if(l.growFromPosition&&layout!=='free'&&layout!=='tabs'&&!isFlow){
     wrap.style.height='auto';growingItems.push(wrap);
    }
    apply(group,'--group-gap',bound(l.gap,0,64,12)+'px');
    const selector=p.fields.find(f=>f.id===l.appearanceSource&&['short','long'].includes(f.type));
    const appearanceValue=selector&&Object.hasOwn(data,selector.id)?String(data[selector.id]??'').trim():'';
    const rule=appearanceValue&&Array.isArray(l.appearanceRules)?l.appearanceRules.find(r=>typeof r?.value==='string'&&r.value.trim()===appearanceValue):null;
    const groupBg=clean(rule?.bg,clean(l.groupBg,''));
    if(groupBg)group.style.backgroundColor=groupBg;
    group.style.padding=bound(l.padding,0,48,0)+'px';
    group.style.borderRadius=bound(l.radius,0,48,0)+'px';
    if(l.groupBorder)group.style.border='1px solid #e6e9eb';
    if(rule?.edge==='plain')group.style.border='0';
    else if(rule?.edge==='solid')group.style.border='1px solid #a49b87';
    else if(rule?.edge==='ticket'){
     group.style.border='1px dashed #b9a98c';
     group.style.borderInline='3px dotted #a5987d';
     group.style.borderRadius='2px';
    }
    if(l.groupShadow)group.style.boxShadow='0 3px 10px #0000000d';
    if(layout==='free'&&isFlow)group.style.aspectRatio=bound(l.groupWidth,10,900,390)+'/'+bound(l.groupHeight,1,1100,120);
    if(layout==='tabs'){
     if(!isFlow)wrap.style.height='auto';
     tabBoxes.push(group);
     const panes=(children.get(l.id)||[]).filter(child=>edit||!child.hidden);
     const key=JSON.stringify([q.id,look.id,l.id]),getName=child=>(typeof child.tabName==='string'?child.tabName.trim():'')||child.name||'未命名内容';
     const stored=tabState.get(key),valid=id=>panes.some(child=>child.id===id);
     let current=valid(stored)?stored:valid(l.defaultTab)?l.defaultTab:panes[0]?.id;
     const strip=el('div',null,'ss-tab-strip'),showStrip=l.showTabBar!==false;
     if(!edit){strip.setAttribute('role','tablist');strip.setAttribute('aria-label',l.name||'内容切换')}
     if(showStrip&&panes.length)group.append(strip);
     const rendered=[],prefix='ss-tab-'+(node.id||'card')+'-'+(++tabSerial);
     function setCurrent(id,moveFocus=false){
      if(edit||!valid(id))return;
      current=id;tabState.set(key,id);
      for(const item of rendered){
       const active=item.child.id===id;
       item.panel.hidden=!active;
       item.button.setAttribute('aria-selected',String(active));item.button.tabIndex=active?0:-1;
       if(active&&moveFocus)item.button.focus({preventScroll:true});
      }
      updateSwitches();fitFoldedStage();
     }
     panes.forEach((child,i)=>{
      const name=getName(child),icon=typeof child.tabIcon==='string'?child.tabIcon.trim():'';
      const panel=el('div',null,'ss-tab-panel'),button=cssButton(icon||name,()=>setCurrent(child.id));
      if(edit){
       button.disabled=true;panel.append(el('div',name,'ss-tab-caption'));
      }else{
       button.id=prefix+'-button-'+i;panel.id=prefix+'-panel-'+i;
       if(showStrip){
        button.setAttribute('role','tab');button.setAttribute('aria-controls',panel.id);button.setAttribute('aria-label',name);
        panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby',button.id);
       }else{panel.setAttribute('role','region');panel.setAttribute('aria-label',name)}
       button.setAttribute('aria-selected',String(child.id===current));button.tabIndex=child.id===current?0:-1;
       panel.hidden=child.id!==current;
       button.addEventListener('keydown',ev=>{
        const next={ArrowLeft:(i+panes.length-1)%panes.length,ArrowRight:(i+1)%panes.length,Home:0,End:panes.length-1}[ev.key];
        if(next==null)return;ev.preventDefault();setCurrent(panes[next].id,true);
       });
      }
      if(showStrip)strip.append(button);
      put(child,panel,true,depth+1);group.append(panel);rendered.push({child,button,panel});
     });
     if(edit&&!panes.length)group.append(el('p','把要切换的内容拖入这个组合。','ss-tab-caption'));
     if(!edit)switchGroups.set(l.id,{choose:setCurrent,active:()=>current});
    }else for(const child of children.get(l.id)||[])put(child,group,layout!=='free',depth+1);
    wrap.append(group);
   }else if(l.kind==='image'){
    const img=el('img');img.alt=String(l.alt||'');
    const src=imageSource(l);if(src)img.src=src;
    if(isFlow&&l.imageHeight)img.style.height=bound(l.imageHeight,12,560,120)+'px';
    img.style.objectFit=l.fit==='cover'?'cover':'contain';
    img.style.borderRadius=l.mask==='circle'?'50%':bound(l.shapeRadius??(l.mask==='rounded'?8:0),0,48,0)+'px';
    if(l.imageWidth){img.style.maxWidth=bound(l.imageWidth,12,550,40)+'px';if(l.mask==='circle')img.style.aspectRatio='1';}
    img.loading=edit?'eager':'lazy';graphicLook(img,l);
    wrap.append(img);
   }else if(l.kind==='hot'&&l.areaOnly===true){
    const button=cssButton('',foldId?toggle:switchTarget?switchContent:revealTarget?reveal:navigate,!(foldId||switchTarget||revealTarget||hasNav&&!disabled));
    button.className='ss-hot-area';button.tabIndex=edit?-1:0;
    button.setAttribute('aria-label',l.actionLabel||(switchTarget?'显示 · '+(switchTarget.child.tabName||switchTarget.child.name):revealTarget?'显示 · '+revealTarget.name:foldId?'展开／收起 · '+(layers.find(x=>x.id===foldId)?.name||l.name):'打开 · '+(p.pages.find(x=>x.id===destination)?.name||'目标页面')));
    if(!edit&&foldId)toggles.push([button,foldId]);
    if(!edit&&switchTarget)customSwitches.push([button,switchTarget]);
    if(!edit&&revealTarget)reveals.push([button,revealTarget.id]);
    if(l.areaShape==='ellipse')button.style.clipPath='ellipse(50% 50%)';
    wrap.append(button);
   }else if(l.kind==='hot'){
    const label=l.label||(isReturn?'返回':'打开页面');
    const src=['image','image-text'].includes(l.hotStyle)?imageSource(l):'';
    const style=l.invisible?'ss-hot-invisible':l.hotStyle==='dot'?'ss-hot-dot':l.hotStyle==='text'?'ss-hot-text':src?(l.hotStyle==='image-text'?'ss-hot-image-text':'ss-hot-image'):'';
    const button=cssButton(style==='ss-hot-dot'||style==='ss-hot-image'?'':label,foldId?toggle:switchTarget?switchContent:revealTarget?reveal:navigate,foldId||switchTarget||revealTarget?false:disabled||!hasNav);
    if(foldId&&!edit)toggles.push([button,foldId]);
    if(switchTarget&&!edit)customSwitches.push([button,switchTarget]);
    if(revealTarget&&!edit)reveals.push([button,revealTarget.id]);
    if(['ss-hot-image','ss-hot-image-text'].includes(style)){const img=el('img');img.alt='';img.src=src;button.prepend(img)}
    button.className='ss-hot'+(style?' '+style:'');button.tabIndex=edit?-1:0;
    if(style==='ss-hot-dot'){
     const tip=el('span',label,'ss-hot-tip');tip.setAttribute('aria-hidden','true');button.append(tip);
    }
    button.setAttribute('aria-label',label);wrap.append(button);
   }
   const musicTarget=musicSource(l.musicTarget);
   const musicNameTarget=musicSource(l.musicNameTarget);
   if(musicNameTarget&&l.musicText===true&&['text','textbox'].includes(l.kind)){
    const label=wrap.querySelector('.ss-text,.ss-textbox');
    if(label)musicNames.push({id:musicNameTarget.id,label,fallback:label.textContent});
   }
   if(musicTarget&&['music-toggle','music-next'].includes(action)&&['text','textbox','image','shape'].includes(l.kind)){
    if(edit){const tip=el('span',action==='music-toggle'?'播放／暂停':'随机换一首','editor-action-badge');wrap.append(tip)}
    else{
     wrap.classList.add('ss-clickable');
     const button=cssButton('',()=>void musicPlayers.get(musicTarget.id)?.handle(action));
     button.className='ss-asset-action';
     if((l.kind==='shape'&&l.form==='ellipse')||(l.kind==='image'&&l.mask==='circle'))button.style.clipPath='ellipse(50% 50%)';
     else if(l.kind==='shape'&&l.form==='triangle')button.style.clipPath=triangleClip;
     button.setAttribute('aria-label',action==='music-toggle'?'播放':'随机换一首');
     musicButtons.push({id:musicTarget.id,action,button});
     wrap.append(button);
    }
   }
   const overlayFold=l.kind!=='text'&&foldId;
   if(l.kind!=='hot'&&((hasNav&&!disabled)||overlayFold||switchTarget||revealTarget)){
    if(edit){
     const tip=el('span',overlayFold?'折叠动作':switchTarget||revealTarget?'显示素材':action==='open'?'打开页面':'返回','editor-action-badge');
     tip.title=overlayFold?(layers.find(x=>x.id===foldId)?.name||'未找到的素材'):switchTarget?(switchTarget.child.tabName||switchTarget.child.name):revealTarget?revealTarget.name:(p.pages.find(x=>x.id===destination)?.name||'返回进入前的页面');
     tip.style.position='absolute';tip.style.insetInlineStart='0';tip.style.insetBlockStart='0';tip.style.pointerEvents='none';
     if(isFlow)wrap.style.position='relative';
     wrap.append(tip);
    }else{
     wrap.classList.add('ss-clickable');
     const button=cssButton('',overlayFold?toggle:switchTarget?switchContent:revealTarget?reveal:navigate);button.className='ss-asset-action';
     if(action==='open'&&!disabled&&l.hideLinkedArtwork){
      wrap.classList.add('ss-action-only');
      if((l.kind==='shape'&&l.form==='ellipse')||(l.kind==='image'&&l.mask==='circle'))button.style.clipPath='ellipse(50% 50%)';
     else if(l.kind==='shape'&&l.form==='triangle')button.style.clipPath=triangleClip;
     }
     button.setAttribute('aria-label',l.actionLabel||(overlayFold?'展开／收起 · '+(layers.find(x=>x.id===foldId)?.name||l.name):switchTarget?'显示 · '+(switchTarget.child.tabName||switchTarget.child.name):revealTarget?'显示 · '+revealTarget.name:(action==='open'?'打开 · ':'返回 · ')+l.name));
     if(overlayFold)toggles.push([button,foldId]);
     if(switchTarget)customSwitches.push([button,switchTarget]);
     if(revealTarget)reveals.push([button,revealTarget.id]);
     wrap.append(button);
    }
   }
   // A passive outline is decoration, not an invisible hit box over other controls.
   if(!edit&&(l.kind==='line'||l.kind==='shape'&&(l.shapeFill==='none'||
    bound(l.shapeFillOpacity,0,100,100)===0||bound(l.shapeOpacity,0,100,100)===0))&&
    !wrap.querySelector(':scope > button'))wrap.style.pointerEvents='none';
   at.append(wrap);
   if(edit&&onPick)onPick(wrap,l,isFlow);
  }
  const endButtons=[];
  for(const l of children.get('')||[]){
   if(l.kind==='hot'&&l.flow&&l.followBody)endButtons.push(l);
   else put(l,l.flow?flow:stage,!!l.flow);
  }
  for(const l of endButtons)put(l,flow,true);
  if(!edit&&!savedFold){
   for(const [,id] of toggles){if(layers.find(x=>x.id===id)?.startClosed)collapsed.add(id)}
   for(const [button,id] of reveals){const target=layerEls.get(id);if(target&&!target.contains(button))collapsed.add(id)}
  }
  function fitFoldedStage(){
   // Keep the stage itself at its expanded size so percentage positions don't jump.
   // The surrounding window gives back only the empty space after visible layers.
   const compact=!edit&&q.shape!=='free'&&toggles.some(([b,id])=>!b.disabled&&collapsed.has(id));
   stageWindow.toggleAttribute('data-compact',compact);
   const base=stage.getBoundingClientRect();
   let extraBottom=0;
   for(const group of tabBoxes)if(stage.contains(group)&&group.getClientRects().length){
    extraBottom=Math.max(extraBottom,group.getBoundingClientRect().bottom-base.top);
   }
   const scale=base.height>0&&stage.offsetHeight?base.height/stage.offsetHeight:1;
   for(const item of growingItems)if(stage.contains(item)&&item.getClientRects().length){
    extraBottom=Math.max(extraBottom,item.getBoundingClientRect().bottom-base.top+8*scale);
   }
   if(!compact){
    if(extraBottom>base.height+.5)stageWindow.style.height=Math.ceil(extraBottom/scale)+'px';
    else stageWindow.style.removeProperty('height');
    return;
   }
   let bottom=0;
   for(const item of stage.children){
    if(item.hidden)continue;
    const itemContent=item.firstElementChild;
    // Text frames often reserve many pixels for editing; keep only the actual text.
    const visible=itemContent?.classList.contains('ss-text')?itemContent:item;
    bottom=Math.max(bottom,visible.getBoundingClientRect().bottom-base.top);
   }
   stageWindow.style.height=(bottom>0?Math.ceil(Math.max(extraBottom,Math.min(base.height,bottom+10))/scale):0)+'px';
  }
  function syncFold(){
   for(const [b,id] of [...toggles,...reveals]){
    const target=layerEls.get(id);
    if(!target||target.contains(b)){b.disabled=true;continue}
    target.hidden=collapsed.has(id);b.setAttribute('aria-expanded',String(!target.hidden));
   }
   fitFoldedStage();
  }
  node.append(box);
  if(!edit&&pageMusic){const host=el('div',null,'ss-music-engine');put(pageMusic,host,true);node.append(host)}
  for(const player of musicPlayers.values())player.sync();
  playback.onMusicPlayers?.(musicPlayers);
  syncFold();
  updateSwitches();
  if((!edit&&q.shape!=='free'&&toggles.length||tabBoxes.length||growingItems.length)&&d.defaultView?.ResizeObserver){
   node.__ssFoldObserver=new d.defaultView.ResizeObserver(fitFoldedStage);
   node.__ssFoldObserver.observe(stage);
   for(const group of tabBoxes)node.__ssFoldObserver.observe(group);
   for(const item of growingItems)node.__ssFoldObserver.observe(item);
  }
  const shared=p.sharedDock;
  const items=Array.isArray(shared?.items)?shared.items.filter(item=>item&&pageExists(item.page)):[];
  if(items.some(item=>item.page===q.id)){
   const dock=el('nav',null,'ss-shared-dock');dock.setAttribute('aria-label','共用导航');
   dock.dataset.position=shared.position==='top'?'top':'bottom';
   dock.dataset.layout=shared.layout==='compact'?'compact':'fill';
   apply(dock,'--dock-gap',bound(shared.gap??5,0,24,5)+'px');
   apply(dock,'--dock-radius',bound(shared.radius??7,0,24,7)+'px');
   apply(dock,'--dock-bg',clean(shared.bg,'#eee8de'));
   apply(dock,'--dock-active',clean(shared.active,'#fefbf3'));
   apply(dock,'--dock-ink',clean(shared.ink,'#312e2b'));
   for(const item of items){
    const target=p.pages.find(x=>x.id===item.page);
    const title=typeof item.label==='string'?item.label.trim().slice(0,40):'';
    const tab=cssButton(title||target.name,(ev)=>{
     if(edit)return;
     go(item.page);
     if(ev.detail===0)node.querySelector('.ss-dock-item[aria-current=page]')?.focus({preventScroll:true});
    });
    tab.className='ss-dock-item';tab.tabIndex=edit?-1:0;tab.title=target.name;
    if(title&&title!==target.name)tab.setAttribute('aria-label',target.name);
    if(q.id===item.page)tab.setAttribute('aria-current','page');
    dock.append(tab);
   }
   if(pageExists(shared.closePage)&&shared.closePage!==q.id){
    const close=cssButton('收起',()=>{if(!edit){route.length=0;show(shared.closePage)}});
    close.className='ss-dock-item ss-dock-close';close.tabIndex=edit?-1:0;close.title='收起到 '+p.pages.find(x=>x.id===shared.closePage).name;
    dock.append(close);
   }
   if(dock.dataset.position==='top')node.insertBefore(dock,box);else node.append(dock);
  }else if(!edit&&p.pages.length>1&&p.showPageNav!==false){
   const nav=el('div',null,'ss-page-nav'), subs=p.pages.slice(1), i=subs.findIndex(x=>x.id===q.id);
   if(i<0)nav.append(cssButton('开始翻页 ›',()=>go(subs[0].id)));
   else{
    nav.append(cssButton('首页',()=>{route.length=0;show(home)}),cssButton('‹ 上一页',()=>go(subs[i-1]?.id||home),i===0),
      el('span',(i+1)+' / '+subs.length),cssButton('下一页 ›',()=>go(subs[i+1]?.id||home),i===subs.length-1));
   }
   node.append(nav);
  }
 }
 show(current);
}
return {renderCard,css:"\n.ss,.ss *{box-sizing:border-box}.ss{--ss-ink:#332c25;--ss-paper:#fffaf0;font:14px/1.55 \"Noto Sans SC\",system-ui,sans-serif;color:var(--ss-ink);width:100%;max-width:760px;margin:0 auto;text-align:left}.ss button{font:inherit;cursor:pointer}.ss [hidden]{display:none!important}.ss-sheet{border:1px solid var(--sheet-border,#ded3bd);border-radius:var(--sheet-radius,18px);overflow:hidden;background:var(--ss-paper);box-shadow:0 10px 22px #3d32261c}.ss-free{border:0;box-shadow:none;background:transparent}.ss-stage{position:relative;isolation:isolate;width:100%;container-type:inline-size}.ss-item{position:absolute;min-width:0;overflow:visible}.ss-item>img{width:100%;height:100%;object-fit:contain;display:block;pointer-events:none}.ss-content{overflow-wrap:anywhere;white-space:pre-wrap}.ss-item .ss-content{font-size:var(--size,14px);line-height:1.32}.ss-item .ss-text{font-weight:650}.ss-shape{width:100%;height:100%}.ss-hot{width:100%;height:100%;border:1px dashed #a9653980;border-radius:100px;background:#fff8e6d4;color:#693d2c;display:grid;place-items:center;text-align:center;font-size:12px!important;line-height:1.05!important;padding:2px!important}.ss-hot:hover,.ss-hot:focus-visible{background:#f8e4bb;border-color:#955635}.ss-hot.ss-hot-invisible{background:transparent;border-color:transparent;color:transparent}.ss-hot.ss-hot-dot,.ss-hot.ss-hot-text{position:relative;background:transparent;border:0;color:inherit;box-shadow:none}.ss-hot.ss-hot-dot{border-radius:50%}.ss-hot.ss-hot-dot::before{content:'';width:7px;height:7px;border-radius:50%;background:currentColor;box-shadow:0 0 0 3px #332d2533}.ss-hot.ss-hot-dot:hover::before,.ss-hot.ss-hot-dot:focus-visible::before{box-shadow:0 0 0 5px #332d2533}.ss-hot-dot .ss-hot-tip{display:none;position:absolute;bottom:calc(100% + 4px);left:50%;transform:translateX(-50%);background:#fbf9f4;border:1px solid #332d2533;border-radius:6px;padding:5px 8px;white-space:nowrap;z-index:2;pointer-events:none}.ss-hot-dot:hover .ss-hot-tip,.ss-hot-dot:focus-visible .ss-hot-tip{display:block}.ss-hot.ss-hot-text{border-radius:0}.ss-hot.ss-hot-text:hover,.ss-hot.ss-hot-text:focus-visible{text-decoration:underline;text-underline-offset:3px}.ss[data-editor] .ss-hot.ss-hot-dot,.ss[data-editor] .ss-hot.ss-hot-text{outline:1px dashed #ab7c5480;outline-offset:-1px}.ss-hot.ss-hot-invisible:focus-visible,.ss[data-editor] .ss-hot.ss-hot-invisible{border-color:#a96539;background:#f0d3ab40;color:#693d2c}.ss[data-editor] .ss-item{cursor:grab;touch-action:none}.ss[data-editor] .ss-hot{pointer-events:none}.ss-flow{display:grid;gap:var(--page-gap,14px);padding:var(--page-inset,6px 20px 18px)}.ss-flow:empty{display:none}.ss-flow .ss-content{font-size:var(--size,14px);line-height:1.72}.ss-flow .ss-flow-item{min-width:0}.ss[data-editor] .ss-flow-item{cursor:grab;touch-action:none}.ss-label{color:#76543a;font-size:12px;font-weight:700;letter-spacing:.08em;margin-bottom:4px}.ss-flow ul{margin:0;padding-left:1.3em}.ss-meter{min-width:0;display:grid;gap:4px}.ss-meter-label{display:flex;justify-content:space-between;gap:6px;font-size:var(--meter-label-size,12px);color:var(--meter-ink,inherit)}.ss-meter-track{height:var(--meter-height,10px);background:var(--meter-track,#e5dcc8);border-radius:var(--component-radius,20px);overflow:hidden}.ss-meter-fill{height:100%;border-radius:inherit;background:var(--fill,#a7614c)}.ss-meter.blocks .ss-meter-fill{background:repeating-linear-gradient(90deg,var(--fill,#a7614c) 0 11px,transparent 11px 14px)}.ss-meter.hearts .ss-meter-track{border-radius:0;height:auto;background:transparent;color:var(--fill,#a7614c);letter-spacing:2px;line-height:1.15}.ss-page-nav{display:flex;align-items:center;justify-content:center;gap:10px;padding:9px 8px;font-size:12px}.ss-page-nav button{min-width:36px;min-height:32px;padding:4px 9px;color:#493c31;background:#fffaf0;border:1px solid #d9c9b5;border-radius:999px}.ss-page-nav button:disabled{opacity:.4;cursor:default}.ss-page-nav button:hover:not(:disabled){background:#f1e8d8}.ss-looks{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin:0 0 8px}.ss-looks button{padding:3px 9px;border:1px solid #dbdad0;border-radius:8px;background:#fffaf0;color:#35493b}.ss-looks button[aria-pressed=true]{background:#e4ecdf;border-color:#849782;font-weight:700}.ss-empty{color:#847666;font-size:.9em}\n.ss-stack{display:flex;min-width:0;gap:var(--group-gap,12px);flex-direction:column}.ss-row{flex-direction:row}.ss-wrap{flex-direction:row;flex-wrap:wrap}.ss-stack>.ss-flow-item{min-width:0}.ss-row>.ss-flow-item{flex:1 1 0}.ss-row>.ss-flow-item[data-fixed-basis]{flex:0 0 var(--item-basis);max-width:100%}.ss-wrap>.ss-flow-item{flex:1 1 min(100%,var(--column-min,300px))}.ss-group{position:relative;min-width:0}.ss-item>.ss-free-group{height:100%}.ss-flow>.ss-flow-item:has(>.ss-line){min-height:0}.ss-group .ss-flow-item>img,.ss-flow-item>img{display:block;width:100%;max-width:100%}.ss-line{display:block;width:100%;height:var(--stroke,1px);background:currentColor}.ss-sheet[data-content-height]>.ss-stage-window:has(>.ss-stage:empty),.ss-flow:not(:has(> :not([hidden]))){display:none}.ss-stage-window[data-compact]{overflow:hidden;overflow:clip}.ss-text-toggle{display:flex;width:100%;align-items:center;justify-content:space-between;gap:8px;appearance:none;background:none;border:0;border-radius:0;padding:0;text-align:inherit;color:inherit;font:inherit}.ss-text-toggle::after{content:'⌄';color:#888}.ss-text-toggle[aria-expanded=true]::after{content:'⌃'}.ss-text-toggle[data-no-arrow]::after{content:none}.ss[data-editor] .ss-text-toggle{pointer-events:none}.ss[data-editor] .ss-group:empty{height:32px;border:1px dashed #9aac98}.ss-checklist{list-style:none;padding:0!important}.ss-checklist li{display:flex;gap:8px;align-items:baseline}.ss-checklist li::before{content:'';display:inline-block;flex:0 0 10px;height:10px;border:1px solid #c4cad2;border-radius:2px}.ss-flow-item,.ss-item{font-family:var(--font,inherit)}.ss-content{font-weight:var(--weight,inherit);font-style:var(--style,normal)}.ss-item .ss-text{font-weight:var(--weight,650)}\n.ss-flow-item{position:relative}.ss-flow-item[data-width-override]{max-width:100%;flex:0 0 auto}\n.ss button.ss-asset-action{position:absolute;inset:0;width:100%;height:100%;padding:0;background:transparent;border:0;border-radius:inherit;cursor:pointer}\n.ss .ss-action-only > :not(.ss-asset-action){visibility:hidden;pointer-events:none}\n.ss button.ss-hot-area{width:100%;height:100%;border:0;border-radius:0;padding:0;background:transparent;display:block}\n.ss button.ss-hot-area:focus-visible{outline:0;box-shadow:inset 0 0 0 2px #826ab4}\n.ss[data-editor] button.ss-hot-area{pointer-events:none;border:1px dashed #8a72bb;background:#dbcffa5c}\n.ss-clickable > .ss-group :is(.ss-hot,.ss-text-toggle){position:relative;z-index:1}\n.ss-clickable > .ss-group .ss-asset-action{z-index:1}\n.ss-tab-strip{display:flex;flex-wrap:wrap;gap:6px;border-bottom:1px dashed #c8d0c6;padding-bottom:7px}\n.ss .ss-tab{flex:1 1 auto;min-height:30px;padding:4px 8px;border:1px solid transparent;border-radius:7px;background:transparent;color:inherit;line-height:1.2}\n.ss .ss-tab:is(:hover,:focus-visible){background:#f1f4eb}\n.ss .ss-tab[aria-selected=true]{background:#e6eedf;border-color:#a8b89f;color:#304c3c}\n.ss-tab-panel{min-width:0}.ss-tab-caption{font:11px/1.4 system-ui,sans-serif;color:#55654e;margin-bottom:4px}\n.ss[data-editor] .ss-tab-panel{border:1px dashed #c4d1be;border-radius:6px;padding:5px}\n.ss-chat{margin:0;padding:10px;list-style:none;display:grid;gap:9px;border-radius:var(--component-radius,10px);background:var(--chat-bg,#eceee9);font-family:var(--font,inherit);font-weight:var(--weight,400);font-style:var(--style,normal);font-size:var(--size,14px);line-height:1.48;color:var(--chat-ink,#332f2b)}\n.ss-chat-row{display:flex;align-items:flex-start;gap:7px;min-width:0}\n.ss-chat-row[data-side=right]{flex-direction:row-reverse}\n.ss-chat-bubble{max-width:82%;padding:5px 9px;border-radius:var(--chat-bubble-radius,9px);white-space:pre-wrap;overflow-wrap:anywhere;background:var(--chat-left,#fffdf9)}\n.ss-chat-row[data-side=right] .ss-chat-bubble{background:var(--chat-right,#d4e9c3)}\n.ss-chat-avatar{flex:0 0 26px;height:26px;display:grid;place-items:center;border-radius:7px;background:#dde0d6;color:#353b34;font:600 12px/1 system-ui,sans-serif;overflow:hidden}\n.ss-chat-avatar img{width:100%;height:100%;object-fit:cover}\n.ss[data-flow-baseline]{container-type:inline-size}\n.ss-sheet[data-flow-baseline]{min-height:calc(100cqw * var(--sheet-ratio))}\n.ss-sheet[data-outline=rounded]{border-radius:18px}\n.ss-sheet[data-outline=square]{border-radius:0}\n.ss-sheet[data-outline=ellipse]{border-radius:50%}\n.ss-sheet[data-outline=pill]{border-radius:999px}\n.ss-sheet[data-paper=white]{border-color:#f0f0f0;box-shadow:0 4px 20px #0000000f}\n.ss-sheet[data-paper=white]:is([data-outline=rounded],:not([data-outline])){border-radius:var(--sheet-radius,8px)}\n.ss-sheet[data-texture=paper]{background-image:url(\"data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20width=%22104%22%20height=%2296%22%20viewBox=%220%200%20104%2096%22%3E%3Cpath%20d=%22M57.1%2083.7l1.7%20-0.2M76.7%2010.4l4.0%200.5M74.3%2052.8l1.2%200.5M67.4%2079.2l4.2%20-0.3M22.0%2042.6l1.6%20-0.5M50.4%2089.1l1.2%20-0.2M0.5%2051.7l2.7%20-0.4M36.0%2074.7l1.7%200.1M40.7%2063.4l4.1%200.7M63.3%2044.4l3.2%200.4M56.2%2077.1l3.6%200.6M42.2%2073.5l2.6%200.3M42.8%2059.4l2.3%200.7M1.9%2073.3l2.9%200.3M39.7%2085.4l4.1%20-0.2M76.2%2091.9l4.0%200.4M62.8%2031.9l1.6%20-0.4M91.0%2067.6l4.3%20-0.6M31.6%2045.6l2.9%200.7M52.9%2089.6l3.7%20-0.2M43.5%2038.4l1.5%200.2M50.9%2015.0l3.7%20-0.3M39.3%2047.9l2.0%20-0.7M87.2%2067.5l2.9%20-0.4M9.5%2052.7l3.1%200.0M18.9%2095.9l4.2%20-0.5M63.1%2061.7l1.3%20-0.1M47.6%200.4l1.3%200.1M81.7%2071.0l3.5%20-0.7M23.0%2074.4l1.9%20-0.2M41.9%2069.9l3.4%20-0.4M77.7%205.1l1.1%20-0.1M3.1%2087.8l2.4%200.3M64.8%2024.0l1.7%200.4M100.5%2046.7l1.4%200.2M85.5%2019.4l1.1%200.5M18.2%2093.2l1.5%20-0.8M64.4%2015.7l1.3%200.3M91.3%2077.6l4.3%200.1M45.7%2092.6l1.7%20-0.7M45.5%2030.5l1.9%200.4M14.2%2091.1l2.7%20-0.3M53.1%2024.3l4.2%200.1M1.5%2029.0l3.5%200.4M91.4%2016.3l1.3%200.4M79.7%2039.7l3.2%200.6M102.1%2019.3l2.9%200.4M22.6%2054.2l4.3%200.1M12.4%2094.2l2.7%200.4M45.9%2086.5l1.3%20-0.4M64.7%2087.8l1.2%20-0.8M28.6%2042.8l4.3%20-0.4M54.9%2082.5l1.9%200.2M24.3%2085.4l4.3%20-0.1M88.9%2094.7l2.4%200.3M95.3%2025.1l4.2%20-0.1M86.8%2062.5l3.2%20-0.6M12.6%2018.1l2.8%20-0.6M6.8%2024.0l2.0%200.8M62.4%202.7l3.8%200.3M43.0%2078.8l3.7%20-0.1M57.6%2067.1l3.8%20-0.0M45.0%2057.6l3.9%20-0.6M13.6%2068.3l1.2%20-0.1M9.1%2025.6l3.4%200.0M6.4%2076.8l2.5%20-0.8M88.4%2063.2l3.7%20-0.1M82.5%2064.8l4.1%20-0.4M38.8%206.8l3.6%200.1M11.5%2078.0l3.2%20-0.6M49.9%2032.1l1.5%200.1M102.0%2057.3l3.0%20-0.6M66.2%2071.7l2.9%20-0.7M77.9%2011.6l3.6%20-0.2M94.6%2017.3l2.2%200.4M4.5%2079.4l2.9%200.6M81.8%2073.0l3.3%200.5M19.4%2081.6l3.4%20-0.7M102.8%2011.8l2.1%20-0.6M61.6%2094.0l3.9%200.4M18.6%2039.8l3.8%200.7M101.7%2094.2l2.0%20-0.7M20.9%2031.1l3.0%200.7%22%20fill=%22none%22%20stroke=%22%238a6b50%22%20stroke-width=%220.55%22%20stroke-opacity=%220.2%22%20stroke-linecap=%22round%22/%3E%3Cpath%20d=%22M99.1%2071.1l6.7%20-0.5M15.8%206.2l7.7%200.6M6.3%2076.0l2.4%200.5M2.0%2012.6l3.7%200.6M40.7%2034.5l6.1%20-0.8M76.4%2020.2l2.7%200.3M51.1%208.7l3.9%20-0.2M31.0%2035.8l3.4%200.3M52.3%2057.2l5.0%20-0.8M18.6%2053.5l5.8%20-0.4M47.3%200.6l7.5%20-0.0M78.6%2018.8l3.6%200.5M55.6%200.4l7.3%20-0.1M58.4%2090.1l4.1%200.4M102.3%208.9l5.4%200.6M12.5%2017.7l7.3%200.8M8.7%2026.4l3.0%20-0.1M20.9%206.5l3.7%20-0.5M35.2%2087.6l1.5%20-0.2M32.4%2044.3l4.4%200.5M11.7%2092.1l7.1%20-0.2M53.3%2087.5l2.6%200.1M20.4%2019.3l3.6%200.7M22.8%2095.8l5.1%200.4M56.8%2053.3l2.6%200.6M2.0%2061.4l4.1%200.1M35.1%2076.1l2.4%20-0.4M58.3%2023.2l8.1%20-0.2M82.9%207.5l5.8%200.4M69.3%2068.4l5.2%200.2M94.3%2032.8l4.7%20-0.5M79.6%2084.7l2.8%200.8M5.5%2046.4l5.6%200.6M33.4%2088.3l7.4%20-0.7M65.7%2028.8l1.7%200.5M98.7%2090.5l1.7%20-0.8M28.9%2031.4l1.1%200.2M38.2%2038.8l3.2%200.1M10.5%2061.7l5.6%200.6M88.7%2025.2l6.2%200.1M72.9%2060.0l7.1%20-0.6M71.4%2026.5l6.1%20-0.5M37.9%2018.7l6.2%20-0.2M13.3%2048.0l1.7%200.2M44.6%2028.2l6.0%200.1M19.4%2075.1l2.1%20-0.4M51.1%2068.8l3.4%20-0.6M80.7%2041.8l5.5%200.2%22%20fill=%22none%22%20stroke=%22%236d5441%22%20stroke-width=%220.85%22%20stroke-opacity=%220.15%22%20stroke-linecap=%22round%22/%3E%3Cpath%20d=%22M99.7%2038.2l2.9%200.4M2.6%2066.5l6.2%20-0.3M15.8%2079.2l4.5%20-0.2M72.2%2065.5l2.2%20-0.7M74.9%2084.2l3.7%20-0.3M77.4%2073.7l4.1%20-0.8M5.4%2076.4l2.3%200.6M87.9%2076.7l6.6%200.8M91.7%2047.2l3.3%20-0.3M94.2%2066.1l6.9%20-0.2M16.9%2074.7l6.1%20-0.3M8.6%2052.8l1.7%200.0M39.7%2035.4l1.2%20-0.7M54.2%2037.9l5.3%200.1M85.6%2038.8l2.6%20-0.7M20.4%2075.9l1.6%20-0.2M67.4%2024.9l6.6%20-0.2M98.4%204.5l3.0%20-0.1M100.6%2041.7l3.9%20-0.2M52.6%2057.8l5.5%200.8M16.3%2030.8l4.1%200.4M38.3%201.5l6.2%20-0.4M41.6%2049.6l4.3%20-0.7M55.6%2095.0l6.2%200.1M65.4%2095.4l6.6%20-0.1M64.0%2087.3l5.5%20-0.6M31.0%2059.2l4.7%200.2M12.5%2081.9l4.1%20-0.0M79.2%2077.7l2.6%20-0.8M7.5%2080.8l6.5%20-0.2M8.5%2033.6l6.4%20-0.5M88.3%2057.6l2.3%20-0.8M25.1%2091.2l5.5%20-0.1M31.5%2066.5l3.3%20-0.6M44.3%2013.8l2.8%20-0.2M83.4%2090.4l4.3%200.4M86.3%2061.3l1.9%20-0.4M90.6%2010.6l5.9%20-0.5M98.6%2049.2l3.0%200.2M24.6%2038.8l3.0%20-0.4M38.7%2090.1l2.4%200.3M98.0%2025.9l4.2%200.4M57.6%2057.8l3.0%200.4M47.2%2016.7l4.5%20-0.0M19.2%2082.6l1.1%200.5M92.6%200.3l5.7%20-0.4M76.5%2023.5l1.7%200.0M54.7%209.1l1.9%20-0.6M89.7%2037.8l4.9%200.3M91.1%2093.9l2.7%20-0.3M87.2%2013.6l5.0%20-0.0M67.5%2011.1l2.1%20-0.7M45.5%2042.7l4.7%200.2M63.9%2023.2l6.1%20-0.6M41.0%2047.0l3.8%200.6M92.0%2076.9l5.2%200.0M41.7%2087.9l4.9%20-0.3M64.8%209.1l4.8%200.3M88.3%2035.8l5.6%200.2M52.6%2067.9l1.8%20-0.7M5.6%2027.9l1.7%200.5M77.3%2015.1l2.9%20-0.0%22%20fill=%22none%22%20stroke=%22%23fffdfa%22%20stroke-width=%220.68%22%20stroke-opacity=%220.72%22%20stroke-linecap=%22round%22/%3E%3C/svg%3E\")}\n.ss-sheet[data-texture=grain]{background-image:url(\"data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20width=%2283%22%20height=%2279%22%20viewBox=%220%200%2083%2079%22%3E%3Cpath%20d=%22M8.3%2067.8a0.4%200.4%200%201%200%200.8%200a0.4%200.4%200%201%200%20-0.8%200M66.0%2061.2a0.8%200.8%200%201%200%201.6%200a0.8%200.8%200%201%200%20-1.6%200M67.2%2068.6a0.8%200.8%200%201%200%201.6%200a0.8%200.8%200%201%200%20-1.6%200M68.4%2025.4a0.4%200.4%200%201%200%200.9%200a0.4%200.4%200%201%200%20-0.9%200M10.7%2033.2a0.3%200.3%200%201%200%200.7%200a0.3%200.3%200%201%200%20-0.7%200M55.8%206.2a0.5%200.5%200%201%200%200.9%200a0.5%200.5%200%201%200%20-0.9%200M65.5%2057.8a0.3%200.3%200%201%200%200.5%200a0.3%200.3%200%201%200%20-0.5%200M6.5%2026.7a0.3%200.3%200%201%200%200.6%200a0.3%200.3%200%201%200%20-0.6%200M46.0%203.6a0.6%200.6%200%201%200%201.2%200a0.6%200.6%200%201%200%20-1.2%200M68.3%2066.2a0.5%200.5%200%201%200%201.1%200a0.5%200.5%200%201%200%20-1.1%200M63.3%2060.1a0.6%200.6%200%201%200%201.1%200a0.6%200.6%200%201%200%20-1.1%200M5.3%2040.5a0.6%200.6%200%201%200%201.2%200a0.6%200.6%200%201%200%20-1.2%200M62.7%2053.2a0.8%200.8%200%201%200%201.6%200a0.8%200.8%200%201%200%20-1.6%200M13.0%203.3a0.3%200.3%200%201%200%200.6%200a0.3%200.3%200%201%200%20-0.6%200M14.0%2044.6a0.8%200.8%200%201%200%201.6%200a0.8%200.8%200%201%200%20-1.6%200M29.7%2030.6a0.6%200.6%200%201%200%201.3%200a0.6%200.6%200%201%200%20-1.3%200M74.0%207.4a0.8%200.8%200%201%200%201.5%200a0.8%200.8%200%201%200%20-1.5%200M22.3%2042.0a0.6%200.6%200%201%200%201.2%200a0.6%200.6%200%201%200%20-1.2%200M55.0%2043.5a0.4%200.4%200%201%200%200.8%200a0.4%200.4%200%201%200%20-0.8%200M78.0%2052.4a0.7%200.7%200%201%200%201.3%200a0.7%200.7%200%201%200%20-1.3%200M12.8%2053.6a0.4%200.4%200%201%200%200.8%200a0.4%200.4%200%201%200%20-0.8%200M44.1%2019.5a0.4%200.4%200%201%200%200.8%200a0.4%200.4%200%201%200%20-0.8%200M33.7%2038.8a0.7%200.7%200%201%200%201.4%200a0.7%200.7%200%201%200%20-1.4%200M42.5%2031.5a0.8%200.8%200%201%200%201.6%200a0.8%200.8%200%201%200%20-1.6%200M49.8%2031.3a0.8%200.8%200%201%200%201.5%200a0.8%200.8%200%201%200%20-1.5%200M76.0%2042.6a0.5%200.5%200%201%200%200.9%200a0.5%200.5%200%201%200%20-0.9%200M26.1%2042.7a0.6%200.6%200%201%200%201.1%200a0.6%200.6%200%201%200%20-1.1%200M17.4%2046.2a0.5%200.5%200%201%200%201.0%200a0.5%200.5%200%201%200%20-1.0%200M39.2%2032.5a0.6%200.6%200%201%200%201.3%200a0.6%200.6%200%201%200%20-1.3%200M30.7%2024.1a0.8%200.8%200%201%200%201.6%200a0.8%200.8%200%201%200%20-1.6%200M14.7%2031.1a0.3%200.3%200%201%200%200.7%200a0.3%200.3%200%201%200%20-0.7%200M33.6%2071.4a0.7%200.7%200%201%200%201.4%200a0.7%200.7%200%201%200%20-1.4%200M30.9%2062.6a0.6%200.6%200%201%200%201.1%200a0.6%200.6%200%201%200%20-1.1%200M80.2%2013.4a0.5%200.5%200%201%200%201.0%200a0.5%200.5%200%201%200%20-1.0%200M62.0%203.9a0.4%200.4%200%201%200%200.9%200a0.4%200.4%200%201%200%20-0.9%200M59.7%2077.7a0.7%200.7%200%201%200%201.3%200a0.7%200.7%200%201%200%20-1.3%200M20.5%2056.3a0.4%200.4%200%201%200%200.8%200a0.4%200.4%200%201%200%20-0.8%200M64.3%2066.8a0.5%200.5%200%201%200%201.0%200a0.5%200.5%200%201%200%20-1.0%200M20.5%2044.5a0.4%200.4%200%201%200%200.7%200a0.4%200.4%200%201%200%20-0.7%200M60.9%2076.5a0.7%200.7%200%201%200%201.4%200a0.7%200.7%200%201%200%20-1.4%200M5.5%2070.6a0.5%200.5%200%201%200%201.0%200a0.5%200.5%200%201%200%20-1.0%200M79.8%2018.2a0.8%200.8%200%201%200%201.5%200a0.8%200.8%200%201%200%20-1.5%200M82.3%2066.5a0.7%200.7%200%201%200%201.4%200a0.7%200.7%200%201%200%20-1.4%200M72.0%2061.9a0.3%200.3%200%201%200%200.6%200a0.3%200.3%200%201%200%20-0.6%200M22.9%2062.4a0.3%200.3%200%201%200%200.6%200a0.3%200.3%200%201%200%20-0.6%200M8.9%2051.4a0.4%200.4%200%201%200%200.9%200a0.4%200.4%200%201%200%20-0.9%200M37.3%2039.2a0.4%200.4%200%201%200%200.9%200a0.4%200.4%200%201%200%20-0.9%200M45.5%2076.8a0.4%200.4%200%201%200%200.8%200a0.4%200.4%200%201%200%20-0.8%200M65.1%2047.5a0.4%200.4%200%201%200%200.8%200a0.4%200.4%200%201%200%20-0.8%200M9.0%2041.0a0.8%200.8%200%201%200%201.5%200a0.8%200.8%200%201%200%20-1.5%200M36.3%207.6a0.6%200.6%200%201%200%201.3%200a0.6%200.6%200%201%200%20-1.3%200M31.1%206.6a0.4%200.4%200%201%200%200.9%200a0.4%200.4%200%201%200%20-0.9%200M55.9%2050.0a0.7%200.7%200%201%200%201.4%200a0.7%200.7%200%201%200%20-1.4%200M40.9%2077.4a0.8%200.8%200%201%200%201.6%200a0.8%200.8%200%201%200%20-1.6%200M54.9%2076.1a0.4%200.4%200%201%200%200.8%200a0.4%200.4%200%201%200%20-0.8%200M74.4%2077.8a0.5%200.5%200%201%200%200.9%200a0.5%200.5%200%201%200%20-0.9%200M67.3%2073.8a0.7%200.7%200%201%200%201.5%200a0.7%200.7%200%201%200%20-1.5%200M27.0%2015.8a0.3%200.3%200%201%200%200.6%200a0.3%200.3%200%201%200%20-0.6%200M71.4%2022.0a0.7%200.7%200%201%200%201.3%200a0.7%200.7%200%201%200%20-1.3%200M0.8%2057.7a0.7%200.7%200%201%200%201.4%200a0.7%200.7%200%201%200%20-1.4%200M53.2%2044.5a0.3%200.3%200%201%200%200.7%200a0.3%200.3%200%201%200%20-0.7%200M77.3%2077.0a0.6%200.6%200%201%200%201.1%200a0.6%200.6%200%201%200%20-1.1%200M13.2%2068.8a0.4%200.4%200%201%200%200.8%200a0.4%200.4%200%201%200%20-0.8%200M9.1%2016.6a0.5%200.5%200%201%200%201.0%200a0.5%200.5%200%201%200%20-1.0%200M81.5%2077.0a0.4%200.4%200%201%200%200.8%200a0.4%200.4%200%201%200%20-0.8%200M11.2%2023.6a0.4%200.4%200%201%200%200.8%200a0.4%200.4%200%201%200%20-0.8%200M37.9%2019.9a0.8%200.8%200%201%200%201.6%200a0.8%200.8%200%201%200%20-1.6%200M29.7%2058.6a0.5%200.5%200%201%200%201.1%200a0.5%200.5%200%201%200%20-1.1%200M38.6%2068.4a0.4%200.4%200%201%200%200.7%200a0.4%200.4%200%201%200%20-0.7%200M5.1%2065.0a0.7%200.7%200%201%200%201.4%200a0.7%200.7%200%201%200%20-1.4%200M74.4%202.3a0.4%200.4%200%201%200%200.8%200a0.4%200.4%200%201%200%20-0.8%200M81.6%207.5a0.6%200.6%200%201%200%201.2%200a0.6%200.6%200%201%200%20-1.2%200M29.3%202.1a0.5%200.5%200%201%200%200.9%200a0.5%200.5%200%201%200%20-0.9%200M3.3%2041.1a0.4%200.4%200%201%200%200.7%200a0.4%200.4%200%201%200%20-0.7%200M5.3%2067.0a0.3%200.3%200%201%200%200.7%200a0.3%200.3%200%201%200%20-0.7%200M76.0%2058.4a0.6%200.6%200%201%200%201.2%200a0.6%200.6%200%201%200%20-1.2%200M50.4%2021.4a0.3%200.3%200%201%200%200.6%200a0.3%200.3%200%201%200%20-0.6%200M35.3%2033.6a0.4%200.4%200%201%200%200.9%200a0.4%200.4%200%201%200%20-0.9%200M19.9%2077.6a0.8%200.8%200%201%200%201.6%200a0.8%200.8%200%201%200%20-1.6%200M37.1%2062.3a0.7%200.7%200%201%200%201.4%200a0.7%200.7%200%201%200%20-1.4%200M44.3%207.4a0.5%200.5%200%201%200%201.1%200a0.5%200.5%200%201%200%20-1.1%200M69.3%2051.7a0.3%200.3%200%201%200%200.6%200a0.3%200.3%200%201%200%20-0.6%200M56.6%2053.4a0.3%200.3%200%201%200%200.5%200a0.3%200.3%200%201%200%20-0.5%200M7.2%2054.2a0.8%200.8%200%201%200%201.6%200a0.8%200.8%200%201%200%20-1.6%200M37.4%2064.3a0.6%200.6%200%201%200%201.3%200a0.6%200.6%200%201%200%20-1.3%200M31.5%2031.5a0.8%200.8%200%201%200%201.6%200a0.8%200.8%200%201%200%20-1.6%200%22%20fill=%22%235c5149%22%20fill-opacity=%220.18%22/%3E%3Cpath%20d=%22M35.5%2010.7a0.5%200.5%200%201%200%201.0%200a0.5%200.5%200%201%200%20-1.0%200M28.6%2053.4a0.5%200.5%200%201%200%201.1%200a0.5%200.5%200%201%200%20-1.1%200M79.9%208.5a0.3%200.3%200%201%200%200.7%200a0.3%200.3%200%201%200%20-0.7%200M26.6%2037.4a0.8%200.8%200%201%200%201.6%200a0.8%200.8%200%201%200%20-1.6%200M68.7%2013.1a0.7%200.7%200%201%200%201.5%200a0.7%200.7%200%201%200%20-1.5%200M45.2%2042.3a0.7%200.7%200%201%200%201.4%200a0.7%200.7%200%201%200%20-1.4%200M44.2%2029.0a0.3%200.3%200%201%200%200.5%200a0.3%200.3%200%201%200%20-0.5%200M44.2%2024.2a0.5%200.5%200%201%200%200.9%200a0.5%200.5%200%201%200%20-0.9%200M82.2%2015.7a0.4%200.4%200%201%200%200.7%200a0.4%200.4%200%201%200%20-0.7%200M16.5%200.4a0.5%200.5%200%201%200%200.9%200a0.5%200.5%200%201%200%20-0.9%200M46.0%205.9a0.3%200.3%200%201%200%200.7%200a0.3%200.3%200%201%200%20-0.7%200M9.8%203.3a0.4%200.4%200%201%200%200.9%200a0.4%200.4%200%201%200%20-0.9%200M32.3%208.4a0.8%200.8%200%201%200%201.5%200a0.8%200.8%200%201%200%20-1.5%200M23.7%2045.2a0.6%200.6%200%201%200%201.2%200a0.6%200.6%200%201%200%20-1.2%200M24.8%2061.6a0.3%200.3%200%201%200%200.5%200a0.3%200.3%200%201%200%20-0.5%200M75.5%2037.3a0.8%200.8%200%201%200%201.5%200a0.8%200.8%200%201%200%20-1.5%200M73.8%2057.6a0.8%200.8%200%201%200%201.6%200a0.8%200.8%200%201%200%20-1.6%200M46.6%2030.3a0.6%200.6%200%201%200%201.2%200a0.6%200.6%200%201%200%20-1.2%200M43.8%2058.9a0.8%200.8%200%201%200%201.6%200a0.8%200.8%200%201%200%20-1.6%200M0.3%2077.6a0.4%200.4%200%201%200%200.9%200a0.4%200.4%200%201%200%20-0.9%200M38.6%2021.6a0.7%200.7%200%201%200%201.4%200a0.7%200.7%200%201%200%20-1.4%200M41.6%2078.3a0.5%200.5%200%201%200%201.0%200a0.5%200.5%200%201%200%20-1.0%200M13.2%2057.6a0.3%200.3%200%201%200%200.5%200a0.3%200.3%200%201%200%20-0.5%200M9.1%2057.6a0.6%200.6%200%201%200%201.2%200a0.6%200.6%200%201%200%20-1.2%200M21.0%2054.3a0.6%200.6%200%201%200%201.1%200a0.6%200.6%200%201%200%20-1.1%200M38.4%2023.9a0.8%200.8%200%201%200%201.6%200a0.8%200.8%200%201%200%20-1.6%200M18.9%2029.6a0.8%200.8%200%201%200%201.6%200a0.8%200.8%200%201%200%20-1.6%200M30.7%2049.8a0.3%200.3%200%201%200%200.7%200a0.3%200.3%200%201%200%20-0.7%200M82.8%2057.3a0.3%200.3%200%201%200%200.7%200a0.3%200.3%200%201%200%20-0.7%200M58.5%2065.6a0.3%200.3%200%201%200%200.7%200a0.3%200.3%200%201%200%20-0.7%200M55.3%2011.8a0.3%200.3%200%201%200%200.7%200a0.3%200.3%200%201%200%20-0.7%200M3.8%2028.4a0.4%200.4%200%201%200%200.8%200a0.4%200.4%200%201%200%20-0.8%200M41.0%2053.9a0.8%200.8%200%201%200%201.5%200a0.8%200.8%200%201%200%20-1.5%200M23.5%2064.1a0.5%200.5%200%201%200%200.9%200a0.5%200.5%200%201%200%20-0.9%200M62.1%2059.0a0.3%200.3%200%201%200%200.5%200a0.3%200.3%200%201%200%20-0.5%200M29.6%2070.2a0.4%200.4%200%201%200%200.9%200a0.4%200.4%200%201%200%20-0.9%200M71.9%2074.8a0.3%200.3%200%201%200%200.6%200a0.3%200.3%200%201%200%20-0.6%200M81.8%2076.0a0.7%200.7%200%201%200%201.5%200a0.7%200.7%200%201%200%20-1.5%200M74.1%2032.1a0.3%200.3%200%201%200%200.5%200a0.3%200.3%200%201%200%20-0.5%200M79.8%204.7a0.4%200.4%200%201%200%200.8%200a0.4%200.4%200%201%200%20-0.8%200M69.4%2036.2a0.3%200.3%200%201%200%200.6%200a0.3%200.3%200%201%200%20-0.6%200M62.3%2076.7a0.5%200.5%200%201%200%201.0%200a0.5%200.5%200%201%200%20-1.0%200M67.0%2045.1a0.4%200.4%200%201%200%200.8%200a0.4%200.4%200%201%200%20-0.8%200M47.9%2032.5a0.3%200.3%200%201%200%200.6%200a0.3%200.3%200%201%200%20-0.6%200M20.6%2041.2a0.7%200.7%200%201%200%201.4%200a0.7%200.7%200%201%200%20-1.4%200M33.3%2069.0a0.8%200.8%200%201%200%201.6%200a0.8%200.8%200%201%200%20-1.6%200M34.0%2013.5a0.3%200.3%200%201%200%200.6%200a0.3%200.3%200%201%200%20-0.6%200M32.7%2074.1a0.6%200.6%200%201%200%201.2%200a0.6%200.6%200%201%200%20-1.2%200M72.4%2078.8a0.8%200.8%200%201%200%201.6%200a0.8%200.8%200%201%200%20-1.6%200M78.2%2074.2a0.8%200.8%200%201%200%201.6%200a0.8%200.8%200%201%200%20-1.6%200M23.0%2059.9a0.8%200.8%200%201%200%201.6%200a0.8%200.8%200%201%200%20-1.6%200M74.6%202.6a0.5%200.5%200%201%200%201.0%200a0.5%200.5%200%201%200%20-1.0%200M80.6%2074.5a0.7%200.7%200%201%200%201.3%200a0.7%200.7%200%201%200%20-1.3%200M70.0%2074.7a0.5%200.5%200%201%200%201.0%200a0.5%200.5%200%201%200%20-1.0%200M73.3%208.1a0.6%200.6%200%201%200%201.3%200a0.6%200.6%200%201%200%20-1.3%200M5.7%205.3a0.3%200.3%200%201%200%200.6%200a0.3%200.3%200%201%200%20-0.6%200M3.6%2072.6a0.8%200.8%200%201%200%201.6%200a0.8%200.8%200%201%200%20-1.6%200M3.2%2058.0a0.7%200.7%200%201%200%201.4%200a0.7%200.7%200%201%200%20-1.4%200M22.0%2046.4a0.8%200.8%200%201%200%201.6%200a0.8%200.8%200%201%200%20-1.6%200M37.7%206.2a0.6%200.6%200%201%200%201.2%200a0.6%200.6%200%201%200%20-1.2%200M44.0%2013.9a0.7%200.7%200%201%200%201.5%200a0.7%200.7%200%201%200%20-1.5%200M1.1%2039.7a0.3%200.3%200%201%200%200.5%200a0.3%200.3%200%201%200%20-0.5%200M2.5%2035.3a0.7%200.7%200%201%200%201.4%200a0.7%200.7%200%201%200%20-1.4%200%22%20fill=%22%23fffdfa%22%20fill-opacity=%220.77%22/%3E%3C/svg%3E\")}\n.ss-page-base{position:absolute;inset:0;display:block;width:100%;height:100%;object-fit:contain;pointer-events:none;user-select:none}\n.ss-textbox{box-sizing:border-box;max-width:100%;min-width:0;padding:var(--textbox-pad,10px);border:1px solid var(--textbox-border,#dfd7c9);border-radius:var(--textbox-radius,8px);background:var(--textbox-bg,#fffdf8);font-family:var(--font,inherit);font-size:var(--size,15px);font-weight:var(--weight,400);font-style:var(--style,normal);line-height:1.6;white-space:pre-wrap;overflow-wrap:anywhere}\n.ss-textbox[data-aligned]{text-align:var(--textbox-align,left)}\n.ss-textbox-label{white-space:nowrap}\n.ss-textbox[data-fixed]{height:var(--textbox-height);overflow:auto}\n.ss-textbox[data-fixed][data-scrollbar=thin]{--textbox-scroll-thumb:#8ca5bf;--textbox-scroll-thumb:color-mix(in srgb,var(--textbox-scroll-ink,#567096) 60%,transparent);scrollbar-width:thin;scrollbar-color:var(--textbox-scroll-thumb) transparent}\n@supports selector(::-webkit-scrollbar){\n .ss-textbox[data-fixed][data-scrollbar=thin]{scrollbar-width:auto;scrollbar-color:auto}\n .ss-textbox[data-fixed][data-scrollbar=thin]::-webkit-scrollbar{width:5px;height:5px}\n .ss-textbox[data-fixed][data-scrollbar=thin]::-webkit-scrollbar-track,.ss-textbox[data-fixed][data-scrollbar=thin]::-webkit-scrollbar-corner{background:transparent}\n .ss-textbox[data-fixed][data-scrollbar=thin]::-webkit-scrollbar-thumb{background:var(--textbox-scroll-thumb);border-radius:999px}\n .ss-textbox[data-fixed][data-scrollbar=thin]::-webkit-scrollbar-button{display:none;width:0;height:0}\n}\n.ss-textbox[data-fixed][data-scrollbar=hidden]{scrollbar-width:none}\n.ss-textbox[data-fixed][data-scrollbar=hidden]::-webkit-scrollbar{display:none}\n.ss-textbox[data-fixed][data-vertical]{display:flex;flex-direction:column}\n.ss-textbox>.ss-textbox-copy{flex:none;min-width:0}\n.ss-textbox[data-vertical=middle]>.ss-textbox-copy{margin-block:auto}\n.ss-textbox[data-vertical=bottom]>.ss-textbox-copy{margin-block-start:auto}\n.ss-textbox .ss-paragraph{margin:0;text-indent:var(--textbox-indent,0em)}\n.ss-textbox .ss-paragraph+.ss-paragraph{margin-block-start:var(--textbox-paragraph-gap,0px)}\n.ss-forum{display:grid;gap:9px;color:var(--forum-ink,#382d2b);font:inherit}\n.ss-forum-post{min-width:0;overflow-wrap:anywhere;background:var(--forum-paper,#fffaf6);border:1px solid var(--component-border,#81776b46);border-radius:var(--component-radius,8px);overflow:hidden}\n.ss-forum-header{display:grid;gap:2px;padding:9px 11px;border-inline-start:3px solid var(--forum-accent,#91614a)}\nsummary.ss-forum-header{cursor:pointer;grid-template-columns:minmax(0,1fr) auto;column-gap:8px;list-style:none}\nsummary.ss-forum-header::-webkit-details-marker{display:none}\nsummary.ss-forum-header:focus-visible{outline:2px solid var(--forum-accent,#91614a);outline-offset:-3px}\n.ss-forum-marker{grid-column:2;grid-row:1 / span 2;align-self:center;color:var(--forum-accent,#91614a);font-size:13px}\n.ss-forum-marker::before{content:'⌄'}\n.ss-forum-post[open] .ss-forum-marker::before{content:'⌃'}\n.ss-forum-title{margin:0;font-size:var(--size,14px);line-height:1.38;font-weight:700}\n.ss-forum-summary,.ss-forum-body,.ss-forum-reply p{margin:0;font-size:var(--size,14px);line-height:1.55;white-space:pre-wrap}\n.ss-forum-inside{display:grid;gap:9px;padding:10px 11px;border-top:1px solid #81776b30}\n.ss-forum-replies{display:grid;gap:5px;margin:0;padding:0;list-style:none}\n.ss-forum-reply{padding:5px 8px;border-radius:6px;background:#79684f0b}\n.ss-forum-reply b{display:block;font-size:12px;color:var(--forum-accent,#91614a)}\n.ss-calendar{display:grid;gap:8px;padding:10px;background:var(--calendar-paper,#faf8f3);border:1px solid var(--component-border,#81776b46);border-radius:var(--component-radius,9px);color:var(--calendar-ink,#352f2b);font-size:var(--size,14px)}\n.ss[data-editor] .ss-calendar button{pointer-events:none;opacity:1}\n.ss-cal-header{display:flex;justify-content:space-between;align-items:center;gap:8px}\n.ss .ss-cal-control,.ss .ss-cal-day{padding:3px 5px;border:1px solid #81776b46;border-radius:6px;background:transparent;color:inherit}\n.ss-cal-week{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}\n.ss .ss-cal-day{min-width:0;padding:4px 0;display:grid;gap:1px;justify-items:center;font-size:12px}\n.ss .ss-cal-day[aria-pressed=true]{background:var(--calendar-active,#e7dcc9);border-color:currentColor}\n.ss-cal-weekday{font-size:10px}\n.ss-calendar [data-has-events] .ss-cal-number::after{content:'•';font-size:8px;margin-inline-start:2px;vertical-align:top}\n.ss-cal-events{min-width:0;overflow-wrap:anywhere}\n.ss-cal-events ul{margin:4px 0 0;padding-inline-start:1.3em}\n.ss-cal-events p{margin:2px 0 0}\n.ss [data-component-style=neutral] :is(.ss-chat,.ss-calendar,.ss-forum-post){border-radius:8px}\n.ss [data-component-style=neutral] .ss-chat{gap:7px;padding:8px}\n.ss [data-component-style=neutral] .ss-chat-avatar{background:#e6e7e9;color:#383b40}\n.ss [data-component-style=neutral] :is(.ss-forum-post,.ss-calendar){border-color:#ebebeb}\n.ss [data-component-style=neutral] .ss-forum-header{border-inline-start-width:2px}\n.ss [data-component-style=neutral] .ss-forum-inside{border-top-color:#ebebeb}\n.ss [data-component-style=neutral] .ss-forum-reply{background:#f6f6f6}\n.ss [data-component-style=neutral] .ss-calendar{padding:8px}\n.ss [data-component-style=neutral] :is(.ss-cal-control,.ss-cal-day){border-color:#e4e5e7}\n.ss [data-component-style=neutral] .ss-cal-day[aria-pressed=true]{border-color:#a3aab4}\n.ss [data-component-style=neutral] .ss-meter:not(.hearts) .ss-meter-track{height:6px;background-color:#eeeef0}\n.ss-music{display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center;gap:4px 10px;min-width:0;padding:7px 10px;background:var(--music-paper);color:var(--music-ink);border-block:1px solid color-mix(in srgb,currentColor 27%,transparent);font-family:var(--font,inherit);font-weight:var(--weight,inherit)}\n.ss-music:not([data-skin=orbit]):has(.ss-music-cover){grid-template-columns:auto auto minmax(0,1fr)}\n.ss-music[data-skin=orbit] .ss-music-cover{justify-self:center}\n.ss-music[data-skin=orbit]{border:1px solid color-mix(in srgb,currentColor 30%,transparent);border-radius:200px;padding:8px 14px;grid-template-columns:1fr;text-align:center}\n.ss-music[data-artwork]{display:block;padding:0;border:0;border-radius:0;background:transparent;text-align:center}\n.ss-music-info{display:grid;min-width:0;line-height:1.3}\n.ss-music-name{font-size:11px;letter-spacing:.12em}.ss-music-track{font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ss-music-track:empty,.ss-music-status:empty{display:none}\n.ss-music-status{grid-column:1/-1;font-size:11px;line-height:1.35;overflow-wrap:anywhere}\n.ss-music-controls{display:flex;align-items:center;justify-content:center;gap:6px}\n.ss-music-controls button{color:inherit;min-width:29px;min-height:29px;display:grid;place-items:center;border:1px solid color-mix(in srgb,currentColor 33%,transparent);background:none;border-radius:50%;padding:0;font:inherit;cursor:pointer}\n.ss-music-controls button[aria-pressed=true]{background:color-mix(in srgb,currentColor 16%,transparent)}.ss-music-controls button:disabled{cursor:default;opacity:.65}\n.ss-music-cover{width:28px;height:28px;object-fit:cover;border-radius:50%}\n .ss-asset-action[data-music-pressed=true]{box-shadow:inset 0 0 0 1px var(--music-cue,#cdb6dfba);border-radius:50%}\n.ss-music[data-custom-spacing]{gap:var(--music-gap)}\n.ss-music[data-custom-radius]{border-radius:var(--music-radius)}\n.ss-item[data-component-box-height] > :is(.ss-music,.ss-deck){min-height:100%}\n.ss-item[data-component-box-height] > .ss-textbox{height:100%;max-height:100%;overflow:auto}\n.ss-music-engine{min-width:0;margin-inline:auto;width:100%}\n.ss-music-engine:has(.ss-music-status:empty){display:none}\n.ss-music-engine .ss-music-status{font-size:12px;padding:2px 8px}\n\n.ss-shared-dock{display:flex;flex-wrap:wrap;align-items:stretch;gap:var(--dock-gap,5px);padding:7px;margin-block-start:4px;border:1px solid #81776b46;border-radius:11px;background:var(--dock-bg,#eee8de)}\n.ss-shared-dock[data-position=top]{margin-block:0 4px}\n.ss-shared-dock[data-layout=compact]{justify-content:center}\n.ss .ss-shared-dock[data-layout=compact] .ss-dock-item{flex:0 1 auto}\n.ss .ss-dock-item{flex:1 1 50px;min-width:0;padding:5px 6px;border:1px solid transparent;border-radius:var(--dock-radius,7px);background:none;color:var(--dock-ink,#312e2b);font-size:13px;line-height:1.25;overflow-wrap:anywhere;white-space:normal}\n.ss .ss-dock-item[aria-current=page]{background:var(--dock-active,#fefbf3);border-color:#81776b46;font-weight:700}\n.ss .ss-dock-close{flex:0 0 auto;background:#fff9}\n.ss button.ss-asset-action:focus-visible{outline:2px solid #72533d;outline-offset:2px}\n.ss-hot.ss-hot-image{display:flex;align-items:center;justify-content:center;background:transparent;border:0}\n.ss-hot-image img{width:100%;height:100%;min-height:0;object-fit:contain;pointer-events:none}\n.ss-hot.ss-hot-image-text{display:flex;align-items:center;justify-content:center;gap:4px}\n.ss-hot-image-text img{width:1.15em;height:1.15em;object-fit:contain;pointer-events:none}\n"};
})();
