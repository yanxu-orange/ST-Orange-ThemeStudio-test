import {clip} from './layout-guides.mjs';
import {markBox,markEdge,markHeight,markLabel,markWidth} from './measurement-mark.mjs';
import {TAVERN_DRAWERS,TAVERN_PAGES,TAVERN_PLAIN_POPUP,TAVERN_WELCOME} from './tavern-page-roots.mjs';
import {PAGE_TITLES} from './shared-titles.mjs';
import {PAGE_TOOL_ICON_TARGET} from './page-tool-icons.mjs';
import {RECENT_BUTTON,RECENT_DELETE} from './shared-buttons.mjs';
import {RECENT_CHAT_CARD} from './shared-panel.mjs';
import {SHARED_FIELD_ROOT,SHARED_NATIVE_FIELD,SHARED_SELECT2_FIELD} from './shared-fields.mjs';
import {SHARED_TEXT_ROOTS} from './shared-text.mjs';
import {WORLD_ENTRY_CARD} from './world-entries-paint.mjs';
import {SETTINGS_PANEL_ROOTS} from './page-surfaces-paint.mjs';
import {ALL_NATIVE_PAGE_TITLES} from './page-head-native.mjs';
import {bodySideCanvasTargets} from './body-side-canvas-target.mjs';
import {ART_SURFACE} from './send-art-paint.mjs';

const drawer=':is('+TAVERN_DRAWERS.join(',')+')';
const shared={
  operationIcons:PAGE_TOOL_ICON_TARGET,
  sharedFields:SHARED_FIELD_ROOT+' :is('+SHARED_NATIVE_FIELD+','+SHARED_SELECT2_FIELD+')',
  sharedPanel:[drawer,RECENT_CHAT_CARD,TAVERN_PLAIN_POPUP].join(','),
  sharedText:SHARED_TEXT_ROOTS.join(','),
  commonPopup:TAVERN_PLAIN_POPUP,
  sendArt:ART_SURFACE+'>img',
  themeScrollbars:drawer+',#sheld > #chat',
  chatWidth:'#sheld',
  'page:settings:settingsPanels':SETTINGS_PANEL_ROOTS.join(','),
  'page:characters:toolbar':'#right-nav-panel :is(#charListFixedTop,#rm_print_characters_block)',
  'page:extensions:toolbar':'#rm_extensions_block .extensions_block',
};

// A hit target may fall back to the containing panel to let the user edit it.
// A locator must never invent a visible example when the real part is missing.
function selectorFor(id,targets,pages,read){
  const [,page,group]=id.split(':');
  const fallback=targets[id];
  if(id==='sharedTitles'||group==='titles')
    return pages.filter(p=>!page||page===p).flatMap(p=>PAGE_TITLES[p]?.map(([box])=>box)??[]).join(',');
  if(['titleLayout','subtitle','titleDecoration'].includes(group))
    return Object.values(ALL_NATIVE_PAGE_TITLES[page]??{}).map(s=>TAVERN_PAGES[page].root+' '+s).join(',');
  if(id==='operationIcons'&&!pages.length&&read?.().operationIcons?.followEdit)
    return PAGE_TOOL_ICON_TARGET+',:is('+targets.messageButtons+').mes_edit';
  if(Object.hasOwn(shared,id))return shared[id];
  if(id==='sharedButtons')return fallback+','+RECENT_BUTTON;
  if(id==='sharedDeleteButtons')return fallback+','+RECENT_DELETE;
  if(id==='metadataLayout'||id==='metadataScope')return targets.metadataName+','+targets.metadataTime;
  if(id==='statsScope')return [targets.statsFloor,targets.statsTokens,targets.statsTime].join(',');
  if(id==='avatarBackdrop')return targets.avatarArea;
  if(!page)return fallback;
  const root=TAVERN_PAGES[page]?.root;
  if(group==='worldEntry'||group==='worldSpacing')return WORLD_ENTRY_CARD;
  if(group==='worldDisabled')return ':is('+WORLD_ENTRY_CARD+'):is(.disabledWIEntry > form)';
  const part={mainImage:'[data-huijing-v2-page-main-image]',newTitle:'[data-huijing-v2-page-new-title]',
    headWords:'[data-huijing-v2-page-head-word]',headArt:'[data-huijing-v2-page-head-decor] img',
    headHeight:'[data-huijing-v2-page-head-surface]',headSpacing:'[data-huijing-v2-page-head-surface]'}[group];
  if(part)return '[data-huijing-v2-page-head="'+page+'"] '+part;
  if(group==='text'||group==='panel')return root;
  if(!root||!fallback)return fallback;
  if(fallback.startsWith(root+','))return fallback.slice(root.length+1);
  if(fallback.endsWith(','+root))return fallback.slice(0,-root.length-1);
  return fallback===root?'':fallback;
}

