import {makeLocalAvatarEffect,mergeQuickEffects,openAvatarEffectRoles,validQuickParameter} from './theme-quick-effect-settings.mjs';
import {createThemeQuickPanel} from './theme-quick-panel.mjs';
import {createThemeQuickEffects} from './theme-quick-effects.mjs';
import {quickCss,quickCssValue,quickEffectKey,themeQuickFields} from './theme-quick-settings.mjs';

import {createQuickPortrait,validPortraitValue} from './theme-quick-portrait.mjs';

const STORE='huijing.quick-theme.v1';
const prefix='--huijing-theme-';
const empty=()=>({fields:Object.create(null),effects:Object.create(null),params:Object.create(null),portrait:Object.create(null),added:Object.create(null),paused:false});
export function createThemeQuick(document,shadow,notify) {
  const view=document.defaultView,root=document.documentElement;
  const fx=createThemeQuickEffects(document),portrait=createQuickPortrait(document);
  const overrides=document.createElement('style');overrides.dataset.huijingQuickOverrides='';
  document.head.append(overrides);
  let theme,state=empty(),workbenchActive=false,queued=false,selectionBlocked=false,expectedName='',
    latestSheet,activeName,confirmedName='',persistTimer;
  const remembered=new Map();
  const localized=name=>name.trim().slice(0,200);
  try {
    const items=JSON.parse(view.localStorage.getItem(STORE)??'[]');
    for(const pair of Array.isArray(items)?items.slice(-25):[]){
      if(!Array.isArray(pair)||pair.length!==2||typeof pair[0]!=='string'||!pair[1]||typeof pair[1]!=='object')continue;
      const value=pair[1];
      remembered.set(pair[0],{fields:{...value.fields},effects:{...value.effects},params:{...value.params},portrait:{...value.portrait},added:{...value.added},paused:value.paused===true,source:typeof value.source==='string'?value.source:''});
    }
  } catch {}
  function persist() {
    view.clearTimeout(persistTimer);
    persistTimer=view.setTimeout(flush,130);
  }
  function flush() {
    try{view.localStorage.setItem(STORE,JSON.stringify([...remembered].slice(-25)));}catch{}
  }
  view.addEventListener('pagehide',flush);
  function currentValue(field) {return view.getComputedStyle(root).getPropertyValue(field.properties?.[0]??prefix+field.key).trim();}
  const panel=createThemeQuickPanel(document,shadow,{
    currentValue,
    liquidAvailable:fx.allowed,
    portraitAvailable:portrait.available,
    portrait(role,key,value){
      if(!theme||!validPortraitValue(role,key,value))return;
      const next={...state.portrait[role]};
      if(value===100)delete next[key];else next[key]=value;
      state.portrait[role]=next;
      paintPortrait();if(effective().some(e=>e.id==='avatar-reflection'))paintEffects();persist();
    },
    resetPortrait(role){
      delete state.portrait[role];
      paintPortrait();if(effective().some(e=>e.id==='avatar-reflection'))paintEffects();persist();
    },
    authoredValue(field){return state.fields[field.key] ? field.authored : currentValue(field);},
    field(field,value){
      if(!theme)return;
      if(quickCssValue(field,value)) state.fields[field.key]=value;
      else delete state.fields[field.key];
      paintFields();persist();
    },
    effect(key,value){if(!theme || !effective().some(e=>quickEffectKey(e)===key))return;
      state.effects[key]=value;paintEffects();persist();},
    parameter(key,field,value){
      const effect=effective().find(e=>quickEffectKey(e)===key);
      if(!effect||!validQuickParameter(effect,field,value))return;
      state.params[key]={...state.params[key],[field]:value};
      paintEffects();persist();
    },
    resetEffect(key){
      delete state.params[key];delete state.effects[key];paintEffects();persist();
    },
    effective,
    addable(){return theme ? openAvatarEffectRoles(effective()) : [];},
    add(role,kind){
      const e=makeLocalAvatarEffect(role,kind);
      if(!e||!theme||!openAvatarEffectRoles(effective()).includes(role))return;
      state.added[role]=kind;delete state.effects[quickEffectKey(e)];delete state.params[quickEffectKey(e)];
      paintEffects();persist();
    },
    remove(key){
      const e=effective().find(entry=>quickEffectKey(entry)===key&&entry.local);
      if(!e)return;
      delete state.added[e.target.slice(7)];delete state.effects[key];delete state.params[key];
      paintEffects();persist();
    },
    reset(){
      if(!theme)return;
      Object.assign(state,empty());
      paint();persist();
    },
  });
  function effective(){return theme ? mergeQuickEffects(theme.effects,state) : [];}
  function paintFields() {
    const css=(!workbenchActive && theme && !selectionBlocked)?quickCss(theme,state):'';
    if(overrides.textContent!==css) overrides.textContent=css;
  }
  function paintEffects() {
    const active=!!theme&&!workbenchActive&&!state.paused;
    fx.apply(active?effective():[],state,!active);
  }
  function paintPortrait(recheck=false){portrait.apply(theme&&!workbenchActive&&!selectionBlocked?state.portrait:undefined,recheck);}
  function paint(recheck=false){paintFields();paintPortrait(recheck);paintEffects();}
  function refresh(force=false) {
    const select=document.getElementById('themes');
    const name=localized(select?.value||'');
    const style=document.getElementById('custom-style');
    if(!force && name===activeName && style?.sheet===latestSheet)return;
    activeName=name;latestSheet=style?.sheet;
    const read=!selectionBlocked && name && themeQuickFields(latestSheet);
    // Native themes can omit custom_css; that selection must not inherit the last
    // theme's companion effects. For new exports, an origin hint also covers reloads.
    const expected=read?.exportName;
    const valid=read && (!expected || expected===name || confirmedName===name || remembered.get(name)?.source===expected);
    const prev=theme;
    const next=valid?{name,...read}:name?{name,fields:[],effects:[],external:true}:undefined;
    if((prev?.name!==next?.name)||!next)fx.clear();
    theme=next;
    if(next){
      state=remembered.get(name)??empty();
      remembered.delete(name);remembered.set(name,state);
      if(remembered.size>25)remembered.delete(remembered.keys().next().value);
      if(expected && confirmedName===name && state.source!==expected){state.source=expected;persist();}
    }else state=empty();
    paint(true);
    panel.present(workbenchActive?undefined:theme,state);
    notify?.();
  }
  function queue(){
    if(queued)return;
    queued=true;view.queueMicrotask(()=>{queued=false;refresh(true)});
  }
  new view.MutationObserver(records=>{
    if(!records.some(r=>r.target.id==='custom-style'||[...r.addedNodes,...r.removedNodes].some(n=>n.id==='custom-style')))return;
    const name=localized(document.getElementById('themes')?.value||'');
    if(selectionBlocked && expectedName===name){
      selectionBlocked=false;confirmedName=name;
    }
    queue();
  }).observe(document.head,{childList:true,subtree:true,characterData:true});
  // Options and CSS may be initialized asynchronously as Tavern loads settings.
  const select=document.getElementById('themes');
  if(select)new view.MutationObserver(queue).observe(select,{childList:true});
  document.addEventListener('change',event=>{
    if(event.target.id!=='themes')return;
    const name=localized(event.target.value||'');
    if(name!==activeName){
      selectionBlocked=true;expectedName=name;confirmedName='';
      fx.clear();portrait.apply();overrides.textContent='';panel.close(false);
    }
    queue();
  },true);
  let allowLiquid=fx.allowed();
  const resize=()=>{
    const next=fx.allowed();
    if(next===allowLiquid)return;
    allowLiquid=next;
    if(theme&&!workbenchActive){paintEffects();if(panel.visible())panel.present(theme,state);}
  };
  view.addEventListener('resize',resize);
  view.visualViewport?.addEventListener('resize',resize);
  queue();
  return {
    available:()=>!!theme&&!workbenchActive,
    canPause:()=>!!effective().length,
    isPaused:()=>state.paused,
    toggle(){if(!effective().length)return;state.paused=!state.paused;paintEffects();persist();notify?.();},
    open:panel.open,close:panel.close,visible:panel.visible,
    setWorkbenchActive(value){
      if(workbenchActive===value)return;
      workbenchActive=value;
      if(value)panel.close(false);
      paint();
      panel.present(value?undefined:theme,state);
    },
  };
}
