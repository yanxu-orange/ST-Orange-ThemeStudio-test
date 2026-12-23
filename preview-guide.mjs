import {guideTopic} from './guide-topics.mjs';

// Match the displayed diagram (including related diagrams), not the initial selection.
const sections={
  art:['help-decoration-position','decor-layers'],
  'avatar-size':['help-avatar-effects','avatar-map','avatarArea','avatarPhoto'],
  avatar:['avatarAttached'],
  name:['help-name-region','name-offset','name-flow','metadataScope','metadataLayout'],
  body:['overview','chat-map','spacing','reasoning','help-body-spacing','body-card','body-dialogue','help-composer',
    'chatWidth','chatWallpaper','input','sendTools','mes_stop','options_button','extensionsMenuButton','send_but'],
  footer:['actions','footerText'],
  header:['help-page-title','head-layout','titleLayout','newTitle','titleDecoration']
};
export function manualLink(doc){
  const link=doc.createElement('a');
  link.className='guide-manual';
  link.textContent='手册 ↗';
  link.target='_blank';link.rel='noopener';
  link.setAttribute('aria-label','在新标签页查看对应的功能手册章节');
  return function update(id){
    const key=id?.split(':').at(-1);
    const section=key?.startsWith('swipe')?'swipe':
      Object.keys(sections).find(name=>sections[name].includes(key))??'directory';
    link.href='/help/manual.html?workshop=theme#theme-'+section;
    return link;
  };
}

