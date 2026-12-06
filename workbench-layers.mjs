import {AVATAR_IN_ORDER} from './avatar-attached.mjs';
import {metadataArrangement} from './chat-metadata.mjs';
import {HOME_OBJECTS,normalizeHomeNative} from './home-native.mjs';
import {editPageHeadContent,PAGE_HEAD_WORD_LIMIT} from './page-head-content.mjs';
import {ART_LIMIT,reshapeArt} from './send-art-model.mjs';
import {imageBytes,MAX_WORK_IMAGE_BYTES} from './send-icon-assets.mjs';
import {pageObjectId,TAVERN_PAGES} from './tavern-page-roots.mjs';
import {uniqueId} from './unique-id.mjs';

const artAreas = {
  cardArt:'整条消息 / 自定义装饰',footerArt:'消息底部 / 图片与形状',
  reasoningArt:'思维链 / 自定义装饰',sendArt:'消息输入区 / 自定义装饰',
};
const pages = {home:{name:'首页'},...TAVERN_PAGES};
export const layerGroups = {
  ...Object.fromEntries(Object.entries(pages).map(([page,entry])=>['head:'+page,entry.name+' / 顶部'])),
  avatarDecor:'头像区 / 文字、图片与形状',avatarAttached:'头像区 / 随头像移动的装饰',
  footerText:'消息底部 / 装饰文字',...artAreas,
};
export const homeLayerChoice = 'homeLayers';

export function layerGroupFor(object,section) {
  if (Object.hasOwn(HOME_OBJECTS,object) || object === homeLayerChoice) return 'head:home';
  if (object?.startsWith('page:')) return 'head:'+object.split(':')[1];
  if (object === 'avatarText' || object === 'avatarArt') return 'avatarDecor';
  if (Object.hasOwn(layerGroups,object)) return object;
  if (section === '聊天 / 头像区' || section?.startsWith('聊天 / 头像区 / ')) return 'avatarDecor';
  if (section === '聊天 / 思维链') return 'reasoningArt';
  if (section === '聊天 / 正文' || section === '聊天 / 整条消息') return 'cardArt';
  if (section === '聊天 / 消息输入区' || section?.startsWith('聊天 / 消息输入区 / ')) return 'sendArt';
  return 'head:home';
}

const orderInfo = (index,last)=>({up:index > 0,down:index < last});
const name = layer=>(layer.name ?? layer.content?.trim() ?? layer.text?.trim()) || '装饰文字';
const kindLabel = {image:'图片',shape:'形状',text:'文字'};
function row(layer,object,index,last,key=layer.id) {
  return {key,object,id:layer.id,label:name(layer),kind:kindLabel[layer.kind] ?? '文字',
    shown:layer.visible !== false,scope:layer.scope,portable:canMoveMessageLayer(layer),...orderInfo(index,last)};
}

export function layerRows(group,get,avatar,metadata) {
  if (group.startsWith('head:')) {
    const page = group.slice(5), head = get('pageHeadContent')?.pages[page];
    const fixed = page === 'home' ? Object.entries(HOME_OBJECTS).map(([id,item])=>({
      key:'native:'+id,object:id,label:item.name,kind:'酒馆原生',native:true,shown:!get('homeNative')?.[id]?.hidden,
    })) : [];
    if (head?.title?.text?.trim()) fixed.push({key:'title',object:pageObjectId(page,'newTitle'),
      label:'自定义工坊标题',kind:'文字',shown:head.title.visible !== false});
    if (head?.image) fixed.push({key:'image',object:pageObjectId(page,'mainImage'),
      label:'顶部主图',kind:'图片',shown:head.image.visible !== false});
    const layers = [...head?.layers ?? []].reverse();
    const decoration = layers.map((layer,i)=>row(layer,pageObjectId(page,layer.kind === 'text' ? 'headWords' : 'headArt'),
      i,layers.length-1,'layer:'+layer.id));
    return [{label:'固定对象',rows:fixed},{label:'装饰图层 · 从前到后',rows:decoration}].filter(part=>part.rows.length);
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
    return [{label:'与姓名时间同组',rows:fixed},{label:'装饰图层 · 从前到后',rows:ordered}];
  }
  if (group === 'avatarAttached') {
    const attached = avatar?.attached, order = [...attached?.order ?? [AVATAR_IN_ORDER]].reverse();
    return [{label:'随头像移动 · 从前到后',rows:order.map((id,i)=>id === AVATAR_IN_ORDER ?
      {key:id,object:'avatarPhoto',label:'头像本体',kind:'分界',shown:true,pivot:true} :
      row(attached.layers.find(layer=>layer.id === id),group,i,order.length-1))}];
  }
  const flow = group === 'footerText', value = get(group);
  const layers = flow ? value ?? [] : [...value?.layers ?? []].reverse();
  return [{label:flow ? '楼尾文字 · 从上到下' : '装饰图层 · 从前到后',
    rows:layers.map((layer,i)=>row(layer,group,i,layers.length-1))}];
}

function swap(items,index,next) {
  const result = [...items];
  [result[index],result[next]] = [result[next],result[index]];
  return result;
}

function changeItems(items,matches,action,reversed) {
  const index = items.findIndex(matches);
  if (index < 0) return items;
  if (action === 'visibility') return items.map((item,i)=>i === index ? {...item,visible:item.visible === false} : item);
  const step = (action === 'up') === reversed ? 1 : -1;
  return swap(items,index,index+step);
}

