const cardMark='data-huijing-avatar-spill-card',bodyMark='data-huijing-avatar-spill-body';
const paneAttr='data-huijing-avatar-spill-window';
export const avatarSpillCss=
  '['+cardMark+'],['+bodyMark+']{isolation:isolate}'+
  '['+bodyMark+']{position:relative}'+
  '['+paneAttr+']{position:absolute;isolation:isolate;overflow:hidden;z-index:-1;pointer-events:none!important}'+
  '['+paneAttr+']>[data-huijing-avatar-spill-plane]{position:absolute;pointer-events:none!important;overflow:visible}'+
  '['+paneAttr+'] img{position:absolute;display:block;max-width:none;max-height:none;margin:0;padding:0;border:0;box-shadow:none;pointer-events:none!important}'+
  '.mes.selected ['+paneAttr+']{display:none!important}';

const box=(left,top,right,bottom)=>({x:left,y:top,left,top,right,bottom,width:right-left,height:bottom-top});
const px=n=>n+'px';
const padBox=(element,rect,scale)=>box(rect.left+element.clientLeft*scale,rect.top+element.clientTop*scale,
  rect.left+(element.clientLeft+element.clientWidth)*scale,rect.top+(element.clientTop+element.clientHeight)*scale);
const contains=(r,x,y)=>r&&x>=r.left&&x<r.right&&y>=r.top&&y<r.bottom;
const instance=(doc,role)=>{
  const pane=doc.createElement('span'),plane=doc.createElement('span');
  pane.setAttribute(paneAttr,role);
  pane.setAttribute('aria-hidden','true');
  plane.dataset.huijingAvatarSpillPlane='';
  pane.append(plane);
  return {pane,plane,images:new Map()};
};

export function avatarSpillBody(card) {
  return card.querySelector(':scope > .mes_block > .mes_text');
}
export function createAvatarSpillPaint(document,artwork) {
  function clear(entry){
    const spill=entry.spill;
    if(!spill)return;
    for(const {pane} of Object.values(spill.windows))pane.remove();
    spill.card.removeAttribute(cardMark);
    spill.body.removeAttribute(bodyMark);
    entry.spill=null;
  }
  function region(geometry){
    const {x,y,width,height,zoom}=geometry;
    return box(x,y,x+width*zoom,y+height*zoom);
  }
  function update(card,entry,geometry,layers,assets,used){
    const body=avatarSpillBody(card);
    const enabled=layers.filter(layer=>layer.kind==='image'&&layer.extendToBody===true);
    if(!enabled.length||!body?.getClientRects().length){clear(entry);return;}
    if(entry.spill?.body!==body)clear(entry);
    const spill=entry.spill??={card,body,windows:{}};
    const clip=region(geometry),zoom=geometry.zoom;
    const bodyRect=padBox(body,body.getBoundingClientRect(),zoom);
    const bodyVisual=body.getBoundingClientRect();
    card.setAttribute(cardMark,'');body.setAttribute(bodyMark,'');
    // For a narrow L-shaped header, the inner notch boundary is the heading
    // bottom wherever the body occupies that side of the portrait.
    const top=geometry.notch&&bodyRect.left>=clip.left+geometry.notch.x*zoom-.6?
      clip.top+geometry.notch.y*zoom:clip.bottom;
    const left=Math.max(clip.left,bodyRect.left),right=Math.min(clip.right,bodyRect.right);
    const windows={
      body:{host:body,cb:bodyRect,clip:box(left,Math.max(top,bodyRect.top),right,bodyRect.bottom)},
      chain:{host:card,cb:padBox(card,card.getBoundingClientRect(),zoom),clip:box(left,top,right,bodyVisual.top)},
    };
    for(const [key,{host,cb,clip:area}] of Object.entries(windows)){
      if(area.width<=0||area.height<=0){
        spill.windows[key]?.pane.remove();delete spill.windows[key];continue;
      }
      const win=spill.windows[key]??=instance(document,key);
      if(win.pane.parentNode!==host)host.prepend(win.pane);
      Object.assign(win.pane.style,{
        left:px((area.left-cb.left)/zoom),top:px((area.top-cb.top)/zoom),
        width:px(area.width/zoom),height:px(area.height/zoom),
      });
      Object.assign(win.plane.style,{
        left:px((clip.left-area.left)/zoom),top:px((clip.top-area.top)/zoom),
        width:px(geometry.width),height:px(geometry.height),
      });
      artwork.paint(win.plane,win.images,enabled,assets,used);
      for(const layer of enabled) {
        const node=win.images.get(layer.id),original=entry.images.get(layer.id);
        if(node)node.style.zIndex=original?.style.zIndex??'auto';
      }
    }
  }
  return {
    clear,update,
    pick(entry,event){
      // Keep links, reasoning titles and controls working; the reasoning strip
      // is paint-only. The avatar and its body continuation share one model id.
      const win=entry.spill?.windows.body;
      if(!win||!contains(win.pane.getBoundingClientRect(),event.clientX,event.clientY))return null;
      for(const layer of [...entry.layers].reverse()){
        const drawn=win.images.get(layer.id);
        if(drawn&&artwork.paintedAt(drawn,layer,event))return layer.id;
      }
      return null;
    },
    bounds(entry,node){
      const win=entry.spill?.windows.body,extension=win?.images.get(node.dataset.huijingArtLayer);
      if(!extension)return null;
      const c=win.pane.getBoundingClientRect(),r=extension.getBoundingClientRect();
      const area=box(Math.max(c.left,r.left),Math.max(c.top,r.top),Math.min(c.right,r.right),Math.min(c.bottom,r.bottom));
      return area.width>0&&area.height>0?area:null;
    },
  };
}
