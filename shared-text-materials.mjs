import {captionSample,captionStyleOverrides,prepareCaptionFonts} from './theme-text-studio.mjs';
import {isFontId} from './font-library.mjs';
import {importedScript,sliceScript} from './caption-special.mjs';
import {visibleIn} from './material-scope.mjs';
const DB='page-and-paw-material-library', STORE='materials', fallback='page-and-paw.shared-materials.v1';
async function assets(view){
 let db;
 try{
  db=await new Promise((resolve,reject)=>{
   const open=view.indexedDB.open(DB,1);
   open.onupgradeneeded=()=>{if(!open.result.objectStoreNames.contains(STORE))open.result.createObjectStore(STORE,{keyPath:'id'});};
   open.onsuccess=()=>resolve(open.result);open.onerror=open.onblocked=()=>reject(open.error||Error('素材库正在使用。'));
  });
  return await new Promise((resolve,reject)=>{
   const tx=db.transaction(STORE,'readonly'), read=tx.objectStore(STORE).getAll();
   tx.oncomplete=()=>resolve(read.result); tx.onerror=tx.onabort=()=>reject(tx.error||Error('素材库读写失败。'));
  });
 }catch(error){
  const raw=view.localStorage.getItem(fallback);
  if(!raw)throw error;
  return JSON.parse(raw);
 }finally{db?.close();}
}
export function projection(entry,canPosition=false){
 const content=captionSample(entry);
 const gap=Number.isFinite(entry.paragraphGap)?clamp(Math.round(entry.paragraphGap),0,60):0;
 const multi=(entry.firstIndent||gap)&&/\n[ \t]*\n/.test(content);
 const blocks=multi?content.split(/\n[ \t]*\n+/):[];
 const flow=canPosition==='footer';
 const fixed=entry.boxHeightMode==='fixed';
 const split=!!(multi&&canPosition&&!entry.boxFill&&!entry.boxBorder&&blocks.length+(entry.field&&entry.boxLabel?1:0)<=(flow?6:20)&&blocks.every(x=>x.trim())&&
   (flow||blocks.slice(0,-1).reduce((y,block)=>y+gap+Math.round(sharedTextHeight(block,sharedTextStyles(entry))),0)<=380));
 const notes=[];
 if(split)notes.push(flow?'分段添加，保留段距和缩进':'按段添加到同一组，换行后可微调位置');
 else if(multi)notes.push('保留同框分段，独立主题的段距和缩进为近似值');
 const scriptMarkup=importedScript(entry,content);
 if(fixed)notes.push('在美化工坊中，文字框随内容增高');
 if(scriptMarkup)notes.push('独立主题仅保留数字和部分符号的上下标');
 else if(entry.scriptRuns?.length)notes.push('上下标与显示文字不匹配，按普通文字显示');
 const label=String(entry.boxLabel||'').replace(/[\r\n]+/g,' ').trim().slice(0,48);
 const titleLayout=entry.titleLayout==='block'?'block':'inline';
 const titleGap=Number.isFinite(entry.titleGap)?clamp(entry.titleGap,0,60):titleLayout==='block'?4:undefined;
 if(label&&titleLayout==='inline')notes.push('独立主题的同行标题沿用正文字体和颜色');
 return {id:entry.id,name:entry.name||'文字素材',content,
  label,titleLayout,titleGap,captionStyle:entry.captionStyle,titleSize:entry.titleSize,titleColor:entry.titleColor,titleFont:entry.titleFont,
  size:entry.size,color:entry.color,font:entry.font,weight:entry.weight,italic:entry.italic,underline:entry.underline,underlineStyle:entry.underlineStyle,
  firstIndent:entry.firstIndent,underlineThick:entry.underlineThick,underlineColor:entry.underlineColor,boxEdges:entry.boxEdges,
  align:entry.align,lineHeight:entry.lineHeight,boxPadding:entry.boxPadding,boxRadius:entry.boxRadius,boxFill:entry.boxFill,boxBg:entry.boxBg,
  boxBorder:entry.boxBorder,boxBorderWidth:entry.boxBorderWidth,boxBorderStyle:entry.boxBorderStyle,boxBorderColor:entry.boxBorderColor,
  ...(scriptMarkup?{scriptMarkup}:{}),
  split,paragraphGap:gap,notice:notes.join('。'),
 };
}
const fontMap={sans:'source-han-sans-cn',serif:'source-han-serif-cn',mono:''};
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
export function sharedTextStyles(entry){
 const f=fontMap[entry.font], rgb=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v);
 const n=(v,lo,hi,step=1)=>{
  const scale=1/step;
  return Number.isFinite(v)?clamp(Math.round(v*scale)/scale,lo,hi):undefined;
 };
 const out={};
 const add=(name,value)=>{if(value!==undefined)out[name]=value;};
 add('size',n(entry.size,9,52));add('lineHeight',n(entry.lineHeight,1,3,.05));
 if(entry.font==='mono')out.fontSource='mono';
 if(f){out.font=f;out.fontSource='library';}
 if(rgb(entry.color))out.color=entry.color;
 if(['left','center','right'].includes(entry.align))out.align=entry.align;
 if(entry.weight)out.weight=entry.weight==='bold'?700:400;
 if(entry.italic)out.slant='italic';
 if(entry.underline)out.underline=['double','dotted','dashed','wavy'].includes(entry.underlineStyle)?entry.underlineStyle:'solid';
 add('firstIndent',n(entry.firstIndent,0,6,.5));
 if(entry.underline&&entry.underlineThick)out.underlineWeight='thick';
 if(entry.underline&&rgb(entry.underlineColor)){out.underlineInk='custom';out.underlineColor=entry.underlineColor;}
 if(entry.boxBorder&&Number.isInteger(entry.boxEdges)&&entry.boxEdges>0&&entry.boxEdges<15)out.boxEdges=entry.boxEdges;
 if(entry.boxFill&&rgb(entry.boxBg)){out.fillMode='solid';out.fillColor=entry.boxBg;}
 if(entry.boxBorder&&entry.boxEdges!==0&&rgb(entry.boxBorderColor)){out.borderStyle=['dotted','dashed','double'].includes(entry.boxBorderStyle)?entry.boxBorderStyle:'solid';out.borderColor=entry.boxBorderColor;out.borderWidth=n(entry.boxBorderWidth,1,20)??1;}
 add('radius',n(entry.boxRadius,0,48));add('padX',n(entry.boxPadding,0,48));add('padY',n(entry.boxPadding,0,48));
 Object.assign(out,captionStyleOverrides(entry.captionStyle));
 if(['inherit','mono'].includes(out.fontSource))delete out.font;
 return out;
}
function borderExtent(style,a,b){
 const mask=style.boxEdges??15;
 const width=style.borderStyle==='double'?Math.max(3,style.borderWidth||1):style.borderWidth||0;
 return width*(Number(!!(mask&a))+Number(!!(mask&b)));
}
export function sharedTextHeight(content,style){
 const size=style.size??14,lineHeight=style.lineHeight??1.6;
 const parts=style.paragraphGap!==undefined&&(style.firstIndent||style.paragraphGap)?content.split(/\n[ \t]*\n+/):[content];
 const lines=parts.reduce((sum,s)=>sum+s.split('\n').length,0);
 return (size*lines+Math.max(0,(style.inlineTitle?.size??0)-size))*lineHeight+
   (parts.length-1)*(style.paragraphGap??0)+2*(style.padY||0)+borderExtent(style,1,4);
}
export function sharedTextParts(entry){
 const common=sharedTextStyles(entry);
 const main=entry.split?entry.content.split(/\n[ \t]*\n+/).map((content,i)=>({content,style:common,gapBefore:i?entry.paragraphGap:0})):[{content:entry.content,style:common}];
 let cursor=0;
 for(const part of main){
   const start=entry.content.indexOf(part.content,cursor);
   const scriptMarkup=sliceScript(entry.scriptMarkup,start,part.content);
   cursor=start+part.content.length;
   const keepParagraphs=!entry.split&&(common.firstIndent||entry.paragraphGap||/\n[ \t]*\n/.test(part.content));
   if(scriptMarkup||keepParagraphs)part.style={...common,...(scriptMarkup?{scriptMarkup}:{}),
     ...(keepParagraphs?{paragraphGap:entry.paragraphGap}:{})};
 }
 const title=entry.label?{content:entry.label,style:{...common,...sharedTextStyles({size:entry.titleSize,color:entry.titleColor,font:entry.titleFont})}}:null;
 const body=main.filter(part=>part.content.trim());
 if(title){
   if(entry.titleLayout==='inline'&&body.length){
     const inlineTitle={text:entry.label,...sharedTextStyles({size:entry.titleSize,color:entry.titleColor,font:entry.titleFont})};
     if(isFontId(entry.captionStyle?.titleFont))Object.assign(inlineTitle,{fontSource:'library',font:entry.captionStyle.titleFont});
     if(Number.isFinite(entry.titleSize))inlineTitle.size=clamp(entry.titleSize,8,200);
     if(entry.titleGap!==undefined)inlineTitle.gap=entry.titleGap;
     body[0].style={...body[0].style,inlineTitle};
     return body;
   }
   title.style.firstIndent=0;
   if(body.length&&entry.titleGap)body[0].gapBefore=entry.titleGap;
 }
 return title?[title,...body]:body;
}
export async function pickSharedText(document,trigger,apply,currentRefs){
 const savedId=trigger.savedCaptionId;delete trigger.savedCaptionId;
 const view=document.defaultView;
 const shell=document.createElement('dialog');
 const style=document.createElement('style');style.textContent='dialog.shared-text-picker{color:var(--wb-ink,#242333);background:var(--wb-surface,#fff);border:1px solid #b9b4cd;border-radius:8px;width:min(440px,calc(100% - 24px));max-height:80dvh;padding:16px;box-sizing:border-box}dialog.shared-text-picker::backdrop{background:#24233366}.shared-text-picker h2{margin:0;font-size:18px}.shared-text-picker header{display:flex;justify-content:space-between;align-items:center;gap:8px}.shared-text-picker main{display:grid;gap:8px;margin-top:12px}.shared-text-picker button{font:inherit;min-height:40px;padding:6px 12px;color:inherit;background:#f8f6ff;border:1px solid #d8d2ed;border-radius:6px;cursor:pointer}.shared-text-picker button:focus-visible{outline:2px solid #7662ad;outline-offset:2px}.shared-text-picker main p{margin:0 0 4px;color:#514965;font-size:14px;line-height:1.45}.shared-text-picker main button{text-align:left;white-space:pre-wrap;overflow-wrap:anywhere}.shared-text-picker main button:hover{background:#eeebfa}';
 shell.className='shared-text-picker';shell.setAttribute('aria-label','选用文字素材');
 const head=document.createElement('header'), title=document.createElement('h2'),close=document.createElement('button'),body=document.createElement('main');
 title.textContent='选用文字素材';close.textContent='关闭';close.type='button';
 head.append(title,close);shell.append(style,head,body);document.body.append(shell);
 const note=document.createElement('p');note.setAttribute('role','status');note.textContent='正在读取文字素材…';body.append(note);
 close.onclick=()=>shell.close();shell.addEventListener('close',()=>{shell.remove();if(trigger.isConnected)trigger.focus({preventScroll:true});},{once:true});
 shell.showModal();close.focus();
 let list;
 try{list=(await assets(view)).filter(a=>((a?.libraryKind==='text'||a?.libraryKind==='text-plan')&&captionSample(a).trim())&&visibleIn(a,'theme')).map(entry=>projection(entry,trigger.closest('[data-footer-text-fields]')?'footer':true));}catch(error){if(shell.open)note.textContent=error.message;return;}
 if(!shell.open)return;
 note.textContent=list.length?'只放显示的文字，不带酒馆生成规则。':'还没有可用的文字素材。可在文字工作台保存后添加。';
 if(savedId&&!list.some(item=>item.id===savedId))note.textContent='刚保存的素材已移除或不在当前工坊。';
 if(!list.length){
  const studio=trigger.closest('[data-caption-actions]')?.querySelector('[data-theme-text-studio]');
  if(studio){
   const open=document.createElement('button');open.type='button';open.textContent='打开文字工作台';
   open.onclick=()=>{shell.addEventListener('close',()=>{studio.returnToPicker=true;studio.click()},{once:true});shell.close();};
   body.append(open);
  }
 }
 for(const raw of list){
  const asset=prepareCaptionFonts(raw,currentRefs);
  const card=document.createElement('button');card.type='button';card.textContent=asset.name;
  card.dataset.materialId=asset.id;
  if(list.some(item=>item.id!==asset.id&&item.name===asset.name)){
   const sample=document.createElement('small');sample.style.display='block';
   sample.textContent=Array.from(asset.content).slice(0,36).join('');card.append(sample);
  }
  if(asset.id===savedId){
   card.style.outline='2px solid var(--wb-accent,#7662ad)';
   const mark=document.createElement('small');mark.textContent=' · 刚保存';card.append(mark);
  }
  if(asset.notice){
   const detail=document.createElement('small');
   detail.style.display='block';detail.textContent=asset.notice+'。';card.append(detail);
  }
  card.onclick=()=>{
   try{
    const msg=apply(asset)||'';
    if(msg){note.textContent=msg;return;}
    shell.close();
   }catch(error){note.textContent=error.message;}
  };
  body.append(card);
  if(asset.id===savedId){card.focus({preventScroll:true});card.scrollIntoView({block:"nearest"})}
 }
}

