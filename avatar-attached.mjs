import {ART_LIMIT,moveArtLayer,normalizeArtLayer} from './send-art-model.mjs';

export const AVATAR_IN_ORDER = 'avatar';
const roles = ['ai','user'];
const dimensions = ['width','height','x','y'];
const record = value=>value && typeof value === 'object' && !Array.isArray(value);
const pxValue = value=>Math.round(value*10000)/10000;
const applies = (layer,role)=>layer.scope === 'both' || layer.scope === role;

export function normalizeAttached(value,scaled=false) {
  if (!record(value) || Object.keys(value).some(key=>!['layers','order','pixels'].includes(key)) ||
      !Array.isArray(value.layers) || value.layers.length > ART_LIMIT) throw Error('随头像移动的装饰无效。');
  const layers = value.layers.map(entry=>{
    if (!record(entry) || !['both',...roles].includes(entry.scope)) throw Error('随头像移动的装饰范围无效。');
    const {scope,...layer} = entry;
    const item = normalizeArtLayer(layer,{attached:true});
    if (scaled && (item.widthUnit !== 'px' || item.offsetUnit !== 'px' || item.kind === 'image' && item.imageSizing.heightUnit !== 'px'))
      throw Error('随卡片大小缩放时，随头像移动的装饰须使用像素。');
    return {...item,scope};
  });
  const ids = new Set(layers.map(layer=>layer.id)), order = value.order;
  if (ids.size !== layers.length || ids.has(AVATAR_IN_ORDER) || !Array.isArray(order) || order.length !== layers.length+1 ||
      new Set(order).size !== order.length || !order.includes(AVATAR_IN_ORDER) || order.some(id=>id !== AVATAR_IN_ORDER && !ids.has(id)))
    throw Error('随头像移动的图层顺序无效。');
  const result = {layers,order:[...order]};
  if (value.pixels !== undefined) {
    if (!scaled || !record(value.pixels) || Object.keys(value.pixels).some(role=>!roles.includes(role))) throw Error('无效的头像装饰像素基准。');
    const pixels = {};
    for (const [role,entries] of Object.entries(value.pixels)) {
      if (!record(entries)) throw Error('无效的头像装饰像素基准。');
      for (const [id,fields] of Object.entries(entries)) {
        if (!ids.has(id) || !record(fields) || Object.entries(fields).some(([field,number])=>!dimensions.includes(field) ||
          !Number.isFinite(number) || number > 20000 || number < (['x','y'].includes(field) ? -20000 : .01)))
          throw Error('无效的头像装饰像素基准。');
      }
      if (Object.keys(entries).length) pixels[role] = entries;
    }
    if (Object.keys(pixels).length) result.pixels = pixels;
  }
  return result;
}

function dimension(layer,key) { return key === 'height' && layer.kind === 'image' ? layer.imageSizing.height : layer[key]; }
function setDimension(layer,key,value) {
  if (key === 'height' && layer.kind === 'image') layer.imageSizing = {...layer.imageSizing,height:value};
  else layer[key] = value;
}

export function attachedForRole(scene,layer,role) {
  const changes = scene?.pixels?.[role]?.[layer.id];
  if (!changes) return layer;
  const next = {...layer};
  for (const [key,value] of Object.entries(changes)) setDimension(next,key,value);
  return next;
}

export function preserveAttachedEdit(layer,displayed,edited) {
  const next = {...edited};
  const changed = dimensions.filter(key=>dimension(displayed,key) !== dimension(edited,key));
  for (const key of dimensions) if (!changed.includes(key)) setDimension(next,key,dimension(layer,key));
  return {layer:next,changed};
}

function inPixels(layer,box) {
  const next = {...layer,widthUnit:'px',offsetUnit:'px'};
  if (layer.widthUnit === 'percent') next.width = Math.max(.01,pxValue(layer.width*box.width/100));
  if (layer.offsetUnit === 'percent') {
    next.x = pxValue(layer.x*box.width/100);
    next.y = pxValue(layer.y*box.height/100);
  }
  if (layer.kind === 'image' && layer.imageSizing.heightUnit === 'percent')
    next.imageSizing = {...layer.imageSizing,height:Math.max(.01,pxValue(layer.imageSizing.height*box.height/100)),heightUnit:'px'};
  return next;
}

export function attachedPixelDesign(scene,boxes) {
  if (!scene) return undefined;
  const sources = {}, layers = scene.layers.map(layer=>{
    if (layer.widthUnit !== 'percent' && layer.offsetUnit !== 'percent' && layer.imageSizing?.heightUnit !== 'percent') return layer;
    const visibleRoles = roles.filter(role=>applies(layer,role));
    if (visibleRoles.some(role=>!(boxes[role]?.width > 0) || !(boxes[role]?.height > 0)))
      throw Error('请先打开含对应头像的聊天，再将装饰的百分比换算为像素。');
    const designs = visibleRoles.map(role=>inPixels(layer,boxes[role]));
    for (const [index,role] of visibleRoles.entries()) {
      const values = Object.fromEntries(dimensions.filter(key=>dimension(designs[index],key) !== dimension(designs[0],key))
        .map(key=>[key,dimension(designs[index],key)]));
      if (Object.keys(values).length) (sources[role] ??= {})[layer.id] = values;
    }
    return designs[0];
  });
  return normalizeAttached({layers,order:scene.order,pixels:sources},true);
}

export function updateAttached(scene,layers,scaled,order,copied,override) {
  const ids = layers.map(layer=>layer.id), allowed = new Set(ids);
  const prior = (scene?.order ?? [AVATAR_IN_ORDER]).filter(id=>id === AVATAR_IN_ORDER || allowed.has(id));
  const nextOrder = order ?? [...prior,...ids.filter(id=>!prior.includes(id))];
  const pixels = {};
  for (const [role,entries] of Object.entries(scene?.pixels ?? {})) {
    const values = {};
    for (const item of layers) {
      const oldId = copied?.newId === item.id ? copied.oldId : item.id;
      const fields = entries[oldId], old = scene.layers.find(layer=>layer.id === oldId);
      if (!fields || !old) continue;
      const unchanged = Object.fromEntries(Object.entries(fields).filter(([key])=>dimension(item,key) === dimension(old,key) &&
        (override?.id !== item.id || !override.keys.includes(key))));
      if (Object.keys(unchanged).length) values[item.id] = unchanged;
    }
    if (Object.keys(values).length) pixels[role] = values;
  }
  return layers.length ? normalizeAttached({layers,order:nextOrder,...scaled && {pixels}},scaled) : undefined;
}

export function moveAttached(order,id,direction,target) {
  if (direction !== 'drop') return moveArtLayer(order.map(id=>({id})),id,direction).map(item=>item.id);
  const from = order.indexOf(id), to = order.indexOf(target);
  if (from < 0 || to < 0 || from === to || id === AVATAR_IN_ORDER) return order;
  const result = [...order];
  result.splice(to,0,result.splice(from,1)[0]);
  return result;
}
