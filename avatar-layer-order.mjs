/*
 * Pure ordering model shared by preview/drag and export. A layer's coordinate
 * reference is part of its kind, never inferred from which side of the photo
 * marker it occupies. Old work is read without rewriting or asking it to opt in.
 * This module deliberately does not switch the saved-work schema on its own.
 */
export const AVATAR_LAYER = 'avatar';
const prefixes = Object.freeze({art:'art:',text:'text:',attached:'attached:'});
const channels = Object.freeze(['ai','user']);
const applicable = (layer,role) => !role || !layer || layer.scope === undefined || layer.scope==='both' || layer.scope===role;
const own = (xs,id) => xs.get(id);

function inventory(decor={}) {
  const map=new Map([[AVATAR_LAYER,{id:AVATAR_LAYER,kind:'photo',reference:'photo'}]]);
  for(const [kind,items] of Object.entries({art:decor?.art??[],text:decor?.text??[],attached:decor?.attached?.layers??[]})){
    for(const layer of items) {
      const id=prefixes[kind]+layer.id;
      if(map.has(id))throw Error('头像图层编号重复：'+id);
      map.set(id,{id,kind,reference:kind==='attached'?'photo':'area',layer});
    }
  }
  return map;
}

function exactOrder(order,keys,label){
  if(!Array.isArray(order)||order.length!==keys.size||new Set(order).size!==order.length||order.some(id=>!keys.has(id)))
    throw Error(label+'的图层顺序无效。');
  return order;
}

function legacySequence(decor, map) {
  const free=new Set([...map].filter(([,item])=>item.reference==='area').map(([key])=>key));
  const legacyFree=exactOrder(decor?.order??[...free],free,'原头像区自由装饰');
  const linked=new Set([AVATAR_LAYER,...(decor?.attached?.layers??[]).map(layer=>layer.id)]);
  const old=exactOrder(decor?.attached?.order??[...linked],linked,'原随头像移动装饰');
  const key=id=>id===AVATAR_LAYER?id:prefixes.attached+id;
  return [...legacyFree,...old.map(key)];
}

function resolveOrder(decor,map,workingOrder) {
  if(workingOrder!==undefined)
    return exactOrder(workingOrder,map,'统一头像区');
  // Future persistence can use canonical order only after all consumers are
  // wired. Using the avatar sentinel distinguishes it from legacy free order.
  const stack=decor?.stack;
  if(stack!==undefined){
    if(!stack||stack.version!==1||Object.keys(stack).some(key=>!['version','order'].includes(key)))
      throw Error('头像统一图层版本无效。');
    return exactOrder(stack.order,map,'统一头像区');
  }
  const stored=decor?.order;
  if(Array.isArray(stored)&&stored.includes(AVATAR_LAYER))
    return exactOrder(stored,map,'统一头像区');
  return legacySequence(decor,map);
}

export function resolveAvatarLayers(decor,role,workingOrder) {
  if(role!==undefined&&!channels.includes(role))throw Error('无效的头像图层角色。');
  const map=inventory(decor);
  const all=resolveOrder(decor,map,workingOrder);
  const pivot=all.indexOf(AVATAR_LAYER);
  const layers=all.flatMap((id,index)=>{
    const descriptor=own(map,id);
    return applicable(descriptor.layer,role)?[{...descriptor,depth:index===pivot?'photo':index<pivot?'back':'front',index}]:[];
  });
  return {order:[...all],layers};
}

// Visibility is a paint projection. Hidden layers keep their saved position
// so re-enabling or switching roles never renumbers a neighbouring layer.
export function avatarPaintPlan(decor,role){
  const {order,layers}=resolveAvatarLayers(decor,role);
  const visible=layers.filter(({kind,layer})=>kind==='photo'||layer.visible!==false&&
    (kind==='text'?!!layer.content.trim():layer.opacity>0));
  return {order,layers:visible,ranks:new Map(visible.map(item=>[item.id,item.index]))};
}

export function avatarPaintRuns(plan){
  const runs=[];
  for(const item of plan.layers){
    const last=runs.at(-1);
    if(item.kind==='art'&&last?.kind==='art'&&!!last.layer.extendToBody===!!item.layer.extendToBody)
      last.run.push(item.layer);
    else runs.push({...item,run:item.layer?[item.layer]:[]});
  }
  return runs;
}

// 'before' / 'after' means literal list order (back to front), not screen X or
// photo-local position. A role-filtered UI can invoke this with the complete
// order; unselected entries retain their relative ordering.
export function moveAvatarLayer(decor,id,target,side,workingOrder) {
  const {order}=resolveAvatarLayers(decor,undefined,workingOrder);
  if(side!=='before'&&side!=='after')throw Error('需要选择目标图层的前或后。');
  if(id===AVATAR_LAYER)throw Error('头像是图层分界；拖动素材改变前后。');
  if(!order.includes(id)||!order.includes(target))throw Error('找不到要调整的头像图层。');
  if(id===target)return order;
  order.splice(order.indexOf(id),1);
  order.splice(order.indexOf(target)+Number(side==='after'),0,id);
  return order;
}

// Runtime placement and legacy serialization consume projections, not a
// second independently editable order. Adapters must not treat a projection
// as a complete substitute for a new order in the static exporter.
export function avatarLayerProjections(decor,workingOrder) {
  const {layers}=resolveAvatarLayers(decor,undefined,workingOrder);
  return {
    order:layers.filter(x=>x.reference==='area').map(x=>x.id),
    attachedOrder:layers.flatMap(x=>x.kind==='photo'?[AVATAR_LAYER]:x.kind==='attached'?[x.layer.id]:[]),
  };
}

// Only this adapter projects versioned stack into the legacy free/attached
// views. Those projections are retained so existing geometry and editing
// helpers can use them; they are never independent truth for depth.
export function withAvatarLayerStack(decor,order) {
  const plan=resolveAvatarLayers(decor,undefined,order).order;
  const {order:free,attachedOrder}=avatarLayerProjections(decor,plan);
  return {...decor, order:free, ...decor.attached&&{attached:{...decor.attached,order:attachedOrder}},
    stack:{version:1,order:plan}};
}

// Membership edits (add/copy/remove) use legacy field collections, but their
// depth is stable for retained entries. New free items default behind the old
// following layers, and attached items honor their requested side; the
// earlier/later text or image movement action must call moveAvatarLayer.
export function reconcileAvatarLayerStack(previous,next) {
  if(!previous?.stack)return next;
  const members=inventory(next);
  const kept=resolveAvatarLayers(previous).order.filter(id=>members.has(id));
  const old=new Set(kept), linked=next.attached?.order??[AVATAR_LAYER];
  const split=linked.indexOf(AVATAR_LAYER);
  const back=new Set(linked.slice(0,split).map(id=>prefixes.attached+id));
  const additions=[...members].filter(([id])=>!old.has(id));
  for(const [id,{reference}] of additions){
    let position=kept.indexOf(AVATAR_LAYER);
    if(reference==='area'){
      const firstLinked=kept.slice(0,position).findIndex(key=>key.startsWith(prefixes.attached));
      if(firstLinked>=0)position=firstLinked;
    }else if(!back.has(id))position=kept.length;
    kept.splice(position,0,id);
  }
  return withAvatarLayerStack(next,kept);
}
