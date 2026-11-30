import {compositionScale} from './avatar-effects.mjs';
import {canvasEnabled,enableHeaderCanvas,designInnerWidth} from './header-canvas.mjs';
import {cardPadding} from './body-card.mjs';
import {photoDimensions,photoShiftY} from './photos.mjs';
import {runLayoutPass} from './layout-pass.mjs';
import {regionZ} from './region-layers.mjs';
import {fillSettings} from './avatar-fill.mjs';
import {clone} from './layers.mjs';
import {captionKey,newCaption,textEntries,textTokens} from './captions.mjs';
import {metadataItem,resolveMetadata} from './native-metadata.mjs';
import {headerTextStackGap} from './header-text-stack.mjs';
export const TITLE_SIZE_MIN=8,TITLE_SIZE_MAX=200;
export const HEAD_X_MIN=-100,HEAD_X_MAX=200,HEAD_Y_MIN=-400,HEAD_Y_MAX=1600;
export const CARD_PADDING=24;
export function seedTextPositions(c,{offsets=true}={}){
 const originalCanvas=canvasEnabled(c)?c.headerCanvas:null;
 const out=clone(c),layout=out.layout||'top',x=layout==='collage'?49:layout==='left'?25:0,top=layout==='top'?(out.avatarSize||88)+30:layout==='collage'?40:8;
 const above=out.captions.filter(v=>v.position==='above'),below=out.captions.filter(v=>v.position!=='above');const place=(v,bx,by)=>{v.x=bx*(originalCanvas?designInnerWidth(c)/100:1)+(offsets?v.x:0);v.y=by+(offsets?v.y:0);};
 above.forEach((v,i)=>place(v,x,top+i*32));const nameY=top+above.length*32;place(out.textItems.name,x,nameY);place(out.textItems.time,x+(out.timePosition==='beside'?25:0),nameY+(out.timePosition==='beside'?0:32));below.forEach((v,i)=>place(v,x,nameY+64+i*32));
 for(const v of out.captions)delete v.position;delete out.timePosition;if(originalCanvas)for(const group of [out.metadata?.unified,out.metadata?.roles.ai,out.metadata?.roles.user])for(const key of ['name','time'])if(group?.[key]?.region==='header'){group[key].x=out.textItems[key].x;group[key].y=out.textItems[key].y;}return out;
}
export function normalizeTextScene(c){
 if(!c||![4,5,6,7,8,9,10,11,12].includes(c.version))throw Error('文字场景版本无效');
 if(c.version>=8){if(Object.hasOwn(c,'timePosition')||c.captions.some(v=>Object.hasOwn(v,'position')))throw Error('新版方案不能包含旧文字排布镜像');return clone(c);}
 const out=seedTextPositions(c);for(const v of Object.values(out.textItems))v.width='auto';out.version=8;return out;
}
export function newSceneCaption(c,overrides={}){
 const caption=newCaption({font:c.font,color:c.accent,...overrides});
 delete caption.position;
 const canvas=canvasEnabled(c),roles=caption.scope==='both'?[false,true]:[caption.scope==='user'];
 const effective=(user,key)=>resolveMetadata(c,user)[key]??metadataItem(c,key);
 const name=effective(roles[0],'name'),anchor=name.region==='header'?name:metadataItem(c,'name');
 const span=canvas?designInnerWidth(c):100;
 const inset=canvas?0:(c.textInset??0),offset=canvas?0:(c.textTop??0);
 const width=anchor.width==='auto'?span:anchor.width;
 const factor={left:0,center:.5,right:1}[anchor.anchor];
 const x=Math.max(0,Math.min(span*.8,anchor.x+(span-width)*factor))-inset;
 const nativePoints=roles.flatMap(user=>['name','time'].map(key=>effective(user,key)))
  .filter(item=>item.region==='header').map(item=>item.y);
 const captionPoints=c.captions.filter(item=>item.visible&&item.content.trim()&&
   (item.scope==='both'||caption.scope==='both'||item.scope===caption.scope)).map(item=>item.y+offset);
 const next=Math.max(0,...nativePoints,...captionPoints)+32;
 const pad=cardPadding(c),height=Math.min(...roles.map(user=>headerHeightFor(c,user)));
 const line=caption.size*(caption.lineHeight??1.6);
 const reserve=canvas&&c.headerCanvas.textScale==='fixed'?line*Math.max(1,c.headerCanvas.width/320):line;
 const y=Math.max(-pad,Math.min(next,height-pad-reserve))-offset;
 return {...caption,x,y,width:anchor.width,...overrides};
}
export function resetSceneLayout(c,layout){return seedTextPositions({...clone(c),layout,timePosition:'below'},{offsets:false});}
export function sceneWidth(msg,c){return Math.max(1,(msg.clientWidth||c.cardWidth)-cardPadding(c)*2);}
export const headerHeightFor=(c,user=false)=>user&&(c.userHeaderHeight!=null)?c.userHeaderHeight:c.headerHeight;
export function sceneGeometry(c,width,p,hidden=false,user=false){
 const height=headerHeightFor(c,user);
 const fill=fillSettings(c,user),areaWidth=width+cardPadding(c)*2;
 if(fill.enabled&&!hidden)return {width,baseHeight:height,photoWidth:areaWidth,photoHeight:height,photoTop:-cardPadding(c)};
 const dimensions=photoDimensions(p,width),photoWidth=hidden?0:dimensions.width,photoHeight=hidden?0:dimensions.height;
 return {width,baseHeight:height,photoWidth,photoHeight,photoTop:0,
  ...(p.verticalAnchor==='bottom'?{photoShiftY:photoShiftY(p,height,photoHeight,cardPadding(c))}:{})};
}
export function itemPoint(c,item,width){return {x:width*(item.x+(c.textInset??0))/100,y:item.y+(c.textTop??0)};}
export function itemWidth(item,width){return item.width==='auto'?width:width*item.width/100;}
// Region height is the user's total height. Content never reserves extra space.
export function sceneBounds(c,g){return {reserveTop:0,height:g.baseHeight};}
/** Clip a transformed avatar to the fixed header without moving native DOM nodes. */
export function avatarClipPolygon(c,g,p,user=false){
 const fill=fillSettings(c,user).enabled,angle=(fill?0:p.rotation)*Math.PI/180,cos=Math.cos(angle),sin=Math.sin(angle);
 const w=g.photoWidth,h=g.photoHeight,ox=w/2,oy=h,x=fill?0:cardPadding(c)+p.x,y=fill?0:cardPadding(c)+(g.photoShiftY??-p.y),scale=compositionScale(c,user);
 return [[0,0],[g.width+cardPadding(c)*2,0],[g.width+cardPadding(c)*2,g.baseHeight],[0,g.baseHeight]].map(([px,py])=>{
  const dx=px-x-ox,dy=py-y-oy;
  return `${Number((ox+(cos*dx+sin*dy)/scale).toFixed(4))}px ${Number((oy+(-sin*dx+cos*dy)/scale).toFixed(4))}px`;
 }).join(',');
}

