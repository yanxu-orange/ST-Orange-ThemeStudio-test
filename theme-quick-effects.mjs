import {createAvatarEffectsPaint} from './avatar-effects-paint.mjs';
import {CARD_SURFACE} from './card-appearance.mjs';
import {createSurfaceGlassPaint,supportsLiquidGlass} from './glass-material.mjs';
import {RECENT_CHAT_CARD} from './shared-panel.mjs';
import {SEND_FRAME} from './send-frame.mjs';
import {TAVERN_PAGES} from './tavern-page-roots.mjs';
import {TOPBAR_BACK,TOPBAR_HOLDER} from './topbar-appearance.mjs';
import {createTopbarIsland} from './topbar-island.mjs';
import {quickEffectKey} from './theme-quick-settings.mjs';

const scope='html[data-huijing-quick-on]';
const targets={
  'chat-card':CARD_SURFACE,'home-recent':RECENT_CHAT_CARD,'send-frame':SEND_FRAME,
  topbar:TOPBAR_BACK,'topbar-island':TOPBAR_BACK,
  ...Object.fromEntries(Object.entries(TAVERN_PAGES).map(([id,page])=>['page:'+id,page.root])),
};
const glassFrom=settings=>({mode:'glass',source:'custom',custom:settings});
export const quickEffectOn=(effect,state)=>typeof state.effects?.[quickEffectKey(effect)]==='boolean'
  ? state.effects[quickEffectKey(effect)] : effect.enabled;
export function themeQuickAvatars(effects,state) {
  const roles={};
  for (const effect of effects) {
    if (!effect.target.startsWith('avatar:') || !quickEffectOn(effect,state)) continue;
    const role=effect.target.slice(7);
    const framing=roles[role]??={};
    if (effect.id==='avatar-fx') framing.fx=effect.settings;
    if (effect.id==='avatar-reflection' && (effect.settings.strength ?? 30)>0) {
      const {portrait,designWidth,...reflection}=effect.settings;
      Object.assign(framing,portrait,{reflection:{...reflection,enabled:true}});
    }
  }
  const {common,...separate}=roles;
  if(common && !separate.ai && !separate.user) return {mode:'common',common:{framing:common}};
  // Shared framing is a base for each role, not an exclusive rendering mode:
  // an author can share a reflection while a reader adds snow for only the AI.
  return {mode:'separate',...Object.fromEntries(['ai','user']
    .filter(role=>common||separate[role])
    .map(role=>[role,{framing:{...common,...separate[role]}}]))};
}
export function createThemeQuickEffects(document) {
  const view=document.defaultView,root=document.documentElement;
  const av=createAvatarEffectsPaint(document,{nativeExport:true});
  const island=createTopbarIsland(document);
  const glass=new Map();
  const css=document.createElement('style');css.dataset.huijingQuickEffects='';
  document.head.append(css);
  const support=supportsLiquidGlass(view);
  const allowed=()=>support && (view.visualViewport?.width ?? view.innerWidth)>600 && view.innerWidth>600;
  function apply(effects,state,paused=false) {
    const active=paused?[]:effects.filter(e=>quickEffectOn(e,state));
    root.toggleAttribute('data-huijing-quick-on',active.length>0);
    const photos=themeQuickAvatars(active,state);
    const design=active.find(e=>e.id==='avatar-reflection'&&e.settings.designWidth)?.settings.designWidth;
    av.render(photos,design?{width:design,working:{avatarPhoto:photos}}:undefined);
    const floating=active.find(e=>e.id==='topbar-island');
    const islandGlass=active.find(e=>e.id==='liquid-glass'&&e.target==='topbar-island');
    const canFloat=!!floating && !!document.querySelector(TOPBAR_HOLDER);
    island.render(canFloat ? {enabled:true,ball:floating.settings.ball,appearance:{...floating.settings.appearance,
      ...(islandGlass && allowed()?{material:glassFrom(islandGlass.settings)}:{})}} : undefined);
    root.toggleAttribute('data-huijing-companion-island',canFloat);
    const used=new Set(),rendered=[];
    for (const entry of active.filter(e=>e.id==='liquid-glass')) {
      const name=entry.target,target=targets[name];
      if (!target || !allowed() || canFloat && name==='topbar-island') continue;
      if (!glass.has(name)) glass.set(name,createSurfaceGlassPaint(document,scope,{target,
        filterId:'huijing-quick-glass-'+name.replace(':','-'),preserveNativeHover:name==='home-recent'}));
      used.add(name);
      rendered.push(glass.get(name)(glassFrom(entry.settings),undefined,true));
    }
    for (const [name,paint] of glass) if (!used.has(name)) { paint(undefined);glass.delete(name); }
    const next=rendered.join('\n');
    if(css.textContent!==next)css.textContent=next;
  }
  return {apply,allowed,clear(){apply([],{},true)}};
}