// Find a starting point in the current preview. Users can still move the new layer freely.
export function sharedAvatarTextStart(scene,cards,regionFor,parts,designWidth){
 const samples=[];
 for(const card of scene.querySelectorAll(cards)){
  if(card.matches('.selected'))continue;
  const region=regionFor(card,scene.defaultView);
  if(!region||region.width<=0||region.height<=0)continue;
  const rect=region;
  const zoom=rect.zoom||1;
  const obstacles=[...card.querySelectorAll(':scope > .mesAvatarWrapper > * ,:scope > .mes_block > .ch_name :is(.name_text,.timestamp,.mes_buttons,.mes_edit_buttons),[data-huijing-v2-avatar-text-id]')]
    .map(node=>node.getBoundingClientRect()).filter(r=>r.width&&r.height)
    .map(r=>({left:Math.max(0,(r.left-rect.x)/zoom),top:Math.max(0,(r.top-rect.y)/zoom),right:(r.right-rect.x)/zoom,bottom:(r.bottom-rect.y)/zoom}));
  samples.push({...rect,obstacles,factor:designWidth?rect.width/designWidth:1});
  if(samples.length===2)break;
 }
 if(!samples.length)return {x:35,y:0,clipped:false};
 const ctx=scene.createElement('canvas').getContext('2d');
 const dimensions=parts.map(({content,style,gapBefore=0})=>{
  const size=style.size??14;
  const measure=(text,font)=>{
   const px=font.size??size;
   if(!ctx)return text.length*px;
   ctx.font=(style.weight??400)+' '+px+'px '+(font.fontSource==='mono'?'monospace':font.font==='source-han-serif-cn'?'serif':'sans-serif');
   return ctx.measureText(text).width;
  };
  const title=style.inlineTitle;
  const prefix=title?measure(title.text,{...style,...title})+(title.gap??measure(' ',style)):0;
  const paragraphs=style.paragraphGap!==undefined?content.split(/\n[ \t]*\n+/):[content];
  const widths=paragraphs.flatMap((para,j)=>para.split('\n').map((t,i)=>measure(t,style)+(i?0:size*(style.firstIndent||0)+(j?0:prefix))));
  return {width:Math.max(...widths)+2*(style.padX||0)+borderExtent(style,2,8),
   height:gapBefore+sharedTextHeight(content,style)};
 });
 const primary=dimensions[0];
 const pack={width:Math.max(...dimensions.map(v=>v.width)),height:dimensions.reduce((sum,v)=>sum+v.height,0)};
 const xs=[0,35],ys=[0];
 for(const a of samples)for(const b of a.obstacles){
  xs.push(Math.ceil(100*(b.right+5)/a.width));ys.push(Math.ceil((b.bottom+3)/a.factor));
 }
 let best=null;
 for(const x of [...new Set(xs)].filter(v=>v>=0&&v<100).sort((a,b)=>a-b))for(const y of [...new Set(ys)].filter(v=>v>=0&&v<400).sort((a,b)=>a-b)){
  let full=true,bad=false,area=1,free=100-x;
  for(const r of samples){
   const left=x*r.width/100,top=y*r.factor;
   for(const b of r.obstacles){
    if(top>=b.bottom+2||top+primary.height*r.factor<=b.top-2)continue;
    if(left>=b.left-3&&left<b.right+3){bad=true;continue;}
    if(b.left>left)free=Math.min(free,100*(b.left-3-left)/r.width);
   }
  }
  const widthPercent=Math.floor(free);
  if(bad||widthPercent<10)continue;
  let needsWidth=false;
  for(const r of samples){
   const left=x*r.width/100,top=y*r.factor,desired=pack.width*r.factor;
   const shownWidth=Math.min(desired,widthPercent*r.width/100),right=left+shownWidth;
   const bottom=top+pack.height*r.factor;
   if(shownWidth<desired-1)needsWidth=true;
   const width=Math.max(0,Math.min(right,r.width)-left);
   const upperHeight=Math.max(0,Math.min(bottom,r.notch?.y??r.height)-top);
   const lowerWidth=r.notch?Math.max(0,Math.min(right,r.notch.x)-left):0;
   const lowerHeight=r.notch?Math.max(0,Math.min(bottom,r.height)-Math.max(top,r.notch.y)):0;
   const visible=width*upperHeight+lowerWidth*lowerHeight;
   const proportion=visible/Math.max(1,desired*pack.height*r.factor);
   area=Math.min(area,proportion);
   if(proportion<.99)full=false;
  }
  if(area<=.01)continue;
  const score=(full?4:0)+area+(x>=25&&y<=2?.28:0);
  if(!best||score>best.score)best={x,y,score,clipped:!full,...(needsWidth?{width:widthPercent}:{})};
 }
 return best||{x:64,y:0,width:22,clipped:true};
}
