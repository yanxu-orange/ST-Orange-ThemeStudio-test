import {decorationCss} from './decoration-text.mjs';
import {FOOTER_TEXT_DEFAULTS,normalizeFooterText} from './footer-text.mjs';
import {fontFamily} from './font-library.mjs';
import {ART_LIMIT,normalizeArtLayer} from './send-art-model.mjs';
import {normalizeWorkImages} from './send-icon-assets.mjs';
import {reconcileAvatarLayerStack,withAvatarLayerStack} from './avatar-layer-order.mjs';
import {normalizeAttached} from './avatar-attached.mjs';

const record = value=>value && typeof value === 'object' && !Array.isArray(value);
export const avatarWords = { ...FOOTER_TEXT_DEFAULTS,widthMode:'auto' };

export function normalizeAvatarDecor(value,scaled=false) {
  if (!record(value) || Object.keys(value).some(key=>!['text','art','order','attached','stack'].includes(key))) throw Error('头像区装饰无效。');
  const text = normalizeFooterText(value.text ?? [],{avatar:true});
  if (!Array.isArray(value.art ?? []) || (value.art?.length ?? 0) > ART_LIMIT) throw Error('最多添加 20 个头像区素材。');
  const art = (value.art ?? []).map(entry=>{
    if (!record(entry) || !['ai','user','both'].includes(entry.scope)) throw Error('头像区装饰的应用范围无效。');
    const {scope,...layer} = entry;
    return {...normalizeArtLayer(layer,{avatarIndependent:true}),scope};
  });
  if (new Set(art.map(item=>item.id)).size !== art.length) throw Error('头像区装饰编号重复。');
  const keys = new Set([...art.map(item=>'art:'+item.id),...text.map(item=>'text:'+item.id)]);
  const order = value.order ?? [...keys];
  if (!Array.isArray(order) || order.length !== keys.size || new Set(order).size !== keys.size || order.some(key=>!keys.has(key)))
    throw Error('头像区装饰的图层顺序无效。');
  const attached = value.attached === undefined ? undefined : normalizeAttached(value.attached,scaled);
  const scene={text,art,order,...attached?.layers.length && {attached}};
  if(value.stack===undefined)return scene;
  return withAvatarLayerStack({...scene,stack:value.stack});
}

export function updateAvatarDecor(value,kind,items,scaled=false) {
  const next = {...value,[kind]:items};
  let index = 0;
  const keys = items.map(item=>kind+':'+item.id);
  const keySet = new Set(keys);
  next.order = (value?.order ?? []).filter(key=>!key.startsWith(kind+':') || keySet.has(key))
    .map(key=>key.startsWith(kind+':') ? keys[index++] : key);
  next.order.push(...keys.slice(index));
  const parsed = normalizeAvatarDecor(reconcileAvatarLayerStack(value,next),scaled);
  return parsed.order.length || parsed.attached?.layers.length ? parsed : null;
}

export function avatarDecorReferences(decor,scale) {
  const refs = new Set();
  for (const scene of [decor,scale?.working?.avatarDecor]) for (const layer of [...scene?.art ?? [],...scene?.attached?.layers ?? []]) {
    if (layer.kind === 'image') refs.add(layer.asset);
  }
  return refs;
}

export function normalizeAvatarDecorAssets(assets,refs) {
  if (!record(assets) || Object.keys(assets).some(key=>key !== 'images')) throw Error('头像区装饰素材无效。');
  return {images:normalizeWorkImages(assets.images,refs,{external:true})};
}

export function avatarTextCss(item,scale=1,fixedFont=false) {
  const values = {...avatarWords,...item};
  const font = values.fontSource === 'library' && fontFamily(values.font);
  const width = values.widthMode === 'custom' ? values.width+'%' : 'max-content';
  const css = {
    ...decorationCss(item),
    width,left:values.x+'%',top:values.y*scale+'px',transform:'scaleX('+values.scaleX+')',
    'font-size':values.size*(fixedFont ? 1 : scale)+'px','line-height':values.lineHeight,
    ...(font ? {'font-family':'"'+font+'",var(--mainFontFamily,serif)'} : {}),
    ...(values.weight ? {'font-weight':values.weight} : {}),...(values.color ? {color:values.color} : {}),
  };
  return Object.entries(css).map(([key,value])=>key+':'+value).join(';');
}
