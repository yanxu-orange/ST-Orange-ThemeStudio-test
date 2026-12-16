import {normalizeWallpaperWeather,weatherDensityLabel,WEATHER_CONTROLS,QUICK_WEATHER_KINDS} from './wallpaper-weather.mjs';
import {portraitFields,portraitFrames} from './theme-quick-portrait.mjs';
import {AVATAR_FX} from './avatar-fx.mjs';
import {publicThemeUrl} from './theme-export-resources.mjs';
import {TAVERN_PAGES} from './tavern-page-roots.mjs';
import {quickParameterFields} from './theme-quick-effect-settings.mjs';
import {quickEffectKey,quickFontLabel} from './theme-quick-settings.mjs';
import {quickEffectOn} from './theme-quick-effects.mjs';

const kitten=new URL('./materials/workbench/quick-kitten.webp',import.meta.url).href;
const categories={text:'文字',image:'图片',effects:'特效'};
const places={'send-frame':'输入区外框','chat-card':'消息卡片','home-recent':'最近聊天',topbar:'酒馆顶栏','topbar-island':'灵动岛'};
const roles={common:'共用头像',ai:'AI 头像',user:'用户头像'};
const css=`
.quick-theme[hidden]{display:none}
.quick-theme{position:fixed;inset:auto max(18px,env(safe-area-inset-right,0px)) 18px auto;z-index:10080;width:min(372px,calc(100vw - 28px));min-height:min(370px,calc(100dvh - 22px));max-height:min(calc(100dvh - 45px),720px);max-width:calc(100vw - 18px);display:flex;flex-direction:column;overflow:hidden;border:1px solid #e1d5eb;border-radius:12px;box-shadow:0 12px 35px #37233c30;background:#fff;color:#393044;font:13px/1.55 "Microsoft YaHei","PingFang SC",system-ui,sans-serif}
.quick-theme button{font:inherit;background:#fff;border:1px solid #e8deef;border-radius:6px;cursor:pointer}.quick-theme button:disabled{cursor:default}.quick-head{display:grid;grid-template-columns:36px minmax(0,1fr) auto 34px;gap:9px;align-items:center;padding:12px 13px 8px;background:#fcf9ff;flex:none}
.quick-head h2{font-size:16px;font-weight:700;color:#42334e;margin:0;letter-spacing:.025em}.quick-head p{font-size:11px;color:#675b76;margin:3px 0 0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.quick-cat{width:36px;height:36px;object-fit:contain;padding:3px;border:1px solid #ebdef1;border-radius:8px;background:#f5edf9;user-select:none;pointer-events:none}
.quick-close{width:34px;height:34px;padding:0!important;font-size:19px!important;color:#695779!important;border-color:#eadff1!important}
.quick-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;padding:0 11px 8px;border-bottom:1px solid #eee7f2;background:#fcf9ff;flex:none}
.quick-tabs[data-legacy]{grid-template-columns:repeat(2,minmax(0,1fr))}
.quick-tabs button{padding:6px 5px;text-align:center;color:#62526f;background:transparent;border-color:transparent}.quick-tabs button[aria-selected=true]{color:#513773;font-weight:680;background:#eee5f8;border-color:#e8dcf3}
.quick-content{min-height:0;flex:1 1 auto;overflow:auto;overscroll-behavior:contain;padding:0 13px 9px}.quick-content:empty{display:none}
.quick-group{border-bottom:1px solid #f0e9f3;padding:9px 0}.quick-group:last-child{border-bottom:0}.quick-group h3{margin:0 0 3px;color:#533e69;font-size:13px;font-weight:680;display:flex;align-items:center;gap:6px}
.quick-group h3:before{content:"";display:inline-block;width:4px;height:11px;background:#bea3d5;border-radius:2px}
.quick-row{display:flex;justify-content:space-between;gap:8px;align-items:center;min-height:32px}.quick-row>label,.quick-row>span{font-size:12px;color:#665a71}
.quick-theme select{max-width:155px;font-size:12px;border:1px solid #e8deef;border-radius:5px;padding:4px 6px;background:#fcf9ff}
.quick-step{display:grid;grid-template-columns:30px 54px 30px;text-align:center;align-items:center;border:1px solid #e8deef;border-radius:5px;overflow:hidden}
.quick-step output{font-size:11px;font-variant-numeric:tabular-nums}.quick-step button{padding:2px 0;height:28px;background:#f7f2fb;border:0;border-radius:0;color:#674786;font-size:17px;line-height:1}
.quick-color{display:flex;align-items:center;gap:7px;font:11px monospace;color:#655872}.quick-color input{padding:2px;width:24px;height:25px;border:1px solid #e8deef;border-radius:5px;background:#fff}
.quick-img-title{display:flex;align-items:center;gap:8px;margin-bottom:6px;min-height:35px}.quick-thumb{width:35px;height:35px;flex:none;border:1px solid #eddfef;border-radius:5px;background: center/contain no-repeat #fcf5fb}
.quick-img-title small,.quick-row small{display:block;color:#756780;font-size:11px}
.quick-url{display:flex;gap:5px;max-width:100%;margin-top:4px;align-items:center}.quick-url input{min-width:0;width:0;flex:1;padding:5px 7px;border:1px solid #e8deef;border-radius:5px;font-size:12px}
.quick-url button,.quick-bottom button{font-size:11px;padding:5px 7px;border-color:#eadff1;white-space:nowrap;color:#60477a}
.quick-url button[type=submit]{background:#eee6f8;color:#4f376c}.quick-empty{margin:13px 0;color:#6d6079;font-size:12px}.quick-feedback:not(:empty){margin:4px 0 0;color:#8a4663;font-size:11px}
.quick-switch{display:grid;grid-template-columns:34px 12px;gap:6px;align-items:center;border:0!important;padding:6px 2px!important;color:#6a5a78;font-size:11px!important;flex:none;background:#fff!important}.quick-track{position:relative;width:34px;height:19px;border-radius:20px;background:#ded6e8;border:1px solid #d8cde2}
.quick-track:before{content:"";position:absolute;top:2px;left:2px;width:13px;height:13px;background:#fff;border-radius:50%;box-shadow:0 1px 2px #0002}.quick-switch[aria-checked=true] .quick-track{background:#8967ac;border-color:#8967ac}.quick-switch[aria-checked=true] .quick-track:before{left:17px}
.quick-music{justify-content:initial;gap:8px}.quick-music strong{margin-inline-end:auto;white-space:nowrap}.quick-music .quick-switch{white-space:nowrap;flex:none}.quick-music [data-quick-playback]{border:1px solid #d8cae8;padding:5px 10px;border-radius:6px;background:#f1e9f7}.quick-music [data-quick-playback]:disabled{opacity:.55}.quick-effect{padding:8px 0}.quick-effect strong{font-size:13px}.quick-bottom{padding:7px 13px;display:flex;align-items:center;justify-content:space-between;gap:8px;background:#fcf9ff;border-top:1px solid #eee7f2;font-size:11px;color:#655773;flex:none}
.quick-effect-body{border-bottom:1px solid #f0e9f3;padding-bottom:7px}.quick-effect-body:last-child{border-bottom:0}
.quick-effect-body>.quick-effect{border:0;padding-bottom:3px}.quick-effect-actions{display:flex;gap:6px;flex-wrap:wrap}
.quick-effect-actions button,.quick-add button{padding:3px 7px;font-size:11px;border-color:#eadff1;color:#59416c;background:#fff}
.quick-effect-actions button[data-remove]{color:#86536d}
.quick-params{margin-top:6px;padding:2px 7px 5px;background:#fcf9ff;border:1px solid #f0e8f3;border-radius:5px}
.quick-params .quick-row{min-height:30px}
.quick-add{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:8px 0 2px}
.quick-add select{padding:4px 5px;max-width:130px;flex:0 1 auto}
.quick-add button[type=submit]{background:#eee5f8;padding:5px 7px}
.quick-add .quick-add-trigger{appearance:none;display:inline-flex;align-items:center;gap:7px;min-height:44px;padding:6px 8px!important;border:0;border-radius:6px;box-shadow:none;background:transparent;color:#674b83;font-size:12px;font-weight:650;text-align:left}
.quick-add .quick-add-trigger:before{content:'+';display:grid;place-items:center;width:22px;height:22px;line-height:1;border-radius:50%;color:#72528d;background:#f1e9f8;font-size:16px;font-weight:500}
.quick-add .quick-add-trigger:hover{background:#f9f4fc}
.quick-add .quick-add-trigger:focus-visible{outline:2px solid #9169af;outline-offset:2px}
.quick-add button[type=button]:not(.quick-add-trigger){border:0;box-shadow:none;color:#665676;background:transparent;min-height:38px}

 .quick-theme[data-roomy]{width:min(480px,calc(100vw - 24px))}
.quick-fit{background:#fff;color:#665078;border:1px solid #e6daee;border-radius:6px;font-size:11px!important;padding:4px 6px}
.quick-rail{display:flex;justify-content:center;align-items:center;background:#fcf9ff;height:16px;flex:none;touch-action:none;cursor:ns-resize}
.quick-rail:before{content:'';width:32px;height:4px;border-radius:4px;background:#d3c4df}
.quick-bottom{min-height:40px}.quick-master{display:flex;align-items:center;gap:6px;color:#533f67;font-weight:650;white-space:nowrap;margin-inline-end:auto}
.quick-master .quick-switch{background:transparent!important;font-weight:500}.quick-master .quick-switch:focus-visible,.quick-item:focus-visible,.quick-fit:focus-visible{outline:2px solid #9169af;outline-offset:2px}
.quick-system-message{margin:8px 0;padding:8px 10px;border:1px solid #ece4f2;background:#faf7fd;color:#665378;border-radius:6px}
.quick-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:8px 0 2px}.quick-item{min-width:0;display:grid;grid-template-columns:22px minmax(0,1fr);gap:7px;align-items:start;text-align:left;padding:9px 8px!important;border:1px solid #e9dff0;background:#fcf9fe;color:#483559;border-radius:6px;min-height:59px}
.quick-item[data-current]{background:#f2eafa;border-color:#d7c0e8}.quick-item svg{width:20px;height:20px;stroke:#82649a;fill:none;stroke-width:1.55;stroke-linecap:round;stroke-linejoin:round}.quick-item b{display:block;font-size:13px;line-height:1.25}.quick-item small{display:block;font-size:10px;color:#6c597c;margin-top:3px;line-height:1.24}
.quick-effect-nav{position:sticky;top:0;z-index:1;display:flex;gap:8px;align-items:center;background:white;padding:9px 1px 5px;border-bottom:1px solid #f0e8f3}.quick-effect-nav button{background:#fcf9fe;border:1px solid #e9dff0;color:#654a7b;padding:5px 8px;border-radius:5px}
.quick-effect-banner h3{font-size:13px;margin:9px 0 2px;color:#513a64}.quick-effect-banner p{margin:0;color:#6c597c;font-size:11px}.quick-theme button:disabled{opacity:.58}
.quick-theme:dir(ltr) select{max-width:min(175px,55%)}
.quick-grip{position:absolute;left:0;top:0;width:16px;height:16px;cursor:nwse-resize;touch-action:none}
@media(max-width:979px){.quick-theme{inset:auto auto max(13px,env(safe-area-inset-bottom,0px)) 50%;translate:-50% 0;width:min(405px,calc(100vw - 18px));min-height:min(368px,calc(100dvh - 22px));max-height:min(calc(100dvh - 22px),670px);border-radius:10px}.quick-theme[data-roomy]{height:min(83dvh,740px);width:min(405px,calc(100vw - 18px))}.quick-theme[data-positioned]{translate:none}.quick-head{touch-action:none;cursor:grab;user-select:none}.quick-theme[data-dragging] .quick-head{cursor:grabbing}.quick-grip{display:none}}
@media(max-height:440px){.quick-theme{inset-block-end:6px;max-height:calc(100dvh - 12px)}}

`;
const val = (value,defaultValue='')=>value||defaultValue;
function make(document,tag,text,cls) {
  const el=document.createElement(tag);
  if(text) el.textContent=text;
  if(cls) el.className=cls;
  return el;
}
const effectCopy=effect=>{
  const {id,target,settings}=effect;
  const avatar=roles[target.slice(7)];
  const place=target.startsWith('page:')?TAVERN_PAGES[target.slice(5)]?.name:places[target];
  if(id==='avatar-fx') return [avatar+' · '+AVATAR_FX[settings.kind],settings.motion===false?'按作者设置静止显示':''];
  if(id==='avatar-reflection') return [avatar+' · 倒影',(settings.strength===0?'作者将倒影强度设为 0':'')];
  if(id==='liquid-glass') return [place+' · 液态玻璃','关闭液态效果时保留磨砂'];
  return ['顶栏 · 灵动岛','关闭后保留固定的酒馆按钮栏'];
};
const colorHex=value=>{
  if(/^#[0-9a-f]{6}$/iu.test(value))return value;
  if(/^#[0-9a-f]{3}$/iu.test(value))return '#'+[...value.slice(1)].map(c=>c+c).join('');
  const parts=/^rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)/u.exec(value);
  return parts?'#'+parts.slice(1).map(c=>Math.min(255,Number(c)).toString(16).padStart(2,'0')).join(''):null;
};
export function createThemeQuickPanel(document,_workbenchShadow,actions) {
  const view=document.defaultView;
  const style=make(document,'style',css);
  const panel=make(document,'aside',null,'quick-theme');
  panel.hidden=true;panel.dataset.themeQuickPanel='';panel.setAttribute('aria-label','主题快调');
  panel.innerHTML=`<div class="quick-rail" aria-hidden="true" title="拖动调整面板高度"></div><div class="quick-grip" aria-hidden="true"></div><header class="quick-head"><img alt="" class="quick-cat"><div><h2>主题快调</h2><p></p></div><button type="button" class="quick-fit" aria-label="放大面板">放大</button><button type="button" class="quick-close" aria-label="关闭主题快调">×</button></header><nav class="quick-tabs" role="tablist" aria-label="快调分类"></nav><div class="quick-content" role="tabpanel"></div><footer class="quick-bottom"><label class="quick-master">插件效果<button type="button" data-quick-master class="quick-switch" role="switch" aria-label="插件效果"><span class="quick-track" aria-hidden="true"></span><span></span></button></label><button type="button" data-quick-reset>恢复主题默认</button></footer><div data-quick-live aria-live="polite" style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)"></div>`;
  panel.querySelector('img').src=kitten;
  // Tavern's editor launcher can live under a transformed, zero-height container.
  // Keep the fixed-size panel in a document-level portal so it tracks the viewport.
  const host=make(document,'div');host.dataset.huijingQuickPortal='';host.style.display='contents';
  host.attachShadow({mode:'open'}).append(style,panel);
  document.documentElement.append(host);
  const content=panel.querySelector('.quick-content'),nav=panel.querySelector('nav'),head=panel.querySelector('header');
  const master=panel.querySelector('[data-quick-master]'),fit=panel.querySelector('.quick-fit'),reset=panel.querySelector('[data-quick-reset]');
  const status=panel.querySelector('[data-quick-live]'),buttons=new Map(),closeButton=panel.querySelector('.quick-close');
  let tab='text',effectTab='',theme,state,trigger,epoch=0,drag;
  const expanded=new Set();
  let showAdd=false,portraitRole='ai';
  const visibleTabs=()=>[...buttons.keys()].filter(id=>!(theme?.external&&id==='text'));
  const syncTab=()=>{
    const shown=visibleTabs();
    if(!shown.includes(tab))tab=theme?.external?'effects':'text';
    for(const [id,button] of buttons){button.hidden=!shown.includes(id);button.setAttribute('aria-selected',String(id===tab));button.tabIndex=id===tab?0:-1;}
    nav.toggleAttribute('data-legacy',!!theme?.external);
    content.setAttribute('aria-label',categories[tab]);draw();
  };
  for (const [id,label] of Object.entries(categories)) {
    const button=make(document,'button',label);button.type='button';button.setAttribute('role','tab');nav.append(button);buttons.set(id,button);
    button.onclick=()=>{tab=id;effectTab='';syncTab();content.scrollTop=0};
    button.onkeydown=e=>{
      const tabs=visibleTabs(),direction={ArrowRight:1,ArrowLeft:-1}[e.key];
      if (direction) {e.preventDefault();e.stopPropagation();tab=tabs[(tabs.indexOf(id)+direction+tabs.length)%tabs.length];syncTab();buttons.get(tab).focus();}
    };
  }
  const open=control=>{
    if (!theme || !panel.hidden) return;
    trigger=control;panel.hidden=false;status.textContent='改动仅用于当前主题';syncTab();restorePosition();(theme.external?closeButton:buttons.get(tab)).focus({preventScroll:true});
  };
  const close=(restore=true)=>{if(panel.hidden)return;stopPlayback?.();stopPlayback=undefined;panel.hidden=true;epoch++;drag=undefined;panel.removeAttribute('data-dragging');
    if(restore)trigger?.focus({preventScroll:true});
  };
  closeButton.onclick=()=>close();
  panel.onkeydown=e=>{if(e.key==='Escape'&&!e.isComposing){e.preventDefault();e.stopPropagation();close();}};
  for(const type of ['mousedown','touchstart'])panel.addEventListener(type,e=>e.stopPropagation());
  master.onclick=()=>{
    const on=!actions.enabled();
    actions.setEnabled(on);epoch++;draw();
    status.textContent=on?'已开启插件效果':'已关闭插件效果，设置保留';
  };
  function updateFit(){
    const large=panel.hasAttribute('data-roomy');
    fit.textContent=large?'缩小':'放大';fit.setAttribute('aria-label',large?'缩小面板':'放大面板');
    fit.setAttribute('aria-pressed',String(large));
  }
  fit.onclick=()=>{
    panel.toggleAttribute('data-roomy');panel.style.removeProperty('width');panel.style.removeProperty('height');
    restorePosition();updateFit();
  };
  updateFit();
  reset.onclick=()=>{actions.reset();epoch++;expanded.clear();showAdd=false;draw();status.textContent='已恢复当前主题默认设置';};
  function place(left,top,moved=true) {
    const port=view.visualViewport;
    const x=port?.offsetLeft??0,y=port?.offsetTop??0,w=port?.width??view.innerWidth,h=port?.height??view.innerHeight;
    const r=panel.getBoundingClientRect(),edge=9;
    panel.dataset.positioned='';
    if(moved)panel.dataset.moved='';
    panel.style.left=Math.max(x+edge,Math.min(x+w-r.width-edge,left))+'px';
    panel.style.top=Math.max(y+edge,Math.min(y+h-r.height-edge,top))+'px';
    panel.style.right='auto';panel.style.bottom='auto';
  }
  function restorePosition() {
    if(panel.hidden)return;
    const port=view.visualViewport,w=port?.width??view.innerWidth,h=port?.height??view.innerHeight;
    const x=port?.offsetLeft??0,y=port?.offsetTop??0,r=panel.getBoundingClientRect();
    if(panel.hasAttribute('data-moved'))place(r.left,r.top);
    else place(x+(w<980?(w-r.width)/2:w-r.width-18),y+h-r.height-(w<980?13:18),false);
  }
  // Some Tavern themes establish a fixed containing block with zero height.
  // Coordinates measured from the visual viewport keep the panel reachable.
  if(view.ResizeObserver)new view.ResizeObserver(restorePosition).observe(panel);
  view.visualViewport?.addEventListener('resize',restorePosition);
  view.visualViewport?.addEventListener('scroll',restorePosition);
  for(const grip of panel.querySelectorAll('.quick-rail,.quick-grip')){
    let size;
    grip.onpointerdown=e=>{
      if(e.button!==0)return;
      const r=panel.getBoundingClientRect();size={x:e.clientX,y:e.clientY,w:r.width,h:r.height,left:r.left,top:r.top,bottom:r.bottom,id:e.pointerId};
      grip.setPointerCapture(e.pointerId);e.preventDefault();
    };
    grip.onpointermove=e=>{
      if(size?.id!==e.pointerId)return;
      const vw=view.visualViewport?.width??view.innerWidth,vh=view.visualViewport?.height??view.innerHeight;
      const height=Math.max(Math.min(250,vh-26),Math.min(vh-24,size.h+size.y-e.clientY));
      const w=grip.classList.contains('quick-grip')?Math.max(Math.min(285,vw-22),Math.min(vw-22,size.w+size.x-e.clientX)):size.w;
      panel.style.height=height+'px';panel.style.width=w+'px';
      if(panel.hasAttribute('data-moved')||grip.classList.contains('quick-grip'))place(size.left+size.w-w,size.bottom-height);
    };
    grip.onlostpointercapture=()=>{size=undefined;};
  }
  head.addEventListener('pointerdown',e=>{
    if (view.innerWidth>=980 || e.button!==0 || e.target.closest('button'))return;
    const r=panel.getBoundingClientRect();drag={id:e.pointerId,x:e.clientX-r.left,y:e.clientY-r.top};
    head.setPointerCapture(e.pointerId);panel.dataset.dragging='';
  });
  head.addEventListener('pointermove',e=>{if(drag?.id===e.pointerId)place(e.clientX-drag.x,e.clientY-drag.y)});
  for(const type of ['pointerup','pointercancel','lostpointercapture'])head.addEventListener(type,()=>{drag=undefined;panel.removeAttribute('data-dragging');});
  view.addEventListener('resize',()=>{
    restorePosition();
  });
  function edit(field,value){actions.field(field,value);status.textContent='已更新当前主题';}
  function original(field){return actions.authoredValue(field)||field.authored;}
  function drawText() {
    const fields=theme.fields.filter(f=>f.type!=='image');
    if(!fields.length){content.append(make(document,'p','当前主题没有可快调的文字设置。','quick-empty'));return;}
    for(const name of [...new Set(fields.map(field=>field.group))]){
      const rows=fields.filter(f=>f.group===name);
      if(!rows.length)continue;
      const group=make(document,'section',null,'quick-group');group.append(make(document,'h3',name));content.append(group);
      for(const field of rows){
        const row=make(document,'div',null,'quick-row');
        const caption=make(document,'label',field.label);
        caption.htmlFor='quick-'+field.key;row.append(caption);group.append(row);
        const previous=state.fields[field.key];
        const name=field.group+field.label;
        if(field.type==='font'){
          const sel=make(document,'select');sel.id=caption.htmlFor;sel.setAttribute('aria-label',name);
          for(const [value,label] of [['','主题原字体（'+quickFontLabel(field.authored)+'）'],['serif','系统宋体'],['sans','系统黑体']]){
            const option=make(document,'option',label);option.value=value;sel.append(option);
          }
          sel.value=previous||'';sel.onchange=()=>edit(field,sel.value);row.append(sel);
        }else if(field.type==='size'){
          const step=make(document,'div',null,'quick-step'),output=make(document,'output');output.id=caption.htmlFor;
          let value=parseFloat(previous||original(field));if(!Number.isFinite(value))value=16;
          output.textContent=value+' px';output.setAttribute('aria-live','polite');
          for(const [n,label] of [[-1,'−'],[1,'＋']]){
            const b=make(document,'button',label);b.type='button';b.setAttribute('aria-label',(n===1?'增大':'减小')+name);
            b.onclick=()=>{value=Math.max(8,Math.min(72,Math.round((value+n)*10)/10));output.textContent=value+' px';edit(field,value+'px');};
            if(n===1)step.append(output);step.append(b);
          }
          row.append(step);
        }else if(field.type==='color'){
          const wrapper=make(document,'div',null,'quick-color'),hex=colorHex(previous||original(field)),shown=make(document,'span',hex?.toUpperCase()||'主题颜色');
          const input=make(document,'input');input.type='color';input.id=caption.htmlFor;input.value=hex||'#594663';input.setAttribute('aria-label',name);
          input.oninput=()=>{shown.textContent=input.value.toUpperCase();edit(field,input.value)};wrapper.append(shown,input);row.append(wrapper);
        }
      }
    }
  }
  function drawImages() {
    const fields=theme.fields.filter(f=>f.type==='image');
    if(!fields.length){
      content.append(make(document,'p','当前主题没有开放可替换的插图位置。','quick-empty'));
      content.append(make(document,'p',theme.legacy?'这套旧主题未标记插图位置。用绘境导出并标记位置后，内嵌图和外链图都可以在这里替换。':'快调只替换主题已标记的独立插图，不改变其他图片。','quick-system-message'));return;
    }
    for(const field of fields){
      const group=make(document,'section',null,'quick-group'),h=make(document,'div',null,'quick-img-title');
      const thumb=make(document,'div',null,'quick-thumb');thumb.setAttribute('aria-hidden','true');thumb.style.backgroundImage=actions.currentValue(field);
      const info=make(document,'div');info.append(make(document,'strong',field.label),make(document,'small',state.fields[field.key]?'当前：自定义图片链接':'当前：主题原图'));
      const form=make(document,'form',null,'quick-url'),input=make(document,'input');input.type='url';input.inputMode='url';input.placeholder='粘贴图片直链';input.value=val(state.fields[field.key]);input.setAttribute('aria-label',field.label+'的图片直链');
      const send=make(document,'button','替换');send.type='submit';
      const reset=make(document,'button','恢复原图');reset.type='button';
      const feedback=make(document,'p',null,'quick-feedback');feedback.setAttribute('role','status');
      reset.onclick=()=>{epoch++;edit(field,'');draw();[...content.querySelectorAll('.quick-url input')][fields.indexOf(field)]?.focus({preventScroll:true});};
      form.onsubmit=e=>{
        e.preventDefault();let url;try{url=publicThemeUrl(input.value);}catch(error){feedback.textContent=error.message;return;}
        const ticket=epoch,probe=new view.Image();probe.referrerPolicy='no-referrer';send.disabled=true;feedback.textContent='正在读取图片…';
        const finish=ok=>{
          if(ticket!==epoch||!group.isConnected)return;
          send.disabled=false;
          if(!ok){feedback.textContent='图片未能读取，原图已保留。';return;}
          edit(field,url);thumb.style.backgroundImage=actions.currentValue(field);info.querySelector('small').textContent='当前：自定义图片链接';feedback.textContent='';
        };
        const timeout=view.setTimeout(()=>{probe.onload=probe.onerror=null;finish(false);},7000);
        probe.onerror=()=>{view.clearTimeout(timeout);finish(false)};
        probe.onload=()=>{view.clearTimeout(timeout);finish(true)};probe.src=url;
      };
      h.append(thumb,info);form.append(input,send,reset);group.append(h,form,feedback);content.append(group);
    }
  }
  function parameterControls(effect,title,key,container){
    const disabled=effect.id==='liquid-glass'&&!actions.liquidAvailable();
    if(disabled)container.append(make(document,'p','此处只显示磨砂，液态参数在支持的设备上生效。','quick-empty'));
    for(const [id,def] of Object.entries(quickParameterFields(effect))){
      const row=make(document,'div',null,'quick-row'),caption=make(document,'span',def.label);row.append(caption);
      let value=effect.settings[id];
      const name=title+' · '+def.label;
      const editValue=next=>{value=next;actions.parameter(key,id,next);status.textContent='已更新当前主题特效';};
      if(def.type==='number'){
        const step=make(document,'div',null,'quick-step'),output=make(document,'output');output.textContent=value+def.suffix;
        output.setAttribute('aria-label',name);output.setAttribute('aria-live','polite');
        for(const [dir,label] of [[-1,'−'],[1,'＋']]){
          const button=make(document,'button',label);button.type='button';button.disabled=disabled;button.setAttribute('aria-label',(dir===1?'增加':'减少')+name);
          button.onclick=()=>{const next=Math.max(def.range[0],Math.min(def.range[1],Math.round((value+dir*def.step)*100)/100));editValue(next);output.textContent=next+def.suffix;};
          if(dir===1)step.append(output);step.append(button);
        }
        row.append(step);
      } else if(def.type==='color') {
        const input=make(document,'input');input.type='color';input.value=value||'#ffffff';input.disabled=disabled;input.setAttribute('aria-label',name);
        const swatch=make(document,'div',null,'quick-color'),hex=make(document,'span',input.value.toUpperCase());
        input.oninput=()=>{editValue(input.value);hex.textContent=input.value.toUpperCase();};swatch.append(hex,input);row.append(swatch);
      } else {
        const control=make(document,'input');control.type='checkbox';control.checked=value===true;control.setAttribute('aria-label',name);
        control.onchange=()=>editValue(control.checked);row.append(control);
      }
      container.append(row);
    }
  }
  function addEffectControls(){
    const options=actions.addable();
    if(!options.length)return;
    if(!showAdd){
      const row=make(document,'div',null,'quick-add'),add=make(document,'button','添加头像特效','quick-add-trigger');
      add.type='button';add.setAttribute('aria-label','添加头像特效');add.onclick=()=>{showAdd=true;draw();content.querySelector('.quick-add select')?.focus();};
      row.append(add);content.append(row);return;
    }
    const form=make(document,'form',null,'quick-add');
    const select=(values,name)=>{
      const control=make(document,'select');control.setAttribute('aria-label',name);
      for(const [id,label] of values){const option=make(document,'option',label);option.value=id;control.append(option)}
      return control;
    };
    const role=select(options.map(id=>[id,roles[id]]),'作用对象');
    const kind=select(Object.entries(AVATAR_FX),'头像特效');
    kind.value='snow';
    const add=make(document,'button','添加');add.type='submit';
    const cancel=make(document,'button','取消');cancel.type='button';
    cancel.onclick=()=>{showAdd=false;draw();content.querySelector('.quick-add button')?.focus();};
    form.onsubmit=e=>{e.preventDefault();const key='local:avatar-fx:avatar:'+role.value;actions.add(role.value,kind.value);
      expanded.add(key);showAdd=false;draw();status.textContent='已添加到当前主题';};
    form.append(role,kind,add,cancel);content.append(form);
  }
  function drawPortrait(){
    if(!actions.portraitAvailable)return;
    const section=make(document,'section',null,'quick-group');
    section.append(make(document,'h3','头像外观'));
    const target=make(document,'div',null,'quick-row'),sel=make(document,'select');
    sel.setAttribute('aria-label','调整哪一侧头像');
    for(const [value,label] of [['ai','AI 头像'],['user','用户头像']]){
      const option=make(document,'option',label);option.value=value;sel.append(option);
    }
    sel.value=portraitRole;
    sel.onchange=()=>{portraitRole=sel.value;draw();content.querySelector('[aria-label="调整哪一侧头像"]')?.focus();};
    target.append(make(document,'span','头像'),sel);section.append(target);
    for(const [key,{label,min,max}] of Object.entries(portraitFields)){
      const row=make(document,'div',null,'quick-row'),step=make(document,'div',null,'quick-step'),output=make(document,'output');
      let value=state.portrait?.[portraitRole]?.[key]??100;
      output.textContent=value+'%';output.setAttribute('aria-live','polite');
      for(const [n,copy] of [[-5,'−'],[5,'＋']]){
        const button=make(document,'button',copy);button.type='button';button.setAttribute('aria-label',(n>0?'增加':'减少')+'头像'+label);
        button.onclick=()=>{value=Math.max(min,Math.min(max,value+n));output.textContent=value+'%';actions.portrait(portraitRole,key,value);status.textContent='已更新当前主题头像';};
        if(n>0)step.append(output);step.append(button);
      }
      row.append(make(document,'span',label),step);section.append(row);
    }
    const frameRow=make(document,'div',null,'quick-row'), frameSelect=make(document,'select');
    frameSelect.setAttribute('aria-label','头像框');
    for(const [id,label] of Object.entries(portraitFrames)){const option=make(document,'option',label);option.value=id;frameSelect.append(option);}
    frameSelect.value=state.portrait?.[portraitRole]?.frame??'original';
    frameSelect.onchange=()=>{actions.portraitFrame(portraitRole,frameSelect.value);status.textContent='已更新所选头像框';};
    frameRow.append(make(document,'span','头像框'),frameSelect);section.append(frameRow);
    const reset=make(document,'button','恢复头像原色');reset.type='button';
    const controls=make(document,'div',null,'quick-effect-actions');controls.append(reset);section.append(controls);
    reset.onclick=()=>{actions.resetPortrait(portraitRole);draw();[...content.querySelectorAll('button')].find(b=>b.textContent===reset.textContent)?.focus();status.textContent='已恢复所选头像的原色';};
    content.append(section);
  }
  function drawWeather(){
    const section=make(document,'section',null,'quick-group');
    const heading=make(document,'h3','壁纸特效');section.append(heading);
    let value=state.weather??theme.wallpaper?.weather??{kind:'none'};
    const row=make(document,'div',null,'quick-row'),select=make(document,'select');
    select.setAttribute('aria-label','壁纸特效');
    for(const [id,label] of Object.entries(QUICK_WEATHER_KINDS)){
      const option=make(document,'option',label);option.value=id;select.append(option);
    }
    const refocus=label=>[...content.querySelectorAll('[aria-label]')].find(x=>x.getAttribute('aria-label')===label)?.focus({preventScroll:true});
    select.value=value.kind;
    select.onchange=()=>{
      actions.weather(normalizeWallpaperWeather({kind:select.value}));
      draw();refocus('壁纸特效');status.textContent='已更新当前主题壁纸';
    };
    row.append(make(document,'span','效果'),select);section.append(row);
    if(value.kind!=='none')for(const [key,{min,max,step:increment}] of Object.entries(WEATHER_CONTROLS)){
      const label=key==='density'?weatherDensityLabel(value.kind):'速度';
      const row=make(document,'div',null,'quick-row'),step=make(document,'div',null,'quick-step'),out=make(document,'output');
      out.textContent=value[key]+'%';out.setAttribute('aria-live','polite');
      for(const [n,glyph] of [[-increment,'−'],[increment,'＋']]){
        const button=make(document,'button',glyph);button.type='button';
        button.setAttribute('aria-label',(n>0?'增加':'减少')+'壁纸特效'+label);
        button.onclick=()=>{
          value={...value,[key]:Math.max(min,Math.min(max,value[key]+n))};
          out.textContent=value[key]+'%';actions.weather(value);status.textContent='已更新当前主题壁纸';
        };
        if(n>0)step.append(out);step.append(button);
      }
      row.append(make(document,'span',label),step);section.append(row);
    }
    if(state.weather){
      const reset=make(document,'button','恢复壁纸特效默认');reset.type='button';
      reset.onclick=()=>{actions.weather(null);draw();refocus('壁纸特效');status.textContent='已恢复壁纸特效默认';};
      const controls=make(document,'div',null,'quick-effect-actions');controls.append(reset);section.append(controls);
    }
    content.append(section);
  }
  function drawMusic(){
    if(theme.music){
      const row=make(document,'div',null,'quick-row quick-effect quick-music'),control=make(document,'button',null,'quick-switch');
      control.type='button';control.setAttribute('role','switch');control.setAttribute('aria-label','显示音乐播放器');
      const track=make(document,'span',null,'quick-track'),label=make(document,'span');
      track.setAttribute('aria-hidden','true');control.append(track,label);
      const sync=()=>{control.setAttribute('aria-checked',String(!state.musicOff));label.textContent=state.musicOff?'隐藏':'显示';};
      control.onclick=()=>{actions.music(state.musicOff);sync();};sync();
      const transport=make(document,'button','播放','quick-switch');transport.type='button';transport.dataset.quickPlayback='';
      const notice=make(document,'small');notice.setAttribute('aria-live','polite');
      const render=(value)=>{transport.disabled=!value.available||value.busy;transport.hidden=theme.music.audioMode==='decor';transport.textContent=value.busy?'载入中':value.playing?'暂停':'播放';notice.textContent=value.notice||'';notice.hidden=!value.notice;};
      stopPlayback=actions.playback(render);
      transport.onclick=actions.togglePlayback;
      row.append(make(document,'strong','音乐播放器'),transport,control);content.append(row,notice);
    }
  }
  function drawEffectList(effects){
    for(const effect of effects){
      const key=quickEffectKey(effect),[title,copy]=effectCopy(effect);
      const section=make(document,'section',null,'quick-effect-body'),row=make(document,'div',null,'quick-row quick-effect'),caption=make(document,'div');caption.append(make(document,'strong',title));
      if(effect.local)caption.append(make(document,'small','仅添加到当前主题'));
      else if(copy)caption.append(make(document,'small',effect.id==='liquid-glass'&&!actions.liquidAvailable()?'当前设备显示磨砂效果':copy));
      const control=make(document,'button',null,'quick-switch');control.type='button';control.setAttribute('role','switch');control.setAttribute('aria-label',title);
      const track=make(document,'span',null,'quick-track'),label=make(document,'span');track.setAttribute('aria-hidden','true');control.append(track,label);
      const sync=()=>{const on=quickEffectOn(effect,state);control.setAttribute('aria-checked',String(on));label.textContent=on?'开':'关';};
      control.onclick=()=>{actions.effect(key,!quickEffectOn(effect,state));sync();status.textContent='已更新当前主题特效';};
      sync();row.append(caption,control);section.append(row);content.append(section);
      const tools=make(document,'div',null,'quick-effect-actions');
      if(Object.keys(quickParameterFields(effect)).length){
        const adjust=make(document,'button',expanded.has(key)?'收起参数':'调整参数');adjust.type='button';
        adjust.setAttribute('aria-label','调整'+title+'参数');adjust.setAttribute('aria-expanded',String(expanded.has(key)));
        adjust.onclick=()=>{expanded.has(key)?expanded.delete(key):expanded.add(key);draw();
          [...content.querySelectorAll('button')].find(b=>b.getAttribute('aria-label')===adjust.getAttribute('aria-label'))?.focus({preventScroll:true});};
        tools.append(adjust);
      }
      if(effect.local){
        const remove=make(document,'button','移除');remove.type='button';remove.dataset.remove='';
        remove.setAttribute('aria-label','移除'+title);
        remove.onclick=()=>{actions.remove(key);expanded.delete(key);draw();status.textContent='已移除当前主题的头像特效';};tools.append(remove);
      }
      if(tools.children.length)section.append(tools);
      if(expanded.has(key)){
        const prefs=make(document,'div',null,'quick-params');
        parameterControls(effect,title,key,prefs);
        if(!effect.local){
          const restore=make(document,'button','恢复作者设置');restore.type='button';
          const internal=make(document,'div',null,'quick-effect-actions');
          restore.onclick=()=>{actions.resetEffect(key);draw();status.textContent='已恢复该特效的作者设置';};internal.append(restore);prefs.append(internal);
        }
        section.append(prefs);
      }
    }
  }
  const effectIcons={
    avatar:'M12 2l2.4 6.4L21 11l-6.6 2.6L12 20l-2.6-6.4L3 11l6.4-2.6L12 2zm7 0v4m2-2h-4',
    portrait:'M4 3h16v16H4z M12 7a2 2 0 1 1 0 4a2 2 0 0 1 0-4m-4 8a5 5 0 0 1 8 0',
    weather:'M3 4h18v15H3z M4 16l5-5 4 4 2-2 5 4 M15 8a1 1 0 1 0 0-.01',
    interface:'M4 4h16v5H4z M4 13h6v6H4z M14 13h6v6h-6z',
    music:'M9 16V5l11-2v11m-11 2c0 3-6 4-6 1 0-2 4-3 6-1zm11-2c0 3-6 4-6 1 0-2 4-3 6-1z',
  };
  function drawEffects(){
    const effects=actions.effective(),avatars=effects.filter(e=>e.target.startsWith('avatar:')),other=effects.filter(e=>!e.target.startsWith('avatar:'));
    const active=items=>items.filter(e=>quickEffectOn(e,state)).length;
    const weather=QUICK_WEATHER_KINDS[(state.weather??theme.wallpaper?.weather)?.kind??'none'];
    const cards=[
      ['avatar','头像动效',avatars.length?(active(avatars)+' 项开启 · '+avatars.slice(0,2).map(e=>effectCopy(e)[0].split(' · ').at(-1)).join('、')):'可添加到 AI／用户头像'],
      ...(actions.portraitAvailable?[['portrait','头像外观','亮度、饱和度、头像框']]:[]),
      ['weather','壁纸特效',weather||'当前无特效'],
      ...(other.length?[['interface','界面特效',active(other)+' 项开启']]:[]),
      ...(theme.music?[['music','音乐播放器',state.musicOff?'已隐藏':'可调播放和显示']]:[]),
    ];
    if(!effectTab||!cards.some(([id])=>id===effectTab)){
      effectTab='';
      const intro=make(document,'div',null,'quick-effect-banner');intro.append(make(document,'h3','特效设置'),make(document,'p','选择一个类别进行调整。'));
      const grid=make(document,'div',null,'quick-grid');
      for(const [id,title,detail] of cards){
        const button=make(document,'button',null,'quick-item');button.type='button';button.dataset.effectArea=id;
        const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 23');svg.setAttribute('aria-hidden','true');
        const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',effectIcons[id]);svg.append(path);
        const text=make(document,'span');text.append(make(document,'b',title),make(document,'small',detail));button.append(svg,text);
        button.onclick=()=>{effectTab=id;draw();content.scrollTop=0;content.querySelector('[data-effect-back]')?.focus({preventScroll:true});};
        grid.append(button);
      }
      content.append(intro,grid);return;
    }
    const head=make(document,'div',null,'quick-effect-nav'),back=make(document,'button','返回全部特效');
    back.type='button';back.dataset.effectBack='';back.onclick=()=>{const id=effectTab;effectTab='';draw();content.scrollTop=0;content.querySelector('[data-effect-area="'+id+'"]')?.focus({preventScroll:true});};
    head.append(back,make(document,'strong',cards.find(([id])=>id===effectTab)[1]));content.append(head);
    if(effectTab==='avatar'){drawEffectList(avatars);addEffectControls();}
    if(effectTab==='portrait')drawPortrait();
    if(effectTab==='weather')drawWeather();
    if(effectTab==='interface')drawEffectList(other);
    if(effectTab==='music')drawMusic();
  }
  let stopPlayback;
  function draw(){
    stopPlayback?.();stopPlayback=undefined;
    const enabled=actions.enabled();
    master.setAttribute('aria-checked',String(enabled));master.lastElementChild.textContent=enabled?'开':'关';
    reset.disabled=!enabled;
    content.replaceChildren();
    if(!theme)return;
    if(!enabled)content.append(make(document,'p','插件效果已关闭。已保存的设置会在重新开启时恢复。','quick-system-message'));
    if(tab==='text')drawText();else if(tab==='image')drawImages();else drawEffects();
    if(!enabled)for(const control of content.querySelectorAll('input,select,button:not([data-effect-area],[data-effect-back])'))control.disabled=true;
  }
  return {open,close,visible:()=>!panel.hidden,present(next,nextState) {
    if(theme!==next)epoch++;
    if(theme?.name!==next?.name){expanded.clear();showAdd=false;portraitRole='ai';effectTab='';if(theme?.external&&!next?.external)tab='text';}
    theme=next;state=nextState;
    if(next?.external&&tab==='text')tab='effects';
    head.querySelector('p').textContent=next?'当前主题：'+next.name:'';
    if(!next)close(false);
    else if(!panel.hidden)syncTab();
  }};
}
