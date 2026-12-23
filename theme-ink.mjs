import {autoInk,blendInk} from './auto-ink.mjs';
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

export function resolveThemeInk(values={}){
  const {baseTone,chatWallpaper:wall,bodyPanel,cardAppearance:card,homeRecentStyle:recent,sharedGlass}=values;
  const reference=values.sharedText?.inkReference;
  const nativePanel=baseTone==='light'?'#f6f7fa':baseTone==='dark'?'#171717':null;
  const chat=wall?.mode==='solid' ? wall.color??CHAT_SOLID_DEFAULT : wall?.mode==='image' ? null :
    baseTone==='light'?'#ffffff':baseTone==='dark'?'#171717':null;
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
  const cardBase=surface(chat,card?.material,card?.base?.color,card?.base?.opacity,chat);
  const art=bodyPanel?.artwork;
  const body=bodyPanel?.enabled ? (Object.keys(art?.slots??{}).length && art.veil!==100 ? null :
    bodyPanel.color??BODY_PANEL_DEFAULTS.color) : cardBase;
  const shared=values.sharedPanel?.background;
  const pages={};
  for(const id of Object.keys(TAVERN_PAGES)){
    const panel=pageAppearanceValue(values,id,'panel');
    const page=values.pageSurfaces?.pages?.[id];
    // The drawers sit over the tavern, not over the chat wallpaper.
    pages[id]=palette(page?.image?.mode==='image' ? null :
      surface(null,page?.material,panel?.background,panel?.alpha,nativePanel));
  }
  return {body:palette(body),home:palette(chat),popup:palette(shared??nativePanel),
    recent:palette(surface(chat,values.homeRecentMaterial,recent?.background??shared,recent?.alpha,chat)),pages};
}

// Render-only projection for both the editor and the portable theme. Never save
// computed settings in a work or overwrite explicit local colors.
export function withThemeInk(values){
  if(values.sharedText?.autoInk!==true)return values;
  const {body,home,popup,recent,pages}=resolveThemeInk(values);
  const ref=values.sharedText.inkReference;
  const result={...values,pageAppearance:{...values.pageAppearance}};
  const text=(value,ink,local)=>ink ? {...value,
    color:(local && value?.color)||ink.color,muted:(local && value?.muted)||ink.muted} : value;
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
      const projected=group==='text' ? text(raw,ink,page.text?.mode==='custom') : control(raw,ink);
      // Do not inherit a popup or home color across a different backdrop.
      if(projected!==raw || (group==='text' && home) || (group!=='text' && raw?.background))
        page[group]={mode:'custom',values:projected??{}};
    }
    if(Object.keys(page).length)result.pageAppearance[id]=page;
  }
  result.sharedButtons=control(values.sharedButtons,popup);
  result.sharedFields=control(values.sharedFields,popup);
  return result;
}
