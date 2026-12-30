import {bodySideCanvasRows} from './body-side-canvas-target.mjs';
import {AVATAR_IN_ORDER} from './avatar-attached.mjs';
import {resolveAvatarLayers,moveAvatarLayer,withAvatarLayerStack} from './avatar-layer-order.mjs';
import {metadataArrangement} from './chat-metadata.mjs';
import {editPageHeadContent,PAGE_HEAD_WORD_LIMIT} from './page-head-content.mjs';
import {ART_LIMIT,reshapeArt} from './send-art-model.mjs';
import {imageBytes,MAX_WORK_IMAGE_BYTES} from './send-icon-assets.mjs';
import {pageObjectId,TAVERN_PAGES} from './tavern-page-roots.mjs';
import {uniqueId} from './unique-id.mjs';

const graphemes = typeof Intl.Segmenter==='function' && new Intl.Segmenter(undefined,{granularity:'grapheme'});

// Keep the filename's last character and copy numbers outside the ellipsis.
function layerLabel(document,value) {
  const suffix=value.match(/(?:（[0-9]+）)+$/u)?.[0]??'';
  const file=value.slice(0,value.length-suffix.length);
  const extension=file.match(/\.(?:png|jpe?g|gif|webp|avif|svg|bmp|ico)$/iu)?.[0]??'';
  const stem=file.slice(0,file.length-extension.length);
  const last=graphemes ? graphemes.segment(stem).containing(stem.length-1)?.segment : Array.from(stem).at(-1);
  const label=document.createElement('span');
  label.className='layer-name';
  const start=document.createElement('span');
  start.textContent=stem.slice(0,stem.length-(last?.length??0));
  label.append(start,last??'');
  if(extension) {
    const ext=document.createElement('span');
    ext.textContent=extension;
    label.append(ext);
  }
  if(suffix) {
    const copies=document.createElement('span');
    copies.className='layer-copies';
    for(const number of suffix.match(/（[0-9]+）/gu)) {
      const item=document.createElement('span');
      item.textContent=number;
      copies.append(item);
    }
    label.append(copies);
  }
  return label;
}

const artAreas = {
  cardArt:'整条消息 / 自定义装饰',footerArt:'消息底部 / 图片与形状',
  reasoningArt:'思维链 / 自定义装饰',sendArt:'消息输入区 / 自定义装饰',
};
const pages = {home:{name:'首页'},...TAVERN_PAGES};
export const layerGroups = {
  ...Object.fromEntries(Object.entries(pages).map(([page,entry])=>['head:'+page,entry.name+' / 顶部'])),
  bodySideOrnament:'正文侧边装饰',avatarDecor:'头像区 / 文字、图片与形状',avatarAttached:'头像区 / 头像框与挂饰',
  footerText:'消息底部 / 装饰文字',...artAreas,
};

// Automatic mode follows the selected decoration, not the whole surrounding page.
export function decorationGroup(object) {
  if (['avatarText','avatarArt','avatarAttached','avatarFraming'].includes(object)) return 'avatarDecor';
  if (Object.hasOwn(layerGroups,object)) return object;
  const [,page,field]=object?.split(':') ?? [];
  if (object?.startsWith('page:') && ['newTitle','mainImage','headWords','headArt'].includes(field))
    return 'head:'+page;
  return '';
}

// The explicit layer browser can also open from a related style or an empty project.
export function layerGroupFor(object,section,fallback='head:home') {
  const direct=decorationGroup(object);
  if(direct)return direct;
  if(object?.startsWith('page:'))return 'head:'+object.split(':')[1];
  if(section?.startsWith('聊天 / 头像区'))return 'avatarDecor';
  if(section==='聊天 / 思维链')return 'reasoningArt';
  if(section==='聊天 / 正文' || section==='聊天 / 整条消息')return 'cardArt';
  if(section?.startsWith('聊天 / 消息输入区'))return 'sendArt';
  return fallback;
}

const orderInfo = (index,last)=>({up:index > 0,down:index < last});
const name = layer=>(layer.name ?? layer.content?.trim() ?? layer.text?.trim()) || '装饰文字';
const kindLabel = {image:'图片',shape:'形状',text:'文字'};
function row(layer,object,index,last,key=layer.id) {
  return {key,object,id:layer.id,...(layer.bundle?{
      bundle:layer.bundle,cover:!!layer.cover,
      shiftUnit:layer.cover?null:layer.offsetUnit??(layer.kind==='text'||object==='avatarText'||object==='footerText'?'words':null),
    }:{}),label:name(layer),kind:kindLabel[layer.kind] ?? '文字',
    shown:layer.visible !== false,scope:layer.scope,portable:canMoveMessageLayer(layer),...orderInfo(index,last)};
}

