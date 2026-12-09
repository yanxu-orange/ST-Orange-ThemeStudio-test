import {normalizeAvatarFraming} from './avatar-framing.mjs';
import {validateAvatarFx} from './avatar-fx.mjs';
import {normalizeAvatarReflection,REFLECTION_DEFAULTS} from './avatar-reflection.mjs';
import {normalizeGlass,resolveSendMaterial} from './glass-material.mjs';
import {normalizeTopbarIsland} from './topbar-island.mjs';
import {TAVERN_PAGES} from './tavern-page-roots.mjs';

export const THEME_EFFECTS_PROPERTY = '--huijing-theme-runtime-v1';
const roles = ['common','ai','user'];
const glassTargets = new Set(['send-frame','chat-card','home-recent','topbar','topbar-island',...Object.keys(TAVERN_PAGES).map(id=>'page:'+id)]);
const framingFields = ['x','y','zoom','fade','fadeStart','feather','frame'];
const maxEntries = glassTargets.size + 4 + 1;
const maxTokenLength = 32768;
const pick = (value,keys)=>Object.fromEntries(keys.filter(k=>Object.hasOwn(value,k)).map(k=>[k,value[k]]));
const record = value=>!!value && typeof value==='object' && !Array.isArray(value);
const only = (value,keys)=>record(value) && Object.keys(value).every(k=>keys.includes(k));
const emit = (effects,id,target,enabled,standalone,settings)=>effects.push({id,target,enabled,standalone,settings});

// Read normalized work settings. This is independent of CSS/resource replacements.
export function collectThemeEffects(values) {
  const effects = [];
  const photos = values.avatarScale ? values.avatarScale.working.avatarPhoto : values.avatarPhoto;
  for (const role of photos?.mode === 'common' ? ['common'] : ['ai','user']) {
    const framing = photos?.[role]?.framing;
    if (!framing) continue;
    if (framing.reflection) {
      const {enabled=false,...params} = framing.reflection;
      const portrait = pick(framing,framingFields);
      if (framing.mask) portrait.mask = {kind:framing.mask.kind};
      const designWidth = values.avatarScale?.width;
      emit(effects,'avatar-reflection','avatar:'+role,enabled,'none',{
        ...REFLECTION_DEFAULTS,...params,portrait,...(designWidth?{designWidth}:{})});
    }
    if (framing.fx?.kind)
      emit(effects,'avatar-fx','avatar:'+role,true,'none',{motion:true,color:'#ffffff',size:100,strength:100,density:6,speed:100,...framing.fx});
  }

  const island = values.topbarIsland;
  const glass = (target,material)=>{
    const value = resolveSendMaterial(material,values.sharedGlass);
    if (value?.type==='liquid') emit(effects,'liquid-glass',target,true,'frosted',value);
  };
  glass('send-frame',values.sendMaterial);
  glass('chat-card',values.cardAppearance?.material);
  glass('home-recent',values.homeRecentMaterial);
  glass(island?.enabled ? 'topbar-island' : 'topbar',
    island?.enabled ? island.appearance?.material : values.topbarAppearance?.material);
  for (const id of Object.keys(TAVERN_PAGES)) glass('page:'+id,values.pageSurfaces?.pages[id]?.material);
  if (island) {
    const settings = {
      ball:{corner:'top-right',icon:'outline-menu',source:'follow',...island.ball},
    };
    if (island.appearance) {
      const {material,...appearance} = island.appearance;
      settings.appearance = appearance;
    }
    emit(effects,'topbar-island','topbar',island.enabled,island.enabled?'fixed-toolbar':'none',settings);
  }
  return effects.length ? {version:1,effects} : null;
}

const normalizeEntry = entry=>{
  if (!only(entry,['id','target','enabled','standalone','settings']) ||
      typeof entry.enabled!=='boolean' || !record(entry.settings)) throw Error('Invalid effect record');
  const {id,target,enabled,standalone,settings} = entry;
  let normalized;
  if (id==='avatar-reflection' && roles.some(role=>target==='avatar:'+role) && standalone==='none') {
    const {portrait,designWidth,...params} = settings;
    if (!only(portrait,[...framingFields,'mask']) || (portrait.mask!==undefined && !only(portrait.mask,['kind'])) ||
        !only(params,Object.keys(REFLECTION_DEFAULTS)) ||
        (designWidth!==undefined && (!Number.isFinite(designWidth)||designWidth<1||designWidth>2000))) throw Error('Invalid reflection record');
    normalized = {...normalizeAvatarReflection(params),portrait:normalizeAvatarFraming(portrait),...(designWidth?{designWidth}:{})};
  } else if (id==='avatar-fx' && roles.some(role=>target==='avatar:'+role) && standalone==='none' && settings.kind) {
    normalized = validateAvatarFx(settings);
  } else if (id==='liquid-glass' && glassTargets.has(target) && standalone==='frosted' && settings.type==='liquid') {
    normalized = normalizeGlass(settings,false);
  } else if (id==='topbar-island' && target==='topbar' && standalone===(enabled?'fixed-toolbar':'none') &&
      only(settings,['ball','appearance']) && !Object.hasOwn(settings.appearance ?? {},'material')) {
    const {enabled:verified,...rest} = normalizeTopbarIsland({...settings,enabled});
    normalized = {ball:{corner:'top-right',icon:'outline-menu',source:'follow',...rest.ball},
      ...(rest.appearance ? {appearance:rest.appearance} : {})};
  } else throw Error('Unsupported effect record');
  return {id,target,enabled,standalone,settings:normalized};
};

// Stored in native custom_css, the field Tavern preserves when it re-saves a theme.
// The token is inert data, not a selector, URL or script.
export function exportThemeEffectsCss(manifest) {
  if (!manifest?.effects.length) return '';
  const bytes = new TextEncoder().encode(JSON.stringify(manifest));
  const token = btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/u,'');
  return ':root{'+THEME_EFFECTS_PROPERTY+':v1_'+token+';}';
}

export function readThemeEffectsToken(value) {
  if (typeof value!=='string' || value.length>maxTokenLength || !/^v1_[A-Za-z0-9_-]+$/u.test(value.trim())) return null;
  try {
    const binary = atob(value.trim().slice(3).replace(/-/g,'+').replace(/_/g,'/'));
    const manifest = JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(binary,c=>c.charCodeAt(0))));
    if (!only(manifest,['version','effects']) || manifest.version!==1 || !Array.isArray(manifest.effects) ||
        !manifest.effects.length || manifest.effects.length>maxEntries) return null;
    const effects = manifest.effects.map(normalizeEntry);
    const keys = effects.map(({id,target})=>id+'\n'+target);
    return new Set(keys).size===keys.length ? {version:1,effects} : null;
  } catch {
    return null;
  }
}
