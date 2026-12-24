// Runtime grouping preserves native records and their event listeners.
// Reuse existing native recentChat nodes, their listeners and the native selection.
// No new fetch, no new chat records, no changes to original user data.

const defaults={grouped:false,layout:'list'};
const seen=new WeakMap();
export function stableRoleKey(card,index=0) {
    const group=card.getAttribute('data-group');
    const avatar=card.getAttribute('data-avatar');
    return group ? 'group:'+group : avatar ? 'avatar:'+avatar : 'unknown:'+index;
}
export function groupNativeRecords(cards) {
    const map=new Map();
    cards.forEach((card,i)=>{
        const key=stableRoleKey(card,i);
        if(!map.has(key))map.set(key,[]);
        map.get(key).push(card);
    });
    return map;
}
const labels={list:'列表',cards:'独立卡片',pair:'双列',auto:'自适应'};
function create(doc,tag,cls,text){
    const el=doc.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;
}
function isVisible(card){return !card.classList.contains('hidden')&&!card.hidden;}
function titleOf(card){return card.querySelector('.characterName')?.textContent?.trim() || card.querySelector('.avatar img')?.alt || '聊天';}
function safeAvatar(doc,card){
    const avatar=card.querySelector('.avatar');
    if(!avatar)return null;
    // Preserve actual single/group image URLs, do not clone menu/event nodes.
    const wrap=create(doc,'span','jh-recent-role-avatar');
    const imgs=avatar.querySelectorAll('img');
    for(const img of imgs){
        const copy=create(doc,'img');copy.src=img.currentSrc||img.src;copy.alt='';copy.loading='lazy';wrap.append(copy);
    }
    if(imgs.length>1)wrap.classList.add('jh-recent-group-avatar');
    return imgs.length?wrap:null;
}
export function installRecentRoleGroups(doc=document){
    if(seen.has(doc))return seen.get(doc);
    const win=doc.defaultView;
    let prefs={...defaults}, state=null, queued=false, stopped=false, serial=0;
    const openGroups=new Set();
    let active=false;const enabled=()=>active;
    function restore(s){
        if(!s)return;
        for(const card of s.cards) {
            if(card.isConnected && s.list.isConnected && s.list.contains(card))s.list.insertBefore(card,s.anchor?.parentNode===s.list?s.anchor:null);
        }
        for(const g of s.groups)g.section.remove();
        s.groups=[];
    }
    function cleanup(s){
        if(!s)return;
        restore(s);

        delete s.root.dataset.jhRecentReady;delete s.root.dataset.jhRecentLayout;delete s.root.dataset.jhRecentGrouped;
    }
    function group(s){
        restore(s);
        if(!prefs.grouped)return;
        for(const [key,cards] of groupNativeRecords(s.cards)) {
            const section=create(doc,'section','jh-recent-role-group');
            const head=create(doc,'button','jh-recent-role-head');head.type='button';
            const first=cards[0],imgs=safeAvatar(doc,first);
            if(imgs)head.append(imgs);
            const copy=create(doc,'span','jh-recent-role-copy');
            copy.append(create(doc,'small','jh-recent-role-overline','CORRESPONDENCE'),create(doc,'strong','jh-recent-role-name',titleOf(first)));
            head.append(copy);
            const count=create(doc,'span','jh-recent-role-count');
            const num=create(doc,'b','jh-recent-role-count-number','0');
            const lbl=create(doc,'small','','CHATS');
            count.append(num,lbl);head.append(count);
            const records=create(doc,'div','jh-recent-records');
            records.id='jh-recent-role-'+(++serial);
            head.setAttribute('aria-controls',records.id);
            const setOpen=(on)=>{
                head.setAttribute('aria-expanded',String(on));
                records.hidden=!on;
                if(on)openGroups.add(key);else openGroups.delete(key);
            };
            setOpen(openGroups.has(key));
            head.addEventListener('click',()=>setOpen(head.getAttribute('aria-expanded')!=='true'));
            section.append(head,records);
            s.list.insertBefore(section,s.anchor?.parentNode===s.list?s.anchor:null);
            for(const card of cards)records.append(card); // same element and native event handlers
            s.groups.push({section,head,num,cards,records});
        }
    }
    function updateControls(s){
        s.root.dataset.jhRecentLayout=prefs.layout;
        s.root.dataset.jhRecentGrouped=String(prefs.grouped);
    }
    function refresh(s){
        for(const g of s.groups){
            const total=g.cards.length,visible=g.cards.filter(isVisible).length;
            if(g.num.textContent!==String(visible))g.num.textContent=String(visible);
            g.num.title=visible===total?String(total):visible+' / '+total;
            g.head.setAttribute('aria-label',titleOf(g.cards[0])+'，'+visible+' 条可见聊天');
            g.section.hidden=visible===0;
        }

    }
    function bind(root,list){
        const cards=[...list.querySelectorAll(':scope > .recentChat')];
        const s={root,list,cards,groups:[],anchor:list.querySelector(':scope > .showMoreChats'),};
        root.dataset.jhRecentReady='true';

        group(s);
        updateControls(s);
        refresh(s);
        return s;
    }
    function reconcile(){
        if(stopped)return;
        const root=doc.querySelector('#chat > .welcomePanel');
        const list=root?.querySelector('.welcomeRecent .recentChatList');
        if(!enabled()||!root||!list){
            if(state)cleanup(state);state=null;return;
        }
        if(!state||state.root!==root||state.list!==list){
            if(state)cleanup(state);
            state=bind(root,list);
        }else{
            const domCards=[...list.querySelectorAll('.recentChat')];
            const changed=domCards.length!==state.cards.length||domCards.some(c=>!state.cards.includes(c));
            if(changed){
                cleanup(state);
                state=bind(root,list);
            }
            refresh(state);
        }
    }
    function schedule(){
        if(queued||stopped)return;queued=true;
        win.requestAnimationFrame(()=>{queued=false;reconcile();});
    }
    const chat=doc.getElementById('chat');
    if(!chat)return null;
    const observer=new win.MutationObserver(schedule);
    observer.observe(chat,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
    const headObserver=new win.MutationObserver(schedule);
    headObserver.observe(doc.head,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['disabled','media']});
    win.addEventListener('resize',schedule);
    const themeObserver=new win.MutationObserver(schedule);
    themeObserver.observe(doc.documentElement,{attributes:true,attributeFilter:['style','class']});
    const api={
        apply(value){const was=active;active=!!value;const next=value??defaults;
            const changed=prefs.grouped!==next.grouped||prefs.layout!==next.layout;
            prefs={...next};if(!active){cleanup(state);state=null;openGroups.clear();return;}
            if(state&&changed){group(state);updateControls(state);refresh(state);}else if(!was||!state)schedule();},
        destroy(){stopped=true;win.removeEventListener('resize',schedule);observer.disconnect();headObserver.disconnect();themeObserver.disconnect();cleanup(state);state=null;seen.delete(doc);}
    };
    seen.set(doc,api);schedule();return api;
}
