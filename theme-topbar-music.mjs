// A tenth control when there is room. On a full row the title sits along
// the lower edge of the toolbar, leaving the nine native hit areas untouched.
const holderId='top-settings-holder';
const slot='[data-huijing-topbar-player]';
const sheet=`
#top-settings-holder > ${slot}{display:flex;box-sizing:border-box;align-items:center;align-self:center;min-width:0;flex:0 0 var(--hj-slot-width,36px);height:min(36px,100%);z-index:2;color:var(--hj-slot-ink,var(--SmartThemeBodyColor,inherit))}
#top-settings-holder > ${slot}[hidden]{display:none}
#top-settings-holder > ${slot} > button{display:flex;align-items:center;justify-content:center;gap:6px;box-sizing:border-box;width:100%;height:100%;min-width:0;min-height:0;cursor:pointer;font:inherit;font-size:13px;color:inherit;padding:0 5px;box-shadow:none;background:transparent;border:0;line-height:1.2}
${slot} > button > svg{width:18px;height:18px;flex:none}
${slot} > button > span{white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
${slot} > button > span[hidden],${slot} > div[hidden]{display:none!important}
${slot} > button:focus-visible{outline:2px solid currentColor;outline-offset:-2px}
${slot} > button:is(:hover,[aria-expanded=true]){background-color:color-mix(in srgb,currentColor 10%,transparent)!important}
#top-settings-holder > ${slot}[data-second-row]{position:absolute;inset:100% 0 auto;height:32px;background:var(--hj-slot-tint,var(--SmartThemeBlurTintColor,#20232c));backdrop-filter:var(--hj-slot-filter,none);border-block-start:1px solid color-mix(in srgb,currentColor 18%,transparent)}
body:has(#top-settings-holder > ${slot}[data-second-row]:not([hidden])) #sheld > #chat{margin-block-start:32px!important}
#top-settings-holder > ${slot} > div{position:absolute;right:0;top:100%;width:min(100%,390px)!important;min-width:0;max-height:var(--hj-popup-limit,45dvh);overflow:auto;overscroll-behavior:contain;box-sizing:border-box;z-index:4;background:var(--hj-slot-tint,var(--SmartThemeBlurTintColor,#20232c));backdrop-filter:var(--hj-slot-filter,none);box-shadow:0 5px 14px #0002}
`;

