import {TAVERN_PAGES} from './tavern-page-roots.mjs';

const zones = {topbar:'顶栏',card:'消息卡片',send:'输入区',recent:'最近聊天',
  ...Object.fromEntries(Object.entries(TAVERN_PAGES).map(([id,page])=>[id,page.name]))};
function materialAt(get,id){
  switch(id){
    case 'topbar': return (get('topbarIsland')?.enabled?get('topbarIsland').appearance:get('topbarAppearance'))?.material;
    case 'card': return get('cardAppearance')?.material;
    case 'send': return get('sendMaterial');
    case 'recent': return get('homeRecentMaterial');
    default: return get('pageSurfaces')?.pages[id]?.material;
  }
}
export function protectedMaterial(get,id){
  const m=materialAt(get,id);
  if(m) return m.mode==='native'||m.mode==='regular'||m.source==='custom';
  switch(id){
    case 'topbar': return !!(get('topbarIsland')?.enabled?get('topbarIsland').appearance:get('topbarAppearance'))?.background;
    case 'card': return !!get('cardAppearance')?.base?.color;
    case 'send': return !!get('sendFrame')?.color;
    case 'recent': return !!get('homeRecentStyle')?.background;
    default: {
      // Artwork is independent of material. Preserve legacy whole-panel overrides.
      const panel=get('pageAppearance')?.[id]?.panel;
      return panel?.mode==='custom'&&!panel.inherit;
    }
  }
}

// Build a partial immutable patch. A single draft transaction also restores
// dormant custom settings, page art and the active island on undo.
// Only a user edit of the shared material enrolls untouched regions.
// Loading, previewing and exporting an older project never writes links.
export function defaultMaterialPatch(read,shared){
  if(!shared)return {};
  const get=id=>id==='sharedGlass'?shared:read(id);
  return materialPatch(get,Object.keys(zones).filter(id=>{
    const local=materialAt(get,id);
    return (!local && !protectedMaterial(get,id)) || (local && local.source==='shared' && ['paper','glass'].includes(local.mode));
  }));
}
export function materialPatch(get,ids){
  const type=get('sharedGlass')?.type;
  if(!['paper','frosted','liquid','none'].includes(type))throw Error('请先选择共用材质。');
  const patch={};
  for(const id of ids){
    if(!Object.hasOwn(zones,id))throw Error('材质区域无效。');
    const original=materialAt(get,id);
    const material={...original,mode:type==='paper'?'paper':'glass',source:'shared'};
    if(original?.mode===material.mode && original.source==='shared')continue;
    if(id==='topbar'){
      const island=get('topbarIsland');
      if(island?.enabled)patch.topbarIsland={...island,appearance:{...island.appearance,material}};
      else patch.topbarAppearance={...get('topbarAppearance'),material};
    } else if(id==='card') patch.cardAppearance={...get('cardAppearance'),material};
    else if(id==='send')patch.sendMaterial=material;
    else if(id==='recent')patch.homeRecentMaterial=material;
    else {
      const prev=get('pageSurfaces');
      patch.pageSurfaces??={images:{},...prev,pages:{...prev?.pages}};
      patch.pageSurfaces.pages[id]={...prev?.pages[id],material};
    }
  }
  return patch;
}

// A material switch and the pages first linked by it share a single undo step.
export function sharedMaterialChange(get,next){
  const prev=get('sharedGlass');
  const family=m=>m?.type==='paper'?'paper':['liquid','frosted'].includes(m?.type)?'glass':null;
  const before=family(prev),after=family(next);
  const patch={sharedGlass:next};
  if(before===after)return patch;
  const saved={...get('savedMaterials')};
  if(before)saved[before]=prev;
  if(after){
    delete saved[after];
    Object.assign(patch,defaultMaterialPatch(get,next));
  }
  if(before||get('savedMaterials'))patch.savedMaterials=Object.keys(saved).length?saved:null;
  return patch;
}
