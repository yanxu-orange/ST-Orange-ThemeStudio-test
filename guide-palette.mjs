// Set the palette on the guide's container. Its nested shadow trees inherit the tokens.
export function bindGuidePalette(container, {work, site = true} = {}) {
  const doc = container.ownerDocument;
  const view = doc.defaultView;
  const desktop = view.matchMedia('(min-width:980px)');
  const sheet = doc.createElement('link');
  sheet.rel = 'stylesheet';
  sheet.href = new URL('./help/guide-colors.css', import.meta.url).href;
  (work ? work.getRootNode() : doc.head).append(sheet);
  const valid = value => ['butterfly', 'lavender', 'mist', 'linen'].includes(value) && value;
  function update() {
    let choice;
    if (site) {
      try {
        choice = valid(view.localStorage.getItem('huijing.workbench-theme')) ||
          valid(view.sessionStorage.getItem('huijing.opening.palette'));
      } catch { /* Storage is optional. */ }
    }
    const skin = desktop.matches ? work?.dataset.desktopSkin : work?.dataset.mobilePalette||work?.dataset.workbenchSkin;
    container.dataset.guidePalette = valid(skin) || (!desktop.matches && choice==='butterfly' ? 'lavender' : choice) || (desktop.matches ? 'butterfly' : 'lavender');
  }
  desktop.addEventListener('change', update);
  if (site) {
    view.addEventListener('storage', update);
    view.addEventListener('pageshow', update);
    view.addEventListener('focus', update);
  }
  if (work) new view.MutationObserver(update).observe(work, {
    attributeFilter: ['data-desktop-skin','data-mobile-palette','data-workbench-skin']
  });
  update();
}
