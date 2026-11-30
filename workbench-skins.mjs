export const WORKBENCH_SKIN_KEY = 'orange.theme-lab.workbench-skin.v1';
const SKINS = [['classic', '素净'], ['bird', '小肥啾']];
const decoration = name => new URL('./materials/workbench/' + name, import.meta.url).href;

const STYLE = `
.asset-library-card{display:grid;grid-template-columns:52px minmax(0,1fr);gap:8px;padding:10px;border:1px solid #d5ded7;border-radius:10px;margin-bottom:8px}
.asset-library-card img{width:52px;height:52px;object-fit:contain}
.asset-library-card .asset-library-name{margin:0 0 4px;overflow-wrap:anywhere}
.bar .menu .workbench-skin-setting,.asset-batch-actions,.asset-batch-check,.material-bird-title{display:none}
@media(min-width:701px){
 .bar .menu .workbench-skin-setting{display:grid}
 :is(.work-library,.combination-library){
  inset:88px 18px 18px auto;width:var(--wb-panel-width,400px);height:auto;padding:0;border:1px solid var(--line)
 }
 :is(.work-library-card,.combination-library-inner){max-width:none;padding:0 16px 16px}
 :is(.work-library-heading,.combination-heading){
  gap:6px;justify-content:flex-start;margin:0 -16px 12px;padding:12px 16px;border-bottom:1px solid var(--line)
 }
 :is(.work-library-heading,.combination-heading) h2{margin-right:auto;font-size:19px}
 :host(:not([data-workbench-skin=bird])){
  --paper:#fff;--line:#e4e1d9;--classic-selected:#e9eee9
 }
 :host(:not([data-workbench-skin=bird])) :is(.bar,.panel,.flow-overlay){box-shadow:none}
 :host(:not([data-workbench-skin=bird])) :is(.bar .menu,.work-library,.combination-library,.otl-theme-export,.otl-export-name,.workbench-exit){background:var(--paper);color:inherit}
 :host(:not([data-workbench-skin=bird])) :is(.panel-head,.desktop-directory-head,.desktop-directory-tree [data-desktop-page],.work-library-heading,.combination-heading){background:var(--property-surface)}
 :host(:not([data-workbench-skin=bird])) .bar .menu .menu-group+.menu-group{border:0;padding-top:6px}
 :host(:not([data-workbench-skin=bird])) .bar .menu .menu-group>h3{padding:5px 8px;background:var(--property-surface)}
 :host(:not([data-workbench-skin=bird])) .bar .menu .menu-group>button{border-color:transparent;min-height:36px}
 :host(:not([data-workbench-skin=bird])) .flow-card [data-flow=back]{position:absolute;top:14px;right:16px;text-align:center;margin:0}
 :host(:not([data-workbench-skin=bird])) :is(.work-library-item,.combination-item,.asset-library-card){background:var(--paper);border-color:var(--line);border-radius:0}
 :host(:not([data-workbench-skin=bird])) :is(.combination-preview,.combination-conflict,.material-card img){background:var(--property-surface)}
 :host(:not([data-workbench-skin=bird])) :is(.work-library-badge,.region-layer-row.selected){background:var(--classic-selected)}
 :host(:not([data-workbench-skin=bird])) :is(.material-filters,.material-categories) button[aria-pressed=true]{background:var(--classic-selected);border-color:var(--accent);color:#30483e}
 :host([data-workbench-skin=bird]){
  color:#292f65;--ink:#292f65;--paper:#fff;--line:#dddff1;--muted:#666980;--accent:#6669a5;
  --bird-group:#f8f8fc;--bird-section-heading:#e9eaf7;--bird-selected:#edeafb;--bird-hover:#f5f4fb;--bird-backdrop:#25264124
 }
 :host([data-workbench-skin=bird]) :is(.bar,.panel,.flow-overlay){box-shadow:none;border-radius:5px}
 :host([data-workbench-skin=bird]) .bar strong{display:flex;align-items:center;gap:9px;font:700 20px/1.25 "Songti SC","SimSun",serif}
 :host([data-workbench-skin=bird]) .bar strong::after{content:"";display:block;width:79px;height:39px;background:url("${decoration('toolbar-birds.png')}") center/contain no-repeat;pointer-events:none}
 :host([data-workbench-skin=bird]) :is(button,input:not([type=range]),select,textarea,.bar summary){border-radius:4px}
 :host([data-workbench-skin=bird]) button:hover:not(:disabled){background:var(--bird-hover)}
 :host([data-workbench-skin=bird]) :is(button.primary,button[aria-pressed=true]):hover:not(:disabled){background:#565b99;border-color:#565b99;color:white}
 :host([data-workbench-skin=bird]) :is(.bar .menu,.panel-head,.flow-overlay,.work-library,.combination-library){background:var(--paper);color:var(--ink)}
 :host([data-workbench-skin=bird]) .bar .menu{width:280px;border-radius:5px;box-shadow:none}
 :host([data-workbench-skin=bird]) .bar .menu .menu-group+.menu-group{border-top:0;padding-top:6px}
 :host([data-workbench-skin=bird]) .bar .menu .menu-group>h3{background:var(--bird-group);color:var(--ink);padding:5px 8px}
 :host([data-workbench-skin=bird]) .bar .menu .menu-group>button{border-color:transparent}
 :host([data-workbench-skin=bird]) .panel-head .desktop-breadcrumb button:hover{background:var(--bird-hover)}
 :host([data-workbench-skin=bird]) .panel-head .region-tools button{border-color:var(--line);text-decoration:none}
 :host([data-workbench-skin=bird]) .fields .kind-tabs button[aria-pressed=true],
 :host([data-workbench-skin=bird]) .fields .kind-tabs button[aria-pressed=true]:hover:not(:disabled),
 :host([data-workbench-skin=bird]) .avatar-composition-row[data-selected=true]{background:var(--bird-selected);border-color:var(--accent);color:var(--ink)}
 :host([data-workbench-skin=bird]) .avatar-composition-divider{background:var(--bird-group)}
 :host([data-workbench-skin=bird]) .splitter{background:#f2f2fa}
 :host([data-workbench-skin=bird]) .splitter::after{background:#b8bbd8}
 :host([data-workbench-skin=bird]) .flow-overlay{isolation:isolate}
 :host([data-workbench-skin=bird]) .flow-overlay::after{content:"";position:absolute;z-index:-1;inset:43% 2% 2%;background:url("${decoration('studio.webp')}") center bottom/contain no-repeat;pointer-events:none}
 :host([data-workbench-skin=bird]) .flow-card{max-width:none;margin:clamp(28px,8vh,85px) auto 0}
 :host([data-workbench-skin=bird]) .flow-card h2{font:700 clamp(24px,3vw,42px)/1.2 "Songti SC","SimSun",serif}
 :host([data-workbench-skin=bird]) .flow-card [data-flow=back]{position:absolute;top:20px;right:20px;margin:0;min-width:44px;text-align:center}
 :host([data-workbench-skin=bird]) .flow-card [data-flow=continue]{width:auto}
 :host([data-workbench-skin=bird]) .property-surface{display:block}
 :host([data-workbench-skin=bird]) .header-canvas-mobile-heading{display:block}
 :host([data-workbench-skin=bird]) .fields :is(.property-surface,.name-setting-section,.font-link-group){
  margin:0 0 13px;padding:0 11px 11px;border:1px solid var(--line);border-radius:5px;background:var(--paper)
 }
 :host([data-workbench-skin=bird]) .fields :is(.property-surface,.name-setting-section,.font-link-group)>.property-heading{
  display:flex;align-items:center;gap:7px;margin:0 -11px 3px;padding:7px 11px;border:0;background:var(--bird-section-heading);
  color:var(--ink);font:bold 14px/1.4 system-ui,sans-serif
 }
 :host([data-workbench-skin=bird]) .property-heading[data-workbench-mark]::before{content:"";flex:0 0 18px;height:18px;background:var(--bird-mark) center/contain no-repeat}
 :host([data-workbench-skin=bird]) [data-workbench-mark=stars]{--bird-mark:url("${decoration('stars.png')}")}
 :host([data-workbench-skin=bird]) [data-workbench-mark=feather]{--bird-mark:url("${decoration('feather.png')}")}
 :host([data-workbench-skin=bird]) [data-workbench-mark=paw]{--bird-mark:url("${decoration('paw.png')}")}
 :host([data-workbench-skin=bird]) :is(#desktop-edit-directory,.otl-theme-export,.otl-export-name,.workbench-exit){
  background:var(--paper);color:var(--ink);border:1px solid var(--line);border-radius:5px;box-shadow:none
 }
 :host([data-workbench-skin=bird]) :is(#desktop-edit-directory,.otl-theme-export,.otl-export-name,.workbench-exit)::backdrop{background:var(--bird-backdrop)}
 :host([data-workbench-skin=bird]) :is(.desktop-directory-head,.desktop-directory-tree [data-desktop-page]){background:var(--bird-group)}
 :host([data-workbench-skin=bird]) .desktop-directory-tree [data-region-children]{border-color:var(--line)}
 :host([data-workbench-skin=bird]) .desktop-directory-tree [data-desktop-region]::before{background:#8387b6}
 :host([data-workbench-skin=bird]) .desktop-directory-tree button:hover:not([aria-current]){background:var(--bird-hover)}
 :host([data-workbench-skin=bird]) .desktop-directory-tree li:has(>[data-desktop-kind][aria-expanded=true]){background:#fdfdff;box-shadow:inset 0 0 0 1px var(--line)}
 :host([data-workbench-skin=bird]) .desktop-directory-tree button[aria-current=location]{background:var(--bird-selected);box-shadow:none}
 :host([data-workbench-skin=bird]) .desktop-directory-tree button[aria-current=location]::after{content:none}
 :host([data-workbench-skin=bird]) :is(.work-library,.combination-library){border-radius:5px}
 :host([data-workbench-skin=bird]) :is(.work-library-item,.combination-item,.region-layer-row){border-color:var(--line);border-radius:5px;background:var(--paper)}
 :host([data-workbench-skin=bird]) .work-library-name{margin:-12px -12px 9px;padding:7px 12px;background:var(--bird-group);border-radius:4px 4px 0 0}
 :host([data-workbench-skin=bird]) .work-library-badge{background:var(--bird-selected)}
 :host([data-workbench-skin=bird]) .work-library [data-work-library=import]::before{content:"↓";margin-right:.45em}
 :host([data-workbench-skin=bird]) .work-library [data-work-action=open],
 :host([data-workbench-skin=bird]) :is(.otl-theme-export,.otl-export-name) .primary{background:var(--accent);border-color:var(--accent);color:white}
 :host([data-workbench-skin=bird]) :is(.otl-theme-export,.otl-export-name) :is(button,input,.resource){border-color:var(--line)}
 :host([data-workbench-skin=bird]) :is(.otl-theme-export,.otl-export-name) :focus-visible{outline-color:var(--accent)}
 :host([data-workbench-skin=bird]) .region-layer-row.selected{background:var(--bird-selected);border-color:#a4a1cc;box-shadow:none}
 :host([data-workbench-skin=bird]) .region-layer-row .layer-select{color:var(--ink)}
 :host([data-workbench-skin=bird]) :is(.region-layer-row .layer-select,.avatar-composition-select)[aria-pressed=true]:hover:not(:disabled){background:transparent;border-color:transparent;color:var(--ink)}
 :host([data-workbench-skin=bird]) .otl-color-dialog .confirm{background:var(--accent);border-color:var(--accent);color:white}
 :host([data-workbench-skin=bird]) .otl-color-dialog :focus-visible{outline-color:var(--accent)}
 :host([data-workbench-skin=bird]) .otl-color-hue{accent-color:var(--accent)}
 :host([data-workbench-skin=bird]) :is(.combination-preview,.combination-conflict){background:var(--bird-group);border-color:var(--line)}
 :host([data-workbench-skin=bird]) .material-grid{grid-template-columns:repeat(auto-fill,minmax(106px,1fr));gap:11px}
 :host([data-workbench-skin=bird]) .material-card{gap:5px;padding:6px;border:1px solid var(--line);border-radius:5px;overflow-wrap:anywhere}
 :host([data-workbench-skin=bird]) .material-card img{height:70px;background:var(--bird-group);border-radius:3px;padding:3px}
 :host([data-workbench-skin=bird]) .material-categories button{border-color:transparent;border-radius:0}
 :host([data-workbench-skin=bird]) :is(.material-categories,.material-filters) button[aria-pressed=true]{background:var(--bird-selected);color:var(--ink);border-color:var(--line);border-bottom-color:var(--accent)}
 :host([data-workbench-skin=bird]) .material-bird-title{display:block;margin:6px 0 10px}
 :host([data-workbench-skin=bird]) .asset-library-card{border-color:var(--line);border-radius:5px}
 :host([data-workbench-skin=bird]) .asset-manage-toolbar{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:5px;margin:4px 0 10px}
 :host([data-workbench-skin=bird]) .asset-batch-actions{display:flex;align-items:center;gap:6px}
 :host([data-workbench-skin=bird]) .asset-batch-actions button{min-height:36px}
 :host([data-workbench-skin=bird]) .asset-batch-actions [data-confirm="delete"]{color:#77273f;border-color:#c77d90;background:#fff1f4}
 :host([data-workbench-skin=bird]) .asset-batch-row{position:relative;min-width:0}
 :host([data-workbench-skin=bird]) .asset-batch-check{display:flex;width:30px;height:30px;align-items:center;justify-content:center;position:absolute;top:4px;right:4px;background:#fff;border-radius:4px;cursor:pointer}
 :host([data-workbench-skin=bird]) .asset-batch-check input{width:16px;height:16px;margin:0;accent-color:var(--accent)}
 :host([data-workbench-skin=bird]) .asset-batch-row:has(.asset-batch-check input:checked) :is(.material-card,.asset-library-card){background:var(--bird-selected);border-color:#a4a1cc}
 :host([data-workbench-skin=bird]) .asset-batch-managed .asset-library-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(106px,1fr));gap:11px;margin-top:8px}
 :host([data-workbench-skin=bird]) .asset-batch-managed .asset-library-card{grid-template-columns:minmax(0,1fr);height:100%;margin:0;text-align:center}
 :host([data-workbench-skin=bird]) .asset-batch-managed .asset-library-card img{width:100%;height:70px;background:var(--bird-group);border-radius:3px}
 :host([data-workbench-skin=bird]) .asset-batch-managed .asset-library-card small:not(.asset-image-error){display:none}
}
@media(min-width:701px) and (max-width:1000px){
 :host([data-workbench-skin=bird]) .bar strong::after{width:49px}
 :host([data-workbench-skin=bird]) .bar strong{font-size:16px;gap:4px}
 :host([data-workbench-skin=bird]) .flow-card [data-flow=back]{top:1px;right:9px}
}
`;