export function layerRows(group,get,avatar,metadata,{showAvatarStack=false}={}) {
  if (group.startsWith('head:')) {
    const page = group.slice(5), head = get('pageHeadContent')?.pages[page];
    const fixed = [];
    const music=get('music');
    if(music?.place==='head:'+page)fixed.push({key:'music',object:'music',
      label:'音乐播放器',kind:'组件',shown:!music.hidden});
    if (head?.title?.text?.trim()) fixed.push({key:'title',object:pageObjectId(page,'newTitle'),
      label:'自定义工坊标题',kind:'文字',shown:head.title.visible !== false});
    if (head?.image) fixed.push({key:'image',object:pageObjectId(page,'mainImage'),
      label:'顶部主图',kind:'图片',shown:head.image.visible !== false});
    const layers = [...head?.layers ?? []].reverse();
    const decoration = layers.map((layer,i)=>row(layer,pageObjectId(page,layer.kind === 'text' ? 'headWords' : 'headArt'),
      i,layers.length-1,'layer:'+layer.id));
    return [{label:'固定对象',rows:fixed},{label:'装饰图层 · 从前到后',rows:decoration}].filter(part=>part.rows.length);
  }
  if(group==='bodySideOrnament'){
    const rows=bodySideCanvasRows(get(group)).map(({side,asset})=>({key:'body-side-'+side,object:group,id:side,
      label:side==='left'?'左侧':'右侧',kind:asset?'素材':'星芒',shown:true}));
    return rows.length?[{label:'正文侧边装饰',rows}]:[];
  }
  if (group === 'avatarDecor' && avatar && (avatar.stack||showAvatarStack)) {
    const captions=Object.fromEntries(['ai','user'].map(role=>[role,metadataArrangement(metadata,role)?.captionId]));
    const stack=[...resolveAvatarLayers(avatar).layers].reverse();
    const rows=stack.map(({id,kind,layer},index)=>{
      if(kind==='photo')return {key:id,object:'avatarPhoto',label:'头像本体',kind:'分界',shown:true,pivot:true};
      const object=kind==='text'?'avatarText':kind==='art'?'avatarArt':'avatarAttached';
      const entry=row(layer,object,index,stack.length-1,id);
      const roles=layer.scope==='both'||!layer.scope?['ai','user']:[layer.scope];
      const linked=kind==='text'&&roles.some(role=>captions[role]===layer.id);
      return {...entry,unifiedAvatar:true,above:stack[index-1]?.id,below:stack[index+1]?.id,
        canMoveTogether:kind!=='attached'&&!linked&&entry.shown&&(kind==='text'?!!layer.content.trim():!layer.cover&&layer.opacity>0),...linked&&{linked:true}};
    });
    const background=get('avatarBackdrop'),backdrop=background?.images?.background;
    return [{label:'装饰图层 · 从前到后',rows},{label:'背景',rows:backdrop?[{
      key:'avatar-backdrop-image',object:'avatarBackdrop',label:backdrop.name??'头像区背景',kind:'头像区背景',shown:true,scope:background.scope,
    }]:[]}];
  }
  if (group === 'avatarDecor') {
    const captions = Object.fromEntries(['ai','user'].map(role=>[
      role,metadataArrangement(metadata,role)?.captionId,
    ]));
    const free = [], fixed = [];
    for (const key of [...avatar?.order ?? []].reverse()) {
      const text = key.startsWith('text:'), object = text ? 'avatarText' : 'avatarArt';
      const layer = avatar[text ? 'text' : 'art'].find(item=>item.id === key.slice(text ? 5 : 4));
      const entry = row(layer,object,0,0,key);
      const scope = layer.scope ?? 'both';
      const roles = scope === 'both' ? ['ai','user'] : [scope];
      const linked = text ? roles.filter(role=>captions[role] === layer.id) : [];
      entry.canMoveTogether = !linked.length && entry.shown && (text ? !!layer.content.trim() : !layer.cover && layer.opacity > 0);
      if(linked.length)entry.linked=true;
      if (linked.length === roles.length) {
        delete entry.up;
        delete entry.down;
        fixed.push(entry);
      } else {
        if (linked.length) entry.kind += linked[0] === 'ai' ? ' · AI 与姓名时间同组' : ' · 用户与姓名时间同组';
        free.push(entry);
      }
    }
    const ordered = free.map((entry,index)=>({...entry,...orderInfo(index,free.length-1),
      above:free[index-1]?.key,below:free[index+1]?.key}));
    const background=get('avatarBackdrop');
    const backdrop=background?.images?.background;
    const rear=backdrop?[{key:'avatar-backdrop-image',object:'avatarBackdrop',
      label:backdrop.name??'头像区背景',kind:'头像区背景',shown:true,scope:background.scope}]:[];
    return [{label:'与姓名时间同组',rows:fixed},{label:'装饰图层 · 从前到后',rows:ordered},{label:'背景',rows:rear}];
  }
  if (group === 'avatarAttached') {
    const attached = avatar?.attached, order = [...attached?.order ?? [AVATAR_IN_ORDER]].reverse();
    return [{label:'随头像移动 · 从前到后',rows:order.map((id,i)=>id === AVATAR_IN_ORDER ?
      {key:id,object:'avatarPhoto',label:'头像本体',kind:'分界',shown:true,pivot:true} :
      row(attached.layers.find(layer=>layer.id === id),group,i,order.length-1))}];
  }
  const flow = group === 'footerText', value = get(group);
  const layers = flow ? value ?? [] : [...value?.layers ?? []].reverse();
  const parts=[{label:flow ? '楼尾文字 · 从上到下' : '装饰图层 · 从前到后',
    rows:layers.map((layer,i)=>row(layer,group,i,layers.length-1))}];
  if(group==='reasoningArt'){
    const style=get('reasoningStyle'), background=style?.title?.background;
    const asset=background?.mode==='image'&&style.images?.[background.asset];
    if(asset)parts.push({label:'背景',rows:[{key:'reasoning-background-image',object:'reasoning',
      label:asset.name??'背景图片',kind:'背景图片',shown:true,selectOnly:true}]});
  }
  return parts;
}

function swap(items,index,next) {
  const result = [...items];
  [result[index],result[next]] = [result[next],result[index]];
  return result;
}

function changeItems(items,matches,action,reversed) {
  const index = items.findIndex(matches);
  if (index < 0) return items;
  if (typeof action==='function') return items.map((item,i)=>i===index?action(item):item);
  if (action === 'visibility') return items.map((item,i)=>i === index ? {...item,visible:item.visible === false} : item);
  const step = (action === 'up') === reversed ? 1 : -1;
  return swap(items,index,index+step);
}

export function editLayerGroup(group,entry,action,get,avatar) {
  if(entry.pivot)return null;
  if(typeof action==='function'){
    if(group==='avatarDecor'&&entry.object==='avatarBackdrop'){
      const value=get('avatarBackdrop');
      return value ? {key:'avatarBackdrop',value:action(value)} : null;
    }
    if(!entry.id)return null;
  }else if(action!=='visibility' && (!['up','down'].includes(action)||!entry[action]))return null;
  const matches = item=>item.id === entry.id;
  if (group.startsWith('head:')) {
    if(entry.key==='music'&&action==='visibility')return {key:'music',value:{...get('music'),hidden:entry.shown}};
    const page = group.slice(5), content = get('pageHeadContent'), head = content?.pages[page];
    const value = entry.id ?
      editPageHeadContent(content,page,'layers',changeItems(head.layers,matches,action,true)) :
      editPageHeadContent(content,page,entry.key,{...head[entry.key],visible:!entry.shown});
    return {key:'pageHeadContent',value};
  }
  if(group==='avatarDecor'&&avatar&&entry.unifiedAvatar&&['up','down'].includes(action)){
    const target=action==='up'?entry.above:entry.below;
    if(!target)return null;
    const order=moveAvatarLayer(avatar,entry.key,target,action==='up'?'after':'before');
    const next=withAvatarLayerStack(avatar,order);
    if(!avatar.stack){
      const {stack,...legacy}=next;
      if(resolveAvatarLayers(legacy).order.every((id,i)=>id===stack.order[i]))return {key:'avatarDecor',value:legacy};
    }
    return {key:'avatarDecor',value:next};
  }
  if (group === 'avatarDecor' || group === 'avatarAttached') {
    const attached = group === 'avatarAttached'||entry.unifiedAvatar&&entry.object==='avatarAttached', scene = attached ? avatar.attached : avatar;
    const kind = attached ? 'layers' : entry.object === 'avatarText' ? 'text' : 'art';
    const next = {...scene};
    if (action === 'visibility'||typeof action==='function') {
      next[kind] = changeItems(scene[kind],matches,action,true);
      if(attached && scene.pixels){
        const old=scene.layers.find(matches), changed=next.layers.find(matches);
        next.pixels=Object.fromEntries(Object.entries(scene.pixels).map(([role,items])=>{
          if(!items[entry.id])return [role,items];
          const pixel={...items[entry.id]};
          for(const key of ['x','y'])if(key in pixel)pixel[key]+=changed[key]-old[key];
          return [role,{...items,[entry.id]:pixel}];
        }));
      }
    }
    else {
      const index = scene.order.indexOf(entry.key);
      const neighbor = attached ? index+(action === 'up' ? 1 : -1) :
        scene.order.indexOf(action === 'up' ? entry.above : entry.below);
      next.order = swap(scene.order,index,neighbor);
    }
    return {key:'avatarDecor',value:attached ? {...avatar,attached:next} : next};
  }
  const value = get(group);
  return {key:group,value:group === 'footerText' ? changeItems(value,matches,action,false)
    : {...value,layers:changeItems(value.layers,matches,action,true)}};
}

