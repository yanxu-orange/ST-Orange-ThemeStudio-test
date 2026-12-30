import {directoryHighlight} from './directory-highlight.mjs';
import {TAVERN_DRAWERS,TAVERN_PAGES,pageObjectId} from './tavern-page-roots.mjs';
import {PAGE_TITLE_TEXT,pageTitleTextSelector,titleTextAt} from './shared-titles.mjs';
import {INPUT_SELECTOR} from './input-placeholder.mjs';
import {GEAR} from './tavern-paint.mjs';
import {REASONING_HEADER,REASONING_BODY} from './reasoning-style-paint.mjs';
import {REASONING_ACTION_ROW} from './reasoning-actions-paint.mjs';
import {REASONING_ART_NODE} from './reasoning-art-paint.mjs';
import {SWIPE_GROUP_TARGET,swipeButtonTargets,swipeCounterTargets} from './swipe-group-paint.mjs';
import {MESSAGE_BUTTON_TARGETS} from './message-buttons-paint.mjs';
import {statTargets} from './native-stats-paint.mjs';
import {STAT_ITEMS,parseNativeStat,statObjectId} from './native-stats.mjs';
import {BODY_TEXT} from './body-text.mjs';
import {SEND_BUTTON_TARGETS,SEND_TOOL_TARGET} from './send-tools.mjs';
import {SEND_FRAME} from './send-frame.mjs';
import {ART_SURFACE} from './send-art-paint.mjs';
import {CHAT_CARD} from './chat-layout.mjs';
import {FOOTER_TEXT_NODE,FOOTER_ART_NODE,FOOTER_ART_HIT_AREA} from './footer-text-paint.mjs';
import {CARD_ART_NODE} from './card-art-paint.mjs';
import {homeHeadObjects,worldEntryGroups} from './page-appearance-editor.mjs';
import {PRESET_ROW} from './preset-content-paint.mjs';
import {presetContentGroups} from './preset-content-editor.mjs';
import {PAGE_TOOLBAR_LABELS} from './page-toolbar-layout.mjs';
import {TOPBAR_ICONS,topIconObjectId,topbarIconGlyph} from './topbar-icons.mjs';
import {topbarAppearanceObject} from './topbar-appearance-editor.mjs';
import {ISLAND_ATTRIBUTE,ISLAND_BALL} from './topbar-island.mjs';
import {HOME_OBJECTS,HOME_BUTTONS} from './home-native.mjs';
import {RECENT_CHAT_CARD} from './shared-panel.mjs';
import {EXTRA_PAGE_BUTTONS,DELETE_THEME_BUTTON,SHARED_BUTTON_TARGET,SHARED_DELETE_TARGET,RECENT_BUTTON,RECENT_DELETE} from './shared-buttons.mjs';
import {pageControls,foldPages} from './drawer-controls.mjs';
import {SETTINGS_FOLD_ARROW} from './page-appearance.mjs';
import {SHARED_NATIVE_FIELD,SHARED_SELECT2_FIELD} from './shared-fields.mjs';
import {WORLD_ENTRY_CARD,WORLD_ENTRY_TITLE} from './world-entries-paint.mjs';
import {CHAT_WALLPAPER_TARGET} from './chat-wallpaper.mjs';
import {CHAT_AVATAR} from './chat-avatar.mjs';
import {AVATAR_ART_NODE,AVATAR_TEXT_NODE,AVATAR_STACK_MARK,AVATAR_STACK_DEPTH,AVATAR_STACK_RANK,visibleAvatarDecorBounds} from './avatar-decor-paint.mjs';
import {AVATAR_ATTACHED_NODE,visibleAvatarAttachment} from './avatar-attached-paint.mjs';
import {METADATA_TARGETS} from './chat-metadata.mjs';
import {OPERATION_APPEARANCE_TARGETS} from './operation-appearance.mjs';
import {GROUP_CAPTION,GROUP_CAPTION_TARGET} from './chat-metadata-paint.mjs';

const SELECT_TARGETS = {...OPERATION_APPEARANCE_TARGETS,gear:GEAR, body:BODY_TEXT, reasoning:REASONING_HEADER,reasoningBody:REASONING_BODY,reasoningActions:REASONING_ACTION_ROW,reasoningArt:REASONING_ART_NODE,
  input:INPUT_SELECTOR, composer:INPUT_SELECTOR, sendTools:SEND_TOOL_TARGET, sendFrame:SEND_FRAME,sendArt:SEND_FRAME+','+ART_SURFACE+'>img',
  cardLayout:CHAT_CARD,footerText:FOOTER_TEXT_NODE,footerArt:FOOTER_ART_NODE,cardArt:CARD_ART_NODE,swipeGroup:SWIPE_GROUP_TARGET,sharedTitles:PAGE_TITLE_TEXT,...SEND_BUTTON_TARGETS};
for (const [id,{selector}] of Object.entries(HOME_OBJECTS)) SELECT_TARGETS[id] = selector;
SELECT_TARGETS.music = '[data-huijing-player="demo"]:not([hidden])';
SELECT_TARGETS.homeRecentMaterial = RECENT_CHAT_CARD+':not(.hidden)';
SELECT_TARGETS.chatWallpaper = CHAT_WALLPAPER_TARGET;
SELECT_TARGETS.avatarArea = CHAT_CARD+' > .mes_block > .ch_name';
SELECT_TARGETS.avatarPhoto = CHAT_AVATAR;
SELECT_TARGETS.avatarFraming = CHAT_AVATAR;
SELECT_TARGETS.avatarArt = AVATAR_ART_NODE;
SELECT_TARGETS.avatarText = AVATAR_TEXT_NODE+','+GROUP_CAPTION_TARGET;
SELECT_TARGETS.avatarAttached = AVATAR_ATTACHED_NODE;
SELECT_TARGETS.metadataName = METADATA_TARGETS.name;
SELECT_TARGETS.metadataTime = METADATA_TARGETS.time;
SELECT_TARGETS.swipeLeft = swipeButtonTargets('left').join(',');
SELECT_TARGETS.swipeRight = swipeButtonTargets('right').join(',');
SELECT_TARGETS.swipeCounter = swipeCounterTargets.join(',');
SELECT_TARGETS.messageButtons = MESSAGE_BUTTON_TARGETS;
const stats = Object.keys(STAT_ITEMS).map(id=>[id,statObjectId(id),statTargets(id)]);
for (const [,object,selector] of stats) SELECT_TARGETS[object] = selector;
const statByObject = Object.fromEntries(stats.map(([id,object])=>[object,id]));
const statElements = Object.values(STAT_ITEMS).map(({selector})=>selector).join(',');
const statVisibilityClass = {floor:'no-mesIDDisplay',tokens:'no-tokenCount',time:'no-timer'};
const welcomeButtons = HOME_BUTTONS.map(id=>HOME_OBJECTS[id].selector).join(',');
const drawerTextControl = 'input:is([type=checkbox],[type=range]):not(:disabled,[disabled],[aria-disabled=true])';
const sharedPageFields = [SHARED_NATIVE_FIELD,SHARED_SELECT2_FIELD];
const drawerPartTargets = {text:[drawerTextControl],buttons:[SHARED_BUTTON_TARGET],fields:sharedPageFields};
const topbarTargets = Object.keys(TOPBAR_ICONS).map(page=>({page,selector:'#top-settings-holder > '+TAVERN_PAGES[page].opener+' > .drawer-toggle'}));
for (const page of Object.keys(TOPBAR_ICONS)) SELECT_TARGETS[topIconObjectId(page)] = topbarIconGlyph(page);
SELECT_TARGETS[topbarAppearanceObject] = 'html:not(['+ISLAND_ATTRIBUTE+']) #top-settings-holder,'+ISLAND_BALL;
for (const object of Object.keys(homeHeadObjects))
  SELECT_TARGETS[object] = '#chat > .welcomePanel > [data-huijing-v2-page-head="home"]';
