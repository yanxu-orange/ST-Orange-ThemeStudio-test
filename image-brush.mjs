import {brushIcon} from './layer-buttons.mjs';
// Only the placement box is copied. Image references, crop and scope belong to the target.
export const brushable = layer=>layer?.kind==='image' && !layer.cover && layer.imageSizing?.mode==='manual';

const groups={size:'尺寸',position:'位置',rotation:'旋转',opacity:'透明度'};
export function brushImage(source,target,selected=Object.keys(groups)){
  if(!brushable(source)||!brushable(target)||source.id===target.id)throw Error('请选择另一张非铺满图片。');
  const next={...target,imageSizing:{...target.imageSizing}};
  if(!selected.length)throw Error('请先选择要复制的属性。');
  if(selected.includes('position'))for(const key of ['side','vertical','offsetUnit','x','y'])next[key]=source[key];
  for(const key of ['opacity','rotation'])if(selected.includes(key))next[key]=source[key];
  if(selected.includes('size')){
    for(const key of ['width','widthUnit'])next[key]=source[key];
    const size=source.imageSizing;
    for(const key of ['height','heightUnit','lockRatio','driver'])next.imageSizing[key]=size[key];
    if(size.lockRatio)next.imageSizing.ratio=size.ratio;
  }
  return next;
}

const imageBrushIcon=brushIcon('image');

export function createImageBrush(button,{read,apply,notify,previewDocument}){
  const view=button.ownerDocument.defaultView;
  let active,timer,longPress=false,frame;
  button.innerHTML=imageBrushIcon+'<span></span>';
  const label=button.lastElementChild;
  const hint=button.nextElementSibling;
  const source=button.closest('[data-art-source]');
  const note=button.ownerDocument.createElement('button');
  note.type='button';
  note.dataset.brushNote='';
  note.title='设置图像格式刷的复制范围';
  note.setAttribute('aria-label',note.title);
  note.setAttribute('aria-expanded','false');
  note.innerHTML='<svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M2 6h3m4 0h9M2 14h9m4 0h3"/><circle cx="7" cy="6" r="2"/><circle cx="13" cy="14" r="2"/></svg>';
  source.querySelector('[data-art-copy]').before(button,note);
  const style=button.ownerDocument.createElement('style');
  style.textContent=`
    .workbench .inspector [data-layer-buttons] [data-brush-note]{margin-left:-4px;border-left:1px solid var(--rule,#d6ddec);border-radius:0 7px 7px 0}
    [data-layer-buttons] [data-image-brush] svg{margin:0;width:20px;height:20px}
    [data-layer-buttons] [data-image-brush] span{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}
    .workbench .inspector [data-layer-buttons] button:is([data-image-brush][aria-pressed=true],[data-brush-note][aria-expanded=true]){
      background:var(--wash,#e9effb);box-shadow:inset 0 0 0 1px currentColor
    }
    [data-art-source] [data-brush-scope]:not([open]){display:none}
    [data-art-source] [data-brush-scope] summary{display:none}
    [data-brush-scope] summary{list-style:none}
    [data-brush-scope] summary::-webkit-details-marker{display:none}
    [data-layer-brush-info] [data-brush-scope] summary::after{content:'  修改';text-decoration:underline}
    [data-layer-brush-info] [data-brush-scope][open] summary::after{content:'  收起'}
    [data-brush-scope] small{display:block;line-height:1.6;font-size:12px}
    [data-brush-scope] strong{font-weight:600}
    @container properties (max-width:245px){
      .workbench .inspector [data-art-source] [data-layer-buttons] button{width:27px}
    }
  `;
  source.append(style);
  const scope=button.ownerDocument.createElement('details');
  scope.dataset.brushScope='';
  scope.style.cssText='grid-column:1/-1;font-size:12px;padding:3px 8px;overflow-wrap:anywhere';
  scope.innerHTML='<summary style="cursor:pointer;line-height:2"></summary><strong>复制范围</strong><div style="display:grid;grid-template-columns:1fr 1fr">'+
    Object.entries(groups).map(([key,name])=>'<label style="display:flex;align-items:center;gap:6px;min-height:36px"><input style="width:16px;height:16px" type="checkbox" checked value="'+key+'">'+name+'</label>').join('')+
    '</div><small>尺寸含单位和比例锁定。位置含对齐和偏移。保留目标图片和适用对象。</small><small>点一次刷到另一张图片，长按或双击可连续刷。</small>';
  hint.after(scope);
  note.onclick=()=>{scope.open=!scope.open};
  scope.ontoggle=()=>note.setAttribute('aria-expanded',String(scope.open&&!scope.closest('[data-layer-brush-info]')));
  const picked=()=>[...scope.querySelectorAll('input:checked')].map(el=>el.value);
  function updateScope(){
    const keys=picked();
    scope.firstChild.textContent='复制范围 · '+(keys.map(k=>groups[k]).join('、')||'请选择属性');
    if(!keys.length)cancel();
    button.disabled=!keys.length;
  }
  scope.onchange=updateScope;
  updateScope();
  function escape(e){
    if(!e.isComposing&&e.key==='Escape'&&active){
      e.stopImmediatePropagation();e.preventDefault();cancel();
    }
  }
  function cancel(){
    view.clearTimeout(timer);
    active=null;
    button.setAttribute('aria-pressed','false');
    label.textContent='图像格式刷';
    hint.hidden=true;
    frame?.removeEventListener('keydown',escape,true);
    frame=undefined;
    view.removeEventListener('keydown',escape,true);
  }
  function arm(repeat){
    const current=read();
    if(!current||!brushable(current.layer))return cancel();
    scope.open=false;
    active={...current,repeat};
    button.setAttribute('aria-pressed','true');
    label.textContent=repeat?'结束连续刷':'取消格式刷';
    hint.textContent='请选择同一区域的另一张图片。';
    hint.hidden=false;
    frame=previewDocument();
    frame?.addEventListener('keydown',escape,true);
    view.addEventListener('keydown',escape,true);
  }
  button.onclick=e=>{
    if(longPress){longPress=false;return}
    if(active?.repeat)cancel();
    else if(e.detail===2)arm(true);
    else if(active)cancel();
    else arm(false);
  };
  button.onpointerdown=e=>{
    longPress=false;
    if(e.pointerType==='touch'&&!active)timer=view.setTimeout(()=>{longPress=true;arm(true)},550);
  };
  for(const key of ['pointerup','pointercancel','pointerleave'])button.addEventListener(key,()=>view.clearTimeout(timer));
  button.oncontextmenu=e=>e.preventDefault();
  button.title='单击刷一次，双击或长按连续刷';
  cancel();
  return {
    cancel,scope,picked,button,
    sync(current){
      if(active&&(!current||current.section!==active.section||current.work!==active.work||current.revision!==active.revision))cancel();
      button.hidden=!current||!brushable(current.layer);
      note.hidden=button.hidden;
      if(!scope.closest('[data-layer-brush-info]')){
        scope.hidden=button.hidden;
        if(button.hidden)scope.open=false;
      }
    },
    get active(){return !!active},
    paint(section,id){
      if(!active)return false;
      const current=read();
      if(!current||current.work!==active.work||current.revision!==active.revision||section!==active.section||!id){
        cancel();return false;
      }
      if(id===active.layer.id)return true;
      const {layer,repeat}=active;
      try{
        cancel();
        apply(layer,id,repeat,picked());
        if(repeat)arm(true);
        notify('已应用图片格式，可撤销。',true);
      }catch(error){notify(error.message,true)}
      return true;
    },
  };
}

