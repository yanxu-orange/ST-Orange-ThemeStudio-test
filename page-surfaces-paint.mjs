import {validImageUrl} from './image-sources.mjs';
import {dataUrlToBlob} from './image-processing.mjs';
import {createSurfaceGlassPaint,resolveSendMaterial,rgba} from './glass-material.mjs';
import {pageAppearanceRegions} from './page-appearance.mjs';
import {panelBorderCss} from './shared-panel.mjs';
import {TAVERN_PAGES} from './tavern-page-roots.mjs';

export const SETTINGS_PANEL_ROOTS = [
  '#user-settings-block > #user-settings-block-content > #UI-Theme-Block',
  '#user-settings-block #UI-Customization > [name="CharacterHandlingToggles"]',
  '#user-settings-block #power-user-options-block > #power-user-option-checkboxes > [name="ChatMessageHandlingToggles"]',
];

export function usesPageGlass(material,shared) {
  const effective = resolveSendMaterial(material,shared);
  return !!effective && effective.type !== 'none';
}

export function pageSurfaceCss(scope,owner,panel,image,url,glass,{panelBorders=false}={}) {
  const color = !glass && panel?.background && 'background-color:'+rgba(panel.background,(panel.alpha ?? 100)/100)+'!important';
  const artwork = image?.mode === 'image' && url &&
    'background-image:url('+JSON.stringify(url)+')!important;background-size:'+(image.fit ?? 'cover')+'!important;'+
    'background-position:'+(image.x ?? 50)+'% '+(image.y ?? 50)+'%!important;background-repeat:no-repeat!important';
  const css = [panelBorderCss(panel),panelBorders && panel?.borderWidth > 0 && 'border-style:solid!important',color,artwork].filter(Boolean).join(';');
  return css ? scope+' '+owner+'{'+css+'}' : '';
}

export const PAGE_GLASS_NARROW_WIDTH = 600;
export const allowsPageLiquidGlass = (viewportWidth,previewWidth)=>
  viewportWidth > PAGE_GLASS_NARROW_WIDTH && (!previewWidth || previewWidth > PAGE_GLASS_NARROW_WIDTH);

export function settingsPanelsCss(scope,values,url) {
  const localPage = values.pageAppearance?.settings?.panel;
  const section = values.pageSurfaces?.pages.settings?.section;
  const panel = section?.source === 'custom' ? section.values
    : section?.source === 'page' && localPage?.mode === 'custom' ? localPage.values : undefined;
  return pageSurfaceCss(scope,':is('+SETTINGS_PANEL_ROOTS.join(',')+')',panel,section?.image,url,false,{panelBorders:true});
}

export function createPageSurfacesPaint(document,scope) {
  const {URL} = document.defaultView;
  const urls = new Map();
  const glass = Object.fromEntries(Object.entries(TAVERN_PAGES).map(([id,page])=>[id,
    createSurfaceGlassPaint(document,scope,{target:page.root,filterId:'huijing-v2-page-glass-'+id,detachedHighlight:true}),
  ]));
  return (values,allowLiquid)=>{
    const surfaces = values.pageSurfaces;
    const active = new Set();
    function imageUrl(image) {
      const source = image?.mode === 'image' && surfaces.images[image.asset]?.image;
      if (validImageUrl(source)) return source;
      if (source) {
        active.add(source);
        if (!urls.has(source)) urls.set(source,URL.createObjectURL(dataUrlToBlob(source)));
      }
      return urls.get(source);
    }
    const css = pageAppearanceRegions(values,'panel').map(({id,owner,value})=>{
      const {image,material} = surfaces?.pages[id] ?? {};
      return pageSurfaceCss(scope,owner,value,image,imageUrl(image),usesPageGlass(material,values.sharedGlass))+
        glass[id](material,values.sharedGlass,allowLiquid);
    }).join('')+settingsPanelsCss(scope,values,imageUrl(surfaces?.pages.settings?.section?.image));
    for (const [source,url] of urls) if (!active.has(source)) {
      URL.revokeObjectURL(url);
      urls.delete(source);
    }
    return css;
  };
}
