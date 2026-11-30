import {canvasEnabled,headerCanvasScale} from './header-canvas.mjs';
import {assetUrl} from './catalog.mjs';
import {editImageSize,coverImage,imageDimensions,requireImageRegion,editImagePixels} from './image-sizing.mjs';

const SIZE_UNITS=[['px','像素'],['percent','区域百分比']];
export function imageRegionForLayer(document,layer,{shadow,scope='ai',config}={}){
 const role=layer.scope==='both'?scope:layer.scope;
 const candidates=[...document.querySelectorAll('[data-layer-id]'),...(shadow?.querySelectorAll('[data-layer-id]')||[])];
 const matches=n=>n.getAttribute('data-layer-id')===layer.id&&n.naturalWidth>0&&n.naturalHeight>0&&n.getClientRects?.().length&&n.offsetWidth>0&&n.offsetHeight>0&&(layer.anchor==='input'?Boolean(n.closest('#send_form')):Boolean(n.closest('.mes[data-otl-live], [data-orange-lab-fixture] .mes')));
 const sameRole=n=>layer.anchor==='input'||n.closest('.mes')?.getAttribute('is_user')===(role==='user'?'true':'false');
 const node=candidates.find(n=>matches(n)&&sameRole(n))||(layer.scope==='both'?candidates.find(matches):null);
 if(!node)throw Error('请先显示图片所在区域并等待图片加载，再调整尺寸。');
 const parent=node.offsetParent;if(!parent)throw Error('图片区域尚未准备好。');
 const cs=document.defaultView.getComputedStyle(parent);
 if(cs.display==='none'||cs.visibility==='hidden'||!(node.offsetWidth>0&&node.offsetHeight>0))throw Error('图片区域尚未显示。');
 const pixels=canvasEnabled(config||{})&&['header','avatar'].includes(layer.anchor),scale=pixels?headerCanvasScale(config,node.closest('.mes').clientWidth):1;
 return requireImageRegion({width:parent.clientWidth/scale,height:parent.clientHeight/scale,limit:pixels?4000:500,ratio:node.naturalWidth/node.naturalHeight,reference:layer.anchor==='input'?'输入区':node.closest('.mes')?.getAttribute('is_user')==='true'?'用户消息':'AI消息'});
}
export function renderImageSizing({container,layer,document,make,remember,apply,renderFields,notify,shadow,scope,config,composition=false,isCurrent=()=>true}){
 const pixels=canvasEnabled(config||{})&&['header','avatar'].includes(layer.anchor),limit=pixels?4000:500;
 const heading=make(composition?'h3':'h4','property-heading',composition?'尺寸':'尺寸与外观');container.append(heading);
 const hint=make('p','hint','百分比相对于图片所在区域。');try{const r=imageRegionForLayer(document,layer,{shadow,scope,config});if(layer.scope==='both'&&layer.anchor!=='input')hint.textContent+='以当前'+r.reference+'为换算参照。';}catch{}if(!pixels)container.append(hint);
 let pending=0;
 const current=()=>isCurrent()&&heading.isConnected;
 const change=async(key,value,redraw=true)=>{
  const ticket=++pending;
  try{
   let next;
   try{const region=imageRegionForLayer(document,layer,{shadow,scope,config});next=key==='cover'?coverImage(layer,region):editImageSize(layer,key,value,region);}
   catch(error){
    if(!['width','height','lockRatio'].includes(key))throw error;
    const image=new Image(),src=layer.image||assetUrl(layer.asset);
    if(!src)throw error;image.src=src;await image.decode();
    if(ticket!==pending||!current()||src!==(layer.image||assetUrl(layer.asset)))return;
    next=editImagePixels(layer,key,value,image.naturalWidth/image.naturalHeight,limit);
   }
   if(ticket!==pending||!current())return;
   if(pixels&&(next.widthUnit==='percent'||next.imageSizing?.heightUnit==='percent')){const region=imageRegionForLayer(document,layer,{shadow,scope,config});if(next.widthUnit==='percent'){next.width=next.width*region.width/100;next.widthUnit='px';}if(next.imageSizing?.heightUnit==='percent'){next.imageSizing.height=next.imageSizing.height*region.height/100;next.imageSizing.heightUnit='px';}}remember();Object.assign(layer,next);apply();if(redraw)renderFields();
  }catch(error){if(current())notify(error.message);}
 };
 function selectControl(label,value,options,key){
  const input=make('select');input.setAttribute('aria-label',label);
  for(const [optionValue,text] of options){const option=make('option','',text);option.value=optionValue;input.append(option);}
  input.value=String(value);
  input.addEventListener('change',()=>change(key,key==='lockRatio'?input.value==='true':input.value));
  return input;
 }
 function number(label,value,key,{max=limit,unit}={}){
  const row=make(unit?'div':'label','field'),title=make('span','field-title',label),input=make('input');
  input.type='number';input.min=key.startsWith('focal')?'0':'1';input.max=String(max);input.step='0.01';
  input.value=String(value);input.setAttribute('aria-label',label);
  input.addEventListener('input',()=>{if(input.value!=='')change(key,Number(input.value),false);});
  input.addEventListener('change',()=>{if(input.value!=='')change(key,Number(input.value));});
  row.append(title);
  if(unit){
   const controls=make('div','image-size-value');controls.append(input,unit);row.append(controls);
  }else row.append(input);
  container.append(row);
  return input;
 }
 const dimensionUnit=(label,value,key)=>pixels?make('span','unit','px'):selectControl(label,value,SIZE_UNITS,key);
 const s=layer.imageSizing;
 const cover=make('button','','铺满区域');cover.type='button';cover.addEventListener('click',()=>change('cover'));
 const ratioRow=composition?make('div','composition-image-sizing-actions'):container;
 const ratioField=make('label','field');
 ratioField.append(make('span','field-title','锁定图片比例'),selectControl('锁定图片比例',s?.lockRatio??true,[['true','锁定'],['false','自由变形']],'lockRatio'));
 ratioRow.append(ratioField);
 if(composition){ratioRow.append(cover);container.append(ratioRow);}
 let width=layer.width,height=s?.height??'';
 try{const region=imageRegionForLayer(document,layer,{shadow,scope,config}),d=imageDimensions(layer,region);width=d.width/(layer.widthUnit==='percent'?region.width/100:1);height=d.height/(s?.heightUnit==='percent'?region.height/100:1);}catch{}
 number('素材宽度',Math.round(width*100)/100,'width',{unit:dimensionUnit('宽度单位',layer.widthUnit,'widthUnit')});
 const heightInput=number('图片高度',height===''?'':Math.round(height*100)/100,'height',{unit:dimensionUnit('图片高度单位',s?.heightUnit??'px','heightUnit')});
 if(height===''&&typeof Image!=='undefined'){
  const probe=new Image(),source=layer.image||assetUrl(layer.asset);
  const clear=()=>{probe.onload=null;probe.onerror=null;};
  probe.onload=()=>{clear();if(!current()||source!==(layer.image||assetUrl(layer.asset))||heightInput.value!==''||document.activeElement===heightInput||shadow?.activeElement===heightInput)return;
   let value;try{const r=imageRegionForLayer(document,layer,{shadow,scope,config});value=imageDimensions(layer,r).height/(s?.heightUnit==='percent'?r.height/100:1);}catch{if(layer.widthUnit==='px'&&!layer.heightPercent&&!s&&probe.naturalWidth>0)value=layer.width*probe.naturalHeight/probe.naturalWidth;}
   if(Number.isFinite(value))heightInput.value=String(Math.round(value*100)/100);
  };probe.onerror=clear;if(source)probe.src=source;else clear();
 }

 if(!composition)container.append(cover);
 if(s?.fit==='cover'){container.append(make('p','hint','等比铺满并裁去超出部分；调整宽高将切回手动尺寸。'));number('取景横向位置',s.focalX,'focalX',{max:100});number('取景纵向位置',s.focalY,'focalY',{max:100});}
}
