// The two workshops share desktop preferences on this origin. Phone folding
// stays local to the current editor and never writes the desktop preference.
export function quickDockPreferences(root,desktop,refresh,notify) {
  const view=root.ownerDocument.defaultView;
  const settings=root.querySelector('[data-quick-preferences]');
  const tools=root.querySelector('[data-inline-tools]');
  const expand=tools.querySelector('[data-expand-quick]');
  const switches=[...settings.querySelectorAll('[data-quick-kind]')];
  const key=kind=>'huijing.pc.quick.'+kind;
  const saved={text:true,art:false};
  const folded={};
  function read(){
    for(const input of switches){
      const kind=input.dataset.quickKind;
      try { saved[kind]=(view.localStorage.getItem(key(kind))??(kind==='text'?'1':'0'))==='1'; } catch {}
      input.checked=saved[kind];
    }
    settings.hidden=!desktop.matches;
  }
  function set(kind,value){
    saved[kind]=value;
    switches.find(input=>input.dataset.quickKind===kind).checked=value;
    try{view.localStorage.setItem(key(kind),value?'1':'0')}
    catch{notify('快捷栏设置仅在本次编辑中生效。',true)}
    refresh();
  }
  for(const input of switches)input.onchange=()=>set(input.dataset.quickKind,input.checked);
  expand.onclick=()=>set(expand.dataset.expandQuick,true);
  read();
  desktop.addEventListener('change',()=>{
    settings.hidden=!desktop.matches;
    for(const kind of ['text','art']){
      const bar=root.querySelector(kind==='art'?'[data-art-bar]':'[data-caption-bar]');
      const button=bar.lastElementChild;
      if(desktop.matches)folded[kind]=bar.hasAttribute('data-folded');
      const off=!desktop.matches&&!!folded[kind];
      bar.toggleAttribute('data-folded',off);
      button.textContent=off?'＋':'−';
      button.title=(off?'展开':'收起')+(kind==='art'?'图片与形状工具':'排版工具');
      button.setAttribute('aria-label',button.title);
    }
  });
  view.addEventListener('storage',event=>{
    if(event.key===null||switches.some(el=>key(el.dataset.quickKind)===event.key)){
      read();refresh();
    }
  });
  return {
    collapse(kind){
      if(!desktop.matches)return false;
      set(kind,false);
      if(!tools.hidden)expand.focus({preventScroll:true});
      return true;
    },
    inline(kind){
      const inline=kind&&desktop.matches&&!saved[kind];
      if(tools.hidden===!!inline)tools.hidden=!inline;
      if(inline&&expand.dataset.expandQuick!==kind){
        expand.dataset.expandQuick=kind;
        expand.textContent=kind==='text'?'展开文字快捷栏':'展开图片快捷栏';
      }
      return !!inline;
    }
  };
}
