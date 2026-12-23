import {headSizeTargets,applyHeadSizes} from './layout-fields.mjs';
import {pageHeadHeightControls} from './page-head-content-editor.mjs';
import {PAGE_HEAD_GAP,PAGE_HEAD_HEIGHT,PAGE_HEAD_IMAGE_PX,pageWorkshopTitle} from './page-head-content.mjs';
import {CHAT_WIDTH,CARD_DIMENSIONS,DEFAULT_CARD_WIDTH} from './chat-layout.mjs';
import {AVATAR_AREA_HEIGHT,AVATAR_DIMENSIONS,AVATAR_DESIGN_WIDTH} from './chat-avatar.mjs';

// Keep the list mounted across paints. Only the field being edited owns a
// transient draft value. Switching sections must not re-open the inspector.
export function installSizes(root,pages,metrics,session,preview){
  const doc=root.ownerDocument;
  const panel=doc.createElement('div');
  panel.dataset.layoutSizes='';
  panel.hidden=true;
  panel.innerHTML=`<div class="size-line">
    <button type="button" data-size-undo>撤销</button><button type="button" data-size-redo>重做</button>
    <label>步长 <select data-size-step aria-label="步长"><option>1</option><option>5</option><option>10</option><option>0.1</option></select></label>
    </div><small data-size-hint></small>
    <div class="size-list" data-size-list="chat"></div>
    <div class="size-list" data-size-list="head" hidden></div>
    <small data-size-note role="status" hidden></small>`;
  root.querySelector('.mix-body').append(panel);
  const find=selector=>panel.querySelector(selector);
  const note=find('[data-size-note]'),step=find('[data-size-step]');
  const fields=[],modes=[],heads=[],headStates=new Map();
  let tab,activeTarget,typing;
  const read=key=>session().result?.values[key]??(session().result?undefined:session().base[key]);
  const avatarValue=id=>read('avatarScale')?read('avatarScale').working[id]:read(id);
  function updateSize(path,value,tracking=false){
    const s=session(),next=new Map(s.sizes);
    if(path.startsWith('head/')&&s.shared){
      const field=path.split('/')[2];
      applyHeadSizes(next,s.targets,headStates,field,value);
    }else next.set(path,value);
    return preview(next,tracking);
  }
  const host={...metrics,read,
    avatar:()=>avatarValue('avatarArea'),photo:()=>avatarValue('avatarPhoto'),
    chat:(key,value,t)=>updateSize('chat/'+key,value,t),
    area:(key,value,t)=>updateSize('area/'+key,value,t),
    resizePhoto:(role,key,value,t)=>updateSize('photo/'+role+'/'+key,value,t),
    head:(page,key,value,t)=>updateSize('head/'+page+'/'+key,value,t),
    cancel:()=>preview(session().sizes,true)
  };
  const list=name=>find('[data-size-list="'+name+'"]');
  const option=([value,name])=>'<option value="'+value+'">'+name+'</option>';
  function focus(target){
    if(panel.hidden||activeTarget===target)return;
    activeTarget=target;
    host.focus(target);
    for(const row of panel.querySelectorAll('[data-focus]'))row.toggleAttribute('data-current',row.dataset.focus===target);
  }
  function row(parent,target){
    const node=doc.createElement('div');
    node.className='size-row';
    node.dataset.focus=target;
    parent.append(node);
    return node;
  }
  function report(message){
    note.textContent=message||'';
    note.hidden=!message;
  }
  function mode(parent,key,title,target,choices,read,write,show=()=>true){
    const node=row(parent,target);
    node.innerHTML='<span></span><select data-size-mode="'+key+'">'+choices.map(option).join('')+'</select>';
    node.firstChild.textContent=title;
    const control=node.lastChild;
    control.setAttribute('aria-label',title);
    control.onchange=()=>{
      focus(target);
      report(write(control.value||undefined));
      refresh();
    };
    modes.push(()=>{node.hidden=!show();control.value=read()??''});
    return control;
  }
  function number(parent,key,title,target,range,base,read,write,show=()=>true,unit=()=>'px'){
    const limits=()=>typeof range==='function'?range():range;
    let [min,max]=typeof range==='function'?[0,0]:range;
    const node=row(parent,target);
    node.innerHTML='<span></span><button type="button" data-size-minus="'+key+'">−</button>'+
      '<input type="number" inputmode="decimal" step="any" data-size-field="'+key+'" min="'+min+'" max="'+max+'">'+
      '<button type="button" data-size-plus="'+key+'">＋</button><button type="button" data-size-reset="'+key+'">↺</button>';
    const [label,minus,input,plus,reset]=node.children;
    label.textContent=title;
    if(target.startsWith('head:'))input.step='1';
    for(const [control,prefix] of [[input,''],[minus,'减小'],[plus,'增大'],[reset,'恢复默认']]){
      control.setAttribute('aria-label',prefix+title);
      control.title=prefix+title;
    }
    const change=(val,tracking=false)=>{
      focus(target);
      report(write(val,tracking));
      if(!tracking)refresh();
    };
    const shift=dir=>()=>{
      const from=read()??(typeof base==='function'?base():base);
      change(Math.max(min,Math.min(max,+((from??min)+dir*Number(step.value)).toFixed(3))));
    };
    minus.onclick=shift(-1);
    plus.onclick=shift(1);
    reset.onclick=()=>change(undefined);
    input.oninput=()=>{
      typing=input;
      if(input.validity.valid)change(input.value===''?undefined:input.valueAsNumber,true);
      else report(title+'范围为 '+min+'–'+max+' '+unit()+(input.step==='1'?'，请填写整数':''));
    };
    input.onblur=()=>{
      if(typing!==input)return;
      typing=null;
      if(input.validity.valid)change(input.value===''?undefined:input.valueAsNumber);
      else {host.cancel(key);refresh()}
    };
    input.onkeydown=e=>{
      if(e.isComposing)return;
      if(e.key==='Escape'){
        e.preventDefault();e.stopPropagation();
        typing=null;host.cancel(key);report('');input.blur();refresh();
      }else if(e.key==='Enter'){e.preventDefault();input.blur()}
    };
    fields.push(()=>{
      node.hidden=!show();
      if(typing===input||node.hidden)return;
      if(typeof range==='function'){
        [min,max]=limits();
        input.min=min;input.max=max;
        const text=title+(unit()==='%'?' %':'');
        if(label.textContent!==text)label.textContent=text;
        input.setAttribute('aria-label',title+' '+unit());
      }
      const value=read();
      input.value=value??'';
      input.placeholder=typeof base==='number'&&base>0?String(base):'沿用';
      reset.disabled=value===undefined;
      minus.disabled=value<=min;plus.disabled=value>=max;
    });
  }

  const chat=list('chat'),head=list('head');
  const card=()=>host.read('cardLayout'),width=()=>host.read('chatWidth');
  const update=key=>(value,tracking)=>host.chat(key,value,tracking);
  mode(chat,'chatMode','聊天与输入区','chat',[['native','沿用酒馆'],['shared','共用最大宽度']],()=>width()?.mode??'native',update('chatMode'));
  number(chat,'chatMax','共用上限','chat',[CHAT_WIDTH.min,CHAT_WIDTH.max],CHAT_WIDTH.default,()=>width()?.max,update('chatMax'),()=>width()?.mode==='shared');
  mode(chat,'cardMode','卡片宽度','card',[['','沿用酒馆'],['fill','铺满'],['limit','指定最大宽度']],()=>card()?.mode,update('cardMode'));
  number(chat,'max','卡片上限','card',CARD_DIMENSIONS.max,DEFAULT_CARD_WIDTH,()=>card()?.max,update('max'),()=>card()?.mode==='limit');
  for(const [key,title] of [['gutter','两侧留白'],['gap','消息间距'],['padding','内边距']])
    number(chat,key,title,'card',CARD_DIMENSIONS[key],()=>host.measure(key),()=>card()?.[key],update(key));
  const separate=()=>host.avatar()?.mode==='separate';
  mode(chat,'avatarMode','头像区高度','common',[['common','双方共用'],['separate','分别设置']],()=>host.avatar()?.mode??'common',value=>host.area('mode',value));
  for(const [role,title] of [['common','共用高度'],['user','用户高度'],['ai','AI 高度']])
    number(chat,role,title,role,AVATAR_AREA_HEIGHT,()=>host.measure(role),()=>host.avatar()?.[role],
      (value,tracking)=>host.area(role,value,tracking),()=>separate()===(role!=='common'));
  // Portrait sizing follows the photo's own scope, independently of the
  // header height. Editing a dimension must never switch units or unlock a ratio.
  for(const [role,title] of [['common','头像'],['user','用户头像'],['ai','AI 头像']]){
    const photo=()=>host.photo()?.[role];
    const active=()=>(host.photo()?.mode==='separate')===(role!=='common');
    const editable=()=>active()&&photo()?.display!=='fill';
    const percent=()=>photo()?.widthUnit==='percent';
    const widthKey=()=>percent()?'widthPercent':'widthPx';
    const scale=()=>host.read('avatarScale');
    const base=axis=>scale()?.bases[role==='ai'?'ai':'user']?.[axis]??host.measurePhoto(role,axis);
    const key='photo-'+role+'-';
    const full=row(chat,role);
    full.innerHTML='<span></span><small>铺满头像区，随区域调整</small>';
    full.firstChild.textContent=title;
    modes.push(()=>{full.hidden=!active()||photo()?.display!=='fill'});
    number(chat,key+'width',title+'宽度',role,()=>scale()?AVATAR_DESIGN_WIDTH:AVATAR_DIMENSIONS[widthKey()],
      ()=>percent()?25:base('width'),()=>photo()?.[widthKey()],
      (value,tracking)=>host.resizePhoto(role,widthKey(),value,tracking),editable,()=>percent()?'%':'px');
    number(chat,key+'height',title+'高度',role,AVATAR_DIMENSIONS.height,()=>base('height'),()=>photo()?.height,
      (value,tracking)=>host.resizePhoto(role,'height',value,tracking),()=>editable()&&photo()?.heightMode==='fixed');
  }
  number(chat,'footerHeight','尾部装饰区高度','footer',CARD_DIMENSIONS.footerHeight,()=>96,()=>card()?.footerHeight,update('footerHeight'));

  for(const item of Object.values(pages)){
    if(item.group!=='headHeight')continue;
    const key=item.page,title=item.section.split(' / ')[0],target='head:'+key;
    const entry=()=>host.read('pageHeadContent')?.pages?.[key];
    const geometry=()=>entry()?.geometry;
    let state={};
    const empty=row(head,target);
    empty.innerHTML='<button type="button"></button><small>未添加顶部内容</small>';
    empty.firstChild.textContent=title;
    empty.firstChild.onclick=()=>focus(target);
    const select=mode(head,key,title,target,[['','随内容调整'],['ratio','按主图比例'],['fixed','固定高度']],
      ()=>state.mode,value=>host.head(key,'mode',value),()=>state.available);
    number(head,key,title+'高度',target,PAGE_HEAD_HEIGHT,PAGE_HEAD_IMAGE_PX,()=>geometry()?.height,
      (value,tracking)=>host.head(key,'height',value,tracking),()=>state.fixed);
    if(key!=='home')for(const [field,name] of [['top','顶部留白'],['side','左右留白']]){
      number(head,key+'-'+field,name,target,PAGE_HEAD_GAP,0,()=>geometry()?.[field],
        (value,tracking)=>host.head(key,field,value,tracking),()=>state.available);
    }
    heads.push(()=>{
      const content=entry();
      const painted=host.geometry(key);
      const expectedImage=!!content?.image&&content.image.visible!==false;
      // A closed drawer has no painted geometry yet. The work itself owns the
      // visible layers. Never hide a saved height while waiting for that drawer.
      const info={mainImage:expectedImage||!!painted?.mainImage,title:!!pageWorkshopTitle(content,key),
        decoration:!!content?.layers?.some(layer=>layer.visible!==false&&(layer.kind==='text'?layer.text.trim():layer.opacity>0))};
      state=pageHeadHeightControls(content?.geometry,info);
      headStates.set(key,state);
      empty.hidden=!!state.available;
      empty.lastChild.textContent=expectedImage?'主图待加载':'未添加顶部内容';
      select.options[0].disabled=!!(state.mainImage||state.decoration);
      select.options[1].disabled=!state.mainImage||!!state.decoration;
    });
  }

  function refresh(){
    if(panel.hidden||!session())return;
    const s=session();
    for(const fn of [...heads,...modes,...fields])fn();
    const grid=!!read('messageGrid');
    for(const node of chat.children){
      const k=node.querySelector('[data-size-field]')?.dataset.sizeField;
      node.style.display=grid&&node.dataset.focus!=='chat'&&!['gutter','max'].includes(k)&&!node.querySelector('[data-size-mode=cardMode]')?'none':'';
    }
    for(const node of head.children)node.style.display=node.dataset.focus==='head:'+s.page?'':'none';
    find('[data-size-undo]').disabled=!s.sizePast.length;
    find('[data-size-redo]').disabled=!s.sizeFuture.length;
    const available=head.querySelector('[data-focus="head:'+s.page+'"]')?.hidden;
    find('.size-line').hidden=tab==='head'&&!available;
    if(tab==='head'&&s.shared&&s.targets.length>1){

      for(const field of ['height','top','side']){
        const pages=headSizeTargets(s.targets,field).filter(key=>headStates.get(key)?.available);
        const id=s.page+(field==='height'?'':'-'+field);
        const input=find('[data-size-field="'+id+'"]');
        if(input&&typing!==input&&new Set(pages.map(key=>read('pageHeadContent')?.pages[key]?.geometry?.[field]??(field==='height'?PAGE_HEAD_IMAGE_PX:0))).size>1){
          input.value='';input.placeholder='不同';
        }
      }
    }
    find('[data-size-hint]').textContent=tab==='chat'?metrics.width():!available?'':s.shared&&s.targets.length>1?'高度支持 10 页，留白支持 9 页。跳过无内容或不支持该模式的页面。':'尺寸 · px';
    if(tab==='head'&&s.shared&&!available)head.hidden=true;
    else head.hidden=tab!=='head';
  }
  function show(page){
    panel.hidden=!page;
    if(!page)return;
    tab=page==='chat'?'chat':'head';
    head.hidden=tab!=='head';chat.hidden=tab!=='chat';
    step.lastElementChild.disabled=tab==='head';
    if(tab==='head'&&step.value==='0.1')step.value='1';
    activeTarget=null;
    report('');refresh();
    if(tab==='chat'||page==='characters')focus(tab==='chat'?'chat':'head:'+page);
  }
  for(const op of ['undo','redo'])find('[data-size-'+op+']').onclick=()=>{
    const s=session();
    const source=op==='undo'?s.sizePast:s.sizeFuture;
    if(source.length)report(preview(source.at(-1),false,op));
    refresh();
  };
  panel.addEventListener('focusin',e=>{const target=e.target.closest('[data-focus]');if(target)focus(target.dataset.focus)});
  return {show,refresh,has:page=>page==='chat'||[...head.children].some(n=>n.dataset.focus==='head:'+page)};
}
export const sizesCss=`
.workbench[data-composing] .mix [data-layout-sizes]{
 & .size-line{position:sticky;top:0;z-index:3;background:var(--mobile-paper,#fff);padding-block:3px;display:flex;align-items:center;gap:6px;font-size:13px;margin-bottom:5px}
 & .size-line label{margin-left:auto;display:flex;gap:5px;align-items:center}
 & .size-line select{width:66px}
 & [data-size-hint]{display:block;margin-bottom:6px}
 & .size-row{display:grid;grid-template-columns:minmax(76px,1fr) 36px minmax(50px,68px) 36px 34px;align-items:center;gap:5px;padding:8px 0;border-top:1px solid var(--line);font-size:14px}
 & .size-row>:first-child{font-weight:550;font-size:14px}
 & .size-row[data-current]>:first-child{color:var(--accent);font-weight:700}
 & .size-row :is(button,select,input),& .size-line select{margin:0;min-width:0;min-height:38px;box-sizing:border-box;padding:5px 4px;background:var(--mobile-paper,#fff);color:inherit;border:1px solid var(--line);border-radius:var(--round)}
 & .size-row input{width:100%;font:inherit;text-align:center;appearance:textfield}
 & .size-row input::-webkit-inner-spin-button{appearance:none}
 & .size-row button{font-size:17px}
 & .size-row select,& .size-row small{grid-column:2/-1}
 & .size-row small{text-align:end;padding-right:6px}
 & .size-row button:first-child{border:0;text-align:start;padding-left:0;background:transparent}
 & [data-size-note]{padding:6px 12px}
}
`;