// The picker stays in Layers. Both entry points use the same scope controls.
export function installLayerBrush(panel,brush,{read,apply,notify}){
  const doc=panel.ownerDocument,heading=panel.querySelector('.layer-panel-heading');
  const button=doc.createElement('button'),info=doc.createElement('div'),message=doc.createElement('div');
  button.type='button';button.dataset.layerBrush='';button.hidden=true;
  button.innerHTML=imageBrushIcon;
  info.dataset.layerBrushInfo='';info.hidden=true;
  message.setAttribute('role','status');info.append(message);
  heading.append(button);heading.after(info);
  const scope=brush.scope,home=doc.createComment('image brush scope');
  scope.before(home);
  let group,source,eligible=new Set();
  function state(active){
    const name=active?'取消图像格式刷':'图像格式刷';
    button.title=name;button.setAttribute('aria-label',name);
    button.setAttribute('aria-pressed',String(active));
    info.hidden=!active;
  }
  function stop(){
    source=null;
    if(!info.hidden){
      scope.open=false;home.after(scope);scope.hidden=brush.button.hidden;
      panel.querySelector('[data-brush-source]')?.removeAttribute('data-brush-source');
      state(false);
    }
  }
  state(false);
  button.onclick=()=>{
    if(!info.hidden)return stop();
    brush.cancel();state(true);scope.open=false;info.append(scope);scope.hidden=false;
    message.textContent='点选要复制格式的图片';
  };
  return {
    stop,
    sync(key,groups){
      const rows=key?groups.flatMap(g=>g.rows).filter(e=>read(e)):[];
      const counts=new Map();
      for(const row of rows)counts.set(row.object,(counts.get(row.object)||0)+1);
      eligible=new Set(rows.filter(e=>counts.get(e.object)>1).map(e=>e.key));
      button.hidden=!eligible.size;
      if(group!==key||button.hidden||source&&!eligible.has(source.key))stop();
      group=key;
    },
    choose(entry){
      if(info.hidden)return false;
      if(!eligible.has(entry.key)||source&&source.object!==entry.object){
        message.textContent=source?'请选择同一区域的另一张非铺满图片':'请选择有同区目标的非铺满图片';
        return true;
      }
      if(!source){
        source=entry;
        panel.querySelector('[data-layer-key="'+CSS.escape(entry.key)+'"]')?.setAttribute('data-brush-source','');
        message.textContent='已选「'+entry.label+'」，点另一张图片应用格式';
        return true;
      }
      if(source.id===entry.id)return true;
      const from=read(source),keys=brush.picked();
      if(!keys.length){message.textContent='请先选择复制范围';return true}
      stop();
      if(from)try{
        apply(from.layer,entry.id,false,keys,from.section);
        notify('已应用图片格式，可撤销。',true);
      }catch(error){notify(error.message,true)}
      return true;
    }
  };
}
