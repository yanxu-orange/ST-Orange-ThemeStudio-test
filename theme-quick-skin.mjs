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
export function quickPanelSkin(theme,preference){
  return preference==='original'?null:readQuickSkin(theme?.quickSkin,theme?.quickSkinCss);
}
