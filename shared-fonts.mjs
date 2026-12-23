import {createAssetLibrary,WORKBENCH_ASSET_DB} from './asset-library.mjs';
import {FONT_LIBRARY,hostedFontUrl,isExternalFontId,workFontId,normalizeFontDescriptor} from './font-library.mjs';

const origin='https://assets.lemonadeonice.com';
function asset(path,folder) {
  if (typeof path!=='string') throw Error();
  const url=new URL(path,origin);
  if(url.origin!==origin || url.username || url.password || url.search || url.hash ||
     !url.pathname.startsWith('/fonts/'+folder+'/')) throw Error();
  return url.href;
}

export function publicFontRecords(data) {
  const entries=new Map();
  for(const row of Array.isArray(data?.fonts)?data.fonts:[]) {
    try {
      if(typeof row?.id!=='string'||!/^[a-z0-9-]{1,72}$/.test(row.id)||entries.has(row.id)) continue;
      const revision='catalog-'+row.id;
      const font=normalizeFontDescriptor({name:row.name,faces:[{url:asset(row.url,'files'),weight:row.weight}]});
      const sample=asset(row.sample,'samples');
      if(!sample.endsWith('.webp'))continue;
      entries.set(row.id,{revision,...font,sample,language:row.language==='en'?'en':'zh',license:typeof row.license==='string'?row.license.slice(0,80):''});
    } catch {/* An invalid entry must not disable the rest of the menu. */}
  }
  return [...entries.values()];
}

// Share one small request across inspector redraws. Saved works retain their own URLs.
let request,refreshAt=0,fonts=[];
export async function publicFontCatalog(retry=false){
  if(typeof window==='undefined') return [];
  if(Date.now()<refreshAt&&(!retry||fonts.length))return fonts;
  if(!request) {
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),20000);
    request=fetch(origin+'/fonts/catalog.json',{credentials:'omit',redirect:'error',signal:controller.signal})
      .then(response=>{if(!response.ok)throw Error();return response.json()})
      .then(data=>{fonts=publicFontRecords(data);refreshAt=Date.now()+60000})
      .catch(()=>{refreshAt=Date.now()+30000})
      .finally(()=>{clearTimeout(timer);request=null});
  }
  await request;
  return fonts;
}

// Keep project and personal references intact. Suppress only identical public choices.
function hostedId(record) {
  const [face]=record.faces;
  return record.faces.length===1 && Object.keys(FONT_LIBRARY).find(id=>
    hostedFontUrl(id)===face.url && FONT_LIBRARY[id].weight===face.weight);
}

export async function sharedFontRecords(library,onLocal) {
  const local=async()=>{
    const db=library ?? createAssetLibrary({databaseName:WORKBENCH_ASSET_DB});
    try{return await db.listFonts()}
    finally{if(!library)db.close()}
  };
  const pending=publicFontCatalog();
  const saved=await local().catch(()=>[]);
  if(request&&saved.length)onLocal?.([...fonts.filter(row=>!hostedId(row)),...saved]);
  const published=await pending;
  return [...published.filter(row=>!hostedId(row)),...saved];
}

// The status renderer uses a single file URL. Keep distinct weights selectable
// without colliding with the original family when both occur in one theme.
export async function listSharedFonts(library,onLocal) {
  const records=await sharedFontRecords(library,onLocal&&((rows)=>onLocal(singleFaces(rows))));
  return singleFaces(records);
}

function singleFaces(records) {
  return records.flatMap(({revision,name,faces})=>
    faces.map(({url,weight},i)=>{
      if (faces.length===1) return {id:workFontId(revision),name,url,weight};
      const suffix=' · '+weight;
      const label=Array.from(name).reduce((s,c)=>s.length+c.length<=80-suffix.length?s+c:s,'');
      return {id:workFontId(revision+'-face-'+i),name:label+suffix,url,weight};
    })).filter(face=>face.url.startsWith('https://'));
}