const box=({left:l,top:t,width,height})=>({l,t,r:l+width,b:t+height});
const intersects=(a,b)=>a.l<b.r&&a.r>b.l&&a.t<b.b&&a.b>b.t;
const inside=(a,b)=>a.l>=b.l&&a.r<=b.r&&a.t>=b.t&&a.b<=b.b;
const intersect=(a,b)=>({l:Math.max(a.l,b.l),t:Math.max(a.t,b.t),r:Math.min(a.r,b.r),b:Math.min(a.b,b.b)});
const valid=a=>a.r-a.l>1&&a.b-a.t>1;
function subtract(a,b){
  if(!intersects(a,b))return [a];
  const cross=intersect(a,b);
  return [{...a,b:cross.t},{...a,t:cross.b},{...cross,r:cross.l,l:a.l},{...cross,l:cross.r,r:a.r}].filter(valid);
}
function visible(node){
  return node.checkVisibility?.({checkOpacity:true,checkVisibilityCSS:true})??!!node.getClientRects().length;
}
function visibleParts(state,targets,area,project,read){
  const {scene:doc,id}=state;
  const panels=Object.entries(TAVERN_PAGES).map(([page,{root}])=>[page,doc.querySelector(root+'.openDrawer')])
    .filter(([,el])=>el&&visible(el));
  const selector=selectorFor(id,targets,panels.map(([page])=>page),read);
  const covers=panels.map(([,el])=>box(el.getBoundingClientRect()));
  const parts=[];
  function add(rect){
    for(const part of covers.reduce((list,c)=>list.flatMap(p=>subtract(p,c)),[rect])){
      const item=intersect(project(part),area);
      if(valid(item))parts.push(item);
    }
  }
  if(id==='bodySideOrnament'&&read){
    const chat=doc.querySelector('#sheld > #chat');
    if(chat&&visible(chat))
      for(const rail of bodySideCanvasTargets(doc,read(),{frame:chat.getBoundingClientRect()}))add(box(rail.visible));
    return parts;
  }
  if(!selector)return [];
  if(!state.nodes||state.selector!==selector){
    state.nodes=doc.querySelectorAll(selector);
    state.selector=selector;
  }
  for(const node of state.nodes){
    const parent=node.closest(drawer);
    if(parent&&!parent.matches('.openDrawer')||!visible(node))continue;
    if(covers.length&&node.closest(TAVERN_WELCOME)&&id!=='chatWallpaper')continue;
    if(id==='themeScrollbars'&&(node.scrollHeight<=node.clientHeight||doc.defaultView.getComputedStyle(node).scrollbarWidth==='none'))continue;
    const bounds=box(node.getBoundingClientRect());
    if(id==='themeScrollbars')bounds.l=bounds.r-Math.max(markEdge,node.offsetWidth-node.clientWidth);
    if(!intersects(project(bounds),area))continue;
    const rect=intersect(bounds,clip(node));
    if(!valid(rect))continue;
    if(node.closest('#sheld'))add(rect);
    else parts.push(intersect(project(rect),area));
  }
  return parts.filter(valid);
}

// Adjacent tools form one row. Keep isolated actions (e.g. the API key) marked.
function groupRows(parts){
  const rows=[];
  for(const item of parts.sort((a,b)=>a.l-b.l||a.t-b.t)){
    const row=rows.find(p=>Math.abs(p.t-item.t)<3&&Math.abs(p.b-item.b)<3&&item.l-p.r<=10);
    if(row){row.r=Math.max(row.r,item.r);row.count++;}
    else rows.push({...item,count:1});
  }
  return rows.sort((a,b)=>a.t-b.t||a.l-b.l);
}

