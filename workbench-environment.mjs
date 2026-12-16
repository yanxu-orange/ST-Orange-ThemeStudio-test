import {mobileLayoutShare} from './workbench-mobile.mjs';

export const WORKBENCH_PREFERENCES_KEY = 'huijing.workbench.v2.environment';
export const defaultPreferences = {scrollbars:false,floating:true,wand:false,extensions:false,mobileShare:54,snap:true,showTavernBackground:false};
const entryTargets = {wand:'#extensionsMenu',extensions:'#huijing-extension-workbench-actions, #extensions_settings:not(.huijing-extension-managed)'};
const entryOpeners = {wand:'#extensionsMenuButton',extensions:'#extensions-settings-button > .drawer-toggle'};
const entries = ['floating',...Object.keys(entryTargets)];
const entryLabels = {floating:'悬浮入口',wand:'魔棒菜单',extensions:'扩展页面'};
export const birdMark = new URL('./materials/workbench/toolbar-birds.png',import.meta.url).href;
export const featherMark = new URL('./materials/workbench/feather.png',import.meta.url).href;

const record = value=>!!value && typeof value === 'object' && !Array.isArray(value);
export function normalizeWorkbenchPreferences(value) {
  if (!record(value)) return {...defaultPreferences};
  const result = Object.fromEntries(Object.entries(defaultPreferences).map(([key,fallback])=>[
    key,typeof value[key] === 'boolean' ? value[key] : fallback,
  ]));
  result.mobileShare = mobileLayoutShare(value.mobileShare);
  if (!entries.some(key=>result[key])) result.floating = true;
  return result;
}

export const workbenchSettingsMarkup = `<section class="workbench-settings" data-workbench-settings hidden>
  <header class="layer-panel-heading"><h2>工作台</h2><button type="button" data-workbench-settings-close>关闭工作台设置</button></header>
  <p class="subtle">设置保存在当前浏览器。</p>
  <fieldset data-mobile-height-preference hidden><legend>手机工作台</legend><button type="button" data-reset-mobile-share>重置工作台比例</button></fieldset>
  <fieldset><legend>画布</legend><label><input type="checkbox" data-workbench-pref="snap">拖动时吸附边缘与中线</label>
    <label><input type="checkbox" data-workbench-pref="showTavernBackground">显示酒馆背景</label></fieldset>
  <fieldset><legend>滚动条</legend><label><input type="checkbox" data-workbench-pref="scrollbars">隐藏滚动条</label></fieldset>
  <fieldset><legend>工坊入口</legend>${entries.map(key=>`<label><input type="checkbox" data-workbench-pref="${key}">${entryLabels[key]}</label>`).join('')}</fieldset>
  <p role="status" data-workbench-preference-status></p>
</section>`;

