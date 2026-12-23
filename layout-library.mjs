import {cardSnapshot,restoreCard} from './card-plans.mjs';
import {readLayouts,storageKey,composeLayout} from './preset-layouts.mjs';
import {readTitles,titleKey,titleLayout} from './page-title-layouts.mjs';

const keys={card:'huijing.layouts.cards.v1',preset:storageKey,title:titleKey};
const names={card:'卡片',preset:'预设条目与分组',title:'页头'};
export function libraryRows(storage,kind){
 if(kind==='title')return readTitles(storage);
 if(kind==='preset')return readLayouts(storage);
 return JSON.parse(storage.getItem(keys.card)??'[]').map(({name,saved})=>({name,saved:cardSnapshot(saved)}));
}
function titleSettings(v,page){
  const entry=v.pageHeadContent?.pages[page];
  const asset=entry?.image&&entry.image.visible!==false?v.pageHeadContent.images[entry.image.asset]:null;
  const text=['both','new'].includes(entry?.titleDisplay)?entry.title?.text??'':'';
  if(!text&&!asset)return null;
  return {mode:text?entry.titleDisplay:entry.titleDisplay==='image'?'image':'banner',text,asset};
}
export function syncTitleSave(el,s){
 const disabled=!titleSettings(s.result?.values??s.base,s.page);
 el.querySelector('input').disabled=el.querySelector('button').disabled=disabled;
 el.querySelector('[data-title-required]').hidden=!disabled;
}
export function saveRow(storage,kind,name,v,page){
 const rows=libraryRows(storage,kind);
 if(!name.trim()||rows.some(r=>r.name===name.trim()))throw Error('请输入未使用的名称。');
 const row={name:name.trim()};
 if(kind==='card')row.saved=cardSnapshot(v);
 if(kind==='preset'){
  row.settings=Object.fromEntries(['entry','baiGroup'].filter(k=>v.presetContent?.[k]).map(k=>[k,v.presetContent[k]]));
  if(!Object.keys(row.settings).length)throw Error('先设置预设条目或柏宝箱分组。');
 }
 if(kind==='title'){
  row.settings=titleSettings(v,page);
  if(!row.settings)throw Error('请先设置页头文字或主图。');
 }
 storage.setItem(keys[kind],JSON.stringify([row,...rows]));
}
export function applyLibrary(work,library){
 if(library?.card){
  for(const [k,v] of Object.entries(restoreCard(k=>work[k],library.card))){
   if(v==null)delete work[k];else work[k]=v;
  }
 }
 if(library?.preset)work.presetContent=composeLayout(work.presetContent??{},library.preset,false);
 for(const [p,settings] of Object.entries(library?.title??{})){
  const next=titleLayout(work.pageHeadContent,p,settings);
  if(next)work.pageHeadContent=next;else delete work.pageHeadContent;
 }
}
export function mountLibrary(el,s,refresh){
 const kind=s.part==='card'?'card':s.shared&&s.targets.length===1?'title':s.part==='sliderTip'?'preset':null;
 el.hidden=!kind;
 if(!kind){el.open=false;return}
 el.innerHTML='<summary>我的'+names[kind]+'布局</summary><small>保存到当前浏览器。载入后先预览，应用到草稿后可撤销。'+(kind==='title'?'仅保存文字和主图，保留目标页独立图层。':kind==='preset'?'保留目标页颜色和全局库。':'载入会替换卡片排版与装饰。')+'</small><div><input placeholder="布局名称" aria-label="布局名称" maxlength="48"><button>保存布局</button></div><div data-saved></div><small role="status"></small>';
 if(kind==='title'){
  el.querySelector('div').insertAdjacentHTML('beforebegin','<small data-title-required>请先设置页头文字或主图。</small>');
  syncTitleSave(el,s);
 }
 const status=el.lastElementChild,doc=el.ownerDocument;
 function list(){
  const target=el.querySelector('[data-saved]');target.replaceChildren();
  try{
   for(const row of libraryRows(doc.defaultView.localStorage,kind)){
    const b=doc.createElement('button');b.textContent='试用 · '+row.name;target.append(b);
    b.onclick=()=>{
     const lib=s.edits.library??={};
     if(kind==='card'){
      lib.card=row.saved;
      for(const k of ['card','footer','paging','reasoning'])delete s.choices[k];
      delete s.edits.messageGrid;delete s.edits.exitGrid;delete s.edits.gridWallpaper;s.gridOff=false;
     }else if(kind==='preset'){lib.preset=row.settings;for(const k of Object.keys(row.settings))delete s.choices[k];}
     else{
      (lib.title??={})[s.page]=row.settings;
      delete s.choices[s.part];delete s.edits[s.page];
     }
     const matches=kind==='card'?/^(area|photo)\/|^chat\/(?!chat)/:kind==='preset'?/^detail\/presets\//:new RegExp('^head/'+s.page+'/');
     s.sizes=new Map([...s.sizes].filter(([k])=>!matches.test(k)));
     status.textContent='正在试用「'+row.name+'」';
     void refresh(s,s.part);
    };
   }
  }catch(e){status.textContent=e.message}
 }
 el.querySelector('button').onclick=()=>{
  try{
   const input=el.querySelector('input');
   saveRow(doc.defaultView.localStorage,kind,input.value,s.result?.values??s.base,s.page);
   input.value='';list();status.textContent='已保存到本机。';
  }catch(e){status.textContent=e.name==='QuotaExceededError'?'浏览器空间不足，未保存。':e.message}
 };
 el.ontoggle=()=>{if(el.open)list()};
 if(el.open)list();
}
