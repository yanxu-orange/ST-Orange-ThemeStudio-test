// Visual layout only: does not wire up any of the host's drawer actions.
export const PC_PANEL_MIN_VIEWPORT = 900;
export const PC_PANEL_SIDES = 'side-gutters';
export function normalizePcPanelLayout(layout) {
  if (layout !== PC_PANEL_SIDES && layout !== 'overlay') throw Error('PC 面板布局设置无效。');
  return layout;
}
function laneCap(chatWidth) {
  return chatWidth?.mode === 'shared' ? chatWidth.max ?? 780 : 1024;
}
export function pcPanelLane(viewWidth,chatWidth) {
  return Math.min(Math.max(640,viewWidth/2),1024,viewWidth-202,laneCap(chatWidth));
}
export function pcPanelLayoutCss(scope,layout,chatWidth) {
  if (layout === 'overlay') return '';
  const body=scope+':not([data-huijing-v2-preview]) body:not(.movingUI)';
  const drawers=body+' #top-settings-holder > .drawer > ';
  return `@media (min-width:${PC_PANEL_MIN_VIEWPORT}px){
${body}{--huijing-pc-lane:min(clamp(640px,50vw,1024px),calc(100vw - 202px),${laneCap(chatWidth)}px);--huijing-pc-side:calc((100vw - var(--huijing-pc-lane))/2)}
${body} :is(#top-bar,#top-settings-holder,#sheld){--sheldWidth:var(--huijing-pc-lane);left:0!important;right:0!important;width:var(--huijing-pc-lane)!important;margin-inline:auto!important}
${drawers}:is(#left-nav-panel,#right-nav-panel){box-sizing:border-box;width:var(--huijing-pc-side)!important;min-width:0!important;max-width:var(--huijing-pc-side)!important;top:0!important;bottom:auto!important;height:100dvh!important;max-height:100dvh!important}
${drawers}#left-nav-panel{left:0!important;right:auto!important}
${drawers}#right-nav-panel{left:auto!important;right:0!important}
${drawers}.drawer-content:not(.fillLeft,.fillRight,#left-nav-panel,#right-nav-panel){box-sizing:border-box;width:var(--huijing-pc-lane)!important;min-width:0!important;left:0!important;right:0!important;margin-inline:auto!important}
}`;
}
