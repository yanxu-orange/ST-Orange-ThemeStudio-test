export function createFooterRows(document) {
  const window=document.defaultView, selector='.mes > .mes_block', hostSelector=':scope > [data-huijing-footer-host]';
  let chat,queued=false;
  const observer=new window.MutationObserver(records=>{
    if(records.some(r=>[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1 &&
      (n.matches('.mes,.mes_block')||n.querySelector(selector))))) schedule();
  });
  function refresh(){
    const next=document.getElementById('chat');
    if(next!==chat){observer.disconnect();chat=next;if(chat)observer.observe(chat,{childList:true,subtree:true});}
    for(const block of chat?.querySelectorAll(selector)??[]){
      const count=Number(window.getComputedStyle(block).getPropertyValue('--huijing-footer-row-count'));
      let host=block.querySelector(hostSelector);
      if(!Number.isInteger(count)||count<1||count>20){host?.remove();continue;}
      if(host?.children.length===count)continue;
      const fresh=document.createElement('div');fresh.dataset.huijingFooterHost='';
      fresh.setAttribute('aria-hidden','true');
      fresh.append(...Array.from({length:count},()=>document.createElement('span')));
      if(host)host.replaceWith(fresh);else block.append(fresh);
    }
  }
  function schedule(){if(queued)return;queued=true;window.queueMicrotask(()=>{queued=false;refresh();});}
  return {refresh};
}
