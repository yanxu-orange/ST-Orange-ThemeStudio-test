import {PAPER_LETTER_CSS} from './theme-quick-paper-letter.mjs';

export const QUICK_SKIN_PROPERTY='--huijing-theme-quick-skin';
export const QUICK_SKIN_PREFERENCE='huijing.quick-panel.skin.v1';
export const QUICK_SKIN_LAYER='huijing-quick-skin';
export function readAuthoredQuickSkin(sheet){
  // A theme's reserved CSS layer is copied into only the quick panel's shadow
  // root, not evaluated as HTML or script. Keep media/container conditions.
  const layers=Array.from(sheet?.cssRules??[]).filter(rule=>rule.name===QUICK_SKIN_LAYER&&rule.cssRules&&/^@layer\b/.test(rule.cssText||''));
  const css=layers.flatMap(layer=>Array.from(layer.cssRules,rule=>rule.cssText)).join('\n').trim();
  return css&&css.length<=100000?css:'';
}
export function readQuickSkin(value,authoredCss=''){
  if(authoredCss&&(value==='custom'||value==='jinghai'||value==='snowrabbit'))return 'custom';
  return null;
}
export const QUICK_SKIN_OPTIONS=Object.freeze([['follow','跟随主题'],['original','绘境原版'],['paper-letter','纸间来信']]);
export function normalizeQuickSkinPreference(value){
  return QUICK_SKIN_OPTIONS.some(([id])=>id===value)?value:'follow';
}
export function quickPanelSkin(theme,preference){
  if(preference==='paper-letter')return 'paper-letter';
  return preference==='original'?null:readQuickSkin(theme?.quickSkin,theme?.quickSkinCss);
}

// The only CSS target is the quick panel's existing authored-style node, in its
// dedicated shadow root. Selection never alters the authored theme or core UI.
export function createQuickPanelSkinController(panel,authoredStyle,getStorage){
  let preference='follow',theme;
  try{preference=normalizeQuickSkinPreference(getStorage().getItem(QUICK_SKIN_PREFERENCE));}catch{}
  function apply(){
    const skin=quickPanelSkin(theme,preference);
    if(skin)panel.dataset.quickSkin=skin;else delete panel.dataset.quickSkin;
    const css=skin==='paper-letter'?PAPER_LETTER_CSS:skin==='custom'?theme.quickSkinCss:'';
    if(authoredStyle.textContent!==css)authoredStyle.textContent=css;
  }
  apply();
  return {
    get preference(){return preference;},
    present(next){theme=next;apply();},
    choose(value){
      const chosen=normalizeQuickSkinPreference(value);
      try{getStorage().setItem(QUICK_SKIN_PREFERENCE,chosen);}catch{return false;}
      preference=chosen;apply();return true;
    },
  };
}

// Shared by the actual settings select and its instrumented DOM regression test.
export function bindQuickSkinPreferenceSelect(document,select,controller,onStatus){
  for(const [value,name] of QUICK_SKIN_OPTIONS){
    const option=document.createElement('option');option.textContent=name;option.value=value;select.append(option);
  }
  select.value=controller.preference;
  select.onchange=()=>{
    const saved=controller.choose(select.value);
    if(!saved)select.value=controller.preference;
    onStatus(saved);
  };
}