export function installPreviewGuide(root,url,site){
  const doc=root.ownerDocument,view=doc.defaultView;
  const work=root.querySelector('.workbench'),bar=work.querySelector('.preview-bar');
  const button=doc.createElement('button');
  button.type='button';
  button.className='preview-guide-button';
  button.title='查看当前区域图解';
  button.setAttribute('aria-label',button.title);
  button.setAttribute('aria-expanded','false');
  button.innerHTML='<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14"/></svg><span>图解</span>';
  (bar.querySelector('.preview-context')||root.querySelector('[aria-label="交互模式"]')).append(button);
  const style=doc.createElement('style');
  style.textContent=`
    button.preview-guide-button{text-shadow:none;display:none}
    .workbench .preview-bar[data-butterfly-row] button.preview-guide-button{order:-1;display:inline-flex;align-items:center;gap:4px;color:var(--fig-accent);border:1px solid var(--fig-border);background:var(--fig-paper);border-radius:6px;padding:5px 7px;font-size:12px;white-space:nowrap}
    .workbench .preview-bar button.preview-guide-button:is(:hover,[aria-expanded=true]){color:var(--fig-strong);background:var(--fig-tint)}
    @container(max-width:740px){.preview-guide-button span{display:none}}
    .guide-float{text-shadow:none;position:fixed;z-index:10040;width:min(465px,calc(100vw - 24px));background:white;color:var(--fig-ink);box-shadow:0 10px 34px var(--fig-shadow);border-radius:10px;border:1px solid var(--fig-border);overflow:hidden}
    .guide-float header{display:flex;align-items:center;gap:5px;padding:6px 9px;background:var(--fig-soft);cursor:grab;touch-action:none;user-select:none}
    .guide-float header strong{flex:1;font-size:14px}
    .guide-float header strong::before{content:'✦';color:var(--fig-gold);margin-right:6px}
    .guide-float header button{padding:3px 8px;min-height:28px;background:white;color:var(--fig-accent);border:1px solid var(--fig-border);border-radius:5px;font-size:16px}
    .guide-float header button:hover{background:var(--fig-tint)}
    .guide-float header small{font-size:12px}
    .guide-content{max-height:min(56dvh,520px);overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:var(--fig-edge) transparent}
    .guide-content:focus-visible{outline:2px solid var(--fig-line);outline-offset:-2px}
  `;
  const panel=doc.createElement('aside');
  panel.className='guide-float';panel.hidden=true;
  panel.setAttribute('aria-label','当前区域图解');
  panel.innerHTML=`<header title="拖动标题栏移动图解"><strong>区域图解</strong><small></small><button type="button" aria-label="上一张图解">‹</button><button type="button" aria-label="下一张图解">›</button><button type="button" aria-label="关闭图解">×</button></header><div class="guide-content" tabindex="0"></div>`;
  root.append(style,panel);
  const grip=panel.querySelector('header'),content=panel.querySelector('.guide-content'),body=content.attachShadow({mode:'open'});
  const [prev,next,close]=grip.querySelectorAll('button');
  const manual=site&&manualLink(doc);
  if(manual)grip.querySelector('strong').after(manual());
  let guide,articles=[],index=0,drag,pos,requested;
  const scene=()=>bar.querySelector('[data-demo-page][aria-pressed=true]')?.dataset.demoPage||
    (doc.querySelector('#chat .welcomePanel')?.getClientRects().length?'home':'chat');
  let sceneFirst=false;
  function current(){
    const drawer=doc.querySelector('#top-settings-holder .openDrawer');
    const key=work.dataset.guideObject||'';
    if(drawer && (!key||sceneFirst))return drawer.id==='left-nav-panel'?'page:presets:presetEntry':'@drawer';
    return (!sceneFirst&&key)||'@'+scene();
  }
  function place(x,y){
    const bounds=panel.getBoundingClientRect();
    pos={x:Math.max(6,Math.min(x,view.innerWidth-bounds.width-6)),y:Math.max(6,Math.min(y,view.innerHeight-bounds.height-6))};
    panel.style.left=pos.x+'px';panel.style.top=pos.y+'px';
  }
  const lookup=key=>articles.findIndex(a=>a.id===key||a.dataset.topic===key);
  function link(container,title,activate){
    const button=doc.createElement('button');
    button.type='button';button.textContent=title;
    button.onclick=()=>{activate();content.focus({preventScroll:true})};
    container.append(button);
  }
  function currentLabel(){
    return [work.querySelector('[data-property-heading]')?.textContent,
      work.querySelector('.object-options [aria-pressed=true]')?.textContent].filter(Boolean);
  }
  function render(i){
    if(!articles.length)return;
    index=(i+articles.length)%articles.length;
    const article=doc.importNode(articles[index],true);
    for(const a of article.querySelectorAll('.related a')){
      const dest=lookup(a.hash.slice(1));
      a.onclick=e=>{e.preventDefault();render(dest);content.focus({preventScroll:true})};
    }
    const origin=requested && guideTopic(requested,scene());
    // Page examples illustrate a shared concept. Point back to the actual page and tab.
    if((requested?.startsWith('page:') || requested?.startsWith('topIcon:') || ['decor-layers','head-layout'].includes(origin)) && typeof origin==='string' && index===lookup(origin)){
      const paths=article.querySelectorAll('.path');
      const crumb=work.querySelector('[data-property-crumb]')?.textContent;
      if(paths.length && crumb){
        const route=[crumb,...currentLabel()].join(' / ');
        paths[0].replaceChildren(paths[0].firstElementChild,doc.createTextNode(route));
        for(const path of [...paths].slice(1))path.remove();
      }
    }
    const extra = requested==='topIcon:presets' ? 'presets' :
      requested==='cardArt' ? 'decor-layers' :
      ['buttons','panels','fields'].includes(origin) ? 'style-source' : null;
    if(extra && index===lookup(origin) && lookup(extra)>=0){
      const nav=doc.createElement('div');nav.className='related';
      link(nav,articles[lookup(extra)].querySelector('h3').textContent,()=>render(lookup(extra)));
      article.append(nav);
    }
    if(origin && index!==lookup(origin) && !requested.startsWith('@') &&
       !Array.from(article.querySelectorAll('.related a')).some(a=>a.hash.slice(1)===origin)){
      const nav=doc.createElement('div');nav.className='related';
      link(nav,'返回当前设置说明',()=>show(requested));
      article.prepend(nav);
    }
    mount(article,(index+1)+' / '+articles.length);
  }
  function mount(article,counter){
    const css=doc.createElement('style');
    css.textContent=guide.querySelector('style').textContent.replace(':root{',':host{')+`
     :host{display:block;color:var(--ink);font:14px/1.55 system-ui,sans-serif}
     .card{border:0;padding:14px;margin:0}.drawing>svg,.drawing>img{min-width:0}
     h3{font-size:16px}.explain{font-size:14px}.panel-map,.pair.trio{grid-template-columns:1fr}`;
    if(manual)manual(article.id||article.dataset.topic||article.dataset.guideNote);
    body.replaceChildren(css,article);content.scrollTop=0;
    grip.querySelector('small').textContent=counter;
    if(pos)place(pos.x,pos.y);
  }
  function follow(key){
    if(panel.hidden||requested===key)return;
    requested=key;
    if(articles.length)show(key);
  }
  function show(key){
    const topic=key==='@drawer'?['选中页面中的具体控件，可查看对应的图解或设置说明。']:
      guideTopic(key.startsWith('@')?'':key,scene());
    if(typeof topic==='string' && lookup(topic)>=0){render(lookup(topic));return}
    const [note,related]=Array.isArray(topic)?topic:[];
    const article=doc.createElement('article'),title=doc.createElement('h3'),p=doc.createElement('p');
    article.className='card';article.dataset.guideNote=key;
    title.textContent=key==='@drawer'?'页面设置':currentLabel().join(' · ')||'当前设置';
    p.className='explain';p.textContent=note||'请在属性面板中查看当前设置。';
    article.append(title,p);
    const nav=doc.createElement('div');nav.className='related';
    const dest=related?lookup(related):-1;
    if(dest>=0)link(nav,'相关图解 · '+articles[dest].querySelector('h3').textContent,()=>render(dest));
    link(nav,'浏览全部图解',()=>render(0));
    article.append(nav);
    index=-1;
    mount(article,'设置说明');
  }
  function hide(){
    panel.hidden=true;button.setAttribute('aria-expanded','false');drag=null;requested=null;
  }
  button.onclick=async()=>{
    if(!panel.hidden){hide();return}
    panel.hidden=false;button.setAttribute('aria-expanded','true');
    const mobile=work.hasAttribute('data-workbench-mobile');
    const rect=(mobile?work.querySelector('.mobile-top'):bar).getBoundingClientRect();
    if(mobile)close.focus({preventScroll:true});
    if(!pos)place(rect.left+14,rect.bottom+12);
    if(!guide){
      body.textContent='正在打开图解…';
      try{
        const response=await view.fetch(url,{credentials:'same-origin'});
        if(!response.ok)throw Error();
        guide=new view.DOMParser().parseFromString(await response.text(),'text/html');
        articles=[...guide.querySelectorAll('.chapter:not(#save)>article.card')];
        if(!articles.length)throw Error();
      }catch{
        guide=null;
        body.textContent='图解暂时无法加载，请关闭后重试。';
        return;
      }
    }
    requested=null;follow(current());
  };
  prev.onclick=()=>render(index<0?articles.length-1:index-1);next.onclick=()=>render(index+1);
  close.onclick=()=>{hide();(work.hasAttribute('data-workbench-mobile')?root.querySelector('.phone-rail [data-book]'):button)?.focus({preventScroll:true})};
  grip.onpointerdown=e=>{
    if(e.target.closest('button,a')||e.button!==0)return;
    grip.setPointerCapture(e.pointerId);drag={x:e.clientX-pos.x,y:e.clientY-pos.y};
  };
  grip.onpointermove=e=>{if(drag)place(e.clientX-drag.x,e.clientY-drag.y)};
  grip.onlostpointercapture=()=>{drag=null};
  panel.onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();close.click()}};
  view.addEventListener('resize',()=>{if(!panel.hidden)place(pos.x,pos.y)});
  let previous=scene();
  new view.MutationObserver(records=>{
    if(records.some(r=>r.attributeName==='data-guide-object')){
      // Selecting a property can also switch scenes. Keep the more specific diagram.
      sceneFirst=false;
      previous=scene();
    }
    if(work.hidden||work.querySelector('[data-mode=experience][aria-pressed=true]'))hide();
    else follow(current());
  }).observe(work,{attributes:true,attributeFilter:['hidden','data-guide-object']});
  new view.MutationObserver(()=>{if(!bar.hasAttribute('data-butterfly-row'))hide()}).observe(bar,{attributes:true,attributeFilter:['data-butterfly-row']});
  const holder=doc.querySelector('#top-settings-holder');
  if(holder){
    let open=holder.querySelector('.openDrawer');
    new view.MutationObserver(()=>{
      const drawer=holder.querySelector('.openDrawer');
      if(open===drawer)return;
      open=drawer;
      if(work.dataset.guideObject?.startsWith('page:') && drawer && !sceneFirst)return;
      if(!sceneFirst && work.dataset.guideObject && !drawer)return;
      follow(current());
    }).observe(holder,{subtree:true,attributes:true,attributeFilter:['class']});
  }
  new view.MutationObserver(()=>{
    const page=scene();
    if(work.hasAttribute('data-workbench-mobile')&&bar.querySelector('[data-mode=experience][aria-pressed=true]'))hide();
    if(page!==previous){previous=page;sceneFirst=true;follow('@'+page)}
  }).observe(bar,{attributes:true,subtree:true,attributeFilter:['aria-pressed']});
}
