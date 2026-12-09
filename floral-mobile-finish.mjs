import {CHAT_CARD} from './chat-layout.mjs';
import {updateAvatarSource,releaseAvatarSource} from './avatar-source.mjs';
import {TAVERN_DRAWERS,TAVERN_WELCOME} from './tavern-page-roots.mjs';
import {PAGE_TITLES} from './shared-titles.mjs';

const localAsset = file=>'url('+JSON.stringify(new URL('./materials/builtin-works/images/reading/floral-reference/'+file+'.png',import.meta.url).href)+')';
// Original mobile print finishes. Opt-in on the mobile floral recipe only; all
// controls are the host or workbench's existing elements, not cloned buttons.
export function floralMobileFinishCss(scope,work,asset=localAsset,{portable=false}={}) {
  if (work.floralMobileFinish !== true) return '';
  const s={...work.sharedText}, p={...work.sharedPanel}, h={...work.sharedTitles}, b={...work.sharedButtons};
  const ink=s.color ?? '#583b3d', muted=s.muted ?? '#79505a', paper=p.background ?? '#fffaf5';
  const edge=p.borderColor ?? '#e9c5c7', blush=h.background ?? '#f9ede8', control=b.background ?? '#fff7f3';
  const radius=p.radius ?? 8, border=p.borderWidth ?? 1, titleRadius=h.radius ?? 5;
  const cn=scope+' '+TAVERN_WELCOME, drawers=TAVERN_DRAWERS.map(root=>scope+' '+root).join(',');
  const heading=TAVERN_DRAWERS.map(root=>scope+' '+root+' :is(.standoutHeader,.inline-drawer-header,.title_restorable):not([data-huijing-v2-page-head] *)').join(',');
  const titleBackgrounds=Object.values(PAGE_TITLES).flat().map(([box])=>scope+' '+box).join(',');
  const drawerControls=TAVERN_DRAWERS.map(root=>scope+' '+root+' :is(.menu_button,.bg_tab_button):not(.red_button,.redWarningBG,.delete_entry_button,:has(.fa-trash,.fa-skull))').join(',');
  const chat=scope+' #sheld > #chat', message=scope+' '+CHAT_CARD, line=message+' > .mes_block > .ch_name';
  const welcome=chat+' > .mes[type="assistant_message"]';
  const welcomePrompt=chat+' > .mes[type="welcome_prompt"]';
  const body=message+' > .mes_block > .mes_text:not(:has(> #curEditTextarea))';
  const buttons=[cn+' :is(.welcomeShortcuts > .menu_button,.chatActions > .menu_button,.showMoreChats,.welcomeHeaderTitle > .mes_button)',welcomePrompt+' .drawer-opener.menu_button'].join(',');
  const base=work.cardAppearance?.base?.color ?? '#fcfbfa';
  const bodyInk=portable ? 'var(--huijing-theme-body-ink,'+(work.body ?? '#583b3d')+')' : (work.body ?? '#583b3d');
  const portableDialogue=portable ? body+' :is(q,q :is(em,i,strong,b)):not(:is(blockquote *,pre *,code *,.mes_reasoning *)){color:var(--huijing-theme-dialogue-ink,'+bodyInk+')!important;text-shadow:none!important}' : '';
  const mobileBorder=work.cardAppearance?.border?.color ?? '#edc5c9';
  const wallpaper=work.chatWallpaper?.mode === 'solid' ? work.chatWallpaper.color : null;
  const statSelectors=portable?'':['floor','tokens','time'].map(id=>scope+' body '+CHAT_CARD+' > .mes_block > [data-huijing-v2-stats-row] [data-huijing-v2-stat="'+id+'"]::before{background-image:'+asset(id+'-mobile')+'!important}').join('\n');
  return `@media(max-width:979px){
${cn}{background:${paper}!important;color:${ink}!important;border:${border}px solid ${edge}!important;border-radius:${radius}px!important;box-shadow:none!important}
${cn} .recentChatList > .recentChat{background:${paper}!important;color:${ink}!important;border:${border}px solid ${edge}!important;border-radius:${radius}px!important;box-shadow:none!important;text-shadow:none!important}
${cn} :is(.chatName,.recentChatName,.recentChatsTitle,.welcomeHeaderVersionDisplay){color:${ink}!important;text-shadow:none!important}
${cn} :is(.chatDate,.chatStats,.chatMessage,.recentChatPinned){color:${muted}!important}
${cn} > .welcomeHeader{background:${blush}!important;border-radius:${titleRadius}px!important}
${cn} .welcomeHeaderVersionDisplay{font-size:calc(12px * var(--fontScale,1))!important;line-height:1.3!important;overflow-wrap:anywhere}
${buttons}{color:${b.color ?? ink}!important;background:${control}!important;border:${border}px solid ${b.borderColor ?? edge}!important;border-radius:${b.radius ?? 5}px!important;box-shadow:none!important;filter:none!important}
${drawers}{background-image:none!important;box-shadow:none!important}
${heading},${titleBackgrounds}{background-image:none!important;text-shadow:none!important}
${heading}{--SmartThemeBodyColor:${h.color ?? ink};border-color:${edge}!important}
${drawerControls}{background-image:none!important;text-shadow:none!important}
${scope} #Backgrounds :is(#bg-header-fixed,#bg_tabs,#bg_tabs .bg_tab_panel){background:${paper}!important;color:${ink}!important}
${scope} #Backgrounds #bg_tabs .bg_tab_button{background:${control}!important;color:${ink}!important;border-color:${edge}!important}
${scope} #Backgrounds #bg_tabs .bg_tab_button.ui-tabs-active{background:${blush}!important}
${wallpaper ? chat+'{background-color:'+wallpaper+'!important}' : ''}
${welcome}{color:${bodyInk}!important;background:${base}!important;border:1px solid ${mobileBorder}!important;border-radius:${work.cardAppearance?.radius ?? 10}px!important}
${welcome}{display:block!important;padding:3px!important}
${welcomePrompt}{color:${ink}!important;background:${base}!important;border:1px solid ${mobileBorder}!important;border-radius:8px!important}
${welcomePrompt} .mes_text{color:${ink}!important}
${welcome} > .mes_block::after{content:"";display:block;height:16px;background:${asset('divider-mobile-aligned')} center/100% 16px no-repeat}
${welcome} > .mesAvatarWrapper{display:block!important;position:relative;width:100%!important;height:221px!important;margin:0!important;overflow:hidden;border-radius:8px}
${welcome} > .mesAvatarWrapper > .avatar{position:static!important;width:100%!important;height:100%!important;max-width:none!important;margin:0!important}
${welcome} > .mesAvatarWrapper > .avatar > img{width:100%!important;height:100%!important;object-fit:cover!important;max-width:none!important;border-radius:0!important}
${welcome} > .mesAvatarWrapper::after{content:"";position:absolute;inset:0;background:${asset('frame')} center/100% 100% no-repeat;pointer-events:none}
${welcome} > .mes_block{padding:4px 8px!important}
${welcome} > .mes_block .ch_name{box-sizing:border-box;min-height:39px;padding-inline:50px 45px;background:${asset('book')} left center/42px auto no-repeat,${asset('quill')} right center/39px auto no-repeat}
${welcome} > .mes_block .name_text{color:#713640!important;font:700 18px/1.25 "Times New Roman",serif!important}
${welcome} > .mes_block .timestamp{color:${muted}!important;background:${blush}!important;border-radius:12px;padding:1px 5px;font-size:10px!important}
${welcome} > .mes_block > .mes_text{color:${bodyInk}!important;text-shadow:none!important;box-sizing:border-box;margin:3px 0 6px!important;padding:11px!important;background:#fffefd ${asset('body-book')} right bottom/21% auto no-repeat!important;border:1px solid #f8eae5;border-radius:8px}
${welcome} > .mes_block > .mes_text :is(em,q,strong){color:inherit!important}
${body},${body} :is(p,em,blockquote)${!portable ? ','+body+' q' : ''}{color:${bodyInk}!important;text-shadow:none!important}
${portableDialogue}
${!portable && work.bodyText?.font === 'source-han-serif-cn' ? body+'{font-family:"Times New Roman","Huijing2SourceHanSerif",serif!important}' : ''}
${work.bodyText?.weightMode !== 'custom' ? body+'{font-weight:400!important}' : ''}
${line} .timestamp{background-color:${blush}!important;border-radius:999px!important;padding:3px 13px 3px 18px!important;white-space:nowrap!important}
${message} > .mes_block > [data-huijing-v2-stats-row]{column-gap:8px!important}
${line} > .mes_buttons > :is(.mes_edit,.extraMesButtonsHint)[data-huijing-v2-message-art]{width:56px!important;height:24px!important;min-width:46px!important;opacity:1!important;box-shadow:none!important}
${line} > .mes_buttons > :is(.mes_edit,.extraMesButtonsHint)[data-huijing-v2-message-art][data-huijing-v2-message-shift] > [data-huijing-v2-message-label]{inline-size:100%!important;block-size:100%!important}
${statSelectors}
`+'}';
}

