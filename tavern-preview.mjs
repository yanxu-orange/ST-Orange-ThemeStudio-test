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
import {presetContentGroups} from './preset-content-editor.mjs';
import {PAGE_TOOLBAR_LABELS} from './page-toolbar-layout.mjs';
import {TOPBAR_ICONS,topIconObjectId,topbarIconGlyph} from './topbar-icons.mjs';
import {topbarAppearanceObject} from './topbar-appearance-editor.mjs';
import {ISLAND_ATTRIBUTE,ISLAND_BALL} from './topbar-island.mjs';
import {HOME_OBJECTS,HOME_BUTTONS} from './home-native.mjs';
import {RECENT_CHAT_CARD} from './shared-panel.mjs';
import {DELETE_THEME_BUTTON,SHARED_BUTTON_TARGET,SHARED_DELETE_TARGET} from './shared-buttons.mjs';
import {SETTINGS_FOLD_ARROW} from './page-appearance.mjs';
import {SHARED_NATIVE_FIELD,SHARED_SELECT2_FIELD} from './shared-fields.mjs';
import {WORLD_ENTRY_CARD,WORLD_ENTRY_TITLE} from './world-entries-paint.mjs';
import {CHAT_WALLPAPER_TARGET} from './chat-wallpaper.mjs';
import {CHAT_AVATAR} from './chat-avatar.mjs';
import {AVATAR_ART_NODE,AVATAR_TEXT_NODE,visibleAvatarDecorBounds} from './avatar-decor-paint.mjs';
import {AVATAR_ATTACHED_NODE,visibleAvatarAttachment} from './avatar-attached-paint.mjs';
import {METADATA_TARGETS} from './chat-metadata.mjs';
import {OPERATION_APPEARANCE_TARGETS} from './operation-appearance.mjs';
import {GROUP_CAPTION,GROUP_CAPTION_TARGET} from './chat-metadata-paint.mjs';

const SELECT_TARGETS = {...OPERATION_APPEARANCE_TARGETS,gear:GEAR, body:BODY_TEXT, reasoning:REASONING_HEADER,reasoningBody:REASONING_BODY,reasoningActions:REASONING_ACTION_ROW,reasoningArt:REASONING_ART_NODE,
  input:INPUT_SELECTOR, composer:INPUT_SELECTOR, sendTools:SEND_TOOL_TARGET, sendFrame:SEND_FRAME,sendArt:SEND_FRAME+','+ART_SURFACE+'>img',
  cardLayout:CHAT_CARD,footerText:FOOTER_TEXT_NODE,footerArt:FOOTER_ART_NODE,cardArt:CARD_ART_NODE,swipeGroup:SWIPE_GROUP_TARGET,sharedTitles:PAGE_TITLE_TEXT,...SEND_BUTTON_TARGETS};
for (const [id,{selector}] of Object.entries(HOME_OBJECTS)) SELECT_TARGETS[id] = selector;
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
  SELECT_TARGETS[object] = TAVERN_PAGES.worldbook.root+(group === 'worldTitle' ? ','+WORLD_ENTRY_TITLE : '');
  DRAWER_TARGETS.add(object);
}
for (const group of Object.keys(presetContentGroups)) {
  const object = pageObjectId('presets',group);
  SELECT_TARGETS[object] = TAVERN_PAGES.presets.root;
  DRAWER_TARGETS.add(object);
}
SELECT_TARGETS.sharedDeleteButtons = TAVERN_DRAWERS.map(root=>root+' '+SHARED_DELETE_TARGET).join(',');
DRAWER_TARGETS.add('sharedDeleteButtons');
const deleteThemeButton = pageObjectId('settings','deleteThemeButton');
SELECT_TARGETS[deleteThemeButton] = TAVERN_PAGES.settings.root+' '+DELETE_THEME_BUTTON;
DRAWER_TARGETS.add(deleteThemeButton);
const foldArrows = pageObjectId('settings','foldArrows');
SELECT_TARGETS[foldArrows] = TAVERN_PAGES.settings.root+' '+SETTINGS_FOLD_ARROW;
DRAWER_TARGETS.add(foldArrows);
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
const regexDisclosure = '.regex_settings > .inline-drawer > .inline-drawer-toggle';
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
const nativeInteraction = 'button,input:not([type=hidden]),select,textarea,a[href],summary,.menu_button,.inline-drawer-toggle,'+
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
const MOBILE_FOCUS = 'data-huijing-v2-preview-focus';
const SCOPE = 'html[' + ACTIVE + ']';

