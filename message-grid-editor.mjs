import {loadBanner} from './layout-starters.mjs';
import {gridSeed,avatarGridPatch,gridWithAvatar} from './layout-grid-seed.mjs';
import {normalizeGrid} from './message-grid.mjs';
import {replaceChatWallpaper} from './chat-wallpaper.mjs';

export function openMessageGrid(root,values,apply,destination){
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
  const skin=root.hasAttribute('data-workbench-mobile')?root.dataset.mobilePalette:root.dataset.desktopSkin;
  const defaults=gridSeed(values);
  const wall=values.chatWallpaper;
  const image=wall?.images?.[wall.asset]?.image;
  const f=values.sendFrame??{},c=values.composer??{};
  const initial={...defaults,freshHeader:!values.messageGrid&&!values.metadata&&!values.avatarScale,sendMode:f.layout==='stacked'?1:0,sendWidth:f.width??100,
    sendLeft:f.leftGap??0,sendRight:f.rightGap??0,sendX:f.padX??10,sendY:f.padY??6,
    sendHeight:c.minHeight??38,sendMax:c.maxHeight??160};
  const photos=values.avatarPhoto;
  if(photos&&!values.avatarScale){
   initial.photoDetails=Object.fromEntries(['ai','user'].map(role=>{
    const {heightMode,height,ratio}=photos[photos.mode==='separate'?role:'common']??{};
    return [role,{heightMode,height,ratio}];
   }));
  }
  if(initial.art&&initial.art===await loadBanner().catch(()=>null))delete initial.art;
  if(!dialog.open)return;
  win.setupGrid(structuredClone(initial),skin,wall?.mode==='image'&&image?.startsWith('data:image/')?image:null,
    wall?.mode==='solid'?wall.color:null,async(raw,background,frameChanged)=>{
     if(raw){
      if(raw.pose===4&&!raw.art)raw.art=await loadBanner();
      if(!dialog.open)return;
      const grid=normalizeGrid(raw);
      const wallpaper=typeof background==='string'?replaceChatWallpaper(wall,{name:'消息布局壁纸',image:background}):
        background?.color?{...wall,mode:'solid',color:background.color,images:wall?.images??{}}:undefined;
      const patch={...avatarGridPatch(values,defaults,grid)};
      patch.messageGrid=gridWithAvatar({...values,...patch,messageGrid:grid});
      if(wallpaper)patch.chatWallpaper=wallpaper;
      if(frameChanged){
       patch.sendFrame={...f,layout:raw.sendMode?'stacked':'inline',width:raw.sendWidth,
        leftGap:raw.sendLeft,rightGap:raw.sendRight,padX:raw.sendX,padY:raw.sendY};
       patch.composer={...c,minHeight:raw.sendHeight,maxHeight:raw.sendMax};
      }
      apply(grid,wallpaper,patch);
     }
     dialog.close();
    },destination);
 };
 frame.src=new URL('./message-grid.html',import.meta.url).href;
 root.append(dialog);
 dialog.showModal();
}
