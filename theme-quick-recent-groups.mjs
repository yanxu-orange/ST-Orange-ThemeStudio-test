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
function isVisible(card){return !card.hidden;} // Native .hidden only represents the ungrouped collapse limit.
function titleOf(card){return card.querySelector('.characterName')?.textContent?.trim() || card.querySelector('.avatar img')?.alt || '聊天';}
const pad=n=>String(n).padStart(2,'0');
const chatTitle=card=>card.querySelector('.chatName>span:last-child')?.textContent?.trim()||card.getAttribute('data-file')||'';
const chatDate=card=>card.querySelector('.chatDate')?.textContent?.trim()||'';
export function parseRecentTimestamp(raw,moment){
    const parsed=moment?.(raw,'LL LT',true);if(parsed?.isValid())return parsed.valueOf();
    const zh=String(raw).match(/^(\d{4})年(\d{1,2})月(\d{1,2})日\s*(上午|下午|凌晨|中午|晚上|早上)?\s*(\d{1,2})[:：](\d{2})/);
    if(zh){let h=Number(zh[5]);if(['下午','晚上','中午'].includes(zh[4])&&h<12)h+=12;if(['上午','凌晨','早上'].includes(zh[4])&&h===12)h=0;return new Date(+zh[1],+zh[2]-1,+zh[3],h,+zh[6]).getTime();}
    return Date.parse(raw);
}
function latestCard(cards,doc){
    const time=c=>parseRecentTimestamp(c.querySelector('.chatDate')?.title||'',doc.defaultView.moment);
    const dated=cards.map(c=>[c,time(c)]).filter(([,t])=>Number.isFinite(t));
    return dated.length===cards.length&&dated.length?dated.reduce((a,b)=>a[1]>=b[1]?a:b)[0]:cards.find(c=>!c.querySelector('.recentChatPinned'))||cards[0];
}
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
        for(const el of s.decorations||[])el.remove();
        s.groups=[];s.decorations=[];s.expand=null;
    }
    function cleanup(s){
        if(!s)return;
        restore(s);

        delete s.root.dataset.jhRecentReady;delete s.root.dataset.jhRecentLayout;delete s.root.dataset.jhRecentGrouped;
    }
    function group(s){
        restore(s);
        if(!prefs.grouped)return;
        const recordsMap=groupNativeRecords(s.cards.filter(isVisible));
        if(!recordsMap.size)return;
        const addDecoration=el=>{s.list.insertBefore(el,s.anchor?.parentNode===s.list?s.anchor:null);s.decorations.push(el);return el;};
        const countLine=create(doc,'div','jh-recent-count');
        countLine.append(create(doc,'span','',pad(recordsMap.size)+' 角色 / '+pad(s.cards.filter(isVisible).length)+' 会话'),create(doc,'span','','RECENT / '+pad(s.cards.filter(isVisible).length)));
        addDecoration(countLine);
        const latest=latestCard(s.cards.filter(isVisible),doc);
        if(latest){
            const feature=create(doc,'section','jh-latest-letter');
            const mast=create(doc,'div','jh-latest-mast');mast.append(create(doc,'span','','最新会话 / 01'),create(doc,'time','jh-latest-date',chatDate(latest)));
            const open=create(doc,'button','jh-latest-open');open.type='button';open.addEventListener('click',()=>latest.click());
            const avatar=safeAvatar(doc,latest);if(avatar)open.append(avatar);
            const text=create(doc,'span','jh-latest-info');
            text.append(create(doc,'strong','jh-latest-name',titleOf(latest)),create(doc,'span','jh-latest-chat',chatTitle(latest)),create(doc,'span','jh-latest-summary',latest.querySelector('.chatMessage')?.textContent?.trim()||''));
            open.append(text);
            const actions=create(doc,'div','jh-latest-actions chatActions');
            const stats=create(doc,'span','jh-latest-stats',[latest.querySelector('.counterBlock small')?.textContent?.trim(),latest.querySelector('.fileSize')?.textContent?.trim()].filter(Boolean).join(' · '));
            actions.append(stats);
            for(const selector of ['.pinChat','.renameChat','.deleteChat']){
                const native=latest.querySelector(selector);if(!native)continue;
                const b=create(doc,'button','jh-latest-action '+selector.slice(1)+(native.classList.contains('active')?' active':''));b.type='button';b.title=native.title;b.setAttribute('aria-label',native.title);if(native.querySelector('i'))b.append(native.querySelector('i').cloneNode(true));b.addEventListener('click',()=>native.click());actions.append(b);
            }
            feature.append(mast,open,actions);addDecoration(feature);
        }
        const heading=create(doc,'div','jh-recent-index-heading');heading.append(create(doc,'strong','','角色目录'),create(doc,'small','','CORRESPONDENTS / INDEX'));addDecoration(heading);
        let i=0;
        for(const [key,cards] of recordsMap) {
            const section=create(doc,'section','jh-recent-role-group');
            const head=create(doc,'button','jh-recent-role-head');head.type='button';
            const first=latestCard(cards,doc),imgs=safeAvatar(doc,first);
            if(imgs)head.append(imgs);
            const copy=create(doc,'span','jh-recent-role-copy');
            copy.append(create(doc,'small','jh-recent-role-overline','INDEX / '+pad(++i)),create(doc,'strong','jh-recent-role-name',titleOf(first)),create(doc,'span','jh-recent-role-detail','最近：'+chatTitle(first)+' · '+chatDate(first)));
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
                if(on)openGroups.add(key);else openGroups.delete(key);updateExpand(s);
            };
            setOpen(openGroups.has(key));
            head.addEventListener('click',()=>setOpen(head.getAttribute('aria-expanded')!=='true'));
            section.append(head,records);
            s.list.insertBefore(section,s.anchor?.parentNode===s.list?s.anchor:null);
            for(const card of cards)records.append(card); // same element and native event handlers
            s.groups.push({section,head,num,cards,records,setOpen});
        }
        const expand=create(doc,'button','jh-recent-expand-all');expand.type='button';s.expand=expand;
        expand.addEventListener('click',()=>{const open=!s.groups.every(g=>!g.records.hidden);for(const g of s.groups)g.setOpen(open);updateExpand(s);});
        addDecoration(expand);updateExpand(s);
    }
    function updateExpand(s){if(!s.expand)return;const all=s.groups.length>0&&s.groups.every(g=>!g.records.hidden);s.expand.textContent=all?'收起全部角色':'展开全部角色';s.expand.setAttribute('aria-expanded',String(all));}
    function updateControls(s){
        s.root.dataset.jhRecentLayout=prefs.layout;
        s.root.dataset.jhRecentGrouped=String(prefs.grouped);
    }
    function refresh(s){
        for(const g of s.groups){
            const total=g.cards.length,visible=g.cards.filter(isVisible).length;
            if(g.num.textContent!==pad(visible))g.num.textContent=pad(visible);
            g.num.title=visible===total?String(total):visible+' / '+total;
            g.head.setAttribute('aria-label',titleOf(g.cards[0])+'，'+visible+' 条可见聊天');
            g.section.hidden=visible===0;
        }

    }
    function bind(root,list){
        const cards=[...list.querySelectorAll(':scope > .recentChat')];
        const s={root,list,cards,groups:[],decorations:[],expand:null,anchor:list.querySelector(':scope > .showMoreChats'),};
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