// Confine the stable workbench's fixed-position preview to the shell and topbar.
// Keep the actual welcome, recent chats, dialogs and theme styles in the host.
export function tavernGeometry({left, top, width, height}) {
  if (width <= 0 || height < 44) return `
${SCOPE} body :is(#sheld,#top-bar,#top-settings-holder,${ISLAND_BALL}){display:none!important}
`;
  const area = `position:fixed!important;left:${left}px!important;right:auto!important;width:${width}px!important;min-width:0!important;max-width:${width}px!important;margin:0!important;transform:none!important`;
  const toolbar = 'var(--topBarBlockSize,48px)';
  const nativeBar = SCOPE+':not(['+ISLAND_ATTRIBUTE+'])';
  const viewHeight = `max(1px,calc(${height}px - ${toolbar}))`;
  return `
${SCOPE}{--huijing-v2-page-head-preview-width:${width}px}
${SCOPE} #sheld{${area};top:calc(${top}px + ${toolbar})!important;bottom:auto!important;height:${viewHeight}!important;max-height:${viewHeight}!important;min-height:0!important;z-index:10000!important}
${nativeBar} :is(#top-bar,#top-settings-holder){${area};top:${top}px!important;bottom:auto!important;z-index:10010!important}
${nativeBar} body:not(.movingUI) #top-settings-holder > .drawer > :is(${ordinaryDrawers}).openDrawer{min-width:0!important;max-width:${width}px!important}
${nativeBar} #top-settings-holder > #WI-SP-button > #WorldInfo.openDrawer{top:calc(${top}px + ${toolbar});max-height:${viewHeight}}
${nativeBar} body:not(.movingUI) #top-settings-holder > #WI-SP-button > #WorldInfo.openDrawer:not([style*="left:"],[style*="right:"]){left:${left}px;right:calc(100vw - ${left+width}px);max-width:${width}px}
${nativeBar} body:not(.movingUI) #top-settings-holder > #ai-config-button > #left-nav-panel.openDrawer{left:${left}px!important;right:auto!important;top:calc(${top}px + ${toolbar})!important;max-width:${width}px;max-height:${viewHeight}}
${nativeBar} body:not(.movingUI) #top-settings-holder > #rightNavHolder > #right-nav-panel.openDrawer{left:auto!important;right:calc(100vw - ${left+width}px)!important;top:calc(${top}px + ${toolbar})!important;max-width:${width}px;max-height:${viewHeight}}
/* Mobile native drawers default to viewport coordinates. Anchor all nine to the preview instead. */
${nativeBar}[${MOBILE}] #top-settings-holder > .drawer > :is(${drawerScope}).openDrawer{
 ${area};inset:calc(${top}px + ${toolbar}) auto auto ${left}px!important;box-sizing:border-box!important;translate:none!important;
 height:auto!important;min-height:0!important;max-height:${viewHeight}!important;overflow-y:auto!important;overscroll-behavior:contain
}
${nativeBar}[${MOBILE}] #top-settings-holder > .drawer > :is(#left-nav-panel,#right-nav-panel).openDrawer{height:${viewHeight}!important;overflow:hidden!important}
${nativeBar}[${MOBILE}] #top-settings-holder > .drawer > #Backgrounds.openDrawer #bg_tabs{min-height:0}
${nativeBar}[${MOBILE}] #top-settings-holder > .drawer > #Backgrounds.openDrawer .bg_tab_panel{min-height:0}
${SCOPE}[${MOBILE_FOCUS}] #sheld #form_sheld{display:none!important}
${SCOPE} #chat{min-height:0!important;overflow-y:auto!important;overscroll-behavior:contain}
${SCOPE} #chat[data-huijing-v2-position-dragging]{overflow-anchor:none!important}
${SCOPE} [${TARGET}]{outline:2px solid #9c9bd4!important;outline-offset:2px}
${SCOPE} [${FIELD_EXAMPLE}]{outline:2px solid #a594ca!important;outline-offset:2px;box-shadow:inset 0 0 0 3px #8e78ba2a!important}
`;
}

