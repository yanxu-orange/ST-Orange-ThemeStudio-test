import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {createQuickWallpaper,normalizeQuickWallpaper,quickWallpaperSelection,tavernBackgroundPath} from '../theme-quick-wallpaper.mjs';

test('locked chat wins, then personal theme, then normal Tavern; reset distinct from untouched old theme',()=>{
  const chosen={kind:'local',file:'one.png'};
  assert.equal(quickWallpaperSelection(true,chosen,true).kind,'locked');
  assert.deepEqual(quickWallpaperSelection(false,chosen,true),{kind:'theme',chosen});
  assert.equal(quickWallpaperSelection(false,{kind:'native'},true).kind,'native');
  assert.equal(quickWallpaperSelection(false,null,true).kind,'authored');
  assert.equal(quickWallpaperSelection(false,null).kind,'native');
  assert.equal(tavernBackgroundPath('秋 夜.png'),'/backgrounds/%E7%A7%8B%20%E5%A4%9C.png');
  assert.equal(tavernBackgroundPath('../A.png'),'');
  assert.equal(normalizeQuickWallpaper({kind:'remote',url:'http://example.com/a.png'}),null);
  assert.equal(normalizeQuickWallpaper({kind:'remote',url:'https://127.0.0.1/a.png'}),null);
  assert.deepEqual(normalizeQuickWallpaper({kind:'remote',url:'https://example.com/a.png'}),{kind:'remote',url:'https://example.com/a.png'});
});

function studio(){
  const metadata={},events={},requests=[];
  const bg={style:{backgroundImage:'url("/backgrounds/global.png")'}}, chat={};
  const sheet={disabled:false},style={dataset:{},sheet,textContent:''};
  let ingoing='url("http://localhost/backgrounds/global.png")',chatImage='none',changes=0;
  const view={
    SillyTavern:{getContext:()=>({chatMetadata:metadata,eventSource:{on:(name,callback)=>{events[name]=callback;}},
      eventTypes:{CHAT_CHANGED:'chat'},getRequestHeaders:options=>options?.omitContentType?{'X-CSRF':'ok'}:{'X-CSRF':'ok','Content-Type':'application/json'}})},
    FormData,queueMicrotask,matchMedia:()=>({matches:false,addEventListener(){}}),MutationObserver:class { constructor(fn){events.mutation=fn;} observe(){} },
    getComputedStyle:target=>({backgroundImage:target===bg?ingoing:chatImage}),
    async fetch(url,options){
      requests.push({url,options});
      return url.endsWith('/all')? new Response(JSON.stringify({images:[{filename:'native.png'},{filename:'../skip.png'}]})):new Response('uploaded.png');
    }
  };
  const document={defaultView:view,baseURI:'http://localhost/',createElement:()=>style,head:{append(){}},getElementById:id=>id==='bg1'?bg:chat};
  const api=createQuickWallpaper(document,{change:()=>{changes++;}});
  return {api,style,metadata,events,requests,setNative(css){bg.style.backgroundImage=css;},setHostImage(css){ingoing=css;},setChatImage(css){chatImage=css;},changes:()=>changes};
}