export function sceneTextRules(c,selectors){const items=textEntries(c),tokens=textTokens(c);return Object.entries(selectors).map(([key,selector])=>{const item=items[key],token=tokens[key];return `${selector}{font-weight:${item.weight==='auto'?400:item.weight}!important;letter-spacing:normal!important;position:absolute!important;left:var(--sc-left-${token},0px)!important;top:var(--sc-top-${token},0px)!important;box-sizing:border-box!important;width:${item.width==='auto'?'max-content':`var(--sc-width-${token})`}!important;min-width:0!important;max-width:var(--sc-width-${token})!important;flex:none!important;margin:0!important;white-space:pre-wrap!important;overflow-wrap:anywhere;text-align:${c.textAlign}!important;z-index:${regionZ(c,'header',key)}!important;clip-path:inset(calc(var(--sc-clip-top-${token}) - var(--sc-drag-y,0px)) calc(100% - (var(--sc-clip-right-${token}) - var(--sc-drag-x,0px)) / ${item.scaleX??1}) calc(100% - var(--sc-clip-bottom-${token}) + var(--sc-drag-y,0px)) calc((var(--sc-clip-left-${token}) - var(--sc-drag-x,0px)) / ${item.scaleX??1}))!important;}`;}).join('\n');}
export function sceneFrameRules(q,header,c={}){const gap=c.headerCanvas?.bodyGap===undefined?'14px':headerTextStackGap(c)+'px';return `${header}{position:relative!important;display:block!important;box-sizing:border-box!important;width:calc(100% + ${cardPadding(c)*2}px)!important;max-width:none!important;padding:0!important;height:var(--sc-total-height)!important;min-height:var(--sc-total-height)!important;max-height:var(--sc-total-height)!important;margin-top:${-cardPadding(c)}px!important;margin-bottom:${['ai','user'].some(role=>c.avatarEffects?.[role]?.reflection)?'calc('+gap+' + var(--otl-reflection-reserve,0px))':gap}!important;margin-left:${-cardPadding(c)}px!important;margin-right:${-cardPadding(c)}px!important;overflow:visible!important;}
${q} .otl-scene-art{position:absolute!important;left:${cardPadding(c)}px!important;top:${cardPadding(c)}px!important;width:calc(100% - ${cardPadding(c)*2}px)!important;height:var(--sc-inner-height)!important;pointer-events:none;}
`;}
/** Assign shared geometry without measuring content or changing the saved positions. */
export function prepareScene(msg,header,c,nodes,set,hidden=false,width=sceneWidth(msg,c)){
 const g=sceneGeometry(c,width,c.photos[msg.getAttribute('is_user')==='true'?'user':'ai'],hidden,msg.getAttribute('is_user')==='true'),items=textEntries(c),tokens=textTokens(c);
 for(const [key,item]of Object.entries(items))set(msg,'--sc-width-'+tokens[key],itemWidth(item,g.width)+'px');
 const bounds=sceneBounds(c,g);set(msg,'--sc-avatar-clip',avatarClipPolygon(c,g,c.photos[msg.getAttribute('is_user')==='true'?'user':'ai'],msg.getAttribute('is_user')==='true'));for(const [key,value]of Object.entries({'photo-width':g.photoWidth,'photo-height':g.photoHeight,'fill-height':g.photoHeight,'base-height':g.baseHeight,'inner-height':Math.max(0,g.baseHeight-cardPadding(c)),'reserve-top':bounds.reserveTop,'total-height':bounds.height}))set(msg,'--sc-'+key,value+'px');return {...g,...bounds};
}
export function placeScene(...args){return runLayoutPass([placeSceneLayout(...args)])[0];}
export function* placeSceneLayout(msg,header,c,nodes,g,set){
 const {r,placements,headerLeft,headerTop}=yield()=>{
 const r=header.getBoundingClientRect(),rects=new Map([[header,r]]),items=textEntries(c),placements=[];
 // Read each shared origin once before writing any text positions.
 for(const [key,node]of Object.entries(nodes)){
  if(!node)continue;
  const point=itemPoint(c,items[key],g.width),p={x:point.x+cardPadding(c),y:point.y+cardPadding(c)},parent=node.offsetParent||node.parentElement;
  let rect=rects.get(parent);if(!rect){rect=parent.getBoundingClientRect();rects.set(parent,rect);}
  placements.push({key,p,ox:rect.left+(parent.clientLeft||0)-(parent.scrollLeft||0),oy:rect.top+(parent.clientTop||0)-(parent.scrollTop||0)});
 }
 return {r,placements,headerLeft:header.clientLeft||0,headerTop:header.clientTop||0};
 };
 const tokens=textTokens(c);
 for(const {key,p,ox,oy}of placements){
  for(const [edge,value]of Object.entries({left:-p.x,top:-p.y,right:g.width+cardPadding(c)*2-p.x,bottom:g.height-p.y}))set(msg,'--sc-clip-'+edge+'-'+tokens[key],value+'px');
  set(msg,'--sc-left-'+tokens[key],(r.left+headerLeft+p.x-ox)+'px');
  set(msg,'--sc-top-'+tokens[key],(r.top+headerTop+g.reserveTop+p.y-oy)+'px');
 }
}
export function sceneSelectors(prefix,meta,c){return {name:prefix+' .name_text',time:prefix+' .timestamp',...Object.fromEntries(c.captions.map(v=>[captionKey(v.id),meta+` [data-caption-id="${v.id}"]`]))};}
