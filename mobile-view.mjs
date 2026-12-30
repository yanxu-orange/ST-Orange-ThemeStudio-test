import {ART_SHAPES} from './send-art-model.mjs';
export const MESSAGE_REGIONS='010';
// View preferences are local to this editor session, outside the work/draft.
export function mobileView(root,{change,scale,insert}){
  const doc=root.ownerDocument,find=q=>root.querySelector(q);
  const panel=doc.createElement('section');
  panel.className='phone-options';
  find('.columns').append(panel);
  panel.innerHTML=`
    <div data-views>
      <div data-scenes><h3>预览页面</h3><div><button data-scene="home">首页</button><button data-scene="chat">聊天</button></div></div>
      <h3>显示区域</h3>
      <div><button data-preset="all">完整界面</button><button data-preset="messages">只看消息</button><button data-preset="input">只看输入框</button></div>
      <div class="phone-checks"><label><input type="checkbox" checked>酒馆顶栏</label><label><input type="checkbox" checked>聊天消息</label><label><input type="checkbox" checked>输入区域</label></div>
      <h3>预览比例</h3>
      <div><button data-step="-1" aria-label="缩小预览">−</button><output></output><button data-step="1" aria-label="放大预览">＋</button><button data-reset>适合窗口</button></div>
      <p>仅调整编辑时的预览，体验和导出保留完整界面。</p>
    </div>
    <div data-inserts><h3></h3><div><button data-insert="image">图片</button><button data-insert="shape">形状</button><button data-insert="line">线条</button><button data-insert="text">文字</button></div>
      <div data-shape-options hidden><select aria-label="选择形状"></select><button data-create-shape>添加形状</button></div>
      <button data-insert="music" hidden>音乐播放器</button>
      <button data-insert="upload" hidden>上传并插入图片</button>
    </div>`;
  const checks=[...panel.querySelectorAll('input')];
  const presets={all:'111',messages:MESSAGE_REGIONS,input:'001'};
  const mask=()=>checks.map(c=>Number(c.checked)).join('');
  const active=(el,on)=>el.setAttribute('aria-pressed',String(on));
  function refresh(){
    for(const b of panel.querySelectorAll('[data-preset]'))active(b,presets[b.dataset.preset]===mask());
    for(const b of panel.querySelectorAll('[data-scene]'))active(b,find('[data-demo-page="'+b.dataset.scene+'"]')?.getAttribute('aria-pressed')==='true');
    for(const c of checks)c.disabled=c.checked && checks.filter(v=>v.checked).length===1;
  }
  function scene(id){
    const button=find('[data-demo-page="'+id+'"]');
    if(button?.getAttribute('aria-pressed')==='false')button.click();
    if(button && id==='home' && !checks[1].checked)setMask('111');
    else refresh();
  }
  find('[data-scenes]').hidden=!find('[data-demo-page]');
  for(const c of checks)c.onchange=()=>{refresh();change()};
  for(const b of panel.querySelectorAll('[data-scene]'))b.onclick=()=>scene(b.dataset.scene);
  function setMask(value){
    checks.forEach((c,i)=>c.checked=value[i]==='1');
    refresh();change();
  }
  for(const b of panel.querySelectorAll('[data-preset]'))b.onclick=()=>{
    if(b.dataset.preset!=='all')scene('chat');
    setMask(presets[b.dataset.preset]);
  };
  const shapeOptions=find('[data-shape-options]'),shape=shapeOptions.querySelector('select');
  for(const [value,label] of Object.entries(ART_SHAPES)){
    const option=doc.createElement('option');
    option.value=value;option.textContent=label;shape.append(option);
  }
  function showShapes(on){
    shapeOptions.hidden=!on;
    active(find('[data-insert=shape]'),on);
  }
  for(const b of panel.querySelectorAll('[data-insert]'))b.onclick=()=>{
    if(b.dataset.insert==='shape')return showShapes(shapeOptions.hidden);
    showShapes(false);
    insert(b.dataset.insert);
  };
  find('[data-create-shape]').onclick=()=>{showShapes(false);insert('shape',shape.value)};
  for(const b of panel.querySelectorAll('[data-step]'))b.onclick=()=>scale(+b.dataset.step);
  find('[data-reset]').onclick=()=>scale(0);
  const mode=find('[data-phone-mode]');
  mode.onclick=()=>find('[data-mode][aria-pressed=false]').click();
  const rail=doc.createElement('div');
  rail.className='phone-rail';
  rail.hidden=true;
  root.append(rail);
  rail.innerHTML=`<button aria-label="查看当前区域图解" data-book><svg viewBox="0 0 24 24"><path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/></svg></button>
    <button aria-label="拖动与缩放" data-drag><svg viewBox="0 0 24 24"><path d="M12 2v20M2 12h20M9 5l3-3 3 3M5 9l-3 3 3 3m14-6 3 3-3 3M9 19l3 3 3-3"/></svg></button>
    <button data-scale aria-label="调整预览比例"></button>
    <button aria-label="适合窗口" data-fit><svg viewBox="0 0 24 24"><path d="M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5"/><rect x="7" y="8" width="10" height="8" rx="1"/></svg></button>
    <button data-fold-tools aria-expanded="true" aria-label="收起悬浮工具">
      <svg viewBox="0 0 24 24"><path d="m6 7 5 5-5 5m7-10 5 5-5 5"/></svg>
    </button>`;
  const drag=rail.querySelector('[data-drag]'),percent=rail.querySelector('[data-scale]');
  rail.querySelector('[data-book]').onclick=()=>find('.preview-guide-button')?.click();
  drag.onclick=()=>find('[data-preview-pan]').click();
  percent.onclick=()=>find('[data-mobile-panel=view]').click();
  rail.querySelector('[data-fit]').onclick=()=>find('[data-preview-fit]').click();
  const work=find('.workbench'),fold=rail.querySelector('[data-fold-tools]');
  const splitter=find('.mobile-height-strip');
  const viewport=doc.defaultView.visualViewport;
  let offset,preview,start,suppressClick=false,manualFold=false;
  function bounds(){
    const box=work.getBoundingClientRect(),style=doc.defaultView.getComputedStyle(work);
    const left=Math.max(viewport?.offsetLeft??0,box.left+parseFloat(style.paddingLeft));
    const top=Math.max(viewport?.offsetTop??0,box.top+parseFloat(style.paddingTop));
    const right=Math.min(viewport?viewport.offsetLeft+viewport.width:box.right,box.right-parseFloat(style.paddingRight));
    const bottom=Math.min(viewport?viewport.offsetTop+viewport.height:box.bottom,box.bottom-parseFloat(style.paddingBottom));
    return {left,top,width:right-left,height:bottom-top};
  }
  function place(){
    if(rail.hidden||!preview)return;
    // Only a parked, expanded rail takes space in the divider. Keep its
    // footprint stable until release, even when dragged across the divider.
    if(!start)rail.toggleAttribute('data-parked',!offset);
    const box=bounds();
    const right=Math.max(0,box.width-rail.offsetWidth-8);
    const bottom=Math.max(0,box.height-rail.offsetHeight-8);
    const strip=splitter.getBoundingClientRect();
    const folded=rail.hasAttribute('data-folded');
    // Start at the divider edge so the folded control never covers the preview.
    const initialY=strip.top-box.top-4+(folded ? 0 : (strip.height-rail.offsetHeight)/2);
    const x=box.left+4+Math.max(0,Math.min(right,offset?.x??(folded?right:right-6)));
    let y=box.top+4+Math.max(0,Math.min(bottom,offset?.y??initialY));
    if(offset&&!start&&y<strip.bottom&&y+rail.offsetHeight>strip.top){
      const above=strip.top-rail.offsetHeight-2,below=strip.bottom+2;
      if(above>=box.top+4&&(y-above<=below-y||below>box.top+4+bottom))y=above;
      else y=Math.min(box.top+4+bottom,below);
    }
    rail.style.left=x+'px';
    rail.style.top=y+'px';
  }
  function setFolded(collapsed){
    rail.toggleAttribute('data-folded',collapsed);
    fold.setAttribute('aria-expanded',String(!collapsed));
    fold.setAttribute('aria-label',collapsed?'展开悬浮工具':'收起悬浮工具');
  }
  fold.onclick=()=>{
    const box=bounds(),before=fold.getBoundingClientRect();
    manualFold=true;
    setFolded(!rail.hasAttribute('data-folded'));
    if(!offset){place();return;}
    // Preserve the custom position of a manually dragged toolbar.
    const after=fold.getBoundingClientRect(),pos=rail.getBoundingClientRect();
    offset={x:pos.left-box.left-4+before.left-after.left,y:pos.top-box.top-4};
    place();
  };
  viewport?.addEventListener('resize',place);
  viewport?.addEventListener('scroll',place);
  rail.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    const handle=e.target.closest('button')||rail;
    handle.setPointerCapture(e.pointerId);
    const box=bounds(),pos=rail.getBoundingClientRect();
    suppressClick=false;
    start={id:e.pointerId,x:e.clientX,y:e.clientY,left:pos.left-box.left-4,top:pos.top-box.top-4};
  };
  rail.onpointermove=e=>{
    if(e.pointerId!==start?.id)return;
    const x=e.clientX-start.x,y=e.clientY-start.y;
    if(!suppressClick&&Math.hypot(x,y)<6)return;
    suppressClick=true;
    offset={x:start.left+x,y:start.top+y};
    place();
  };
  rail.onpointerup=rail.onpointercancel=rail.onlostpointercapture=e=>{
    if(e.pointerId!==start?.id)return;
    if(suppressClick&&e.type==='pointerup'){
      const strip=splitter.getBoundingClientRect(),r=rail.getBoundingClientRect();
      const center=r.top+r.height/2;
      if(center>=strip.top&&center<=strip.bottom)offset=undefined;
    }
    start=null;
    place();
  };
  rail.addEventListener('click',e=>{
    if(suppressClick&&e.detail){e.preventDefault();e.stopPropagation()}
    suppressClick=false;
  },true);
  function layout(bounds,show,zoom,selection){
    rail.hidden=!show;
    if(rail.hidden)return;
    preview=bounds;
    rail.classList.add('wide');
    if(!manualFold&&!offset&&!start)setFolded(/^page:(characters|presets|worldbook|extensions|settings):/.test(selection));
    const label=Math.round(zoom*100)+'%';
    percent.textContent=find('.phone-options output').textContent=label;
    active(drag,find('[data-preview-pan]').getAttribute('aria-pressed')==='true');
    place();
  }
  function sync(edit,group,blocked){
    mode.textContent=edit?'体验':'编辑';
    mode.disabled=blocked;
    const add=find('[data-mobile-panel=add]');
    add.hidden=!group||!edit||blocked;
    find('[data-inserts] h3').textContent='添加到'+(group?.label||'当前区域');
    const music=find('[data-insert=music]');
    music.hidden=!group?.music;
    if(group?.music)music.textContent=group.musicLabel;
    const upload=find('[data-insert=upload]');
    upload.hidden=!['avatarArt','avatarAttached'].includes(group?.art);
    upload.textContent=group?.art==='avatarAttached'?'上传头像框':'上传并插入图片';
    if(group?.art!==panel.dataset.targetArt){
      panel.dataset.targetArt=group?.art||'';
      showShapes(false);
    }
    find('[data-insert=text]').hidden=!group?.text;
    find('[data-mobile-panel=view]').disabled=!edit||blocked;
    refresh();
  }
  return {layout,sync,scene,mask,showChat(){scene('chat');if(!checks[1].checked)setMask('111');},
    showTools(){
      const before={folded:rail.hasAttribute('data-folded'),manualFold,offset};
      // A user can leave the rail anywhere, including over the tutorial.
      offset=undefined;
      manualFold=true;
      setFolded(false);
      return before;
    },
    restoreTools(before){
      offset=before.offset;
      manualFold=before.manualFold;
      setFolded(before.folded);
    },
    hide(){rail.hidden=true}};
}
