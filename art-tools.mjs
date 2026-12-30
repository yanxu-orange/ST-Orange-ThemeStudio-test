import {brushIcon} from './layer-buttons.mjs';

const paths={
  replace:'M3 11V5h12M12 2l3 3-3 3M21 13v6H9m3 3-3-3 3-3M4 15l5-5 3 3 4-4 4 5',
  size:'M3 10V3h7M14 21h7v-7M3 3l18 18',
  crop:'M5 2v15a2 2 0 0 0 2 2h15M2 5h15a2 2 0 0 1 2 2v15',
  lock:'M7 10V7a5 5 0 0 1 10 0v3M5 10h14v11H5zM12 14v3',
  unlock:'M7 10V7a5 5 0 0 1 10 0M5 10h14v11H5zM12 14v3',
  position:'M3 3h18v18H3zM9 3v18M15 3v18M3 9h18M3 15h18M10 10h4v4h-4z',
  rotation:'M4 10a8.5 8.5 0 1 1 1 7M4 4v6h6M12 9v4l3 2',
  opacity:'M12 2C10 6 5 10 5 15a7 7 0 0 0 14 0c0-5-5-9-7-13zM12 3v18m3-12v10m2-7v5',
  fill:'M4 2l8 8M9 3 2 11l8 8 8-8zM4 12h12M20 14q-5 7 0 7t0-7z',
  radius:'M4 20V9a5 5 0 0 1 5-5h11M4 4h.1M10 20h1m4 0h1m4 0v-1m0-4v-1m0-4V9'
};
const icon=k=>k==='brush'?brushIcon('image'):'<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[k]+'"/></svg>';

