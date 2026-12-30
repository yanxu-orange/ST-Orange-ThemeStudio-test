import {autoInk,blendInk,inkLuminance} from './auto-ink.mjs';
import {resolveSendMaterial} from './glass-material.mjs';
import {TAVERN_PAGES} from './tavern-page-roots.mjs';
import {RECENT_CHAT_CARD} from './shared-panel.mjs';
import {CARD_SURFACE} from './card-appearance.mjs';
import {SEND_FRAME} from './send-frame.mjs';
import {TOPBAR_HOLDER} from './topbar-appearance.mjs';
import {pageAppearanceValue} from './page-appearance.mjs';

// Native foreground defaults can be white even on a white sheet. Limit these
// defaults to the sheet, below explicit lettering, icon and control styles.
export function paperInkCss(scope,values){
  const groups=new Map(),rules=[];
  const add=(selector,decl)=>{
    if(!groups.has(decl))groups.set(decl,[]);
    groups.get(decl).push(scope+' '+selector);
  };
  function on(target,local,back){
    const p=resolveSendMaterial(local,values.sharedGlass);
    if(p?.type!=='paper'||p.opacity<60)return;
    const fill=blendInk(p.color,back??(values.baseTone==='light'?'#ffffff':'#171717'),p.opacity/100);
    const color=autoInk(fill,values.sharedText?.inkReference);
    const light=inkLuminance(fill)>.179;
    const ink='color:'+color+';text-shadow:none';
    add(target,ink+';--SmartThemeBodyColor:'+color+';--SmartThemeShadowColor:transparent;--shadowWidth:0;'+
      '--SmartThemeEmColor:'+autoInk(fill,'','muted')+';--SmartThemeQuoteColor:'+autoInk(fill,'','accent'));
    return {ink,light,color};
  }
  const chat=values.chatWallpaper?.mode==='solid'?values.chatWallpaper.color:undefined;
  const card=on(CARD_SURFACE,values.cardAppearance?.material,chat);
  if(card && !values.bodyPanel?.enabled && !values.body && !values.messageGrid)
    add(CARD_SURFACE+' > .mes_block .mes_text',card.ink);
  if(card)add(CARD_SURFACE+' .mes_buttons > :is(.mes_edit,.extraMesButtonsHint):not(:hover,.disabled)','filter:none;opacity:.78;'+card.ink);
  const recent=on(RECENT_CHAT_CARD+':not(:hover)',values.homeRecentMaterial,chat);
  if(recent)add(RECENT_CHAT_CARD+' .chatActions button:not(:hover)',
    recent.ink+';background-color:'+(recent.light?'rgba(255,255,255,.72)':'rgba(0,0,0,.30)'));
  const bar=values.topbarIsland?.enabled?values.topbarIsland.appearance:values.topbarAppearance;
  const toggle=TOPBAR_HOLDER+' > .drawer > .drawer-toggle';
  const top=on(toggle,bar?.material);
  if(top){
    add(toggle+' > .drawer-icon',top.ink+';filter:none');
    add(toggle+' > .drawer-icon:not(:hover,.openIcon,.disabled,[aria-disabled=true])','opacity:.86');
  }
  const send=on(SEND_FRAME,values.sendMaterial);
  if(send){
    if(!values.composer?.background?.enabled && !values.composer?.color){
      add(SEND_FRAME+' #send_textarea',send.ink);
      add(SEND_FRAME+' #send_textarea::placeholder',send.ink+';opacity:1');
    }
    add(SEND_FRAME+' :is(#leftSendForm,#rightSendForm) > :is(#options_button,#extensionsMenuButton,#send_but)',send.ink+';filter:none');
  }
  for(const [id,{root}] of Object.entries(TAVERN_PAGES)){
    const page=values.pageSurfaces?.pages[id];
    if(page?.image?.mode==='image')continue;
    const ink=on(root,page?.material);
    if(!ink)continue;
    if(ink.light){
      // Native title gradients and destructive actions need different foregrounds.
      const titles=id==='settings'?'.standoutHeader,h4':id==='extensions'?'.standoutHeader,.inline-drawer-toggle.inline-drawer-header':'.standoutHeader';
      add(root+' :is('+titles+')','--black70a:rgba(47,62,92,.11);--grey30a:rgba(65,75,98,.065);filter:none');
      if(!values.sharedDeleteButtons?.background)
        add(root+' :is(.red_button,.redWarningBG)','color:#fff;--SmartThemeBodyColor:#fff;text-shadow:none');
    }
    if(id==='characters'){
      add(root+' .tags.tags_inline','opacity:1');
      // Coloured native tags have their own dark surface. Keep author-set ink.
      add(root+' .tags_inline .tag[style*="background-color"]','--SmartThemeBodyColor:#fff');
    }
    if(id==='backgrounds'){
      add(root+' :is(#bg-header-fixed,#bg_tabs,#bg_tabs .bg_tab_panel)','background:transparent!important;'+ink.ink);
      add(root+' #bg_tabs .bg_tab_button',ink.ink+';--SmartThemeBlurTintColor:'+(ink.light?'#ffffffaa':'#10182088'));
      add(root+' #bg_tabs .bg_tab_button a','color:inherit');
      add(root+' .bg_example .BGSampleTitle','color:#fff;--SmartThemeBodyColor:#fff');
    }
    const bg=ink.light?'rgba(255,255,255,.65)':'rgba(0,0,0,.32)';
    if(!pageAppearanceValue(values,id,'fields')?.background){
      add(root+' :where(select,.text_pole,.select2-selection)',ink.ink+';background-color:'+bg);
      add(root+' :is(.text_pole,textarea)::placeholder','opacity:1');
    }
    if(!pageAppearanceValue(values,id,'buttons')?.background)
      add(root+' .menu_button:not(:hover,.red_button,.redWarningBG,.active,.disabled,.danger,[aria-pressed=true])',ink.ink+';background-color:'+bg);
  }
  for(const [decl,selectors] of groups)rules.push(selectors.join(',')+'{'+decl+'}');
  return rules.join('\n');
}