function labelPlace(row,area,occupied,width,kind){
  const edge=4, y=Math.max(area.t,(row.t+row.b-markHeight)/2);
  const x=Math.max(area.l+edge,Math.min(row.l-markEdge,area.r-width-edge));
  const end=[row.r-width-42,y];
  const above=[x,row.t-markHeight-1],left=[row.l-width-21,y],right=[row.r+6,y];
  const controls=['commonCheck','commonRadio','commonFold'].includes(kind)||kind.endsWith(':foldArrows');
  const large=row.b-row.t>2*markHeight;
  const wide=row.count===1&&kind!=='operationIcons'&&row.r-row.l>width+110;
  const heading=kind==='sharedTitles'||kind.endsWith(':titles');
  const candidates=[];
  // Prefer the unused end of wide rows. Keep the title's text on the left,
  // the fold arrow on the right and the controls in adjacent rows readable.
  if(large&&wide)candidates.push([(row.l+row.r-width)/2,y]);
  if(heading||wide){
    if(wide)candidates.push(end);
    candidates.push(right,left);
  }
  if(controls)candidates.push(left,right);
  if(kind!=='sharedFields'||wide)candidates.push(above,left,right,[x,row.b+1]);
  for(const [l,t] of candidates){
    const a={l,t,r:l+width,b:t+markHeight};
    if(inside(a,area)&&!occupied.some(b=>b!==row&&intersects(a,b)))return a;
  }
}
function draw(doc,layer,parts,label,area,labelArea){
  const rows=groupRows(parts);
  const occupied=rows.slice();
  const fragment=doc.createDocumentFragment();
  const width=Math.max(markWidth,Array.from(label).length*12+16);
  for(const row of rows){
    const mark=doc.createElement('div');
    mark.dataset.hjHighlightTarget=String(row.count);
    const l=Math.max(area.l,row.l-markEdge),w=row.r-l;
    mark.style.cssText='all:initial;display:block;pointer-events:none;position:absolute;box-sizing:border-box;'+markBox+
      ';left:'+(l-area.l)+'px;top:'+(row.t-area.t)+'px;width:'+w+'px;height:'+(row.b-row.t)+'px';
    fragment.append(mark);
    if(occupied.length>rows.length&&layer.dataset.hjDirectoryHighlight!=='operationIcons')continue;
    const compact=row.b-row.t<markHeight/2;
    if(compact&&row.r-row.l>width+110)continue;
    const where=labelPlace(row,labelArea,occupied,width,layer.dataset.hjDirectoryHighlight);
    if(!where)continue;
    occupied.push(where);
    const badge=doc.createElement('b');
    badge.dataset.hjHighlightLabel='';
    badge.textContent=label;
    badge.style.cssText='all:initial;pointer-events:none;font:bold 12px system-ui,sans-serif;white-space:nowrap;'+markLabel+
      ';width:'+width+'px;left:'+(where.l-area.l)+'px;top:'+(where.t-area.t)+'px';
    fragment.append(badge);
  }
  layer.style.cssText='all:initial;position:fixed;pointer-events:none;overflow:hidden;z-index:10021;left:'+area.l+'px;top:'+area.t+'px;width:'+(area.r-area.l)+'px;height:'+(area.b-area.t)+'px';
  layer.replaceChildren(fragment);
  if(!layer.isConnected)doc.body.append(layer);
}

export function directoryHighlight(doc,targets,read){
  const view=doc.defaultView;
  let bounds,active,frame,layer,watch,events;
  function clear(){
    events?.abort();
    watch?.disconnect();
    if(frame)view.cancelAnimationFrame(frame);
    layer?.remove();
    events=watch=frame=layer=active=null;
  }
  function refresh(){
    if(active&&!frame)frame=view.requestAnimationFrame(render);
  }
  function render(){
    frame=0;
    const {id,label,scene}=active;
    if(!bounds||!scene.defaultView)return layer?.remove();
    let area=box(bounds.viewport??bounds);
    let project=a=>a;
    if(scene!==doc){
      const host=scene.defaultView.frameElement;
      if(!host||!visible(host))return layer?.remove();
      const offset=host.getBoundingClientRect(),scale=offset.width/scene.defaultView.innerWidth;
      project=a=>({l:offset.left+a.l*scale,r:offset.left+a.r*scale,t:offset.top+a.t*scale,b:offset.top+a.b*scale});
      area=intersect(area,box(offset));
    }
    const parts=valid(area)?visibleParts(active,targets,area,project,read):[];
    if(!parts.length)return layer?.remove();
    if(!layer){
      layer=doc.createElement('div');
      layer.dataset.hjDirectoryHighlight=id;
      layer.setAttribute('aria-hidden','true');
    }
    const bar=scene.querySelector('#top-settings-holder');
    const top=bar&&visible(bar)?project(box(bar.getBoundingClientRect())).b:area.t;
    const labels=top>area.t&&top<=Math.min(...parts.map(p=>p.t))+1?{...area,t:top}:area;
    // Many host updates leave the geometry unchanged. Keep nodes stable in
    // that case, even if a scroll listener and the paint observer both fire.
    const stamp=JSON.stringify([area,labels.t,parts]);
    if(layer.isConnected&&active.stamp===stamp)return;
    active.stamp=stamp;
    draw(doc,layer,parts,label,area,labels);
  }
  function show(id,label,scene=doc){
    if(id&&active?.id===id&&active.scene===scene&&active.label===label)return refresh();
    clear();
    if(!id||!scene?.defaultView)return;
    active={id,label:label||id,scene};
    events=new view.AbortController();
    for(const type of ['scroll','transitionend','load'])scene.addEventListener(type,refresh,{capture:true,signal:events.signal});
    scene.defaultView.addEventListener('resize',refresh,{signal:events.signal});
    watch=new view.MutationObserver(()=>{
      if(active)active.nodes=null;
      refresh();
    });
    for(const node of scene.querySelectorAll('#sheld,#top-settings-holder')){
      watch.observe(node,{subtree:true,childList:true,attributes:true,attributeFilter:['class','style','open','hidden']});
    }
    refresh();
  }
  return {show,clear,layout(next){bounds=next;refresh();}};
}
