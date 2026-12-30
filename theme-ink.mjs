import {autoInk,blendInk,inkFamilies} from './auto-ink.mjs';
import {BODY_PANEL_DEFAULTS} from './body-text.mjs';
import {resolveSendMaterial} from './glass-material.mjs';
import {pageAppearanceValue} from './page-appearance.mjs';
import {TAVERN_PAGES} from './tavern-page-roots.mjs';
import {CHAT_SOLID_DEFAULT} from './chat-wallpaper.mjs';

// A translucent fill replaces the previous fill on the same element.
// Only composite it with the surface *behind* that element.
function over(back,fill,alpha=100){
  if(!fill || !alpha)return back;
  if(alpha===100)return fill;
  return back ? blendInk(fill,back,alpha/100) : null;
}

function chatColor({baseTone,chatWallpaper:wall}){
  return wall?.mode==='solid' ? wall.color??CHAT_SOLID_DEFAULT : wall?.mode==='image' ? null :
    baseTone==='light'?'#ffffff':baseTone==='dark'?'#171717':null;
}

// The active card material replaces the card's base fill. With neither set,
// the caller can use the grid's own background or the chat behind the card.
export function cardFillOverride({cardAppearance:card,sharedGlass}){
  const material=resolveSendMaterial(card?.material,sharedGlass);
  if(material && material.type!=='none')return material;
  return card?.base?.color ? {opacity:100,...card.base} : null;
}

function bodyColor(values,chat){
  const {bodyPanel:panel,messageGrid:grid}=values;
  const art=panel?.artwork;
  if(panel?.enabled && Object.keys(art?.slots??{}).length && art.veil!==100)return null;
  const base=cardFillOverride(values)??(grid && panel?.enabled && panel.opacity!==undefined ?
    {color:grid.cardColor,opacity:grid.ca} : null);
  const cardBase=over(chat,base?.color,base?.opacity);
  return panel?.enabled ? over(cardBase,panel.color??BODY_PANEL_DEFAULTS.color,panel.opacity) : cardBase;
}

export function resolveThemeInk(values={}){
  const {baseTone,homeRecentStyle:recent,sharedGlass}=values;
  const reference=values.sharedText?.inkReference;
  const nativePanel=baseTone==='light'?'#f6f7fa':baseTone==='dark'?'#171717':null;
  const chat=chatColor(values);
  const surface=(back,material,fill,opacity,fallback)=>{
    const glass=resolveSendMaterial(material,sharedGlass);
    if(glass && glass.type!=='none')return over(back,glass.color,glass.opacity);
    return fill ? over(back,fill,opacity) : fallback;
  };
  const cache=new Map();
  function palette(background){
    if(!background)return null;
    if(!cache.has(background))cache.set(background,{background,color:autoInk(background,reference),
      muted:autoInk(background,reference,'muted'),accent:autoInk(background,reference,'accent')});
    return cache.get(background);
  }
  const body=bodyColor(values,chat);
  const shared=values.sharedPanel?.background;
  const pages={};
  for(const id of Object.keys(TAVERN_PAGES)){
    const panel=pageAppearanceValue(values,id,'panel');
    const page=values.pageSurfaces?.pages?.[id];
    // The drawers sit over the tavern, not over the chat wallpaper.
    pages[id]=palette(page?.image?.mode==='image' ? null :
      surface(null,page?.material,panel?.background,panel?.alpha,nativePanel));
  }
  return {body:palette(body),home:palette(chat),popup:palette(shared ? over(null,shared,values.sharedPanel.alpha) : nativePanel),
    recent:palette(surface(chat,values.homeRecentMaterial,recent?.background??shared,recent?.background ? recent.alpha : values.sharedPanel?.alpha,chat)),pages};
}

// Render-only projection for both the editor and the portable theme. Never save
// computed settings in a work or overwrite explicit local colors.
export function withThemeInk(values){
  // The grid's own auto colour can be active without global auto ink. When
  // the inspector changes the fill, retain the sampled ink for unknown photos.
  const grid=values.messageGrid;
  if(grid?.auto && values.bodyPanel?.enabled && values.bodyPanel.opacity!==undefined && !values.body){
    const background=bodyColor(values,values.chatWallpaper?.mode==='solid' ? chatColor(values) : null);
    if(background)values={...values,messageGrid:{...grid,bodyInk:autoInk(background,inkFamilies[grid.ref]?.[1])}};
  }
  if(values.sharedText?.autoInk!==true)return values;
  const {body,home,popup,recent,pages}=resolveThemeInk(values);
  const ref=values.sharedText.inkReference;
  const result={...values,pageAppearance:{...values.pageAppearance}};
  const text=(value,ink,local)=>ink ? {...value,
    color:local?.color||ink.color,muted:local?.muted||ink.muted} : value;
  if(body && !values.body){
    result.body=body.color;
    if(!values.bodyText?.inheritInlineInk && !values.bodyText?.dialogueColor)
      result.bodyText={...values.bodyText,dialogueColor:body.accent};
  }
  result.sharedText=text(values.sharedText,home,false);
  if(popup && !values.commonPopup)result.sharedPanel={...values.sharedPanel,popupInk:popup.color};
  const recentColors=ink=>({title:ink.color,message:ink.muted,date:ink.muted,stats:ink.muted});
  if(recent)result.homeRecentStyle={...recentColors(recent),...values.homeRecentStyle};
  const hover=values.homeRecentStyle?.hover;
  if(hover){
    const hoverColors=recentColors({color:autoInk(hover,ref),muted:autoInk(hover,ref,'muted')});
    for(const key of Object.keys(hoverColors))if(values.homeRecentStyle[key])delete hoverColors[key];
    result.homeRecentStyle={...result.homeRecentStyle,hoverColors};
  }
  const controls=new Map();
  function controlInk(background){
    if(!controls.has(background))controls.set(background,autoInk(background,ref));
    return controls.get(background);
  }
  function control(value,ink){
    if(!value || value.color || !(value.background || value.hover))return value;
    const background=value.background && over(ink?.background,value.background,value.opacity);
    const hover=value.hover && over(ink?.background,value.hover,value.hoverOpacity);
    if(!background && !hover)return value;
    return {...value,...(background && {color:controlInk(background)}),
      ...(hover && {hoverInk:controlInk(hover)})};
  }
  for(const [id,ink] of Object.entries(pages)){
    const page={...values.pageAppearance?.[id]};
    for(const group of ['text','buttons','fields']){
      const raw=pageAppearanceValue(values,id,group);
      const projected=group==='text' ? text(raw,ink,page.text?.mode==='custom'?(page.text.inherit?page.text.values:raw):null) : control(raw,ink);
      // Do not inherit a popup or home color across a different backdrop.
      if(projected!==raw || (group==='text' && home) || (group!=='text' && raw?.background))
        page[group]={mode:'custom',projected:true,values:projected??{}};
    }
    if(Object.keys(page).length)result.pageAppearance[id]=page;
  }
  result.sharedButtons=control(values.sharedButtons,popup);
  if(values.sharedButtons){
    const actions=control(values.sharedButtons,recent);
    if(actions!==result.sharedButtons)result.sharedButtons={...result.sharedButtons,recent:actions};
  }
  result.sharedFields=control(values.sharedFields,popup);
  return result;
}