export function createWorkbenchEnvironment(document,root,{open,stop,onClose,onBackgroundChange,settingsAnchor=button=>button}={}) {
  const view = document.defaultView;
  const workbench = root.querySelector('.workbench'), launcher = root.querySelector('.launcher');
  const settings = root.querySelector('[data-workbench-settings]');
  const controls = [...settings.querySelectorAll('[data-workbench-pref]')];
  const status = settings.querySelector('[data-workbench-preference-status]');
  const button = root.querySelector('[data-workbench-settings-button]');
  const stopScrollbars = document.createElement('style');
  stopScrollbars.dataset.huijingV2WorkbenchScrollbars = '';
  stopScrollbars.textContent = 'html[data-huijing-v2-preview] #chat{scrollbar-width:none!important}';
  let value, opened = false, applied = false, ready = false, busy = true, report = '';
  const installed = new Map();
  try { value = normalizeWorkbenchPreferences(JSON.parse(view.localStorage.getItem(WORKBENCH_PREFERENCES_KEY))); }
  catch { value = {...defaultPreferences};report = '未能读取本机工作台设置，已使用默认设置。'; }

  function entry(key) {
    const previous = installed.get(key), target = document.querySelector(entryTargets[key]);
    if (!target || !value[key]) {
      previous?.node.remove();
      installed.delete(key);
      return;
    }
    if (previous?.node.parentElement === target) return;
    previous?.node.remove();
    const node = document.createElement('div');
    node.className = key === 'wand' ? 'extension_container' : 'extension_container flex-container flexGap5';
    node.dataset.huijingV2WorkbenchEntry = key;
    function control(action) {
      const row = document.createElement(key==='extensions'?'button':'div');
      if(key==='extensions')row.type='button';
      row.className = key === 'wand' ? 'interactable' : 'menu_button menu_button_icon';
      row.tabIndex = 0;
      row.setAttribute('role','button');
      row.addEventListener('click',event=>{
        if (row.getAttribute('aria-disabled') === 'true') {
          event.preventDefault();
          return;
        }
        action?.();
      });
      row.addEventListener('keydown',event=>{
        if (key!=='extensions' && event.key === ' ' && !event.repeat) {
          event.preventDefault();
          row.click();
        }
      });
      node.append(row);
      return row;
    }
    const openButton = control(open), stopButton = control(stop);
    if (key === 'wand') {
      const icon = document.createElement('img');
      icon.className = 'extensionsMenuExtensionButton';
      icon.alt = '';
      icon.src = new URL('./materials/workbench/workshop-butterfly.svg',import.meta.url).href;
      openButton.append(icon);
    } else {
      const icon = document.createElement('i');
      icon.className = 'fa-solid fa-palette';
      icon.setAttribute('aria-hidden','true');
      openButton.append(icon);
    }
    const label = document.createElement('span');
    label.textContent = key === 'wand' ? '绘境' : '打开绘境';
    openButton.append(label);
    if (key === 'wand') {
      const icon = document.createElement('i');
      icon.className = 'fa-solid fa-pause extensionsMenuExtensionButton';
      icon.setAttribute('aria-hidden','true');
      stopButton.append(icon);
    }
    const stopLabel = document.createElement('span');
    stopLabel.textContent = '停用美化';
    stopButton.append(stopLabel);
    target.append(node);
    installed.set(key,{node,openButton,stopButton});
  }

  function available(key) {
    if (key === 'floating') return true;
    const opener = document.querySelector(entryOpeners[key]);
    return !!document.querySelector(entryTargets[key]) && !!opener?.getClientRects().length &&
      view.getComputedStyle(opener).visibility === 'visible';
  }

  function sync(next) {
    if (next) ({opened,applied,ready,busy} = next);
    for (const key of Object.keys(entryTargets)) entry(key);
    const canHideFloat = entries.some(key=>key !== 'floating' && value[key] && available(key));
    launcher.hidden = opened || !value.floating && canHideFloat;
    for (const {openButton,stopButton} of installed.values()) {
      for (const [row,disabled] of [[openButton,!ready],[stopButton,busy]]) {
        row.classList.toggle('disabled',disabled);
        row.setAttribute('aria-disabled',String(disabled));
        row.tabIndex = disabled ? -1 : 0;
      }
      stopButton.hidden = !applied || opened;
      stopButton.style.display = stopButton.hidden ? 'none' : '';
    }
    workbench.toggleAttribute('data-workbench-hide-scrollbars',value.scrollbars);
    workbench.toggleAttribute('data-workbench-show-tavern-background',value.showTavernBackground);
    if (opened && value.scrollbars) {
      if (!stopScrollbars.isConnected) document.head.append(stopScrollbars);
    } else stopScrollbars.remove();
    for (const control of controls) control.checked = value[control.dataset.workbenchPref];
    status.textContent = report;
  }

  function save(next) {
    try {
      view.localStorage.setItem(WORKBENCH_PREFERENCES_KEY,JSON.stringify(next));
      value = next;
      report = '';
      return true;
    } catch { report = '未能保存本机工作台设置。';return false; }
    finally { sync(); }
  }
  for (const control of controls) control.addEventListener('change',()=>{
    const next = {...value,[control.dataset.workbenchPref]:control.checked};
    if (control.dataset.workbenchPref==='showTavernBackground' || entries.some(key=>next[key] && available(key))) {
      const backgroundChanged = next.showTavernBackground !== value.showTavernBackground;
      if (save(next) && backgroundChanged) onBackgroundChange?.();
    }
    else {
      report = '请至少保留一个当前可用的工坊入口。';
      sync();
    }
  });
  const outerTargets = [...Object.values(entryTargets),...Object.values(entryOpeners),'#extensions-settings-button'].join(',');
  const attributes = new view.MutationObserver(()=>sync());
  const openerSizes = new view.ResizeObserver(()=>sync());
  function watchOpeners() {
    attributes.disconnect();
    openerSizes.disconnect();
    const owners = new Set();
    for (const selector of Object.values(entryOpeners)) {
      const opener = document.querySelector(selector);
      if (opener) openerSizes.observe(opener);
      for (let node = opener; node; node = node.parentElement) owners.add(node);
    }
    for (const node of owners) attributes.observe(node,{attributes:true,attributeFilter:['class','hidden','style']});
  }
  const observer = new view.MutationObserver(records=>{
    if (!records.some(record=>[...record.addedNodes,...record.removedNodes].some(node=>
      node.nodeType === 1 && (node.matches(outerTargets+',[data-huijing-v2-workbench-entry]') || node.querySelector(outerTargets))))) return;
    watchOpeners();
    sync();
  });
  observer.observe(document.body,{subtree:true,childList:true});
  watchOpeners();
  settings.querySelector('[data-workbench-settings-close]').addEventListener('click',()=>onClose?.(true));
  sync();
  return {
    sync,
    get active() { return !settings.hidden; },
    get mobileShare() { return value.mobileShare; },
    get snap() { return value.snap; },
    saveMobileShare(share) { return save({...value,mobileShare:mobileLayoutShare(share)}); },
    show() {
      settings.hidden = false;
      button.setAttribute('aria-pressed','true');
      controls[0].focus({preventScroll:true});
    },
    close(returnFocus=false) {
      if (settings.hidden) return;
      settings.hidden = true;
      button.setAttribute('aria-pressed','false');
      if (returnFocus) settingsAnchor(button).focus({preventScroll:true});
    },
    focusEntry() {
      if (!launcher.hidden) { launcher.querySelector('[data-open]').focus({preventScroll:true});return; }
      const fallback = [...installed.values()].find(({openButton})=>openButton.getAttribute('aria-disabled') !== 'true' && openButton.getClientRects().length);
      if (fallback) fallback.openButton.focus({preventScroll:true});
      else {
        const key = Object.keys(entryOpeners).find(key=>value[key] && available(key));
        if (key) document.querySelector(entryOpeners[key]).focus({preventScroll:true});
      }
    },
  };
}

