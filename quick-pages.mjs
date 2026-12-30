import {pages,pageOptions} from './layout-navigation.mjs';
import {headings} from './layout-starters.mjs';
import {details,lists,detailValue,sceneOf} from './layout-fields.mjs';
import {subtitlePages,titlePages,defaults} from './layout-native-head.mjs';
import {NATIVE_TITLE_TEXT} from './page-head-native.mjs';
import {uniqueId} from './unique-id.mjs';
import {TAVERN_PAGES} from './tavern-page-roots.mjs';
import {mountLibrary,syncTitleSave} from './layout-library.mjs';

const names={...headings,home:'首页',characters:'角色'};
const all=Object.keys(names);
function exclusiveKeys(p){
   const keys=pages[p][1].filter(k=>!k.startsWith('heading-')&&k!=='fold');
   if(p==='presets')keys.unshift('entry');
   return keys;
}
const special=all.filter(p=>exclusiveKeys(p).length);
const head=p=>'heading-'+p;
const preset={
 entry:['提示词条目','',[['1','紧凑列表'],['2','分隔列表'],['3','直角卡片'],['4','圆角卡片']]],
};
export {names as quickNames,special,exclusiveKeys,preset};
export const headDimensions=[['height','区域高度',600,160],['side','左右留白',160,0],['top','上方留白',160,0],['bottom','下方间距',160,0]];
const escape=v=>String(v??'').replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
const pick=(items,v,attr)=>'<select '+attr+'>'+items.map(([k,n])=>'<option value="'+k+'" '+(v===k?'selected':'')+'>'+n+'</option>').join('')+'</select>';
const section=(label,body)=>'<section><h4>'+label+'</h4>'+body+'</section>';
const tip=t=>t?'<small>'+t+'</small>':'';
function modeOf(s,p){
 const h=(s.result?.values??s.base).pageHeadContent?.pages?.[p];
 if(s.choices[head(p)])return s.choices[head(p)];
 if(h?.image&&h.image.visible!==false){
   if(h.layers?.some(l=>l.visible!==false&&l.id===(p==='settings'?'desktop-page-':'paper-'+p+'-')+'title'))return 'paper';
   return h.titleDisplay==='image'||p==='characters'&&h.titleDisplay==='both'?'image':'banner';
 }
 if(h?.title?.text&&h.title.visible!==false&&(p==='home'||['both','new'].includes(h.titleDisplay)))return 'new';
 return h?.geometry?.reserve?'blank':'native';
}
function icon(id,group){
 const rect=(x,y,w,h,r=2)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'"/>';
 const line=(y,x=8,w=48)=>rect(x,y,w,2);
 const picture='<path d="M5 25 21 10 35 22 46 12 60 25Z"/><circle cx="36" cy="7" r="3"/>';
 const outline=(y,r)=>'<rect x="5" y="'+y+'" width="54" height="11" rx="'+r+'" style="fill:none;stroke:currentColor;stroke-width:1.6"/>'+line(y+4.5,11,26);
 if(group==='entry'){
  const rows=line(5,9,36)+line(14,9,29)+line(23,9,41);
  const art=[null,rows,line(5,9,33)+line(14,3,58)+line(23,9,40),outline(2,0)+outline(17,0),outline(2,5)+outline(17,5)][id];
  return '<svg aria-hidden="true" viewBox="0 0 64 32">'+art+'</svg>';
 }
 const drawing={
 blank:'<rect x="4" y="3" width="56" height="24" rx="4" stroke="currentColor" stroke-dasharray="3 3" fill="none"/>',
 new:line(10,12,40)+line(17,22,20),image:picture,banner:picture+line(29,20,24),
 paper:rect(6,6,3,18)+line(9,14,38)+line(16,14,24),rows:rect(5,3,10,10,5)+rect(5,18,10,10,5)+line(7,20,36)+line(22,20,36),
 illustrated:rect(4,4,23,23,5)+line(10,31,28)+line(17,31,20),side:rect(5,3,18,24)+line(8,27,30)+line(17,27,30),
 cover:rect(5,3,54,16)+line(24),pair:rect(5,3,25,24)+rect(34,3,25,24),
 '1':rect(6,2,3,26)+line(6,13,43)+line(14,13,43)+line(22,13,43),
 '2':rect(5,3,54,10,5)+rect(5,17,54,10,5),'3':rect(5,3,54,10,0)+rect(5,17,54,10,0),
 '4':line(4)+line(25),cards:rect(4,2,56,11)+rect(4,17,56,11)
 }[id]??line(5)+line(14)+line(23);
 return '<svg aria-hidden="true" viewBox="0 0 64 32">'+drawing+'</svg>';
}
export function pageDesk(panel,get,host,refresh,preview,status){
 const root=panel.ownerDocument.createElement('div');
 root.className='qdesk';
 const body=panel.querySelector('.mix-body');
 body.prepend(root);
 const library=panel.querySelector('[data-personal]');
 let tracking=false,events=[];
 function render(){
  const s=get();if(!s?.desk)return;
  const common=s.desk==='shared',p=s.page,work=s.result?.values??s.base;
  const preserve=body.scrollTop;
  const focused=root.getRootNode().activeElement;
  const focusId=root.contains(focused)?focused?.dataset.q:null;
  events=[];
  const bind=fn=>'data-q="'+(events.push(fn)-1)+'"';
  const update=async(key=s.part)=>{
   if(key!==s.scene.key){s.scene={page:p,key};host.scene(p,key)}
   await refresh(s,key);
   if(get()===s&&s.desk)render();
  };
  const btn=(n,on,fn,attrs='')=>'<button type="button" '+bind(fn)+' aria-pressed="'+on+'" '+attrs+'>'+n+'</button>';
  const toggle=(n,on,fn,mixed=false,attr='')=>
   '<label class="qrow"><b>'+n+'</b><input type="checkbox" class="qSwitch" '+
   (mixed?'data-partial aria-description="部分开启，点击全部开启"':'role="switch"')+' '+attr+' '+bind(el=>fn(el.checked))+(on?' checked':'')+'></label>';
  const numeric=(name,min,max,value,apply)=>{
   const n=Number.isFinite(value)?value:min;
   const event=bind(el=>{if(el.value!==''&&el.validity.valid)apply(+el.value);else el.value=Number.isFinite(value)?value:''});
   return '<div class="qnum'+(value==='不同'?' qmixed':'')+'"><span>'+name+'</span>'+(value==='不同'?'<small class="different">多种数值</small>':'')+'<input aria-label="'+name+'滑动调节" type="range" min="'+min+'" max="'+max+'" value="'+n+'" '+event+'><input aria-label="'+name+'" type="number" min="'+min+'" max="'+max+'" value="'+(Number.isFinite(value)?value:'')+'" placeholder="'+(value==='不同'?'不同':'默认')+'" '+event+'><small>px</small></div>';
  };
  const seg=(items,v,fn,pics=false)=>'<div class="qseg '+(pics?'pics':'')+'">'+items.map(([k,n,d])=>btn((pics?icon(k,pics):'')+n,v===k,el=>fn(k,el),'title="'+escape(d||n)+'" data-pick="'+k+'"')).join('')+'</div>';
  const active=all.filter(id=>s.scope.has(id)); const allowed=id=>s.scope.has(sceneOf(id));
  const distinct=a=>new Set(a).size>1?'不同':a[0];
  const sizes=(paths,value,kind)=>{
   const next=new Map(s.sizes);
   for(const k of paths){
    if(k.startsWith('head/')&&k.endsWith('/height'))next.set(k.slice(0,-6)+'mode','fixed');
    next.delete(k);next.set(k,value);
   }
   if(kind&&s.scene.key!==kind){s.scene={page:p,key:kind};host.scene(p,kind)}
   const error=preview(next,tracking);
   if(tracking)return;
   if(error)panel.querySelector('[data-issue]').textContent=error;
   render();
  };
  function fields(key){
   const [label,ids,spec]=details[key];
   const group=ids.filter(id=>common?allowed(id):sceneOf(id)===p);
   if(!group.length)return '';
   let html=common?tip(group.map(id=>lists[id]?.[2]??names[id]).join(' · ')):'';
   if(key==='entrySpacing')html+=tip('条目间距只调节相邻卡片之间的空隙。');
   for(const [k,[name,min,max]] of Object.entries(spec)){
    const eligible=group.filter(id=>k!=='pagination'||lists[id][1]);
    if(!eligible.length)continue;
    const v=distinct(eligible.map(id=>detailValue(work,id,k)));
    const apply=value=>sizes(eligible.map(id=>'detail/'+id+'/'+k),value,key);
    if(max===undefined&&v==='不同')html+=tip('多种设置')
    html+=max===undefined?'<b>'+name+'</b>'+seg(Object.entries(min),v,apply):numeric(name,min,max,v,apply);
   }
   return section(label,html);
  }
  function template(key){
   if(details[key])return fields(key);
   const [label,,opts]=preset[key]??pageOptions[key];
   const selected=s.choices[key]??(key==='bar'?(work.topbarIsland?.enabled?'island':'native'):work.pageToolbars?.[({extensionTools:'extensions',worldTools:'worldbook'})[key]??key]);
   const pics=['entry','characters','worldCards','extensionTools','characterDetail','recent'].includes(key);
   const title=label+(pics?' · 布局模板':'');
   return section(title+(s.choices[key]?btn('重置',false,()=>{delete s.choices[key];update(key)},'class="qreset"'):opts.some(([k])=>k===selected)?'':'<small>沿用作品</small>'),seg(opts,selected,k=>{
    if(key==='worldCards'||key==='entry'){
     const page=key==='entry'?'presets':'worldbook';
     for(const field of ['gap','side','vertical','top','bottom'])s.sizes.delete('detail/'+page+'/'+field);
    }
    s.choices[key]=k;update(key);
   },pics?key:false)+(key==='bar'&&selected==='island'?tip('灵动岛的小球收放和拖动需要配套插件。'):key==='characters'?tip('三种布局都会调整窄屏工具栏。'):''));
  }
  function header(){
   const types=active.map(id=>modeOf(s,id)),mode=modeOf(s,p);
   const mixed=new Set(types).size>1;
   const on=active.length>0&&types.every(v=>v!=='native');
   let html=toggle('顶部装饰区',on,checked=>{
    for(const id of active){
     const k=head(id),current=modeOf(s,id);
     if(!checked){s.restoreHead[id]=s.choices[k]??null;s.choices[k]='native'}
     else if(current==='native'){
      if(s.restoreHead[id]===null)delete s.choices[k];else s.choices[k]=s.restoreHead[id]??'blank';
     }
    }
    update();
   },mixed&&!on,'data-head-switch');
   if(allowed(p)&&work.pageHeadContent?.pages[p]?.layers?.some(l=>l.visible!==false&&!l.id.startsWith('paper-'+p+'-')&&!l.id.startsWith('desktop-page-')))html+=tip('保留独立装饰图层。');
   if(!on)return section('',html);
   for(const [key,name,max,fallback] of headDimensions){
    const ids=active.filter(id=>key!=='side'&&key!=='top'||id!=='home');
    if(!ids.length)continue;
    const v=distinct(ids.map(id=>work.pageHeadContent?.pages[id]?.geometry?.[key]??fallback));
    html+=numeric(name,key==='height'?40:0,max,v,value=>sizes(ids.map(id=>'head/'+id+'/'+key),value,head(p)));
   }
   const choices=[['blank','留白','预留空白'],['new','文字'],['image','图片'],['paper','图文'],['banner','头图','头图与原标题']];
   const supports=(id,k)=>id!=='home'||!['paper','banner'].includes(k);
   const available=choices.filter(([k])=>active.some(id=>supports(id,k)));
   const selected=mixed
    ?available.find(([k])=>k===s.lastDesign&&active.every(id=>!supports(id,k)||modeOf(s,id)===k))?.[0]
    :types[0];
   const apply=k=>{
    if(get()!==s||!available.some(([key])=>key===k))return;
    s.lastDesign=k;
    for(const id of active.filter(id=>supports(id,k))){
     const old=work.pageHeadContent?.pages[id]?.geometry;
     if(old?.mode==='fixed'&&old.height)(s.edits[id]??={}).fixedHeight=old.height;
     s.choices[head(id)]=k;
    }
    update();
   };
   html+='<h4>装饰区布局模板'+(mixed&&!selected?'<small>多种布局</small>':'')+'</h4>'+seg(available,selected,apply,true);
   if(['paper','banner'].includes(selected)&&allowed('home'))html+=tip('首页不套用此模板。');
   if(allowed(p)&&['paper','banner','image'].includes(mode))html+=btn('更换本页主图',false,el=>host.pickImage(el,asset=>({afterClose(){(s.edits[p]??={}).asset={...asset,id:uniqueId()};s.choices[head(p)]=mode;update()}})));
   return section('',html);
  }
  function native(){
   const titleIds=active.filter(id=>titlePages.includes(id)),subIds=active.filter(id=>subtitlePages.includes(id));
   const row=id=>((s.edits.nativeHead??={})[id]??={});
   const words=id=>work.pageHeaderAppearance?.[id]?.subtitle?.texts??{};
   const enabled=id=>Object.values(words(id)).some(t=>t.trim());
   const complete=id=>Object.keys(NATIVE_TITLE_TEXT[id]).every(k=>words(id)[k]?.trim());
   if(!titleIds.length)return '';
   const flags=titleIds.map(id=>!!work.pageHeaderAppearance?.[id]?.modifyLayout);
   let html=toggle('整理原标题与按钮',flags.every(Boolean),v=>{for(const id of titleIds)row(id).modifyLayout=v;update()},new Set(flags).size>1);
   if(subIds.length){
    html+=toggle('显示副标题',subIds.every(complete),v=>{
     for(const id of subIds){
      if(!v){if(enabled(id))s.savedWords[id]={...words(id)};row(id).texts={}}
      else {
       const current=enabled(id)?words(id):s.savedWords[id]??{};
       row(id).texts=Object.fromEntries(Object.keys(NATIVE_TITLE_TEXT[id]).map(k=>[k,current[k]?.trim()?current[k]:defaults(id,k)]));
      }
     }
     update();
    },subIds.some(enabled)&&!subIds.every(complete));
    if(allowed(p)&&subIds.includes(p)&&enabled(p)){
     if(['new','image','paper'].includes(modeOf(s,p)))html+=tip('当前模板替换了原标题，恢复原标题后可见其副标题。');
    }
   }
   return section('页面标题',html);
  }
  let html='<div class="qrow"><b>'+(common?'预览页面':'设计页面')+'</b>'+pick((common?all:special).map(id=>[id,names[id]]),p,(common?'data-head-preview':'data-mix-page')+' aria-label="选择页面" '+bind(el=>{open(s.desk,el.value)}))+'</div>';
  if(common){
   html=html.replace('class="qrow"','class="qrow" hidden')+(!active.length?'<small role="status">请先勾选页面</small>':!allowed(p)?tip(names[p]+'未勾选'):'');
   const jump=bind(()=>{
    const panel=root.querySelector('.targets');
    panel.querySelector('button').focus({preventScroll:true});
    panel.scrollIntoView({block:'nearest'});
   });
   html+='<button type="button" class="scopeJump" '+jump+'>顶部装饰与标题 · '+(active.length===all.length?'全部 '+all.length+' 页':active.length+' / '+all.length+' 页')+'<span>调整范围 ↓</span></button>';
   html+=header()+native();
   html+='<details '+(s.more?'open':'')+'><summary>高级设置</summary>'+fields('entrySpacing')+fields('avatarList')+fields('listTools')+'<p class=scopeNote>以下两项对整个酒馆生效</p>'+template('fold')+template('bar')+'</details>';
   html+=scopePanel(s,bind,update);
  }else{
   html+=exclusiveKeys(p).map(template).join('');
  }
  root.innerHTML=html;decorate(s);
  // ARIA switches are binary. Expose a partial switch as a native mixed checkbox.
  for(const el of root.querySelectorAll('[data-partial]'))el.indeterminate=true;
  if(common&&!active.length){
   for(const el of root.querySelectorAll(':is(input,button,select):not(.targets *,.scopeJump)'))el.disabled=true;
  }
  if(root.querySelector('details'))root.querySelector('details').ontoggle=e=>{if(e.target.isConnected)s.more=e.target.open};
  if(focusId)root.querySelector('[data-q="'+focusId+'"]')?.focus({preventScroll:true});
  if(common){
   const show=s.scope.size===1&&allowed(p)&&modeOf(s,p)!=='native'
   if(show&&library.hidden)mountLibrary(library,s,async(state,key)=>{
   if(state.desk==='exclusive'&&state.page==='presets'&&state.edits.library?.preset){
    key=state.edits.library.preset.entry?'entry':'baiGroup';
    state.scene={page:state.page,key};host.scene(state.page,key);
   }
   await refresh(state,key);render()
  })
   if(show)syncTitleSave(library,s)
   library.hidden=!show
  }
  body.scrollTop=preserve;
 }
 function open(which,page){
  if(which==='exclusive'&&page&&!special.includes(page))which='shared';
  const s=get();
  const common=which==='shared';s.scope??=new Set(all);
  const p=page??(common?all:special).find(id=>id===s.page)??(common?s.lastHead:s.lastPage)??'presets';
  s.desk=which;s.page=p;s.shared=common;s.native=s.sizing=false;
  if(common)s.lastHead=p;else s.lastPage=p;
  s.targets=common?[...s.scope]:[];
  s.part=common?head(p):pages[p][1][0];
  s.scene={page:p,key:s.part};
  panel.dataset.desk=which;panel.dataset.quickPage=p;
  for(const key of ['shared','exclusive','other-pages','chat-layout'])panel.querySelector('[data-'+key+']').setAttribute('aria-pressed',key===which||key==='other-pages');
  panel.querySelector('[data-page-scope]').hidden=false;
  mountLibrary(library,s,async(state,key)=>{
   if(state.desk==='exclusive'&&state.page==='presets'&&state.edits.library?.preset){
    key=state.edits.library.preset.entry?'entry':'baiGroup';
    state.scene={page:state.page,key};host.scene(state.page,key);
   }
   await refresh(state,key);render()
  });
  host.paint(s.result?.values??s.base);host.scene(p,s.part);
  render();status(s.error);body.scrollTop=0;
 }
 const act=el=>{if(el?.dataset.q!==undefined)events[el.dataset.q]?.(el)};
 root.onclick=e=>{e.stopPropagation();act(e.target.closest('button'))};
 root.oninput=e=>{
  const el=e.target;if(el.type!=='range')return;
  const value=el.parentElement.querySelector('input[type=number]')
  value.value=el.readPixels?el.readPixels():el.value;
  tracking=true;try{act(value)}finally{tracking=false}
 };
 root.onchange=e=>{
  const el=e.target
  if(el.readPixels){const n=el.parentElement.querySelector('input[type=number]');n.value=el.readPixels();act(n)}
  else act(el)
 };
 function mask(s){
  const c={...s.choices},e={...s.edits}
  const filter=obj=>Object.fromEntries(Object.entries(obj).filter(([k])=>s.scope.has(k)))
  for(const id of all)if(!s.scope.has(id)){delete c[head(id)];delete e[id]}
  if(e.nativeHead)e.nativeHead=filter(e.nativeHead)
  if(e.library?.title)e.library={...e.library,title:filter(e.library.title)}
  return [c,e]
 }
 function maskSizes(s,values){
  return new Map([...values].filter(([path])=>{
   const [kind,id,field]=path.split('/')
   if(kind==='head'||kind==='detail'&&(['gap','side','vertical','search','pagination'].includes(field)||field.startsWith('characterRows.')))return s.scope.has(sceneOf(id))
   return true
  }))
 }
 function scopePanel(s,bind,update){
  const apply=ids=>{s.scope=new Set(ids);s.targets=[...s.scope];update()}
  const count=s.scope.size
  return '<section class="targets"><h4>应用于哪些页面<small>'+count+' / '+all.length+'</small></h4><div class="scopeActions">'+
   '<button type="button" data-scope="all" '+bind(()=>apply(all))+'>全选</button><button type="button" data-scope="none" '+bind(()=>apply([]))+'>取消全选</button></div><div class="targetsList">'+all.map(id=>{
    const checked=s.scope.has(id)
    return '<label><input type=checkbox data-target="'+id+'" '+(checked?'checked ':'')+bind(el=>{const set=new Set(s.scope);if(el.checked)set.add(id);else set.delete(id);apply(set)})+'>'+names[id]+'</label>'
   }).join('')+'</div></section>'
 }
 const ownerDoc=panel.ownerDocument
 const style=ownerDoc.createElement('style');style.textContent=customStyle+selectionStyle;panel.append(style)
 const fine=ownerDoc.createElement('dialog')
 fine.className='fine293'
 fine.innerHTML='<form><b></b><div><button type=button aria-label="减少">−</button><input type=number inputmode=numeric required aria-label="精调数值"><button type=button aria-label="增加">＋</button><small>px</small></div><div><button type=button>取消</button><button type=submit>确定</button></div></form>'
 panel.append(fine)
 fine.onkeydown=e=>e.stopPropagation();fine.onclick=e=>e.stopPropagation()
 function decorate(s){
  const bench=panel.closest('.workbench'),grip=panel.querySelector('[data-grip]')
  if(!grip.dataset.bound){
   grip.dataset.bound='1'
   const key='hj-other-preview-split',save=()=>{try{localStorage.setItem(key,String(height))}catch{}}
   let height=56,start,last=0
   function resize(n){
    height=Math.min(79,Math.max(34,n))
    bench.style.setProperty('--quick-height',height+'%')
    grip.setAttribute('aria-valuenow',Math.round(height))
   }
   try{resize(Number(localStorage.getItem(key))||56)}catch{resize(56)}
   grip.setAttribute('role','separator')
   grip.setAttribute('aria-label','上下拖动调整面板高度，双击重置')
   grip.setAttribute('aria-valuemin','34');grip.setAttribute('aria-valuemax','79')
   grip.onpointerdown=e=>{
    if(start)return
    grip.setPointerCapture(e.pointerId)
    start={y:e.clientY,id:e.pointerId,h:height,drag:false}
   }
   grip.onpointermove=e=>{
    if(start?.id!==e.pointerId)return
    const dy=start.y-e.clientY
    if(Math.abs(dy)>3)start.drag=true
    if(start.drag)resize(start.h+dy*100/panel.parentElement.clientHeight)
   }
   grip.onpointerup=e=>{
    if(start?.id!==e.pointerId)return
    if(start.drag){last=0;save()}
    else if(last&&performance.now()-last<380){resize(56);save();last=0}
    else last=performance.now()
    start=null
   }
   grip.onlostpointercapture=e=>{if(start?.id===e.pointerId)start=null}
   grip.onclick=e=>{if(!e.detail){resize(56);save()}}
   grip.onkeydown=e=>{if(['ArrowUp','ArrowDown','Home'].includes(e.key)){
    e.preventDefault();resize(e.key==='Home'?56:height+(e.key==='ArrowUp'?4:-4));save()
   }}
  }
  bindNav(host.quickDoc?.())
  const preview=panel.querySelector('header strong')
  preview.textContent=names[s.page]
  const hidden=root.querySelector('[data-head-preview]')
  if(hidden)hidden.parentElement.hidden=true
  const role=panel.querySelector('[data-preview-tone]')
  if(role){
   const sync=()=>{const dark=role.textContent==='浅底';role.setAttribute('role','switch');role.setAttribute('aria-checked',String(dark));role.dataset.caption='深底';role.setAttribute('aria-label','深底')}
   if(!role.dataset.caption)new MutationObserver(sync).observe(role,{childList:true})
   sync()
  }
  root.querySelectorAll('.qnum').forEach(row=>{
   const range=row.querySelector('[type=range]'),number=row.querySelector('[type=number]'),name=number.getAttribute('aria-label')
   const min=+range.min,max=+range.max
   const curved=name==='区域高度'&&bench.hasAttribute('data-workbench-mobile')
   if(curved){
    const v=+range.value
    range.min=0;range.max=1000;range.step='0.01'
    range.value=v<=240?(v-40)*3.25:650+(v-240)*350/360
    range.readPixels=()=>Math.round(+range.value<=650?40+range.value/3.25:240+(range.value-650)*360/350)
    range.onkeydown=e=>{
     if(!['ArrowRight','ArrowUp','ArrowDown','ArrowLeft'].includes(e.key))return
     e.preventDefault()
     const v=Math.min(max,Math.max(min,range.readPixels()+(['ArrowUp','ArrowRight'].includes(e.key)?1:-1)))
     range.value=v<=240?(v-40)*3.25:650+(v-240)*350/360
     range.dispatchEvent(new Event('input',{bubbles:true}))
     range.dispatchEvent(new Event('change',{bubbles:true}))
    }
   }
   const fill=()=>{
    range.style.setProperty('--fill',100*(range.value-range.min)/(range.max-range.min)+'%')
    if(curved)range.setAttribute('aria-valuetext',range.readPixels()+' px')
   }
   fill();range.addEventListener('input',fill)
   const put=(n,commit)=>{
    const el=commit?number:range
    el.value=n;el.dispatchEvent(new Event(commit?'change':'input',{bubbles:true}))
   }
   const key=(txt,title,act)=>{
    const b=ownerDoc.createElement('button');b.type='button';b.textContent=txt;b.setAttribute('aria-label',title+name)
    b.onclick=e=>{e.stopPropagation();e.preventDefault();act()};return b
   }
   const nudge=step=>put(Math.min(max,Math.max(min,Number(number.value||range.value)+step)),true)
   const minus=key('−','减少',()=>nudge(-1)),plus=key('＋','增加',()=>nudge(1))
   minus.disabled=number.value===''&&number.placeholder==='不同'||+number.value<=min
   plus.disabled=number.value===''&&number.placeholder==='不同'||+number.value>=max
   const edit=key('','精调',()=>{
    const exact=fine.querySelector('input'),[less,more,back]=fine.querySelectorAll('button')
    const original=number.value,oldRange=range.value
    fine.querySelector('b').textContent=name+' · '+min+'–'+max+' px'
    exact.min=min;exact.max=max;exact.value=original;exact.placeholder=original===''?'输入数值':number.placeholder

    exact.oninput=null
    const adjust=()=>{less.disabled=!exact.value||+exact.value<=min;more.disabled=!exact.value||+exact.value>=max}
    exact.oninput=adjust;adjust()
    less.onclick=()=>{exact.stepDown();adjust()};more.onclick=()=>{exact.stepUp();adjust()}
    fine.querySelector('form').onsubmit=e=>{e.preventDefault();fine.close();put(+exact.value,true)}
    const cancel=()=>{fine.close();number.value=original;range.value=oldRange;host.paint(s.result?.values??s.base);render()}
    back.onclick=cancel;fine.oncancel=e=>{e.preventDefault();cancel()}
    fine.showModal();exact.focus();exact.select()
   })
   edit.className='fineValue'
   const sync=()=>{edit.textContent=number.value?number.value+' px':number.placeholder==='不同'?'统一设置':number.placeholder}
   sync();range.addEventListener('input',()=>queueMicrotask(sync))
   for(const [button,step] of [[minus,-1],[plus,1]]){
    let timer,press
    const tick=()=>{
     if(!press||!button.isConnected)return
     const value=Math.max(min,Math.min(max,press.value+step))
     if(value===press.value)return
     press.value=value;press.repeated=true
     range.value=curved?(value<=240?(value-40)*3.25:650+(value-240)*350/360):value
     range.dispatchEvent(new Event('input',{bubbles:true}))
     timer=setTimeout(tick,95)
    }
    button.onpointerdown=e=>{
     if(!bench.hasAttribute('data-workbench-mobile')||press||e.button!==0)return
     press={id:e.pointerId,x:e.clientX,y:e.clientY,value:+number.value,repeated:false}
     button.setPointerCapture(e.pointerId)
     timer=setTimeout(tick,410)
    }
    function finish(e){
     if(!press||press.id!==e.pointerId)return
     clearTimeout(timer)
     const last=press;press=null
     if(last.repeated&&button.isConnected)put(last.value,true)
    }
    button.onpointermove=e=>{if(press&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>14)finish(e)}
    button.onpointerup=button.onlostpointercapture=button.onpointercancel=finish
    button.oncontextmenu=e=>e.preventDefault()
   }
   number.before(minus);number.after(edit,plus)
  })
 }
 function bindNav(doc){
  if(!doc||doc.__lab293)return
  doc.__lab293=true
  doc.defaultView.addEventListener('click',ev=>{
   const s=get()
   if(!ev.isTrusted||!s?.desk||fine.open||ev.composedPath().includes(panel))return
   const page=Object.keys(TAVERN_PAGES).find(id=>{
    const icon=doc.querySelector(TAVERN_PAGES[id].opener+' > .drawer-toggle')
    if(!icon)return false
    const b=icon.getBoundingClientRect()
    return b.width>0&&ev.clientX>=b.left&&ev.clientX<b.right&&ev.clientY>=b.top&&ev.clientY<b.bottom
   })
   if(!page)return
   const {opener,root}=TAVERN_PAGES[page],drawer=doc.querySelector(root)
   if(!drawer)return
   ev.preventDefault();ev.stopImmediatePropagation()
   const closing=drawer.classList.contains('openDrawer')
   if(doc.documentElement.hasAttribute('data-hj-static-preview')){
    // Preview geometry only applies to open drawers. Keep the same bounds
    // during collapse, and override the fixed height for the opening frame.
    const style=doc.createElement('style')
    const selector='html[data-hj-static-preview][data-huijing-v2-preview] body:not(.movingUI) #top-settings-holder > '+opener+'.drawer > '+root+'.drawer-content'
    if(closing){
     const css=doc.defaultView.getComputedStyle(drawer)
     const bounds=['position','top','left','width','max-width','max-height','margin','translate','transform'].map(k=>k+':'+css.getPropertyValue(k)+'!important').join(';')
     style.textContent=selector+'.closedDrawer{'+bounds+';right:auto!important;bottom:auto!important;min-height:0!important;height:0!important}'
    }else{
     style.textContent='@starting-style{'+selector+'.openDrawer{min-height:0!important;height:0!important}}'
    }
    doc.head.append(style)
    doc.defaultView.requestAnimationFrame(()=>doc.defaultView.requestAnimationFrame(()=>{
     const transitions=drawer.getAnimations().filter(a=>a.transitionProperty==='display'||a.transitionProperty==='height')
     Promise.allSettled(transitions.map(a=>a.finished)).then(()=>style.remove())
    }))
   }
   if(closing||s.page===page){
    doc.querySelector(opener+' > .drawer-toggle').click()
    return
   }
   const scroll=body.scrollTop
   open(s.desk,page)
   if(s.desk==='shared')body.scrollTop=scroll
  },true)
 }
 bindNav(ownerDoc)
 panel.getRootNode().addEventListener('load',e=>{if(e.target.tagName==='IFRAME')bindNav(e.target.contentDocument)},true)

 function locate({label,fallbackLabel}){
  const names=[...root.querySelectorAll('.qnum span,.qrow b,h4,section>b,summary')];
  const find=text=>text&&names.find(el=>el.firstChild?.textContent.trim().replace(/ · 布局模板$/,'')===text);
  const target=find(label)??find(fallbackLabel);
  if(!target)return;
  const row=target.matches('section>b,h4')?target.nextElementSibling:target.parentElement;
  const control=row?.querySelector('input,select,button');
  (target.matches('summary')?target:control)?.focus({preventScroll:true});
  target.scrollIntoView({block:'center'});
 }
 return {open,render,mask,maskSizes,locate};
}

