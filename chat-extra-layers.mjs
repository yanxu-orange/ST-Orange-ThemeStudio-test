import {ART_LIMIT} from './send-art-model.mjs';
import {CHAT_CARD} from './chat-layout.mjs';
import {SEND_FRAME} from './send-frame.mjs';

export const chatCount=key=>'--huijing-extra-'+key;
const keys=['cardArt-ai','cardArt-user','reasoningArt-ai','reasoningArt-user','sendArt'];
const stack='data-huijing-art-stack',plane='data-huijing-art-plane';
const thought=':scope > .mes_block > details.mes_reasoning_details > .mes_reasoning';

// A theme can request only bounded numbers of decorative elements. Selectors,
// markup, text, event handlers and resource URLs never come from this manifest.
export function readChatExtras(roots){
  const counts={};
  for(const key of keys){
    const value=roots.get(chatCount(key));
    if(/^[1-9]\d?$/.test(value)&&Number(value)<=ART_LIMIT)counts[key]=Number(value);
  }
  return Object.keys(counts).length?counts:undefined;
}

export function createChatExtras(document){
  let current,observer;
  const mounted=new Map();
  function clear(host){
    mounted.get(host)?.remove();
    mounted.delete(host);
  }
  function set(host,key){
    const count=current?.[key];
    const old=mounted.get(host);
    if(count&&old?.getAttribute(stack)===key&&old.childElementCount===count){
      if(old.parentNode===host)return;
      // Streaming replaces the reasoning body's HTML repeatedly. Reuse the
      // existing group instead of allocating all of its layers on every token.
      if(!old.parentNode&&!host.querySelector(':scope > span['+stack+']')){
        host.append(old);
        return;
      }
    }
    clear(host);
    // Tavern may clone a rendered message when switching or restoring chats.
    for(const copy of host.querySelectorAll(':scope > span['+stack+'][aria-hidden="true"]'))copy.remove();
    if(!count)return;
    const group=document.createElement('span');
    group.setAttribute(stack,key);
    group.setAttribute('aria-hidden','true');
    group.style.pointerEvents='none';
    for(let i=0;i<count;i++){
      const item=document.createElement('span');
      item.setAttribute(plane,String(i));
      group.append(item);
    }
    host.append(group);
    mounted.set(host,group);
  }
  function syncMessage(row){
    const user=row.getAttribute('is_user');
    const role=row.matches(CHAT_CARD)&&(user==='true'?'user':user==='false'?'ai':null);
    set(row,role&&'cardArt-'+role);
    const body=row.querySelector(thought);
    if(!body)return;
    const details=body.parentElement;
    const ready=details.open&&(details.dataset.hasContent==='true'||
      (!details.hasAttribute('data-has-content')&&details.dataset.state==='done'&&
       [...body.childNodes].some(child=>child!==mounted.get(body)&&!child.hasAttribute?.(stack))));
    set(body,ready&&role&&'reasoningArt-'+role);
  }
  function bind(){
    observer.disconnect();
    const shell=document.getElementById('sheld');
    const chat=keys.some(key=>key!=='sendArt'&&current[key])&&document.querySelector('#sheld > #chat');
    const form=current.sendArt&&document.querySelector(SEND_FRAME);
    // Observe only structural parents plus the chat. Do not walk every message
    // for each streamed token or each change elsewhere on the Tavern page.
    for(const parent of [document.body,shell,current.sendArt&&document.getElementById('form_sheld'),form]){
      if(parent)observer.observe(parent,{childList:true,subtree:parent===form});
    }
    if(form)set(form,'sendArt');
    if(chat){
      observer.observe(chat,{childList:true,subtree:true,attributeFilter:[
        'mesid','is_user','is_system','data-system','type','class','hidden','open','data-state','data-has-content',
      ]});
      for(const row of chat.children)if(row.matches('.mes'))syncMessage(row);
    }
    observer.takeRecords();
  }
  function changes(records){
    const rows=new Set();
    let rebind=false,prune=false;
    for(const {target,addedNodes,removedNodes,type} of records){
      if(target===document.body||target.id==='sheld'||target.id==='form_sheld'){
        if([...addedNodes,...removedNodes].some(n=>['sheld','chat','form_sheld','send_form'].includes(n.id)))
          rebind=true;
      }else if(target.id==='send_form'||target.parentElement?.id==='send_form'&&target.hasAttribute(stack)){
        if(current.sendArt)set(target.id==='send_form'?target:target.parentElement,'sendArt');
      }else if(target.id==='chat'){
        for(const n of addedNodes)if(n.matches?.('.mes'))rows.add(n);
        if(removedNodes.length)prune=true;
      }else if(target.parentElement?.id==='chat'||target.matches('.mes_block,details.mes_reasoning_details,.mes_reasoning,['+stack+']')){
        const row=target.closest('#chat > .mes');
        if(row)rows.add(row);
        if(type==='childList'&&removedNodes.length&&!target.matches('.mes_reasoning'))prune=true;
      }
    }
    if(rebind||prune)for(const host of mounted.keys())if(!host.isConnected)clear(host);
    if(rebind)return bind();
    for(const row of rows)if(row.isConnected)syncMessage(row);
    observer.takeRecords();
  }
  return extras=>{
    if(current===extras)return;
    observer?.disconnect();
    for(const host of mounted.keys())clear(host);
    current=extras;
    if(!current)return;
    observer??=new document.defaultView.MutationObserver(changes);
    bind();
  };
}
