import {normalizeGlass} from './glass-material.mjs';
export const GLASS_PRESET_PROPERTY='--huijing-theme-glass-material';
export const GLASS_PRESET_IDS=Object.freeze(['A','B','C','D','E']);
export const validGlassChoice=value=>GLASS_PRESET_IDS.includes(value);

// An explicit, fully declared contract. Invalid or partial declarations are
// ignored rather than replacing any existing theme's glass behavior.
export function readGlassPresets(roots) {
  const initial=roots.get(GLASS_PRESET_PROPERTY);
  if(!validGlassChoice(initial))return null;
  const presets={};
  try {
    for(const id of ['D','E']) {
      const prefix=GLASS_PRESET_PROPERTY+'-'+id.toLowerCase()+'-';
      const settings={type:'liquid',color:roots.get(prefix+'color')};
      for(const key of ['opacity','blur','refraction','highlight']) {
        const raw=roots.get(prefix+key);
        if(typeof raw!=='string'||!/^\d+(?:\.\d+)?$/u.test(raw))return null;
        settings[key]=Number(raw);
      }
      presets[id]=normalizeGlass(settings,false);
    }
  } catch {return null;}
  return {initial,presets};
}
export function currentGlassChoice(contract,state) {
  return contract?(validGlassChoice(state.glassMaterial)?state.glassMaterial:contract.initial):null;
}
export function glassPresetEffects(effects,contract,state) {
  if(!contract)return effects;
  const other=effects.filter(e=>!(e.id==='liquid-glass'&&e.target==='chat-card'));
  const choice=currentGlassChoice(contract,state),settings=contract.presets[choice];
  if(settings)other.push({id:'liquid-glass',target:'chat-card',enabled:true,standalone:'frosted',settings,preset:true});
  return other;
}
