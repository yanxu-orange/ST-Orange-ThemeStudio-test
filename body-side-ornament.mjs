import {BODY_TEXT} from './body-text.mjs';
import {workImageEntry,normalizeWorkImages,verifyWorkImages} from './send-icon-assets.mjs';
import {validImageUrl} from './image-sources.mjs';

const sides=['left','right'];
const preset={mode:'off',size:16,gap:24,images:{},positions:{}};
const values=['off','left','right','both'];
const occupancy=pos=>pos==='both'?sides:sides.includes(pos)?[pos]:[];
export const sideActive=(v,k)=>occupancy(v.mode).includes(k)||Object.values(v.positions).some(pos=>occupancy(pos).includes(k));
const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;

export function normalizeBodySideOrnament(value) {
  if(!value||typeof value!=='object'||Array.isArray(value)||
    Object.keys(value).some(k=>!['mode','size','gap','images','positions','offsets'].includes(k))||
    !values.includes(value.mode)||!integer(value.size,8,28)||!integer(value.gap,0,32)||
    !value.images||typeof value.images!=='object'||Array.isArray(value.images)||
    Object.keys(value.images).some(k=>!sides.includes(k)))
    throw Error('正文侧边装饰的设置或图片无效。');
  const images=normalizeWorkImages(value.images,new Set(Object.keys(value.images)),{external:true});
  const positions={};
  if(Object.hasOwn(value,'positions')){
    if(!value.positions||typeof value.positions!=='object'||Array.isArray(value.positions))throw Error('素材位置无效。');
    const occupied=new Set();
    for(const [slot,pos] of Object.entries(value.positions)){
      if(!sides.includes(slot)||!images[slot]||!values.includes(pos))throw Error('素材位置无效。');
      for(const side of occupancy(pos)){
        if(occupied.has(side))throw Error('这个位置已被其他素材使用。');
        occupied.add(side);
      }
      if(pos!=='off')positions[slot]=pos;
    }
  }else{
    for(const slot of sides.filter(slot=>images[slot])){
      const visible=occupancy(value.mode).filter(side=>slot===side||!images[side]);
      if(visible.length)positions[slot]=visible.length===2?'both':visible[0];
    }
  }
  const offsets={};
  if(Object.hasOwn(value,'offsets')){
    if(!value.offsets||typeof value.offsets!=='object'||Array.isArray(value.offsets))throw Error('侧边位置无效。');
    for(const [side,offset] of Object.entries(value.offsets)){
      if(!sides.includes(side)||!Number.isSafeInteger(offset))throw Error('侧边位置无效。');
      offsets[side]=offset;
    }
  }
  return {mode:value.mode,size:value.size,gap:value.gap,images,positions,...Object.keys(offsets).length&&{offsets}};
}

export const bodySideMarkup=`<div class="composer-fields" data-body-side hidden><fieldset><legend>正文侧边装饰</legend>
<label class="field">默认星芒位置<select data-body-side-mode><option value="off">关闭</option><option value="left">左侧</option><option value="right">右侧</option><option value="both">两侧</option></select></label>
<p>默认是一大一小的星芒。上传一个局部素材，绘境自动根据正文长度安排局部素材的重复排列。</p>
<label class="field">每组大小（px）<input aria-label="每组大小 px" type="number" min="8" max="28" step="1" data-body-side-size></label>
<label class="field">组间距（px）<input aria-label="组间距 px" type="number" min="0" max="32" step="1" data-body-side-gap></label>
${sides.map((k,i)=>`<div><p><button type="button" data-body-side-add="${k}">上传素材 ${i+1}</button> <button type="button" data-body-side-remove="${k}" hidden>移除素材 ${i+1}</button><span data-body-side-name="${k}"></span></p>
<label class="field" data-body-side-row="${k}" hidden>素材 ${i+1} 的位置<select data-body-side-position="${k}"><option value="off">不使用</option><option value="left">作为左侧装饰</option><option value="right">作为右侧装饰</option><option value="both">左右共用</option></select></label></div>`).join('')}
<p role="status" data-body-side-status></p></fieldset></div>`;