export function editLayerGroup(group,entry,action,get,avatar) {
  if (!['up','down','visibility'].includes(action) || entry.pivot ||
      action !== 'visibility' && !entry[action]) return null;
  const matches = item=>item.id === entry.id;
  if (group.startsWith('head:')) {
    const page = group.slice(5), content = get('pageHeadContent'), head = content?.pages[page];
    if (entry.native) {
      const home = {...get('homeNative')}, part = {...home[entry.object]};
      if (part.hidden) delete part.hidden;
      else part.hidden = true;
      home[entry.object] = part;
      const next = normalizeHomeNative(home);
      return {key:'homeNative',value:Object.keys(next).length ? next : null};
    }
    const value = entry.id ?
      editPageHeadContent(content,page,'layers',changeItems(head.layers,matches,action,true)) :
      editPageHeadContent(content,page,entry.key,{...head[entry.key],visible:!entry.shown});
    return {key:'pageHeadContent',value};
  }
  if (group === 'avatarDecor' || group === 'avatarAttached') {
    const attached = group === 'avatarAttached', scene = attached ? avatar.attached : avatar;
    const kind = attached ? 'layers' : entry.object === 'avatarText' ? 'text' : 'art';
    const next = {...scene};
    if (action === 'visibility') next[kind] = changeItems(scene[kind],matches,action,true);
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
  return !!entry.id && (isHead(group) || entry.portable && messageLayerGroups.includes(group));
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
  <label class="field">查看区域<select data-layer-group>${Object.entries(layerGroups).map(([key,label])=>`<option value="${key}">${label}</option>`).join('')}</select></label>
  <p class="subtle" data-layer-help></p>
  <button type="button" data-layer-move-together hidden disabled>一起移动</button>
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
  const marked = new Set();
  let candidates = [];
  const scopes = {both:'双方',ai:'仅 AI',user:'仅用户'};
  function closeMove(restore=false) {
    if (!moveRequest) return;
    const {key} = moveRequest.entry;
    moveRequest = null;
    moveForm.hidden = true;
    if (restore) {
      const control = [...list.querySelectorAll('[data-layer-control]')].find(node=>node.dataset.layerControl === key+'|move');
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
  function syncTogether(editing) {
    together.hidden = candidates.length < 2;
    together.disabled = !editing || marked.size < 2;
  }
  function present() {
    if (panel.hidden) return;
    const editing = actions.editing(), groups = actions.rows(group.value);
    const next = JSON.stringify([editing,group.value,groups]);
    if (signature === next) return;
    closeMove();
    signature = next;
    const focused = root.activeElement;
    const focusKey = focused?.dataset.layerControl;
    list.replaceChildren();
    candidates = group.value === 'avatarDecor' ? groups.flatMap(part=>part.rows).filter(entry=>entry.canMoveTogether) : [];
    for (const key of marked) if (!candidates.some(entry=>entry.key === key)) marked.delete(key);
    syncTogether(editing);
    help.textContent = editing ? '在同一组内调整顺序。点图层名称可打开属性。' : '切到编辑后可调整图层。';
    if (editing && candidates.length >= 2) help.textContent += '勾选要一起移动的图层。';
    function button(entry,action,label,disabled=false) {
      const control = document.createElement('button');
      control.type = 'button';
      control.dataset.layerControl = entry.key+'|'+action;
      control.textContent = label;
      control.disabled = disabled;
      if (action !== 'select') control.setAttribute('aria-label',entry.label+' · '+label);
      control.addEventListener('click',()=>{
        status.textContent = '';
        if (!actions.editing()) return;
        if (action === 'select') actions.select(entry);
        else if (action === 'move') openMove(entry);
        else try { actions.change(group.value,entry,action); }
        catch(error) { status.textContent = error.message; }
      });
      return control;
    }
    for (const part of groups) {
      if (!part.rows.length) continue;
      const title = document.createElement('h3');
      title.textContent = part.label;
      list.append(title);
      for (const entry of part.rows) {
        const line = document.createElement('div');
        line.className = 'workbench-layer-row';
        line.dataset.layerKey = entry.key;
        const label = button(entry,'select',entry.label,!editing);
        const detail = document.createElement('small');
        detail.textContent = [entry.kind,scopes[entry.scope],entry.shown ? entry.native ? '随酒馆显示' : '' : '已隐藏']
          .filter(Boolean).join(' · ');
        line.append(label,detail);
        const controls = document.createElement('div');
        if (candidates.length >= 2 && entry.canMoveTogether) {
          const check = document.createElement('input');
          check.type = 'checkbox';
          check.checked = marked.has(entry.key);
          check.disabled = !editing;
          check.dataset.layerControl = entry.key+'|mark';
          check.setAttribute('aria-label','选中'+entry.label+'一起移动');
          check.addEventListener('change',()=>{
            if (check.checked) marked.add(entry.key);
            else marked.delete(entry.key);
            status.textContent = '';
            syncTogether(actions.editing());
          });
          controls.append(check);
        }
        if (!entry.pivot) controls.append(button(entry,'visibility',entry.shown ? '隐藏' : '显示',!editing));
        if (entry.up !== undefined) {
          const flow = group.value === 'footerText';
          controls.append(button(entry,'up',flow ? '上移' : '前移',!editing || !entry.up),
            button(entry,'down',flow ? '下移' : '后移',!editing || !entry.down));
        }
        if (canChooseLayerMove(group.value,entry)) controls.append(button(entry,'move','移动到',!editing));
        line.append(controls);
        list.append(line);
      }
    }
    if (!list.childElementCount) list.textContent = '这个区域还没有图层。';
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
  group.addEventListener('change',()=>{ closeMove();marked.clear();status.textContent = '';present(); });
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
    open(key,control) {
      group.value = Object.hasOwn(layerGroups,key) ? key : 'head:home';
      panel.hidden = false;
      trigger = control;
      status.textContent = '';
      present();
      group.focus({preventScroll:true});
    },
    close(restore=false) {
      if (panel.hidden) return;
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
