import {controlCss,controlTypes,normalizeControl,pageControls,foldPages} from './drawer-controls.mjs';
import {resolveSendMaterial,rgba} from './glass-material.mjs';
import {TAVERN_PAGES} from './tavern-page-roots.mjs';
import {normalizeSharedText} from './shared-text.mjs';
import {normalizeSharedTitles} from './shared-titles.mjs';
import {normalizeSharedButtons} from './shared-buttons.mjs';
import {normalizeSharedFields,multilineCss,SHARED_NATIVE_FIELD,SHARED_SELECT2_FIELD} from './shared-fields.mjs';
import {normalizeSharedPanel,panelBackground} from './shared-panel.mjs';

const object = value=>value && typeof value === 'object' && !Array.isArray(value);
export const SETTINGS_FOLD_ARROW = '.inline-drawer-toggle > .inline-drawer-icon';
const shadowValues = Object.freeze({off:'none',soft:'0 3px 9px rgba(0,0,0,.12)'});
function normalizeShadow(value) {
  if (!object(value) || Object.keys(value).some(key=>key !== 'shadow')) throw Error('阴影设置无效。');
  if (value.shadow === undefined) return {};
  if (!Object.hasOwn(shadowValues,value.shadow)) throw Error('阴影设置无效。');
  return {shadow:value.shadow};
}
function normalizeFoldArrows(value) {
  if (!object(value)) throw Error('展开与收起箭头设置无效。');
  const {color,style,...shadow} = value;
  if (style !== undefined && style !== 'plain') throw Error('箭头样式无效。');
  return {...normalizeSharedButtons(color === undefined ? {} : {color}),
    ...(style ? {style} : {}),...normalizeShadow(shadow)};
}
// These are native extra backgrounds inside the drawer. Let the actual
// surface (including its paper or image) show through without a second blur.
export function innerPanelCss(scope,values){
  const rules=[];
  for(const id of ['backgrounds','extensions']){
    const local=values.pageAppearance?.[id]?.innerPanel;
    const page=values.pageSurfaces?.pages[id];
    const material=resolveSendMaterial(page?.material,values.sharedGlass);
    const panel=pageAppearanceValue(values,id,'panel');
    if(!local?.mode && (!material || material.type==='none') && page?.image?.mode!=='image' &&
        !panel?.background && panel?.alpha==null)continue;
    const fill=local?.mode==='shared'?panelBackground(values.sharedPanel):
      local?.mode==='custom'&&local.values?.background?rgba(local.values.background,(local.values.opacity??100)/100):null;
    const root=scope+' '+TAVERN_PAGES[id].root;
    const surface=id==='backgrounds'?root+' :is(#bg-header-fixed,#bg_tabs,#bg_tabs .bg_tab_panel)':root+' '+pageControls[id].innerPanel;
    const paint=bg=>'{background:'+bg+'!important;color:inherit!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}';
    rules.push(surface+paint(fill||'transparent'));
    if(id==='backgrounds')rules.push(root+' #bg_tabs .bg_tab_panel'+paint('transparent'));
  }
  return rules.join('\n');
}
export function drawerAppearanceCss(scope,pages,common={}){
  return Object.entries(pageControls).map(([id,groups])=>{
    const settings={...pages?.[id]};
    if(foldPages.includes(id)&&common.foldArrows){
      const fold=settings.foldArrows;
      if(fold?.mode!=='custom'||fold.inherit)
        settings.foldArrows={mode:'custom',values:{...common.foldArrows,...(fold?.mode==='custom'?fold.values:{})}};
    }
    const root=scope+' '+TAVERN_PAGES[id].root;
    const values={};
    for(const key of Object.keys(groups)){
      const local=settings[key];
      if(local?.mode==='custom')values[key]=local.inherit?{...common[key],...local.values}:local.values;
      else if(common[key])values[key]=common[key];
    }
    return [controlCss(root,values),settingsControlCss(scope,settings,id),multilineCss(root,values.multiline)].join('\n');
  }).join('\n').trim();
}
function settingsControlCss(scope,settings,id) {
  const root = scope+' '+TAVERN_PAGES[id].root+' ';
  const fold = settings?.foldArrows?.mode === 'custom' ? settings.foldArrows.values : {};
  const row = root+'.inline-drawer-toggle:has(> .inline-drawer-icon)';
  const arrow = root+SETTINGS_FOLD_ARROW;
  const fieldShadow = shadowValues[settings?.fieldShadow?.values?.shadow];
  const rowShadow = shadowValues[fold.shadow];
  const rules = [];
  if (fieldShadow) rules.push(root+SHARED_NATIVE_FIELD+':not(#customCSS),'+root+SHARED_SELECT2_FIELD+'{box-shadow:'+fieldShadow+'!important}');
  if (rowShadow) rules.push(row+'{box-shadow:'+rowShadow+'!important}');
  if (fold.color) rules.push(arrow+'{color:'+fold.color+'!important}');
  if (fold.style === 'plain') {
    const surface = '{background:transparent!important;border-color:transparent!important}';
    rules.push(row+','+arrow+surface,
      arrow+'::before{content:""!important;display:inline-block;inline-size:.55em;block-size:.55em;border:solid currentColor;border-width:0 .12em .12em 0;transform:rotate(45deg);vertical-align:.13em}',
      arrow+':is(.up,.fa-chevron-up,.fa-circle-chevron-up)::before{transform:rotate(225deg);vertical-align:-.09em}');
  }
  return rules.join('\n');
}
const groups = {
  ...Object.fromEntries(Object.keys(controlTypes).map(key=>[key,{normalize:v=>normalizeControl(key,v)}])),
  multiline:{normalize:normalizeSharedFields},
  text: {shared:'sharedText',normalize:value=>normalizeSharedText(value,true)},
  titles: {shared:'sharedTitles',normalize:normalizeSharedTitles},
  buttons: {shared:'sharedButtons',normalize:normalizeSharedButtons},
  deleteThemeButton: {shared:'sharedDeleteButtons',normalize:normalizeSharedButtons},
  foldArrows: {normalize:normalizeFoldArrows},
  fieldShadow: {normalize:normalizeShadow},
  fields: {shared:'sharedFields',normalize:normalizeSharedFields},
  panel: {shared:'sharedPanel',normalize:normalizePagePanel},
};

