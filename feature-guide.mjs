import {bindGuidePalette} from './guide-palette.mjs';
import {installPreviewGuide,manualLink} from './preview-guide.mjs';
const guideUrl = new URL('./help/feature-guide.html', import.meta.url);
const modeKey = 'huijing.workbench.feature-guide-hints';
const hints = {
  cardArt: ['help-decoration-position', '装饰的位置起点'],
  avatarFraming: ['help-avatar-effects', '头像遮罩和颜色过渡'],
  metadataName: ['help-name-region', '名字所在区域'],
  metadataTime: ['help-name-region', '时间所在区域'],
  body: ['help-body-spacing', '正文的内边距、缩进和装饰线'],
  sendFrame: ['help-composer', '整条输入区与打字框'],
  composer: ['help-composer', '整条输入区与打字框'],
  'page:connection:newTitle': ['help-page-title', '酒馆原标题和另加的标题'],
};

export function installFeatureGuide(document, {site=false}={}) {
  const view = document.defaultView;
  const root = document.getElementById('huijing-v2-workbench')?.shadowRoot;
  if (!root || root.querySelector('[data-feature-guide]')) return;
  const find = selector => root.querySelector(selector);
  const make = tag => document.createElement(tag);
  const styles = make('style');
  styles.textContent = `
    .workbench-bar-secondary .feature-guide-link{white-space:nowrap}
    .property-title .feature-guide-info{min-width:32px;min-height:32px;align-self:center}
    .feature-guide-dialog{width:min(660px,calc(100vw - 24px));max-width:none}
    .guide-manual{display:inline-flex;align-items:center;min-height:32px;padding-inline:4px;white-space:nowrap;color:var(--fig-accent);font-size:13px;text-decoration:none;cursor:pointer}
    .guide-manual:hover{text-decoration:underline}
    .feature-guide-dialog form{display:flex;flex-direction:column;gap:8px}
    .feature-guide-dialog iframe{display:block;width:100%;height:min(57dvh,470px);border:1px solid var(--fig-border);border-radius:5px;background:white}
  `;
  root.append(styles);
  bindGuidePalette(root.host, {work:find('.workbench'), site});
  function currentGuide() {
    const url = new URL(guideUrl.href);
    url.searchParams.set('palette', root.host.dataset.guidePalette);
    return url;
  }
  installPreviewGuide(root,guideUrl,site);

  function guideButton() {
    const button = make('button');
    button.type = 'button';
    button.className = 'feature-guide-link';
    button.dataset.featureGuide = '';
    button.textContent = '功能图解';
    button.addEventListener('click', () => view.open(currentGuide().href, '_blank', 'noopener,noreferrer'));
    return button;
  }
  find('.workbench-bar-secondary').prepend(guideButton());
  find('[data-mobile-menu-tools]').append(guideButton());

  const settings = find('[data-workbench-settings]');
  const group = make('fieldset');
  const legend = make('legend'), label = make('label'), toggle = make('input'), note = make('p');
  legend.textContent = '使用帮助';
  toggle.type = 'checkbox';
  toggle.setAttribute('role','switch');
  toggle.dataset.featureGuideMode = '';
  label.append(toggle, '新手模式');
  note.className = 'subtle';
  note.textContent = '在部分设置旁显示 ⓘ，点开可看对应图解。';
  group.append(legend, label, note);
  settings.querySelector('[data-workbench-preference-status]').before(group);
  try { toggle.checked = view.localStorage.getItem(modeKey) === '1'; } catch { /* Optional browser preference. */ }

  const marker = make('button');
  marker.type = 'button';
  marker.className = 'shared-fields-info feature-guide-info';
  marker.dataset.featureGuideHint = '';
  marker.textContent = 'ⓘ';
  marker.hidden = true;
  marker.setAttribute('aria-haspopup','dialog');
  const heading = find('[data-property-heading]');
  heading.after(marker);

  const dialog = make('dialog');
  dialog.className = 'discard-dialog feature-guide-dialog';
  dialog.setAttribute('aria-labelledby','feature-guide-dialog-title');
  dialog.innerHTML = '<form method="dialog"><h2 id="feature-guide-dialog-title"></h2><div data-guide-frame></div><div class="bar-actions"><button autofocus>关闭</button></div></form>';
  root.append(dialog);
  const manual=site&&manualLink(document);
  if(manual)dialog.querySelector('.bar-actions').prepend(manual());
  let current;
  function showHint() {
    const id = find('.tree [aria-current="location"]')?.dataset.object;
    current = Object.hasOwn(hints, id) ? hints[id] : null;
    marker.hidden = !(toggle.checked && current);
    if (current) marker.setAttribute('aria-label','图解：' + current[1]);
  }
  new view.MutationObserver(showHint).observe(heading, {childList:true});
  toggle.addEventListener('change', () => {
    try { view.localStorage.setItem(modeKey, toggle.checked ? '1' : '0'); } catch { /* Current session still works. */ }
    showHint();
  });
  showHint();
  marker.addEventListener('click', () => {
    if (!current || marker.hidden || dialog.open) return;
    const [id, title] = current;
    if(manual)manual(id);
    const frame = make('iframe');
    frame.setAttribute('sandbox','allow-scripts');
    frame.title = title;
    const url = currentGuide();
    if (view.matchMedia('(min-width:980px)').matches) url.searchParams.set('layout','pc');
    url.hash = id;
    frame.src = url.href;
    dialog.querySelector('h2').textContent = title;
    dialog.querySelector('[data-guide-frame]').replaceChildren(frame);
    dialog.showModal();
  });
  dialog.addEventListener('close', () => dialog.querySelector('[data-guide-frame]').replaceChildren());
}
