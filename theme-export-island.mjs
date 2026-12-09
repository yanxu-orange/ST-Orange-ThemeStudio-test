import {TOPBAR_BACK,TOPBAR_HOLDER,topbarSurfaceCss} from './topbar-appearance.mjs';
import {glassCss} from './glass-material.mjs';

const exportScope='html:not([data-huijing-companion-island])';
const css=(target,values)=>exportScope+' '+target+'{'+Object.entries(values).map(([k,v])=>k+':'+v+'!important').join(';')+'}';
const px=n=>n+'px';

export function staticIslandCss(value,shared,material) {
  if (!value?.enabled) return '';
  const look=value.appearance ?? {};
  const corner=value.ball?.corner ?? 'top-right';
  const lower=corner.startsWith('bottom'), left=corner.endsWith('left');
  const space='--huijing-export-island-height';
  const width='--huijing-export-island-button';
  const gap='clamp(0px,calc((100dvw - 270px)/10),'+px(look.gap ?? 4)+')';
  const pad='clamp(2px,calc((100dvw - 270px)/12),'+px(look.padY ?? 8)+')';
  const travel=lower?'calc(var(--bottomFormBlockSize,48px) + 8px + env(safe-area-inset-bottom,0px))':'max(8px,env(safe-area-inset-top,0px))';
  const edge=left?'max(8px,env(safe-area-inset-left,0px))':'max(8px,env(safe-area-inset-right,0px))';
  const body='body:not(.movingUI)', host=body+' '+TOPBAR_HOLDER;
  const dockTop=lower?'calc(100dvh - '+travel+' - var('+space+'))':travel;
  const geometry={position:'fixed',inset:'auto',top:dockTop,[left?'left':'right']:edge,
    height:'var('+space+')',margin:0,'box-sizing':'border-box'};
  const open=host+' > .drawer > .drawer-content.openDrawer:not(.maximized,[style*="left:"],[style*="right:"],[style*="top:"],[style*="bottom:"])';
  const parts=[
    css(body,{[width]:'clamp(24px,calc((100dvw - 24px - 2 * '+pad+' - 8 * '+gap+')/9),'+px(Math.max(44,look.buttonSize ?? 44))+')',
      [space]:'calc(var('+width+') + 2 * '+pad+')','--topBarBlockSize':lower?'0px':'calc(var('+space+') + '+travel+' + 6px)'}),
    css(body+' '+TOPBAR_BACK,{...geometry,display:'block',width:'calc(9 * var('+width+') + 8 * '+gap+' + 2 * '+pad+')',
      'z-index':3004,'pointer-events':'none','background-color':'var(--SmartThemeBlurTintColor,#343648)','border-radius':px(look.radius ?? 24)}),
    css(host,{...geometry,display:'grid','grid-template-columns':'repeat(9,var('+width+'))',width:'max-content',
      gap,padding:pad,'z-index':3005}),
    css(host+' > .drawer',{position:'static',width:'100%','min-width':'0'}),
    css(host+' > .drawer > .drawer-toggle',{display:'grid','place-items':'center',width:'100%',height:'var('+width+')',
      'box-sizing':'border-box',margin:0}),
    css(host+' > .drawer > .drawer-toggle > .drawer-icon',{'font-size':'min('+px(look.iconSize ?? 25)+',calc(var('+width+') - 6px))',
      '--huijing-v2-topbar-glyph-size':'min('+px(look.iconSize ?? 25)+',calc(var('+width+') - 6px))'}),
    topbarSurfaceCss(exportScope+' '+body,look,shared),
    glassCss(exportScope+' '+body,material,false,{target:TOPBAR_BACK}),
  ];
  if(lower) parts.push(css(open,{position:'fixed',top:'calc('+dockTop+' - 6px)',bottom:'auto',translate:'0 -100%',
    'max-height':'max(64px,calc(100dvh - '+travel+' - var('+space+') - 12px))'}));
  return parts.filter(Boolean).join('\n');
}