const messageLayerGroups = ['cardArt','footerArt','reasoningArt'];
const isHead = group=>group.startsWith('head:');
const groupLayers = (group,get)=>isHead(group) ? get('pageHeadContent')?.pages[group.slice(5)]?.layers ?? [] :
  get(group)?.layers ?? [];
const canMoveMessageLayer = layer=>!layer.cover && layer.imageSizing?.footerBase === undefined &&
  layer.imageSizing?.heightUnit !== 'percent' && (layer.offsetUnit !== 'percent' || !layer.y);

export function canChooseLayerMove(group,entry) {
  return !!entry.id && !entry.bundle && (isHead(group) || entry.portable && messageLayerGroups.includes(group));
}

function matchesImage(images,asset) {
  return Object.entries(images ?? {}).find(([,current])=>current.image === asset.image)?.[0];
}

export function layerMoveTargets(group,entry,get,hasImageSpace=()=>true) {
  if (!canChooseLayerMove(group,entry)) return [];
  const layers = groupLayers(group,get), layer = layers.find(item=>item.id === entry.id);
  if (!layer || !isHead(group) && !canMoveMessageLayer(layer)) return [];
  const validGroups = isHead(group) ? Object.keys(layerGroups).filter(isHead) : messageLayerGroups;
  return validGroups.filter(target=>{
    if (target === group) return false;
    const existing = groupLayers(target,get);
    if (existing.some(item=>item.id === layer.id) ||
        existing.filter(item=>(item.kind === 'text') === (layer.kind === 'text')).length >=
          (layer.kind === 'text' ? PAGE_HEAD_WORD_LIMIT : ART_LIMIT)) return false;
    if (isHead(group) || layer.kind !== 'image') return true;
    const asset = get(group).images[layer.asset], destination = get(target)?.images;
    const leavesSource = !layers.some(item=>item.id !== layer.id && item.kind === 'image' && item.asset === layer.asset);
    return leavesSource || matchesImage(destination,asset) || hasImageSpace(imageBytes(asset.image),MAX_WORK_IMAGE_BYTES);
  });
}

export function moveLayerToGroup(group,entry,target,get,{hasImageSpace,createId=uniqueId}={}) {
  if (!layerMoveTargets(group,entry,get,hasImageSpace).includes(target))
    throw Error('此图层已无法移动到所选区域。');
  const source = groupLayers(group,get), layer = source.find(item=>item.id === entry.id);
  const remaining = source.filter(item=>item.id !== layer.id), destination = groupLayers(target,get);
  if (isHead(group)) {
    const content = get('pageHeadContent');
    // Add the destination reference before removing the source, so a sole image is never pruned.
    const added = editPageHeadContent(content,target.slice(5),'layers',[...destination,layer]);
    const next = editPageHeadContent(added,group.slice(5),'layers',remaining);
    return {pageHeadContent:next};
  }
  const from = get(group), to = get(target);
  const targetImages = {...to?.images};
  let moved = layer;
  if (layer.kind === 'image') {
    const image = from.images[layer.asset];
    const id = matchesImage(targetImages,image) ?? (Object.hasOwn(targetImages,layer.asset) ? createId() : layer.asset);
    if (targetImages[id] && targetImages[id].image !== image.image) throw Error('素材编号重复，请重试。');
    targetImages[id] ??= image;
    moved = {...layer,asset:id};
  }
  return {
    [group]:reshapeArt(from,()=>remaining,from.images,{area:group}),
    [target]:reshapeArt(to,()=>[...destination,moved],targetImages,{area:target}),
  };
}

export const layerPanelMarkup = `<div data-layer-panel hidden>
  <header class="layer-panel-heading"><h2>图层</h2><button type="button" data-layer-close>关闭图层</button></header>
  <label class="field">查看区域<select data-layer-group><option value="" disabled hidden>选择图层区域</option>${Object.entries(layerGroups).filter(([key])=>key!=='avatarAttached').map(([key,label])=>`<option value="${key}">${label}</option>`).join('')}</select></label>
  <p class="subtle" data-layer-help></p>
  <div data-layer-tools>
    <button type="button" data-layer-multi>多选</button>
    <button type="button" data-layer-combine hidden>组合所选</button>
    <button type="button" data-layer-move-together hidden disabled>整组移动</button>
  </div>
  <dialog class="mobile-sheet" data-art-menu aria-label="图层操作">
    <h2></h2>
    <button type="button" data-art-command="rename">重命名</button>
    <button type="button" data-art-command="copy">复制图层</button>
    <button type="button" data-art-command="top" hidden>置顶</button>
    <button type="button" data-art-command="bottom" hidden>置底</button>
    <button type="button" data-art-command="move">移动到其他区域</button>
    <button type="button" data-art-command="cancel">取消</button>
  </dialog>
  <dialog class="mobile-sheet" data-layer-naming aria-label="命名">
    <h2>图层名称</h2>
    <form><input maxlength="80" aria-label="名称" enterkeyhint="done" required autofocus>
      <div class="bar-actions"><button type="button" data-cancel-name>取消</button><button type="submit">完成</button></div>
    </form>
  </dialog>
  <dialog class="mobile-sheet" data-bundle-shift aria-label="数值微调">
    <h2>数值微调</h2><form>
      <div class="layer-shift">
        <label>左右移动<input type="number" name="dx" step="any" value="0" required></label>
        <label>上下移动<input type="number" name="dy" step="any" value="0" required></label>
      </div>
      <p class="subtle">正数向右、向下，负数向左、向上。</p>
      <div class="bar-actions"><button type="button">取消</button><button type="submit">应用</button></div>
    </form>
  </dialog>
  <form data-layer-move-form hidden>
    <label class="field">移动到<select data-layer-destination></select></label>
    <p class="subtle">位置按目标区域的边缘计算。</p>
    <button type="submit">确认移动</button>
    <button type="button" data-layer-move-cancel>取消</button>
  </form>
  <div data-layer-rows></div>
  <p data-layer-status role="status"></p>
</div>`;