// Leave system choices, inheritance and the manual URL control at the top.
export function groupFontChoices(select) {
  const current=select.value;
  const catalogById=new Map(fonts.map(font=>[workFontId(font.revision),font]));
  for (const font of fonts) {
    const id=hostedId(font);
    if(id)catalogById.set(id,font);
  }
  const groups=new Map(['中文','英文','我的字体'].map(label=>{
    const group=document.createElement('optgroup');
    group.label=label;
    group.dataset.fontGroup='';
    return [label,group];
  }));
  const visible=[];
  for(const option of [...select.options]){
    const id=option.value;
    const builtin=Object.hasOwn(FONT_LIBRARY,id);
    if(!builtin&&!isExternalFontId(id))continue;
    const font=catalogById.get(id);
    const language=builtin?(id==='bodoni-moda'?'en':'zh'):font?.language;
    const label=language==='en'?'英文':language==='zh'?'中文':'我的字体';
    groups.get(label).append(option);
    visible.push({id,label,name:option.textContent,sample:font?.sample,license:font?.license||(hostedFontUrl(id)?'外链字体':builtin?'内置字体':'')});
  }
  select.querySelectorAll('[data-font-group]').forEach(group=>group.remove());
  for(const group of groups.values())if(group.childElementCount)select.append(group);
  select.value=current;
  let row=select.closest('[data-font-samples]');
  if(!visible.length&&!row)return;
  if(!row){
    row=document.createElement('span');
    row.dataset.fontSamples='';
    row.style.cssText='display:flex;align-items:stretch;min-width:0;gap:4px';
    const open=document.createElement('button');
    open.type='button';
    open.textContent='样张';
    open.setAttribute('aria-label','查看字体样张');
    open.setAttribute('aria-haspopup','dialog');
    open.style.cssText='flex:none;width:auto;min-width:0;padding:0 6px;font-size:12px;white-space:nowrap';
    select.style.cssText+=';min-width:0;flex:1 1 auto;text-overflow:ellipsis';
    select.before(row);
    row.append(select,open);
  }
  const button=row.lastElementChild;
  button.hidden=!visible.length;
  button.onclick=event=>{
    event.preventDefault();
    if(select.disabled)return;
    showSamples(select,visible);
  };
}

function showSamples(select,records) {
  const host=document.createElement('div');
  const root=host.attachShadow({mode:'open'});
  root.innerHTML=`<style>
    dialog{width:min(560px,92vw);max-height:82dvh;padding:0;border:1px solid #d3d8e6;border-radius:14px;
      background:#f6f8fc;color:#263451;font:14px/1.5 system-ui;box-shadow:0 14px 50px #10244933}
    dialog::backdrop{background:#16254154}
    header{display:flex;align-items:center;justify-content:space-between;padding:10px 14px;background:white;position:sticky;top:0}
    nav{display:flex;gap:6px;padding:8px 12px 0}
    section{padding:12px;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,205px),1fr));gap:10px}
    button{font:inherit;color:inherit;text-align:left;padding:7px 10px;border:1px solid #d2d9e8;border-radius:8px;background:white;cursor:pointer;overflow-wrap:anywhere}
    button:hover,button:focus-visible,button[aria-pressed=true]{outline:2px solid #6872ad}
    section[hidden]{display:none}
    small{display:block;color:#58637a}
    img{display:block;width:100%;object-fit:contain;margin:6px auto}
  </style><dialog aria-label="绘境字体样张"><header><strong>绘境字体 · 点选应用</strong><button>关闭</button></header><nav aria-label="字体分类"></nav></dialog>`;
  document.body.append(host);
  const dialog=root.querySelector('dialog');
  dialog.onclose=()=>host.remove();
  root.querySelector('button').onclick=()=>dialog.close();
  const active=records.find(item=>item.id===select.value)?.label;
  const panels=new Map();
  for(const label of ['中文','英文','我的字体']){
    const tab=document.createElement('button');
    tab.textContent=label;
    const panel=document.createElement('section');
    panel.setAttribute('aria-label',label);
    panels.set(label,panel);
    root.querySelector('nav').append(tab);
    dialog.append(panel);
    tab.onclick=()=>{
      for(const button of root.querySelectorAll('nav button'))button.setAttribute('aria-pressed',String(button===tab));
      for(const item of panels.values())item.hidden=item!==panel;
      dialog.scrollTop=0;
    };
    if(!records.some(item=>item.label===label))panel.textContent='暂无字体';
  }
  for(const {id,label,name,sample,license} of records){
    const tile=document.createElement('button');
    tile.setAttribute('aria-pressed',String(select.value===id));
    tile.textContent=name;
    if(sample){
      const img=new Image();
      img.alt='样张暂不可用';
      img.loading='lazy';
      img.referrerPolicy='no-referrer';
      img.src=sample;
      tile.append(img);
    }
    const note=document.createElement('small');
    note.textContent=license;
    if(license)tile.append(note);
    tile.onclick=()=>{
      dialog.close();
      if(select.value===id||!select.isConnected)return;
      select.value=id;
      select.dispatchEvent(new Event('input',{bubbles:true}));
      select.dispatchEvent(new Event('change',{bubbles:true}));
    };
    panels.get(label).append(tile);
  }
  const first=active||[...panels.keys()].find(label=>records.some(record=>record.label===label));
  [...root.querySelectorAll('nav button')].find(tab=>tab.textContent===first).click();
  dialog.showModal();
}