const DRAWER_TARGETS = new Set(['sharedTitles']);
for (const [id,{root}] of Object.entries(TAVERN_PAGES)) {
  for (const group of ['text','titles','buttons','fields','panel','glass','titleLayout','subtitle','titleDecoration','mainImage','newTitle','headWords','headArt','headHeight','headSpacing']) {
    const object = pageObjectId(id,group);
    SELECT_TARGETS[object] = group === 'titles' ? pageTitleTextSelector(id) : [root,...(drawerPartTargets[group] ?? []).map(selector=>root+' '+selector)].join(',');
    DRAWER_TARGETS.add(object);
  }
}
for (const group of Object.keys(worldEntryGroups)) {
  const object = pageObjectId('worldbook',group);
  SELECT_TARGETS[object] = TAVERN_PAGES.worldbook.root+(group === 'worldTitle' ? ','+WORLD_ENTRY_TITLE : group === 'worldControls' ? ','+WORLD_ENTRY_CARD+' :is(.move_entry_button,.duplicate_entry_button,.delete_entry_button,textarea,input,.inline-drawer-icon)' : '');
  DRAWER_TARGETS.add(object);
}
const presetParts = {
  presetPin:'#left-nav-panel > #lm_button_panel_pin_div label',
  presetSwitch:'#left-nav-panel #completion_prompt_manager .prompt-manager-toggle-action',
  presetEntry:PRESET_ROW,
  presetSlider:'#left-nav-panel > #clickSlidersTips',
  baiGroup:'#left-nav-panel #completion_prompt_manager .bai-bai-preset-group',
  baiLibrary:'#left-nav-panel #completion_prompt_manager .bai-bai-preset-global-library'
};
for (const group of Object.keys(presetContentGroups)) {
  const object = pageObjectId('presets',group);
  SELECT_TARGETS[object] = [presetParts[group]??({range:'#left-nav-panel input[type=range]',check:'#left-nav-panel input[type=checkbox]'})[group],TAVERN_PAGES.presets.root].filter(Boolean).join(',');
  DRAWER_TARGETS.add(object);
}
SELECT_TARGETS.sharedButtons = TAVERN_DRAWERS.map(root=>root+' '+SHARED_BUTTON_TARGET).join(',');
DRAWER_TARGETS.add('sharedButtons');
SELECT_TARGETS.operationIcons=SELECT_TARGETS.sharedButtons;
for(const [id,selector] of Object.entries({commonRange:'input[type=range]',commonRadio:'input[type=radio]',commonCheck:'input[type=checkbox]',commonFold:'.inline-drawer-icon'})){
  SELECT_TARGETS[id]=TAVERN_DRAWERS.map(root=>root+' '+selector).join(',');
  DRAWER_TARGETS.add(id);
}

DRAWER_TARGETS.add('operationIcons');
SELECT_TARGETS.sharedDeleteButtons = TAVERN_DRAWERS.map(root=>root+' '+SHARED_DELETE_TARGET).join(',');
DRAWER_TARGETS.add('sharedDeleteButtons');
const deleteThemeButton = pageObjectId('settings','deleteThemeButton');
SELECT_TARGETS[deleteThemeButton] = TAVERN_PAGES.settings.root+' '+DELETE_THEME_BUTTON;
DRAWER_TARGETS.add(deleteThemeButton);
for(const page of Object.keys(pageControls)){
  const parts={...pageControls[page]};
  if(foldPages.includes(page))parts.foldArrows=SETTINGS_FOLD_ARROW;
  for(const [key,selector] of Object.entries(parts)){
    const id=pageObjectId(page,key);
    SELECT_TARGETS[id]=TAVERN_PAGES[page].root+' '+selector;
    DRAWER_TARGETS.add(id);
  }
}
const settingsPanels = pageObjectId('settings','settingsPanels');
SELECT_TARGETS[settingsPanels] = TAVERN_PAGES.settings.root;
DRAWER_TARGETS.add(settingsPanels);
for (const page of Object.keys(PAGE_TOOLBAR_LABELS)) {
  const object = pageObjectId(page,'toolbar');
  SELECT_TARGETS[object] = TAVERN_PAGES[page].root;
  DRAWER_TARGETS.add(object);
}
const drawerScope = TAVERN_DRAWERS.join(',');
const operationOpeners = {
  extensionManager:'#extensions_details',
  regexEditor:'.regex_settings :is(#open_regex_editor,#open_preset_editor,#open_scoped_editor,.edit_existing_regex)',
};
for (const [id,selector] of Object.entries(operationOpeners))
  SELECT_TARGETS[id] += ','+TAVERN_PAGES.extensions.root+'.openDrawer '+selector;
const operationDialogExit = '.popup-button-cancel,.popup-button-close';
const ordinaryDrawers = Object.entries(TAVERN_PAGES).filter(([page])=>!['presets','worldbook','characters'].includes(page))
  .map(([,entry])=>entry.root).join(',');
const drawerOpeners = Object.values(TAVERN_PAGES).map(page=>page.opener+' > .drawer-toggle').join(',');
const pageByOpener = Object.fromEntries(Object.entries(TAVERN_PAGES).map(([id,page])=>[page.opener.slice(1),id]));
const keyboardTargets = [
  ...HOME_BUTTONS.map(id=>HOME_OBJECTS[id]),
  ...topbarTargets.map(({page,selector})=>({name:TOPBAR_ICONS[page],selector})),
  {name:'最近聊天卡片',selector:SELECT_TARGETS.homeRecentMaterial},
];
const swipeControls = ['swipeLeft','swipeRight','swipeCounter'];
const nativeInteraction = EXTRA_PAGE_BUTTONS+',button,input:not([type=hidden]),select,textarea,a[href],summary,.menu_button,.inline-drawer-toggle,'+
  '.select2-selection,[role=button],[role=combobox],[role=checkbox],[role=switch],[role=slider],[contenteditable=true]';
const nativeDialog = 'dialog,[role=dialog],[role=menu]';
const inactiveControl = ':disabled,[disabled],[aria-disabled=true],.disabled';
const welcomeAction = '#chat > .welcomePanel :is(.welcomeShortcuts > a,.openTemporaryChat,.showMoreChats)';
const activationKeys = ['Enter',' ','Spacebar'];
const valueKeys = ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End','PageUp','PageDown'];
const cardControls = '.mesAvatarWrapper,.swipe_left,.swipe_right,.swipes-counter,.swipeRightBlock,[data-huijing-v2-swipe-group],[data-huijing-v2-swipe-counter-row],dialog,[role=dialog],[role=menu],[data-huijing-v2-footer-text],.otl-footer,.otl-native-footer,.lantai-latest-summary,.lantai-workshop-results,.lantai-round-record,.lantai-world-briefing';
const ACTIVE = 'data-huijing-v2-preview';
const TARGET = 'data-huijing-v2-selected';
const FIELD_EXAMPLE = 'data-huijing-v2-field-example';
const MOBILE = 'data-huijing-v2-preview-mobile';
const SCOPE = 'html[' + ACTIVE + ']';

