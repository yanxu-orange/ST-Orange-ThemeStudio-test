import {mobilePalette,paletteStyles} from './mobile-palette.mjs';
import {withoutBodyPaper} from './body-paper.mjs';
import {DEFAULT_CARD_WIDTH} from './chat-layout.mjs';
import {editReasoningStyle} from './reasoning-style.mjs';
import {FONT_LIBRARY,ensurePreviewFonts,previewFontStack,collectFontRefs} from './font-library.mjs';
import {groupFontChoices} from './shared-fonts.mjs';
import {metadataFonts,normalizeMetadata} from './chat-metadata.mjs';
import {loadBanner} from './layout-starters.mjs';
import {gridSeed,avatarGridPatch,gridWithAvatar} from './layout-grid-seed.mjs';
import {gridPager,normalizeGrid,gridPaperLayers,gridLetterFont,gridBodyWeight,illustrationCells,illustrationLabels} from './message-grid.mjs';
import {replaceChatWallpaper} from './chat-wallpaper.mjs';
import {cardFillOverride} from './theme-ink.mjs';
import {bodyPaperTint,paperChoices,PAPER_STYLES} from './paper-texture.mjs';
import {BODY_PANEL_DEFAULTS} from './body-text.mjs';
import {bodyPanelArtCss} from './body-panel-art.mjs';

function gridSurfaces(values){
 const material=cardFillOverride(values);
 const cardPaper=material?.type==='paper'?material:null;
 // A custom base or glass stays visible beneath translucent text, but is edited elsewhere.
 const activeCardFill=cardPaper?null:material;
 const panel=values.bodyPanel?.enabled?{...BODY_PANEL_DEFAULTS,...values.bodyPanel}:null;
 const bodyColor=panel?.color;
 const art=panel?.artwork,urls={};
 for(const [slot,id] of Object.entries(art?.slots??{})){
  const source=art.images[id]?.image;
  if(source?.startsWith('data:image/'))urls[slot]=source;
 }
 return {bodyPaperTint,bodyBase:BODY_PANEL_DEFAULTS.color,paperChoices,paperStyles:PAPER_STYLES,cardPaper,cardOverride:!!activeCardFill,activeCardFill,bodyColor,bodyOpacity:panel?.opacity,
  cardLayers:cardPaper&&bodyPanelArtCss({},0,null,undefined,gridPaperLayers(1,cardPaper)),
  bodyLayers(pattern,sheet,fill,tint=bodyColor,opacity=panel?.opacity){
   const layers=gridPaperLayers(pattern,sheet&&{...sheet,color:tint||fill});
   const style=bodyPanelArtCss(urls,art?.veil,tint,undefined,layers,opacity);
   if(panel){
    style.border='1px solid '+panel.borderColor;
    if(values.bodyText?.lineWidth)style['border-left']=values.bodyText.lineWidth+'px solid '+(values.bodyText.lineColor??'#e48fa6');
   }
   return style;
  }
 };
}

function gridFonts(doc,values,fonts){
 const stack=previewFontStack(doc);
 const shared=values.sharedText;
 ensurePreviewFonts(doc,Object.keys(FONT_LIBRARY));
 let active;
 return {
  letterFont:(item,slot)=>stack(slot,gridLetterFont(item,shared)),sharedWeight:shared?.weight,bodyWeight:gridBodyWeight(values),
  fontOptions(select,item){
   for(const [id,font] of Object.entries({...FONT_LIBRARY,...fonts})){
    const option=doc.createElement('option');
    option.value=id;
    option.textContent=font.label??font.name;
    select.append(option);
   }
   select.value=item?.fontSource==='library'?item.font??'':item?.fontSource??'';
   groupFontChoices(select);
  },
  loadFonts(letters){
   const ids=metadataFonts(letters,shared?.fontSource==='library'?shared.font:undefined);
   const key=ids.join(',');
   if(key!==active){ensurePreviewFonts(doc,ids,fonts);active=key}
  }
 };
}