export function normalizePagePanel(value) {
  if (!object(value)) throw Error('页面背景板设置无效。');
  return normalizeSharedPanel(value);
}

export function normalizePageAppearance(value) {
  if (!object(value)) throw Error('页面外观设置无效。');
  const result = {};
  for (const [id,page] of Object.entries(value)) {
    if (!Object.hasOwn(TAVERN_PAGES,id) || !object(page)) throw Error('页面外观对象无效。');
    const active = {};
    for (const [group,entry] of Object.entries(page)) {
      if (!Object.hasOwn(groups,group) || (['deleteThemeButton','fieldShadow'].includes(group) && id !== 'settings') ||
          (group==='foldArrows'&&!foldPages.includes(id)) ||
          ((Object.hasOwn(controlTypes,group)||group==='multiline')&&!pageControls[id]?.[group]) || !object(entry) || Object.keys(entry).some(key=>key !== 'mode' && key !== 'values' && key !== 'inherit') ||
          (entry.mode !== undefined && entry.mode !== 'custom' && !(group==='innerPanel'&&['shared','transparent'].includes(entry.mode)))) throw Error('页面外观分组无效。');
      if(entry.inherit!==undefined && (entry.inherit!==true||!canInherit(group)))throw Error('页面继承设置无效。');
      const values = groups[group].normalize(entry.values === undefined ? {} : entry.values);
      if (entry.mode || Object.keys(values).length)
        active[group] = {...(entry.inherit?{inherit:true}:{}),...(entry.mode ? {mode:entry.mode} : {}),values};
    }
    if (Object.keys(active).length) result[id] = active;
  }
  return result;
}

// Entries without the marker were saved with group-level replacement.
export const canInherit=group=>!!groups[group]?.shared||['range','check','radio','foldArrows'].includes(group);
export function pageSharedAppearanceKey(group) {
  return groups[group]?.shared;
}

// Explicit native material keeps the page's own tint dormant without deleting it.
export function pagePanelSource(entry,material) {
  if (material?.mode==='native' && material.source==='custom' && !entry?.mode) return 'native';
  if (entry?.mode==='custom' || material?.source==='custom' || material?.mode==='regular') return 'custom';
  return '';
}

export function pageAppearanceValue(overrides,id,group) {
  const shared = overrides[pageSharedAppearanceKey(group)];
  const entry = overrides.pageAppearance?.[id]?.[group];
  if (group==='panel' && pagePanelSource(entry,overrides.pageSurfaces?.pages?.[id]?.material)==='native') return undefined;
  if (entry?.mode !== 'custom') return shared;
  if(entry.inherit){
    const merged={...shared,...entry.values};
    if(group==='text' && entry.values?.fontSource!=='library' && shared?.fontSource==='library')
      Object.assign(merged,{fontSource:'library',font:shared.font});
    return merged;
  }
  if (group === 'text') {
    const values = {...entry.values};
    if (values.fontSource !== 'library') Object.assign(values,{font:shared?.font,fontSource:shared?.fontSource});
    if (values.weight===undefined && shared?.weight) values.weight=shared.weight;
    return values;
  }
  return entry.values;
}

export function pageAppearanceRegions(overrides,group) {
  return Object.entries(TAVERN_PAGES).map(([id,page])=>({id,owner:page.root,value:pageAppearanceValue(overrides,id,group)}));
}