export const deskStyle=`
.workbench .mix :is([data-grip],.mobile-scale){display:none}
.workbench[data-workbench-mobile] .mix header{position:relative;padding-top:12px}
.workbench[data-workbench-mobile] .mix header [data-grip]{display:grid;place-items:center;position:absolute;left:30%;top:-7px;width:40%;height:24px;min-height:0;touch-action:none;background:none;padding:0;cursor:ns-resize}
.workbench[data-workbench-mobile] .mix header [data-grip]::before{content:'';width:44px;height:3px;border-radius:6px;background:var(--accent);opacity:.48}
.workbench[data-workbench-mobile] .mix[data-desk] .mobile-scale{display:flex;gap:2px}
.workbench[data-workbench-mobile] .mix header .mobile-scale button{padding:0 6px;min-width:30px}

.workbench .mix:not([data-desk]) .qdesk,.workbench .mix[data-desk] .mix-body>:not(.qdesk,[data-personal]),.workbench .mix[data-desk] .mix-body>nav,.workbench .mix[data-desk] .mix-jump{display:none!important}
.workbench .mix .qdesk{
 font-size:13px;display:grid;gap:10px;grid-template-columns:minmax(0,1fr);
 & section,& details{border-top:1px solid var(--line);padding-top:12px;display:grid;gap:9px;grid-template-columns:minmax(0,1fr)}
 & details:not([open]){display:block}
 & summary{cursor:pointer;font-weight:600;padding:6px 0}
 & h4{font-size:14px;margin:2px 0;display:flex;justify-content:space-between;align-items:center}
 & h4:empty{display:none}
 & small{font-size:12px;line-height:1.6;color:inherit;opacity:.76}
 & .qrow,& .qnum{display:flex;gap:7px;justify-content:space-between;align-items:center;min-height:36px}
 & .qrow b{font-size:14px}
 & .qrow select{min-width:52%}
 & select,& input:not([type=checkbox],[type=range]){color:inherit;background:var(--surface,#fff);border:1px solid var(--line);border-radius:9px;box-sizing:border-box;min-height:36px;padding:5px 9px;font:inherit}
 & input[type=text]{width:100%;margin-top:4px}
 & input[type=number]{width:56px;text-align:center;appearance:textfield;padding:3px}
 & input::-webkit-inner-spin-button{appearance:none}
 & input[type=range]{appearance:none;flex:1;min-width:38px;width:0;height:36px;background:transparent;cursor:pointer;margin:0}
 & input[type=range]::-webkit-slider-runnable-track{height:3px;background:var(--line);border-radius:4px}
 & input[type=range]::-webkit-slider-thumb{appearance:none;width:15px;height:15px;background:white;border:2px solid var(--accent);margin-top:-6px;border-radius:50%}
 & input.qSwitch{appearance:none;width:36px;height:21px;padding:3px;box-sizing:border-box;border:0;background:color-mix(in srgb,var(--ink) 40%,var(--surface));border-radius:16px;cursor:pointer}
 & input.qSwitch:checked{background:var(--accent)}
 & input.qSwitch::before{content:'';display:block;height:15px;width:15px;background:white;border-radius:50%}
 & input.qSwitch:indeterminate{background:color-mix(in srgb,var(--accent) 68%,var(--surface))}
 & input.qSwitch:indeterminate::before{transform:translateX(7.5px);background:linear-gradient(var(--accent),var(--accent)) center/9px 2px no-repeat white}
 & input.qSwitch:disabled{opacity:.5;cursor:default}
 & input.qSwitch:checked::before{margin-left:0;transform:translateX(15px)}
 & .qseg{display:flex;flex-wrap:wrap;gap:4px;padding:3px;border-radius:11px;background:var(--tint)}
 & .qseg button{flex:1 0 auto;background:transparent;border:1px solid transparent;padding:5px 7px;border-radius:8px;font-size:13px}
 & .pics{display:grid;grid-template-columns:repeat(auto-fit,minmax(82px,1fr));background:none;padding:0;gap:6px}
 & .pics:has(> :nth-child(5)){grid-template-columns:repeat(6,minmax(0,1fr))}
 & .pics:has(> :nth-child(5)) button{grid-column:span 2}
 & .pics:has(> :nth-child(5)) button:nth-child(n+4){grid-column:span 3}
 & .pics button{border-color:var(--line);font-size:12px;padding-inline:3px}
 & .qseg button[aria-pressed=true]{color:var(--accent);background:white;border-color:var(--accent);font-weight:600}
 & .pics button[aria-pressed=true]{background:var(--tint)}
 & svg{display:block;width:54px;height:29px;fill:currentColor;opacity:.72;margin:3px auto 5px}
 & .qreset{min-height:30px;font-size:12px;padding:2px 6px;border:none;color:var(--accent)}
}
`;