export function openMessageGrid(root,values,apply,destination,fontChoices={},gridHint,pickImage){
 const doc=root.ownerDocument;
 const dialog=doc.createElement('dialog');
 dialog.style.cssText='position:fixed;inset:0;margin:auto;border:0;padding:0;width:100vw;max-width:none;height:100dvh;max-height:none;background:white';
 const frame=doc.createElement('iframe');
 frame.title='消息布局';
 frame.style.cssText='display:block;border:0;width:100%;height:100%';
 dialog.append(frame);
 dialog.onclose=()=>dialog.remove();
 frame.onload=async()=>{
  const win=frame.contentWindow;
  const fonts={...fontChoices,...values.fontRefs};
  const skin=root.hasAttribute('data-workbench-mobile')?root.dataset.mobilePalette:root.dataset.desktopSkin;
  const defaults=gridSeed(values);
  const card=values.cardLayout??{};
  const phone=doc.querySelector('iframe[data-huijing-phone-frame]');
  const surface=(phone?.getClientRects().length?phone.contentDocument:doc);
  const chat=surface?.querySelector('#sheld > #chat');
  const css=chat&&surface.defaultView.getComputedStyle(chat);
  const chatWidth=chat?.clientWidth&&chat.clientWidth-parseFloat(css.paddingLeft)-parseFloat(css.paddingRight);
  const cardLimit=card.mode==='limit'?(card.max??DEFAULT_CARD_WIDTH)+'px':'none';
  let pickedWall;
  const chooseImage=(key,accept)=>pickImage(frame,asset=>{
    if(!dialog.open)return false;
    if(key==='photo')pickedWall=asset;
    else if(!/^data:image\/(png|jpeg|webp);base64,/.test(asset.image)||asset.image.length>4500000)
      throw Error('刊头插画请使用较小的 PNG、JPEG 或 WebP 图片。');
    accept(asset.image);
    return true;
  },{label:key==='photo'?'聊天壁纸':'刊头插画',externalImage:key==='photo'});
  const wall=values.chatWallpaper;
  const image=wall?.images?.[wall.asset]?.image;
  const f=values.sendFrame??{},c=values.composer??{};
  const initial={...defaults,gutter:card.gutter??0,freshHeader:!values.messageGrid&&!values.metadata&&!values.avatarScale,sendMode:f.layout==='stacked'?1:0,sendWidth:f.width??100,
    sendLeft:f.leftGap??0,sendRight:f.rightGap??0,sendX:f.padX??10,sendY:f.padY??6,
    sendHeight:c.minHeight??38,sendMax:c.maxHeight??160};
  const titleRadius=values.reasoningStyle?.title?.radius;
  if(titleRadius!==undefined)Object.assign(initial,{rtLink:true,rt0:titleRadius,rt1:titleRadius,rt2:titleRadius,rt3:titleRadius});
  const photos=values.avatarPhoto;
  if(photos&&!values.avatarScale){
   if(photos.mode==='separate'&&photos.user){
    const {widthUnit,widthPx}=photos.user;
    initial.independentSize=widthPx!=null;
    initial.independentPercent=widthUnit==='percent'||widthUnit==='px'||widthPx!=null;
   }
   initial.photoDetails=Object.fromEntries(['ai','user'].map(role=>{
    const {heightMode,height,ratio}=photos[photos.mode==='separate'?role:'common']??{};
    return [role,{heightMode,height,ratio}];
   }));
  }
  const scale=values.avatarScale;
  initial.lettering=(scale?.working??values).metadata??{mode:'common'};
  if(initial.art||initial.userArt){
   const standard=await loadBanner().catch(()=>null);
   for(const key of ['art','userArt'])if(initial[key]===standard)delete initial[key];
  }
  if(!dialog.open)return;
  // Preview the same patch that Apply would send, without changing the draft.
  const surfaces=gridSurfaces(values);
  async function prepare({panelTint,panelOpacity,materialTint,materialOpacity,...raw},background,frameChanged){
   if(raw.pose===4){
    raw.art??=await loadBanner();
    if(raw.splitArt)raw.userArt??=await loadBanner();
   }
   if(!dialog.open)return;
   const changedText=raw.lettering&&JSON.stringify(raw.lettering)!==JSON.stringify(initial.lettering);
   const pagingChanged=raw.paging!==values.messageGrid?.paging;
   const keepGrid=(changedText||pagingChanged)&&values.messageGrid&&raw.layoutUnchanged&&!frameChanged&&!background;
   const grid=keepGrid?normalizeGrid({...values.messageGrid,paging:raw.paging}):normalizeGrid(raw);
   const wallpaper=typeof background==='string'?replaceChatWallpaper(wall,pickedWall?.image===background?pickedWall:{name:'消息布局壁纸',image:background}):
     background?.color?{...wall,mode:'solid',color:background.color,images:wall?.images??{}}:undefined;
   const patch=keepGrid?{}:{...avatarGridPatch(values,defaults,grid,raw.resetAvatarPosition)};
   const panel=withoutBodyPaper(values.bodyPanel);
   if(panel!==values.bodyPanel)patch.bodyPanel=panel;
   // Keep the underlying grid colours and shared material intact.
   if(panel?.enabled){
    const changedColor=panelTint!==undefined&&panelTint!==surfaces.bodyColor;
    const changedOpacity=panelOpacity!==undefined&&panelOpacity!==surfaces.bodyOpacity;
    if(changedColor||changedOpacity)patch.bodyPanel={...panel,
     ...changedColor&&{color:panelTint},...changedOpacity&&{opacity:panelOpacity}};
   }
   if(surfaces.cardPaper){
    const paper={...surfaces.cardPaper,color:materialTint??surfaces.cardPaper.color,opacity:materialOpacity??surfaces.cardPaper.opacity};
    if(paper.color!==surfaces.cardPaper.color||paper.opacity!==surfaces.cardPaper.opacity)
     patch.cardAppearance={...values.cardAppearance,material:{...values.cardAppearance.material,mode:'paper',source:'custom',paper}};
   }
   // A changed grid radius replaces only the title override, never the expanded body style.
   if(!keepGrid&&titleRadius!==undefined&&(grid.rtLink===false||grid.rt0!==titleRadius)){
    patch.reasoningStyle=editReasoningStyle(values.reasoningStyle,'title','radius',undefined);
   }
   if(changedText){
    const metadata=normalizeMetadata(raw.lettering,!!scale);
    if(scale)patch.avatarScale={...scale,working:{...scale.working,metadata}};
    else patch.metadata=metadata;
    for(const id of collectFontRefs(metadata))if(!values.fontRefs?.[id]){
     if(!fonts[id])throw Error('找不到选用的外链字体。');
     (patch.fontRefs??={...values.fontRefs})[id]=fonts[id];
    }
   }
   if(keepGrid&&pagingChanged)patch.messageGrid=grid;
   if(!keepGrid)patch.messageGrid=gridWithAvatar({...values,...patch,messageGrid:grid});
   if(wallpaper)patch.chatWallpaper=wallpaper;
   if(frameChanged){
    patch.sendFrame={...f,layout:raw.sendMode?'stacked':'inline',width:raw.sendWidth,
     leftGap:raw.sendLeft,rightGap:raw.sendRight,padX:raw.sendX,padY:raw.sendY};
    patch.composer={...c,minHeight:raw.sendHeight,maxHeight:raw.sendMax};
   }
   if(raw.gutter!==initial.gutter)patch.cardLayout={...card,gutter:raw.gutter};
   return {grid,wallpaper,patch};
  }
  const compare=values.messageGrid?null:async(...args)=>{
   const result=await prepare(...args);
   if(result)return [values,{...values,...result.patch}];
  };
  const host=win.document.createElement('div');
  host.className='workbench grid-palette-host';
  const styles=win.document.createElement('style');
  styles.textContent=paletteStyles;
  win.document.head.append(styles);
  win.document.body.append(host);
  const palette=mobilePalette(host,win.document.getElementById('panel'),{
   opacityFor:win.gridOpacityFor,onPreview:win.previewGridColor,onRestore:win.restoreGridColor
  });
  win.rememberGridColor=palette.remember;
  win.setupGrid(structuredClone(initial),skin,wall?.mode==='image'?image:null,
    wall?.mode==='solid'?wall.color:null,async(raw,background,frameChanged)=>{
     if(raw){
      const result=await prepare(raw,background,frameChanged);
      if(!result)return;
      apply(result.grid,result.wallpaper,result.patch);
     }
     dialog.close();
    },destination,{chooseImage,chatWidth,cardLimit,chatHeight:chat?.clientHeight,gridPager,illustrationCells,illustrationLabels,compare,gridHint,...surfaces,...gridFonts(win.document,values,fonts)});
 };
 frame.src=new URL('./message-grid.html',import.meta.url).href;
 root.append(dialog);
 dialog.showModal();
}
