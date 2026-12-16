const entryId = decodeURIComponent(new URL('.', import.meta.url).pathname.split('/').filter(Boolean).pop() ?? '');
export function installExtensionDrawer(document) {
  const drawer = document.querySelector('#rm_extensions_block');
  const settings = drawer?.querySelector('#extensions_settings');
  const notify = drawer?.querySelector('#extensions_notify_updates');
  const manage = drawer?.querySelector('#extensions_details');
  if (!settings || !notify || !manage || document.getElementById('huijing-extension-workbench-actions')) return;
  const header = manage.parentElement;
  header.classList.add('huijing-extension-native-actions');
  settings.classList.add('huijing-extension-managed');
  const create = (tag, text, cls) => {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    if (cls) el.className = cls;
    return el;
  };
  const style = create('style');
  style.textContent = `
  #rm_extensions_block .huijing-extension-native-actions{display:grid;grid-template-columns:minmax(0,1fr) auto auto;column-gap:.5em;row-gap:.4em;align-items:center}
  #rm_extensions_block .huijing-extension-native-actions>h3{white-space:nowrap}
  #rm_extensions_block .huijing-extension-native-actions>#extensions_details{grid-row:1;grid-column:2}
  #rm_extensions_block .huijing-extension-native-actions>#third_party_extension_button{grid-row:1;grid-column:3}
  #rm_extensions_block .huijing-extension-native-actions :is(#extensions_details,#third_party_extension_button){justify-content:center;margin:0;min-height:2.5em;min-width:0}
  #rm_extensions_block .huijing-extension-native-actions>label{grid-column:1/-1;min-width:0;margin:0}
  #rm_extensions_block .huijing-extension-card{flex:0 0 100%;min-width:0;box-sizing:border-box;padding:.55em .65em;border:1px solid var(--SmartThemeBorderColor);margin:0;display:grid;gap:.35em}
  #rm_extensions_block .huijing-extension-card>div{display:flex;align-items:center;gap:.42em .65em;flex-wrap:wrap}
  #rm_extensions_block .huijing-extension-card [role=status]{font-size:.9em}
  #rm_extensions_block .huijing-extension-card button,#rm_extensions_block .huijing-extension-card .menu_button{display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;flex:0 0 auto;width:auto;min-width:max-content;white-space:nowrap;padding:.22em .58em;margin:0;min-height:2.45em}
  #rm_extensions_block .huijing-extension-card button[hidden]{display:none}
  #rm_extensions_block .huijing-extension-card [data-huijing-v2-workbench-entry]{margin:0;min-height:0;padding:0;gap:.4em}
  @media(max-width:550px){
    #rm_extensions_block .huijing-extension-native-actions{grid-template-columns:repeat(2,minmax(0,1fr))}
    #rm_extensions_block .huijing-extension-native-actions>h3{grid-column:1/-1}
    #rm_extensions_block .huijing-extension-native-actions>#extensions_details{grid-row:3;grid-column:1}
    #rm_extensions_block .huijing-extension-native-actions>#third_party_extension_button{grid-row:3;grid-column:2}
    #rm_extensions_block .huijing-extension-native-actions :is(#extensions_details,#third_party_extension_button){width:100%;min-height:36px}
    #rm_extensions_block .huijing-extension-card button{min-height:36px}
  }`;
  document.head.append(style);
  const card = create('section', null, 'huijing-extension-card');
  const titleRow = create('div'), actions = create('div');
  const title = create('strong', '绘境'), status = create('span');
  status.setAttribute('role', 'status');
  titleRow.append(title,status);
  actions.id = 'huijing-extension-workbench-actions';
  const check = create('button','检查更新','menu_button');
  const update = create('button','前往更新','menu_button');
  check.type = update.type = 'button';
  update.hidden = true;
  actions.append(check,update);
  card.append(titleRow,actions);
  header.after(card);

  const win = document.defaultView;
  let canUpdate = false, autoChecked = false, current = '';
  const tell = msg => { status.textContent = [current,msg].filter(Boolean).join(' · '); };
  const app = () => import('/script.js');
  async function checkVersion() {
    if (check.disabled) return;
    check.disabled = true; update.hidden = true; canUpdate = false; tell('正在检查更新');
    try {
      const {getRequestHeaders} = await app();
      const [{getExtensionManifest}, {isAdmin}] = await Promise.all([import('/scripts/extensions.js'), import('/scripts/user.js')]);
      current = getExtensionManifest('third-party/'+entryId)?.version ?? '';
      const source = await win.fetch('/api/extensions/discover');
      if (!source.ok) throw Error('discover failed');
      const installed = (await source.json()).find(x=>x.name==='third-party/'+entryId && ['local','global'].includes(x.type));
      if (!installed) { tell('请在扩展管理中检查'); return; }
      const result = await win.fetch('/api/extensions/version', {method:'POST',headers:getRequestHeaders(),
        body:JSON.stringify({extensionName:entryId,global:installed.type==='global'})});
      if (!result.ok) throw Error('version check failed');
      const data = await result.json();
      if (!data.currentCommitHash || !data.remoteUrl) { tell('当前安装方式不支持在线更新'); return; }
      if (data.isUpToDate === true) { tell('已是最新版本'); return; }
      if (data.isUpToDate !== false) throw Error('invalid result');
      canUpdate = installed.type !== 'global' || isAdmin();
      update.hidden = !canUpdate;
      tell(canUpdate ? '有新版本' : '有新版本，由管理员更新');
    } catch { tell('检查失败，可重试'); }
    finally { check.disabled = false; }
  }
  check.addEventListener('click',checkVersion);
  update.addEventListener('click',()=>{
    if (!canUpdate) return;
    // Open Tavern's own update UI. The user still chooses to apply the update there.
    manage.click();
    let timer;
    const observer = new win.MutationObserver(() => {
      const target = [...document.querySelectorAll('.extensions_info .btn_update:not(.displayNone)')].find(b=>b.dataset.name==='/'+entryId||b.dataset.name===entryId||b.dataset.name==='third-party/'+entryId);
      if (!target) return;
      observer.disconnect(); win.clearTimeout(timer);
      target.scrollIntoView({block:'center'}); target.focus({preventScroll:true});
    });
    observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
    timer = win.setTimeout(()=>observer.disconnect(),8000);
  });
  const checkWhenOpened = () => {
    if (autoChecked || !notify.checked || !drawer.classList.contains('openDrawer')) return;
    autoChecked = true; void checkVersion();
  };
  new win.MutationObserver(checkWhenOpened).observe(drawer,{attributes:true,attributeFilter:['class']});
  notify.addEventListener('change',checkWhenOpened);
}