export function createTopbarMusicDock(d,host,wrap,button,title){
 const win=d.defaultView,style=d.createElement('style'),label=d.createElement('span');
 const icon=d.createElementNS('http://www.w3.org/2000/svg','svg');
 icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('aria-hidden','true');
 icon.innerHTML='<path d="M9 17V5l11-2v12M9 9l11-2M9 17a3.5 2.7 0 1 1-7 0 3.5 2.7 0 1 1 7 0M20 15a3.5 2.7 0 1 1-7 0 3.5 2.7 0 1 1 7 0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>';
 style.textContent=sheet;d.head.append(style);
 host.dataset.huijingTopbarPlayer='';button.removeAttribute('style');
 label.textContent=title||'音乐播放器';button.append(icon,label);host.prepend(button);
 let bar,observer,resize,frame,ended=false,visible=true;
 function expand(open){
  wrap.hidden=!open;button.title=open?'收起播放器':'展开播放器';
  button.setAttribute('aria-expanded',String(open));
  button.setAttribute('aria-label',button.title+' · '+label.textContent);
 }
 function position(){
  if(ended)return;
  const next=d.getElementById(holderId);
  if(bar!==next){
   resize?.disconnect();bar=next;
   if(bar)resize?.observe(bar);
  }
  if(!bar){host.remove();return;}
  if(host.parentNode!==bar)bar.append(host);
  const drawers=[...bar.querySelectorAll(':scope > .drawer')];
  const toggles=drawers.map(n=>n.querySelector(':scope > .drawer-toggle')).filter(Boolean);
  for(const t of toggles)resize?.observe(t);
  const css=win.getComputedStyle(bar);
  const gap=parseFloat(css.columnGap)||0;
  const width=bar.clientWidth-(parseFloat(css.paddingLeft)||0)-(parseFloat(css.paddingRight)||0);
  const needed=Math.max(32,...toggles.map(t=>Math.max(t.offsetWidth,t.scrollWidth)));
  const free=width-(needed+gap)*drawers.length;
  // A navigation theme computes its own tenth slot, including vertical rails.
  const below=free<40&&!css.getPropertyValue('--hj-nav-position').trim();
  const occupied=!!bar.querySelector('.drawer-content.openDrawer,.drawer-content.open');
  if((occupied||!visible||d.documentElement.hasAttribute('data-hj-nav-collapsed'))&&!wrap.hidden)expand(false);
  const hide=!visible||(below&&occupied);
  if(host.hidden!==hide)host.hidden=hide;
  host.toggleAttribute('data-second-row',below);
  const space=Math.min(160,Math.max(36,Math.floor(free)-2));
  const compact=!below&&space<102;
  if(label.hidden!==compact)label.hidden=compact;
  const set=(k,v)=>{if(host.style.getPropertyValue(k)!==v)host.style.setProperty(k,v);};
  set('--hj-slot-width',(compact?36:space)+'px');
  const surface=d.getElementById('top-bar'),glyph=toggles[0]?.querySelector('.drawer-icon');
  const paint=surface&&win.getComputedStyle(surface);
  const fill=paint?.backgroundColor;
  set('--hj-slot-tint',fill&&fill!=='rgba(0, 0, 0, 0)'?fill:'var(--SmartThemeBlurTintColor,#20232c)');
  set('--hj-slot-filter',paint?.backdropFilter||'none');
  set('--hj-slot-ink',win.getComputedStyle(glyph||bar).color);
  const room=d.getElementById('sheld')?.clientHeight||win.innerHeight;
  set('--hj-popup-limit',Math.max(56,room-(below?40:8))+'px');
 }
 function schedule(){if(!ended&&!frame)frame=win.requestAnimationFrame(()=>{frame=0;position();});}
 function outside(e){if(!wrap.hidden&&!host.contains(e.target))expand(false);}
 function escape(e){if(e.key==='Escape'&&!wrap.hidden){e.preventDefault();e.stopPropagation();expand(false);button.focus();}}
 button.onclick=e=>{e.stopPropagation();expand(wrap.hidden);};
 if(win.ResizeObserver)resize=new win.ResizeObserver(schedule);
 observer=new win.MutationObserver(records=>{
  if(records.some(r=>r.attributeName==='data-hj-nav-collapsed')||!bar?.isConnected||records.some(r=>r.target===bar||r.target.matches?.('.drawer,.drawer-content')))schedule();
 });
 observer.observe(d.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});
 observer.observe(d.documentElement,{attributes:true,attributeFilter:['data-hj-nav-collapsed']});
 d.addEventListener('pointerdown',outside,true);d.addEventListener('keydown',escape,true);
 win.addEventListener('resize',schedule);
 expand(false);position();
 return {position,setVisible(value){visible=!!value;position();},setPlayback({track}){const name=track||title||'音乐播放器';if(label.textContent!==name){label.textContent=name;expand(!wrap.hidden);}},
  dispose(){ended=true;win.cancelAnimationFrame(frame);resize?.disconnect();observer.disconnect();style.remove();
   win.removeEventListener('resize',schedule);d.removeEventListener('pointerdown',outside,true);d.removeEventListener('keydown',escape,true);}};
}

// Older plug-ins understand the floating player. Where anchors are supported,
// attach its toggle to the bottom edge of the toolbar, outside the icon row.
// The selectors require a real live player. Without a plugin no space is taken.
export const legacyTopbarSlotCss=`
@supports (anchor-name:--hj-player-bar) and (top:anchor(bottom)) and (width:anchor-size(width)){
 html body:has(> [data-huijing-player="live"]:not([hidden]) > button) #top-settings-holder{anchor-name:--hj-player-bar!important}
 html body > [data-huijing-player="live"]:not([hidden]):has(> button){
  position:fixed!important;position-anchor:--hj-player-bar;bottom:auto!important;top:anchor(bottom)!important;left:anchor(left)!important;right:auto!important;
  width:anchor-size(width)!important;max-width:none!important;transform:none!important;z-index:3006!important;gap:0!important;
 }
 html body > [data-huijing-player="live"]:not([hidden]) > button{grid-row:1;justify-self:end;height:32px!important;width:42px!important;border-radius:0 0 0 9px!important}
 html body > [data-huijing-player="live"]:has(> button) > div:first-child{grid-row:2;max-width:390px;max-height:50dvh;overflow:auto}
 html body:has(> [data-huijing-player="live"]:not([hidden]) > button) #sheld > #chat{margin-block-start:32px!important}
 html body:has(#top-settings-holder .drawer-content:is(.openDrawer,.open)) > [data-huijing-player="live"]:has(> button){visibility:hidden!important}
}`;
