import {bodySideAnchorOffset,bodySideBorder,bodySideInset,sideAsset} from './body-side-ornament.mjs';
import {validImageUrl} from './image-sources.mjs';

export function createLinkedSidePaint(document) {
  const view=document.defaultView,rails=new Map(),sides=['left','right'];
  const target='#chat > .mes > .mes_block > .mes_text:not(:has(> #curEditTextarea))';
  const marker='data-huijing-linked-side';
  let current,frame;
  const resize=new view.ResizeObserver(queue);
  const mutation=new view.MutationObserver(records=>{
    if(records.some(({target})=>!target.closest?.('['+marker+']')))queue();
  });
  function queue(){
    if(frame===undefined)frame=view.requestAnimationFrame(()=>{frame=undefined;sync();});
  }
  function clear(rail){for(const node of rail.nodes.values())node.remove();}
  function sync(){
    const live=new Set(current?document.querySelectorAll(target):[]);
    for(const [body,rail] of rails)if(!live.has(body)){clear(rail);resize.unobserve(body);rails.delete(body);}
    if(!current)return;
    const {n,gap,links,insets,offsets,borders}=current;
    for(const body of live){
      if(!rails.has(body)){rails.set(body,{nodes:new Map()});resize.observe(body);}
      const rail=rails.get(body),count=Math.max(0,Math.floor((body.clientHeight-6+gap)/(n+gap)));
      for(const side of sides){
        const url=links[side];let list=rail.nodes.get(side);
        if(!url){if(list){list.remove();rail.nodes.delete(side);}continue;}
        if(!list||!list.isConnected){
          list=document.createElement('span');list.setAttribute(marker,side);list.setAttribute('aria-hidden','true');
          body.append(list);rail.nodes.set(side,list);
        }
        const fixed=offsets?.[side]!==undefined&&view.CSS.supports('anchor-scope','--huijing-body-side-rail');
        list.style.cssText='pointer-events:none;z-index:1;width:'+n+'px;display:flex;flex-direction:column;gap:'+gap+'px;'+(fixed?
          'position:fixed;position-anchor:--huijing-body-side-rail;position-visibility:anchors-visible;top:calc(anchor(top) + '+(3+borders.top)+'px);'+side+':'+bodySideAnchorOffset(side,insets[side]+borders[side]) :
          'position:absolute;top:3px;'+side+':'+insets[side]+'px');
        while(list.children.length>count)list.lastElementChild.remove();
        while(list.children.length<count){const img=document.createElement('img');img.alt='';img.loading='lazy';img.draggable=false;img.referrerPolicy='no-referrer';list.append(img);}
        for(const img of list.children){
          img.style.cssText='display:block;width:'+n+'px;height:'+n+'px;object-fit:contain;margin:0;padding:0;border:0;box-shadow:none;border-radius:0';
          if(img.getAttribute('src')!==url)img.src=url;
        }
      }
    }
  }
  return {render(model){
    const value=model?.bodySideOrnament;
    const links=value?Object.fromEntries(sides.map(side=>[side,sideAsset(value,side)?.image]).filter(([,url])=>validImageUrl(url))):{};
    if(Object.keys(links).length){
      if(!current)mutation.observe(document.body,{subtree:true,childList:true});
      current={links,n:value.size,gap:value.gap,offsets:value.offsets,borders:Object.fromEntries([...sides,'top'].map(side=>[side,bodySideBorder(model,side)])),insets:Object.fromEntries(sides.map(side=>[side,bodySideInset(model,value,side)]))};queue();
    }else if(current){current=null;mutation.disconnect();sync();}
  }};
}
