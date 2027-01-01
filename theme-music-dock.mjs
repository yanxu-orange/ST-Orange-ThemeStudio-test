// The composer dock follows the true form rectangle, without changing its layout.
export function createComposerMusicDock(d,host,wrap,button,compactSkin,initialTitle,onToggle,appearance,hasCustomLyric=false){
 const authored=appearance==='compact'||appearance==='illustrated';
 const rabbit=appearance==='snowrabbit'||appearance==='illustrated';
 const win=d.defaultView,spacer=d.createElement('div');spacer.dataset.huijingComposerMusicSpace='';spacer.setAttribute('aria-hidden','true');
 spacer.style.cssText='display:block;flex:none;width:1px;pointer-events:none;opacity:0;';
 let collapsed=false,finished=false,form,observer,resize,queued=false,lastRabbitTop=null,visible=true;
 function reportRabbitTop(top){if(!rabbit||lastRabbitTop===top)return;lastRabbitTop=top;d.dispatchEvent(new win.CustomEvent("huijing:snowrabbit-dock-geometry"));}
 host.dataset.huijingMusicDock='';if(authored)host.dataset.huijingMusicLayout=appearance;else if(rabbit)host.dataset.huijingMusicAppearance='snowrabbit';host.style.cssText='position:fixed;z-index:31;width:100%;display:grid;grid-template-columns:1fr;justify-items:end;gap:3px;pointer-events:none;margin:0;';
 const lyric=d.createElement('div');lyric.dataset.huijingMusicLyric='';lyric.hidden=true;lyric.style.cssText='position:absolute;bottom:calc(100% + 5px);left:0;right:0;box-sizing:border-box;padding:0 8px;text-align:center;height:20px;line-height:20px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#f2f5fa;text-shadow:0 1px 3px #18253c;font:13px/20px SimSun,serif;pointer-events:none;';host.append(lyric);
 const strip=d.createElement('div'),title=d.createElement('span'),play=d.createElement('button'),expand=d.createElement('button');strip.dataset.huijingMusicStrip='';title.dataset.musicStripTitle='';
 strip.style.cssText='display:none;box-sizing:border-box;width:100%;min-width:0;height:28px;align-items:center;gap:8px;padding:0 8px 0 10px;border:1px solid rgba(224,237,255,.70);background:linear-gradient(110deg,rgba(52,76,115,.80),rgba(29,47,73,.68));backdrop-filter:blur(4px);color:#f2f5fa;pointer-events:auto;font:12px Georgia,serif;';
 // Compact and illustrated layouts share the composer seam.
 if(compactSkin||rabbit)strip.style.borderBottomWidth='0';
 if(authored){strip.style.background='#fff';strip.style.backdropFilter='none';strip.style.borderColor='transparent';strip.style.color='#333';lyric.style.color='#333';lyric.style.textShadow='none';}
 if(rabbit&&!authored){strip.style.background='#f7fcfd';strip.style.backdropFilter='none';strip.style.borderColor='#bfd6dd';strip.style.color='#486f7d';lyric.style.color='#486f7d';lyric.style.textShadow='0 1px 0 white';}
 title.style.cssText='flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:13px SimSun,serif;';title.textContent=initialTitle||'音乐播放器';
 for(const [b,label,icon] of [[play,'播放',''],[expand,'展开播放器','⌃']]){b.type='button';b.setAttribute('aria-label',label);b.title=label;b.textContent=icon;b.style.cssText='pointer-events:auto;appearance:none;min-width:28px;width:28px;height:25px;border:0;border-radius:0;background:none!important;color:#ecf2fa;font:16px Georgia,serif;padding:0;margin:0;cursor:pointer;box-shadow:none;';}
 // Match the quick panel shapes without relying on the available symbol fonts.
 const playShape='M8 5v14l11-7Z',pauseShape='M8 6h3v12H8zM15 6h3v12h-3z';
 const icon=d.createElementNS('http://www.w3.org/2000/svg','svg'),path=d.createElementNS(icon.namespaceURI,'path');
 icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('aria-hidden','true');icon.setAttribute('focusable','false');
 icon.style.cssText='display:block;width:20px;height:20px;margin:auto;fill:currentColor;pointer-events:none';
 path.setAttribute('d',playShape);icon.append(path);play.append(icon);
 if(authored)for(const b of [play,expand])b.style.color='inherit';
 if(rabbit&&!authored)for(const b of [play,expand])b.style.color='#486f7d';
 play.onclick=()=>onToggle?.();expand.onclick=()=>collapse(false);strip.append(title,play,expand);host.append(button,strip);button.style.cssText='pointer-events:auto;width:32px;height:28px;border:1px solid rgba(224,237,255,.65);border-radius:0;background:rgba(32,48,74,.86);color:#eaf0fb;font:15px Georgia,serif;cursor:pointer;';
 if(authored){button.style.background='#fff';button.style.borderColor='transparent';button.style.color='#333';}
 if(rabbit){if(!authored){button.style.background='#f7fcfd';button.style.borderColor='#bfd6dd';button.style.color='#486f7d';}button.style.position='absolute';button.style.top='4px';button.style.right='4px';button.style.width='26px';button.style.height='24px';button.style.zIndex='1';}
 // The player is a chat surface, not a global overlay. Keep its audio and
 // reserved space alive when another page covers it, but make the UI inert.
 function syncForeground(chat,input){
  const box=host.getBoundingClientRect(),lyricBox=lyric.hidden?box:lyric.getBoundingClientRect();
  const area={left:box.left,right:box.right,top:Math.min(box.top,lyricBox.top),bottom:box.bottom};
  const visible=el=>{
   if(!el||el.hidden||!el.getClientRects().length)return false;
   const style=win.getComputedStyle(el);
   return style.display!=='none'&&style.visibility!=='hidden'&&style.visibility!=='collapse';
  };
  const overlaps=el=>{
   if(!visible(el))return false;
   const r=el.getBoundingClientRect();
   return r.width>0&&r.height>0&&r.left<area.right&&r.right>area.left&&r.top<area.bottom&&r.bottom>area.top;
  };
  const mobile=win.matchMedia('(max-width:600px)').matches;
  const nativeMenus=['options','extensionsMenu','left-nav-panel','right-nav-panel'].map(id=>d.getElementById(id));
  const drawers=[...d.querySelectorAll('.drawer-content.openDrawer')];
  const modals=[...d.querySelectorAll('dialog[open],[role="dialog"][aria-modal="true"]')];
  let covered=nativeMenus.some(overlaps)||drawers.some(el=>mobile?visible(el):overlaps(el))||modals.some(visible);
  if(!covered&&typeof d.elementsFromPoint==='function'){
   // Third-party pages need not advertise their names or z-index values.
   // Look through the dock at the actual hit surface at several points.
   const shell=input.closest('#sheld')||chat.parentElement;
   const width=Math.min(win.innerWidth,d.documentElement.clientWidth||win.innerWidth);
   const height=Math.min(win.innerHeight,d.documentElement.clientHeight||win.innerHeight);
   function outside(x,y){
    if(x<0||y<0||x>=width||y>=height)return false;
    const top=d.elementsFromPoint(x,y).find(el=>el!==host&&!host.contains(el));
    if(!top||top===d.body||top===d.documentElement)return false;
    if(top.closest('dialog[open],[role="dialog"],.drawer-content.openDrawer'))return true;
    return !(top===chat||chat.contains(top)||top===input||input.contains(top)||shell?.contains(top));
   }
   for(const region of [box,...(lyric.hidden?[]:[lyricBox])]){
    if(region.width<=0||region.height<=0)continue;
    const y=(region.top+region.bottom)/2,x=region.left;
    // A small floating tool at an edge must not hide the whole player.
    const hits=[.2,.5,.8].map(f=>outside(x+region.width*f,y));
    if(hits.filter(Boolean).length>=2){covered=true;break;}
   }
  }
  const visibility=covered?'hidden':'';
  if(host.style.visibility!==visibility)host.style.visibility=visibility;
  host.inert=covered;
  return covered;
 }
 function position(){
  queued=false;if(finished)return;
  const input=d.getElementById('send_form')||d.getElementById('form_sheld'),chat=d.getElementById('chat');
  if(input!==form){resize?.disconnect();form=input;if(form)resize?.observe(form);resize?.observe(host);}
  const rect=input?.getBoundingClientRect();const shown=visible&&!!rect&&rect.width>0&&rect.height>0&&chat&&!chat.querySelector('.welcomePanel')&&chat.getClientRects().length>0;
  host.style.display=shown?'grid':'none';if(rabbit)host.toggleAttribute('data-huijing-music-visible',shown);
  if(!shown){spacer.remove();host.style.visibility='';host.inert=false;reportRabbitTop(null);return;}
  if(host.parentNode!==d.documentElement)d.documentElement.append(host);
  const shell=input.closest('#sheld');
  const layer=Number.parseInt(shell?win.getComputedStyle(shell).zIndex:'30',10);
  host.style.zIndex=String(Math.min(2999,Math.max(31,(Number.isFinite(layer)?layer:30)+1)));
  const w=Math.max(1,rect.width);host.style.width=w+'px';host.style.maxWidth=w+'px';
  const left=rect.left+(rect.width-w)/2;host.style.left=left+'px';host.style.top='0px';host.style.bottom='auto';
  const gap=collapsed?(compactSkin||rabbit?0:1):7;let pos=host.getBoundingClientRect(),top=rect.top-gap-pos.height;
  host.style.left=(left+left-pos.left)+'px';host.style.top=(top-pos.top)+'px';
  const height=host.getBoundingClientRect().height+gap;
  const covered=syncForeground(chat,input);
  spacer.style.height=height+'px';if(spacer.parentNode!==chat||chat.lastElementChild!==spacer)chat.append(spacer);reportRabbitTop(covered?null:Math.round(host.getBoundingClientRect().top));
 }
 function schedule(){if(!queued&&!finished){queued=true;win.requestAnimationFrame(position);}}
 function separateLine(){return collapsed||(!hasCustomLyric&&!wrap.querySelector('.ss-deck')?.shadowRoot?.querySelector('.word'))}
 function collapse(value){collapsed=!!value;lyric.hidden=!lyric.textContent||!separateLine();wrap.hidden=collapsed;wrap.style.display=collapsed?'none':'';strip.style.display=collapsed?'flex':'none';button.hidden=collapsed||compactSkin;button.style.display=button.hidden?'none':'grid';button.textContent='−';button.title='收起播放器';button.setAttribute('aria-label',button.title);button.setAttribute('aria-expanded',String(!collapsed));schedule();}
 button.onclick=()=>collapse(!collapsed);
 if(win.ResizeObserver)resize=new win.ResizeObserver(schedule);
 const signalEvents=['click','keyup','focusin','transitionend','animationend'];
 observer=new win.MutationObserver(records=>{
  if(records.some(({target})=>target!==host&&!host.contains(target)&&target!==spacer))schedule();
 });
 observer.observe(d.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['style','class','hidden','open','aria-hidden','aria-expanded','aria-modal','data-popper-placement','data-state']});
 for(const event of signalEvents)d.addEventListener(event,schedule,true);
 win.addEventListener('resize',schedule);win.visualViewport?.addEventListener('resize',schedule);win.visualViewport?.addEventListener('scroll',schedule);
 collapse(rabbit);position();
 return {collapse:()=>collapse(true),position,setVisible(value){visible=!!value;position();},setLyric(text){const value=String(text??'');if(lyric.textContent!==value){lyric.textContent=value;lyric.title=value;lyric.hidden=!value||!separateLine();schedule();}},setPlayback({track,playing,available,busy}){title.textContent=track||initialTitle||'音乐播放器';play.disabled=!available||busy&&!playing;path.setAttribute('d',playing?pauseShape:playShape);play.title=playing?'暂停':'播放';play.setAttribute('aria-label',play.title);},dispose(){finished=true;if(rabbit)host.removeAttribute("data-huijing-music-visible");reportRabbitTop(null);observer.disconnect();for(const event of signalEvents)d.removeEventListener(event,schedule,true);resize?.disconnect();win.removeEventListener('resize',schedule);win.visualViewport?.removeEventListener('resize',schedule);win.visualViewport?.removeEventListener('scroll',schedule);spacer.remove();}};
}
