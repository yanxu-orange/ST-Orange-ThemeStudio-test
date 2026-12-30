'use strict';
// Shared drawing controls, recipes and renderer. The host owns storage and navigation.
const $=id=>document.getElementById(id), mk=(tag,text)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;return n};
const inlineSvg=(viewBox,art)=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+viewBox+'">'+art+'</svg>');
const desktopStudioMedia=matchMedia('(min-width:980px)');
const clone=x=>JSON.parse(JSON.stringify(x)), uid=()=>Math.random().toString(36).slice(2,10);
function button(text,fn){const n=mk('button',text);n.type='button';n.addEventListener('click',fn);return n}
function attachStudioSwitch(label,control,name){
 label.classList.add('studio-switch-field');
 control.setAttribute('role','switch');
 if(name)control.setAttribute('aria-label',name);
 const ui=mk('span'),track=mk('span'),state=mk('span');
 ui.className='studio-switch-control';track.className='studio-switch-track';state.className='studio-switch-state';
 track.setAttribute('aria-hidden','true');state.setAttribute('aria-hidden','true');
 ui.append(control,track,state);label.append(ui);
}
const graphicFillChoices=[['solid','纯色'],['gradient','线性渐变'],['none','无填充']];
const graphicEdgeChoices=[['none','无边框'],['solid','实线'],['dashed','虚线'],['dotted','点线']];
const graphicShadowChoices=[['none','无'],['left','向左'],['right','向右'],['down','向下'],['around','四周'],['custom','自定义']];
const graphicNumbers={
 shapeFillOpacity:[0,100,100],shapeGradientAngle:[0,360,135],shapeBorderWidth:[0,24,0],shapeOpacity:[0,100,100],shapeRadius:[0,48,8],
 shapeShadowX:[-48,48,0],shapeShadowY:[-48,48,4],shapeShadowBlur:[0,48,12],shapeShadowOpacity:[0,100,20]
};
const graphicColors=['shapeGradientEnd','shapeBorderColor','shapeShadowColor'];
const graphicChoices={shapeFill:graphicFillChoices.map(([v])=>v),shapeBorderStyle:graphicEdgeChoices.map(([v])=>v),shapeShadow:graphicShadowChoices.map(([v])=>v)};
// A popover creates new pickers each time. Only actual shape fills own this opacity.
const graphicFillInputs=new WeakMap();
function previewStudioPatch(record,patch,render){
 if(!patch){render();return}
 const saved={};
 for(const key of Object.keys(patch))if(Object.hasOwn(record,key))saved[key]=record[key];
 Object.assign(record,patch);
 try{render()}finally{
  for(const key of Object.keys(patch))if(!Object.hasOwn(saved,key))delete record[key];
  Object.assign(record,saved);
 }
}
function paperFieldUnit(text,control,label,output=null){
 const match=label.match(/ (px|%|°)$/);if(!match)return;
 const unit=match[1],inline=mk('span',' '+unit);inline.className='paper-unit-in-label';inline.setAttribute('aria-hidden','true');
 const first=text.firstChild;
 if(first?.nodeType!==Node.TEXT_NODE)return;
 first.nodeValue=label.slice(0,-match[0].length);first.after(inline);
 const suffix=mk('span',unit);suffix.className='paper-unit-suffix';suffix.setAttribute('aria-hidden','true');
 if(output){output.after(suffix);return}
 const shell=mk('span');shell.className='paper-unit-control';
 control.replaceWith(shell);shell.append(control,suffix);
}
function addGraphicLook(parent,obj,{kind=obj.kind,write,corner,preview}){
 const shell=mk('div');shell.className='graphic-look';shell.setAttribute('role','group');shell.setAttribute('aria-label','图形外观');parent.append(shell);
 const fields=new Map(), opts={};
 const get=(key,fallback)=>obj[key]??fallback;
 function section(title){
  const section=mk('div');section.className='graphic-look-section';section.append(mk('h4',title));shell.append(section);return section;
 }
 function field(target,title,key,{list,type='number',fallback,bounds=graphicNumbers[key]}={}){
  const row=mk('label'), text=mk('span',title), input=mk(list?'select':'input');
  row.className='graphic-look-field';row.append(text,input);target.append(row);input.dataset.graphicProperty=key;input.setAttribute('aria-label',title);
  if(parent.closest('#paperTools'))paperFieldUnit(text,input,title);
  if(list)optionList(input,list,get(key,fallback));
  else{
   input.type=type;
   if(bounds&&type==='number'){[input.min,input.max]=bounds;input.step='any'}
   input.value=get(key,fallback??bounds?.[2]);
  }
  opts[key]=input;
  fields.set(key,row);
  input.onchange=()=>{
   if(!list&&type==='number'&&!Number.isFinite(input.valueAsNumber)){
    input.value=get(key,fallback??bounds?.[2]);return;
   }
   const value=list||type!=='number'?input.value:Math.min(bounds?.[1]??Infinity,Math.max(bounds?.[0]??-Infinity,input.valueAsNumber));
   const delta={[key]:value};
   if(key==='shapeShadow'){
    const offset={left:[-5,0],right:[5,0],down:[0,5],around:[0,0]}[value];
    if(offset)[delta.shapeShadowX,delta.shapeShadowY]=offset;
   }
   if(key==='shapeShadowX'||key==='shapeShadowY')delta.shapeShadow='custom';
   const hasFocus=document.activeElement===input;
   write(delta);
   if(!input.isConnected){
    if(hasFocus)document.querySelector('.graphic-look [data-graphic-property="'+key+'"]')?.focus({preventScroll:true});
    return;
   }
   for(const [name,value] of Object.entries(delta))if(opts[name])opts[name].value=value;
   sync();
  };
 }
 const strip=mk('div');strip.className='word-graphic-strip';strip.setAttribute('role','group');
 strip.setAttribute('aria-label','图形排版工具');shell.append(strip);
 addWordGraphicTools(strip,obj,kind,delta=>{
  write(delta);
  if(delta.shapeFillOpacity!==undefined)opts.shapeFillOpacity.value=delta.shapeFillOpacity;
  sync();
 },preview);
 if(kind==='shape')field(section('填充'),'填充不透明度 %','shapeFillOpacity');
 const edge=section(kind==='line'?'线条':'边框');
 const radius=corner===undefined?
  kind==='shape'&&['rect','round','square',undefined].includes(obj.form)?{fallback:obj.form==='square'?0:8}:
  kind==='image'&&obj.mask!=='circle'?{fallback:obj.mask==='rounded'?8:0}:null:corner;
 if(radius)field(edge,'圆角 px','shapeRadius',radius);
 const shadow=section('阴影');
 field(shadow,'阴影方向','shapeShadow',{list:graphicShadowChoices,fallback:'none'});
 field(shadow,'阴影颜色','shapeShadowColor',{type:'color',fallback:'#242233'});
 field(shadow,'水平偏移 px','shapeShadowX');
 field(shadow,'垂直偏移 px','shapeShadowY');
 field(shadow,'阴影模糊 px','shapeShadowBlur');
 field(shadow,'阴影不透明度 %','shapeShadowOpacity');
 field(section('整体'),'整体不透明度 %','shapeOpacity');
 function sync(){
  const show=(key,on)=>{if(fields.has(key))fields.get(key).hidden=!on};
  show('shapeFillOpacity',obj.shapeFill!=='none');
  edge.hidden=!radius;
  for(const key of ['shapeShadowX','shapeShadowY','shapeShadowBlur','shapeShadowColor','shapeShadowOpacity'])show(key,opts.shapeShadow.value!=='none');
 }
 sync();
}
function optionList(select,items,value){
 select.replaceChildren();
 const groups=new Map();
 for(const [id,label,category] of items){
  if(category&&!groups.has(category)){
   const group=mk('optgroup');group.label=category;groups.set(category,group);select.append(group);
  }
  const option=mk('option',label);option.value=id;(groups.get(category)||select).append(option);
 }
 select.value=value;
}
const wordPalette=[
 '#ffffff','#222222','#d9e2f1','#2f598b','#4472c4','#ed7d31','#a5a5a5','#ffc000','#70ad47','#d34b63',
 '#f6f8fa','#e7e7e7','#f0f4f8','#dce5ee','#dce7fb','#fbe6d9','#eeeeed','#fff3c8','#e5efd9','#f6dbe0',
 '#d9dfe7','#bfbfbf','#d6e0ea','#bacbde','#b5cef7','#f6c6a8','#d2d2d1','#ffe69b','#c9dfb4','#eeaeba',
 '#9ca8b8','#808080','#9caab9','#7c98b8','#7fa8e9','#e79860','#aeaeac','#f3cd58','#a2c488','#e1788d',
 '#536174','#404040','#5c7286','#4b739d','#416fae','#b65e26','#686868','#b79122','#5d893c','#a83d53'
];
const standardInks=['#a80000','#ff0000','#ffb700','#ffff00','#92d050','#00aa4a','#00a2dc','#0070c0','#002060','#7030a0'];
const wordSides=[['上边框',1],['右边框',2],['下边框',4],['左边框',8]];
const wordUnderlines=[['无下划线',''],['单线','solid'],['双线','double'],['粗线','thick'],['点线','dotted'],['虚线','dashed'],['波浪线','wavy']];
const wordBorderStyles=wordUnderlines.filter(([,k])=>['solid','double','dotted','dashed'].includes(k));
let recentWordInks=[];
try{recentWordInks=JSON.parse(localStorage.getItem('huijing.word-recent-colors')||'[]').filter(x=>/^#[a-f0-9]{6}$/i.test(x)).slice(0,10)}catch{}
function recordWordInk(value){
 recentWordInks=[value,...recentWordInks.filter(c=>c!==value)].slice(0,10);
 try{localStorage.setItem('huijing.word-recent-colors',JSON.stringify(recentWordInks))}catch{}
}
function wordIcon(name,mask=15){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 20 20');svg.setAttribute('aria-hidden','true');
 const path=(d,active=true)=>{
  const p=document.createElementNS(svg.namespaceURI,'path');
  p.setAttribute('d',d);p.setAttribute('fill','none');p.setAttribute('stroke','currentColor');p.setAttribute('stroke-width','1.35');
  p.setAttribute('stroke-linejoin','round');p.setAttribute('stroke-linecap','round');
  if(!active){p.setAttribute('stroke-dasharray','1.4 1.7');p.setAttribute('opacity','.34')}
  svg.append(p);
 };
 if(name==='border')for(const [i,d] of ['M3 3h14','M17 3v14','M17 17H3','M3 17V3'].entries())path(d,!!(mask&1<<i));
 if(name==='fill')path('M5 3l7 7m-4-7 7 7-6 6-6-6 5-5m1 0-1-2m8 9c0 0-2 2-2 3a2 2 0 004 0c0-1-2-3-2-3Z');
 if(name==='stroke')path('M3 10h14');
 if(name==='brush')path('M3 4h10v5H3z M13 6h4v5h-6v2 M9.5 13h3v5h-3z');
 if(name==='spacing')path('M4 3v14M2 5l2-2 2 2m-4 10 2 2 2-2M9 4h8m-8 6h8m-8 6h8');
 return svg;
}
function createWordMenus(){
 const tools=[];
 const refresh=()=>{for(const fn of tools)fn()};
 const line=(type='solid',color='',wide=1)=>{
  const sample=mk('span');sample.className='word-line';
  sample.style.borderBottom=[wide+'px',type||'solid',color||'currentColor'].join(' ');
  if(type==='wavy'){sample.style.borderBottom='0';sample.classList.add('word-wave');sample.textContent='﹏﹏﹏﹏﹏﹏'}
  return sample;
 };
 function tool(host,name,icon,build,{swatch=false,disabled=false}={}){
  const wrap=mk('div'),panel=mk('div'),glyph=mk('span'),arrow=mk('span');
  wrap.className='word-dock-item';panel.className='word-popup';panel.id='word-'+uid();
  panel.setAttribute('popover','auto');panel.setAttribute('role','group');panel.setAttribute('aria-label',name+'选项');
  glyph.className='word-dock-glyph';arrow.className='word-caret';arrow.setAttribute('aria-hidden','true');
  const chip=mk('span');chip.className='word-current-ink';
  const close=()=>{if(panel.matches(':popover-open'))panel.hidePopover();if(name!=='上下标')trigger.focus({preventScroll:true})};
  const rebuild=()=>{panel.replaceChildren();build(panel,close,rebuild)};
  const trigger=button('',()=>{
   if(panel.matches(':popover-open')){close();return}
   rebuild();panel.showPopover();
   const a=trigger.getBoundingClientRect(),w=panel.offsetWidth;
   const left=Math.max(8,Math.min(a.left,innerWidth-w-8));
   const down=innerHeight-a.bottom-8,up=a.top-8;
   panel.style.left=left+'px';
   panel.style.top='auto';panel.style.bottom='auto';
   const below=down>=panel.scrollHeight+6||down>=up;
   panel.style.maxHeight=Math.max(100,below?down:up)+'px';
   if(below)panel.style.top=(a.bottom+4)+'px';else panel.style.bottom=(innerHeight-a.top+4)+'px';
   panel.querySelector('button:not(:disabled),input')?.focus({preventScroll:true});
  });
  trigger.className='word-dock-trigger';trigger.title=name;trigger.setAttribute('aria-label',name);trigger.setAttribute('aria-expanded','false');trigger.setAttribute('aria-controls',panel.id);
  trigger.disabled=disabled;trigger.append(glyph,arrow);if(swatch)glyph.after(chip);
  wrap.append(trigger,panel);host.append(wrap);
  wrap.addEventListener('keydown',ev=>{
   if(ev.key==='Escape'&&panel.matches(':popover-open')){
    ev.preventDefault();ev.stopPropagation();panel.hidePopover();trigger.focus({preventScroll:true});
   }
  });
  panel.addEventListener('toggle',()=>trigger.setAttribute('aria-expanded',String(panel.matches(':popover-open'))));
  tools.push(()=>{const content=icon();glyph.replaceChildren(content)});
  return {
   ink(get){tools.push(()=>{const color=get();chip.style.backgroundColor=color||'';chip.toggleAttribute('data-clear',!color)});return this},
   pressed(get){tools.push(()=>trigger.toggleAttribute('data-active',get()));return this}
  };
 }
 function option(panel,name,handler,{icon=null,checked=false}={}){
  const item=button('',handler);item.className='word-option';item.setAttribute('aria-pressed',String(checked));
  const tick=mk('span',checked?'✓':'');tick.className='word-check';tick.setAttribute('aria-hidden','true');
  item.append(tick);if(icon){icon.setAttribute('aria-hidden','true');item.append(icon)}item.append(mk('span',name));panel.append(item);return item;
 }
 const heading=(p,caption)=>{const h=mk('p',caption);h.className='word-menu-heading';p.append(h)};
 function colors(panel,name,current,onColor,close,empty){
  if(empty)option(panel,empty,()=>{onColor('');close()},{checked:!current});
  const choose=value=>{recordWordInk(value);onColor(value);close()};
  function swatches(title,values){
   heading(panel,title);const grid=mk('div');grid.className='word-swatches';panel.append(grid);
   for(const color of values){
    const b=button('',()=>choose(color));b.title=color;b.style.backgroundColor=color;b.setAttribute('aria-label',name+' '+color);
    b.setAttribute('aria-pressed',String(current===color));grid.append(b);
   }
  }
  swatches('主题颜色',wordPalette);swatches('标准色',standardInks);
  if(recentWordInks.length)swatches('最近使用',recentWordInks);
  const label=mk('label','自定义颜色'),picker=mk('input');picker.type='color';picker.value=paperTone(current,'#352f2d');picker.setAttribute('aria-label',name);
  label.className='word-custom';picker.onchange=event=>{recordWordInk(picker.value);onColor(picker.value,event.detail?.opacity)};
  label.append(picker);panel.append(label);
  return picker;
 }
 return {tool,option,heading,colors,line,refresh};
}
function wordNumber(panel,name,value,min,max,save,step='1'){
 const label=mk('label',name),num=mk('input');label.className='word-custom';
 Object.assign(num,{type:'number',min,max,step,value});num.setAttribute('aria-label',name);
 num.onchange=()=>{
  if(!Number.isFinite(num.valueAsNumber)){num.value=value;return}
  num.value=paperNum(num.valueAsNumber,min,max,value);save(Number(num.value));
 };
 label.append(num);panel.append(label);
 if(panel.closest('#paperTools'))paperFieldUnit(label,num,name);
 return num;
}
function addWordGraphicTools(host,obj,kind,write,preview){
 const {tool,option,heading,colors,line,refresh}=createWordMenus();
 const update=delta=>{write(delta);refresh()};
 if(kind==='shape'){
  const fill=()=>obj.shapeFill||'solid',ink=()=>obj.color||'#e5bd8b';
  const patch=(color,opacity,end=false)=>({
   ...(end?{shapeGradientEnd:color}:{color,shapeFill:fill()==='gradient'?'gradient':'solid'}),
   ...(opacity===undefined?{}:{shapeFillOpacity:opacity})
  });
  function pair(input,end=false){
   if(preview)graphicFillInputs.set(input,{
    read:()=>obj.shapeFillOpacity??100,
    show:(color,opacity)=>preview(color?patch(color,opacity,end):null)
   });
  }
  tool(host,'填充色',()=>wordIcon('fill'),(panel,close,rebuild)=>{
   for(const [value,name] of graphicFillChoices)option(panel,name,()=>{
    update({shapeFill:value});
    if(value==='gradient'){rebuild();panel.querySelector('[aria-label="渐变起点颜色"]')?.focus({preventScroll:true})}
    else close();
   },{checked:fill()===value});
   const start=colors(panel,fill()==='gradient'?'渐变起点颜色':'填充色',fill()==='none'?'':ink(),
    (color,opacity)=>update(patch(color,opacity)),close);
   if(fill()==='none')start.value=paperTone(ink(),'#e5bd8b');
   pair(start);
   if(fill()==='gradient'){
    const label=mk('label','渐变终点颜色'),picker=mk('input');label.className='word-custom';
    picker.type='color';picker.value=paperTone(obj.shapeGradientEnd,'#fffdfa');picker.setAttribute('aria-label','渐变终点颜色');
    picker.onchange=event=>update(patch(picker.value,event.detail?.opacity,true));
    pair(picker,true);label.append(picker);panel.append(label);
    heading(panel,'渐变两端共用填充不透明度');
    wordNumber(panel,'渐变方向 °',obj.shapeGradientAngle??135,0,360,v=>update({shapeGradientAngle:v}));
   }
  },{swatch:true}).ink(()=>fill()==='none'?'':ink());
 }
 const isLine=kind==='line',colorKey=isLine?'color':'shapeBorderColor',width=isLine?'stroke':'shapeBorderWidth';
 const widthLabel=isLine?'线条粗细 px':'边框粗细 px';
 const type=()=>obj.shapeBorderStyle||(isLine||Number(obj.shapeBorderWidth)>0?'solid':'none');
 const hasEdge=()=>type()!=='none'&&(isLine||Number(obj.shapeBorderWidth)>0);
 const ink=()=>obj[colorKey]||'#bdc9bd';
 const edge=()=>({...(hasEdge()||isLine?{}:{shapeBorderStyle:type()==='none'?'solid':type(),[width]:1})});
 tool(host,isLine?'线条':'轮廓',()=>isLine?wordIcon('stroke'):wordIcon('border',hasEdge()?15:0),(panel,close)=>{
  if(!isLine)option(panel,'无轮廓',()=>{update({shapeBorderStyle:'none'});close()},{icon:wordIcon('border'),checked:!hasEdge()});
  colors(panel,isLine?'线条颜色':'边框颜色',hasEdge()?ink():'',color=>update({...edge(),[colorKey]:color}),close);
  heading(panel,'线型');
  for(const [k,name] of graphicEdgeChoices.slice(1))option(panel,name,()=>{
   update({...edge(),shapeBorderStyle:k});close();
  },{icon:line(k,ink()),checked:hasEdge()&&type()===k});
  wordNumber(panel,widthLabel,obj[width]||(isLine?2:1),1,24,v=>update({...edge(),[width]:v}));
 },{swatch:true}).ink(()=>hasEdge()?ink():'');
 refresh();return refresh;
}
const paperShapes=[['round','圆角矩形'],['rect','直角矩形'],['circle','圆形'],['oval','椭圆'],['star','星形'],['heart','心形'],['flower','花朵']];
const paperTrims=[['none','无'],['wave','浅波浪'],['petal','圆花瓣'],['point','尖花瓣']];
const paperTrimShapes=new Set(['round','rect','circle','oval']);
const cottonLaceShapes=new Set(['round','rect']);
const paperTrimsFor=shape=>cottonLaceShapes.has(shape)?[...paperTrims,['cotton-lace','白色棉线蕾丝']]:paperTrims;
const cottonLaceScale=(w,h)=>Math.min(w,h)/634;
const paperPatterns=[['none','无'],['diamond','菱格'],['check','方格'],['gingham','维希格'],['dot','波点'],['stripe','条纹'],['flower','碎花']];
const paperMarks=[['none','无'],['star','星星'],['heart','爱心'],['flower','小花'],['dot','圆点']];
const paperHoleSides=[['top','上边'],['right','右边'],['bottom','下边'],['left','左边']];
const paperTone=(s,fallback)=>typeof s==='string'&&/^#[0-9a-f]{6}$/i.test(s)?s:fallback;
const paperChoice=(v,options,fallback)=>options.some(([id])=>v===id)?v:fallback;
// Only locally flattened PNG/WebP data can become an SVG image reference.
function paperImagePattern(raw){
 if(!raw||typeof raw.source!=='string'||raw.source.length>262180)return null;
 const data=/^data:image\/(png|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(raw.source);
 if(!data||data[2].length%4||!Number.isInteger(raw.width)||!Number.isInteger(raw.height)||
    Math.min(raw.width,raw.height)<1||Math.max(raw.width,raw.height)>1024)return null;
 const signature=atob(data[2].slice(0,16));
 if(data[1]==='png' ? !signature.startsWith('\x89PNG\r\n\x1a\n') : !(signature.startsWith('RIFF')&&signature.slice(8)==='WEBP'))return null;
 return {source:raw.source,width:raw.width,height:raw.height,name:typeof raw.name==='string'?raw.name.slice(0,52):'',
  mode:raw.mode==='once'?'once':'repeat',scale:paperNum(raw.scale,10,300,100),
  x:paperNum(raw.x,-100,100,0),y:paperNum(raw.y,-100,100,0),opacity:paperNum(raw.opacity,0,100,100)};
}
const surfaceChoices=[['none','无'],['paper','纸纹'],['fabric','布纹'],['frost','磨砂颗粒'],['glitter','细闪'],['image','自定义图片']];
const surfaceDefault={paper:44,fabric:50,frost:36,glitter:42,image:32};
function normalizePaperSurface(raw){
 if(!raw||!Object.hasOwn(surfaceDefault,raw.mode))return null;
 const strength=Math.round(paperNum(raw.strength,0,100,surfaceDefault[raw.mode]));
 const image=raw.mode==='image'?paperImagePattern(raw.image):null;
 if(raw.mode==='image'&&!image)return null;
 return {mode:raw.mode,strength,...(image?{image:{source:image.source,width:image.width,height:image.height,name:image.name}}:{})};
}
const paperNum=(v,min,max,f)=>typeof v==='number'&&Number.isFinite(v)?Math.max(min,Math.min(max,v)):f;
function paperSkin(raw={}){
 const r=raw&&typeof raw==='object'?raw:{}, n=(key,min,max,f)=>paperNum(r[key],min,max,f), c=(key,f)=>paperTone(r[key],f);
 const shape=r.shape==='scallop'?'round':paperChoice(r.shape,paperShapes,'round');
 const trim=paperTrimShapes.has(shape)?(r.shape==='scallop'?'wave':paperChoice(r.trim,paperTrimsFor(shape),'none')):'none';
 const appearance={},imagePattern=paperImagePattern(r.imagePattern),surfaceTexture=normalizePaperSurface(r.surfaceTexture);
 for(const [k,[min,max,fallback]] of Object.entries(graphicNumbers))
  if(k in r&&k!=='shapeBorderWidth')appearance[k]=n(k,min,k==='shapeRadius'?100:max,fallback);
 for(const [k,options] of Object.entries(graphicChoices))
  if(k!=='shapeBorderStyle'&&options.includes(r[k]))appearance[k]=r[k];
 for(const k of graphicColors)
  if(k!=='shapeBorderColor'&&typeof r[k]==='string'&&/^#[0-9a-f]{6}$/i.test(r[k]))appearance[k]=r[k];
 return {...appearance,...(imagePattern?{imagePattern}:{}),...(surfaceTexture?{surfaceTexture}:{}),shape,trim,fill:c('fill','#ffffff'),radius:n('radius',0,100,15),points:Math.round(n('points',4,14,5)),
  depth:n('depth',35,85,53),petals:Math.round(n('petals',4,12,5)),petalDepth:n('petalDepth',12,48,32),petalTip:r.petalTip==='point'?'point':'round',edgeSize:n('edgeSize',10,60,26),pattern:r.pattern==='image'&&imagePattern?'image':paperChoice(r.pattern,paperPatterns,'none'),
  colors:Array.isArray(r.colors)&&r.colors.length?r.colors.slice(0,5).map(v=>paperTone(v,'#b5c5e3')):['#b5c5e3'],
  size:n('size',12,160,44),gap:n('gap',0,75,0),stretch:n('stretch',45,190,100),tilt:n('tilt',-35,35,0),toneOrder:r.toneOrder==='bands'?'bands':'alternate',
  edge:['none','solid','dash','dot'].includes(r.edge)?r.edge:'solid',edgeColor:c('edgeColor','#c5cbe0'),weight:n('weight',0,24,1),
  stitch:r.stitch===true,stitchColor:c('stitchColor','#ffffff'),stitchWeight:n('stitchWeight',1,6,1),
  lineGrid:['none','horizontal','cross'].includes(r.lineGrid)?r.lineGrid:'none',gridColor:c('gridColor','#d8e2f0'),gridGap:n('gridGap',8,120,24),gridWeight:n('gridWeight',1,6,1),gridOpacity:n('gridOpacity',0,100,100),gridDash:r.gridDash===true,
  mark:paperChoice(r.mark,paperMarks,'none'),markColor:c('markColor','#ffffff'),markSize:n('markSize',3,26,9),
  scatter:r.scatter===true,markGap:n('markGap',22,120,54),seed:Math.round(n('seed',1,999999,1)),
  holes:r.holes===true,holeSize:n('holeSize',1,9,2.5),holeMode:r.holeMode==='edge'?'edge':'inside',
  holeSide:paperChoice(r.holeSide,paperHoleSides,'top')};
}
function paperRecipe(raw){
 const r=raw&&typeof raw==='object'?raw:{};
 return {...paperSkin(r),width:Math.round(paperNum(r.width,90,900,330)),height:Math.round(paperNum(r.height,60,900,220)),
  children:(Array.isArray(r.children)?r.children.slice(0,6):[]).map(item=>{
   const a=item&&typeof item==='object'?item:{}, w=paperNum(a.w,12,90,55), h=paperNum(a.h,12,90,36);
   return {...paperSkin(a),title:typeof a.title==='string'?a.title.trim().slice(0,32):'',w,h,x:paperNum(a.x,0,100-w,(100-w)/2),y:paperNum(a.y,0,100-h,(100-h)/2)};
  })};
}
function paperStar(cx,cy,rx,ry,points=5,depth=.53){
 return Array.from({length:points*2},(_,i)=>{
  const a=i*Math.PI/points-Math.PI/2,b=i%2?depth:1;
  return (i?'L':'M')+(cx+Math.cos(a)*rx*b).toFixed(3)+' '+(cy+Math.sin(a)*ry*b).toFixed(3);
 }).join(' ')+'Z';
}
function paperFlower(cx,cy,rx,ry,s){
 const step=2*Math.PI/s.petals, origin=-Math.PI/2, valley=1-s.petalDepth/100;
 const pt=(angle,r,handle=0)=>(cx+(Math.cos(angle)*r-Math.sin(angle)*handle)*rx).toFixed(3)+' '+(cy+(Math.sin(angle)*r+Math.cos(angle)*handle)*ry).toFixed(3);
 const valleyHandle=step*.11*valley, crestHandle=step*.24;
 let d='M'+pt(origin-step/2,valley);
 for(let i=0;i<s.petals;i++){
  const angle=origin+i*step, left=angle-step/2,right=angle+step/2;
  const shoulder1=s.petalTip==='point'?pt(angle-step*.20,.88):pt(angle,1,-crestHandle);
  const shoulder2=s.petalTip==='point'?pt(angle+step*.20,.88):pt(angle,1,crestHandle);
  d+=' C'+pt(left,valley,valleyHandle)+' '+shoulder1+' '+pt(angle,1)+' C'+shoulder2+' '+pt(right,valley,-valleyHandle)+' '+pt(right,valley);
 }
 return d+'Z';
}
function paperHeart(cx,cy,rx,ry){
 const p=(x,y)=>(cx+x*rx).toFixed(3)+' '+(cy+y*ry).toFixed(3);
 return 'M'+p(0,1)+' C'+p(-.9,.45)+' '+p(-1,.05)+' '+p(-1,-.35)
 +' C'+p(-1,-1.05)+' '+p(-.3,-1.2)+' '+p(0,-.49)+' C'+p(.3,-1.2)+' '+p(1,-1.05)+' '+p(1,-.35)+' C'+p(1,.05)+' '+p(.9,.45)+' '+p(0,1)+'Z';
}
function paperOutline(s,w,h){
 const m=Math.min(s.edge==='none'?1:s.weight/2+1,w*.12,h*.12), a=w-2*m,b=h-2*m;
 const circle=s.shape==='circle',oval=s.shape==='oval'||circle,rx=circle?Math.min(a,b)/2:a/2,ry=circle?rx:b/2;
 const ellipse=(x,y)=>'M'+(w/2-x)+' '+h/2+' A'+x+' '+y+' 0 1 0 '+(w/2+x)+' '+h/2+' A'+x+' '+y+' 0 1 0 '+(w/2-x)+' '+h/2+'Z';
 if(s.shape==='star')return paperStar(w/2,h/2,a/2,b/2,s.points,s.depth/100);
 if(s.shape==='heart')return paperHeart(w/2,h/2,a/2,b/2);
 if(s.shape==='flower')return paperFlower(w/2,h/2,a/2,b/2,s);
 if(s.trim==='cotton-lace'){
  // The cloth meets the inside rail of the approved corner. The original user's
  // rectangle radius is retained in the recipe for the other flower edges.
  const r=Math.max(1,35*cottonLaceScale(w,h)-m),x=m,y=m,X=w-m,Y=h-m;
  return 'M'+(x+r)+' '+y+'H'+(X-r)+'A'+r+' '+r+' 0 0 1 '+X+' '+(y+r)+'V'+(Y-r)+'A'+r+' '+r+' 0 0 1 '+(X-r)+' '+Y+
   'H'+(x+r)+'A'+r+' '+r+' 0 0 1 '+x+' '+(Y-r)+'V'+(y+r)+'A'+r+' '+r+' 0 0 1 '+(x+r)+' '+y+'Z';
 }
 if(s.trim!=='none'){
  const k=Math.min(a*.12,b*.12,s.edgeSize*(s.trim==='wave'?.18:.38),s.trim==='wave'?7:16);
  const p=(x,y)=>x.toFixed(3)+' '+y.toFixed(3);
  if(oval){
   // Sample the plain outline by distance so the repeat stays even on an ellipse.
   const curve=document.createElementNS('http://www.w3.org/2000/svg','path');
   curve.setAttribute('d',ellipse(rx-k,ry-k));
   const len=curve.getTotalLength(),count=Math.max(5,Math.round(len/s.edgeSize)),steps=count*20;
   if(len>0){
    let d='';
    for(let j=0;j<steps;j++){
     const t=j/steps*len,at=curve.getPointAtLength(t),next=curve.getPointAtLength((t+.1)%len);
     const vx=next.x-at.x,vy=next.y-at.y,den=Math.hypot(vx,vy)||1;
     const phase=(j%20)/20,tri=1-Math.abs(2*phase-1);
     const swell=s.trim==='point'?tri:s.trim==='petal'?Math.sin(Math.PI*phase):.5-.5*Math.cos(2*Math.PI*phase);
     let nx=-vy/den,ny=vx/den;
     if(nx*(at.x-w/2)+ny*(at.y-h/2)<0){nx=-nx;ny=-ny}
     d+=(j?' L':'M')+p(at.x+k*swell*nx,at.y+k*swell*ny);
    }
    return d+'Z';
   }
   return ellipse(rx,ry);
  }
  const x=m+k,y=m+k,X=w-m-k,Y=h-m-k;
  const r=Math.min((X-x)/4,(Y-y)/4,s.shapeRadius??(s.shape==='round'?s.radius:2.5));
  const side=(x,y,X,Y)=>{
   const dx=X-x,dy=Y-y,len=Math.hypot(dx,dy),count=Math.max(1,Math.round(len/s.edgeSize)),rise=Math.min(k,len/count*.38);
   const pt=(j,z)=>p(x+dx*j/count+dy/len*z,y+dy*j/count-dx/len*z);
   let d='';
   for(let j=0;j<count;j++){
    if(s.trim==='point')d+=' L'+pt(j+.5,rise)+' L'+pt(j+1,0);
    else if(s.trim==='petal')d+=' C'+pt(j,rise*1.35)+' '+pt(j+1,rise*1.35)+' '+pt(j+1,0);
    else d+=' C'+pt(j+.19,0)+' '+pt(j+.31,rise)+' '+pt(j+.5,rise)+' C'+pt(j+.69,rise)+' '+pt(j+.81,0)+' '+pt(j+1,0);
   }
   return d;
  };
  const d='M'+p(x+r,y)+side(x+r,y,X-r,y)+' Q'+p(X,y)+' '+p(X,y+r)
   +side(X,y+r,X,Y-r)+' Q'+p(X,Y)+' '+p(X-r,Y)
   +side(X-r,Y,x+r,Y)+' Q'+p(x,Y)+' '+p(x,Y-r)
   +side(x,Y-r,x,y+r)+' Q'+p(x,y)+' '+p(x+r,y);
  return d+'Z';
 }
 if(oval)return ellipse(rx,ry);
 const r=Math.min(a/2,b/2,s.shapeRadius??(s.shape==='rect'?0:s.radius)),x=m,y=m,X=w-m,Y=h-m;
 return 'M'+(x+r)+' '+y+' H'+(X-r)+' Q'+X+' '+y+' '+X+' '+(y+r)+' V'+(Y-r)+' Q'+X+' '+Y+' '+(X-r)+' '+Y+' H'+(x+r)+' Q'+x+' '+Y+' '+x+' '+(Y-r)+' V'+(y+r)+' Q'+x+' '+y+' '+(x+r)+' '+y+'Z';
}
function paperMotif(type,x,y,r,color){
 if(type==='star')return '<path d="'+paperStar(x,y,r,r)+'" fill="'+color+'"/>';
 if(type==='heart')return '<path d="'+paperHeart(x,y,r,r)+'" fill="'+color+'"/>';
 if(type==='flower')return '<g fill="'+color+'">'+Array.from({length:5},(_,i)=>'<circle cx="'+(x+Math.cos(i*2*Math.PI/5)*r*.53).toFixed(2)+'" cy="'+(y+Math.sin(i*2*Math.PI/5)*r*.53).toFixed(2)+'" r="'+(r*.47).toFixed(2)+'"/>').join('')+'</g>';
 return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color+'"/>';
}
function paperHoleCenters(s,w,h,d){
 if(s.holeMode!=='edge'){
  const count=Math.max(1,Math.round(w/27)),y=Math.min(h*.2,(s.trim!=='none'?s.edgeSize*.30:0)+14);
  return Array.from({length:count},(_,i)=>[w*(i+.5)/count,y]);
 }
 // Scan across the actual SVG outline, including curved and scalloped edges.
 const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d',d);
 const length=path.getTotalLength(),segments=Math.max(1,Math.ceil(length/1.25));
 const horizontal=s.holeSide==='top'||s.holeSide==='bottom',fromStart=s.holeSide==='top'||s.holeSide==='left';
 const points=Array.from({length:segments+1},(_,i)=>{
  const {x,y}=path.getPointAtLength(i/segments*length);
  return horizontal?[x,y]:[y,x];
 });
 const start=Math.min(...points.map(([u])=>u)),end=Math.max(...points.map(([u])=>u)),span=end-start;
 const count=Math.min(Math.max(1,Math.round(span/27)),Math.max(1,Math.floor(span/(s.holeSize*2+4))));
 const centers=[];
 for(let i=0;i<count;i++){
  const u=start+span*(i+.5)/count;
  let hit=fromStart?Infinity:-Infinity;
  for(let j=1;j<points.length;j++){
   const [a,A]=points[j-1],[b,B]=points[j];
   if(a===b||u<Math.min(a,b)||u>Math.max(a,b))continue;
   const v=A+(B-A)*(u-a)/(b-a);
   hit=fromStart?Math.min(hit,v):Math.max(hit,v);
  }
  if(Number.isFinite(hit))centers.push(horizontal?[u,hit]:[hit,u]);
 }
 return centers;
}
function paperShadowEnabled(s){return ['left','right','down','around','custom'].includes(s.shapeShadow)&&(s.shapeShadowOpacity??20)>0}
function paperArtworkFrame(s){
 const shadow=paperShadowEnabled(s)?Math.max(Math.abs(s.shapeShadowX??0),Math.abs(s.shapeShadowY??4))+(s.shapeShadowBlur??12)*1.5+(s.edge==='none'?0:s.weight/2):0;
 const lace=s.trim==='cotton-lace'?48*cottonLaceScale(s.width,s.height):0;
 const pad=Math.ceil(shadow+lace);
 return {pad,width:s.width+2*pad,height:s.height+2*pad};
}
// Corners are always sampled at one uniform scale. Straight scallops repeat from
// matched cuts of the same PNG and fit by whole repeats, not by stretching a side.
function paperCottonLace(w,h,id,defs){
 const scale=cottonLaceScale(w,h), pad=48*scale, W=w+2*pad,H=h+2*pad;
 const ref=' href="#cotton-lace-asset"';
 if(Math.abs(w-1084*scale)<.6&&Math.abs(h-634*scale)<.6)
  return '<use'+ref+' transform="translate('+(-pad)+' '+(-pad)+') scale('+scale+')"/>';
 const crop=(x,y,a,b,L,T,A,B)=>'<svg x="'+L+'" y="'+T+'" width="'+A+'" height="'+B+'" viewBox="'+[x,y,a,b].join(' ')+'" preserveAspectRatio="none" overflow="hidden"><use'+ref+'/></svg>';
 const i=97,j=98, iw=i*scale,jh=j*scale,l=-pad,t=-pad,r=l+W-iw,b=t+H-jh;
 const horizontal=W-2*iw, vertical=H-2*jh;
 const edge=(suffix,x,y,a,c,L,T,A,B,repeatX)=>{
  const n=Math.max(1,Math.round((repeatX?A:B)/(scale*(repeatX?a:c))));
  const pw=repeatX?A/n:A,ph=repeatX?B:B/n,key=id+'cotton'+suffix;
  defs.push('<pattern id="'+key+'" x="'+L+'" y="'+T+'" width="'+pw+'" height="'+ph+'" patternUnits="userSpaceOnUse" patternContentUnits="userSpaceOnUse">'
   +crop(x,y,a,c,0,0,pw,ph)+'</pattern>');
  return '<rect x="'+L+'" y="'+T+'" width="'+A+'" height="'+B+'" fill="url(#'+key+')"/>';
 };
 return edge('top',i,0,31,j,l+iw,t,horizontal,jh,true)+edge('bottom',i,730-j,31,j,l+iw,b,horizontal,jh,true)
  +edge('left',0,j,i,31,l,t+jh,iw,vertical,false)+edge('right',1180-i,j,i,31,r,t+jh,iw,vertical,false)
  +crop(0,0,i,j,l,t,iw,jh)+crop(1180-i,0,i,j,r,t,iw,jh)
  +crop(0,730-j,i,j,l,b,iw,jh)+crop(1180-i,730-j,i,j,r,b,iw,jh);
}
function paperSvg(raw){
 const recipe=paperRecipe(raw), defs=[];
 if([recipe,...recipe.children].some(s=>s.trim==='cotton-lace'))
  defs.push('<image id="cotton-lace-asset" href="'+graphicCottonLaceSource+'" width="1180" height="730"/>');
 const path=(d,props)=>'<path d="'+d+'" '+props+'/>';
 function card(s,w,h,id,children=''){
  const d=paperOutline(s,w,h), dots=[];
  if(s.holes){
   for(const [x,y] of paperHoleCenters(s,w,h,d)){
    const r=s.holeSize;
    dots.push('M'+(x-r)+' '+y+' a'+r+' '+r+' 0 1 0 '+(2*r)+' 0 a'+r+' '+r+' 0 1 0 '+(-2*r)+' 0Z');
   }
  }
  defs.push('<clipPath id="'+id+'">'+path(d,'')+'</clipPath>');
  if(dots.length){
   defs.push('<mask id="'+id+'h" maskUnits="userSpaceOnUse" x="0" y="0" width="'+w+'" height="'+h+'"><rect width="'+w+'" height="'+h+'" fill="white"/>'+path(dots.join(' '),'fill="black"')+'</mask>');
  }
  let fillTone=s.fill;
  if(s.shapeFill==='gradient'){
   const angle=(s.shapeGradientAngle??135)*Math.PI/180,dx=Math.sin(angle),dy=-Math.cos(angle);
   const span=(Math.abs(dx)*w+Math.abs(dy)*h)/2;
   defs.push('<linearGradient id="'+id+'f" gradientUnits="userSpaceOnUse" x1="'+(w/2-span*dx)+'" y1="'+(h/2-span*dy)
    +'" x2="'+(w/2+span*dx)+'" y2="'+(h/2+span*dy)+'"><stop stop-color="'+s.fill+'"/><stop offset="1" stop-color="'+(s.shapeGradientEnd||'#fffdfa')+'"/></linearGradient>');
   fillTone='url(#'+id+'f)';
  }
  let content=s.shapeFill==='none'?'':path(d,'fill="'+fillTone+'"'+(s.shapeFillOpacity==null?'':' fill-opacity="'+s.shapeFillOpacity/100+'"'));
  const custom=s.pattern==='image'?s.imagePattern:null;
  const builtin=s.pattern!=='none'&&!custom;
  if(custom&&custom.opacity>0){
   const ratio=custom.scale/100*(custom.mode==='once'?Math.max(w/custom.width,h/custom.height):
    .24*Math.min(w,h)/Math.max(custom.width,custom.height));
   const iw=Math.max(1,custom.width*ratio),ih=Math.max(1,custom.height*ratio);
   const x=w*(.5+custom.x/100)-iw/2,y=h*(.5+custom.y/100)-ih/2;
   const image='<image href="'+custom.source+'" width="'+iw+'" height="'+ih+'"';
   if(custom.mode==='repeat'){
    defs.push('<pattern id="'+id+'i" x="'+x+'" y="'+y+'" width="'+iw+'" height="'+ih+'" patternUnits="userSpaceOnUse">'+image+'/></pattern>');
    content+='<rect width="'+w+'" height="'+h+'" fill="url(#'+id+'i)" opacity="'+custom.opacity/100+'"/>';
   }else content+=image+' x="'+x+'" y="'+y+'" opacity="'+custom.opacity/100+'"/>';
  }
  if(s.pattern==='gingham'){
   const a=s.size,b=s.size*s.stretch/100,gap=Math.min(a,b)*s.gap/150;
   const span=a+gap,rise=b+gap,band=Math.min(a,b)*.5,ink=s.colors[0];
   // Real crossed translucent bands: neither cell parity nor a pre-filled checker.
   // Changing stretch changes their pitch; both bands keep the same physical width.
   const strips='<rect width="'+band+'" height="'+rise+'" fill="'+ink+'" fill-opacity=".46"/>'+
    '<rect width="'+span+'" height="'+band+'" fill="'+ink+'" fill-opacity=".46"/>';
   const sewn=s.stitch?path('M'+.16*span+' '+.16*rise+' L'+.84*span+' '+.84*rise+' M'+.16*span+' '+.84*rise+' L'+.84*span+' '+.16*rise,
    'fill="none" stroke="'+s.stitchColor+'" stroke-width="'+s.stitchWeight+'" stroke-linecap="round" stroke-dasharray="4 5"'):'';
   defs.push('<pattern id="'+id+'p" width="'+span+'" height="'+rise+'" patternUnits="userSpaceOnUse" patternTransform="skewX('+s.tilt+')">'+strips+sewn+'</pattern>');
   content+='<rect width="'+w+'" height="'+h+'" fill="url(#'+id+'p)"/>';
  }else if(builtin){
   const a=s.size,b=s.size*s.stretch/100,c=Math.min(a,b)*s.gap/150, span=a+c, rise=b+c,N=s.colors.length,period=N%2?N*2:N;
   let fill='',stitches='';
   const color=(i,j)=>s.colors[(s.toneOrder==='bands'?j:i+j)%N];
   for(let j=0;j<period;j++)for(let i=0;i<period;i++){
    const x=i*span,y=j*rise,k=color(i,j);
    if(s.pattern==='diamond'){
     fill+=path('M'+(x+a/2)+' '+y+' L'+(x+a)+' '+(y+b/2)+' '+(x+a/2)+' '+(y+b)+' '+x+' '+(y+b/2)+'Z','fill="'+k+'"');
     if(c===0){
      const k2=color(i+1,j);
      if((s.shapeFill==null||s.shapeFill==='solid')&&(s.shapeFillOpacity??100)===100)
       fill+=path('M'+x+' '+y+' H'+(x+a/2)+' L'+x+' '+(y+b/2)+'Z','fill="'+s.fill+'" fill-opacity="'+(s.shapeFillOpacity??100)/100+'"');
      fill+=path('M'+(x+a)+' '+y+' V'+(y+b/2)+' L'+(x+a/2)+' '+y+'Z M'+x+' '+(y+b/2)+' L'+(x+a/2)+' '+(y+b)+' H'+x+'Z','fill="'+k2+'" fill-opacity=".27"');
      fill+=path('M'+(x+a)+' '+(y+b/2)+' V'+(y+b)+' H'+(x+a/2)+'Z','fill="'+s.fill+'"');
     }
    }else if(s.pattern==='stripe'){
     fill+='<rect x="'+x+'" y="'+y+'" width="'+(a*.48)+'" height="'+rise+'" fill="'+color(i,0)+'"/>';
    }else if(s.pattern==='check'){
     if((i+j)%2===0||N>1)fill+='<rect x="'+x+'" y="'+y+'" width="'+a+'" height="'+b+'" fill="'+k+'"/>';
    }else fill+=paperMotif(s.pattern,x+a/2,y+b/2,Math.min(a,b)*(s.pattern==='dot'?.16:.28),k);
    if(s.stitch)stitches+=path('M'+(x+a*.15)+' '+(y+b*.15)+' L'+(x+a*.85)+' '+(y+b*.85)+' M'+(x+a*.85)+' '+(y+b*.15)+' L'+(x+a*.15)+' '+(y+b*.85),'');
   }
   defs.push('<pattern id="'+id+'p" width="'+span*period+'" height="'+rise*period+'" patternUnits="userSpaceOnUse" patternTransform="skewX('+s.tilt+')">'+fill
    +(stitches?'<g fill="none" stroke="'+s.stitchColor+'" stroke-width="'+s.stitchWeight+'" stroke-linecap="round" stroke-dasharray="4 5" vector-effect="non-scaling-stroke">'+stitches+'</g>':'')+'</pattern>');
   content+='<rect width="'+w+'" height="'+h+'" fill="url(#'+id+'p)"/>';
  }
  const texture=paperSurfaceSvg?.(s.surfaceTexture,w,h,id+'t',s.shapeFill==='none'?null:s.fill);
  if(texture){defs.push(texture.definition);content+=texture.paint;}
  if(s.lineGrid!=='none'){
   const gap=s.gridGap,line='M0 '+gap/2+' H'+gap+(s.lineGrid==='cross'?' M'+gap/2+' 0 V'+gap:'');
   defs.push('<pattern id="'+id+'g" width="'+gap+'" height="'+gap+'" patternUnits="userSpaceOnUse">'+path(line,'fill="none" stroke="'+s.gridColor+'" stroke-width="'+s.gridWeight+'"'+(s.gridDash?' stroke-dasharray="4 3"':''))+'</pattern>');
   content+='<rect width="'+w+'" height="'+h+'" fill="url(#'+id+'g)" opacity="'+s.gridOpacity/100+'"/>';
  }
  if(s.mark!=='none'){
   const marks=[], sp=!builtin?s.markGap:(s.size+Math.min(s.size,s.size*s.stretch/100)*s.gap/150)*Math.max(1,Math.round(s.markGap/s.size));
   const sy=!builtin?sp:(s.size*s.stretch/100+Math.min(s.size,s.size*s.stretch/100)*s.gap/150)*Math.max(1,Math.round(s.markGap/s.size));
   const skew=!builtin?0:Math.tan(s.tilt*Math.PI/180);
   const random=(i,j,salt)=>{const x=Math.sin(i*131.71+j*73.91+s.seed*17.17+salt*113.13)*43758.5453;return x-Math.floor(x)};
   for(let j=0;j<Math.ceil(h/sy);j++)for(let i=-Math.ceil(Math.abs(skew)*h/sp)-1;i<Math.ceil((w+Math.abs(skew)*h)/sp)+1;i++){
    const x=(i+(s.scatter?.2+random(i,j,1)*.6:.5))*sp,y=(j+(s.scatter?.2+random(i,j,2)*.6:.5))*sy;
    if(x+y*skew>=0&&x+y*skew<=w)marks.push(paperMotif(s.mark,+(x+y*skew).toFixed(2),+y.toFixed(2),s.markSize/2,s.markColor));
   }
   content+=marks.join('');
  }
  let edge='';
  if(s.edge!=='none'&&s.weight>0)edge=path(d,'fill="none" stroke="'+s.edgeColor+'" stroke-width="'+s.weight+'" stroke-linejoin="round" stroke-linecap="round"'+(s.edge==='dash'?' stroke-dasharray="7 5"':s.edge==='dot'?' stroke-dasharray="1 5"':''));
  // Punching the paper removes only this piece. Its parent still shows through.
  let sheet='<g'+(dots.length?' mask="url(#'+id+'h)"':'')+'><g clip-path="url(#'+id+')">'+content+'</g>'+edge+'</g>';
  if(s.trim==='cotton-lace')sheet+=paperCottonLace(w,h,id,defs);
  if(paperShadowEnabled(s)){
   const blur=(s.shapeShadowBlur??12)/2,x=s.shapeShadowX??0,y=s.shapeShadowY??4;
   const pad=Math.ceil(Math.max(Math.abs(x),Math.abs(y))+3*blur+s.weight+(s.trim==='cotton-lace'?48*cottonLaceScale(w,h):0));
   defs.push('<filter id="'+id+'s" filterUnits="userSpaceOnUse" x="'+(-pad)+'" y="'+(-pad)+'" width="'+(w+2*pad)+'" height="'+(h+2*pad)
    +'" color-interpolation-filters="sRGB"><feDropShadow dx="'+x+'" dy="'+y+'" stdDeviation="'+blur+'" flood-color="'+(s.shapeShadowColor||'#242233')
    +'" flood-opacity="'+(s.shapeShadowOpacity??20)/100+'"/></filter>');
   sheet='<g filter="url(#'+id+'s)">'+sheet+'</g>';
  }
  return '<g'+(s.shapeOpacity==null?'':' opacity="'+s.shapeOpacity/100+'"')+'>'+sheet+'<g clip-path="url(#'+id+')">'+children+'</g></g>';
 }
 const {width:w,height:h}=recipe;
 const children=recipe.children.map((s,i)=>'<g transform="translate('+w*s.x/100+' '+h*s.y/100+')">'+card(s,w*s.w/100,h*s.h/100,'c'+i)+'</g>').join('');
 const art=card(recipe,w,h,'base',children);
 const {pad,width,height}=paperArtworkFrame(recipe);
 return inlineSvg((-pad)+' '+(-pad)+' '+width+' '+height,'<defs>'+defs.join('')+'</defs>'+art);
}
const paperDialog=$('paperStudio');
let paperDraft=null,paperAssetId='',paperActive=-1,paperDrag=null,paperInitial='';
let paperPast=[],paperFuture=[],paperHistoryControl=null,paperPendingNumber=null;
let paperPatternUpload=null,paperPatternBusy=false,paperSurfaceSvg=null;
// Keep encoded texture bytes by string reference, not copied to each undo snapshot.
const paperSnapshot=()=>{
 const images=[];
 const value=JSON.stringify(paperDraft,(key,item)=>{
  if(!['imagePattern','image'].includes(key)||!item?.source)return item;
  const {source,...fields}=item;
  const index=images.indexOf(source);
  return {...fields,source:index<0?images.push(source)-1:index};
 });
 return {value,images,active:paperActive};
};
function syncPaperHistory(){
 $('paperUndo').disabled=!paperPast.length;
 $('paperRedo').disabled=!paperFuture.length;
}
function resetPaperHistory(){
 paperPast=[];paperFuture=[];paperHistoryControl=null;paperPendingNumber=null;paperDrag=null;syncPaperHistory();
}
function recordPaperEdit(before,control=null){
 const after=paperSnapshot();
 if(before.value===after.value&&before.images.length===after.images.length&&before.images.every((s,i)=>s===after.images[i]))return;
 if(!control||paperHistoryControl!==control){
  paperPast.push(before);
  if(paperPast.length>30)paperPast.shift();
 }
 paperFuture=[];paperHistoryControl=control;syncPaperHistory();
}
function editPaper(change,control=null){
 const before=paperSnapshot();
 change();recordPaperEdit(before,control);
}
function restorePaperHistory(entry){
 paperDraft=JSON.parse(entry.value,(key,item)=>['imagePattern','image'].includes(key)&&Number.isInteger(item?.source)?
  {...item,source:entry.images[item.source]}:item);paperActive=entry.active;
 drawPaperControls();
}
function changePaperHistory(redo=false){
 if(paperDrag)return;
 const entries=redo?paperFuture:paperPast,other=redo?paperPast:paperFuture;
 if(!entries.length)return;
 const focus=document.activeElement, label=$('paperTools').contains(focus)?focus.getAttribute('aria-label'):'';
 const buttonId=redo?'paperRedo':'paperUndo',fallbackId=redo?'paperUndo':'paperRedo';
 other.push(paperSnapshot());paperHistoryControl=null;paperPendingNumber=null;
 restorePaperHistory(entries.pop());syncPaperHistory();
 $('paperHelp').textContent=redo?'已重做。':'已撤销。';
 if(label){
  const control=[...$('paperTools').querySelectorAll('[aria-label]')].find(el=>el.getAttribute('aria-label')===label&&el.getClientRects().length);
  (control||($('paperUndo').disabled?$('paperRedo'):$('paperUndo'))).focus({preventScroll:true});
 }else if(focus?.id===buttonId&&$(buttonId).disabled)$(fallbackId).focus({preventScroll:true});
}
$('paperUndo').onclick=()=>changePaperHistory();
$('paperRedo').onclick=()=>changePaperHistory(true);
paperDialog.addEventListener('input',ev=>{
 if(ev.target.matches('input[type=number]'))paperPendingNumber=ev.target;
});
for(const type of ['change','focusout'])paperDialog.addEventListener(type,ev=>{
 if(ev.target===paperPendingNumber)paperPendingNumber=null;
 if(ev.target===paperHistoryControl)paperHistoryControl=null;
});
document.addEventListener('keydown',ev=>{
 if(!paperDialog.open||document.querySelector(':modal')||ev.isComposing||ev.defaultPrevented)return;
 if(ev.key==='Escape'&&paperDrag){
  ev.preventDefault();ev.stopPropagation();finishPaperDrag(paperDrag.id,true);return;
 }
 if(!(ev.ctrlKey||ev.metaKey)||ev.altKey)return;
 const key=ev.key.toLowerCase();
 if((key!=='z'&&key!=='y')||ev.target===paperPendingNumber)return;
 ev.preventDefault();ev.stopPropagation();
 changePaperHistory(key==='y'||ev.shiftKey);
},true);
function finishPaperDrag(pointer,cancel=false){
 if(paperDrag?.id!==pointer)return;
 const drag=paperDrag;paperDrag=null;
 if(cancel)restorePaperHistory(drag.before);
 else recordPaperEdit(drag.before);
}
function newPaperSample(){
 return paperRecipe({pattern:'diamond',fill:'#fcfbf8',colors:['#c2d2e8','#8eaad0','#adc3e1'],toneOrder:'bands',size:32,shape:'round',trim:'wave',edge:'dash',edgeColor:'#8ca6cb',edgeSize:24,stitch:true,mark:'star',markSize:6,markGap:91,scatter:true,children:[{title:'正文小卡',x:12,y:24,w:76,h:52,shape:'round',fill:'#fffdfa',edge:'dot',edgeColor:'#9aafd0',radius:16}]});
}
function newFlowerSample(){
 return paperRecipe({width:224,height:224,shape:'flower',petals:5,petalDepth:36,fill:'#f9d9c5',edge:'solid',edgeColor:'#dba88c',pattern:'dot',colors:['#fff6eb'],size:25,children:[{title:'花心',x:38,y:38,w:24,h:24,shape:'oval',fill:'#f9edbd',edge:'dot',edgeColor:'#c6a872'}]});
}
function renderPaperPreview(){
 if(!paperDraft)return;
 const view=$('paperView'),pane=$('paperPreview'),art=$('paperArtwork'),w=paperDraft.width,h=paperDraft.height;
 pane.toggleAttribute('data-cotton-lace',[paperDraft,...paperDraft.children].some(s=>s.trim==='cotton-lace'&&cottonLaceShapes.has(s.shape)));
 const frame=paperArtworkFrame(paperDraft);
 const scale=Math.min(desktopStudioMedia.matches?Infinity:1.55,Math.max(1,pane.clientWidth-46)/frame.width,Math.max(1,pane.clientHeight-46)/frame.height);
 view.style.width=w*scale+'px';view.style.height=h*scale+'px';
 Object.assign(art.style,{left:-frame.pad*scale+'px',top:-frame.pad*scale+'px',width:frame.width*scale+'px',height:frame.height*scale+'px'});
 const src=paperSvg(paperDraft);if(art.getAttribute('src')!==src)art.src=src;
 const targets=$('paperTargets');
 if(targets.children.length!==paperDraft.children.length){
  targets.replaceChildren(...paperDraft.children.map((_,i)=>{
   const node=mk('button');node.type='button';node.className='paper-target';
   node.onclick=()=>{if(paperActive!==i){paperActive=i;drawPaperControls()}};
   node.onpointerdown=ev=>{
    if(ev.button!==0||paperDrag)return;
    const a=paperDraft.children[i];paperHistoryControl=null;
    paperDrag={id:ev.pointerId,i,x:a.x,y:a.y,px:ev.clientX,py:ev.clientY,before:paperSnapshot()};
    node.setPointerCapture(ev.pointerId);if(paperActive!==i){paperActive=i;drawPaperControls()}
   };
   node.onpointermove=ev=>{
    if(paperDrag?.id!==ev.pointerId)return;
    const b=paperDrag,a=paperDraft.children[b.i];
    a.x=paperNum(b.x+(ev.clientX-b.px)*100/view.clientWidth,0,100-a.w,b.x);
    a.y=paperNum(b.y+(ev.clientY-b.py)*100/view.clientHeight,0,100-a.h,b.y);
    for(const [label,value] of [['离左边 %',a.x],['离顶部 %',a.y]]){const c=$('paperTools').querySelector('[aria-label="'+label+'"]');if(c)c.value=value.toFixed(1)}
    renderPaperPreview();
   };
   node.onpointerup=ev=>finishPaperDrag(ev.pointerId);
   node.onpointercancel=node.onlostpointercapture=ev=>finishPaperDrag(ev.pointerId,true);
   return node;
  }));
 }
 paperDraft.children.forEach((a,i)=>{
  const t=targets.children[i];Object.assign(t.style,{left:a.x+'%',top:a.y+'%',width:a.w+'%',height:a.h+'%'});
  t.setAttribute('aria-label','选择'+(a.title||'小卡 '+(i+1)));t.setAttribute('aria-pressed',String(i===paperActive));
 });
}
new ResizeObserver(()=>{if(paperDialog.open)renderPaperPreview()}).observe($('paperPreview'));
function drawPaperControls(){
 const tray=$('paperTools'),parts=$('paperParts'),root=paperActive<0,s=root?paperDraft:paperDraft.children[paperActive];
 if(!s)return;
 const scroll=tray.scrollTop;
 tray.replaceChildren();
 parts.replaceChildren(...['主卡片',...paperDraft.children.map((a,i)=>a.title||'小卡 '+(i+1))].map((name,i)=>{
  const n=button(name,()=>{paperActive=i-1;drawPaperControls()});n.className='paper-layer';n.setAttribute('aria-pressed',String(paperActive===i-1));return n;
 }));
 const current=parts.querySelector('[aria-pressed=true]');
 if(current && parts.scrollWidth>parts.clientWidth)parts.scrollLeft=current.offsetLeft-(parts.clientWidth-current.offsetWidth)/2;
 $('paperAdd').disabled=paperDraft.children.length>=6;
 const section=(name,key,parent=tray)=>{
  const node=mk('div');node.className='paper-detail';node.dataset.detail=key;
  node.append(mk('h3',name));parent.append(node);return node;
 };
 const columns=(target,cls='paper-columns')=>{const div=mk('div');div.className=cls;target.append(div);return div};
 const field=(node, label, obj, key, spec={})=>{
  const area=mk('label'), text=mk('span',label);area.className='paper-field';
  const options=spec.options,isSwitch=spec.type==='switch',control=mk(options?'select':'input');
  if(options)optionList(control,options,obj[key]);else{
   control.type=isSwitch?'checkbox':spec.type||'range';
   for(const k of ['min','max','step','maxLength'])if(spec[k]!=null)control[k]=spec[k];
   control.value=obj[key];if(control.type==='checkbox')control.checked=obj[key];
  }
  control.setAttribute('aria-label',label);
  const isRange=control.type==='range',out=isRange?mk('output',String(obj[key])):null;
  if(out){out.setAttribute('aria-hidden','true');text.append(out)}
  area.append(text);
  if(isSwitch)attachStudioSwitch(area,control,label);else area.append(control);
  node.append(area);
  if(isRange||control.type==='number')paperFieldUnit(text,control,label,out);
  const update=()=>{
   if(control.type==='number'&&control.value==='')return;
   const numeric=['range','number'].includes(control.type);
   let v=control.type==='checkbox'?control.checked:numeric?control.valueAsNumber:control.value;
   if(numeric){v=paperNum(v,Number(control.min),Number(control.max),obj[key]);if(control.type==='number'&&control.value!==String(v))control.value=v}
   const continuous=['range','text','color'].includes(control.type);
   editPaper(()=>{
    obj[key]=v;
    if(out)out.value=v;
    spec.after?.();
   },continuous?control:null);
   if(spec.redraw){const id=label;drawPaperControls();[...tray.querySelectorAll('[aria-label]')].find(x=>x.getAttribute('aria-label')===id)?.focus({preventScroll:true})}
   else renderPaperPreview();
  };
  if(control.type==='range'){
   const end=()=>{if(paperHistoryControl===control)paperHistoryControl=null};
   control.addEventListener('pointerdown',end);
   control.addEventListener('pointercancel',end);
   control.addEventListener('keyup',end);
  }
  if(options||['checkbox','number'].includes(control.type))control.onchange=update;else control.oninput=update;
  return control;
 };
 const range=(node,label,key,min,max)=>field(node,label,s,key,{min,max});
 const color=(node,label,key)=>field(node,label,s,key,{type:'color'});
 const choose=(node,label,key,options)=>field(node,label,s,key,{options,redraw:true});
 const basics=mk('div');basics.className='paper-basics';
 basics.append(mk('h3',root?'主卡片设置':'小卡设置'));tray.append(basics);
 const jump=button('背景底纹',focusPaperPattern);
 jump.className='paper-pattern-jump';
 basics.firstChild.append(jump);
 if(root){
  field(basics,'素材名称',paperDraft,'name',{type:'text',maxLength:48});
  const size=columns(basics);
  field(size,'宽度 px',s,'width',{type:'number',min:90,max:900});
  field(size,'高度 px',s,'height',{type:'number',min:60,max:900});
 }else{
  field(basics,'小卡名称',s,'title',{type:'text',maxLength:32,after:()=>{parts.children[paperActive+1].textContent=s.title||'小卡 '+(paperActive+1)}});
  const size=columns(basics);
  for(const [label,key,axis] of [['相对宽度 %','w','x'],['相对高度 %','h','y']])
   field(size,label,s,key,{type:'number',min:12,max:90,after:()=>{s[axis]=Math.min(s[axis],100-s[key]);const c=tray.querySelector('[aria-label="'+(axis==='x'?'离左边 %':'离顶部 %')+'"]');if(c){c.max=100-s[key];c.value=s[axis]}}});
  const position=columns(basics);
  field(position,'离左边 %',s,'x',{type:'number',min:0,max:100-s.w,step:'any'});
  field(position,'离顶部 %',s,'y',{type:'number',min:0,max:100-s.h,step:'any'});
  const actions=mk('div');actions.className='row';
  actions.append(button('移除小卡',()=>{editPaper(()=>{paperDraft.children.splice(paperActive,1);paperActive=-1});drawPaperControls()}));basics.append(actions);
 }
 const outline=section('卡片形状','outline');
 field(outline,'形状',s,'shape',{options:paperShapes,redraw:true,after:()=>{
  if(s.trim==='cotton-lace'&&!cottonLaceShapes.has(s.shape))s.trim='none';
  if(s.shape==='rect')s.shapeRadius=0;
  if(s.shape==='round'&&s.shapeRadius===0)s.shapeRadius=15;
 }});
 if(s.shape==='star'){range(outline,'尖角数量','points',4,14);range(outline,'尖角深浅','depth',35,85)}
 if(s.shape==='flower'){
  choose(outline,'花瓣形状','petalTip',[['round','圆花瓣'],['point','尖花瓣']]);
  range(outline,'花瓣数量','petals',4,12);range(outline,'瓣间凹口深浅','petalDepth',12,48);
 }
 if(paperTrimShapes.has(s.shape)){
  choose(outline,'花边','trim',paperTrimsFor(s.shape));
  if(s.trim!=='none'&&s.trim!=='cotton-lace')range(outline,'花边单瓣宽度','edgeSize',10,60);
 }
 const look=section('图形外观','graphic-look');
 const cssEdge={none:'none',solid:'solid',dash:'dashed',dot:'dotted'};
 const svgEdge={none:'none',solid:'solid',dashed:'dash',dotted:'dot'};
 const appearance={...s,color:s.fill,shapeBorderStyle:cssEdge[s.edge],shapeBorderWidth:s.weight,shapeBorderColor:s.edgeColor};
 addGraphicLook(look,appearance,{kind:'shape',corner:s.trim!=='cotton-lace'&&['round','rect'].includes(s.shape)?{fallback:s.shape==='round'?s.radius:s.trim==='none'?0:2.5,bounds:[0,100,15]}:null,
 preview:delta=>{
  if(delta?.color){delta.fill=delta.color;delete delta.color}
  previewStudioPatch(s,delta,renderPaperPreview);
 },write:delta=>{
  editPaper(()=>{
   Object.assign(appearance,delta);
   for(const [key,value] of Object.entries(delta)){
   if(key==='color')s.fill=value;
   else if(key==='shapeBorderStyle')s.edge=svgEdge[value];
   else if(key==='shapeBorderWidth')s.weight=value;
   else if(key==='shapeBorderColor')s.edgeColor=value;
   else s[key]=value;
   }
  });
  renderPaperPreview();
 }});
 const decor=mk('div');decor.className='paper-decoration';decor.append(mk('h3','背景底纹'));tray.append(decor);
 const lines=section('卡片线条','lines',decor);
 choose(lines,'网格线','lineGrid',[['none','无'],['horizontal','横线'],['cross','交叉网格']]);
 lines.append(button('细线网格 10 px',()=>{
  editPaper(()=>Object.assign(s,{lineGrid:'cross',gridGap:10,gridWeight:1,gridDash:false}));
  drawPaperControls();
  tray.querySelector('[aria-label="网格线"]')?.focus({preventScroll:true});
 }));
 if(s.lineGrid!=='none'){color(lines,'网格线颜色','gridColor');range(lines,'网格线间距','gridGap',8,120);range(lines,'网格线粗细','gridWeight',1,6);range(lines,'网格线不透明度 %','gridOpacity',0,100);field(lines,'网格虚线',s,'gridDash',{type:'switch'})}
 const pattern=section('卡面花纹','pattern',decor);
 choose(pattern,'花纹','pattern',s.imagePattern?[...paperPatterns,['image','图片花纹']]:paperPatterns);
 if(paperPatternUpload){
  const actions=mk('div');actions.className='row paper-pattern-actions';
  const upload=button(s.imagePattern?'更换图片':'上传图片',()=>{
   const recipe=paperDraft,slot=paperActive;
   const valid=()=>paperDialog.open&&recipe===paperDraft&&slot===paperActive&&(root?recipe:recipe.children[slot])===s;
   paperPatternUpload(upload,valid,imported=>{
    if(!valid())return false;
    editPaper(()=>{
     s.imagePattern={mode:'repeat',scale:100,x:0,y:0,opacity:100,...s.imagePattern,...imported};
     s.pattern='image';
    });
    return {afterClose(){drawPaperControls();tray.querySelector('[data-paper-pattern-upload]')?.focus({preventScroll:true});}};
   });
  });
  upload.dataset.paperPatternUpload='';
  actions.append(upload);
  if(s.imagePattern)actions.append(button('移除图片',()=>{
   editPaper(()=>{delete s.imagePattern;if(s.pattern==='image')s.pattern='none'});drawPaperControls();
   tray.querySelector('[data-paper-pattern-upload]')?.focus({preventScroll:true});
  }));
  pattern.append(actions);
 }
 if(s.pattern==='image'&&s.imagePattern){
  const image=s.imagePattern,filename=mk('p',image.name||'本地图片'),settings=mk('div');
  filename.className='paper-pattern-name';settings.className='paper-picture-controls';settings.append(filename);pattern.append(settings);
  field(settings,'铺法',image,'mode',{options:[['repeat','重复铺贴'],['once','只铺一次']],redraw:true});
  field(settings,'缩放 %',image,'scale',{min:10,max:300});
  const position=columns(settings);
  field(position,'水平位置 %',image,'x',{min:-100,max:100});
  field(position,'垂直位置 %',image,'y',{min:-100,max:100});
  field(settings,'花纹不透明度 %',image,'opacity',{min:0,max:100});
 }else if(s.pattern!=='none'){
  const inks=columns(pattern,'paper-colors');
  (s.pattern==='gingham'?s.colors.slice(0,1):s.colors).forEach((v,i)=>field(inks,'花纹颜色 '+(i+1),s.colors,i,{type:'color'}));
  if(s.pattern!=='gingham'){
   const actions=mk('div');actions.className='row paper-ink-actions';pattern.append(actions);
   const more=button('＋ 加颜色',()=>{editPaper(()=>s.colors.push(['#b5c5e3','#8eaad0','#d1def2','#adb7d6','#f1dbe6'][s.colors.length]));drawPaperControls()});more.disabled=s.colors.length>=5;actions.append(more);
   if(s.colors.length>1)actions.append(button('移除最后一色',()=>{editPaper(()=>s.colors.pop());drawPaperControls()}));
   if(s.colors.length>1&&s.pattern!=='stripe')choose(pattern,'颜色排列','toneOrder',[['alternate','逐格交替'],['bands','分行排色']]);
  }
  range(pattern,'花纹大小','size',12,160);
  const detail=mk('div');detail.dataset.detail='patternGeometry';detail.append(mk('h4','调整间距与形状'));pattern.append(detail);
  range(detail,'花纹间距','gap',0,75);range(detail,'花纹扁长','stretch',45,190);range(detail,'花纹倾斜角度','tilt',-35,35);
  field(pattern,'交叉缝线',s,'stitch',{type:'switch',redraw:true});
  if(s.stitch){color(pattern,'缝线颜色','stitchColor');range(pattern,'缝线粗细','stitchWeight',1,6)}
 }
 const surface=section('表面纹理','surfaceTexture',decor);
 const surfaceField=mk('label'),surfaceSelect=mk('select'),surfaceCaption=mk('span','纹理');
 surfaceField.className='paper-field';
 surfaceField.append(surfaceCaption,surfaceSelect);
 surface.append(surfaceField);
 optionList(surfaceSelect,surfaceChoices,s.surfaceTexture?.mode??'none');
 const updateTexture=(next,focus)=>{
  editPaper(()=>{if(next)s.surfaceTexture=next;else delete s.surfaceTexture;});
  drawPaperControls();
  tray.querySelector('[data-detail=surfaceTexture] '+focus)?.focus({preventScroll:true});
 };
 const selectTextureImage=trigger=>{
  const recipe=paperDraft,slot=paperActive;
  const valid=()=>paperDialog.open&&recipe===paperDraft&&slot===paperActive&&(root?recipe:recipe.children[slot])===s;
  paperPatternUpload?.(trigger,valid,imported=>{
   if(!valid())return false;
   const strength=s.surfaceTexture?.mode==='image'?s.surfaceTexture.strength:surfaceDefault.image;
   return {afterClose(){
    if(valid())updateTexture(normalizePaperSurface({mode:'image',strength,image:imported}),'select');
   }};
  },'表面纹理');
 };
 surfaceSelect.onchange=()=>{
  const value=surfaceSelect.value;
  if(value==='image'){
   surfaceSelect.value=s.surfaceTexture?.mode??'none';
   selectTextureImage(surfaceSelect);
  }else updateTexture(value==='none'?null:{mode:value,strength:s.surfaceTexture?.strength??surfaceDefault[value]},'select');
 };
 if(s.surfaceTexture){
  if(s.surfaceTexture.mode==='image'){
   const row=mk('div'),name=mk('p',s.surfaceTexture.image.name||'图片纹理');
   row.className='row paper-pattern-actions';
   name.className='paper-pattern-name';
   const replace=button('更换图片',()=>selectTextureImage(replace));
   row.append(replace);surface.append(row,name);
  }
  field(surface,'深浅',s.surfaceTexture,'strength',{min:0,max:100});
 }
 const extra=section('点缀与打孔','extra');
 choose(extra,'铺小图案','mark',paperMarks);
 if(s.mark!=='none'){
  color(extra,'小图案颜色','markColor');range(extra,'小图案大小','markSize',3,26);range(extra,'小图案间距','markGap',22,120);
  field(extra,'随机散开',s,'scatter',{type:'switch',redraw:true});
  if(s.scatter)extra.append(button('重新排列',()=>{editPaper(()=>{s.seed=1+Math.floor(Math.random()*999998)});renderPaperPreview()}));
 }
 field(extra,'打孔',s,'holes',{type:'switch',redraw:true});
 if(s.holes){
  choose(extra,'打孔位置','holeMode',[['inside','顶部内侧'],['edge','沿边开缺口']]);
  if(s.holeMode==='edge')choose(extra,'选择边缘','holeSide',paperHoleSides);
  range(extra,'孔的大小','holeSize',1,9);
  const hint=mk('p','孔是透明的，会露出卡片下面的内容。');hint.className='hint';extra.append(hint);
 }
 tray.scrollTop=scroll;renderPaperPreview();
}
function focusPaperPattern(){
 const tray=$('paperTools'),decor=tray.querySelector('.paper-decoration');
 tray.scrollTop+=decor.getBoundingClientRect().top-tray.getBoundingClientRect().top-8;
 decor.querySelector('select').focus({preventScroll:true});
}
function createPaperMaterial(){
 const name=paperDraft.name.trim().slice(0,48)||'新卡片',paper=paperRecipe(paperDraft),src=paperSvg(paper);
 const {width,height}=paperArtworkFrame(paper);
 return {id:paperAssetId||'a'+uid(),name,paper,src,width,height,libraryKind:'image'};
}
for(const [id,name,build] of [['paperPreset','蓝印信笺',newPaperSample],['paperFlowerPreset','杏粉花片',newFlowerSample]])$(id).onclick=()=>{
 if(JSON.stringify(paperDraft)!==paperInitial&&!window.confirm('用「'+name+'」替换当前卡片草稿？'))return;
 editPaper(()=>{paperDraft={...build(),name};paperActive=-1});
 if(typeof butterflyLesson!=='undefined'&&butterflyLesson?.isGuidedPaperPreset(id))paperInitial=JSON.stringify(paperDraft);
 drawPaperControls();$('paperTools').scrollTop=0;
};
$('paperAdd').onclick=()=>{
 if(paperDraft.children.length>=6)return;
 const n=paperDraft.children.length;
 editPaper(()=>{
  paperDraft.children.push({...paperSkin(),title:'小卡 '+(n+1),x:23+n*3,y:33+n*2,w:54,h:33});
  paperActive=n;
 });drawPaperControls();
};
