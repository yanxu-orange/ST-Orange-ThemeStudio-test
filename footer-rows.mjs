import {FOOTER_TEXT_LIMIT} from './footer-text.mjs';

export function createFooterRows(document) {
  const view=document.defaultView, mounted=new Map();
  const observer=new view.MutationObserver(records=>{
    for(const change of records){
      if(change.type==='attributes' ? change.target.parentElement?.id==='chat' :
        change.target.id==='chat'||change.target.id==='sheld'||change.target.parentElement?.id==='chat'||
        [...change.addedNodes,...change.removedNodes].some(node=>node.nodeType===1&&
          (node.id==='sheld'||node.id==='chat'||node.hasAttribute('data-huijing-footer-host')||node.querySelector('#chat')))){
        refresh();
        return;
      }
    }
  });
  function refresh(){
    observer.disconnect();
    const blocks=new Set(document.querySelectorAll('#chat > .mes > .mes_block'));
    for(const [block,host] of mounted)if(!blocks.has(block)||host.parentNode!==block){
      host.remove();
      mounted.delete(block);
    }
    for(const block of blocks){
      const count=Number(view.getComputedStyle(block).getPropertyValue('--huijing-footer-row-count'));
      const host=mounted.get(block);
      if(!Number.isInteger(count)||count<1||count>FOOTER_TEXT_LIMIT||block.querySelector(':scope > [data-huijing-footer-rich]')){
        host?.remove();
        mounted.delete(block);
        continue;
      }
      if(host?.children.length===count)continue;
      const fresh=document.createElement('div');
      fresh.dataset.huijingFooterHost='';
      fresh.setAttribute('aria-hidden','true');
      fresh.append(...Array.from({length:count},()=>document.createElement('span')));
      if(host)host.replaceWith(fresh);else block.append(fresh);
      mounted.set(block,fresh);
    }
    observer.observe(document.body,{subtree:true,childList:true,attributes:true,
      attributeFilter:['is_user','mesid','type','is_system','data-system','hidden','class']});
  }
  function clear(){
    observer.disconnect();
    for(const host of mounted.values())host.remove();
    mounted.clear();
  }
  return {refresh,clear};
}