// Confine the stable workbench's fixed-position preview to the shell and topbar.
// Keep the actual welcome, recent chats, dialogs and theme styles in the host.
export function tavernGeometry({left, top, width, height, viewport, desktopLane, zoom=1, regions="111"}) {
  if (width <= 0 || height < 44) return `
${SCOPE} body :is(#sheld,#top-bar,#top-settings-holder,${ISLAND_BALL}){display:none!important}
`;
  const visual={left,top,width,height};
  const gutter=desktopLane ? (desktopLane.width-desktopLane.lane)/2 : 0;
  const laneOffset=desktopLane?.left ?? gutter;
  function clip(offset='0px'){
    if(!viewport)return '';
    const x=(viewport.left-visual.left)/zoom-laneOffset;
    const right=x+viewport.width/zoom, y=(viewport.top-visual.top)/zoom;
    const a=`calc(${y}px - ${offset})`, b=`calc(${y+viewport.height/zoom}px - ${offset})`;
    return `clip-path:polygon(${x}px ${a},${right}px ${a},${right}px ${b},${x}px ${b})!important`;
  }
  left/=zoom; top/=zoom; width/=zoom; height/=zoom;
  const area = `${zoom!==1 ? `zoom:${zoom}!important;` : ""}position:fixed!important;left:${left}px!important;right:auto!important;width:${width}px!important;min-width:0!important;max-width:${width}px!important;margin:0!important;transform:none!important`;
  const toolbar = regions[0]==='0'?'0px':'var(--topBarBlockSize,48px)';
  const nativeBar = SCOPE+':not(['+ISLAND_ATTRIBUTE+'])';
  const viewHeight = `max(1px,calc(${height}px - ${toolbar}))`;
  const split = desktopLane ? (() => {
    const zoom = visual.width/desktopLane.width, side=desktopLane.side ?? gutter;
    const start=visual.left/zoom, y=visual.top/zoom, mid=start+laneOffset;
    const height=visual.height, centerWidth=desktopLane.lane;
    const cssBox=(x,w)=>`zoom:${zoom}!important;position:fixed!important;box-sizing:border-box!important;left:${x}px!important;right:auto!important;width:${w}px!important;min-width:0!important;max-width:${w}px!important;margin:0!important;transform:none!important;translate:none!important`;
    const base=`${SCOPE}:not([${MOBILE}]) body:not(.movingUI)`;
    const native=`${nativeBar}:not([${MOBILE}]) body:not(.movingUI)`;
    const drawers=native+' #top-settings-holder > .drawer > ';
    const flank=x=>cssBox(x,side).replace(`zoom:${zoom}!important;`,'')+
      `;top:${y}px!important;bottom:auto!important;min-height:0!important;height:${height/zoom}px!important;max-height:${height/zoom}px!important`;
    const fixed=(x,w)=>cssBox(x,w).replace(`zoom:${zoom}!important;`,'')+
      `;top:calc(${y}px + ${toolbar})!important;bottom:auto!important;max-height:max(1px,calc(${height/zoom}px - ${toolbar}))!important`;
    return `
${base}{--huijing-v2-page-head-preview-width:${centerWidth}px}
${base} #sheld{${cssBox(mid,centerWidth)};top:calc(${y}px + ${toolbar})!important;height:max(1px,calc(${height/zoom}px - ${toolbar}))!important;max-height:max(1px,calc(${height/zoom}px - ${toolbar}))!important;--sheldWidth:${centerWidth}px}
${base} #sheld > #chat{max-height:none!important}
${native} :is(#top-bar,#top-settings-holder){${cssBox(mid,centerWidth)};top:${y}px!important;--sheldWidth:${centerWidth}px}
${native} #top-settings-holder > #ai-config-button > #left-nav-panel.openDrawer{${flank(start)}}
${native} #top-settings-holder > #rightNavHolder > #right-nav-panel.openDrawer{${flank(mid+centerWidth)}}
${drawers}:is(${ordinaryDrawers}).openDrawer,${native} #top-settings-holder > #WI-SP-button > #WorldInfo.openDrawer{${fixed(mid,centerWidth)}}
`;
  })() : '';

  return `
${SCOPE}{--huijing-v2-page-head-preview-width:${width}px}
${SCOPE} #sheld{${area};top:calc(${top}px + ${toolbar})!important;bottom:auto!important;height:${viewHeight}!important;max-height:${viewHeight}!important;min-height:0!important;z-index:10000!important}
${nativeBar} :is(#top-bar,#top-settings-holder){${area};top:${top}px!important;bottom:auto!important;z-index:10010!important}
${nativeBar} body:not(.movingUI) #top-settings-holder > .drawer > :is(${ordinaryDrawers}).openDrawer{min-width:0!important;max-width:${width}px!important}
${nativeBar} #top-settings-holder > #WI-SP-button > #WorldInfo.openDrawer{top:calc(${top}px + ${toolbar});max-height:${viewHeight}}
${nativeBar} body:not(.movingUI) #top-settings-holder > #WI-SP-button > #WorldInfo.openDrawer:not([style*="left:"],[style*="right:"]){left:${left}px;right:calc(100vw - ${left+width}px);max-width:${width}px}
${nativeBar} body:not(.movingUI) #top-settings-holder > #ai-config-button > #left-nav-panel.openDrawer{left:${left}px!important;right:auto!important;top:calc(${top}px + ${toolbar})!important;max-width:${width}px;max-height:${viewHeight}}
${nativeBar} body:not(.movingUI) #top-settings-holder > #rightNavHolder > #right-nav-panel.openDrawer{left:auto!important;right:calc(100vw - ${left+width}px)!important;top:calc(${top}px + ${toolbar})!important;max-width:${width}px;max-height:${viewHeight}}
/* The drawer inherits toolbar zoom. Keep its scroll area above the editor footer. */
${nativeBar}:not([${MOBILE}]) body:not(.movingUI) #top-settings-holder > .drawer > :is(${ordinaryDrawers}).openDrawer{
 box-sizing:border-box!important;min-height:0!important;max-height:${viewHeight}!important;overscroll-behavior:contain
}
/* Keep the nine native icons inside narrow previews without widening the editor viewport. */
${nativeBar}[${MOBILE}] #top-settings-holder > .drawer{min-width:0}
@media(max-width:350px){
  ${nativeBar}[${MOBILE}] #top-settings-holder > .drawer > .drawer-toggle > .drawer-icon{padding-inline:0}
  ${nativeBar}[${MOBILE}] #top-settings-holder #rightNavDrawerIcon{overflow-x:clip}
}
/* Mobile native drawers default to viewport coordinates. Anchor all nine to the preview instead. */
${nativeBar}[${MOBILE}] #top-settings-holder > .drawer > :is(${drawerScope}).openDrawer{
 ${area.replace(/^zoom:[^;]+;/,'')};inset:calc(${top}px + ${toolbar}) auto auto ${left}px!important;box-sizing:border-box!important;translate:none!important;
 height:auto!important;min-height:0!important;max-height:${viewHeight}!important;overflow-y:auto!important;overscroll-behavior:contain
}
html[data-hj-static-preview][${ACTIVE}][${MOBILE}] #top-settings-holder > .drawer > :is(${drawerScope}).openDrawer{
 ${area.replace(/^zoom:[^;]+;/,'')};inset:calc(${top}px + ${toolbar}) auto auto ${left}px!important;box-sizing:border-box!important;translate:none!important;
 height:${viewHeight}!important;min-height:0!important;max-height:${viewHeight}!important;overflow-y:auto!important;overscroll-behavior:contain;
 z-index:4!important;background-color:var(--SmartThemeBlurTintColor,#202022)
}
html[data-hj-static-preview][${ACTIVE}][${MOBILE}]:has(#top-settings-holder > .drawer > .openDrawer) #sheld{visibility:hidden!important;pointer-events:none!important}
${nativeBar}[${MOBILE}] #top-settings-holder > .drawer > :is(#left-nav-panel,#right-nav-panel).openDrawer{height:${viewHeight}!important;overflow:hidden!important}
${nativeBar}[${MOBILE}] #top-settings-holder > .drawer > #Backgrounds.openDrawer #bg_tabs{min-height:0}
${nativeBar}[${MOBILE}] #top-settings-holder > .drawer > #Backgrounds.openDrawer .bg_tab_panel{min-height:0}
/* Native drawer positions are viewport-relative. Use the editor slot, accounting
   for the toolbar zoom inherited by its children. Split lanes supply their own boxes. */
${desktopLane ? '' : `
${nativeBar}:not([${MOBILE}]) body:not(.movingUI) #top-settings-holder > .drawer > :is(${drawerScope}).openDrawer{
 position:fixed!important;box-sizing:border-box!important;min-width:0!important;max-width:${width}px!important;
 min-height:0!important;max-height:${viewHeight}!important;top:calc(${top}px + ${toolbar})!important;
 transform:none!important;translate:none!important;margin:0!important;bottom:auto!important
}
${nativeBar}:not([${MOBILE}]) body:not(.movingUI) #top-settings-holder > .drawer > :is(${drawerScope}).openDrawer:not(#right-nav-panel){
 left:${left}px!important;right:auto!important
}
${nativeBar}:not([${MOBILE}]) body:not(.movingUI) #top-settings-holder > #rightNavHolder > #right-nav-panel.openDrawer{
 left:${left+width}px!important;right:auto!important;translate:-100% 0!important
}`}
${split}
${SCOPE} body :is(#top-bar,#top-settings-holder){${clip()}}
${SCOPE} body #sheld{${clip(toolbar)}}
${regions[0]==='0'?`${SCOPE} body :is(#top-bar,#top-settings-holder,${ISLAND_BALL}){display:none!important}`:''}
${regions[1]==='0'?`${SCOPE} #sheld #chat{visibility:hidden!important;pointer-events:none!important}`:''}
${regions[2]==='0'?`${SCOPE} #sheld #form_sheld{display:none!important}`:''}
${regions==='010'?`${SCOPE} #sheld > #chat{max-height:none!important}
${SCOPE}[data-hj-static-preview] #sheld > #chat[data-hj-page="chat"]{padding-top:var(--hj-preview-first-card-space,12px)!important}`:''}
${SCOPE} #chat{min-height:0!important;overflow-y:auto!important;overscroll-behavior:contain}
${SCOPE} #chat[data-huijing-v2-position-dragging]{overflow-anchor:none!important}
${SCOPE} #Backgrounds .bg_example[${TARGET}] .jg-menu{visibility:visible!important;opacity:1!important;display:flex!important;transform:none!important;max-width:calc(100% - 4px);flex-wrap:wrap}
${SCOPE} #Backgrounds .bg_example .thumbnail-clipper[${TARGET}] .BGSampleTitle{opacity:1!important}
${SCOPE} #Backgrounds .bg_example .thumbnail-clipper[${TARGET}]{outline-offset:-5px}
${SCOPE}:not([data-hj-directory-selection]) [${TARGET}]{outline:2px solid #9c9bd4!important;outline-offset:2px}
${SCOPE}[data-huijing-book-guide] [data-book-focus]{opacity:1!important;outline:3px solid #a14111!important;outline-offset:-3px!important;box-shadow:inset 0 0 0 5px #ffde88!important}
${SCOPE}[data-huijing-book-guide] [${TARGET}]{outline:2px dashed #a14111!important;outline-offset:1px;box-shadow:0 0 0 3px #fff8e7!important}
${SCOPE} [${FIELD_EXAMPLE}]{outline:2px solid #a594ca!important;outline-offset:2px;box-shadow:inset 0 0 0 3px #8e78ba2a!important}
`;
}

export function createTavernPreview(document, {onSelect, onTargetsChange, onFieldExampleHidden, directoryValues, artLayer, artAt, pageHeadAt, footerEntry,scopedArtLayer,footerArtAt,cardArtAt,reasoningArtAt,avatarRole,avatarTextEntry,avatarDecorAt,avatarAttachedAt,isAvatarFrameLayer,metadataRole,metadataCaptionAt,statsRole} = {}) {
  const root = document.documentElement;
  const view = document.defaultView;
  const owned = new Map();
  const highlight=directoryHighlight(document,SELECT_TARGETS,directoryValues);
  let geometry, observer, drawerObserver, listeners, navigation, edit = true, selected = '', selectedNode = null;
  let outlineNode = null, priorOutline = null, spaceHomeButton = null, spaceReasoning = null;
  let attachmentOwner = null;
  let fieldExample = null;
  // A portrait straddling the first card starts above the scroll origin.
  // Measure relative to the card so neither scrolling nor the spacer feeds back.
  let topCard,topObserver,topResize,topFrame;
  const spaceKey='--hj-preview-first-card-space';
  function clearTopSpace(){
    topObserver?.disconnect();
    topResize?.disconnect();
    topObserver=topResize=topCard=null;
    if(topFrame)view.cancelAnimationFrame(topFrame);
    topFrame=0;
    root.style.removeProperty(spaceKey);
  }
  function queueTopSpace(){
    if(topFrame||!geometry)return;
    topFrame=view.requestAnimationFrame(()=>{
      topFrame=0;
      const card=document.querySelector(CHAT_CARD);
      if(card!==topCard){
        topObserver?.disconnect();
        topResize?.disconnect();
        topCard=card;
        if(card&&view.ResizeObserver){
          topResize=new view.ResizeObserver(queueTopSpace);
          topResize.observe(card);
          const face=card.querySelector('.mesAvatarWrapper > .avatar');
          if(face)topResize.observe(face);
        }
        if(card&&view.MutationObserver){
          topObserver=new view.MutationObserver(queueTopSpace);
          topObserver.observe(card,{childList:true,subtree:true,attributes:true,attributeFilter:['style','hidden']});
        }
      }
      if(!card){root.style.removeProperty(spaceKey);return;}
      const chat=card.parentElement;
      const scale=chat.getBoundingClientRect().height/chat.offsetHeight;
      if(!Number.isFinite(scale)||scale<=0)return;
      const top=card.getBoundingClientRect().top;
      let highest=top;
      for(const node of card.querySelectorAll('.mesAvatarWrapper > .avatar, [data-huijing-v2-avatar-plane] > img, [data-huijing-v2-avatar-decor] > :is(img,[data-huijing-v2-avatar-text-id])')){
        const rect=node.getBoundingClientRect();
        if(rect.width&&rect.height)highest=Math.min(highest,rect.top);
      }
      const space=Math.ceil((top-highest)/scale)+12+'px';
      if(root.style.getPropertyValue(spaceKey)!==space)root.style.setProperty(spaceKey,space);
    });
  }


  function setOwned(node, name, value) {
    const prior = node.getAttribute(name);
    if (prior !== null && name !== 'tabindex') return;
    if (name === 'tabindex' && prior !== null && Number(prior) >= 0) return;
    owned.get(node).set(name,{prior,value});
    node.setAttribute(name,value);
  }
  function restore(node) {
    for (const [name,{prior,value}] of owned.get(node)) {
      if (node.getAttribute(name) !== value) continue;
      if (prior === null) node.removeAttribute(name);
      else node.setAttribute(name,prior);
    }
    owned.delete(node);
  }
  function visible(node) {
    if (!node?.getClientRects?.().length) return false;
    const visibility = view.getComputedStyle?.(node).visibility;
    return visibility !== 'hidden' && visibility !== 'collapse';
  }
  function visibleTitle(node) {
    return visible(node) && !node.closest(drawerScope)?.matches('.closedDrawer,[hidden]');
  }
  function clearFieldExample() {
    fieldExample?.removeAttribute(FIELD_EXAMPLE);
    fieldExample=null;
  }
  function checkFieldExample() {
    if (!fieldExample || fieldExample.isConnected && visibleTitle(fieldExample)) return;
    clearFieldExample();
    onFieldExampleHidden?.();
  }
  function showPageFieldExample(id) {
    const drawer = document.querySelector(TAVERN_PAGES[id].root);
    if (!drawer?.classList.contains('openDrawer') || !visibleTitle(drawer)) return false;
    const fields = [...drawer.querySelectorAll(sharedPageFields.join(','))].filter(node=>
      !node.closest(nativeDialog) && !node.closest(WORLD_ENTRY_CARD) && visibleTitle(node));
    const dropdowns = fields.filter(node=>node.matches('select,'+SHARED_SELECT2_FIELD));
    const node = dropdowns.find(node=>node.matches('#settings_preset,#settings_preset_openai,#avatar_style')) ?? dropdowns[0] ?? fields[0];
    if (!node) return false;
    clearFieldExample();
    fieldExample=node;
    fieldExample.setAttribute(FIELD_EXAMPLE,'');
    for (let ancestor = node.parentElement; drawer.contains(ancestor); ancestor=ancestor.parentElement) {
      const style = view.getComputedStyle(ancestor);
      if (!/auto|scroll|overlay/u.test(style.overflowY) || ancestor.scrollHeight <= ancestor.clientHeight) continue;
      const target = node.getBoundingClientRect(), bounds = ancestor.getBoundingClientRect();
      if (target.top < bounds.top || target.bottom > bounds.bottom)
        ancestor.scrollTop += (target.top + target.bottom - bounds.top - bounds.bottom) / 2;
    }
    return true;
  }
  function visibleAvatarDecoration(node) {
    return visible(node) && (node.matches(GROUP_CAPTION) || visibleAvatarDecorBounds(node));
  }
  function visibleAttached(node) { return visible(node) && visibleAvatarAttachment(node,view); }
  function matchesAvatarRole(node) {
    const requested = avatarRole?.();
    return !requested || node?.closest('.mes')?.getAttribute('is_user') === String(requested === 'user');
  }
  function visibleStat(id,node) {
    const wishedRole = statsRole?.();
    return visible(node) && !!parseNativeStat(statByObject[id],node.textContent) &&
      (!wishedRole || node.closest('.mes')?.getAttribute('is_user') === String(wishedRole === 'user'));
  }
  function avatarTarget(nodes) {
    if(document.documentElement.hasAttribute('data-huijing-book-guide')){
      const role=nodes.find(node=>node.closest('.mes[is_user="false"]:has(.mes_reasoning_details)'));
      if(role)return role;
    }
    return nodes[0]??null;
  }
  function renderedTarget(id) {
    if (!Object.hasOwn(SELECT_TARGETS,id)) return null;
    if (id === 'sendArt') {
      const layer = artLayer?.();
      return visible(layer) ? layer : Array.from(document.querySelectorAll(SEND_FRAME)).find(visible) ?? null;
    }
    if (['footerArt','cardArt','avatarArt','avatarAttached','reasoningArt'].includes(id)) {
      const item = scopedArtLayer?.(id);
      const measurable = id === 'avatarArt' ? visibleAvatarDecoration : id === 'avatarAttached' ? visibleAttached : visible;
      const candidates = Array.from(document.querySelectorAll(SELECT_TARGETS[id])).filter(node=>node.dataset.huijingArtLayer === item && measurable(node));
      if (id === 'avatarAttached' && attachmentOwner) {
        const {card,mesid,role} = attachmentOwner;
        const matching = candidates.filter(node=>node.closest('.mes').getAttribute('is_user') === role);
        return matching.find(node=>node.closest('.mes') === card || node.closest('.mes').getAttribute('mesid') === mesid) ?? matching[0] ?? candidates[0] ?? null;
      }
      return id==='avatarArt' ? avatarTarget(candidates) : candidates[0] ?? null;
    }
    if (id === 'footerText') {
      const item = footerEntry?.();
      return Array.from(document.querySelectorAll(FOOTER_TEXT_NODE)).find(node=>node.dataset.huijingV2FooterTextId === item && visible(node)) ?? null;
    }
    if (id === 'avatarText') {
      const item = avatarTextEntry?.();
      return avatarTarget(Array.from(document.querySelectorAll(SELECT_TARGETS[id])).filter(node=>node.dataset.huijingV2AvatarTextId === item && visibleAvatarDecoration(node)));
    }
    if (id === 'avatarPhoto' || id === 'avatarFraming')
      return Array.from(document.querySelectorAll(CHAT_AVATAR)).find(node=>matchesAvatarRole(node) && visible(node)) ?? null;
    if (id === 'metadataName' || id === 'metadataTime') {
      const wishedRole = metadataRole?.();
      const choices = Array.from(document.querySelectorAll(SELECT_TARGETS[id])).filter(node=>node.textContent.trim() && visible(node));
      return choices.find(node=>node.closest('.mes').getAttribute('is_user') === String(wishedRole === 'user')) ?? (!wishedRole ? choices[0] : null) ?? null;
    }
    const measurable = Object.hasOwn(statByObject,id) ? node=>visibleStat(id,node) : DRAWER_TARGETS.has(id) ? visibleTitle : visible;
    return Array.from(document.querySelectorAll(SELECT_TARGETS[id])).find(measurable) ?? null;
  }
  function showOutline(node) {
    if (node === outlineNode) return;
    if (outlineNode?.getAttribute(TARGET) === '') {
      if (priorOutline === null) outlineNode.removeAttribute(TARGET);
      else outlineNode.setAttribute(TARGET,priorOutline);
    }
    outlineNode = node;
    priorOutline = node?.getAttribute(TARGET);
    if (node) node.setAttribute(TARGET,'');
  }
  function syncTargets() {
    if (!listeners) return;
    checkFieldExample();
    for (const node of owned.keys()) if (!edit || !node.isConnected || !visible(node)) restore(node);
    for (const {selector,name} of edit ? keyboardTargets : []) for (const node of document.querySelectorAll(selector)) {
      if (!visible(node)) continue;
      if (!owned.has(node)) {
        owned.set(node,new Map());
        setOwned(node,'tabindex','0');
        setOwned(node,'role','button');
        setOwned(node,'aria-label',node.title || name);
      }
    }
    const wrongLayer = ['sendArt','footerArt','cardArt','avatarArt','avatarAttached','reasoningArt'].includes(selected);
    const expected = selected === 'sendArt' ? artLayer?.()?.dataset.huijingArtLayer : scopedArtLayer?.(selected);
    const wrongFooter = selected === 'footerText' && selectedNode?.dataset.huijingV2FooterTextId !== footerEntry?.();
    const wrongAvatarText = selected === 'avatarText' && selectedNode?.dataset.huijingV2AvatarTextId !== avatarTextEntry?.();
    const wrongArtwork = wrongLayer && selectedNode?.dataset.huijingArtLayer !== expected;
    const visibleSelection = Object.hasOwn(statByObject,selected) ? visibleStat(selected,selectedNode) : DRAWER_TARGETS.has(selected) ? visibleTitle(selectedNode) :
      ['avatarArt','avatarText'].includes(selected) ? visibleAvatarDecoration(selectedNode) : selected === 'avatarAttached' ? visibleAttached(selectedNode) : visible(selectedNode);
    const wrongMetadata = ['metadataName','metadataTime'].includes(selected) &&
      (!selectedNode?.textContent.trim() || metadataRole?.() && selectedNode.closest('.mes')?.getAttribute('is_user') !== String(metadataRole() === 'user'));
    if (!selected || wrongFooter || wrongAvatarText || wrongArtwork || wrongMetadata || ['avatarPhoto','avatarFraming'].includes(selected) && !matchesAvatarRole(selectedNode) ||
        !selectedNode?.matches(SELECT_TARGETS[selected]) || !visibleSelection) selectedNode = renderedTarget(selected);
    showOutline(edit ? selectedNode : null);
    onTargetsChange?.();
  }
  function hasSelectedText(node) {
    const selection = document.getSelection?.();
    return selection?.isCollapsed === false && node.contains(selection.anchorNode) && node.contains(selection.focusNode);
  }
  function previewControl(element) {
    if (!edit || typeof element?.closest !== 'function') return null;
    for (const [id,selector] of Object.entries(OPERATION_APPEARANCE_TARGETS)) {
      const surface = element.closest(selector);
      if (!visible(surface)) continue;
      // Keep an exit available if the host opened a modal while the workbench is editing.
      if (surface.matches('dialog') && (element.closest(operationDialogExit) ||
          id === 'extensionManager' && element.closest('.popup-button-ok'))) return null;
      return {id,node:surface};
    }
    if (element.closest(nativeDialog)) return null;
    const extensions = element.closest(TAVERN_PAGES.extensions.root);
    if (visibleTitle(extensions)) {
      for (const [id,selector] of Object.entries(operationOpeners)) {
        const launcher = element.closest(selector);
        if (visible(launcher) && !launcher.matches(inactiveControl)) return {id,node:launcher};
      }
      const expansion=element.closest('.inline-drawer-toggle');
      if(expansion&&!element.closest('input,button,select,textarea,a,.menu_button')){
        const arrow=element.closest('.inline-drawer-icon');
        if(arrow)return {id:pageObjectId('extensions','foldArrows'),node:arrow};
        return {id:pageObjectId('extensions','titles'),node:expansion};
      }
    }
    const recent = element.closest(SELECT_TARGETS.homeRecentMaterial);
    if (visible(recent)) {
      const action=element.closest(RECENT_BUTTON+','+RECENT_DELETE);
      if(visible(action))return {id:action.matches(RECENT_DELETE)?'sharedDeleteButtons':'sharedButtons',node:action};
    }
    if (visible(recent)) return {id:!element.closest(nativeInteraction) && hasSelectedText(recent) ? null : 'homeRecentMaterial',node:recent};
    const action = element.closest(welcomeAction);
    if (visible(action)) return {id:null,node:action};
    const link = element.closest('a[href]');
    const body = link?.closest(BODY_TEXT);
    if (visible(body) && !link.closest(cardControls))
      return {id:hasSelectedText(body) ? null : 'body',node:body};
    // Only the bar itself and gaps between triggers. Drawer contents keep their own hit tests.
    if (element.matches('#top-bar,#top-settings-holder,#top-settings-holder > .drawer')) {
      const holder=document.querySelector('#top-settings-holder');
      if (visible(holder)) return {id:topbarAppearanceObject,node:holder};
    }
    const opener = element.closest(drawerOpeners);
    const topPage = opener && pageByOpener[opener.parentElement.id];
    if (topPage) {
      const glyph = opener.querySelector('.drawer-icon');
      if (visible(glyph)) return {id:topIconObjectId(topPage),node:glyph};
    }
    for (const id of swipeControls) {
      const node = element.closest(SELECT_TARGETS[id]);
      if (visible(node)) return {id:node.matches(inactiveControl) ? null : id,node};
    }
    const drawer = element.closest(drawerScope);
    if (!visibleTitle(drawer)) return null;
    const [page] = Object.entries(TAVERN_PAGES).find(([,item])=>drawer.matches(item.root));
    // Hit-test the whole prompt row, including its icon, label and token count.
    if(page==='presets'){
      for(const [group,selector] of Object.entries(presetParts)){
        const part=element.closest(selector);
        if(visibleTitle(part) && (!group.startsWith('bai')||!element.closest(nativeInteraction)||element.closest('.bai-bai-preset-group-enable-toggle,.bai-bai-preset-group-count')))
          return {id:pageObjectId(page,group),node:part};
      }
    }
    if(page==='backgrounds'){
      const tab=element.closest('.bg_tab_button');
      if(tab)return {id:pageObjectId(page,'backgroundTabs'),node:tab};
      const card=element.closest('.bg_example');
      if(card&&!element.closest(SHARED_DELETE_TARGET)){
        const menu=element.closest('.jg-menu,.mobile-only-menu-toggle');
        return {id:pageObjectId(page,menu?'tileMenu':'tiles'),node:menu?card:card.querySelector('.thumbnail-clipper')??card};
      }
    }
    const inner=pageControls[page]?.innerPanel;
    if(inner&&!element.closest('button,input,select,textarea,.menu_button,a,.bg_example')){
      const board=element.closest(inner);
      if(visible(board))return {id:pageObjectId(page,'innerPanel'),node:board};
    }
    if(foldPages.includes(page)){
      const status=page==='connection'?element.closest('.online_status'):null;
      if(visible(status))return {id:pageObjectId(page,'connectionStatus'),node:status};
      const header=element.closest('.inline-drawer-toggle');
      const arrow=header?.querySelector(':scope > .inline-drawer-icon');
      if(visible(arrow)&&!element.closest('input,button,select,textarea,a,.menu_button'))
        return {id:pageObjectId(page,'foldArrows'),node:arrow};
    }
    if(page==='characters'||page==='personas'){
      for(const group of ['characterSwitch','quickSwap','characterRows','personaRows']){
        const selector=pageControls[page][group];
        const part=selector&&element.closest(selector);
        if(!part||!visible(part))continue;
        if(group!=='characterSwitch'&&element.closest(SHARED_BUTTON_TARGET+','+SHARED_DELETE_TARGET+',input,select,textarea,.tag'))continue;
        return {id:pageObjectId(page,group),node:part};
      }
    }
    const character = page === 'characters' && element.closest('.character_select');
    if (visible(character) && !element.closest(SHARED_BUTTON_TARGET+','+SHARED_DELETE_TARGET)) {
      const heading = character.querySelector('.ch_name');
      return {id:pageObjectId(page,'text'),node:visible(heading) ? heading : character};
    }
    const titleContext = page === 'worldbook' && element.closest(WORLD_ENTRY_CARD);
    if(titleContext && element.closest('.killSwitch'))
      return {id:pageObjectId(page,'worldDisabled'),node:element.closest('.killSwitch')};
    if (titleContext && element.closest('.inline-drawer-toggle.inline-drawer-icon'))
      return {id:pageObjectId(page,'worldControls'),node:element.closest('.inline-drawer-icon')};
    const labelControl = element.closest('label')?.control;
    const control = element.closest(SHARED_DELETE_TARGET) ?? element.closest(SHARED_BUTTON_TARGET) ??
      element.closest(nativeInteraction) ?? labelControl;
    if (control && drawer.contains(control) && visible(control)) {
      const field = sharedPageFields.map(selector=>element.closest(selector)).find(Boolean);
      const node = field ?? control;
      const worldEntry = page === 'worldbook' && node.closest(WORLD_ENTRY_CARD);
      if (worldEntry && node.matches(WORLD_ENTRY_TITLE)) return {id:pageObjectId(page,'worldTitle'),node};
      if(pageControls[page]?.radio && node.matches('input[type=radio]')&&!node.matches(inactiveControl))
        return {id:pageObjectId(page,'radio'),node};
      if(pageControls[page]?.range && node.matches(drawerTextControl) && node.type==='range')
        return {id:pageObjectId(page,'range'),node};
      if(pageControls[page]?.check && node.matches(drawerTextControl) && node.type==='checkbox')
        return {id:pageObjectId(page,'check'),node};
      if(pageControls[page]?.multiline && node.matches('textarea') && node.matches(SHARED_NATIVE_FIELD))
        return {id:pageObjectId(page,'multiline'),node};
      if(page==='presets' && node.matches(drawerTextControl))
        return {id:pageObjectId(page,node.type==='range'?'range':'check'),node};
      if (node.matches(drawerTextControl)) return {id:pageObjectId(page,'text'),node};
      if (worldEntry && node.matches('.move_entry_button,.duplicate_entry_button,.delete_entry_button,textarea,input:not([type]),input:is([type=text],[type=number],[type=search],[type=url])'))
        return {id:pageObjectId(page,'worldControls'),node};
      if (field || node.matches(SHARED_NATIVE_FIELD)) return {id:pageObjectId(page,'fields'),node};
      if (page === 'settings' && node.matches(DELETE_THEME_BUTTON)) return {id:pageObjectId(page,'deleteThemeButton'),node};
      if (node.matches(SHARED_DELETE_TARGET)) return {id:'sharedDeleteButtons',node};
      if (node.matches(SHARED_BUTTON_TARGET)) return {id:pageObjectId(page,'buttons'),node};
      return {id:null,node};
    }
    const expandedArea=page==='extensions'&&element.closest('.inline-drawer-content');
    if(expandedArea&&!element.closest(nativeInteraction)&&!hasSelectedText(expandedArea))
      return {id:pageObjectId(page,'extensionBody'),node:expandedArea};
    if(titleContext && !element.closest(nativeInteraction) && !hasSelectedText(titleContext))
      return {id:pageObjectId(page,'worldEntry'),node:titleContext};
    return element === drawer ? {id:pageObjectId(page,'panel'),node:drawer} : null;
  }
  function editControl(event,control) {
    intercept(event);
    if (control.id) onSelect?.(control.id,control.node);
  }
  function pointerDown(event) {
    if (event.button !== 0) return;
    if (event.type==='pointerdown' && edit && event.isPrimary && event.pointerType==='mouse' &&
        !event.shiftKey && !event.ctrlKey && !event.metaKey && !event.altKey && event.target.closest?.('#chat .mes')) {
      const hit=target(event);
      if (hit && ['avatarArt','avatarAttached','cardArt'].includes(hit.id) &&
          onSelect?.(hit.id,hit.node,event)) return;
    }
    const control = previewControl(event.target);
    if (control && (Object.hasOwn(OPERATION_APPEARANCE_TARGETS,control.id) || control.node.matches(nativeInteraction))) intercept(event);
  }
  function protectedTextField(element) {
    if (!edit || !element?.matches?.(SHARED_NATIVE_FIELD+',[contenteditable=true]') || element.matches('select')) return false;
    return element.matches(INPUT_SELECTOR) && visible(element) ||
      !!element.closest(drawerScope+','+OPERATION_APPEARANCE_TARGETS.regexEditor) && !!previewControl(element);
  }
  function protectTextChange(event) {
    if (protectedTextField(event.target)) intercept(event);
  }
  function protectNumberWheel(event) {
    const field = event.target;
    if (field === document.activeElement && field?.matches?.('input[type=number]') && protectedTextField(field)) intercept(event);
  }
  function target(event,layerModifier=false) {
    if (!edit || event.defaultPrevented || event.altKey || !layerModifier&&(event.ctrlKey||event.metaKey||event.shiftKey)) return null;
    const element = event.target;
    if (typeof element?.closest !== 'function') return null;
    const bai=element.closest('#left-nav-panel #completion_prompt_manager :is(.bai-bai-preset-group,.bai-bai-preset-global-library)');
    if(bai&&element.closest('.bai-bai-preset-group-title,.bai-bai-preset-group-count,.bai-bai-preset-group-enable-toggle')&&!element.closest('input,textarea,[contenteditable=true]'))
      return {id:pageObjectId('presets',bai.matches('.bai-bai-preset-global-library')?'baiLibrary':'baiGroup'),node:bai};
    if (event.isTrusted && element.closest(drawerScope)) {
      const title = titleTextAt(document,event);
      if (visibleTitle(title)) {
        const page = Object.entries(TAVERN_PAGES).find(([,item])=>title.closest(item.root));
        if (page) return {id:pageObjectId(page[0],'titles'),node:title};
      }
    }
    for (const [id,{selector}] of Object.entries(HOME_OBJECTS)) {
      const node = element.closest(selector);
      if (visible(node) && !node.matches('[hidden],[disabled],[aria-disabled="true"]')) return {id,node};
    }
    const tool = element.closest(SEND_TOOL_TARGET);
    const avatar = element.closest(CHAT_AVATAR);
    const reason = element.closest(REASONING_HEADER);
    const reasoningBody = element.closest(REASONING_BODY);
    const area = element.closest(INPUT_SELECTOR);
    const body = element.closest(BODY_TEXT);
    for (const [id,object,selector] of stats) {
      const node = element.closest(selector);
      if (node && parseNativeStat(id,node.textContent) && visible(node) && !document.getSelection?.()?.toString()) return {id:object,node};
    }
    const reasoningTools = element.closest(REASONING_ACTION_ROW);
    if (visible(reasoningTools)) return {id:'reasoningActions',node:element.closest('.mes_button,.menu_button') ?? reasoningTools};
    const action = element.closest(MESSAGE_BUTTON_TARGETS);
    if (visible(action) && !action.matches('[hidden],[disabled],[aria-disabled="true"],.disabled') &&
        !document.getSelection?.()?.toString()) return {id:'messageButtons',node:action};
    if (visible(tool) && !tool.matches('[hidden],[disabled],[aria-disabled="true"]')) return {id:tool.id,node:tool};
    for (const [id,selector] of [['metadataName',METADATA_TARGETS.name],['metadataTime',METADATA_TARGETS.time]]) {
      const node = element.closest(selector);
      if (node?.textContent.trim() && visible(node) && !document.getSelection?.()?.toString()) return {id,node};
    }
    const stack=element.closest('['+AVATAR_STACK_MARK+']');
    const rank=node=>Number(node?.getAttribute(AVATAR_STACK_RANK)??-1);
    const visibleDecoration=(event,photo)=>{
      const attachment=avatarAttachedAt?.(event,photo);
      const groupCaption=metadataCaptionAt?.(event);
      const caption=groupCaption&&{id:'avatarText',node:groupCaption};
      const areaDecoration=avatarDecorAt?.(event);
      const choices=[
        attachment&&{id:isAvatarFrameLayer?.(attachment.dataset.huijingArtLayer)?'avatarFraming':'avatarAttached',node:attachment},
        caption,areaDecoration,
      ].filter(Boolean);
      if(stack || choices.some(({node})=>node.hasAttribute(AVATAR_STACK_RANK)))return choices.filter(({node})=>!photo||node.getAttribute(AVATAR_STACK_DEPTH)==='front')
        .sort((a,b)=>rank(b.node)-rank(a.node))[0];
      return photo?choices.find(item=>item.node===attachment):caption??choices.find(item=>item.node===attachment)??areaDecoration;
    };
    const selectionForDecoration=item=>item?.id==='avatarFraming'
      ? {...item,node:item.node.closest('.mes')?.querySelector(CHAT_AVATAR)} : item;
    if (visible(avatar) && !avatar.matches('[hidden],[aria-disabled="true"]')) {
      const decoration=!element.closest('a,button,input,select,textarea,[role=button]')&&visibleDecoration(event,true);
      return selectionForDecoration(decoration)||{id:selected === 'avatarFraming' ? 'avatarFraming' : 'avatarPhoto',node:avatar};
    }
    if (visible(area)) return !area.disabled && !area.readOnly ? {id:'input',node:area} : null;
    if (element.matches('#form_sheld,#send_form,#nonQRFormItems,#leftSendForm,#rightSendForm')) {
      const frame = element.closest(SEND_FRAME) ?? element.querySelector(SEND_FRAME);
      if (visible(frame)) {
        const artwork = artAt?.(event);
        return artwork ? {id:'sendArt',node:artwork} : {id:'sendFrame',node:frame};
      }
    }
    // A painted part of the input decoration can extend above the composer.
    if (!element.closest('a,button,input,select,textarea,summary,[role=button],[contenteditable=true],.mes_button,.menu_button') && !document.getSelection?.()?.toString()) {
      const protruding=artAt?.(event);
      if(protruding && !element.closest(SEND_FRAME))return {id:'sendArt',node:protruding};
    }
    const interactive = element.closest('a,button,input,select,textarea,summary,[role=button],[contenteditable=true],video,audio,iframe,.mes_button,.menu_button');
    if (reason && visible(reason) && (!interactive || interactive === reason.closest('summary')) &&
        !reason.closest('.mes').querySelector('#curEditTextarea,.reasoning_edit_textarea') && !document.getSelection?.()?.toString()) {
      return {id:'reasoning',node:reason};
    }
    if (reasoningBody && visible(reasoningBody) && !interactive && !document.getSelection?.()?.toString()) {
      const drawing = reasoningArtAt?.(event);
      return drawing ? {id:'reasoningArt',node:drawing} : {id:'reasoningBody',node:reasoningBody};
    }
    const controlArea=element.closest(cardControls);
    // The avatar wrapper can extend across the card header without painting or
    // handling anything in that area. Keep the actual portrait and controls
    // above decorations, but don't let the empty wrapper block painted layers.
    const bareAvatarWrapper=controlArea===element&&element.matches('.mesAvatarWrapper');
    if (!interactive && (!controlArea || bareAvatarWrapper) && !document.getSelection?.()?.toString()) {
      if (!element.closest('.name_text,.timestamp')) {
        const decoration=visibleDecoration(event,false);
        if(decoration)return selectionForDecoration(decoration);
      }
      const artwork = cardArtAt?.(event);
      if (artwork) return {id:'cardArt',node:artwork};
    }
    if (body && visible(body) && !interactive && !body.querySelector('#curEditTextarea') && !document.getSelection?.()?.toString()) return {id:'body',node:body};
    if (!interactive && element.matches(FOOTER_ART_HIT_AREA) && !document.getSelection?.()?.toString()) {
      const art = footerArtAt?.(event);
      if (art) return {id:'footerArt',node:art};
    }
    if (!interactive && element.matches(FOOTER_TEXT_NODE) && visible(element) && !document.getSelection?.()?.toString()) return {id:'footerText',node:element};
    if (!interactive && !document.getSelection?.()?.toString()) {
      if (element.matches(CHAT_CARD+', '+CHAT_CARD+' > .mes_block') && visible(element))
        return {id:'cardLayout',node:element.closest(CHAT_CARD)};
      if (element.matches(CHAT_WALLPAPER_TARGET) && visible(element) && !visible(element.querySelector('.welcomePanel')))
        return {id:'chatWallpaper',node:element};
    }
    return null;
  }
  function intercept(event) { event.preventDefault(); event.stopImmediatePropagation(); }
  function handleClick(event) {
    if (navigation.dispatching || event.button !== 0) return;
    // Shadow controls and their title belong to one editable player. Pick it
    // before page artwork, leaving the dock's own toggle interactive.
    const player = edit && event.target.closest?.(SELECT_TARGETS.music);
    if (player && !event.target.closest('[data-huijing-player] > button') && !event.defaultPrevented && !event.altKey && !event.shiftKey && !event.ctrlKey && !event.metaKey) {
      intercept(event);
      onSelect?.('music',player);
      return;
    }
    if (edit && !event.defaultPrevented && !event.altKey && event.detail &&
        !event.target.closest?.(nativeInteraction) && !document.getSelection()?.toString()) {
      const hit = pageHeadAt?.(event);
      if (hit) {
        intercept(event);
        onSelect?.(pageObjectId(hit.page,hit.node.dataset.huijingV2PageHeadWord?'headWords':'headArt'),hit.node,event);
        return;
      }
    }
    if(event.ctrlKey||event.metaKey||event.shiftKey){
      const picked=target(event,true);
      const data=picked?.node?.dataset;
      if(data&&(data.huijingArtLayer||data.huijingV2AvatarTextId||data.huijingV2FooterTextId||data.huijingV2PageHeadWord)){
        intercept(event);onSelect?.(picked.id,picked.node,event);
      }
      return;
    }
    // The welcome renderer dispatches this click itself to restore the expanded list.
    if (!event.isTrusted && event.target.closest?.('#chat > .welcomePanel .showMoreChats')) return;
    const control = previewControl(event.target);
    if (control) {
      const title = event.isTrusted && event.target.closest?.(drawerScope) ? target(event) : null;
      const direct=control.node.matches('.inline-drawer-icon')||control.node.matches(SHARED_BUTTON_TARGET+','+SHARED_DELETE_TARGET+','+PRESET_ROW);
      editControl(event,direct ? control : title ?? control);
      return;
    }
    if (navigation.active) {
      const opener = event.target.closest?.(drawerOpeners);
      const id = opener && pageByOpener[opener.parentElement.id];
      const drawer = id && document.querySelector(TAVERN_PAGES[id].root);
      if (drawer) {
        const shouldOpen = !drawer.classList.contains('openDrawer');
        intercept(event);
        void requestPage(id,shouldOpen);
        return;
      }
    }
    const resolved = target(event);
    // The host clicks the composer while restoring focus after opening a chat.
    if (resolved?.id === 'input' && event.isTrusted === false) return;
    if (resolved) { intercept(event); onSelect?.(resolved.id,resolved.node); }
  }
  function handleAuxClick(event) {
    if (event.button !== 1 || !event.target.closest?.('a[href]')) return;
    const control = previewControl(event.target);
    if (control) editControl(event,control);
  }
  function reasoningKeyboardHeader(event) {
    if (edit || event.isComposing || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return null;
    const summary = event.target;
    if (!summary?.matches?.('details.mes_reasoning_details[data-has-content="true"] > summary') || document.activeElement !== summary)
      return null;
    const header = summary.querySelector(':scope > .mes_reasoning_header_block > .mes_reasoning_header');
    return header?.matches(REASONING_HEADER) && visible(header) &&
      !summary.closest('.mes').querySelector('#curEditTextarea,.reasoning_edit_textarea') ? header : null;
  }
  function keyDown(event) {
    if (protectedTextField(event.target)) {
      const {key,ctrlKey,metaKey}=event;
      const shortcut = ctrlKey || metaKey;
      if (key === 'Enter' || ['Backspace','Delete'].includes(key) ||
          !shortcut && key.length === 1 || shortcut && ['z','y'].includes(key.toLowerCase())) {
        intercept(event);
        return;
      }
    }
    if (!event.isComposing) {
      const control = previewControl(event.target);
      const isValueKey = control?.node.matches('select,input:is([type=range],[type=number]),[role=combobox],[role=slider]') && valueKeys.includes(event.key);
      if (control && (activationKeys.includes(event.key) || isValueKey)) {
        if (event.repeat) intercept(event);
        else editControl(event,control);
        return;
      }
    }
    const header = ['Enter',' ','Spacebar'].includes(event.key) && reasoningKeyboardHeader(event);
    if (header) {
      intercept(event);
      if (event.repeat) return;
      if (event.key === 'Enter') header.click();
      else spaceReasoning = header;
      return;
    }
    const resolved = target(event);
    if (!HOME_BUTTONS.includes(resolved?.id) || !['Enter',' ','Spacebar'].includes(event.key)) return;
    intercept(event);
    if (event.repeat) return;
    if (event.key === 'Enter') onSelect?.(resolved.id,resolved.node);
    else spaceHomeButton = resolved.node;
  }
  function keyUp(event) {
    if (![' ','Spacebar'].includes(event.key)) return;
    if (spaceReasoning) {
      const pressed = spaceReasoning;
      spaceReasoning = null;
      if (reasoningKeyboardHeader(event) === pressed) { intercept(event);pressed.click(); }
      return;
    }
    if (!spaceHomeButton) return;
    const resolved = target(event), pressed = spaceHomeButton;
    spaceHomeButton = null;
    if (resolved?.node === pressed) { intercept(event); onSelect?.(resolved.id,resolved.node); }
  }

  function changeNativeDrawer(drawer,opener,queue,shouldOpen) {
    const {signal} = queue;
    const changed = ()=>drawer.classList.contains('openDrawer') === shouldOpen;
    function dispatch() {
      queue.dispatching = true;
      try { opener.click(); }
      finally { queue.dispatching = false; }
    }
    if (!view.MutationObserver) { dispatch(); return; }
    return new Promise(resolve=>{
      const changes = new view.MutationObserver(()=>{ if (changed()) finish(); });
      const duration = parseFloat(view.getComputedStyle(root).getPropertyValue('--animation-duration')) || 0;
      const timeout = view.setTimeout(finish,duration+1000);
      function finish() {
        changes.disconnect();
        view.clearTimeout(timeout);
        signal.removeEventListener('abort',finish);
        resolve();
      }
      changes.observe(drawer,{attributes:true,attributeFilter:['class']});
      signal.addEventListener('abort',finish,{once:true});
      dispatch();
      if (changed()) finish();
    });
  }

  async function requestPage(id,shouldOpen) {
    if (!navigation || !Object.hasOwn(TAVERN_PAGES,id)) return;
    const queue = navigation;
    queue.pending = {id,shouldOpen};
    if (queue.task) return queue.task;
    queue.active = true;
    queue.task = (async()=>{
      while (queue.pending && !queue.signal.aborted) {
        const request = queue.pending;
        const page = TAVERN_PAGES[request.id];
        queue.pending = null;
        const drawer = document.querySelector(page.root);
        const opener = document.querySelector(page.opener+' > .drawer-toggle');
        if (drawer && opener && drawer.classList.contains('openDrawer') !== request.shouldOpen)
          await changeNativeDrawer(drawer,opener,queue,request.shouldOpen);
      }
    })();
    try { await queue.task; }
    finally { queue.active = false; queue.task = null; }
  }

  return {
    start() {
      if (listeners || root.hasAttribute(ACTIVE)) return false;
      const chat = document.querySelector('#chat');
      if (!chat || !document.querySelector('#sheld')) return false;
      listeners = new AbortController();
      navigation = {signal:listeners.signal,pending:null,active:false,dispatching:false};
      const capture = {capture:true,signal:listeners.signal};
      geometry = document.createElement('style');
      geometry.dataset.huijingV2Geometry = '';
      document.head.append(geometry);
      root.setAttribute(ACTIVE,'');
      document.addEventListener('click',handleClick,capture);
      document.addEventListener('auxclick',handleAuxClick,capture);
      // Mobile range taps can emit input without a click. Leave vertical
      // gestures to the browser and select only on a stationary pointerup.
      let rangeTap;
      document.addEventListener('pointerdown',event=>{
        rangeTap=null;
        if(!edit||event.pointerType!=='touch'||!event.isPrimary||!event.target.matches?.('input[type=range]:enabled'))return;
        const control=previewControl(event.target);
        if(control?.id?.endsWith(':range'))rangeTap={control,id:event.pointerId,x:event.clientX,y:event.clientY,value:event.target.value};
      },capture);
      document.addEventListener('pointerdown',pointerDown,capture);
      document.addEventListener('input',event=>{
        if(edit&&rangeTap?.control.node===event.target)event.target.value=rangeTap.value;
      },capture);
      document.addEventListener('pointercancel',()=>{rangeTap=null;},capture);
      document.addEventListener('pointerup',event=>{
        const tap=rangeTap;
        rangeTap=null;
        if(edit&&tap?.id===event.pointerId&&Math.hypot(tap.x-event.clientX,tap.y-event.clientY)<10)
          onSelect?.(tap.control.id,tap.control.node);
      },capture);
      document.addEventListener('mousedown',pointerDown,capture);
      document.addEventListener('keydown',keyDown,capture);
      document.addEventListener('keyup',keyUp,capture);
      for (const type of ['beforeinput','paste','cut','drop']) document.addEventListener(type,protectTextChange,capture);
      document.addEventListener('wheel',protectNumberWheel,{...capture,passive:false});
      if (view.MutationObserver) {
        const observed = '.welcomePanel,.welcomeHeaderTitle,.welcomeHeaderLogo,.welcomeHeaderVersionDisplay,.recentChatsTitle,.recentChat,[data-huijing-v2-page-head="home"],'+welcomeButtons+',.mes,.mes_text,.mes_reasoning_details,.mesAvatarWrapper,.mesAvatarWrapper > .avatar,.mes_block > .ch_name,#send_textarea,#send_form,#form_sheld,#options_button,#extensionsMenuButton,#send_but,#mes_stop,[data-huijing-v2-footer-text],[data-huijing-v2-footer-text-id],[data-huijing-v2-card-art],[data-huijing-v2-reasoning-art],[data-huijing-v2-avatar-text-id],[data-huijing-v2-swipe-group],.swipes-counter,.swipe_left,.swipe_right,img[data-huijing-art-layer],[data-huijing-v2-stats-row],'+statElements;
        observer = new view.MutationObserver(changes => {
          const relevant = node => node.nodeType === 1 && (node.matches(observed) || node.querySelector(observed));
          if (changes.some(change => {
            if (change.target === document.body) {
              if (change.attributeName !== 'class') return true;
              const stat = statByObject[selected];
              if (!stat) return false;
              const oldClasses = new Set(change.oldValue?.split(/\s+/u));
              return ['documentstyle',statVisibilityClass[stat]].some(name=>oldClasses.has(name) !== document.body.classList.contains(name));
            }
            return change.type === 'attributes' ? change.target.matches(observed) &&
              (change.attributeName !== 'style' || !change.target.matches('#send_textarea,.mes,.mes_text,.mes_reasoning_details')) :
              change.target.matches(statElements) || [...change.addedNodes,...change.removedNodes].some(relevant);
          })) syncTargets();
        });
        observer.observe(document.querySelector('#sheld'),{childList:true,subtree:true,attributes:true,
          attributeFilter:['data-has-content','open','hidden','class','style','placeholder','connected_text','readonly','disabled','data-huijing-v2-swipe-visible','data-huijing-v2-stat-format','data-huijing-v2-stat-caption']});
        observer.observe(document.body,{attributes:true,attributeOldValue:true,attributeFilter:['data-generating','data-swiping','class']});
        drawerObserver = new view.MutationObserver(()=>{
          checkFieldExample();
          if (DRAWER_TARGETS.has(selected) && !visibleTitle(selectedNode)) syncTargets();
        });
        for (const drawer of document.querySelectorAll(drawerScope))
          drawerObserver.observe(drawer,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden','style','open']});
      }
      document.addEventListener('input', event => {
        if (event.target?.matches?.(INPUT_SELECTOR)) onTargetsChange?.();
      }, {signal:listeners.signal});
      syncTargets();
      return true;
    },
    layout(bounds) {
      if (!geometry) return;
      highlight.layout(bounds);
      const css = bounds ? tavernGeometry(bounds) : '';
      if (geometry.textContent !== css) geometry.textContent = css;
      if(bounds?.regions==='010'&&root.hasAttribute('data-hj-static-preview'))queueTopSpace();
      else if(topFrame||topCard)clearTopSpace();
      checkFieldExample();
    },
    mobileLayout(mobile) {
      if (root.hasAttribute(MOBILE)!==mobile) root.toggleAttribute(MOBILE,mobile);
    },
    present(nextEdit,nextSelected,node) {
      if (navigation && (!nextEdit || nextSelected !== selected)) navigation.pending = null;
      if (document.documentElement.hasAttribute('data-hj-static-preview')) {
        document.documentElement.toggleAttribute('data-preview-stop',nextEdit && nextSelected === 'mes_stop');
        if (nextEdit && (!edit || selected !== nextSelected) &&
            ['reasoningBody','reasoningActions','reasoningArt'].includes(nextSelected)) {
          const example = document.querySelector('#chat .mes[is_user="false"] .mes_reasoning_details');
          if (example) example.open = true;
        }
      }
      // Only the website fixture can switch example states. Never change the user's Tavern list.
      if (nextEdit && (!edit || nextSelected !== selected) &&
          ['music','homeShow','homeHide','gear','homeRecentTitle','homeRecentMaterial'].includes(nextSelected)) {
        document.querySelector('.welcomePanel[data-preview-recent]')?.classList.toggle('recentHidden',nextSelected === 'homeShow');
      }
      edit = nextEdit;
      if (node || nextSelected !== selected) selectedNode = node ?? null;
      if (nextSelected !== 'avatarAttached') attachmentOwner = null;
      else if (node) {
        const card = node.closest('.mes');
        if (card) attachmentOwner = {card,mesid:card.getAttribute('mesid'),role:card.getAttribute('is_user')};
      }
      selected = nextSelected;
      if (!edit) spaceHomeButton = null;
      else spaceReasoning = null;
      syncTargets();
    },
    highlightDirectory:highlight.show,
    artworkTargetAt:target,
    targetFor(id) { return id === selected && selectedNode ? selectedNode : renderedTarget(id); },
    available(id) { return !!renderedTarget(id); },
    showPageFieldExample,clearFieldExample,
    openPage(id) { return requestPage(id,true); },
    closePage(id) { return requestPage(id,false); },
    waitForPageNavigation() { return navigation?.task; },
    stop() {
      if (!listeners) return;
      highlight.clear();
      listeners.abort();
      listeners = null;
      navigation = null;
      observer?.disconnect();
      observer = null;
      drawerObserver?.disconnect();
      drawerObserver = null;
      for (const node of owned.keys()) restore(node);
      showOutline(null);
      clearFieldExample();
      spaceHomeButton = null;
      spaceReasoning = null;
      attachmentOwner = null;
      clearTopSpace();
      geometry?.remove();
      geometry = null;
      root.removeAttribute(MOBILE);
      root.removeAttribute(ACTIVE);
    },
  };
}
