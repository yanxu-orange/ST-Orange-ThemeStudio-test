import {replacementNotes} from './header-tools.mjs';
import {TAVERN_PAGES} from './tavern-page-roots.mjs';
import {canReplaceNativePageTitle,editPageHeadContent,replacePageHeadImage,PAGE_HEAD_TEXT_MAX} from './page-head-content.mjs';
import {normalizeWorkImages} from './send-icon-assets.mjs';

const label=id=>({connection:'API 连接',characters:'角色卡',settings:'用户设置',personas:'用户人设'})[id]??TAVERN_PAGES[id].name;
const cards={native:'酒馆原生标题',banner:'原标题上方加装饰',image:'隐藏原标题，加装饰'};
const modes={...cards,both:cards.banner,new:cards.image};
const hidesTitle=mode=>mode==='new'||mode==='image';
const hasText=mode=>mode==='new'||mode==='both';
const cardFor=mode=>hidesTitle(mode)?'image':mode==='native'?'native':'banner';
export const titleKey='huijing.layouts.titles.v1';
export function readTitles(storage){
  return JSON.parse(storage.getItem(titleKey)??'[]').map(({name,settings})=>{
    const {mode,text,asset}=settings;
    if(typeof name!=='string'||!Object.hasOwn(modes,mode)||typeof text!=='string'||text.length>PAGE_HEAD_TEXT_MAX)throw Error('标题布局无效');
    if(asset)normalizeWorkImages({main:asset},new Set(['main']),{external:true});
    return {name,settings:{mode,text,asset}};
  });
}
export function titleLayout(content,page,{mode,text,asset}){
  if(!Object.hasOwn(modes,mode)||!Object.hasOwn(TAVERN_PAGES,page)||!canReplaceNativePageTitle(page)&&hidesTitle(mode))throw Error('此页面不支持该标题方案。');
  const old=content?.pages[page];
  const display=mode==='banner'?'native':mode;
  let next=editPageHeadContent(content,page,'titleDisplay',display);
  if(hasText(mode)){
    if(!text.trim())throw Error('请填写装饰文字。');
    next=editPageHeadContent(next,page,'title',{size:24,weight:700,...old?.title,text,visible:true});
  }
  if(!asset&&old?.image)next=editPageHeadContent(next,page,'image',{...old.image,visible:false});
  if(mode!=='native'&&asset){
    next=replacePageHeadImage(next,page,asset);
    next=editPageHeadContent(next,page,'image',{fit:'contain',...next.pages[page].image,visible:true});
    if(!old?.layers?.length)next=editPageHeadContent(next,page,'geometry',{...old?.geometry,mode:'ratio'});
  }
  return next;
}
export function landscape(doc){
  const canvas=doc.createElement('canvas');
  canvas.width=960;canvas.height=180;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#f1f3fb';ctx.fillRect(0,0,960,180);
  ctx.fillStyle='#f4be94';ctx.beginPath();ctx.arc(710,74,44,0,Math.PI*2);ctx.fill();
  for(const [i,color] of ['#d4dcf1','#aabbdc','#8095be'].entries()){
    ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(0,180);
    for(let x=0;x<=960;x++)ctx.lineTo(x,91+i*31+21*Math.sin(x/79+i*2)+11*Math.cos(x/39+i));
    ctx.lineTo(960,180);ctx.fill();
  }
  return {name:'远山',image:canvas.toDataURL()};
}
export const titlePickerStyle=`
.workbench dialog.layout-picker {
 & [hidden]{display:none}
 & .title-choice{display:grid;gap:12px}
 & .title-choice label{display:flex;gap:12px;align-items:center;font-size:14px}
 & .title-choice :is(input,select){min-width:0;flex:1}
 & .title-choice button{display:grid;grid-template-rows:88px auto;align-items:center;padding:6px;gap:4px}
 & .title-choice .layout-grid:has(button[hidden]){grid-template-columns:repeat(2,minmax(0,1fr))}
 & .title-choice summary, & summary{font-size:13px;color:var(--blue);cursor:pointer}
 & .title-choice .pick-image button{display:inline-flex;align-items:center;min-height:42px;padding:5px 10px}
 & .title-choice button[aria-pressed=true]{border-color:var(--blue);background:var(--air);color:var(--blue)}
 & .heading-sample{display:grid;gap:7px;padding:12px;color:#354560;background:white;border-radius:9px;text-align:left;min-width:0}
 & .heading-sample b{white-space:pre-wrap;overflow-wrap:anywhere}
 & .heading-sample img{width:100%;height:auto;display:block}
 & .heading-sample img.art{max-height:118px;object-fit:contain}
 & button .heading-sample{padding:5px;gap:3px;border:1px solid var(--hair);max-height:85px;overflow:hidden;align-self:start}
 & button .heading-sample img.art{max-height:25px}
 & button .character-mini{justify-items:center}
 & button .character-mini img:not(.art){height:43px;object-fit:contain}
}`;
export function titlePanel(dialog,{readHead,currentPage,readWork,pickImage},onPage,onEdit){
  const doc=dialog.ownerDocument,find=q=>dialog.querySelector(q),panel=doc.createElement('div');
  panel.className='title-choice';
  const headCard=find('[data-head-card]');
  headCard.querySelector('h3').after(panel);
  panel.innerHTML=`
    <label>装饰内容<select aria-label="装饰内容"><option value="art">插图</option><option value="text">文字</option><option value="mixed">插图与文字</option></select></label>
    <label>装饰文字<input maxlength="${PAGE_HEAD_TEXT_MAX}"></label>
    <div class="pick-image"><span></span><button type="button" data-title-layout-image>选择插图</button></div>`;
  const source=panel.querySelector('select'),text=panel.querySelector('input'),file=panel.querySelector('[data-title-layout-image]');
  const example=landscape(doc),buttons={},summary=find('[data-layout-summary]'),grid=doc.createElement('div');
  grid.className='layout-grid';
  panel.prepend(grid);
  let page,edited=false;
  const nav=find('.layout-pages');
  for(const id of Object.keys(TAVERN_PAGES)){
    const button=doc.createElement('button');
    button.type='button';button.dataset.layoutPage=id;button.textContent=label(id);
    button.onclick=()=>{if(page!==id||!button.hasAttribute('aria-current')){page=id;load()}};
    nav.append(button);
  }
  let initial,mode,asset,revision=0,pending=false;
  function sample(type,mini){
    const box=doc.createElement('div');
    box.className='heading-sample';
    // These strips are local trial snapshots. Never sample the user's Tavern or its credentials.
    const variant=find('[data-extra] [aria-pressed=true]')?.dataset.value||'plain';
    const original=type==='native'&&['characters','presets','worldbook'].includes(page)&&variant==='plain';
    const index=original?1:hidesTitle(type)?3:2;
    const strip=(suffix='')=>{
      const img=doc.createElement('img');
      const sampleVariant=page==='characters'&&variant==='compact'&&index===2&&suffix==='-top'?'plain':variant;
      img.src=new URL('./materials/layout-samples/'+page+'-'+sampleVariant+'-'+index+suffix+'.webp',import.meta.url).href;
      img.alt=mini?'':label(page)+(suffix?' · 快捷头像':' · 界面示例');
      return img;
    };
    if(mini&&page==='characters')box.classList.add('character-mini');
    const art=type!=='native'&&(mini||source.value!=='text');
    if(art){
      const img=doc.createElement('img');img.src=(asset??example).image;img.className='art';img.alt='顶部插图';box.prepend(img);
    }
    if(!mini&&hasText(type)){
      const b=doc.createElement('b');b.textContent=text.value;
      b.style.fontSize='1.4em';
      if(art){
        const wrap=doc.createElement('div');wrap.style.cssText='display:grid;align-items:center';
        wrap.append(box.firstChild,b);box.prepend(wrap);
        for(const el of wrap.children)el.style.gridArea='1/1';
        b.style.padding='6px';
      }else box.prepend(b);
    }
    if(page==='characters'&&!original){
      if(readWork().pageToolbars?.characterTop==='art')box.append(strip('-top'));
      else box.prepend(strip('-top'));
    }
    if(!mini||page!=='characters')box.append(strip());
    else if(original){
      const top=strip('-top');
      top.src=new URL('./materials/layout-samples/characters-plain-2-top.webp',import.meta.url).href;
      box.append(top);
    }
    return box;
  }
  function render(){
    onEdit();
    const illustrated=mode!=='native'&&source.value!=='text';
    buttons.native.lastChild.textContent=page==='characters'?'保留角色信息':page==='presets'?'保留预设标题':cards.native;
    buttons.image.lastChild.textContent=cards.image;
    buttons.banner.lastChild.textContent=page==='characters'?(readWork().pageToolbars?.characterTop==='art'?'收藏上方加装饰':'角色信息下方加装饰'):['presets','connection'].includes(page)?'顶部装饰＋原标题':cards.banner;
    for(const [key,button] of Object.entries(buttons)){
      button.hidden=key==='image'&&!canReplaceNativePageTitle(page);
      if(button.hidden)continue;
      button.setAttribute('aria-pressed',String(key===cardFor(mode)));
      button.firstChild.replaceWith(sample(key,true));
    }
    details.hidden=mode==='native';
    text.parentElement.hidden=!hasText(mode);
    file.parentElement.hidden=!illustrated;
    file.textContent='更换插图';
    file.previousElementSibling.textContent=asset?.name??example.name;
    find('[data-heading-preview]').replaceChildren(sample(mode,false));
    summary.textContent=pending?'正在读取插图…':hidesTitle(mode)?replacementNotes[page]??'':'';
  }
  function choose(key,dirty=true){
    revision++;pending=false;edited=dirty;
    mode=key==='native'?key:source.value==='art'?key:key==='image'?'new':'both';
    render();
  }
  for(const [key,name] of Object.entries(cards)){
    const b=doc.createElement('button');b.dataset.titleLayoutMode=key;
    b.innerHTML='<span></span><span>'+name+'</span>';
    b.onclick=()=>choose(key);
    buttons[key]=b;grid.append(b);
  }
  const details=doc.createElement('details');
  details.innerHTML='<summary>调整装饰</summary>';
  details.style.cssText='font-size:14px;cursor:pointer';
  panel.append(details);
  for(const field of [source,text,file]){
    field.parentElement.style.marginTop='10px';
    details.append(field.parentElement);
  }
  function load(){
    revision++;
    details.open=false;
    for(const button of nav.children){
      if(button.dataset.layoutPage===page)button.setAttribute('aria-current','page');
      else button.removeAttribute('aria-current');
    }
    const id=page,old=initial?.pages[id];
    asset=old?.image?initial.images[old.image.asset]:null;
    text.value=old?.title?.text??label(id);
    const visible=asset&&old.image.visible!==false;
    source.value=hasText(old?.titleDisplay)?visible?'mixed':'text':'art';
    onPage(id);
    choose(hidesTitle(old?.titleDisplay)?'image':visible||old?.titleDisplay==='both'?'banner':'native',false);

  }
  source.onchange=()=>choose(cardFor(mode));text.oninput=()=>{edited=true;render()};
  file.onclick=()=>{
    const session=revision,current=page;
    pickImage?.(file,selected=>{
      if(!dialog.open||session!==revision||current!==page)return false;
      return {afterClose(){ if(!dialog.open||session!==revision||current!==page)return;asset=selected;edited=true;render(); }};
    });
  };
  function settings(){
    if(pending||hasText(mode)&&!text.value.trim())throw Error('请先完成标题设置。');
    return {mode,text:hasText(mode)?text.value:'',asset:mode!=='native'&&source.value!=='text'?asset??example:null};
  }
  return {
    panel,settings,render,
    get page(){return page},
    get edited(){return edited},
    get decorated(){return mode!=='native'},
    get invalid(){return pending||hasText(mode)&&!text.value.trim()},
    allowed:s=>canReplaceNativePageTitle(page)||!hidesTitle(s.mode),
    describe:s=>(cardFor(s.mode)==='banner'?'保留原标题和装饰':modes[s.mode])+(s.asset?' · '+s.asset.name:s.text?' · '+s.text:''),
    use(s){asset=s.asset;if(s.text)text.value=s.text;source.value=hasText(s.mode)?asset?'mixed':'text':'art';choose(cardFor(s.mode))},
    open(){initial=readHead();const id=currentPage();page=Object.hasOwn(TAVERN_PAGES,id)?id:'presets';load()},
    change(){
      if(initial!==readHead())throw Error('作品已变化，请重新打开布局搭配。');
      return {value:titleLayout(initial,page,settings()),group:['image','banner'].includes(mode)?'mainImage':'newTitle',decorated:mode!=='native'};
    }
  };
}
