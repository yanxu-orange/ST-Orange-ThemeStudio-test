export function clip(e){
  const v=e.ownerDocument.defaultView
  let l=0,r=v.innerWidth,t=0,b=v.innerHeight
  for(let a=e.parentElement;a&&a!==e.ownerDocument.documentElement;a=a.parentElement){
   const css=v.getComputedStyle(a),z=a.getBoundingClientRect()
   if(css.overflowY!=='visible'){t=Math.max(t,z.top);b=Math.min(b,z.bottom)}
   if(css.overflowX!=='visible'){l=Math.max(l,z.left);r=Math.min(r,z.right)}
  }
  return {l,r,t,b}
 }

export function installGuides(root){
 let tries=0,kind='',page='',desk,held=null,end=0,raf=0,overlay,pane,stamp='',bring=false,pending=false
 function clear(){
  cancelAnimationFrame(raf);raf=0;kind='';stamp='';held=null;overlay?.remove();overlay=null
 }
 function release(e){if(e.pointerId===held){held=null;pending=true;end=performance.now()+6000}}
 for(const type of ['pointerup','pointercancel'])window.addEventListener(type,release,true)
 window.addEventListener('blur',clear)
 function track(e){
  const el=e.target,row=el.closest('.qnum'),box=el.closest('.mix')
  if(!box||!row||!el.matches('input'))return
  const name=row.querySelector('span').textContent, key=name==='上方留白'&&!row.closest('details')?'top':name==='区域高度'?'height':name==='左右留白'&&!row.closest('details')?'side':name==='条目间距'?'gap':''
  if(!key){clear();return}
  if(e.type==='input'&&el.type==='number')return
  if(e.type==='pointerdown'&&el.type==='number')return
  const id=box.querySelector('[data-head-preview]')?.value
  if(!id||key==='gap'&&!['presets','worldbook'].includes(id)||key==='side'&&id==='home'){clear();return}
  if(kind!==key||id!==page){clear();bring=true;tries=0}
  kind=key;page=id;desk=box
  if(e.type==='pointerdown')held=e.pointerId
  pending=true;end=performance.now()+6000
  if(raf)cancelAnimationFrame(raf)
  raf=requestAnimationFrame(draw)
  if(e.type==='change')setTimeout(()=>{if(kind===key&&page===id){cancelAnimationFrame(raf);draw()}},0)
 }
 for(const t of ['pointerdown','input','change'])root.addEventListener(t,track,true)
 root.addEventListener('click',e=>{if(!e.target.closest('.qnum')&&e.target.closest('.mix')&&e.target.closest('button:not([data-zoom]),summary,select'))clear()},true)
 root.addEventListener('change',e=>{if(e.target.closest('.mix')&&e.target.matches('select,[role=switch]'))clear()},true)
 const rect=e=>e.getBoundingClientRect()
 function draw(){
  raf=0
  if(!kind||!desk.offsetWidth||desk.querySelector('[data-head-preview]')?.value!==page||held===null&&!pending&&performance.now()>end)return clear()
  raf=requestAnimationFrame(draw)
  const sel=kind==='gap'?(page==='presets'?'li.completion_prompt_manager_prompt':'#world_popup_entries_list .world_entry > form.world_entry_form'):'[data-huijing-v2-page-head="'+page+'"] > [data-huijing-v2-page-head-surface]'
  let items=[],doc=document
  for(const frame of [...root.querySelectorAll('iframe'),...document.querySelectorAll('iframe'),null]){
   try{doc=frame?frame.contentDocument:document;if(!doc||frame&&(!frame.offsetWidth||!frame.offsetHeight))continue
   items=[...doc.querySelectorAll(sel)].filter(x=>x.offsetWidth&&x.offsetHeight)
   if(items.length)break}catch{}
  }
  if(overlay)overlay.style.setProperty('visibility','hidden','important')
  if(!items.length){if(performance.now()>end)clear();return}
  let node=items[0],box=rect(node),bounds=clip(node),segments=[],value,mid,fill,color
  if(kind==='gap'){
   let found=false,first
   for(let i=1;i<items.length;i++){
    const a=items[i-1],b=items[i]
    if(page==='presets'?a.nextElementSibling!==b:a.parentElement.nextElementSibling!==b.parentElement)continue
    first??=b
    const u=rect(a),v=rect(b),k=clip(b)
    if(u.bottom<k.t+2||v.top>k.b-2||v.top<u.bottom-1)continue
    bounds=k;found=true;box=v;mid=(u.bottom+v.top)/2
    const preset=page==='presets'
    value=Math.max(0,parseFloat(doc.defaultView.getComputedStyle(preset?b:a)[preset?'marginTop':'marginBottom'])||0)
    const thick=value*v.width/b.offsetWidth, start=preset?v.top-thick:u.bottom
    mid=start+thick/2
    color='#ec176e';fill='#ff318a50'
    segments.push([Math.max(u.left,v.left),start,Math.min(u.width,v.width),Math.max(2,thick)])
    break
   }
   if(!found){
    if((bring||pending&&tries<4)&&first){
     for(let a=first.parentElement;a&&a!==doc.body;a=a.parentElement){
      if(a.scrollHeight<=a.clientHeight||!/(auto|scroll)/.test(doc.defaultView.getComputedStyle(a).overflowY))continue
      const c=clip(a),target=rect(first).top,port=rect(a)
      c.t=Math.max(c.t,port.top);c.b=Math.min(c.b,port.bottom)
      if(c.t>=c.b){c.t=port.top;c.b=port.bottom}
      a.scrollBy({top:(target-(c.t+c.b)/2)/(rect(a).height/a.offsetHeight),behavior:'instant'})
      if(rect(first).top>=clip(first).t&&rect(first).top<clip(first).b)break
     }
     bring=false;tries++;return
    }
    if(performance.now()>end)clear()
    return
   }
  }else{
   if(bring&&(box.top<bounds.t-1||box.top>=bounds.b-8)){node.scrollIntoView({block:'start',behavior:'instant'});bring=false;return}
   if(box.bottom<=bounds.t||box.top>=bounds.b){if(performance.now()>end)clear();return}
   mid=(Math.max(box.top,bounds.t)+Math.min(box.bottom,bounds.b))/2
   if(kind==='top'){
    const frame=rect(node.parentElement)
    value=Math.round(parseFloat(doc.defaultView.getComputedStyle(node.parentElement).paddingTop)||0)
    color='#f48a09';fill='#ffb90042'
    mid=(frame.top+box.top)/2
    segments.push([frame.left,frame.top,frame.width,Math.max(2,box.top-frame.top)])
   }else if(kind==='height'){
    color='#ac39ff';fill='#b141ff35';value=node.offsetHeight
    segments.push([box.left,box.top,box.width,box.height])
   }else{
    color='#00bf87';fill='#00f3ad55'
    const frame=rect(node.parentElement)
    value=Math.round(parseFloat(doc.defaultView.getComputedStyle(node).marginLeft)||0)
    segments.push([frame.left,box.top,Math.max(2,box.left-frame.left),box.height],[box.right,box.top,Math.max(2,frame.right-box.right),box.height])
   }
  }
  bring=false
  const {l,r,t,b}=bounds
  if(b<=t||r<=l){if(performance.now()>end)clear();return}
  if(pending){end=performance.now()+1100;pending=false}
  if(!overlay||overlay.ownerDocument!==doc){
   overlay?.remove();overlay=doc.createElement('div');overlay.id='guide292';overlay.setAttribute('aria-hidden','true')
   if(overlay.showPopover)overlay.popover='manual'
   overlay.style.cssText='all:initial!important;position:fixed!important;inset:0!important;display:block!important;pointer-events:none!important;z-index:2147483647!important;overflow:hidden!important'
   pane=overlay.attachShadow({mode:'open'});doc.body.append(overlay)
   if(overlay.showPopover)overlay.showPopover()
   stamp=''
  }
  overlay.style.setProperty('visibility','visible','important')
  const sig=JSON.stringify([kind,value,bounds,segments])
  if(stamp===sig)return
  stamp=sig
  const x=Math.max(l+39,Math.min(r-39,box.left+box.width/2))
  pane.innerHTML='<div style="position:absolute;inset:0;pointer-events:none;clip-path:inset('+t+'px '+(doc.defaultView.innerWidth-r)+'px '+(doc.defaultView.innerHeight-b)+'px '+l+'px)">'+segments.map(([x,y,w,h])=>'<i style="position:absolute;box-sizing:border-box;left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px;background:'+fill+';border:1px dashed '+color+';border-'+(kind==='gap'?'top':'left')+':3px solid '+color+'"></i>').join('')+
  '<b style="white-space:nowrap;position:absolute;left:'+x+'px;top:'+Math.min(b-14,Math.max(t+14,mid))+'px;transform:translate(-50%,-50%);background:#14192ef2;color:white;padding:2px 10px;font:600 13px/20px system-ui;border-radius:7px;box-shadow:0 1px 5px #0003;border-left:4px solid '+color+'">'+(kind==='top'?'上方留白 ':kind==='height'?'区域高度 ':kind==='side'?'↔ ':'↕ ')+value+' px</b></div>'
 }
}
