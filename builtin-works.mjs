import {blobToDataUrl} from './image-processing.mjs';
import {MAX_WORK_IMAGE_BYTES,verifyWorkImages} from './send-icon-assets.mjs';
import {normalizeWork} from './work-model.mjs';

const catalog = [
  ['spring','移动-春日来信',760,280],
  ['reading-floral-window-mobile','少女之书（一）- 移动',390,221],
  ['reading-floral-window-pc','少女之书（一）- PC',740,419],
  ['reading-desktop-portrait','少女之书（二）- PC',740,270],
];

const folder = new URL('./materials/builtin-works/',import.meta.url);
const types = {png:'image/png',webp:'image/webp',jpg:'image/jpeg'};

function checkRecipe(id,overrides,width,height) {
  const design = overrides?.avatarScale?.working;
  const area = design?.avatarArea, photos = design?.avatarPhoto;
  const heads = overrides?.pageHeadContent;
  const hasPage = page=>!!heads?.images?.[heads.pages?.[page]?.image?.asset]?.file;
  const hasImageLayer = page=>heads?.pages?.[page]?.layers?.some(layer=>layer.kind === 'image' && heads.images?.[layer.asset]?.file);
  let complete;
  if (id === 'spring') {
    const pages = ['presets','connection','formatting','worldbook','settings','backgrounds','extensions','personas','characters'];
    complete = !!photos?.ai?.widthPx && !!photos?.user?.widthPx && pages.every(hasImageLayer);
  } else if (id === 'reading-desktop-portrait') {
    const banner = design?.avatarDecor?.art?.find(layer=>layer.asset === 'reading-desktop-portrait-banner');
    complete = photos?.common?.widthPx === 88 && hasPage('settings') &&
      !!overrides.avatarDecorAssets?.images?.[banner?.asset]?.file;
  } else {
    const asset = heads?.pages?.formatting?.image?.asset;
    complete = photos?.common?.display === 'fill' && hasPage('home') && hasPage('formatting') &&
      heads.images[asset].file.endsWith('/header-formatting-reed-lake.png');
  }
  if (overrides?.cardLayout?.max !== width || (area?.common ?? area?.ai) !== height || !complete)
    throw Error('作品配置缺少原始构图或关键素材。');
}

export function createBuiltinWorks(fetchFile=fetch,encode=blobToDataUrl,verify=verifyWorkImages) {
  return catalog.map(([id,name,width,height])=>({id,name,async load() {
    async function read(path) {
      try {
        const response = await fetchFile(new URL(path,folder));
        if (!response.ok) throw Error('HTTP '+response.status);
        return response;
      } catch (error) {
        throw Error('未能读取 '+path.split('/').at(-1),{cause:error});
      }
    }
    try {
      const {overrides} = await (await read(id+'.json')).json();
      checkRecipe(id,overrides,width,height);
      const pending = new Map();
      let bytes = 0;
      async function loadAsset(file) {
        const mime = types[file.split('.').at(-1)];
        const original = await (await read('images/'+file)).blob();
        bytes += original.size;
        if (!original.size || bytes > MAX_WORK_IMAGE_BYTES) throw Error('作品图片大小无效。');
        const image = await encode(new Blob([original],{type:mime}));
        await verify({images:{asset:{image}}});
        return image;
      }
      async function hydrate(value) {
        if (!value || typeof value !== 'object') return value;
        if (Array.isArray(value)) return Promise.all(value.map(hydrate));
        if (Object.hasOwn(value,'file') && Object.hasOwn(value,'name')) {
          const {file} = value;
          if (typeof file !== 'string' || !/^(?:[a-z0-9-]+\/)*[a-z0-9_-]+\.(png|webp|jpg)$/u.test(file))
            throw Error('作品图片路径无效。');
          if (!pending.has(file)) pending.set(file,loadAsset(file));
          return {name:value.name,image:await pending.get(file)};
        }
        return Object.fromEntries(await Promise.all(Object.entries(value).map(async ([key,item])=>[key,await hydrate(item)])));
      }
      return normalizeWork({name,overrides:await hydrate(overrides)});
    } catch (error) {
      throw Error('无法加载内置作品「'+name+'」。'+error.message,{cause:error});
    }
  }}));
}
