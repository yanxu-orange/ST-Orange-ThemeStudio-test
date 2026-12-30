import {workImageEntry,normalizeWorkImages,verifyWorkImages} from './send-icon-assets.mjs';
import {avatarScopedValue,wideBodyCompanion} from './chat-avatar.mjs';
import {resolveSendMaterial,rgba,paperBackground} from './glass-material.mjs';
import {CHAT_CARD} from './chat-layout.mjs';
import {messageAnchors,messageAnchorScope,messageHeadingAnchors} from './theme-export-anchors.mjs';

const layoutModes=['legacy','contain','cover','manual'];
const layoutDefaults={mode:'contain',x:50,y:50,width:100,height:100,lock:true};
function normalizeLayout(layout){
 if(!layout || typeof layout!=='object' || Array.isArray(layout) ||
    Object.keys(layout).some(k=>k!=='translated'&&!Object.hasOwn(layoutDefaults,k)) || !layoutModes.includes(layout.mode) ||
    (layout.translated!==undefined&&(layout.translated!==true||!['manual','cover'].includes(layout.mode))) ||
    typeof layout.lock!=='boolean' || !['x','y','width','height'].every(k=>Number.isSafeInteger(layout[k])&&
      (layout.translated&&k.length===1||layout[k]>=(k.length===1?0:1)&&layout[k]<=(k.length===1?100:300))))throw Error('头像区背景布局无效。');
 return {...layout};
}
export function backdropMoveLayout(settings){
 const layout=settings.layout;
 if(layout&&layout.mode!=='legacy')return layout;
 // Equivalent legacy paint, committed only after the first actual movement.
 return {...layoutDefaults,mode:settings.reveal?'manual':'cover',lock:!settings.reveal,x:0,y:0,translated:true};
}
export function backgroundGeometry(settings){
 const legacy=settings.reveal?'100% 100%':'cover';
 const layout=settings.layout;
 if(!layout || layout.mode==='legacy')return {position:'center',size:legacy};
 const {mode,x,y,width,height,lock,translated}=layout;
 const centered=n=>n===0?'50%':'calc(50% '+(n<0?'-':'+')+' '+Math.abs(n)+'px)';
 return {position:translated?centered(x)+' '+centered(y):x+'% '+y+'%',size:mode==='manual'?width+'% '+(lock?'auto':height+'%'):mode};
}
export function normalizeAvatarBackdrop(value){
  if(!value||typeof value!=='object'||Array.isArray(value)||Object.keys(value).some(k=>!['scope','edge','reveal','images','layout'].includes(k))||
    (value.reveal!==undefined&&typeof value.reveal!=='boolean')||!['both','ai','user'].includes(value.scope)||!['inset','bleed'].includes(value.edge))throw Error('头像区背景设置无效。');
  return {scope:value.scope,edge:value.edge,...value.reveal?{reveal:true}:{},...value.layout!==undefined?{layout:normalizeLayout(value.layout)}:{},images:normalizeWorkImages(value.images,new Set(['background']),{external:true})};
}
export const avatarBackdropMarkup=`<div class="composer-fields" data-avatar-backdrop hidden><fieldset>
<legend>头像区背景</legend>
<label class="field">应用于<select data-avatar-backdrop-scope><option value="both">AI 和用户</option><option value="ai">仅 AI</option><option value="user">仅用户</option></select></label>
<label class="field">图片范围<select data-avatar-backdrop-edge><option value="inset">保留卡片内边距</option><option value="bleed">覆盖卡片内边距</option></select></label>
<label class="field"><span>透明处显示壁纸</span><input type="checkbox" data-avatar-backdrop-reveal></label>
<p>适用于头像区在正文上方的排版。透明图的高度跟随头像区。</p>
<button type="button" data-avatar-backdrop-upload>选择图片</button>
<button type="button" data-avatar-backdrop-remove hidden>移除图片</button><p role="status" data-avatar-backdrop-status></p>
<div data-avatar-backdrop-layout hidden>
 <label class="field">图片适配<select data-avatar-backdrop-mode>
  <option value="legacy">原有表现</option><option value="contain">完整显示</option><option value="cover">铺满</option><option value="manual">手动尺寸</option>
 </select></label>
 <div role="group" aria-label="微调背景位置" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px;margin-top:6px">
  <button type="button" data-avatar-backdrop-nudge="0,-2">上移</button><button type="button" data-avatar-backdrop-nudge="0,2">下移</button>
  <button type="button" data-avatar-backdrop-nudge="-2,0">左移</button><button type="button" data-avatar-backdrop-nudge="2,0">右移</button>
 </div>
 <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px">
  <label class="field"><span data-avatar-backdrop-x-label>横向位置 %</span><input style="width:100%;min-width:0" inputmode="numeric" type="number" min="0" max="100" step="1" data-avatar-backdrop-x></label>
  <label class="field"><span data-avatar-backdrop-y-label>纵向位置 %</span><input style="width:100%;min-width:0" inputmode="numeric" type="number" min="0" max="100" step="1" data-avatar-backdrop-y></label>
 </div>
 <div data-avatar-backdrop-size hidden>
  <label class="field"><span>锁定宽高比</span><input type="checkbox" data-avatar-backdrop-lock></label>
  <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px">
   <label class="field">宽度 %<input style="width:100%;min-width:0" inputmode="numeric" type="number" min="1" max="300" step="1" data-avatar-backdrop-width></label>
   <label class="field" data-avatar-backdrop-height-label>高度 %<input style="width:100%;min-width:0" inputmode="numeric" type="number" min="1" max="300" step="1" data-avatar-backdrop-height></label>
  </div>
 </div>
</div>
</fieldset></div>`;
export function createAvatarBackdropEditor(root,{current,commit,enabled,activeKey,pick}){
 const p=root.querySelector('[data-avatar-backdrop]'),f=k=>p.querySelector('[data-avatar-backdrop-'+k+']');
 const scope=f('scope'),edge=f('edge'),reveal=f('reveal'),upload=f('upload'),remove=f('remove'),status=f('status');let workBusy=false;
 const block=f('layout'),size=f('size'),mode=f('mode'),lock=f('lock');
 const numeric=Object.fromEntries(['x','y','width','height'].map(k=>[k,f(k)]));
 const oldLayout={...layoutDefaults,mode:'legacy'};
 const nudges=[...p.querySelectorAll('[data-avatar-backdrop-nudge]')];
 const percent=value=>Math.max(0,Math.min(100,Math.round(value)));
 const layoutFor=value=>value?.layout??oldLayout;
 function present(active){
   p.hidden=!active;
   const value=current();
   if(value){scope.value=value.scope;edge.value=value.edge;reveal.checked=!!value.reveal;}
   upload.disabled=scope.disabled=edge.disabled=reveal.disabled=remove.disabled=workBusy||!enabled();
   upload.textContent=value?'更换图片':'选择图片';
   remove.hidden=!value;
   block.hidden=!value;
   if(value){
     const layout=layoutFor(value);
     mode.value=layout.mode;
     mode.options[0].hidden=layout.mode!=='legacy';
     lock.checked=layout.lock;
     const disabled=workBusy||!enabled(),legacy=layout.mode==='legacy';
     const position=backdropMoveLayout(value);
     for(const [k,control] of Object.entries(numeric)){
       const axes=k.length===1;
       if(axes){
         f(k+'-label').textContent=position.translated?(k==='x'?'左右移动 px':'上下移动 px'):(k==='x'?'横向位置 %':'纵向位置 %');
         if(position.translated){control.removeAttribute('min');control.removeAttribute('max');}
         else {control.min='0';control.max='100';}
       }
       if(p.ownerDocument.activeElement!==control)control.value=axes?position[k]:layout[k];
       control.disabled=disabled||!axes&&(legacy||k==='height'&&layout.lock);
     }
     lock.disabled=disabled||legacy;
     for(const button of nudges)button.disabled=disabled;
     mode.disabled=disabled;
     size.hidden=layout.mode!=='manual';
     f('height-label').hidden=layout.lock;
   }
 }
 function onInput(fn){try{fn();status.textContent='';}catch(err){status.textContent=err.message;}}
 for(const control of [scope,edge,reveal])control.onchange=()=>{if(current()&&enabled())onInput(()=>commit({...current(),scope:scope.value,edge:edge.value,reveal:reveal.checked}));};
 function updateLayout(changes,reposition=false){
   const value=current();
   if(!value||!enabled()||workBusy)return;
   const from=layoutFor(value), layout={...(reposition?backdropMoveLayout(value):from),...changes};
   if(changes.mode&&layout.translated&&changes.mode!==from.mode){
     delete layout.translated;layout.x=layout.y=50;
   }
   if(layout.mode==='legacy')return;
   onInput(()=>commit({...value,layout:normalizeLayout(layout)}));
 }
 mode.onchange=()=>updateLayout({mode:mode.value});
 lock.onchange=()=>updateLayout({lock:lock.checked});
 for(const [k,control] of Object.entries(numeric))control.onchange=()=>{
   const value=control.valueAsNumber;
   const axes=k.length===1, position=backdropMoveLayout(current());
   if(!Number.isFinite(value)){control.value=(axes?position:layoutFor(current()))[k];return;}
   const bounded=axes&&position.translated?Math.round(value):Math.max(Number(control.min),Math.min(Number(control.max),Math.round(value)));
   control.value=bounded;updateLayout({[k]:bounded},axes);
 };
 for(const button of nudges)button.onclick=()=>{
   if(button.disabled)return;
   const {x,y,mode,translated}=backdropMoveLayout(current());
   const [dx,dy]=button.getAttribute('data-avatar-backdrop-nudge').split(',').map(Number);
   const direction=mode==='cover'&&!translated?-1:1;
   updateLayout(translated?{x:x+dx,y:y+dy}:{x:percent(x+dx*direction),y:percent(y+dy*direction)},true);
 };
 upload.onclick=()=>{if(enabled())pick(upload);};
 remove.onclick=()=>{if(enabled())onInput(()=>commit(null));};
 async function apply(asset,valid){
   if(!valid()||!enabled()||workBusy)return false;
   const previous=current(),started=activeKey();
   workBusy=true;present(true);
   try{
     const candidate=normalizeAvatarBackdrop({scope:scope.value,edge:edge.value,reveal:reveal.checked,layout:previous?.layout??layoutDefaults,images:{background:workImageEntry(asset)}});
     await verifyWorkImages(candidate,{external:true});
     if(!valid()||activeKey()!==started||!enabled())return false;
     commit(candidate);status.textContent='';return true;
   }finally{workBusy=false;present(!p.hidden);}
 }
 return {present,apply};
}
export function avatarBackdropCss(scope,values,url=values.avatarBackdrop?.images.background.image){
 const settings=values.avatarBackdrop;
 if(!settings||!url)return '';
 const {position,size}=backgroundGeometry(settings);
 const card=scope+' '+CHAT_CARD+(settings.scope==='both'?':is([is_user="true"],[is_user="false"])':'[is_user="'+(settings.scope==='user')+'"]');
 const selector=card+':not(.selected):has(> .mes_block > .ch_name):has(> .for_checkbox:empty:not([style*="display: none"],[style*="display:none"])):not(:has(> .del_checkbox:is([style*="display: grid"],[style*="display:grid"])))';
 const spacer=' > .for_checkbox:empty';
 const radius=(values.cardAppearance?.radius??0)+'px';
 const roundTop='border-radius:'+radius+' '+radius+' 0 0;';
 const insetPadding=values.cardLayout?.padding;
 const pad=insetPadding??10;
 const padInline=insetPadding===undefined?'10px':'min('+pad+'px, max(0px,calc((100% - 144px) / 2)))';
 const inner=settings.edge==='inset'?'box-sizing:border-box;padding:'+pad+'px '+padInline+' 0;background-origin:content-box;background-clip:content-box;':'';


 if(settings.reveal){
   const loops=settings.scope==='both'?['ai','user']:[settings.scope];
   const common=values.avatarScale?.working.avatarPhoto ?? values.avatarPhoto;
   const paint=loops.flatMap(role=>{
     const fill=avatarScopedValue(common,role)?.display==='fill';
     if(values.bodyText?.flow!=='wide'&&!fill)return [];
     const selected=selector+'[is_user="'+String(role==='user')+'"]'+(fill?'':':not(:has(> .mes_block > '+wideBodyCompanion+'))');
     const heading='anchor('+messageAnchors.avatarHeading+' bottom, 100%)';
     const material=resolveSendMaterial(values.cardAppearance?.material,values.sharedGlass,false);
     const base=values.cardAppearance?.base;
     const tint=material&&material.type!=='none' ? rgba(material.color,material.opacity/100) :
       base?.color ? rgba(base.color,(base.opacity??100)/100) :
       'var(--SmartTheme'+(role==='user'?'User':'Bot')+'MesBlurTintColor, transparent)';
     const blur=material?.type==='paper' ? paperBackground(material) : material&&material.type!=='none' ? 'backdrop-filter:blur('+material.blur+'px);' : '';
     const rule=(s,d)=>s+'{'+d+'}';
     // Use the empty native spacer; card pseudo-elements remain free for décor.
     // These are non-interactive paint surfaces, not a mask
     // on the message. This preserves native avatar, image zoom and controls.
     const layers='content:"";position:absolute;z-index:-1;pointer-events:none;left:0;right:0;';

     return [
      rule(selected,'isolation:isolate;anchor-scope:'+messageAnchorScope+'!important;background-color:transparent!important;background-image:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important'),
      rule(selected+' > .mes_block > .ch_name','anchor-name:'+messageHeadingAnchors+'!important'),
      rule(selected+spacer+'::before',layers+'top:0;bottom:'+heading+';'+roundTop+'background:url('+JSON.stringify(url)+') '+position+'/'+size+' no-repeat;'+inner),
      rule(selected+spacer+'::after',layers+'top:'+heading+';bottom:0;border-radius:0 0 '+radius+' '+radius+';background:'+tint+';'+blur),
     ];
   });
   return paint.length?'@supports (anchor-scope: --huijing-theme-avatar-heading) and (top:anchor(top)){'+paint.join('\n')+'}':'';
 }
 const bodyEdge='--hj-avatar-background-body',portraitEdge='--hj-avatar-background-portrait';
 const wrap=selector+' > .mesAvatarWrapper',head=selector+' > .mes_block > .ch_name';

 const rule=(s,d)=>s+'{'+d+'}';
 return '@supports (anchor-scope: --huijing-theme-avatar-heading) and (bottom:anchor(bottom)){'
  +rule(selector,'isolation:isolate;anchor-scope:'+messageAnchorScope+', '+bodyEdge+', '+portraitEdge+'!important')
  +rule(head,'anchor-name:'+messageHeadingAnchors+'!important')
  +rule(wrap,'anchor-name:'+messageAnchors.avatarWrapper+', '+messageAnchors.fillCaption+'!important')
  +rule(selector+' > .mes_block > .mes_text','anchor-name:'+bodyEdge+', --huijing-body-side-rail!important')
  +rule(wrap+' > .avatar','anchor-name:'+portraitEdge+'!important')
  +rule(selector+spacer+'::before','content:"";position:absolute;z-index:-1;pointer-events:none;left:0;right:0;top:0;'+
    ';bottom:max(min(anchor('+messageAnchors.avatarHeading+' bottom, 100%),anchor('+portraitEdge+' bottom, 100%)),anchor('+bodyEdge+' top, 0px));'+
    roundTop+'background:url('+JSON.stringify(url)+') '+position+'/'+size+' no-repeat;'+inner)
  +'}';
}

