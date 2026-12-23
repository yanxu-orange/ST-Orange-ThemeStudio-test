import {TAVERN_PAGES} from './tavern-page-roots.mjs';

export const foldLayouts={
  native:['酒馆原样','沿用原有折叠标题'],
  rule:['直角底线','无外框，只留一条底线'],
  stripe:['直角侧线','左侧竖线，底色向右渐淡'],
  frame:['细框渐变','细边框，轻微圆角']
};

// Only headings which own an inline drawer. An entry form is not a section,
// nor are prompt groups belonging to the optional preset plugin.
const roots=['presets','connection','settings','worldbook','characters','extensions']
  .map(page=>TAVERN_PAGES[page].root).join(',');
export function foldLayoutCss(scope,mode){
  if(!mode||mode==='native')return '';
  const target=scope+' :is(#AdvancedFormatting details > summary,:is('+roots+') .inline-drawer > .inline-drawer-toggle:is(.inline-drawer-header,.standoutHeader):not(.world_entry *,.bai-bai-preset-group *,.bai-bai-preset-global-library *))';
  const stripe=mode==='stripe',rule=mode==='rule';
  const fade='color-mix(in srgb,currentColor 12%,transparent)';
  const edge='color-mix(in srgb,currentColor 58%,transparent)';
  const border=rule?'border-bottom:1px solid '+edge:stripe?'border-inline-start:2px solid currentColor':'border:1px solid '+edge;
  const fill=rule?'none':'linear-gradient(90deg,'+fade+','+(stripe?'transparent':'color-mix(in srgb,currentColor 3%,transparent)')+')';
  return `
${target}{box-sizing:border-box;max-width:100%;min-width:0;min-height:${stripe?44:38}px;align-items:center;gap:6px;box-shadow:none!important;text-shadow:none;filter:none;background-color:transparent;background-image:${fill}!important;border:0!important;${border}!important;border-radius:${mode==='frame'?5:0}px!important;padding:${rule?'6px 4px':stripe?'9px 12px':'7px 9px'}!important;margin-block:5px!important}
${target} > :is(b,strong,span:not(.inline-drawer-icon),div:not(.inline-drawer-icon,.menu_button)){min-width:0;white-space:normal;overflow-wrap:anywhere;line-height:1.45}
${target} > .inline-drawer-icon{flex:none;margin-inline-start:auto}
${target}:focus-visible{outline:2px solid currentColor;outline-offset:-2px}`;
}