export function createBodySideEditor(root,{current,commit,enabled,activeKey,pick}){
  const panel=root.querySelector('[data-body-side]');
  const q=s=>panel.querySelector('[data-body-side-'+s+']');
  const mode=q('mode'),size=q('size'),gap=q('gap'),status=q('status');
  let active=false,busy=false;
  const read=()=>current()?normalizeBodySideOrnament(current()):preset;
  function present(visible){
    active=visible;panel.hidden=!visible;
    const v=read(),locked=busy||!enabled();
    for(const [ctrl,key] of [[mode,'mode'],[size,'size'],[gap,'gap']]){
      if(root.activeElement!==ctrl)ctrl.value=v[key];
      ctrl.disabled=locked;
    }
    for(const k of sides){
      const rm=q('remove="'+k+'"');rm.hidden=!v.images[k];rm.disabled=locked;
      q('name="'+k+'"').textContent=v.images[k]?.name||'';
      const has=!!v.images[k],add=q('add="'+k+'"'),position=q('position="'+k+'"');
      add.hidden=has;add.disabled=locked||has;
      q('row="'+k+'"').hidden=!has;
      position.disabled=locked||!has;
      const occupied=occupancy(v.positions[sides.find(slot=>slot!==k)]);
      for(const option of position.options)option.disabled=occupancy(option.value).some(side=>occupied.includes(side));
      position.value=v.positions[k]||'off';
    }
  }
  function put(v){
    try{commit(normalizeBodySideOrnament(v));status.textContent='';}catch(err){status.textContent=err.message;}
    present(active);
  }
  for(const [ctrl,key] of [[mode,'mode'],[size,'size'],[gap,'gap']]){
    ctrl.onchange=()=>{if(!enabled()||busy)return;if(ctrl===mode)put({...read(),mode:mode.value});else if(ctrl.value!==''&&ctrl.validity.valid)put({...read(),[key]:Number(ctrl.value)});else{ctrl.value=read()[key];status.textContent='请输入范围内的整数。';}};
  }
  for(const k of sides){
    q('add="'+k+'"').onclick=()=>{if(enabled()&&!busy&&!read().images[k])pick(k,q('add="'+k+'"'));};
    q('remove="'+k+'"').onclick=()=>{if(!enabled()||busy)return;const v=read(),images={...v.images},positions={...v.positions};delete images[k];delete positions[k];put({...v,images,positions});};
    const position=q('position="'+k+'"');
    position.onchange=()=>{
      if(!enabled()||busy||!read().images[k])return;
      const v=read(),positions={...v.positions};
      if(position.value==='off')delete positions[k];else positions[k]=position.value;
      put({...v,positions});
    };
  }
  async function apply(k,asset,valid){
    if(!sides.includes(k)||!valid()||!enabled()||busy||read().images[k])return false;
    const work=activeKey(),value=workImageEntry(asset,{ratio:asset.ratio});
    busy=true;present(active);
    try{
      await verifyWorkImages({images:{[k]:value}},{external:true});
      if(!valid()||!enabled()||activeKey()!==work||read().images[k])return false;
      const next=read();
      commit(normalizeBodySideOrnament({...next,images:{...next.images,[k]:value}}));status.textContent='';return true;
    }finally{busy=false;present(active);}
  }
  return {present,apply};
}

function star(x,y,r,fill){return '<path fill="'+fill+'" d="M'+x+' '+(y-r)+' Q'+x+' '+y+' '+(x+r)+' '+y+' Q'+x+' '+y+' '+x+' '+(y+r)+' Q'+x+' '+y+' '+(x-r)+' '+y+' Q'+x+' '+y+' '+x+' '+(y-r)+'Z"/>';}

export const sideAsset=(value,k)=>{
  const slot=sides.find(slot=>occupancy(value.positions[slot]).includes(k));
  return value.images[slot];
};
export function bodySideArtwork(value,k) {
  const normalized=normalizeBodySideOrnament(value);
  const slot=sides.find(slot=>occupancy(normalized.positions[slot]).includes(k));
  const data=normalized.images[slot]?.image;
  const n=value.size,step=n+value.gap;
  const motif=data?'<image width="'+n+'" height="'+n+'" href="'+data+'" preserveAspectRatio="xMidYMid meet"/>':
    '<g transform="scale('+n/16+')">'+star(k==='left'?5.2:10.8,5.6,5,'#8b94b6')+star(k==='left'?11.9:4.1,11.6,2.8,'#b19abc')+'</g>';
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'+n+'" height="'+step+'" viewBox="0 0 '+n+' '+step+'">'+motif+'</svg>');
}

export function bodySidePadding(model,value,k) {
  return Math.max(model.bodyText?.[k==='left'?'paddingLeft':'paddingRight']??0,value.size+8);
}

// Offsets are inward-edge to text-edge distance, positive outwards; legacy rows
// remain at exactly 3px until a side has actually moved.
export function bodySideInset(model,value,k) {
  const moved=value.offsets?.[k];
  return moved===undefined?3:bodySidePadding(model,value,k)-value.size-moved;
}
export function bodySideInitialOffset({padding,width,inset}) {
  return padding-width-inset;
}
export function bodySideDragOffset(start,localDelta,side) {
  if(!sides.includes(side)||!Number.isFinite(start)||!Number.isFinite(localDelta))return null;
  const next=Math.round(start+(side==='left'?-localDelta:localDelta));
  return Number.isSafeInteger(next)?next:null;
}

