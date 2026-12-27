// The theme supplies all layout and handle artwork. With no runtime, CSS
// falls back to fixed navigation and every native button stays available.
const owner = Symbol.for('huijing.navigation');
const active = 'data-hj-nav-active';
const folded = 'data-hj-nav-collapsed';

export function installNavigation(doc, {isChat} = {}) {
  const win = doc.defaultView, root = doc.documentElement;
  doc[owner]?.destroy();
  const button = doc.createElement('button');
  button.type = 'button';
  button.id = 'hj-nav-toggle';
  button.setAttribute('aria-controls', 'top-settings-holder');
  const context = () => win.SillyTavern?.getContext?.();
  const themeName = () => doc.getElementById('themes')?.value;
  const themeStyle = () => doc.getElementById('custom-style');
  let name = themeName(), blocked = false, destroyed = false, queued = false;
  let signature, scene, collapsed, watchedChat;
  const unsubscribe = [];
  function paint(value) {
    collapsed = value;
    const label = value ? '展开导航栏' : '收起导航栏';
    button.title = label;
    button.setAttribute('aria-label', label);
    button.setAttribute('aria-expanded', String(!value));
    if (!button.isConnected) doc.body.append(button);
    root.toggleAttribute(active, true);
    root.toggleAttribute(folded, value);
  }
  function toggle() { paint(!collapsed); }
  button.addEventListener('click', toggle);
  function clear() {
    root.removeAttribute(folded);
    root.removeAttribute(active);
    button.remove();
    signature = scene = watchedChat = undefined;
    chatObserver.disconnect();
  }
  function currentScene(chat) {
    if (isChat) return !!isChat();
    const host = context();
    // A new identity is an entry even when changing from one chat to another.
    if (host?.getCurrentChatId) return host.getCurrentChatId() || false;
    if (chat?.classList.contains('chat_opened')) return true;
    return !!chat?.querySelector(':scope > .mes') && !chat.querySelector(':scope > .welcomePanel');
  }
  function refresh() {
    if (destroyed) return;
    const css = win.getComputedStyle(root);
    const read = key => css.getPropertyValue('--hj-nav-' + key).trim();
    const side = read('position'), mode = read('mode');
    if (blocked || !['left','right'].includes(side) || !['manual','auto'].includes(mode) ||
        !doc.body || !doc.getElementById('top-settings-holder')) {
      clear();
      return;
    }
    const chat = doc.getElementById('chat');
    if (chat !== watchedChat) {
      chatObserver.disconnect();
      watchedChat = chat;
      if (chat) chatObserver.observe(chat, {childList:true, attributes:true, attributeFilter:['class','data-hj-page']});
    }
    const next = [side, mode, read('expand'), themeName()].join('|');
    const nextScene = mode === 'auto' && currentScene(chat);
    // Do not override a manual reopen on message insertions or repaint.
    if (signature !== next || scene !== nextScene || !button.isConnected)
      paint(signature !== next || scene !== nextScene ? !!nextScene : collapsed);
    signature = next;
    scene = nextScene;
  }
  function schedule() {
    if (queued || destroyed) return;
    queued = true;
    win.queueMicrotask(() => { queued = false; refresh(); });
  }
  const chatObserver = new win.MutationObserver(schedule);
  function onThemeChange(event) {
    if (event.target.id !== 'themes' || name === themeName()) return;
    name = themeName();
    // A native theme may omit custom_css. Do not reuse the last interaction.
    blocked = !!themeStyle();
    clear();
    schedule();
  }
  const themeObserver = new win.MutationObserver(records => {
    if (!records.some(r => r.target.id === 'custom-style' || r.target.parentElement?.id === 'custom-style' ||
        [...r.addedNodes, ...r.removedNodes].some(n => n.id === 'custom-style'))) return;
    blocked = false;
    name = themeName();
    schedule();
  });
  themeObserver.observe(doc.head, {childList:true, subtree:true, characterData:true});
  doc.addEventListener('change', onThemeChange, true);
  win.addEventListener('resize', schedule);
  const host = context();
  for (const type of ['CHAT_CHANGED','APP_READY','THEME_UPDATED']) {
    const event = host?.eventTypes?.[type], bus = host?.eventSource;
    if (!event || !bus?.on) continue;
    bus.on(event, schedule);
    unsubscribe.push(() => (bus.removeListener ?? bus.off)?.call(bus, event, schedule));
  }
  function destroy() {
    if (destroyed) return;
    destroyed = true;
    themeObserver.disconnect();
    doc.removeEventListener('change', onThemeChange, true);
    win.removeEventListener('resize', schedule);
    button.removeEventListener('click', toggle);
    clear();
    unsubscribe.forEach(off => off());
    delete doc[owner];
  }
  const api = {refresh, destroy};
  doc[owner] = api;
  refresh();
  return api;
}
