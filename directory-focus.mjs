import {compactSwitch} from './compact-switch.mjs';

// Directory hints belong to the workbench, never to a work or its share canvas.
export const focusControl = `<section data-directory-focus hidden>
  <button type="button" data-focus-toggle role="switch" aria-label="辅助高亮" aria-checked="false">辅助高亮</button>
  <span><select aria-label="辅助高亮方式" data-focus-mode>
    <option value="auto">点目录时短暂高亮</option>
    <option value="on">保持高亮</option>
    <option value="off">关闭高亮</option>
  </select></span>
  <h3>辅助高亮</h3>
  <div data-focus-choices role="group" aria-label="辅助高亮">
    <button type="button" data-focus-choice="off">关闭</button>
    <button type="button" data-focus-choice="auto">点选时高亮</button>
    <button type="button" data-focus-choice="on">保持高亮</button>
  </div>
</section>`;

export const focusStyles = `
${compactSwitch('.workbench [data-directory-focus] [data-focus-toggle]')}
.workbench [data-directory-focus] [data-focus-toggle][data-auto]::after{
  background:radial-gradient(circle at 14px 8px,#fff 5px,transparent 6px) var(--tone,var(--blue,#5275ad))
}
.workbench .preview-status [data-directory-focus]:not([hidden]){
  &>h3,&>[data-focus-choices]{display:none}
  display:inline-flex;flex:none;align-items:stretch;box-sizing:border-box;
  color:var(--tone,var(--blue));border:1px solid var(--rule,var(--hair));border-radius:7px;
  font:500 12px/1.4 system-ui,sans-serif;background:var(--mobile-paper,var(--wb-surface,white));
  & [data-focus-toggle]{font:inherit;color:inherit;margin:0;border:none;background:none;min-height:28px;height:auto;width:auto;padding:3px 6px;white-space:nowrap}
  &:has([aria-checked=true]){background:var(--soft,var(--wash));border-color:currentColor;font-weight:650}
  &>span{position:relative;display:grid;width:26px;place-items:center;border-inline-start:1px solid var(--rule,var(--hair))}
  &>span:before{content:"";width:6px;height:6px;border:solid currentColor;border-width:0 1.5px 1.5px 0;transform:translateY(-2px) rotate(45deg)}
  & select{position:absolute;inset:0;width:100%;min-width:0;max-width:100%;height:100%;min-height:0;padding:0;margin:0;opacity:0;cursor:pointer}
  &:has(:focus-visible){outline:2px solid var(--blue);outline-offset:2px}
}
.workbench .phone-options [data-directory-focus]{
  &>[data-focus-toggle],&>span{display:none}
  &>[data-focus-choices]{display:flex;gap:6px}
  & [data-focus-choice]{min-height:44px}
}
.workbench .inspector [data-wallpaper-reveal]:not([hidden]){width:100%;margin-bottom:6px;color:var(--blue)}
`;

export function installDirectoryFocus(workbench,preview,read) {
  const doc=workbench.ownerDocument, win=doc.defaultView, root=workbench.getRootNode();
  const control=workbench.querySelector('[data-directory-focus]');
  const toggle=control.querySelector('button'), modes=control.querySelector('select');
  const choices=control.querySelectorAll('[data-focus-choice]');
  const reveal=workbench.querySelector('[data-wallpaper-reveal]');
  const key='huijing.theme.directoryHighlight';
  let mode='auto', target='', scene, drawn, timer;
  try {
    const saved=win.localStorage.getItem(key);
    if(saved==='on'||saved==='off')mode=saved;
  } catch {} // Private browsing can disable storage.
  function stopPulse(){
    win.clearTimeout(timer);
    timer=undefined;
  }
  function sync(){
    const {id,label,enabled,properties,document:current}=read();
    // The preference is available before the first directory selection.
    if(control.hidden===enabled)control.hidden=!enabled;
    const blocked=!enabled||!properties||!id;
    reveal.hidden=blocked||id!=='chatWallpaper'||!current?.querySelector('.openDrawer');
    if(target!==id||blocked)stopPulse();
    if(target!==id)target='';
    const directory=!blocked&&target===id;
    const dialog=directory&&(root.querySelector('dialog[open]')||doc.querySelector('[data-chat-share][open]'));
    if(dialog)stopPulse();
    const nextScene=directory?current:null;
    const changed=nextScene!==scene;
    if(changed){
      scene?.documentElement?.removeAttribute('data-hj-directory-selection');
      scene=nextScene;
      scene?.documentElement?.setAttribute('data-hj-directory-selection','');
    }
    const next=nextScene&&!dialog&&(mode==='on'||timer!==undefined)?id:null;
    if(next!==drawn||changed){
      if(next||drawn)preview.highlightDirectory(next,label,current);
      drawn=next;
    }
  }
  function select(id){
    stopPulse();
    target=id;
    if(id&&mode==='auto')timer=win.setTimeout(()=>{stopPulse();sync()},1800);
    sync();
  }
  function display(){
    modes.value=mode;
    for(const button of choices)button.setAttribute('aria-pressed',String(button.dataset.focusChoice===mode));
    toggle.setAttribute('aria-checked',String(mode==='on'));
    toggle.toggleAttribute('data-auto',mode==='auto');
    toggle.setAttribute('aria-description',modes.selectedOptions[0].textContent);
    toggle.title=modes.selectedOptions[0].textContent+' · '+(mode==='on'?'点击关闭':'点击保持高亮');
  }
  function choose(next){
    mode=next;
    try{win.localStorage.setItem(key,mode)}catch{}
    display();
    select(read().id);
  }
  toggle.onclick=()=>choose(mode==='on'?'off':'on');
  for(const button of choices)button.onclick=()=>choose(button.dataset.focusChoice);
  modes.onchange=()=>choose(modes.value);
  display();
  // Do not replay a flash on return from the palette, a layout or a full-screen view.
  const dialogs=new win.MutationObserver(entries=>{
    if(target&&entries.some(e=>e.target.matches('dialog')))sync();
  });
  for(const source of [root,doc.body])dialogs.observe(source,{subtree:true,attributes:true,attributeFilter:['open']});
  function clear(){
    stopPulse();
    target='';
    scene?.documentElement?.removeAttribute('data-hj-directory-selection');
    scene=null;
    if(drawn)preview.highlightDirectory(null);
    drawn=null;
  }
  return {select,sync,clear};
}