export function createTavernPreview(document, {onSelect, onTargetsChange, onFieldExampleHidden, artLayer, artAt, footerEntry,scopedArtLayer,footerArtAt,cardArtAt,reasoningArtAt,avatarRole,avatarTextEntry,avatarDecorAt,avatarAttachedAt,isAvatarFrameLayer,metadataRole,metadataCaptionAt,statsRole} = {}) {
  const root = document.documentElement;
  const view = document.defaultView;
  const owned = new Map();
  let geometry, observer, drawerObserver, listeners, navigation, edit = true, selected = '', selectedNode = null;
  let outlineNode = null, priorOutline = null, spaceHomeButton = null, spaceReasoning = null;
  let attachmentOwner = null;
  let fieldExample = null;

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
      return candidates[0] ?? null;
    }
    if (id === 'footerText') {
      const item = footerEntry?.();
      return Array.from(document.querySelectorAll(FOOTER_TEXT_NODE)).find(node=>node.dataset.huijingV2FooterTextId === item && visible(node)) ?? null;
    }
    if (id === 'avatarText') {
      const item = avatarTextEntry?.();
      return Array.from(document.querySelectorAll(SELECT_TARGETS[id])).find(node=>node.dataset.huijingV2AvatarTextId === item && visibleAvatarDecoration(node)) ?? null;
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
      // This only expands the list, so users can reach its editor entry without leaving Edit.
      if (element.closest(regexDisclosure)) return null;
    }
    const recent = element.closest(SELECT_TARGETS.homeRecentMaterial);
    if (visible(recent)) return {id:!element.closest(nativeInteraction) && hasSelectedText(recent) ? null : 'homeRecentMaterial',node:recent};
    const action = element.closest(welcomeAction);
    if (visible(action)) return {id:null,node:action};
    const link = element.closest('a[href]');
    const body = link?.closest(BODY_TEXT);
    if (visible(body) && !link.closest(cardControls))
      return {id:hasSelectedText(body) ? null : 'body',node:body};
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
    const labelControl = element.closest('label')?.control;
    const control = element.closest(nativeInteraction) ?? labelControl;
    if (control && drawer.contains(control) && visible(control)) {
      const field = sharedPageFields.map(selector=>element.closest(selector)).find(Boolean);
      const node = field ?? control;
      const worldEntry = page === 'worldbook' && node.closest(WORLD_ENTRY_CARD);
      if (worldEntry && node.matches(WORLD_ENTRY_TITLE)) return {id:pageObjectId(page,'worldTitle'),node};
      if (node.matches(drawerTextControl)) return {id:pageObjectId(page,'text'),node};
      if (worldEntry) return {id:null,node};
      if (field || node.matches(SHARED_NATIVE_FIELD)) return {id:pageObjectId(page,'fields'),node};
      if (page === 'settings' && element.closest(SETTINGS_FOLD_ARROW)) return {id:foldArrows,node:control};
      if (page === 'settings' && node.matches(DELETE_THEME_BUTTON)) return {id:pageObjectId(page,'deleteThemeButton'),node};
      if (node.matches(SHARED_DELETE_TARGET)) return {id:'sharedDeleteButtons',node};
      if (node.matches(SHARED_BUTTON_TARGET)) return {id:pageObjectId(page,'buttons'),node};
      return {id:null,node};
    }
    return element === drawer ? {id:pageObjectId(page,'panel'),node:drawer} : null;
  }
  function editControl(event,control) {
    intercept(event);
    if (control.id) onSelect?.(control.id,control.node);
  }
  function pointerDown(event) {
    if (event.button !== 0) return;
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
  function target(event) {
    if (!edit || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return null;
    const element = event.target;
    if (typeof element?.closest !== 'function') return null;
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
    const action = element.closest(MESSAGE_BUTTON_TARGETS);
    if (visible(action) && !action.matches('[hidden],[disabled],[aria-disabled="true"],.disabled') &&
        !document.getSelection?.()?.toString()) return {id:'messageButtons',node:action};
    if (visible(tool) && !tool.matches('[hidden],[disabled],[aria-disabled="true"]')) return {id:tool.id,node:tool};
    for (const [id,selector] of [['metadataName',METADATA_TARGETS.name],['metadataTime',METADATA_TARGETS.time]]) {
      const node = element.closest(selector);
      if (node?.textContent.trim() && visible(node) && !document.getSelection?.()?.toString()) return {id,node};
    }
    if (visible(avatar) && !avatar.matches('[hidden],[aria-disabled="true"]')) {
      const attachment = !element.closest('a,button,input,select,textarea,[role=button]') && avatarAttachedAt?.(event,true);
      return attachment ? {id:isAvatarFrameLayer?.(attachment.dataset.huijingArtLayer) ? 'avatarFraming' : 'avatarAttached',node:isAvatarFrameLayer?.(attachment.dataset.huijingArtLayer) ? avatar : attachment} : {id:selected === 'avatarFraming' ? 'avatarFraming' : 'avatarPhoto',node:avatar};
    }
    if (visible(area)) return !area.disabled && !area.readOnly ? {id:'input',node:area} : null;
    if (element.matches('#form_sheld,#send_form,#nonQRFormItems,#leftSendForm,#rightSendForm')) {
      const frame = element.closest(SEND_FRAME) ?? element.querySelector(SEND_FRAME);
      if (visible(frame)) {
        const artwork = artAt?.(event);
        return artwork ? {id:'sendArt',node:artwork} : {id:'sendFrame',node:frame};
      }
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
    if (!interactive && !element.closest(cardControls) && !document.getSelection?.()?.toString()) {
      if (!element.closest('.name_text,.timestamp')) {
        const groupCaption = metadataCaptionAt?.(event);
        if (groupCaption) return {id:'avatarText',node:groupCaption};
        const attachment = avatarAttachedAt?.(event,false);
        if (attachment) return isAvatarFrameLayer?.(attachment.dataset.huijingArtLayer)
          ? {id:'avatarFraming',node:attachment.closest('.mes')?.querySelector(CHAT_AVATAR)} : {id:'avatarAttached',node:attachment};
        const avatarDecor = avatarDecorAt?.(event);
        if (avatarDecor) return avatarDecor;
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
    if (!interactive && element.matches(CHAT_CARD) && visible(element) && !document.getSelection?.()?.toString()) return {id:'cardLayout',node:element};
    return null;
  }
  function intercept(event) { event.preventDefault(); event.stopImmediatePropagation(); }
  function handleClick(event) {
    if (navigation.dispatching || event.button !== 0) return;
    // The welcome renderer dispatches this click itself to restore the expanded list.
    if (!event.isTrusted && event.target.closest?.('#chat > .welcomePanel .showMoreChats')) return;
    const control = previewControl(event.target);
    if (control) {
      const title = event.isTrusted && event.target.closest?.(drawerScope) ? target(event) : null;
      editControl(event,title ?? control);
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
      document.addEventListener('pointerdown',pointerDown,capture);
      document.addEventListener('mousedown',pointerDown,capture);
      document.addEventListener('keydown',keyDown,capture);
      document.addEventListener('keyup',keyUp,capture);
      for (const type of ['beforeinput','paste','cut','drop']) document.addEventListener(type,protectTextChange,capture);
      document.addEventListener('wheel',protectNumberWheel,{...capture,passive:false});
      if (view.MutationObserver) {
        const observed = '.welcomePanel,.welcomeHeaderTitle,.welcomeHeaderLogo,.welcomeHeaderVersionDisplay,.recentChat,[data-huijing-v2-page-head="home"],'+welcomeButtons+',.mes,.mes_text,.mes_reasoning_details,.mesAvatarWrapper,.mesAvatarWrapper > .avatar,.mes_block > .ch_name,#send_textarea,#send_form,#form_sheld,#options_button,#extensionsMenuButton,#send_but,#mes_stop,[data-huijing-v2-footer-text],[data-huijing-v2-footer-text-id],[data-huijing-v2-card-art],[data-huijing-v2-reasoning-art],[data-huijing-v2-avatar-text-id],[data-huijing-v2-swipe-group],.swipes-counter,.swipe_left,.swipe_right,img[data-huijing-art-layer],[data-huijing-v2-stats-row],'+statElements;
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
      const css = tavernGeometry(bounds);
      if (geometry.textContent !== css) geometry.textContent = css;
      checkFieldExample();
    },
    mobileLayout(mobile,focusMobile) {
      if (root.hasAttribute(MOBILE)!==mobile) root.toggleAttribute(MOBILE,mobile);
      if (root.hasAttribute(MOBILE_FOCUS)!==focusMobile) root.toggleAttribute(MOBILE_FOCUS,focusMobile);
    },
    present(nextEdit,nextSelected,node) {
      if (navigation && (!nextEdit || nextSelected !== selected)) navigation.pending = null;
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
    targetFor(id) { return id === selected && selectedNode ? selectedNode : renderedTarget(id); },
    available(id) { return !!renderedTarget(id); },
    showPageFieldExample,clearFieldExample,
    openPage(id) { return requestPage(id,true); },
    closePage(id) { return requestPage(id,false); },
    waitForPageNavigation() { return navigation?.task; },
    stop() {
      if (!listeners) return;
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
      geometry?.remove();
      geometry = null;
      root.removeAttribute(MOBILE);
      root.removeAttribute(MOBILE_FOCUS);
      root.removeAttribute(ACTIVE);
    },
  };
}
