import {composeHeaders,loadBanner} from './layout-starters.mjs';
import {gridSeed} from './layout-grid-seed.mjs';
import {subtitles} from './paper-heading.mjs';
import {canReplaceNativePageTitle} from './page-head-content.mjs';
import {reference} from './maiden-reference.mjs';
import {normalizeWork} from './work-model.mjs';
import {resolveImages} from './maiden-images.mjs';
import {iconSet} from './maiden-icon-lesson.mjs';

export const practiceHeaderPages=Object.keys(subtitles);
export const hasPaper=(content,id)=>{
 const page=content?.pages?.[id];
 return page?.titleDisplay===(canReplaceNativePageTitle(id)?'image':'both')&&page.image?.asset&&page.image.visible!==false&&page.layers?.some(l=>l.kind==='text'&&l.id.endsWith('-subtitle')&&l.visible!==false);
};
export async function completePracticeHeaders(snapshot){
 const work=structuredClone(snapshot);
 const rest=practiceHeaderPages.filter(id=>!hasPaper(work.pageHeadContent,id));
 if(!rest.length)return {};
 await composeHeaders(work,Object.fromEntries(rest.map(id=>['heading-'+id,'paper'])),{});
 return {pageHeadContent:work.pageHeadContent};
}

export const practicePortrait=phone=>phone?{head:126,size:52}:{head:228,size:88};

export const practiceLettering=phone=>({artSerif:true,artBase:phone?360:690,nameFS:phone?14:23,timeFS:phone?10:15});

export function practiceMessageGrid(phone,art){
 // Match the first-use grid after choosing the illustrated avatar.
 const seed=gridSeed({});
 // The avatar picker clears any inherited offset and percentage width.
 delete seed.percent;delete seed.ax;delete seed.ay;
 seed.g[0]={r:2,c:3,a:[null,null,5,6,null,null]};
 const grid={...seed,...practicePortrait(phone),t:3,style:1,pose:4,artAlign:0,artFlow:true,art,shape:0,before:8,after:8,
  ca:85,ba:78,font:13,nameFS:17,bodyFS:15,timeFS:12,actionFS:14,leading:165,para:8,paper:1,wall:0,ref:0,auto:1,family:0,digits:0,pgFormat:0,
  ct:12,cr:14,cb:12,cl:14,pt:9,pr:10,pb:9,pl:10,icon:false,expand:false,collapse:false,
  cardColor:'#ffffff',bodyColor:'#e8effb',solid:'#3d4877',text:'#283350',manual:'#314368',headerInk:'#43474a',bodyInk:'#32425b',footerInk:'#494644',
  show:Array(11).fill(true),pg:[[false,false,false],[true,true,true]],showArrow:true,alignThink:0,customThink:0,thinkWidth:80,thinkTop:8,thinkBottom:0};
 for(const [key,v] of Object.entries({rc:phone?14:18,ra:5,rb:10,rt:6})){
   grid[key+'Link']=true;
   for(let i=0;i<4;i++)grid[key+i]=v;
 }
 return grid;
}

export const chapters=[
 ['shared','共用外观','文字、背景、标题与控件配色'],
 ['icons','酒馆顶栏','点选图标与顶栏底色'],
 ['heading','页面标题','图文标题与副标题'],
 ['layout','消息布局','头像、底栏与翻页'],
 ['avatar','头像装饰','羽毛笔、书签与图层'],
 ['flower','思维链','用小花替换思维链入口'],
 ['body','正文设计','底色、字号与角叶'],
 ['stats','消息底栏','统计图标与操作按钮配色'],
 ['input','输入区域','排版、边框、提示语与图标'],
 ['polish','封面精修','直角书页、透光纸、金线与刊名'],
 ['finish','保存与导出','体验、保存与下载']
];
export const practiceKey=(phone,id)=>(phone?'mobile':'desktop')+(id?':'+id:'');
export async function chapterWork(base,phone,id){
 const index=chapters.findIndex(c=>c[0]===id);
 if(index<0)throw Error('找不到练习章节。');
 const work={...base,name:'春日藏书 · '+chapters[index][1]};
 if(!index)return work;
 const ref=reference(phone);
 if(id==='finish'){
   const file='builtin/maiden-'+(phone?'mobile':'pc')+'.huijing.json';
   const response=await fetch(new URL(file,import.meta.url));
   if(!response.ok)throw Error('春日藏书示例加载失败，请重试。');
   const data=await response.json();
   await resolveImages(data.overrides);
   return normalizeWork({...work,overrides:data.overrides});
 }
 const common=Object.fromEntries(Object.entries(ref).filter(([key])=>key.startsWith('shared')));
 const start={...base.overrides,...common};
 if(id==='icons')return normalizeWork({...work,overrides:start});
 start.topIcons=await iconSet();
 start.topbarAppearance={...ref.topbarAppearance,...start.topbarAppearance};
 if(id==='heading')return normalizeWork({...work,overrides:start});
 Object.assign(start,await completePracticeHeaders(start));
 if(id==='layout')return normalizeWork({...work,overrides:start});
 const grid=practiceMessageGrid(phone,await loadBanner());
 if(id!=='avatar')Object.assign(grid,practiceLettering(phone));
 const values={...start,messageGrid:grid};
 const groups={
   avatar:['avatarDecor','avatarDecorAssets'],
   flower:['reasoningStyle'],body:['body','bodyText','cardAppearance','bodyPanel'],
   stats:['nativeStats','messageButtons'],input:['input','composer','sendTools','sendFrame','sendIcons']
 };
 for(const [key] of chapters.slice(0,index))for(const field of groups[key]??[])values[field]=ref[field];
 if(values.avatarDecor){
   const decor=values.avatarDecor;
   decor.text=decor.text.slice(0,1);
   decor.order=decor.order.filter(id=>!id.startsWith('text:spring-'));
 }
 await resolveImages(values);
 return normalizeWork({...work,overrides:values});
}

