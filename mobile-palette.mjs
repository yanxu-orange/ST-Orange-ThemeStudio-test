import {pairedFill} from './palette-fill.mjs';
import {colorWheel} from './color-wheel.mjs';
const wordPalette=[
 '#ffffff','#222222','#d9e2f1','#2f598b','#4472c4','#ed7d31','#a5a5a5','#ffc000','#70ad47','#d34b63',
 '#f6f8fa','#e7e7e7','#f0f4f8','#dce5ee','#dce7fb','#fbe6d9','#eeeeed','#fff3c8','#e5efd9','#f6dbe0',
 '#d9dfe7','#bfbfbf','#d6e0ea','#bacbde','#b5cef7','#f6c6a8','#d2d2d1','#ffe69b','#c9dfb4','#eeaeba',
 '#9ca8b8','#808080','#9caab9','#7c98b8','#7fa8e9','#e79860','#aeaeac','#f3cd58','#a2c488','#e1788d',
 '#536174','#404040','#5c7286','#4b739d','#416fae','#b65e26','#686868','#b79122','#5d893c','#a83d53'
];
const standardInks=['#a80000','#ff0000','#ffb700','#ffff00','#92d050','#00aa4a','#00a2dc','#0070c0','#002060','#7030a0'];

// The same theme and standard swatches as the status studio text editor.
// Keep a local draft so only Apply changes the project and its undo history.
export function mobilePalette(workbench,inspector,{onPreview,onRestore,opacityFor}={}){
  const doc=workbench.ownerDocument;
  const dialog=doc.createElement('dialog');
  dialog.className='mobile-palette';
  dialog.setAttribute('aria-labelledby','palette-heading');
  dialog.innerHTML=`<strong id="palette-heading"></strong>
    <nav><button type="button" aria-pressed="true">色板</button><button type="button" aria-pressed="false">色盘</button></nav>
    <div class="palette-pages"><div class="palette-swatches"><section>主题颜色<div></div></section><section>标准色<div></div></section>

    </div>
    <div class="wheel" hidden><button type="button" aria-label="色盘，左右调整色相，上下调整饱和度"></button>
      <label>明度<input type="range" min="0" max="100" step="0.1"></label>
    </div>
    </div>
    <section hidden>最近使用<div></div></section>
    <div class="palette-values">
      <div class="palette-compare">
        <button type="button" data-original title="恢复原色" aria-label="恢复原色">原色</button><span data-preview>新色</span>
      </div>
      <label class="hex-row">HEX<input type="text" aria-label="色号" placeholder="#RRGGBB" autocomplete="off" spellcheck="false"></label>
    </div>
    <div class="rgb-row">${['R','G','B'].map((key,i)=>`<label><span>${key}</span><input type="text" inputmode="numeric" autocomplete="off" data-channel="${key}" aria-label="${['红','绿','蓝'][i]}色通道 ${key}" placeholder="0–255"></label>`).join('')}</div>
    <div class="palette-opacity" hidden>
      <label>不透明度<input type="range" aria-label="不透明度" data-palette-opacity min="0" max="100" step="1"><output></output></label>
      <button type="button" data-transparent>透明</button>
    </div>
    <small role="alert" hidden></small>
    <footer><button type="button" hidden>沿用酒馆</button><button type="button">取消</button><button type="button">应用</button></footer>`;
  workbench.append(dialog);
  const [theme,standard,recent]=dialog.querySelectorAll('section > div');
  const hex=dialog.querySelector('.hex-row input');
  const rgb=[...dialog.querySelectorAll('[data-channel]')];
  const original=dialog.querySelector('[data-original]'),preview=dialog.querySelector('[data-preview]');
  const alphaRow=dialog.querySelector('.palette-opacity'),alpha=alphaRow.querySelector('input');
  const percent=alphaRow.querySelector('output'),transparent=alphaRow.querySelector('button');
  let value,initial,source,reset,startOpacity,opacity,fill,previewing;
  function showOpacity(){
    if(alphaRow.hidden)return;
    alpha.value=opacity;
    alpha.setAttribute('aria-valuetext',opacity+'%');
    percent.textContent=opacity+'%';
    transparent.setAttribute('aria-pressed',String(!opacity));
  }
  function changeOpacity(){
    opacity=alpha.valueAsNumber;
    showOpacity();
    select(value);
  }
  alpha.oninput=changeOpacity;
  transparent.onclick=()=>{alpha.value=0;changeOpacity();};
  function sample(node,color,amount){
    paint(node,color);
    const translucent=amount<100;
    node.classList.toggle('palette-translucent',translucent);
    if(translucent){
      node.style.setProperty('--paint',color+Math.round(255*amount/100).toString(16).padStart(2,'0'));
      node.style.color='#172132';
    }else node.style.removeProperty('--paint');
  }
  function paint(node,color){
    node.style.backgroundColor=color;
    const lin=color.slice(1).match(/../g).map(pair=>parseInt(pair,16)/255)
      .map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4);
    node.style.color=lin[0]*.2126+lin[1]*.7152+lin[2]*.0722>.179?'#111':'#fff';
  }
  const [inherit,cancel,apply]=dialog.querySelectorAll('footer button');
  const error=dialog.querySelector('small');
  const wheel=dialog.querySelector('.wheel'),swatchPanel=dialog.querySelector('.palette-swatches');
  const [tiles,disk]=dialog.querySelectorAll('nav button');
  const syncWheel=colorWheel(wheel,color=>select(color,false,true));
  function switchView(showWheel){
    wheel.hidden=!showWheel;
    swatchPanel.hidden=showWheel;
    disk.setAttribute('aria-pressed',String(showWheel));
    tiles.setAttribute('aria-pressed',String(!showWheel));
  }
  disk.onclick=()=>switchView(true);
  tiles.onclick=()=>switchView(false);
  const entries=[];
  const storageKey='huijing.theme.recentColors.v1';
  let history=[];
  function readHistory(){
    try{
      const saved=JSON.parse(doc.defaultView.localStorage.getItem(storageKey));
      if(Array.isArray(saved))history=saved.filter(c=>typeof c==='string'&&/^#[0-9a-f]{6}$/.test(c)).slice(0,10);
    }catch{} // Storage may be disabled in embedded editors.
  }
  function swatches(grid,list){
    grid.replaceChildren();
    grid.parentElement.hidden=!list.length&&grid!==recent;
    if(grid===recent&&!list.length){
      const empty=doc.createElement('span');
      empty.className='palette-empty';
      empty.textContent='暂无记录';
      grid.append(empty);
    }
    for(const color of list){
      const button=doc.createElement('button');
      button.type='button';
      button.style.backgroundColor=color;
      button.setAttribute('aria-label',color);
      button.onclick=()=>select(color);
      grid.append(button);
    }
  }
  swatches(theme,wordPalette);
  swatches(standard,standardInks);
  function validate(message=''){
    error.textContent=message;
    error.hidden=!message;
    apply.disabled=!!message;
  }
  function select(color,typing=false,dragging=false){
    value=color.toLowerCase();
    validate();
    sample(preview,value,opacity);
    hex.removeAttribute('aria-invalid');
    if(typing!=='hex')hex.value=value;
    rgb.forEach((input,i)=>{
      input.removeAttribute('aria-invalid');
      if(typing!=='rgb')input.value=parseInt(value.slice(1+i*2,3+i*2),16);
    });
    if(!dragging)syncWheel(value);
    if(dialog.open){
      previewing=true;
      if(fill)fill.write(value,opacity===startOpacity?undefined:opacity,true);
      else onPreview?.(source,value,opacity);
    }

    for(const b of dialog.querySelectorAll('section button'))
      b.setAttribute('aria-pressed',String(b.getAttribute('aria-label')===value));
  }
  original.onclick=()=>{opacity=startOpacity;showOpacity();select(initial)};
  hex.oninput=()=>{
    const raw=hex.value.trim().replace(/^#/,'');
    if(/^[a-f0-9]{6}$/i.test(raw))select('#'+raw,'hex');
    else{
      hex.setAttribute('aria-invalid','true');
      validate('请输入六位色号，例如 #527BC0');
    }
  };
  hex.onblur=()=>{if(!apply.disabled)hex.value=value};
  for(const channel of rgb){
    channel.oninput=()=>{
      let valid=true;
      for(const input of rgb){
        const ok=/^\d{1,3}$/.test(input.value)&&Number(input.value)<=255;
        input.setAttribute('aria-invalid',String(!ok));
        valid=valid&&ok;
      }
      if(!valid)return validate('R、G、B 各填一个 0 到 255 的整数');
      select('#'+rgb.map(el=>Number(el.value).toString(16).padStart(2,'0')).join(''),'rgb');
    };
    channel.onkeydown=e=>{
      if(!['ArrowUp','ArrowDown'].includes(e.key))return;
      e.preventDefault();
      const delta=(e.key==='ArrowUp'?1:-1)*(e.shiftKey?10:1);
      channel.value=Math.max(0,Math.min(255,(Number(channel.value)||0)+delta));
      channel.oninput();
    };
  }
  for(const input of [hex,...rgb]){
    input.onfocus=()=>input.select();
    input.addEventListener('keydown',e=>{
      if(e.key==='Enter'&&!e.isComposing){e.preventDefault();if(!apply.disabled)apply.click()}
      e.stopPropagation();
    });
  }
  cancel.onclick=()=>dialog.close();
  inherit.onclick=()=>commit('');
  apply.onclick=()=>commit(value);
  dialog.addEventListener('close',()=>{
    if(!dialog.open&&source){
      if(fill&&previewing)workbench.dispatchEvent(new doc.defaultView.Event('huijing-fill-cancel'));
      else onRestore?.(source);
      source=null;
    }
  });
  function remember(color){
    if(color){
      readHistory();
      color=color.toLowerCase();
      history=[color,...history.filter(c=>c!==color)].slice(0,10);
      try{doc.defaultView.localStorage.setItem(storageKey,JSON.stringify(history))}catch{}
    }
  }
  function commit(color){
    const target=color?source:reset;
    source=null;
    dialog.close();
    if(!target?.isConnected||target.disabled||target.closest('[hidden]'))return;
    remember(color);
    // A black swatch may represent an inherited value. Explicit black still needs a change.
    const changed=opacity!==startOpacity;
    if(fill){
      fill.write(color||undefined,color?(changed?opacity:undefined):null,false);
    }else{
      target.value=color;
      target.dispatchEvent(new doc.defaultView.CustomEvent('change',{bubbles:true,detail:changed?{opacity}:null}));
    }
    refresh();
  }
  function open(native){
    if(native.disabled||dialog.open)return;
    readHistory();
    source=native;
    previewing=false;
    fill=pairedFill(native);
    startOpacity=fill?fill.read():opacityFor?.(native);
    alphaRow.hidden=!Number.isFinite(startOpacity);
    opacity=startOpacity;
    showOpacity();
    const sibling=native.parentElement.querySelector('input[type=text]');
    const optionalFill=native.closest('[data-button-fill]');
    const fromCommon=native.dataset.inheritLabel==='沿用共用外观';
    reset=optionalFill||native.dataset.sharedPanelPicker==='background'||fromCommon||sibling?.placeholder.startsWith('沿用')?sibling:null;
    inherit.textContent=optionalFill?'无底色':native.dataset.inheritLabel||'沿用酒馆';
    inherit.hidden=!reset;
    const name=native.getAttribute('aria-label')||native.closest('label')?.textContent.trim()||'颜色';
    dialog.querySelector('strong').textContent=name.replace(/^选择/,'');
    swatches(recent,history);
    initial=native.value;
    const inherited=!!reset&&!reset.value.trim();
    original.disabled=inherited;
    original.textContent=inherited?(optionalFill?'透明':'沿用'):'原色';
    original.title=inherited?inherit.textContent:'恢复原色';
    original.setAttribute('aria-label',original.title);
    if(inherited){original.removeAttribute('style');original.classList.remove('palette-translucent');}
    else sample(original,initial,opacity);
    select(inherited&&initial==='#000000'?'#ffffff':initial);
    apply.disabled=inherited;
    dialog.showModal();
    dialog.scrollTop=0;
  }
  // Dynamic inspectors and controls outside the original avatar fields share the same dialog.
  inspector.addEventListener('click',event=>{
    const native=event.target.closest('input[type=color],button[data-grid-color]');
    if(!native)return;
    event.preventDefault();
    open(native);
  },true);
  for(const input of inspector.querySelectorAll('input[type=color]'))input.setAttribute('aria-haspopup','dialog');
  for(const box of inspector.querySelectorAll(':is([data-mobile-form],[data-metadata-item]) .composer-color,[data-decoration-color],[data-button-fill]')){
    const input=box.querySelector('input[type=text]');
    const native=box.querySelector('input[type=color]');
    const name=native.getAttribute('aria-label').replace(/^选择/,'');
    const trigger=doc.createElement('button');
    trigger.type='button';
    trigger.className='color-trigger';
    trigger.setAttribute('aria-haspopup','dialog');
    trigger.onclick=()=>open(native);
    box.append(trigger);
    entries.push({trigger,input,native,name});
  }
  function refresh(){
    for(const {trigger,input,native,name} of entries){
      trigger.disabled=input.disabled;
      const empty=!input.value&&(input.placeholder.startsWith('沿用')||native.closest('[data-button-fill]'))&&!native.hasAttribute('data-metadata-picker');
      trigger.style.setProperty('--chip',empty?'transparent':native.value);
      trigger.toggleAttribute('data-empty',empty);
      trigger.setAttribute('aria-label',name+' '+(empty?(native.closest('[data-button-fill]')?'无底色':native.dataset.inheritLabel||'沿用酒馆'):native.value));
    }
  }
  return {refresh,remember,close:()=>dialog.close()};
}

export const paletteStyles=`
.workbench:not([data-workbench-mobile]) .color-trigger{display:none}
.workbench[data-workbench-mobile] .inspector:has(.color-trigger) {
  & [data-mobile-form] .field:has(>.composer-color){grid-template-columns:auto 36px;justify-content:start;gap:8px}
  & .composer-color:has(.color-trigger){display:flex;width:36px;justify-content:start}
  & .composer-color:has(.color-trigger) input{display:none}
  & button.color-trigger{margin:0;flex:none;width:36px;height:36px;padding:4px;border:1px solid var(--rule);border-radius:8px;background:var(--mobile-paper,white)}
  & button.color-trigger::before{content:'';display:block;height:100%;background:var(--chip);border:1px solid #0002;box-sizing:border-box;border-radius:4px}
  & button.color-trigger[data-empty]::before{background:linear-gradient(135deg,transparent 47%,#b07a83 48% 52%,transparent 53%)}
}
.workbench:not([data-workbench-mobile]) dialog.mobile-palette{
  --tone:var(--blue,#365f9f);--soft:var(--air,#eaf2ff);--rule:var(--hair,#d9e6fa);
}
.workbench dialog.mobile-palette{
  margin:auto;padding:16px;width:min(360px,94vw);max-height:90dvh;overflow:auto;
  color:var(--ink);background:var(--mobile-paper,white);border:1px solid var(--rule);border-radius:16px;font-size:14px;
  &::backdrop{background:var(--mobile-backdrop,#17133255)}
  & strong{font-size:16px}
  & nav{display:flex;gap:4px;margin:10px 0}
  & nav button{flex:1;text-align:center;justify-content:center;min-height:36px;background:var(--mobile-paper,white)}
  & nav button[aria-pressed=true]{background:var(--soft);color:var(--tone);font-weight:600}
  &[open]{display:flex;flex-direction:column}
  & > :not(.palette-pages){flex:none}
  & .palette-pages{display:grid;overflow:auto;min-height:104px;padding:3px;margin:-3px;scrollbar-width:thin}
  &:has(.wheel:not([hidden])) nav button:last-child{background:var(--soft);color:var(--tone);font-weight:600}
  & .palette-pages>*{grid-area:1/1;min-width:0;align-self:center}
  & .palette-pages>[hidden]{display:block!important;visibility:hidden;pointer-events:none}
  & .palette-swatches section:first-child{margin-top:0}
  & .palette-swatches section:last-child{margin-bottom:0}
  & .wheel button{position:relative;display:block;width:min(210px,58vw,34dvh);height:auto;aspect-ratio:1;margin:16px auto;touch-action:none;border:none;padding:0;border-radius:50%;background:none}
  & .wheel button::before{content:'';position:absolute;inset:0;border-radius:50%;background:radial-gradient(closest-side,white,transparent),conic-gradient(red,yellow,lime,cyan,blue,magenta,red);filter:brightness(max(.75,var(--value)))}
  & .wheel button::after{content:'';position:absolute;left:var(--x);top:var(--y);transform:translate(-50%,-50%);width:14px;height:14px;border-radius:50%;border:2px solid white;box-shadow:0 0 3px #111}
  & .wheel label{grid-template-columns:auto 1fr;margin:14px 0}
  & .wheel input{appearance:none;height:16px;border-radius:10px;accent-color:var(--tone);padding:0;margin:0}
  & section{margin:12px 0}
  & section div{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:4px;margin-top:6px}
  & .palette-empty{grid-column:1/-1;display:flex;align-items:center;gap:6px;font-size:12px;color:var(--muted)}
  & .palette-empty::before{content:'';width:calc((100% - 36px)/10);aspect-ratio:1;box-sizing:border-box;border:1px dashed var(--rule);border-radius:5px}
  & section button{width:100%;height:auto;min-height:0;min-width:0;aspect-ratio:1;padding:0;border:1px solid #0002;border-radius:5px}
  & section button[aria-pressed=true]{outline:2px solid var(--ink);outline-offset:1px}
  & label{display:grid;align-items:center;grid-template-columns:auto 40px 1fr;gap:8px}
  & input{min-width:0;width:100%;height:40px;border:1px solid var(--rule);border-radius:8px;background:var(--mobile-paper,white);padding:0 8px;color:var(--ink)}
  & .palette-values,& .rgb-row,& .palette-compare{display:grid;gap:8px;grid-template-columns:repeat(2,minmax(0,1fr));align-items:center}
  & .palette-values{border-top:1px solid var(--rule);padding-top:12px;margin-top:10px;grid-template-columns:1fr 1.16fr}
  & .palette-compare{gap:0;border-radius:9px;overflow:hidden;border:1px solid var(--rule)}
  & .palette-compare>*{display:grid;place-items:center;font-size:12px;min-height:40px;padding:0;border:0;border-radius:0}
  & .rgb-row{grid-template-columns:repeat(3,minmax(0,1fr));margin-top:9px}
  & :is(.hex-row,.rgb-row label){display:flex;align-items:center;gap:4px;padding:0 8px;min-width:0;border:1px solid var(--rule);border-radius:9px;font-size:12px;font-weight:600;color:var(--tone)}
  & :is(.hex-row,.rgb-row label):focus-within{outline:2px solid var(--tone);outline-offset:-1px}
  & :is(.hex-row,.rgb-row label):has([aria-invalid=true]){border-color:#bd4031}
  & :is(.hex-row,.rgb-row) input{flex:1;text-align:center;font-size:16px;font-weight:400;padding:0;border:0;outline:none;font-variant-numeric:tabular-nums}
  & .hex-row input{font-family:monospace}
  & .palette-opacity:not([hidden]){display:flex;align-items:center;gap:10px;margin-top:10px;font-size:13px}
  & .palette-opacity label{flex:1;display:flex;align-items:center;gap:7px;white-space:nowrap}
  & .palette-opacity input[type=range]{margin:0;flex:1;min-width:0;width:0;accent-color:var(--tone);height:34px;padding:0;cursor:pointer}
  & .palette-opacity output{font-variant-numeric:tabular-nums;text-align:right;min-width:3em}
  & .palette-opacity button{padding:4px 12px;width:auto;min-height:34px;border-radius:9px}
  & .palette-opacity button[aria-pressed=true]{background:var(--soft);color:var(--tone);border-color:currentColor}
  & .palette-compare .palette-translucent{background-image:linear-gradient(var(--paint),var(--paint)),repeating-conic-gradient(#e1e4ea 0 25%,#fff 0 50%)!important;background-size:auto,12px 12px;text-shadow:0 0 2px white,0 0 4px white}
  & small[role=alert]:not([hidden]){display:block;color:#a63a30;margin-top:6px}
  & button:disabled{opacity:.5}
  & [data-original]:disabled{opacity:1;background:var(--soft);color:var(--ink)}
  & [hidden]{display:none!important}
  @media(max-width:360px){padding:10px;& .palette-values{grid-template-columns:1fr 1.32fr}& section div{gap:3px}}
  @media(max-height:680px){& .wheel button{margin:5px auto;width:min(170px,50vw,27dvh)}& .wheel label{margin:8px 0}& section{margin:6px 0}& nav{margin:6px 0}}
  @media(max-height:520px){max-height:94dvh;& section{margin:6px 0}}
  & footer{display:flex;gap:10px;margin-top:16px}
  & footer button{flex:1;height:40px}
  & footer button:last-child{background:var(--tone);color:white}
}`;
