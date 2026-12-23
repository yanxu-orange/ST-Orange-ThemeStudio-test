import {createAvatarDecorPaint} from './avatar-decor-paint.mjs';
import {createAvatarAttachedPaint} from './avatar-attached-paint.mjs';
import {createWideBodyPaint} from './chat-avatar.mjs';
import {createMetadataPaint} from './chat-metadata-paint.mjs';
import {AVATAR_LAYOUT_ACTIVE,avatarLayoutImage} from './theme-avatar-layout.mjs';

export function createQuickAvatarLayout(document) {
  const root=document.documentElement;
  const wide=createWideBodyPaint(document);
  const decor=createAvatarDecorPaint(document), attached=createAvatarAttachedPaint(document);
  const metadata=createMetadataPaint(document);
  let previous, previousAssets;
  return layout=>{
    if(!layout&&!previous)return;
    let assets;
    if(layout?.decor){
      const style=document.defaultView.getComputedStyle(root);
      assets=Object.create(null);
      for(const [id,property] of Object.entries(layout.images)){
        const image=avatarLayoutImage(style.getPropertyValue(property));
        if(!image){layout=undefined;break;}
        assets[id]={image};
      }
    }
    // Avoid serializing all embedded images again on a settings update.
    if(layout===previous && (!layout?.decor ||
        Object.keys(layout.images).every(id=>assets[id].image===previousAssets?.[id]?.image)))return;
    previous=layout;previousAssets=assets;
    root.toggleAttribute(AVATAR_LAYOUT_ACTIVE,!!layout);
    const scale=layout?.width?{width:layout.width,textScale:layout.textScale,working:{
      avatarPhoto:layout.photos,avatarDecor:layout.decor,metadata:layout.metadata,
    }}:undefined;
    const family=layout?.font?JSON.stringify(layout.font)+',var(--mainFontFamily,serif)':undefined;
    wide(!!layout?.wide,layout?.photos,scale);
    decor.render(layout?.decor,assets,scale,family,layout?.metadata);
    attached.render(layout?.decor,scale,assets);
    metadata.render(layout?.metadata,scale,layout?.decor?.text??layout?.captions,family,layout?.photos,layout?.decor);
  };
}
