import {resetGridOffset} from './grid-inspector.mjs';
import {operationDefaults} from './operation-appearance.mjs';
// Each group owns only its bound fields. Resolve the page, role and group again
// at click time because the inspector reuses its DOM across selections.
const bindings = new Set(`composerValue sendFrameValue sharedPanelValue sharedTitleValue sharedButtonValue
  sharedFieldValue sharedTextValue operationValue pagePanelValue headSubtitleValue headContentTitle worldEntryDetail
  topbarValue islandField homeValue reasoningValue swipeGroupValue swipeButtonValue swipeCounterValue statValue
  recentValue cardLook layoutValue bodyTextValue bodyPanelValue bodyPaperValue metadataValue glyphField`.trim().split(/\s+/));
function fields(group){
  const entries=[];
  for(const el of group.querySelectorAll('input,select,textarea')){
    if(el.closest('fieldset')!==group)continue;
    for(const [name,key] of Object.entries(el.dataset))if(bindings.has(name))entries.push([name,key]);
  }
  return entries;
}
const protectedKeys=new Set(['content','name','role','second.content']);
function resetPaths(record,keys,defaults={}){
  if(!record)return;
  const next={...record};
  let changed=false;
  for(const key of keys){
    if(!key || protectedKeys.has(key))continue;
    const [parent,child]=key.split('.');
    const source=child?next[parent]:next;
    if(!source)continue;
    const fallback=child?defaults[parent]?.[child]:defaults[key];
    const field=child||parent;
    if(!Object.hasOwn(source,field)||source[field]===fallback)continue;
    changed=true;
    const target=child?{...source}:source;
    if(fallback===undefined)delete target[field];
    else target[field]=fallback;
    if(child){
      if(Object.keys(target).length)next[parent]=target;
      else delete next[parent];
    }
  }
  return changed?next:undefined;
}
export function groupChange(group,c){
  const {selection:id,item={},get}=c;
  if(['avatarText','footerText','avatarAttached','avatarArt','cardArt','footerArt','sendArt','reasoningArt'].includes(id)||
     ['headArt','headWords'].includes(item.group))return;
  const header=group.classList.contains('property-title');
  const entries=header?[]:fields(group);
  const kind=entries[0]?.[0];
  const keys=entries.map(([,key])=>key);
  function at(root,path=[],owned=keys,defaults,extra){
    const value=get(root);
    let node=value;
    for(const k of path)node=node?.[k];
    const next=resetPaths(node,owned,defaults);
    if(!next)return extra?.messageGrid?()=>c.commit('messageGrid',extra.messageGrid):undefined;
    const replace=(obj,[key,...rest])=>key===undefined?next:{...obj,[key]:replace(obj[key],rest)};
    if(root==='pageAppearance' && path[2]==='values' && !Object.keys(next).length &&
       ['buttons','titles','fields','panel','text','foldArrows','range','check','radio','deleteThemeButton'].includes(path[1])){
      const updated=replace(value,path);
      updated[path[0]][path[1]].inherit=true;
      return ()=>c.commit(root,updated,extra);
    }
    return ()=>c.commit(root,replace(value,path),extra);
  }
  function clear(key){return get(key)!=null?()=>c.commit(key,null):undefined;}
  const {page,group:part}=item;
  // Single-section panels use their existing title. Never clear a layer collection.
  if(header){
    if(id==='sharedPanel'&&(get('sharedGlass')||get('savedMaterials')))
      return ()=>c.commit('sharedGlass',null,{savedMaterials:null});
    if(id==='sendTools')return clear(id);
    if(id==='chatWidth'){
      if(get(id)||get('pcPanelLayout'))return ()=>c.commit(id,null,{pcPanelLayout:null});
      return;
    }
    if(id==='input')return at(id,[],['color','size']);
    if(id==='chatWallpaper')return at(id,[],['mode','color','weather'],{mode:'native'});
    if(['gear','homeShow','homeHide'].includes(id)){
      const home=get('homeNative');
      const icon=id==='gear'&&get('gear');
      if(home?.[id]||icon)return ()=>c.commit('homeNative',home?{...home,[id]:{}}:null,id==='gear'?{gear:null}:{});
    }
    if(part==='glass')return at('pageSurfaces',['pages',page],['material']);
    if(part==='foldArrows')return at('pageAppearance',[page,part,'values'],['shadow','style','color']);
    if(part==='headHeight'||part==='headSpacing')return at('pageHeadContent',['pages',page,'geometry'],part==='headHeight'?['mode','height']:['top','side']);
    if(part==='homePlacement')return at('pageHeadContent',['pages',page],['placement']);
    if(part==='mainImage')return at('pageHeadContent',['pages',page,'image'],['fit','x','y']);
    if(part==='titleLayout')return at('pageHeaderAppearance',[page],['modifyLayout'],{modifyLayout:false});
    if(part==='titleDecoration')return at('pageHeaderAppearance',[page],['decoration']);
    if(part==='presetSlider')return at('presetContent',[],['slider']);
    if(part==='worldDisabled')return at('worldEntries',[],['disabled']);
    return;
  }
  if(group.querySelector('[data-song]')&&!group.querySelector('[data-song-form][hidden]')){
    const music=get('music');
    if(music&&(music.audioSkin!=='plain'||(music.width??100)!==100||(music.align??'center')!=='center'))
      return ()=>c.commit('music',{...music,audioSkin:'plain',width:100,align:'center'});
    return;
  }
  if(group.hasAttribute('data-action-group')){
    const action=group.dataset.actionGroup;
    if(action==='scope')return at('messageButtons',[],['scope']);
    const fields=Array.from(group.querySelectorAll('[name]'),el=>el.name).filter(k=>k!=='text');
    const path=['roles',c.messageRole,action],grid=get('messageGrid');
    if(!grid || action==='appearance')return at('messageButtons',path,fields);
    const messageGrid=resetGridOffset(grid,action,c.messageRole);
    return at('messageButtons',path,fields.filter(k=>!['region','align','x','y'].includes(k)),undefined,messageGrid?{messageGrid}:undefined);
  }
  // These panels already provide a single full reset for both the icon and its style.
  if(group.dataset.reasoningActionSection)return;
  if(group.querySelector('[data-glass-value]')){
    if(id==='sendFrame')return clear('sendMaterial');
    if(id==='homeRecentMaterial')return clear(id);
    if(id==='cardLayout')return at('cardAppearance',[],['shadow','accent','material']);
    if(page)return at('pageSurfaces',['pages',page],['material']);
    if(id===c.topbar)keys.push('material');
  }
  if(kind==='metadataValue'&&keys.includes('width'))keys.push('widthUnit');
  if(kind==='metadataValue')return c.metadata(keys.map(k=>k==='arrangement'?'mode':k),resetPaths);
  if(kind==='composerValue')return at('composer',[],keys.includes('backgroundColor')?['background']:keys);
  if(kind==='operationValue'){
    const defaults=operationDefaults[id];
    if(defaults&&keys.some(key=>get(id)?.[key]!==undefined&&get(id)[key]!==defaults[key]))return at(id,[],keys,defaults);
    return;
  }
  if(kind==='sendFrameValue'||kind==='swipeGroupValue'||kind==='swipeCounterValue')return at(id);
  if(kind==='homeValue')return at('homeNative',[id]);
  if(kind==='recentValue')return at('homeRecentStyle');
  if(kind==='glyphField')return at('iconAppearance',[id]);
  if(kind==='topbarValue')return get('topbarIsland')?.enabled?at('topbarIsland',['appearance']):at('topbarAppearance');
  if(kind==='islandField')return at('topbarIsland',['ball']);
  if(kind==='bodyTextValue'&&keys.includes('fontSource')){
    const next=resetPaths(get('bodyText'),keys);
    if(next||get('body'))return ()=>c.commit('bodyText',next??get('bodyText'),{body:null});
    return;
  }
  if(kind==='bodyTextValue')return at('bodyText');
  if(kind==='bodyPaperValue'){
    const grid=get('messageGrid');
    const owned=keys.includes('paper')?['paper']:['bodyPaper'];
    return grid?at('messageGrid',[],owned,{paper:1}):at('bodyPanel',[],owned);
  }
  if(kind==='bodyPanelValue')return at('bodyPanel',[],keys.includes('enabled')?keys.filter(k=>k!=='veil'):['artwork.veil'],{enabled:false});
  if(kind==='cardLook')return at('cardAppearance',[],['base','border','radius']);
  if(kind==='layoutValue')return at('cardLayout',[],[...keys,'mode','footerBar']);
  if(kind==='swipeButtonValue')return at('swipeButtons',['style',item.swipeSide],keys.filter(k=>k!=='text'));
  if(kind==='statValue' && keys.includes('region') && get('messageGrid')){
    const reset=resetGridOffset(get('messageGrid'),item.stat,c.statsRole);
    return reset && (()=>c.commit('messageGrid',reset));
  }
  if(kind==='statValue')return keys.includes('scope')?at('nativeStats',[],['scope']):at('nativeStats',['roles',c.statsRole,item.stat]);
  if(kind==='reasoningValue'){
    const section=c.reasoning;
    const value=get('reasoningStyle');
    const next=resetPaths(value?.[section],keys);
    const legacy=section==='title'&&keys.includes('color');
    if(next||legacy&&get('reasoning'))return ()=>c.commit('reasoningStyle',next?{...value,[section]:next}:value,legacy?{reasoning:null}:{});
    return;
  }
  if(kind==='headContentTitle')return at('pageHeadContent',['pages',page,'title'],keys.filter(k=>k!=='text'));
  if(kind==='headSubtitleValue')return at('pageHeaderAppearance',[page,'subtitle','style']);
  if(kind==='worldEntryDetail')return at('worldEntries',[group.closest('[data-world-entry-detail-group]').dataset.worldEntryDetailGroup]);
  if(kind==='pagePanelValue'||kind?.startsWith('shared')){
    if(id==='operationIcons'&&kind==='sharedButtonValue')return at('sharedButtons');
    if(!page&&id==='sharedText')return at(id,[],keys,{weight:400,shadowWidth:0});
    if(!page)return at(id);
    if(item.settingsPanels)return at('pageSurfaces',['pages','settings','section','values']);
    if(item.worldEntry&&group.querySelector('[data-world-entry-fill]')){
      return at('worldEntries',['title'],['fill','left','right','values.background','values.radius']);
    }
    if(item.worldEntry)return at('worldEntries',[kind==='sharedTitleValue'?'title':'card','values']);
    if(item.presetContent)return at('presetContent',part==='presetEntry'?['entry','values']:[part]);
    return at('pageAppearance',[page,part,'values']);
  }
}

export function installGroupResets(root,context,onError){
  const buttons=new WeakMap();
  let queued=false;
  function refresh(){
    queued=false;
    const c=context();
    for(const legend of root.querySelectorAll('.property-title,fieldset > legend')){
      if(legend.hasAttribute('data-reset-keys')||legend.closest('[hidden]'))continue;
      const group=legend.matches('legend')?legend.parentElement:legend;
      let button=buttons.get(legend);
      const active=c&&groupChange(group,c);
      if(!button&&!active)continue;
      if(!button){
        button=legend.ownerDocument.createElement('button');
        button.type='button';
        button.className='group-reset';
        button.textContent='↺';
        button.addEventListener('click',()=>{
          const now=context();
          if(!now||group.closest('[hidden]'))return;
          try{groupChange(group,now)?.();}
          catch(error){onError(error);}
        });
        buttons.set(legend,button);
      }
      if(button.parentElement!==legend)legend.append(button);
      const title='重置'+(legend.querySelector('h2')??legend).textContent.replace('↺','').trim();
      if(button.title!==title){button.title=title;button.setAttribute('aria-label',title);}
      if(button.hidden===!!active)button.hidden=!active;
    }
  }
  return ()=>{if(!queued){queued=true;queueMicrotask(refresh);}};
}
