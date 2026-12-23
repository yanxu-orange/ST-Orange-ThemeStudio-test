// Copy the actual host colors across the iframe boundary, including unsaved palette changes.
function followEditorColors(doc,shell,frame,busy){
  const work=doc.getElementById('huijing-v2-workbench')?.shadowRoot?.querySelector('.workbench');
  if(!work)return;
  const phone={ink:'ink',surface:'mobile-paper',group:'pale',line:'rule',muted:'mobile-muted',
    selected:'soft','selected-edge':'mobile-edge',hover:'mobile-hover',focus:'tone',backdrop:'mobile-backdrop'};
  const purple={ink:'ink',group:'air',line:'hair',focus:'blue'};
  const update=()=>{
    const computed=doc.defaultView.getComputedStyle(work);
    const aliases=work.hasAttribute('data-workbench-mobile')?phone:work.dataset.desktopSkin==='lavender'?purple:null;
    const colors={surface:'#fff',muted:'#666980',selected:'#edeafb','selected-edge':'#a2a4ca',hover:'#f5f4fb',
      backdrop:'#25264155',nav:'var(--wb-selected)',canvas:'color-mix(in srgb,var(--wb-group) 75%,var(--wb-selected))',
      dot:'var(--wb-selected-edge)',checker:'var(--wb-line)',ghost:'var(--wb-backdrop)',
      'primary-hover':'color-mix(in srgb,var(--wb-focus) 85%,black)'};
    for(const key of [...Object.keys(colors),'focus','ink','group','line']){
      const token=aliases?aliases[key]:'wb-'+key;
      if(token)colors[key]=computed.getPropertyValue('--'+token).trim()||colors[key];
    }
    if(!colors.focus)return;
    for(const root of [shell,frame.contentDocument?.documentElement]){
      if(!root)continue;
      for(const [key,value] of Object.entries(colors))root.style.setProperty('--wb-'+key,value);
      root.style.setProperty('--ui-primary','var(--wb-focus)');
    }
  };
  busy.style.background='radial-gradient(var(--wb-dot) 1px,transparent 1px) 0 0/14px 14px var(--wb-canvas)';
  busy.style.color='var(--wb-ink)';
  busy.querySelector('progress').style.accentColor='var(--wb-focus)';
  busy.lastChild.style.borderColor='var(--wb-selected-edge)';
  busy.lastChild.style.background='var(--wb-surface)';
  update();
  const observer=new doc.defaultView.MutationObserver(update);
  observer.observe(work,{attributeFilter:['data-workbench-mobile','data-desktop-skin','data-mobile-palette']});
  return {update,stop:()=>observer.disconnect()};
}

// A separate document keeps studio controls independent of both hosts' CSS and key bindings.
export function openGraphicStudio(doc,id='',workshop,{fromEditor=false,pattern=false}={}){
  const view=doc.defaultView;
  return new Promise((resolve,reject)=>{
    const shell=doc.createElement('dialog'),frame=doc.createElement('iframe');
    shell.setAttribute('aria-label','图像工作台');
    shell.style.cssText='padding:0;margin:auto;border:0;width:min(1220px,100vw);height:min(820px,100dvh);max-width:none;max-height:none;overflow:hidden;border-radius:min(14px,max(0px,100vw - 740px));background:white;box-shadow:0 0 0 100vmax #15213f55';
    frame.title='图像工作台';
    frame.style.cssText='width:100%;height:100%;border:0;display:block';
    const url=new URL('./graphic.html',import.meta.url);
    const from=workshop||new URL(doc.location.href).searchParams.get('workshop')||
      (doc.location.pathname.startsWith('/status/')?'status':'theme');
    if(['theme','status','shared'].includes(from))url.searchParams.set('workshop',from);
    if(fromEditor)url.searchParams.set('from','editor');
    if(pattern&&!id)url.searchParams.set("start","pattern");
    if(id)url.searchParams.set('id',id);
    const busy=doc.createElement('div');
    busy.style.cssText='position:absolute;inset:0;background:radial-gradient(#cfdaeb 1px,transparent 1px) 0 0/14px 14px #f2f5fa;color:#233a60;display:grid;place-content:center;justify-items:center;gap:14px;font:14px/1.5 system-ui,sans-serif';
    busy.innerHTML='<span role="status">正在打开图像工作台…</span><progress aria-label="加载进度" style="accent-color:#395f9f;width:180px;height:8px"></progress><button type="button" style="min-height:40px;padding:6px 24px;border:1px solid #aabedc;border-radius:8px;background:white;color:inherit;cursor:pointer">取消</button>';
    busy.lastChild.onclick=()=>finish({});
    const palette=from==='theme'&&followEditorColors(doc,shell,frame,busy);
    frame.inert=true;
    frame.src=url.href;
    const timer=view.setTimeout(()=>finish({error:'图像工作台加载超时，请重试。'}),25000);
    function finish({saved,error}){
      view.clearTimeout(timer);
      if(palette)palette.stop();
      view.removeEventListener('message',receive);
      shell.close();shell.remove();
      if(error)reject(Error(error));else resolve(saved);
    }
    function receive(e){
      if(e.origin!==url.origin||e.source!==frame.contentWindow)return;
      if(e.data?.type==='graphic-ready'){view.clearTimeout(timer);if(palette)palette.update();busy.remove();frame.inert=false;frame.focus()}
      if(e.data?.type==='graphic-close')finish(e.data);
    }
    shell.oncancel=e=>{e.preventDefault();if(busy.isConnected)return finish({});frame.contentWindow.postMessage('graphic-cancel',url.origin)};
    view.addEventListener('message',receive);
    shell.append(frame,busy);doc.body.append(shell);shell.showModal();
  });
}
