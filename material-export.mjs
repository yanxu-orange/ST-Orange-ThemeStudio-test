import {validEmbeddedImage} from './image-sources.mjs';
import {exportAddress} from './material-export-registry.mjs';

export class MaterialLinkReadError extends Error {}

async function readLink(registry,id) {
  try {
    return exportAddress(await registry.get(id));
  } catch (cause) {
    throw new MaterialLinkReadError('无法读取素材外链，已暂停导出。请重试。',{cause});
  }
}

export async function transformMaterialExport(document,registry) {
  const output = structuredClone(document);
  const addresses = new Map();
  async function visit(node) {
    if (!node || typeof node !== 'object') return;
    for (const [field,value] of Object.entries(node)) {
      if (typeof value === 'string' && value.startsWith('data:image/')) {
        const id = node[`${field}AssetId`];
        if (typeof id === 'string' && id) {
          if (!addresses.has(id)) addresses.set(id, readLink(registry,id));
          const url = await addresses.get(id);
          if (url) node[field] = url;
        }
      } else if (value && typeof value === 'object') await visit(value);
    }
  }
  await visit(output);
  return output;
}

export function preserveMaterialIdentities(source,target) {
  if (!source || !target || typeof source !== 'object' || typeof target !== 'object') return target;
  for (const [field,value] of Object.entries(target)) {
    if (typeof value === 'string' && value.startsWith('data:image/') && source[field] === value) {
      const id=source[`${field}AssetId`];
      if (typeof id==='string' && /^[\w-]{1,80}$/.test(id)) target[`${field}AssetId`]=id;
    } else if (value && typeof value==='object') preserveMaterialIdentities(source[field],value);
  }
  return target;
}

export function materialIdentityImages(document) {
  const images = new Map();
  function visit(node) {
    if (!node || typeof node !== 'object') return;
    for (const [field,value] of Object.entries(node)) {
      if (typeof value === 'string' && value.startsWith('data:image/')) {
        const id = node[`${field}AssetId`];
        if (typeof id === 'string' && /^[\w-]{1,80}$/.test(id) && !images.has(id) && validEmbeddedImage(value)) images.set(id,value);
      } else if (value && typeof value === 'object') visit(value);
    }
  }
  visit(document);
  return images;
}