// Open the actual inspector controls in the top layer. Leave their handlers,
// validation, history and mobile adjustment preference in place.
export function createArtDock(stage,brush,collapse){
  const doc=stage.ownerDocument,view=doc.defaultView;
  const bar=doc.createElement('div');
  bar.dataset.artBar='';bar.hidden=true;
  bar.setAttribute('role','toolbar');bar.setAttribute('aria-label','图片与形状工具');
  stage.after(bar);
  let root,layerId,open,restoreAxis;
  const buttons={};
  const field=key=>root.querySelector('[data-art-value="'+key+'"]');
  const focus=key=>root.querySelector('[data-'+key+']');
  const close=()=>{if(open)open.hidePopover();restoreAxis?.()};
  // Popovers dismiss on outside clicks but the preview also interprets that
  // click as a selection. Consume just this gesture, without blocking scroll.
  function guardPreview(el){
    const listeners=new view.AbortController();
    const frame=doc.querySelector('iframe[data-huijing-phone-frame]')?.contentWindow;
    function down(event){
      if(!event.isPrimary||event.button!==0||!el.matches(':popover-open'))return;
      const path=event.composedPath();
      if(path.includes(el)||path.includes(bar))return;
      const host=event.currentTarget;
      if(host===view){
        const r=stage.getBoundingClientRect();
        if(event.clientX<r.left||event.clientX>=r.right||event.clientY<r.top||event.clientY>=r.bottom)return;
      }
      // The position tool still allows direct dragging and the drag handle.
      // Cancel only the trailing click. A new pointerdown starts a fresh gesture.
      if(el.dataset.artPopup!=='position')event.stopImmediatePropagation();
      const gesture=new view.AbortController();
      const capture={capture:true,signal:gesture.signal};
      host.addEventListener('pointerdown',()=>gesture.abort(),capture);
      host.addEventListener('pointercancel',()=>gesture.abort(),capture);
      host.addEventListener('click',e=>{
        gesture.abort();
        if(!e.isTrusted||e.detail===0)return;
        e.preventDefault();e.stopImmediatePropagation();
        if(el.matches(':popover-open'))el.hidePopover();
      },capture);
    }
    for(const win of [view,frame])win?.addEventListener('pointerdown',down,{capture:true,signal:listeners.signal});
    return ()=>listeners.abort();
  }
  function popup(el,b){
    if(!el||el.hidden)return;
    if(open===el){close();return}
    close();
    open=el;
    if(b===buttons.rotation&&!el.querySelector('[data-angle-options]')){
      const options=doc.createElement('span'),input=field('rotation');
      options.dataset.angleOptions='';
      options.setAttribute('role','group');
      options.setAttribute('aria-label','设为指定角度');
      for(const angle of [-90,0,90,180]){
        const preset=doc.createElement('button');
        preset.type='button';preset.textContent=angle+'°';
        preset.dataset.angle=String(angle);
        preset.onclick=e=>{
          e.preventDefault();
          if(input.disabled||input.value===String(angle))return;
          input.value=String(angle);
          input.dispatchEvent(new view.Event('change',{bubbles:true}));
        };
        options.append(preset);
      }
      el.querySelector('[data-flip-horizontal]').before(options);
    }
    if(b===buttons.position){
      const axis=root.querySelector('.art-axis');
      if(axis&&!focus('art-offset').hidden){
        const placeholder=doc.createComment('offset');
        axis.before(placeholder);
        el.querySelector('.canvas-position-buttons').after(axis);
        const restore=()=>{
          placeholder.replaceWith(axis);
          el.removeEventListener('beforetoggle',onToggle);
          restoreAxis=null;
        };
        function onToggle(e){if(e.newState==='closed')restore()}
        restoreAxis=restore;
        el.addEventListener('beforetoggle',onToggle);
      }
    }
    el.setAttribute('popover','auto');
    el.dataset.artPopup=b.dataset.artQuick;
    b.setAttribute('aria-expanded','true');
    function done(e){
      if(e.newState!=='closed'||el.matches(':popover-open'))return;
      releasePreview();
      el.removeEventListener('toggle',done);
      el.removeAttribute('popover');delete el.dataset.artPopup;
      b.setAttribute('aria-expanded','false');
      if(open===el)open=null;
    }
    el.addEventListener('toggle',done);
    el.showPopover({source:b});
    const releasePreview=guardPreview(el);
    const r=b.getBoundingClientRect();
    const above=r.top>view.innerHeight-r.bottom;
    el.style.setProperty('--quick-height',Math.max(100,(above?r.top:view.innerHeight-r.bottom)-14)+'px');
    el.style.setProperty('--quick-x',Math.max(6,Math.min(view.innerWidth-el.offsetWidth-6,r.left+r.width/2-el.offsetWidth/2))+'px');
    el.style.setProperty('--quick-y',Math.max(6,above?view.innerHeight-r.top+5:r.bottom+5)+'px');
    el.toggleAttribute('data-above-tools',above);
  }
  function add(key,name,action){
    const b=buttons[key]=doc.createElement('button');
    b.type='button';b.title=name;b.setAttribute('aria-label',name);
    b.dataset.artQuick=key;
    if(key==='fold')b.textContent='−';else b.innerHTML=icon(key);
    bar.append(b);
    b.onclick=()=>action(b);
    return b;
  }
  add('replace','更换图片',()=>focus('art-replace').click());
  add('crop','裁剪',()=>focus('art-crop').click());
  add('size','尺寸',b=>popup(focus(buttons.crop.hidden?'art-shape-size':'art-image-size'),b));
  const lock=add('lock','锁定宽高比',()=>{
    const f=field('lockRatio');
    f.value=f.value==='on'?'off':'on';
    f.dispatchEvent(new view.Event('change',{bubbles:true}));
  });
  add('fill','填色与渐变',b=>popup(focus('art-fill'),b));
  add('radius','圆角',b=>popup(field('cornerRadius').closest('label'),b));
  add('position','快捷定位',b=>popup(focus('canvas-position'),b));
  add('rotation','旋转',b=>popup(field('rotation').closest('label'),b));
  add('opacity','不透明度',b=>popup(field('opacity').closest('label'),b));
  const paint=add('brush','图像格式刷',()=>brush.click());
  const syncPaint=()=>{
    paint.disabled=brush.disabled;
    paint.setAttribute('aria-pressed',brush.getAttribute('aria-pressed')||'false');
  };
  new view.MutationObserver(syncPaint).observe(brush,{attributes:true,attributeFilter:['disabled','aria-pressed']});
  const fold=add('fold','收起图片与形状工具',()=>{
    close();
    if(collapse?.())return;
    const off=bar.toggleAttribute('data-folded');
    fold.textContent=off?'＋':'−';
    fold.title=(off?'展开':'收起')+'图片与形状工具';fold.setAttribute('aria-label',fold.title);
  });
  const names={replace:'更换图片',crop:'裁剪',size:'尺寸',lock:'比例',fill:'填色',radius:'圆角',position:'位置',rotation:'旋转',opacity:'不透明度',brush:'格式刷'};
  for(const [key,name] of Object.entries(names)) buttons[key].dataset.short=name;
  function leave(){close();root?.removeAttribute('data-art-docked')}
  function hide(){leave();bar.hidden=true;root=null;layerId=null}
  return {hide,show(panel,layer){
    if(typeof bar.showPopover!=='function'||!layer||panel.closest('[hidden]'))return hide();
    if(root!==panel||layerId!==layer.id)leave();
    root=panel;root.toggleAttribute("data-art-docked",true);layerId=layer.id;bar.hidden=false;
    for(const key of ['rotation','opacity'])field(key).closest('label').toggleAttribute('data-art-effect',true);
    const image=layer.kind==='image';
    buttons.replace.hidden=buttons.crop.hidden=!image;
    buttons.size.hidden=!!layer.cover;
    lock.hidden=!image||!!layer.cover;
    lock.disabled=field('lockRatio').disabled;
    const locked=field('lockRatio').value==='on';
    if(lock.getAttribute('aria-pressed')!==String(locked)){
      lock.innerHTML=icon(locked?'lock':'unlock');lock.setAttribute('aria-pressed',String(locked));
    }
    buttons.fill.hidden=image;
    buttons.radius.hidden=image||layer.shape!=='rectangle';
    buttons.position.hidden=!!layer.cover||!focus('canvas-position');
    paint.hidden=panel.hasAttribute('data-page-head-art-fields')||!image||brush.hidden;
    syncPaint();
  }};
}
export const artStyles=`
/* Keep the very same fields for popovers. Folding or leaving the dock
   restores the complete inspector, including in tutorial and plugin views. */
@layer dockVisibility {
.workbench:has([data-art-bar]:not([hidden],[data-folded])):not([data-workbench-mobile]:is([data-mobile-section=directory],[data-mobile-section=add],[data-mobile-section=view])) .inspector [data-art-docked]{
  & :is([data-art-replace],[data-art-crop],[data-crop-prefix]),
  & [data-art-effect]:not([data-art-popup]),
  & fieldset:has(>[data-art-fill]):not(:has([data-art-popup])),
  & fieldset:has(>[data-art-offset][hidden]):not(:has([data-art-extend-group]:not([hidden]),[data-art-popup])),
  & [data-art-fill]:not([data-art-popup])>:not([data-art-radius]),
  & [data-art-fill][data-art-popup] [data-art-radius],
  & [data-canvas-position]:not([data-art-popup]):has(.canvas-position-buttons:not([hidden])):not(:has([data-canvas-arm]:not([hidden]),[data-canvas-rail-return]:not([hidden]))){
    display:none!important
  }
  & [data-phone-current]{grid-column:1/-1}
}
}
.workbench:is([data-workbench-mobile],[data-pc-layer-dock]) .inspector [data-art-source] [data-phone-current]:has(img:not([hidden])){
  display:grid!important;grid-template-columns:40% minmax(0,1fr);gap:2px 12px!important;align-content:center;grid-column:1/-1!important;
  & img{grid-area:1/1/3/2;object-fit:contain;width:100%!important;height:56px!important;border:none!important;border-radius:4px!important;
    background:repeating-conic-gradient(#8896b11b 0 25%,transparent 0 50%) 0 0/14px 14px!important}
  & strong{grid-area:1/2;align-self:end}
  & small{grid-area:2/2;font-size:12px;align-self:start;opacity:.8}
}
@container (min-width:540px){
  .workbench:not([data-workbench-mobile]) [data-art-bar]:not([data-folded]) button[data-short]{
    display:flex;align-items:center;justify-content:center;flex:0 0 auto;padding:0 5px;gap:3px;font-size:13px;
  }
  .workbench:not([data-workbench-mobile]) [data-art-bar] button[data-short]::after{content:attr(data-short)}
}
.workbench [data-angle-options]{display:none}
.workbench .inspector button[data-flip-horizontal]{min-height:36px;padding-inline:8px;white-space:nowrap;font-size:13px}
.workbench .inspector button[data-flip-horizontal][aria-pressed=true]{background:var(--wash,#e9effb);color:var(--tone);border-color:currentColor}
.workbench[data-workbench-mobile] .inspector [data-art-popup=rotation]:popover-open{
  width:calc(100vw - 16px)!important;left:8px!important;right:auto!important
}
.workbench .inspector [data-art-popup=rotation] button[data-flip-horizontal]{width:100%;grid-column:1/-1;margin:4px 0 0}
.workbench .inspector [data-art-popup=rotation] [data-angle-options]{
  display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;flex:0 0 100%;width:100%;margin-top:6px;grid-column:1/-1
}
.workbench .inspector [data-angle-options] button{width:100%;min-width:0;margin:0;padding:0;min-height:36px;font-size:14px}
.workbench [data-art-bar] button[hidden]{display:none!important}
.workbench .inspector [data-art-popup]:popover-open{
  position:fixed!important;inset:var(--quick-y) auto auto var(--quick-x)!important;box-sizing:border-box;
  width:min(310px,96vw)!important;min-width:0!important;max-height:min(450px,var(--quick-height,42dvh));overflow:auto;
  background:var(--mobile-paper,var(--wb-panel,white))!important;color:var(--ink,#273858)!important;
  border:1px solid var(--rule,#ccd6e1)!important;border-radius:12px;box-shadow:0 5px 20px #17295329;
  padding:12px!important;margin:0!important
}
.workbench .inspector [data-art-popup][data-above-tools]:popover-open{inset:auto auto var(--quick-y) var(--quick-x)!important}
.workbench .inspector [data-art-popup]:not(:popover-open){display:none!important}
`;