export const customStyle='.workbench[data-composing] .mix[data-desk]{\n & header{padding:9px 14px;gap:8px;min-height:42px;align-items:center}\n & header strong{font-size:15px;color:var(--ink);font-weight:600}\n & header strong:before{content:"预览 · ";font-size:12px;font-weight:400;opacity:.68}\n & header span:has([data-size]){background:var(--tint);border-radius:10px;padding:3px;display:flex}\n & header [data-size]{border:0;min-height:32px;border-radius:8px;padding:0 11px}\n & header [data-size][aria-pressed=true]{background:white;box-shadow:0 1px 4px #19294421;font-weight:600}\n & header [data-preview-tone]{font-size:0;display:flex;align-items:center;gap:6px;background:none;border:0;padding:0}\n & header [data-preview-tone]:before{content:attr(data-caption);font-size:13px}\n & header [data-preview-tone]:after{content:"";width:32px;height:19px;border-radius:16px;background:radial-gradient(circle at 10px 50%,white 6px,transparent 7px),#909eb0}\n & header [aria-checked=true]:after{background:radial-gradient(circle at 22px 50%,white 6px,transparent 7px),var(--accent)}\n & .layout-tabs button{font-size:15px}\n & .qdesk{font-size:14px;gap:14px}\n & .qdesk section{padding-top:14px;gap:7px}\n & .qdesk section:first-of-type{border:0;padding-top:0}\n & .qdesk h4,& .qdesk summary,& .qrow:has([data-head-switch]) b{font-size:15px;font-weight:650}\n & .qrow b{font-weight:400}\n & .qdesk small,.scopeNote{font-size:12px;line-height:1.55;color:inherit;opacity:.78}\n & .qnum{gap:4px;min-height:43px}\n & .qnum span{min-width:5em}\n & .qnum button{padding:0;min-width:30px;border:0;background:var(--tint);font-size:16px;border-radius:8px}\n & .qnum input[type=range]{margin-inline:6px}\n & .qnum input[type=number]{width:46px}\n & .qnum .fineValue{display:none}\n & .qdesk .qseg{background:var(--tint);padding:4px;gap:2px;border-radius:12px}\n & .qdesk .qseg button{border:0;color:inherit;font-size:13px;background:transparent;padding:6px 4px;min-height:38px}\n & .qdesk .qseg button[aria-pressed=true]{background:white;color:var(--accent);font-weight:650;box-shadow:0 1px 5px #19294424}\n & .qdesk .pics{display:flex;flex-wrap:nowrap}\n & .qdesk .pics button{flex:1 1 0;grid-column:auto;position:relative;overflow-wrap:anywhere}\n & .qdesk .pics button[aria-pressed=true]:after{content:"✓";position:absolute;right:3px;top:1px;font-size:11px}\n & .qdesk .pics svg{width:80%;max-width:44px;height:26px;margin:3px auto 5px}\n & .targetsList{display:grid;grid-template-columns:1fr 1fr;gap:0 12px}\n & .targetsList label{display:flex;align-items:center;gap:7px;min-height:42px;cursor:pointer}\n & .targetsList input[data-target]{appearance:none;width:18px;height:18px;min-height:0;padding:0;box-sizing:border-box;flex:none;background:white;border:1.4px solid #9caec5;border-radius:5px;cursor:pointer}\n & .targetsList input[data-target]:checked{border-color:var(--accent);background:var(--accent) url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2716%27 height=%2716%27%3E%3Cpath d=%27M3 8l3 3 7-7%27 stroke=%27white%27 stroke-width=%272%27 fill=%27none%27/%3E%3C/svg%3E") center/contain no-repeat}\n & .targetsList input[data-target]:focus-visible{outline:2px solid var(--accent);outline-offset:2px}\n & .targetsList input[data-target]:disabled{cursor:default}\n @media(forced-colors:active){ & .targetsList input[data-target]{appearance:auto} }\n & .scopeActions{display:flex;gap:9px}\n & .scopeActions button{font-size:13px;border-radius:9px}\n & .fine293{width:min(300px,85vw);padding:18px;color:inherit;border:none;border-radius:18px;margin:auto auto 12vh;box-shadow:0 6px 35px #12213a38}\n & .fine293::backdrop{background:#1a27471c}\n & .fine293 form div{display:flex;align-items:center;gap:9px;margin-top:14px}\n & .fine293 input{min-width:0;width:85px;text-align:center;border:1px solid var(--line);height:42px;border-radius:10px;font-size:16px}\n & .fine293 button{flex:1;min-height:44px}\n & .fine293 button[type=submit]{background:var(--accent);color:white}\n}\n.workbench[data-workbench-mobile][data-composing] .mix[data-desk]{\n & header{padding:9px 13px 0;min-height:38px;gap:3px}\n & header strong{font-size:13px}\n & header strong:before,& header span:has([data-size]),& .qnum button:not(.fineValue),& .qnum input[type=number],& .qnum small{display:none}\n & .qnum .fineValue{display:block;min-width:65px;font-size:14px;height:40px;color:var(--accent)}\n & .qdesk{padding-bottom:14px}\n}\n.workbench[data-workbench-mobile][data-composing] .mix[data-desk]{\n & header{display:flex;align-items:center;gap:5px;padding:0 10px;min-height:44px}\n & header strong{flex:none;max-width:5em;white-space:nowrap}\n & header [data-grip]{position:static;flex:1 1 auto;width:auto;min-width:42px;height:42px;border:0;box-shadow:none;user-select:none;background:linear-gradient(90deg,transparent,var(--line) 14% 86%,transparent) center/100% 1px no-repeat}\n & header [data-grip]::before{width:34px;height:22px;opacity:1;background:var(--surface,white) var(--grip-icon) center/18px auto no-repeat;border-radius:0}\n & header [data-grip]:active::before{transform:scale(1.18)}\n & header .mobile-scale{margin:0;gap:0}\n & header .mobile-scale button{padding:0;min-width:39px;height:42px;background:transparent;border:0;box-shadow:none;color:var(--accent);font-size:17px;touch-action:manipulation}\n & header .mobile-scale button[data-zoom="0"]{min-width:53px;font-size:13px;font-variant-numeric:tabular-nums}\n & .qnum{min-height:51px;gap:7px;align-items:center;margin:0}\n & .qnum span{min-width:6.2em;font-size:14px}\n & .qnum .fineValue{font-variant-numeric:tabular-nums;font-weight:500}\n & .qnum input[type=range]{height:44px;touch-action:pan-y;box-sizing:border-box;padding:0 7px;margin:0}\n & .qnum input[type=range]::-webkit-slider-runnable-track{height:2px;background:linear-gradient(to right,var(--accent) var(--fill),var(--line) var(--fill))}\n & .qnum input[type=range]::-webkit-slider-thumb{width:14px;height:14px;margin-top:-6px;border:1.5px solid var(--accent);box-shadow:0 1px 3px #30476025}\n & .qnum input[type=range]:active::-webkit-slider-thumb{box-shadow:0 0 0 5px var(--tint)}\n & .qnum input[type=range]::-moz-range-progress{background:var(--accent);height:2px}\n & .fine293{margin:auto;width:min(310px,90vw);box-sizing:border-box}\n & .fine293 b{font-size:15px}\n & .fine293 input{font-size:16px}\n}\n.workbench[data-workbench-mobile][data-composing] .mix[data-desk] header strong{line-height:1.3;white-space:normal;overflow-wrap:anywhere}\n.workbench[data-workbench-mobile][data-composing] .mix[data-desk] .qnum{\n gap:2px;\n & span{min-width:5.4em}\n & input[type=range]{order:1;padding-inline:4px}\n & button:not(.fineValue){display:grid;place-items:center;background:transparent;min-width:38px;height:44px;color:var(--accent);font-size:19px;padding:0;touch-action:pan-y;user-select:none;-webkit-touch-callout:none}\n & button:not(.fineValue):disabled{opacity:.32}\n & button:not(.fineValue):active{background:var(--tint)}\n & .fineValue{min-width:59px;padding:0 3px;order:3}\n & button[aria-label^=减少]{order:2}\n & button[aria-label^=增加]{order:4}\n}\n.workbench{--grip-icon:url("data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADEAAAAmCAYAAABtT3M/AAADdUlEQVR4AdyYz2sTQRTHZ5K2FKTSQ22TtoqlSVpPKhaKTbTtRQTBo1AEQRCE3rx4USyKFnrxWhA9CNqLBxH6B1RNUiiKPy5q0qKCoVuqeCiikGTH7ws7NG4mu5tlOymGeczMmzcz389kZrKbEPsPPrsGoieZvxsdW13ws6a7AiKSzAvO2BXBxRTK642CNB0CooVNdMRWd602FUIB4CpYFdA0iHr7H19LRiXUydc0CNr/KmGc86cqv5OvKRBO24ib5hcnwao27RC9ybUDKiHSh+00KMtec+0QJjO/Oorj/KJju6JRO4RCg901bHe41bVC4Cw8dxPkp10rBASehAWetEH0H//UF7h6a0BtEKVQyNfDnaXTMdMGARU7spUwLtMJQfO5mtEba3ENsgVogYik8hO2edXVEOtmT3hZ3VjfqwWCCTZZX8J2izBZLjKWu7rt8VbSAoEXnlYvchDXyTifi6RWL3iJlzGuEN1j+cGeVO42Xh/f4MdKqAxtaazgGTmozCFmDvHP8Dx0VPo85UI8ZIx5CqUgJcTBic/tmLwEEyHOVrng17BKR6iDytCWxAouUry0aDJ/XgiRQ/xZ2GlYYKkr+bGjerAaCIi48adY+o2gMMx3wuo/Atx93wMce1WzBSMn8vsY/N8zw1vV49ZAoPEmrPnp9UixWkRfai1hvIxvMpufYmogyq0tUWrYNYaVJ4BCepC2plJWDcTm0oBhZOIc1+K0sodGZ8+pd3v62zq6nQBITg0EOcmMbHyeYEqsvJfqug033s/wVvv+b8tDBbe560LIjnSICEbWdeW4FDrNUOgDLhq61s85zesKITtbIEuyvtM5brdLjLMVa55ZK1dmniGoN0Amw8VSF2P8n38kKhOyxj+c8xFVL8zDNzLxB0Y6PkplWEwVJ30NQVCnwsqhH0YmNmDg8EujCanNq1E/xM7gx3CBzhzye6hbSby3Cp6zhiE8j+wSiD/P8ggx6MxtZBOXCYyAjEziMPwNpcAgwkJ4fj6iw1oW5iKEj1erJaDqutdyYBCFbOItnrGue5y46FewavzAIGjw9WzsDlaXo3wLZsCUCTFtygafzkAhpAaInIFFYQT0onJwOZuv5KY5KuOCyncEgsThHWSKHscBMl45uOn4dCVfHpJ3P4UFYoFD0LM+xM8ywX+tZ+KPA1HpMshfAAAA//+5pEa+AAAABklEQVQDAD/oJMDTVyGXAAAAAElFTkSuQmCC")}.workbench[data-workbench-mobile]:is([data-mobile-palette=lavender],[data-mobile-palette=story]),.workbench:not([data-workbench-mobile]):is([data-desktop-skin=lavender],[data-desktop-skin=story]){--grip-icon:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%3E%3Cpath%20fill%3D%22%23826cb8%22%20d%3D%22M12%200Q13%2011%2024%2012Q13%2013%2012%2024Q11%2013%200%2012Q11%2011%2012%200%22%2F%3E%3C%2Fsvg%3E")}';