export function installWorkbenchSkins({ shadow, onChange, onMessage }) {
  const doc = shadow.ownerDocument;
  const win = doc.defaultView;
  const host = shadow.host;
  let choice = 'classic';
  try {
    if (win.localStorage?.getItem(WORKBENCH_SKIN_KEY) === 'bird') choice = 'bird';
  } catch {}

  const label = doc.createElement('label');
  label.className = 'workbench-skin-setting';
  label.textContent = '工作台外观';
  const select = doc.createElement('select');
  select.id = 'workbench-skin';
  select.setAttribute('aria-label', '工作台外观');
  for (const [value, title] of SKINS) {
    const option = doc.createElement('option');
    option.value = value;
    option.textContent = title;
    option.selected = value === choice;
    select.append(option);
  }
  label.append(select);
  shadow.querySelector('[data-menu-group=workspace]').append(label);
  const style = doc.createElement('style');
  style.textContent = STYLE;
  shadow.append(style);
  const title = shadow.querySelector('.flow-card h2');
  const close = shadow.querySelector('.flow-card [data-flow=back]');
  const desktop = win.matchMedia?.('(min-width:701px)');
  let shownBird, shownDesktop;
  function sync() {
    const isDesktop = desktop?.matches ?? (win.innerWidth || 1200) >= 701;
    const bird = choice === 'bird' && isDesktop;
    const desktopChanged = shownDesktop !== isDesktop;
    const skinChanged = shownBird !== bird;
    if (!desktopChanged && !skinChanged) return;
    const promotedModal = shownDesktop && !isDesktop
      ? shadow.querySelector('.combination-library:not([hidden])') || shadow.querySelector('.work-library:not([hidden])')
      : null;
    if (bird) host.dataset.workbenchSkin = 'bird';
    else host.removeAttribute('data-workbench-skin');
    if (desktopChanged) {
      for (const panel of shadow.querySelectorAll('.work-library,.combination-library'))
        panel.setAttribute('aria-modal', String(!isDesktop));
      title.textContent = isDesktop ? '绘境·美化工坊' : '工坊首页';
    }
    close.textContent = bird ? '× 关闭' : isDesktop ? '关闭' : '返回';
    shownDesktop = isDesktop;
    shownBird = bird;
    onChange?.({ isDesktop, skinChanged });
    if (promotedModal && !promotedModal.contains(shadow.activeElement)) {
      const closePanel = promotedModal.querySelector('[data-work-library=close]:not(:disabled),[data-combo-action=close]:not(:disabled)');
      (closePanel || promotedModal.querySelector('input:not(:disabled)'))?.focus({ preventScroll: true });
    }
  }
  select.addEventListener('change', () => {
    const next = select.value;
    if (!SKINS.some(([value]) => value === next)) return;
    choice = next;
    sync();
    try {
      const storage = win.localStorage;
      if (!storage) throw Error('浏览器存储不可用');
      storage.setItem(WORKBENCH_SKIN_KEY, choice);
    } catch { onMessage?.('工作台外观已切换，本次无法记住选择。'); }
  });
  if (desktop) desktop.addEventListener('change', sync);
  else win.addEventListener('resize', sync);
  sync();
}