// Upgrade only portraits near the visible chat. On switch-off the original
// thumbnail is restored; missing originals retain the host's image.
export function createFloralFullPortraits(document) {
  const view=document.defaultView, records=new Map(), observed=new Set(), visible=new Set();
  const selector=CHAT_CARD+' > .mesAvatarWrapper > .avatar > img';
  let io, changes, chat;
  function apply(node) {
    if (!visible.has(node)) return;
    const record=updateAvatarSource(records.get(node),node,true,view.location.href);
    if (record) records.set(node,record);
    else records.delete(node);
  }
  function remove(node) {
    io?.unobserve(node); observed.delete(node);visible.delete(node);
    releaseAvatarSource(records.get(node));records.delete(node);
  }
  function scan() {
    for (const node of observed) if (!chat?.contains(node) || !node.matches(selector)) remove(node);
    for (const node of chat?.querySelectorAll(selector) ?? []) if (!observed.has(node)) {
      observed.add(node);
      io.observe(node);
    }
  }
  return enabled=>{
    if (!enabled) {
      changes?.disconnect();io?.disconnect();changes=io=null;chat=null;
      for (const node of observed) remove(node);
      return;
    }
    const root=document.querySelector('#chat');
    if (chat===root || !root || !view.IntersectionObserver) return;
    changes?.disconnect();io?.disconnect();
    for (const node of observed) remove(node);
    chat=root;
    io=new view.IntersectionObserver(items=>{
      for (const {target,isIntersecting} of items) {
        if (!observed.has(target)) continue;
        if (isIntersecting) { visible.add(target);apply(target); }
        else {visible.delete(target);releaseAvatarSource(records.get(target));records.delete(target);}
      }
    },{root,rootMargin:'180px'});
    changes=new view.MutationObserver(list=>{
      let rescan=false;
      for (const item of list) {
        if (item.attributeName === 'src' && observed.has(item.target)) apply(item.target);
        if (item.type === 'childList' && [...item.addedNodes,...item.removedNodes].some(n=>n.nodeType === 1 &&
          (n.matches('.mes,.mesAvatarWrapper,.avatar,.avatar>img') || n.querySelector('.mes,.mesAvatarWrapper,.avatar>img')))) rescan=true;
      }
      if (rescan) scan();
    });
    changes.observe(chat,{childList:true,subtree:true,attributes:true,attributeFilter:['src']});
    scan();
  };
}