export function bodySideBorder(model,side) {
  const panel=model.bodyPanel?.enabled?1:0;
  return side==='left'?(model.bodyText?.lineWidth||panel):panel;
}
export function bodySideAnchorOffset(side,inset) {
  return 'calc(anchor('+side+') + '+inset+'px)';
}
const railAnchor='--huijing-body-side-rail';
// A CSS image can be painted cross-origin without exposing its pixels to script.
// Duplicate that already painted first repeat with an SVG filter; the SVG itself
// never loads the original URL. Preserve the ordinary repeat if filters are unavailable.
function remoteSideFilter(size,gap,ratio) {
  const artHeight=ratio>1?size/ratio:size;
  const inset=(size-artHeight)/2;
  const svg='<svg xmlns="http://www.w3.org/2000/svg"><filter id="rail" x="0" y="0" width="100%" height="100%" filterUnits="objectBoundingBox" primitiveUnits="userSpaceOnUse">'+
    '<feOffset in="SourceGraphic" dx="0" dy="'+inset+'" x="0" y="'+inset+'" width="'+size+'" height="'+artHeight+'" result="art"/>'+
    '<feOffset in="art" dx="0" dy="0" x="0" y="0" width="'+size+'" height="'+(size+gap)+'" result="unit"/><feTile in="unit"/></filter></svg>';
  return 'filter:url('+JSON.stringify('data:image/svg+xml,'+encodeURIComponent(svg)+'#rail')+')!important;';
}
export function bodySideOrnamentCss(scope,model,urls={},live=false) {
  const v=model.bodySideOrnament&&normalizeBodySideOrnament(model.bodySideOrnament);
  if(!v||!sides.some(k=>sideActive(v,k)))return '';
  const body=scope+' '+BODY_TEXT+':not(:has(> #curEditTextarea))';
  const n=v.size,step=n+v.gap;
  const active=sides.filter(k=>sideActive(v,k));
  const moved=active.some(k=>v.offsets?.[k]!==undefined);
  const pad=active.map(k=>{
    return 'padding-'+k+':'+bodySidePadding(model,v,k)+'px!important';
  }).join(';');
  const rails=active.map(k=>{
    const asset=sideAsset(v,k),image=asset?.image,remote=validImageUrl(image);
    if(remote&&live)return '';
    const source=urls[k]||(remote?image:bodySideArtwork(v,k));
    const fit=asset?.ratio>1?n+'px auto':asset?.ratio<1?'auto '+n+'px':n+'px '+n+'px';
    const tile='background:url('+JSON.stringify(source)+') '+(remote?'center top / '+fit:'left top / '+n+'px '+step+'px')+' repeat-y!important;';
    const spacedRemote=remote&&v.gap>0;
    const filter=spacedRemote?remoteSideFilter(n,v.gap,asset?.ratio):'';
    const height=remote&&!spacedRemote?'height:max(0px,calc(100% - 6px))!important;':'height:max(0px,calc(round(down,calc(100% - 6px + '+v.gap+'px),'+step+'px) - '+v.gap+'px))!important;';
    const s=body+(k==='left'?'::before':'::after');
    const base=s+
      '{content:""!important;position:absolute!important;display:block!important;pointer-events:none!important;z-index:1!important;'+
      'top:3px!important;'+k+':'+bodySideInset(model,v,k)+'px!important;bottom:auto!important;width:'+n+'px!important;'+height+tile+filter+'}';
    if(v.offsets?.[k]===undefined)return base;
    const topBorder=bodySideBorder(model,'top');
    const anchoredHeight=height.replace('100%', 'anchor-size(height) - '+2*topBorder+'px');
    return base+'@supports (anchor-scope: '+railAnchor+') and (height:anchor-size(height)){'+s+
      '{position:fixed!important;position-anchor:'+railAnchor+';position-visibility:anchors-visible;top:calc(anchor(top) + '+(3+topBorder)+'px)!important;'+k+':'+
      bodySideAnchorOffset(k,bodySideInset(model,v,k)+bodySideBorder(model,k))+'!important;'+anchoredHeight+'}}';
  }).join('');
  return '@supports (height:round(down,100%,1px)){'+body+'{position:relative!important;box-sizing:border-box!important;'+pad+'}'+rails+(moved?'@supports (anchor-scope:'+railAnchor+'){'+body+'{anchor-name:--hj-avatar-background-body, '+railAnchor+'!important}'+scope+' #chat > .mes > .mes_block {anchor-scope:'+railAnchor+'!important}}':'')+'}';
}

export async function staticBodySideOrnamentCss(scope,values,store,warn) {
  const v=values.bodySideOrnament&&normalizeBodySideOrnament(values.bodySideOrnament);
  if(!v||!sides.some(k=>sideActive(v,k)))return '';
  const out={};
  if(v.gap&&sides.some(k=>sideActive(v,k)&&validImageUrl(sideAsset(v,k)?.image)))warn?.('bodySideOrnament.linkGap','正文侧边装饰','外链图片保留原地址。若浏览器不支持该滤镜，装饰会连续平铺，不显示组间距。','conditional');
  for(const k of sides.filter(k=>sideActive(v,k)))
    out[k]=validImageUrl(sideAsset(v,k)?.image)?await store.image(sideAsset(v,k),'正文侧边装饰'):
      store.derivedArtwork(bodySideArtwork(v,k),'正文侧边装饰',k==='left'?'左侧装饰':'右侧装饰');
  return bodySideOrnamentCss(scope,values,out);
}
