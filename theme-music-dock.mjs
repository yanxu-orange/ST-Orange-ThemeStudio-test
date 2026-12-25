// The composer dock follows the true form rectangle, without changing its layout.
export function createComposerMusicDock(d,host,wrap,button,compactSkin,initialTitle,onToggle,appearance){
 const rabbit=appearance==='snowrabbit';
 const win=d.defaultView,spacer=d.createElement('div');spacer.dataset.huijingComposerMusicSpace='';spacer.setAttribute('aria-hidden','true');
 spacer.style.cssText='display:block;flex:none;width:1px;pointer-events:none;opacity:0;';
 let collapsed=false,finished=false,form,observer,menuObserver,resize,queued=false,menus=[],lastRabbitTop=null;
 function reportRabbitTop(top){if(!rabbit||lastRabbitTop===top)return;lastRabbitTop=top;d.dispatchEvent(new win.CustomEvent("huijing:snowrabbit-dock-geometry"));}
 host.dataset.huijingMusicDock='';if(rabbit)host.dataset.huijingMusicAppearance='snowrabbit';host.style.cssText='position:fixed;z-index:10005;width:100%;display:grid;grid-template-columns:1fr;justify-items:end;gap:3px;pointer-events:none;margin:0;';
 const lyric=d.createElement('div');lyric.dataset.huijingMusicLyric='';lyric.hidden=true;lyric.style.cssText='position:absolute;bottom:calc(100% + 5px);left:0;right:0;box-sizing:border-box;padding:0 8px;text-align:center;height:20px;line-height:20px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#f2f5fa;text-shadow:0 1px 3px #18253c;font:13px/20px SimSun,serif;pointer-events:none;';host.append(lyric);
 const strip=d.createElement('div'),title=d.createElement('span'),play=d.createElement('button'),expand=d.createElement('button');strip.dataset.huijingMusicStrip='';title.dataset.musicStripTitle='';
 strip.style.cssText='display:none;box-sizing:border-box;width:100%;min-width:0;height:28px;align-items:center;gap:8px;padding:0 8px 0 10px;border:1px solid rgba(224,237,255,.70);background:linear-gradient(110deg,rgba(52,76,115,.80),rgba(29,47,73,.68));backdrop-filter:blur(4px);color:#f2f5fa;pointer-events:auto;font:12px Georgia,serif;';
 // 京海折叠条与输入框共用接缝，避免两条边框相邻。
 if(compactSkin||rabbit)strip.style.borderBottomWidth='0';
 if(rabbit){strip.style.background='#f7fcfd';strip.style.backdropFilter='none';strip.style.borderColor='#bfd6dd';strip.style.color='#486f7d';lyric.style.color='#486f7d';lyric.style.textShadow='0 1px 0 white';}
 title.style.cssText='flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:13px SimSun,serif;';title.textContent=initialTitle||'音乐播放器';
 for(const [b,label,icon] of [[play,'播放','▷'],[expand,'展开播放器','⌃']]){b.type='button';b.setAttribute('aria-label',label);b.title=label;b.textContent=icon;b.style.cssText='pointer-events:auto;appearance:none;min-width:28px;width:28px;height:25px;border:0;border-radius:0;background:none!important;color:#ecf2fa;font:16px Georgia,serif;padding:0;margin:0;cursor:pointer;box-shadow:none;';}
 if(rabbit)for(const b of [play,expand])b.style.color='#486f7d';
 play.onclick=()=>onToggle?.();expand.onclick=()=>collapse(false);strip.append(title,play,expand);host.append(button,strip);button.style.cssText='pointer-events:auto;width:32px;height:28px;border:1px solid rgba(224,237,255,.65);border-radius:0;background:rgba(32,48,74,.86);color:#eaf0fb;font:15px Georgia,serif;cursor:pointer;';
 if(rabbit){button.style.background='#f7fcfd';button.style.borderColor='#bfd6dd';button.style.color='#486f7d';button.style.position='absolute';button.style.top='4px';button.style.right='4px';button.style.width='26px';button.style.height='24px';button.style.zIndex='1';}
 // Tavern's native Popper menus may be in a different stacking context from the
 // html-level dock. Preserve the dock and its reserved space while a menu overlaps it.
 function syncNativeMenus(){
  const next=['options','extensionsMenu'].map(id=>d.getElementById(id)).filter(Boolean);
  if(next.length!==menus.length||next.some((menu,i)=>menu!==menus[i])){
   menuObserver?.disconnect();menus=next;
   for(const menu of menus)menuObserver?.observe(menu,{attributes:true,attributeFilter:['style','class','hidden','data-popper-placement']});
  }
  const box=host.getBoundingClientRect(),lyricBox=lyric.hidden?box:lyric.getBoundingClientRect();
  const covered=menus.some(menu=>{
   if(menu.hidden||!menu.getClientRects().length)return false;
   const style=win.getComputedStyle(menu);if(style.display==='none'||style.visibility==='hidden')return false;
   const r=menu.getBoundingClientRect();
   return r.width>0&&r.height>0&&r.left<box.right&&r.right>box.left&&r.top<box.bottom&&r.bottom>Math.min(box.top,lyricBox.top);
  });
  const visibility=covered?'hidden':'';
  if(host.style.visibility!==visibility)host.style.visibility=visibility;
  host.inert=covered;
 }
 function position(){
  queued=false;if(finished)return;
  const input=d.getElementById('send_form')||d.getElementById('form_sheld'),chat=d.getElementById('chat');
  if(input!==form){resize?.disconnect();form=input;if(form)resize?.observe(form);resize?.observe(host);}
  const rect=input?.getBoundingClientRect();const shown=!!rect&&rect.width>0&&rect.height>0&&chat&&!chat.querySelector('.welcomePanel')&&chat.getClientRects().length>0;
  host.style.display=shown?'grid':'none';if(rabbit)host.toggleAttribute('data-huijing-music-visible',shown);
  if(!shown){spacer.remove();host.style.visibility='';host.inert=false;reportRabbitTop(null);return;}
  if(host.parentNode!==d.documentElement)d.documentElement.append(host);
  const w=Math.max(1,rect.width);host.style.width=w+'px';host.style.maxWidth=w+'px';
  const left=rect.left+(rect.width-w)/2;host.style.left=left+'px';host.style.top='0px';host.style.bottom='auto';
  const gap=collapsed?(compactSkin||rabbit?0:1):7;let pos=host.getBoundingClientRect(),top=rect.top-gap-pos.height;
  host.style.left=(left+left-pos.left)+'px';host.style.top=(top-pos.top)+'px';
  const height=host.getBoundingClientRect().height+gap;syncNativeMenus();
  spacer.style.height=height+'px';if(spacer.parentNode!==chat||chat.lastElementChild!==spacer)chat.append(spacer);reportRabbitTop(Math.round(host.getBoundingClientRect().top));
 }
 function schedule(){if(!queued&&!finished){queued=true;win.requestAnimationFrame(position);}}
 function separateLine(){return collapsed||!wrap.querySelector('.ss-deck')?.shadowRoot?.querySelector('.word')}
 function collapse(value){collapsed=!!value;lyric.hidden=!lyric.textContent||!separateLine();wrap.hidden=collapsed;wrap.style.display=collapsed?'none':'';strip.style.display=collapsed?'flex':'none';button.hidden=collapsed||compactSkin;button.style.display=button.hidden?'none':'grid';button.textContent='−';button.title='收起播放器';button.setAttribute('aria-label',button.title);button.setAttribute('aria-expanded',String(!collapsed));schedule();}
 button.onclick=()=>collapse(!collapsed);
 if(win.ResizeObserver)resize=new win.ResizeObserver(schedule);
 menuObserver=new win.MutationObserver(schedule);
 observer=new win.MutationObserver(schedule);observer.observe(d.body,{childList:true,subtree:true});
 win.addEventListener('resize',schedule);win.visualViewport?.addEventListener('resize',schedule);win.visualViewport?.addEventListener('scroll',schedule);
 collapse(rabbit);position();
 return {collapse:()=>collapse(true),position,setLyric(text){const value=String(text??'');if(lyric.textContent!==value){lyric.textContent=value;lyric.title=value;lyric.hidden=!value||!separateLine();schedule();}},setPlayback({track,playing,available,busy}){title.textContent=track||initialTitle||'音乐播放器';play.disabled=!available||busy;play.textContent=playing?'Ⅱ':'▷';play.title=playing?'暂停':'播放';play.setAttribute('aria-label',play.title);},dispose(){finished=true;if(rabbit)host.removeAttribute("data-huijing-music-visible");reportRabbitTop(null);observer.disconnect();menuObserver.disconnect();resize?.disconnect();win.removeEventListener('resize',schedule);win.visualViewport?.removeEventListener('resize',schedule);win.visualViewport?.removeEventListener('scroll',schedule);spacer.remove();}};
}