export function attachDirectorySearch(directory) {
  const input = directory.querySelector('[data-directory-search]');
  const feedback = directory.querySelector('[data-directory-search-status]');
  const branches = [...directory.querySelectorAll('details')];
  const choices = [...directory.querySelectorAll('[data-object]')].map(button=>{
    const ancestors = [];
    for (let branch = button.closest('details'); branch; branch = branch.parentElement.closest('details')) ancestors.push(branch);
    const sections = ancestors.map(branch=>branch.querySelector(':scope > summary').textContent.trim()).reverse();
    const path = button.ownerDocument.createElement('span');
    path.dataset.directoryPath = '';
    path.setAttribute('aria-hidden','true');
    path.textContent = sections.join(' › ');
    return {button,ancestors,path,text:[...sections,button.textContent,button.dataset.directoryKeywords ?? ''].join(' ').toLocaleLowerCase()};
  });
  function showPath(button,path,show) {
    if (show && path.textContent) {
      if (!path.parentElement) button.append(path);
      button.setAttribute('aria-description',path.textContent);
    } else {
      path.remove();
      button.removeAttribute('aria-description');
    }
  }
  let before;
  function filter() {
    const terms = input.value.toLocaleLowerCase().split(/[\s›/]+/u).filter(Boolean);
    if (!terms.length) {
      if (!before) return;
      for (const {button,path} of choices) {
        button.hidden = false;
        showPath(button,path,false);
      }
      for (const branch of branches) {
        branch.hidden = false;
        branch.open = before.get(branch);
      }
      before = undefined;
      feedback.textContent = '';
      return;
    }
    before ??= new Map(branches.map(branch=>[branch,branch.open]));
    const shown = new Set();
    let count = 0;
    for (const {button,ancestors,path,text} of choices) {
      button.hidden = !terms.every(term=>text.includes(term));
      showPath(button,path,!button.hidden);
      if (button.hidden) continue;
      count++;
      for (const branch of ancestors) shown.add(branch);
    }
    for (const branch of branches) {
      branch.hidden = !shown.has(branch);
      if (!branch.hidden) branch.open = true;
    }
    feedback.textContent = count ? '' : '没有找到匹配的设置。';
  }
  input.addEventListener('input',filter);
  input.addEventListener('keydown',event=>{
    if (event.key !== 'Escape' || event.isComposing || !input.value) return;
    event.preventDefault();
    event.stopPropagation();
    input.value = '';
    filter();
  });
}
