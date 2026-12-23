// Restrict the checkerboard to the actual image footprint, excluding object-fit gutters.
export function previewThumbnail(img,card){
  const view=img.ownerDocument.defaultView;
  function fit(){
    const w=img.naturalWidth,h=img.naturalHeight;
    if(!w||!h||!img.clientWidth||!img.clientHeight)return;
    const scale=Math.min(img.clientWidth/w,img.clientHeight/h);
    const dx=Math.max(0,(img.clientWidth-w*scale)/2),dy=Math.max(0,(img.clientHeight-h*scale)/2);
    img.style.clipPath='inset('+dy+'px '+dx+'px round 3px)';
    img.style.background='repeating-conic-gradient(#e1e5ed 0 25%,#fff 0 50%) 0 0 / 12px 12px';
  }
  let noted=false;
  function describe(){
    if(noted||!img.naturalWidth)return;
    noted=true;
    const w=img.naturalWidth,h=img.naturalHeight;
    let detail=w+' × '+h+' px';
    // Never fetch a second copy or retry a cross-origin URL just to inspect transparency.
    if(w*h<=1048576&&/^data:image\/png/i.test(img.src)){
      const c=img.ownerDocument.createElement('canvas');
      try{
        c.width=w;c.height=h;
        const ctx=c.getContext('2d');
        ctx.drawImage(img,0,0);
        const rgba=ctx.getImageData(0,0,w,h).data;
        let alpha=false;
        for(let i=3;i<rgba.length;i+=4)if(rgba[i]!==255){alpha=true;break}
        detail+=alpha?' · 含透明区域':' · 当前画面不透明';
      }catch{}finally{c.width=c.height=0}
    }
    card.title=detail;
    card.setAttribute('aria-description',detail);
  }
  card.addEventListener('pointerenter',describe);
  card.addEventListener('focusin',describe);
  function loaded(){
    card.title=img.naturalWidth+' × '+img.naturalHeight+' px';
    fit();
    if(view.ResizeObserver)new view.ResizeObserver(fit).observe(img);
  }
  if(img.complete&&img.naturalWidth)loaded();
  else img.addEventListener('load',loaded,{once:true});
  img.addEventListener('error',()=>{card.title='预览加载失败';img.alt='加载失败'},{once:true});
}
