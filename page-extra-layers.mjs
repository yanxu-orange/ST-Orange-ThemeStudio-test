import {PAGE_HEAD_HOSTS,PAGE_HEAD_WORD_LIMIT} from './page-head-content.mjs';
import {ART_LIMIT} from './send-art-model.mjs';
import {orderedLayerRuns} from './theme-export-art-layer.mjs';

export const HEAD_SLOT='data-huijing-head-extra';
export const headCount=page=>'--huijing-extra-head-'+page;
export const pinnedCharacters='characters-pin';
const hosts={...PAGE_HEAD_HOSTS,[pinnedCharacters]:PAGE_HEAD_HOSTS.characters+' > #rm_PinAndTabs'};

export function pageHostSlots(root,page) {
  const pseudo=node=>[node+'::before',node+'::after'];
  if(page==='home')return [
    root+'::after',...pseudo(root+' > .welcomeHeader'),
    ...pseudo(root+' > .welcomeHeader > .recentChatsTitle'),
    ...pseudo(root+' > .welcomeHeader > .welcomeShortcuts'),
  ];
  if(page==='characters'){
    const tabs=root+(root===hosts.characters?' > #rm_PinAndTabs':'')+' > #right-nav-panel-tabs';
    return [root+(root===hosts.characters?'::after':'::before'),...pseudo(tabs),...pseudo(tabs+' > #rm_button_selected_ch')];
  }
  const blocks=':is(div,section,header,fieldset):not([hidden],.displayNone,[style*="display: none"],[style*="display:none"])';
  return [root+'::after',...[1,2,3].flatMap(i=>pseudo(root+' > :nth-child('+i+' of '+blocks+')'))];
}

export function extraPageRuns(page,layers){
  const visible=layers.filter(layer=>layer.visible!==false&&(layer.kind==='text'?layer.text.trim():layer.opacity>0));
  return orderedLayerRuns(visible).slice(pageHostSlots('',page).length);
}

// Only fixed native roots can receive decorative spans. The theme provides
// bounded counts, never DOM selectors, HTML, scripts or event handlers.
export function readPageExtras(roots){
  const extras=[];
  for(const [page,selector] of Object.entries(hosts)){
    const raw=roots.get(headCount(page));
    if(!raw||!/^\d+$/.test(raw))continue;
    const count=Number(raw);
    if(count>0&&count<=PAGE_HEAD_WORD_LIMIT+ART_LIMIT)extras.push({page,selector,count});
  }
  return extras.length?extras:undefined;
}

export function createPageExtras(document){
  let current,observer;
  const mounted=new Map();
  function sync(){
    for(const [key,nodes] of mounted)if(!nodes[0].isConnected || nodes.some(node=>!node.parentNode)){
      for(const node of nodes)node.remove();
      mounted.delete(key);
    }
    for(const item of current??[]){
      if(mounted.has(item))continue;
      const host=document.querySelector(item.selector);
      if(!host)continue;
      const nodes=[];
      for(let i=0;i<item.count;i++){
        const node=document.createElement('span');
        node.setAttribute(HEAD_SLOT,String(i));
        node.setAttribute('aria-hidden','true');
        node.style.display='contents';
        nodes.push(node);
      }
      host.append(...nodes);
      mounted.set(item,nodes);
    }
  }
  return extras=>{
    if(current===extras)return;
    observer?.disconnect();
    for(const nodes of mounted.values())for(const node of nodes)node.remove();
    mounted.clear();
    current=extras;
    if(!current)return;
    sync();
    // The welcome panel is replaced whenever the user enters/leaves chat.
    const chat=document.getElementById('chat');
    if(chat&&current.some(item=>item.page==='home')){
      observer??=new document.defaultView.MutationObserver(sync);
      observer.observe(chat,{childList:true});
    }
  };
}