test('authored defaults and actual locks remain, while the owned CSS switches one backdrop and never changes native settings',async()=>{
  const {api,style,metadata,events,setNative,setHostImage,setChatImage,changes}=studio();
  api.render({});
  assert.deepEqual(api.status(),{kind:'native',nativeUrl:'http://localhost/backgrounds/global.png'});
  assert.equal(style.textContent,'');
  setHostImage('url("https://example.com/old-theme.png")');api.render({});
  assert.deepEqual(api.status(),{kind:'authored',authoredUrl:'https://example.com/old-theme.png',nativeUrl:'http://localhost/backgrounds/global.png'});
  assert.equal(style.textContent,'');
  setChatImage('url("https://example.com/old-theme-photo.png")');
  api.render({},{kind:'tavern',file:'selected.png'});
  assert.match(style.textContent,/selected\.png/);assert.match(style.textContent,/#chat#chat\{background-image:var\(--huijing-wallpaper-weather-image,none\),url/);
  assert.equal(api.weatherLayer(),'chat');
  assert.doesNotMatch(style.textContent,/::after/);
  metadata.custom_background='url("/backgrounds/locked.png")';
  setNative(metadata.custom_background);events.chat();await Promise.resolve();assert.equal(changes(),1);
  api.render({},{kind:'tavern',file:'selected.png'});
  assert.deepEqual(api.status(),{kind:'locked',authoredUrl:'https://example.com/old-theme-photo.png',nativeUrl:'http://localhost/backgrounds/locked.png'});
  assert.match(style.textContent,/locked\.png/);assert.doesNotMatch(style.textContent,/selected\.png/);
  assert.equal(metadata.custom_background,'url("/backgrounds/locked.png")');
  delete metadata.custom_background;setNative('url("/backgrounds/global.png")');
  api.render({},{kind:'native'});
  assert.match(style.textContent,/global\.png/);
  api.render(undefined);
  assert.equal(style.textContent,'');
});

test('Tavern selection and file upload use only native image asset routes',async()=>{
  const {api,requests}=studio();
  assert.deepEqual(await api.backgrounds(),['native.png']);
  const pixels=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jGK0AAAAASUVORK5CYII=','base64');
  const file=new File([pixels],'synthetic.png',{type:'image/png'});
  const old=globalThis.createImageBitmap;
  globalThis.createImageBitmap=async()=>({width:1,height:1,close(){}});
  try{
    assert.deepEqual(await api.upload(file,()=>true),{kind:'local',file:'uploaded.png',name:'synthetic.png'});
    assert.equal(await api.upload(file,()=>false),undefined);
  }finally{globalThis.createImageBitmap=old;}
  assert.deepEqual(requests.map(request=>request.url),['/api/backgrounds/all','/api/backgrounds/upload']);
  assert.equal(requests[1].options.headers['Content-Type'],undefined);
  assert.match(requests[1].options.body.get('avatar').name,/^huijing-wallpaper-[\w-]+\.png$/);
  assert.deepEqual(Buffer.from(await requests[1].options.body.get('avatar').arrayBuffer()),pixels);
});

test('wallpaper receipts, loading and correction share one line without coloring non-errors as errors',async()=>{
  const source=readFileSync(new URL('../theme-quick-panel.mjs',import.meta.url),'utf8');
  class Element {
    constructor(tag,text,className){Object.assign(this,{tag,textContent:text??'',className,dataset:{},children:[],attrs:new Map(),isConnected:true});}
    append(...children){this.children.push(...children);}
    replaceChildren(){this.children.length=0;}
    click(){}
    focus(){}
    setAttribute(name,value){this.attrs.set(name,value);}
    toggleAttribute(name,on){if(on)this.attrs.set(name,'');else this.attrs.delete(name);}
  }
  const content=new Element('panel'),state={},pending={};
  let preview;
  const actions={
    wallpaperStatus(){},
    wallpaperSelect(value){state.wallpaper=value;return true;},
    wallpaperBackgrounds(){return new Promise((resolve,reject)=>Object.assign(pending,{resolve,reject}));},
    wallpaperUpload(){return new Promise((resolve,reject)=>Object.assign(pending,{resolve,reject}));},
  };
  runInNewContext(source.slice(source.indexOf('  function drawWallpaper(){'),source.indexOf('  function wallpaperChanged(){'))+'\ndrawWallpaper()',{
    actions,normalizeQuickWallpaper,content,state,panel:{},wallpaperChanged(){},sectionReset(){},document:{},
    make:(_document,...args)=>new Element(...args),
    view:{Image:class {constructor(){preview=this;}},setTimeout:()=>1,clearTimeout(){}},
  });
  const [current,binding,lock,rules,picker,feedback]=content.children[0].children;
  const [,choices,setup]=picker.children;const [tavern,local,remote,clear]=choices.children;const change=binding.children[2];
  assert.equal(picker.hidden,true);change.onclick();assert.equal(picker.hidden,false);
  const check=(text,error=false)=>{
    assert.equal(feedback.textContent,text);
    assert.equal(feedback.attrs.has('data-error'),error);
    assert.equal(feedback.attrs.get('role'),'status');
  };
  const submit=form=>form.onsubmit({preventDefault(){}});
  const listing=tavern.onclick();check('正在读取酒馆背景…');pending.resolve(['test.png']);await listing;
  setup.children[0].children[0].value='test.png';
  submit(setup.children[0]);check('已设为当前主题的壁纸。');assert.equal(picker.hidden,true);
  change.onclick();local.onclick();setup.children[0].files=[new Blob(['test'])];
  const uploading=setup.children[0].onchange();check('正在上传壁纸…');pending.resolve(true);await uploading;
  check('已设为当前主题的壁纸。');
  change.onclick();remote.onclick();const form=setup.children[0],input=form.children[0];
  input.value='http://example.com/test.png';submit(form);check('请填写可公开访问的 HTTPS 图片链接。',true);
  input.value='https://example.com/test.png';submit(form);check('正在读取图片…');
  preview.onerror();check('图片未能读取，原壁纸保持不变。',true);
  submit(form);check('正在读取图片…');preview.naturalWidth=10;preview.naturalHeight=10;
  preview.onload();check('已设为当前主题的壁纸。');
  change.onclick();clear.onclick();check('已跟随酒馆。');
  change.onclick();const failure=tavern.onclick();pending.reject(Error('读取失败'));await failure;check('读取失败',true);
  const stale=tavern.onclick();clear.onclick();pending.reject(Error('旧请求'));
  await stale;check('已跟随酒馆。');
});


test('current-source card reports locked image, resumes saved choice and distinguishes author reset from native',()=>{
  const source=readFileSync(new URL('../theme-quick-panel.mjs',import.meta.url),'utf8');
  const state={wallpaper:{kind:'remote',url:'https://example.com/personal.png'}};let selected={kind:'locked',nativeUrl:'https://example.com/locked.png',authoredUrl:'https://example.com/author.png'};
  const name={},caption={},thumb={dataset:{},removeAttribute(){delete this.src;}},reset={},lock={},clear={};
  const binding={querySelector:key=>key==='img'?thumb:key==='[data-wallpaper-source]'?caption:name};
  const group={querySelector:key=>({'[data-wallpaper-binding]':binding,'[data-wallpaper-lock]':lock,'[data-wallpaper-clear]':clear,'[data-section-reset=wallpaper]':reset}[key])};
  const actions={wallpaperStatus:()=>selected};
  const ctx={actions,state,normalizeQuickWallpaper,tavernBackgroundPath,content:{querySelector:()=>group},view:{Image:class {set src(v){this.onload?.();}}}};
  const update=()=>runInNewContext(source.slice(source.indexOf('  function wallpaperChanged(){'),source.indexOf('  function drawImages() {'))+'\nwallpaperChanged()',ctx);
  update();assert.equal(thumb.src,'https://example.com/locked.png');assert.equal(name.textContent,'当前：聊天锁定壁纸');assert.equal(lock.hidden,false);assert.deepEqual(state.wallpaper,{kind:'remote',url:'https://example.com/personal.png'});
  selected={...selected,kind:'theme'};update();assert.equal(thumb.src,'https://example.com/personal.png');assert.equal(name.textContent,'当前：主题壁纸');assert.equal(lock.hidden,true);
  state.wallpaper=null;selected={...selected,kind:'authored'};update();assert.equal(thumb.src,'https://example.com/author.png');assert.match(caption.textContent,/主题原图/);assert.equal(reset.disabled,true);
  state.wallpaper={kind:'native'};selected={...selected,kind:'native',nativeUrl:'https://example.com/global.png'};update();assert.equal(thumb.src,'https://example.com/global.png');assert.equal(name.textContent,'当前：酒馆全局壁纸');assert.equal(reset.disabled,false);
});