export function chooseChapter(root,storage,phone,launch){
 if(root.querySelector('.book-index'))return;
 const dlg=root.ownerDocument.createElement('dialog');
 dlg.className='book-index';
 dlg.setAttribute('aria-label','少女之书');
 dlg.innerHTML=`<style>
 .book-index{width:min(460px,94vw);max-height:90dvh;box-sizing:border-box;overflow:auto;border:1px solid var(--rule);border-radius:16px;padding:16px;background:var(--surface,#fff);color:var(--ink,#283954);margin:auto}
 @media(min-width:980px){.book-index{--tone:var(--blue,#635295);--soft:var(--wb-selected,#ede7fc)}}
 .book-index::backdrop{background:#15213c55}
 .book-index header,.book-index article{display:flex;align-items:center;justify-content:space-between;gap:8px}
 .book-index header{font-size:17px;font-weight:bold;margin-bottom:10px}
 .book-index button{color:inherit;border:none;background:none;cursor:pointer;min-height:42px;padding:4px 7px;text-align:left}
 .book-index article{border-bottom:1px solid var(--rule,#dde2ef);padding:2px 0}
 .book-index article button:first-child{flex:1}
 .book-index button:hover,.book-index button:focus-visible,.book-index article:first-of-type{background:var(--soft,#eef3fa);border-radius:9px}
 .book-index b,.book-index small{display:block;line-height:1.55}
 .book-index small{font-size:12px;opacity:.82}
 .book-index p{font-size:13px;margin:15px 5px 6px}
 .book-index i{float:right;font-style:normal;color:var(--tone,#36578a);font-size:13px}
 </style><header>少女之书 · 春日藏书<button type="button" aria-label="关闭章节目录">关闭</button></header>`;
 root.append(dlg);
 dlg.onclose=()=>dlg.remove();
 dlg.querySelector('button').onclick=()=>dlg.close();
 dlg.showModal();
 for(const [id,title,desc] of [['','整套跟做','从空白稿开始，逐章完成作品'],...chapters]){
   const number=chapters.findIndex(c=>c[0]===id)+1;
   if(number===1)dlg.insertAdjacentHTML('beforeend','<p>基础跟练 · 单章进度独立保存</p>');
   if(id==='polish')dlg.insertAdjacentHTML('beforeend','<p>精修跟练</p>');
   const row=dlg.ownerDocument.createElement('article');
   row.innerHTML=`<button type="button" data-book-chapter="${id||'all'}"><i>开始</i><b>${number?String(number).padStart(2,'0')+'　':''}${title}</b><small>${desc}</small></button>`;
   const open=fresh=>{dlg.close();launch(id,fresh)};
   row.firstChild.onclick=()=>open(false);
   dlg.append(row);
   storage.hasPractice(practiceKey(phone,id)).then(exists=>{
     if(!exists||!dlg.open)return;
     row.querySelector('i').textContent='继续';
     if(!id)return;
     const again=dlg.ownerDocument.createElement('button');
     again.textContent='重练';
     again.onclick=()=>{if(dlg.ownerDocument.defaultView.confirm('重新练习将替换本章进度。作品库和整套进度不受影响。'))open(true)};
     row.append(again);
   }).catch(()=>{});
 }
}