export function createLayerPanel(document,root,actions) {
  const panel = root.querySelector('[data-layer-panel]');
  const group = panel.querySelector('[data-layer-group]');
  const list = panel.querySelector('[data-layer-rows]');
  const help = panel.querySelector('[data-layer-help]');
  const together = panel.querySelector('[data-layer-move-together]');
  const status = panel.querySelector('[data-layer-status]');
  const closeButton = panel.querySelector('[data-layer-close]');
  const moveForm = panel.querySelector('[data-layer-move-form]');
  const destination = moveForm.querySelector('[data-layer-destination]');
  let trigger, signature = '';
  let moveRequest;
  let contextMenu;
  function dismissContext(){contextMenu?.remove();contextMenu=undefined}
  function openContext(event,entries){
    if(!entries.length||!actions.editing()||picking||event.pointerType==='touch'||event.sourceCapabilities?.firesTouchEvents||actions.contextAllowed?.()===false)return false;
    dismissContext();
    const chosen=entries[0];
    if(!actions.selected(chosen))actions.select(chosen);
    event.preventDefault();event.stopPropagation();
    const menu=document.createElement('div');
    menu.dataset.layerContextMenu='';menu.setAttribute('popover','manual');
    menu.setAttribute('role','group');menu.setAttribute('aria-label','图层操作');
    function add(host,label,run,disabled=false){
      const item=document.createElement('button');
      item.type='button';item.textContent=label;item.disabled=disabled;
      item.onclick=()=>{dismissContext();if(actions.editing())try{run()}catch(error){status.textContent=error.message}};
      host.append(item);return item;
    }
    if(entries.length>1){
      const list=document.createElement('div');list.dataset.layerContextHits='';
      const title=document.createElement('div');title.textContent='此处的图层';list.append(title);
      for(const [i,entry] of entries.entries()){
        const name=entries.filter(item=>item.label===entry.label).length>1?entry.label+' · 第 '+(i+1)+' 层':entry.label;
        add(list,name,()=>{
          const next=decorationGroup(entry.object);
          if(next&&next!==group.value){group.value=next;actions.browse(next);}
          actions.select(entry);
        }).setAttribute('aria-pressed',String(actions.selected(entry)));
      }
      menu.append(list);
    }
    const commands=document.createElement('div');commands.dataset.layerContextCommands='';
    const addCommand=(name,run,disabled)=>add(commands,name,()=>run(chosen),disabled);
    if(chosen.id)addCommand('重命名图层',renameEntry);
    if(actions.canManageArt?.(chosen)){
      addCommand('复制图层',entry=>actions.manageArt(entry,'copy'));
      if(!chosen.object.startsWith('page:')){
        addCommand('置顶',entry=>actions.manageArt(entry,'top'),!chosen.up);
        addCommand('置底',entry=>actions.manageArt(entry,'bottom'),!chosen.down);
      }
    }
    if(canChooseLayerMove(group.value,chosen))addCommand('移动到其他区域',openMove);
    if(actions.canManageText?.(chosen)){
      addCommand('复制图层',entry=>actions.manageText(entry,'copy'));
      addCommand('删除图层',entry=>actions.manageText(entry,'delete')).className='danger';
    }
    if(actions.canManageArt?.(chosen))addCommand('删除图层',entry=>actions.manageArt(entry,'delete')).className='danger';
    menu.append(commands);panel.closest('.workbench').append(menu);menu.showPopover();contextMenu=menu;
    const view=document.defaultView;
    menu.style.left=Math.max(4,Math.min(event.clientX,view.innerWidth-menu.offsetWidth-4))+'px';
    menu.style.top=Math.max(4,Math.min(event.clientY,view.innerHeight-menu.offsetHeight-4))+'px';
    menu.querySelector('button:not([disabled])')?.focus({preventScroll:true});return true;
  }
  document.addEventListener('pointerdown',event=>{
    if(contextMenu&&!event.composedPath().includes(contextMenu))dismissContext();
  },true);
  document.addEventListener('keydown',event=>{
    if(contextMenu&&event.key==='Escape'){dismissContext();event.stopPropagation();}
  },true);
  const marked = new Set();
  let candidates = [];
  const scopes = {both:'双方',ai:'仅 AI',user:'仅用户'};
  function closeMove(restore=false) {
    if (!moveRequest) return;
    const {key} = moveRequest.entry;
    moveRequest = null;
    moveForm.hidden = true;
    if (restore) {
      const control = [...list.querySelectorAll('[data-layer-control]')].find(node=>node.dataset.layerControl === key+'|manage');
      (control || group).focus({preventScroll:true});
    }
  }
  function openMove(entry) {
    closeMove();
    const targets = actions.targets(group.value,entry);
    if (!targets.length) { status.textContent = '目前没有能保留这项图层设置的目标区域。';return; }
    moveRequest = {group:group.value,entry};
    destination.replaceChildren(...targets.map(key=>{
      const option = document.createElement('option');
      option.value = key;
      option.textContent = layerGroups[key];
      return option;
    }));
    moveForm.hidden = false;
    destination.focus();
  }
  const shiftDialog=panel.querySelector('[data-bundle-shift]');
  shiftDialog.querySelector('button').onclick=()=>shiftDialog.close();
  function shiftBundle(update,unit){
    const form=shiftDialog.querySelector('form');
    // Text positions use percentage points horizontally and pixels vertically.
    const xUnit=unit==='px'?'px':'%',yUnit=unit==='percent'?'%':'px';
    form.elements.dx.parentElement.firstChild.textContent='左右移动（'+xUnit+'）';
    form.elements.dy.parentElement.firstChild.textContent='上下移动（'+yUnit+'）';
    form.elements.dx.step=form.elements.dy.step=unit==='words'?'1':'any';
    form.reset();
    form.onsubmit=event=>{
      event.preventDefault();
      const dx=form.elements.dx.valueAsNumber,dy=form.elements.dy.valueAsNumber;
      shiftDialog.close();
      if(!actions.editing()||(!dx&&!dy))return;
      try{
        update(layer=>({...layer,x:(layer.x??0)+dx,y:(layer.y??0)+dy}));
      }catch(error){status.textContent=error.message}
    };
    shiftDialog.showModal();
  }
  const artMenu=panel.querySelector('[data-art-menu]');
  function renameEntry(entry){
    const save=name=>actions.update(group.value,[entry],layer=>({...layer,name}));
    const label=[...list.querySelectorAll('[data-layer-control]')].find(el=>el.dataset.layerControl===entry.key+'|select');
    if(!label?.getClientRects().length) {
      requestName('重命名',entry.label,save);
      return;
    }
    const field=document.createElement('input');
    field.type='text';field.maxLength=80;field.value=entry.label.slice(0,80);
    field.setAttribute('aria-label','重命名图层 · '+entry.label);
    field.style.width='100%';field.style.minWidth='0';
    let finished=false;
    const finish=commit=>{
      if(finished)return;
      finished=true;
      const value=field.value.trim();
      field.replaceWith(label);
      label.focus({preventScroll:true});
      if(commit&&value&&value!==entry.label&&actions.editing()){
        try{save(value)}catch(error){status.textContent=error.message}
      }
    };
    field.onkeydown=event=>{
      if(event.isComposing||event.key!=='Escape'&&event.key!=='Enter')return;
      event.stopPropagation();
      event.preventDefault();
      finish(event.key==='Enter');
    };
    field.onblur=()=>finish(true);
    label.replaceWith(field);
    field.focus({preventScroll:true});
    field.select();
  }
  function manage(entry){
    const art=actions.canManageArt?.(entry) && (panel.hasAttribute('data-docked') || !!panel.closest('[data-workbench-mobile]'));
    artMenu.querySelector('[data-art-command="copy"]').hidden=!art;
    artMenu.querySelector('[data-art-command="move"]').hidden=!canChooseLayerMove(group.value,entry);
    artMenu.querySelector('h2').textContent=entry.label;
    for(const [key,allowed] of [['top',entry.up],['bottom',entry.down]]){
      const button=artMenu.querySelector('[data-art-command='+key+']');
      button.hidden=!art || !panel.hasAttribute('data-docked') || entry.object.startsWith('page:');
      button.disabled=!allowed;
    }
    artMenu.onclick=event=>{
      const command=event.target.dataset.artCommand;
      if(!command)return;
      artMenu.close();
      if(command==='cancel'||!actions.editing())return;
      if(command==='move')openMove(entry);
      else if(command==='rename')renameEntry(entry);
      else actions.manageArt(entry,command);
    };
    artMenu.showModal();
  }
  const renameDialog=panel.querySelector('[data-layer-naming]');
  const input=renameDialog.querySelector('input');
  let saveName;
  function requestName(title,value,commit){
    saveName=commit;
    renameDialog.querySelector('h2').textContent=title;
    input.value=value.slice(0,80);
    renameDialog.showModal();
    input.select();
  }
  renameDialog.querySelector('[data-cancel-name]').onclick=()=>renameDialog.close();
  renameDialog.querySelector('form').onsubmit=event=>{
    event.preventDefault();
    if(!input.value.trim()){input.focus();return}
    renameDialog.close();
    if(actions.editing())try{saveName(input.value.trim())}catch(error){status.textContent=error.message}
  };
  const tools=panel.querySelector('[data-layer-tools]');
  const multi=tools.querySelector('[data-layer-multi]');
  const combine=tools.querySelector('[data-layer-combine]');
  let picking=false, available=[];
  multi.onclick=()=>{
    picking=!picking;
    marked.clear();signature='';
    if(!picking)actions.setChecked?.(group.value,[],null);
    present();
  };
  combine.onclick=()=>{
    const entries=available.filter(entry=>marked.has(entry.key));
    if(entries.length<2)return;
    requestName('组合名称','组合 '+(new Set(available.map(e=>e.bundle?.id).filter(Boolean)).size+1),name=>{
      const bundle={id:uniqueId(),name};
      picking=false;marked.clear();signature='';
      actions.update(group.value,entries,layer=>({...layer,bundle}));
    });
  };
  const bundleIcons={
    '重命名':'M4 16 16 4l4 4L8 20l-5 1zM13 7l4 4',
    '隐藏整组':'M2 12Q12 -2 22 12Q12 26 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
    '显示整组':'M3 3l18 18M2 12Q5 8 7 8M10 6Q16 5 22 12L19 15M15 18Q8 20 2 12',
    '整组移动':'M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3',
    '数值微调':'M3 7h4m4 0h10M3 17h10m4 0h4M7 4h4v6H7zM13 14h4v6h-4z',
    '取消组合':'M9 3v5M3 9h5M15 16v5M16 15h5M5 19 19 5'
  };
  function addBundle(entries,editing){
    const bar=document.createElement('div');
    bar.className='layer-bundle';
    const bundle=entries[0].bundle;
    const title=document.createElement('strong');
    title.textContent=bundle.name+' · '+entries.length+' 层';
    bar.append(title);
    function command(text,fn){
      const btn=document.createElement('button');
      btn.type='button';btn.disabled=!editing;
      btn.title=text;
      btn.setAttribute('aria-label',text);
      btn.innerHTML='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+bundleIcons[text]+'"/></svg>';
      btn.onclick=()=>{
        status.textContent='';
        try{fn()}catch(error){status.textContent=error.message}
      };
      bar.append(btn);
      return btn;
    }
    const update=fn=>actions.update(group.value,entries,fn);
    const rename=command('重命名',()=>requestName('重命名',bundle.name,name=>update(layer=>({...layer,bundle:{...bundle,name}}))));
    // present() restores the active control when editing rebuilds the rows.
    rename.dataset.layerControl=group.value+':'+bundle.id+'|bundle-rename';
    const show=entries.every(e=>!e.shown);
    command(show?'显示整组':'隐藏整组',()=>update(layer=>({...layer,visible:show})));
    const unit=entries[0].shiftUnit;
    const sameUnit=unit&&entries.every(e=>e.shiftUnit===unit&&!e.linked);
    if(entries.length>1){
      command('整组移动',()=>{
        if(entries.some(e=>!e.shown))return status.textContent='请先显示整组图层。';
        if(entries.some(e=>e.linked))return status.textContent='跟随名字与时间的文字不能整组拖动。';
        if(entries.some(e=>e.cover))return status.textContent='铺满区域的图片不能拖动。';
        if(!sameUnit&&!entries.every(e=>e.canMoveTogether))
          return status.textContent='这些图层的偏移单位不同，无法整组移动。';
        status.textContent=actions.moveBundle(group.value,entries)??'';
      });
      if(sameUnit)command('数值微调',()=>shiftBundle(update,unit));
    }
    command('取消组合',()=>update(({bundle,...layer})=>layer));
    list.append(bar);
  }
  function syncTogether(editing) {
    multi.hidden=available.filter(e=>!e.bundle).length<2 && !picking;
    multi.textContent=picking?'取消多选':'多选';
    multi.disabled=!editing;
    combine.hidden=!picking;
    combine.disabled=marked.size<2||!editing;
    together.hidden = !!actions.setChecked || candidates.length < 2 || !picking;
    together.disabled = !editing || marked.size < 2 || candidates.filter(e=>marked.has(e.key)).length!==marked.size;
  }
  let cancelDrag;
  function gripFor(entry,line,lines,rows,mobile){
    const grip=document.createElement('button');
    grip.type='button';
    grip.dataset.layerControl=entry.key+'|sort';
    grip.title='拖动排序，也可按 ↑ ↓ 移动';
    grip.setAttribute('aria-label','拖动排序 · '+entry.label);
    grip.innerHTML='<svg width="16" height="20" viewBox="0 0 16 20" aria-hidden="true"><path stroke="currentColor" stroke-width="2.8" stroke-linecap="round" d="M5 5h.1M11 5h.1M5 10h.1M11 10h.1M5 15h.1M11 15h.1"/></svg>';
    const from=rows.indexOf(entry),scroller=panel.hasAttribute('data-docked')?panel:panel.closest('.inspector');
    let drag;
    function commit(to){
      if(to===from||!actions.editing())return;
      try{actions.change(group.value,entry,to<from?'up':'down',rows.slice(Math.min(from,to),Math.max(from,to)+1))}
      catch(error){status.textContent=error.message}
    }
    grip.onkeydown=e=>{
      const step={ArrowUp:-1,ArrowDown:1}[e.key];
      if(!step)return;
      e.preventDefault();
      if(rows[from+step])commit(from+step);
    };
    function clear(){
      if(!drag)return;
      document.defaultView.cancelAnimationFrame(drag.frame);
      line.removeAttribute('data-sorting');
      lines[drag.to].removeAttribute('data-drop');
      drag=null;cancelDrag=null;
    }
    function track(){
      if(!drag)return;
      const {top,bottom}=scroller.getBoundingClientRect();
      if(drag.y<top+26&&(mobile||drag.y<drag.startY))scroller.scrollTop-=6;
      if(drag.y>bottom-26&&(mobile||drag.y>drag.startY))scroller.scrollTop+=6;
      let to=from;
      lines.forEach((item,i)=>{
        const box=item.getBoundingClientRect(),mid=box.top+box.height/2;
        if(i<from&&drag.y<mid)to=Math.min(i,to);
        if(i>from&&drag.y>mid)to=i;
      });
      if(to!==drag.to){
        lines[drag.to].removeAttribute('data-drop');
        drag.to=to;
        if(to!==from)lines[to].dataset.drop=to<from?'before':'after';
      }
      drag.frame=document.defaultView.requestAnimationFrame(track);
    }
    let pending, suppressClick=false;
    const handle=mobile?grip:line;
    if(!mobile){
      line.dataset.rowSortable='';
      line.style.cursor='grab';
      line.addEventListener('click',event=>{
        if(!suppressClick)return;
        suppressClick=false;
        event.stopImmediatePropagation();
        event.preventDefault();
      },true);
    }
    handle.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0||!actions.editing())return;
      if(!mobile && (e.pointerType==='touch' || e.target.closest('input, select, [data-layer-control]:not([data-layer-control$="|select"]):not([data-layer-control$="|sort"])')))return;
      suppressClick=false;
      pending={id:e.pointerId,x:e.clientX,y:e.clientY};
      if(mobile)start(e);
    };
    function start(e){
      cancelDrag?.();
      handle.setPointerCapture(e.pointerId);
      drag={id:e.pointerId,y:e.clientY,startY:pending.y,to:from};
      cancelDrag=clear;line.dataset.sorting='';
    }
    handle.onpointermove=e=>{
      if(!drag&&pending?.id===e.pointerId&&Math.hypot(e.clientX-pending.x,e.clientY-pending.y)>=5)start(e);
      if(e.pointerId!==drag?.id)return;
      drag.y=e.clientY;
      if(!drag.frame)track();
    };
    handle.onpointerleave=()=>{if(!drag)pending=null;};
    handle.onpointercancel=handle.onlostpointercapture=()=>{pending=null;clear();};
    handle.onpointerup=e=>{
      pending=null;
      if(e.pointerId!==drag?.id)return;
      const to=drag.to;
      suppressClick=!mobile;
      clear();
      commit(to);
    };
    return grip;
  }
  function present() {
    if (panel.hidden) return;
    const docked=panel.hasAttribute('data-docked');
    const mobile=!!panel.closest('[data-workbench-mobile]');
    panel.querySelector('.layer-panel-heading h2').textContent=mobile&&group.value ? '图层 · '+layerGroups[group.value] : '图层';
    const editing = actions.editing(), groups = group.value ? actions.rows(group.value) : [];
    actions.layerBrush?.sync(mobile&&editing&&!picking&&group.value,groups);
    panel.toggleAttribute('data-empty-layers',!groups.some(part=>part.rows.length));
    const activeKeys=groups.flatMap(part=>part.rows.filter(entry=>actions.selected?.(entry)).map(entry=>entry.key));
    const multiKeys=actions.selectedIds?.(group.value)??[];
    const next = JSON.stringify([editing,docked,mobile,group.value,groups,activeKeys,multiKeys]);
    if (signature === next) return;
    closeMove();
    signature = next;
    const focused = root.activeElement;
    const focusKey = focused?.dataset.layerControl;
    cancelDrag?.();
    list.replaceChildren();
    available=groups.flatMap(part=>part.rows).filter(entry=>entry.id && entry.up!==undefined);
    if(available.filter(e=>!e.bundle).length<2)picking=false;
    candidates = group.value === 'avatarDecor' ? groups.flatMap(part=>part.rows).filter(entry=>entry.canMoveTogether) : [];
    for (const key of marked) if (!available.some(entry=>!entry.bundle&&entry.key === key)) marked.delete(key);
    const multiHost=(mobile||docked)&&!picking ? panel.querySelector('.layer-panel-heading') : tools;
    if(multi.parentNode!==multiHost)multiHost.prepend(multi);
    syncTogether(editing);
    help.textContent = editing ? '在同一组内调整顺序。点图层名称可打开属性。' : '切到编辑后可调整图层。';
    if(docked&&!mobile&&editing)help.textContent='同组内拖动排序，点名称编辑。';
    if(mobile&&editing)help.textContent=groups.some(part=>part.rows.some(e=>!e.shown))?'隐藏的图层在成品中也不可见。':'';
    if (!group.value || (docked && editing && !candidates.length)) help.textContent='';
    if (editing && picking)help.textContent='选中后可直接拖动预览中的图层。';
    if (editing && multiKeys.length>1)help.textContent='已选 '+multiKeys.length+' 个图层';
    function button(entry,action,label,disabled=false) {
      const control = document.createElement('button');
      control.type = 'button';
      control.dataset.layerControl = entry.key+'|'+action;
      control.textContent = label;
      control.disabled = disabled;
      if (action !== 'select') control.setAttribute('aria-label',entry.label+' · '+label);
      if((mobile||docked) && action==='visibility'){
        control.setAttribute('role','switch');
        control.setAttribute('aria-checked',String(entry.shown));
        control.setAttribute('aria-label',entry.label+'可见');
        control.title=label+entry.label+'。隐藏后，导出的主题中也不会显示。';
        control.textContent='';
      }
      // Blurring a caption rebuilds the list. Wait until the click has reached its target.
      const captionFocus=()=>action==='select' && !mobile && control.getRootNode().activeElement?.matches('[data-caption-input] textarea');
      if(action==='select' && !mobile)control.addEventListener('mousedown',event=>{
        if(event.button===0 && captionFocus())event.preventDefault();
      });
      control.addEventListener('click',event=>{
        if(captionFocus())control.getRootNode().activeElement.blur();
        status.textContent = '';
        if (!actions.editing()) return;
        if(action==='manage')manage(entry);
        else if(action==='delete'||action==='copy'){
          if(actions.canManageArt?.(entry))actions.manageArt(entry,action);
          else if(docked&&!mobile&&actions.canManageText?.(entry))actions.manageText(entry,action);
        }
        else if(action==='rename')renameEntry(entry);
        else if (action === 'select') {if(!actions.layerBrush?.choose(entry))actions.select(entry,event);}
        else if (action === 'move') openMove(entry);
        else try { actions.change(group.value,entry,action); }
        catch(error) { status.textContent = error.message; }
      });
      return control;
    }
    const bundles=new Map();
    for(const entry of groups.flatMap(part=>part.rows)){
      if(!entry.bundle)continue;
      if(!bundles.has(entry.bundle.id))bundles.set(entry.bundle.id,[]);
      bundles.get(entry.bundle.id).push(entry);
    }
    for(const members of bundles.values())addBundle(members,editing);
    const names=new Set(),duplicates=new Set();
    let ordinal=0;
    if(docked&&!mobile)for(const part of groups)for(const row of part.rows){
      if(row.pivot)continue;
      if(names.has(row.label))duplicates.add(row.label);
      names.add(row.label);
    }
    for (const part of groups) {
      if (!part.rows.length) continue;
      const title = document.createElement('h3');
      title.textContent = part.label;
      list.append(title);
      const lines=[];
      for (const entry of part.rows) {
        const line = document.createElement('div');
        line.className = 'workbench-layer-row';
        line.dataset.layerKey = entry.key;
        if(docked&&!mobile&&entry.id&&!entry.pivot&&(!entry.linked&&(actions.canManageArt?.(entry)||actions.canManageText?.(entry)||canChooseLayerMove(group.value,entry)))){
          line.oncontextmenu=event=>{if(!event.target.closest('input,textarea,select,[contenteditable]'))openContext(event,[entry]);};
        }
        line.toggleAttribute('data-current-layer',activeKeys.includes(entry.key));
        line.toggleAttribute('data-multi-current',multiKeys.length>1&&multiKeys.includes(entry.key));
        if(multiKeys.length>1&&multiKeys.includes(entry.key))line.setAttribute('aria-label',entry.label+'，已选中');
        lines.push(line);
        if(entry.pivot){
          line.classList.add('layer-boundary');
          line.textContent='头像分界 · 上方覆盖，下方衬底';
          line.setAttribute('role','separator');
          line.setAttribute('aria-label','头像本体，上方装饰在头像前，下方装饰在头像后');
          list.append(line);
          continue;
        }
        const label = button(entry,'select',entry.label,!editing);
        const detail = document.createElement('small');
        const editScope = group.value==='avatarDecor' && scopes[entry.scope] && !picking && editing;
        detail.textContent = [entry.bundle?.name,entry.kind,!editScope&&scopes[entry.scope],entry.shown ? '' : '已隐藏']
          .filter(Boolean).join(' · ');
        label.title=entry.label;
        ordinal++;
        if(duplicates.has(entry.label)){
          label.dataset.layerOrdinal=String(ordinal);
          label.prepend(ordinal+' · ');
        }
        if(mobile||docked)label.replaceChildren(layerLabel(document,label.textContent));
        if(scopes[entry.scope])label.dataset.layerScope=scopes[entry.scope];
        if(entry.id && editing && !picking){
          if(docked&&!mobile)label.ondblclick=event=>{event.preventDefault();renameEntry(entry)};
          label.onkeydown=event=>{
            if(event.key==='F2'){event.preventDefault();renameEntry(entry)}
          };
        }
        if(mobile||docked){
          if(editing&&!picking&&(entry.up||entry.down))line.append(gripFor(entry,line,lines,part.rows,mobile));
          label.append(detail);
          line.append(label);
        }else line.append(label,detail);
        const controls = document.createElement('div');
        let buttons=controls;
        if(editScope){
          const scope=document.createElement('select');
          scope.dataset.layerControl=entry.key+'|scope';
          scope.title=entry.label+' · 应用于';
          scope.setAttribute('aria-label',scope.title);
          scope.style.cssText='width:74px;flex:none;padding:3px;font-size:13px;min-height:32px';
          for(const [value,title] of Object.entries(scopes)){
            const option=document.createElement('option');
            option.value=value;
            option.textContent=(mobile||docked?'应用于 · ':'')+title;
            scope.append(option);
          }
          scope.value=entry.scope;
          scope.onchange=()=>{
            const value=scope.value;
            if(!actions.editing()){scope.value=entry.scope;return;}
            try{
              actions.change(group.value,entry,layer=>({...layer,scope:value}));
              status.textContent='';
            }catch(error){
              scope.value=entry.scope;
              status.textContent=error.message;
            }
          };
          controls.append(scope);
          if(mobile||docked){
            controls.style.flexDirection='column';
            scope.style.width='100%';
            buttons=document.createElement('div');
            buttons.style.display='flex';
            controls.append(buttons);
          }
        }
        if(entry.id && !picking){
          const art=(mobile||docked)&&actions.canManageArt?.(entry);
          const menu=art||canChooseLayerMove(group.value,entry);
          {
            const rename=button(entry,'rename','重命名',!editing);
            rename.title='重命名图层（F2）';
            if(mobile||docked)rename.innerHTML='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M4 16 16 4l4 4L8 20l-5 1zM13 7l4 4"/></svg>';
            buttons.append(rename);
          }
          const text=docked&&!mobile&&actions.canManageText?.(entry);
          if(docked&&!mobile&&(art||text)){
            const copy=button(entry,'copy','复制图层',!editing);
            copy.title='复制图层';
            copy.innerHTML='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 9h11v11H9zM15 6V4H4v11h2"/></svg>';
            buttons.append(copy);
          }
          if(art||text){
            const remove=button(entry,'delete','删除图层',!editing);
            remove.title='删除图层';
            remove.innerHTML='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 10v6M14 10v6"/></svg>';
            buttons.append(remove);
          }
          if(menu){
            const more=button(entry,'manage','更多',!editing);
            more.innerHTML='<svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true"><circle cx="3" cy="9" r="1.5"/><circle cx="9" cy="9" r="1.5"/><circle cx="15" cy="9" r="1.5"/></svg>';
            more.title='更多';
            more.setAttribute('aria-haspopup','dialog');
            buttons.append(more);
          }
        }
        if (picking && available.includes(entry) && !entry.bundle) {
          const check = document.createElement('input');
          check.type = 'checkbox';
          check.checked = marked.has(entry.key);
          check.disabled = !editing;
          check.dataset.layerControl = entry.key+'|mark';
          check.setAttribute('aria-label','选择图层 · '+entry.label);
          check.addEventListener('change',()=>{
            if (check.checked) marked.add(entry.key);
            else marked.delete(entry.key);
            status.textContent = '';
            actions.setChecked?.(group.value,available.filter(row=>marked.has(row.key)),check.checked?entry:null);
            syncTogether(actions.editing());
          });
          buttons.append(check);
        }
        if (!entry.pivot&&!entry.selectOnly) buttons.append(button(entry,'visibility',entry.shown ? '隐藏' : '显示',!editing));
        if (!mobile && !docked && entry.up !== undefined) {
          const flow = group.value === 'footerText';
          buttons.append(button(entry,'up',flow ? '上移' : '前移',!editing || !entry.up),
            button(entry,'down',flow ? '下移' : '后移',!editing || !entry.down));
        }
        line.append(controls);
        list.append(line);
      }
    }
    if (!list.childElementCount) list.textContent = group.value ? '这个区域还没有图层。' : '当前没有对应图层，可从上方选择其他区域。';
    if (focusKey) {
      const controls = [...list.querySelectorAll('[data-layer-control]')];
      const match = controls.find(control=>control.dataset.layerControl === focusKey && !control.disabled);
      const fallback = controls.find(control=>control.dataset.layerControl === focusKey.replace(/\|[^|]+$/u,'|select') && !control.disabled);
      (match || fallback || group).focus({preventScroll:true});
    }
  }
  together.addEventListener('click',()=>{
    if (!actions.editing() || marked.size < 2) return;
    const entries = candidates.filter(entry=>marked.has(entry.key));
    status.textContent = actions.moveTogether(entries) ?? '';
  });
  group.addEventListener('change',()=>{picking=false; actions.browse?.(group.value);panel.scrollTop=0;closeMove();marked.clear();status.textContent = '';present(); });
  closeButton.addEventListener('click',()=>actions.close(true));
  moveForm.querySelector('[data-layer-move-cancel]').addEventListener('click',()=>closeMove(true));
  moveForm.addEventListener('submit',event=>{
    event.preventDefault();
    if (!moveRequest || !actions.editing()) return;
    const {group:from,entry} = moveRequest, target = destination.value;
    try {
      actions.move(from,entry,target);
      group.value = target;
      present();
      const control = [...list.querySelectorAll('[data-layer-control]')].find(node=>node.dataset.layerControl === entry.key+'|select');
      (control || group).focus({preventScroll:true});
      status.textContent = '已移动到「'+layerGroups[target]+'」。';
    } catch (error) { status.textContent = error.message; }
  });
  return {
    get active() { return !panel.hidden; },
    get contextEnabled(){return !picking&&actions.contextAllowed?.()!==false;},
    openContext,
    open(key,control,{focus=true}={}) {
      if(group.value!==key){picking=false;marked.clear()}
      group.value = key==='' && panel.hasAttribute('data-docked') ? '' : Object.hasOwn(layerGroups,key) ? key : 'head:home';
      panel.scrollTop=0;
      panel.hidden = false;
      trigger = control;
      status.textContent = '';
      present();
      if(focus&&!panel.closest('[data-workbench-mobile]'))group.focus({preventScroll:true});
    },
    setGroup(key) {
      if(group.value===key||(!Object.hasOwn(layerGroups,key)&&key!==''))return;
      panel.scrollTop=0;
      closeMove();marked.clear();status.textContent='';group.value=key;list.scrollTop=0;present();
    },
    close(restore=false) {
      if (panel.hidden) return;
      actions.layerBrush?.stop();
      dismissContext();
      artMenu.close();renameDialog.close();shiftDialog.close();picking=false;
      cancelDrag?.();
      closeMove();
      marked.clear();
      signature = '';
      panel.hidden = true;
      if (restore) trigger?.focus({preventScroll:true});
      trigger = null;
    },
    cancelMove:closeMove,
    present,
  };
}