const selectionStyle=`
.workbench[data-composing] .mix button.scopeJump{
 display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:4px;width:100%;min-height:36px;
 padding:6px 9px;font-size:13px;color:inherit;background:color-mix(in srgb,currentColor 6%,transparent);
}
.workbench[data-composing] .mix .scopeJump span{text-decoration:underline;text-underline-offset:3px}

.workbench[data-composing] .mix details>summary{
 display:flex;align-items:center;gap:10px;list-style:none;
 &::-webkit-details-marker{display:none}
 &::before{content:"";width:6px;height:6px;margin-left:2px;border:solid currentColor;border-width:1.5px 1.5px 0 0;transform:rotate(45deg)}
 @media(prefers-reduced-motion:no-preference){ &::before{transition:transform .15s ease} }
}
.workbench[data-composing] .mix details[open]>summary::before{transform:rotate(135deg)}

.workbench[data-composing] .mix[data-desk] .qdesk{
 & .qmixed small.different{display:block;margin-left:auto;white-space:nowrap}
 & .qnum.qmixed>:is(input,button:not(.fineValue),small:not(.different)){display:none}
 & .qnum.qmixed button.fineValue{display:block;min-width:76px;color:var(--accent);font-size:14px}
 & h4 small{margin-left:auto;font-weight:400}
 & .targetsList label:has(:checked)::after{content:"";background:var(--grip-icon) center/contain no-repeat;width:12px;height:12px}
}
`;
