const names = {bracket:'括线角标',double:'双线角标',fine:'细线角标',loop:'环线角标',ring:'圆环角标',round:'圆角角标'};

export const BUILTIN_IMAGES = Object.freeze(Object.fromEntries(Object.entries(names).map(([key,name])=>{
  const id = 'corner-'+key;
  return [id,{id,name,kind:'image',file:id+'.png',url:new URL('./material-images/'+id+'.png',import.meta.url).href}];
})));
import {ART_SHAPES,createShapeLayer} from './send-art-model.mjs';
import {shapeDataUrl} from './shape-assets.mjs';


export const MATERIAL_SHAPES = Object.freeze(Object.entries(ART_SHAPES).map(([id,name])=>{
  const layer = createShapeLayer(id,()=>id);
  return {id,name,kind:'shape',url:shapeDataUrl({...layer,width:id === 'rectangle' || id === 'heart' || id === 'star' ? 60 : 155})};
}));
