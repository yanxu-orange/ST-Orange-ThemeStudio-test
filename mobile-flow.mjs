// The same command bar is used at every width. Mobile setup never replaces a draft silently.
export function installMobileFlow({shadow,onContinue,onBlank,onImport,onVisibility,onLibrary}){
 const doc=shadow.ownerDocument,win=doc.defaultView,make=(tag,text)=>{const n=doc.createElement(tag);if(text)n.textContent=text;return n;},bar=shadow.querySelector('.bar');
 const style=make('style');style.textContent=`.flow-overlay{position:fixed;inset-inline:0;top:0;height:100vh;height:100dvh;box-sizing:border-box;z-index:20100;background:#f5f5ef;overflow:auto;overscroll-behavior:contain;padding:max(20px,env(safe-area-inset-top)) max(18px,env(safe-area-inset-right)) max(20px,env(safe-area-inset-bottom)) max(18px,env(safe-area-inset-left));font:16px/1.6 system-ui;color:#303330}.flow-card{max-width:440px;margin:clamp(0px,4vh,30px) auto 0}.flow-card h2{font-size:22px;margin:0 0 12px}.flow-card button{width:100%;min-height:44px;margin:4px 0}.flow-card [data-flow=back]{border-color:transparent}
.flow-actions{display:contents}
@media(min-width:701px){
  .flow-overlay{inset-inline:auto;right:18px;top:88px;height:calc(var(--wb-vv-height,100dvh) - 106px);width:var(--wb-panel-width,400px);min-width:330px;background:var(--paper);padding:0;border:1px solid var(--line);box-shadow:0 4px 22px #0001}
  .flow-card{max-width:520px;margin:clamp(24px,9vh,86px) auto 0;padding:0 clamp(20px,3vw,40px) 24px}
  .flow-card h2{font-size:clamp(22px,2vw,28px);margin:0 0 20px}
  .flow-actions{display:flex;flex-wrap:wrap;gap:10px}
  .flow-actions button{flex:1 1 160px;min-width:0;min-height:74px;margin:0}
  .flow-card [data-flow=continue]{margin:12px 0 0}
  .flow-card [data-flow=back]{width:auto;min-width:60px;margin:16px 0 0;padding:6px 0;color:var(--muted);text-align:left;background:transparent}
  :host([data-workbench-home])>.bar{display:flex!important}
  :host([data-workbench-home])>.bar>:not(strong){visibility:hidden}
  :host([data-workbench-home])>.panel,:host([data-workbench-home])>.splitter,:host([data-workbench-home])>.launcher{visibility:hidden}
  :host([data-workbench-home])>#visible-notice:not(:empty){display:block}
}`;
 shadow.append(style);const overlay=make('section');overlay.className='flow-overlay hidden';overlay.setAttribute('role','dialog');overlay.setAttribute('aria-label','工坊首页');overlay.innerHTML='<div class="flow-card"><h2 tabindex="-1">工坊首页</h2><div class="flow-actions"><button data-flow="library" class="primary">从已有作品开始</button><button data-flow="blank">从空白开始</button></div><button data-flow="continue" hidden>继续当前草稿</button><button data-flow="back">返回</button></div>';
 shadow.append(overlay);
 const setup=make('button','工坊首页');setup.type='button';setup.className='mobile-work';setup.setAttribute('aria-label','打开工坊首页');const menu=shadow.querySelector('.desktop-scheme .menu');(menu.querySelector('[data-menu-group="works"]')||menu).append(setup);
 const labels=[['#save','保存草稿','保存草稿'],['#apply-live','应用','应用到酒馆'],['#close','退出','退出编辑']];
 function mobile(){return (win.innerWidth||1200)<=700;}
 function dismissMenus(){for(const menu of bar.querySelectorAll('details'))menu.open=false;}
 function setEditorOpen(){dismissMenus();}
 let opener;
 function sync(){dismissMenus();const phone=mobile();overlay.setAttribute('aria-modal',String(phone));for(const [selector,short,full]of labels){const n=shadow.querySelector(selector);if(n){const text=phone?short:full;if(n.textContent!==text)n.textContent=text;if(n.getAttribute('aria-label')!==full)n.setAttribute('aria-label',full);}}}
 function show({canContinue=false, source=setup}={}){
  opener=source;dismissMenus();onVisibility?.(true);overlay.classList.remove('hidden');
  overlay.querySelector('[data-flow=continue]').hidden=!canContinue;
  overlay.querySelector('h2').focus?.({preventScroll:true});
  overlay.scrollTop=0;
 }
 function hide({keepDesktopLayout=false}={}){overlay.classList.add('hidden');onVisibility?.(false,{keepDesktopLayout});}
 bar.addEventListener('click',e=>{if(e.target.closest?.('button'))dismissMenus();});
 const outside=e=>{if(!(e.composedPath?.()||[]).includes(bar)&&!bar.contains(e.target))dismissMenus();};shadow.addEventListener('pointerdown',outside);doc.addEventListener('pointerdown',outside);
 const escape=e=>{if(e.key==='Escape'){if(!overlay.classList.contains('hidden')){hide();opener?.focus?.();e.preventDefault();}dismissMenus();}};shadow.addEventListener('keydown',escape);
 setup.addEventListener('click',()=>show({canContinue:true}));overlay.addEventListener('click',e=>{const key=e.target.dataset.flow;if(!key)return;if(key==='back'){hide();opener?.focus?.();return;}if(key==='continue'){hide();onContinue();}if(key==='import'){hide();onImport();}if(key==='library'){hide({keepDesktopLayout:true});onLibrary?.(opener);}if(key==='blank'&&onBlank()!==false){hide();onContinue();}});
 win.addEventListener?.('resize',sync);sync();return {show,hide,mobile,setEditorOpen,isToolbarExpanded:()=>true};
}
