// Browser width controls only workspace chrome. The authored project and
// its preview selector never read this layout state.
export function workbenchWidths(view) {
  return {
    narrow: view.matchMedia('(width < 741px)'),
    panels: view.matchMedia('(min-width:741px)'),
    three: view.matchMedia('(min-width:980px)'),
  };
}

export function mountWorkbenchPanels({widths, workspace, bar, panels, names}) {
  const doc = workspace.ownerDocument;
  const nav = doc.createElement('nav');
  nav.className = 'workbench-panel-switch';
  nav.setAttribute('aria-label', '切换侧栏');
  // Reuse the two actual panes. No remount, reparent or project state change.
  const props = ['directory', 'properties'];
  let shown = 'directory';
  const buttons = Object.fromEntries(props.map(key => {
    const button = doc.createElement('button');
    button.type = 'button';
    button.textContent = names[key];
    panels[key].id ||= 'workbench-pane-' + key;
    button.setAttribute('aria-controls', panels[key].id);
    button.addEventListener('click', () => show(key));
    nav.append(button);
    return [key, button];
  }));
  bar.prepend(nav);
  function render() {
    const middle = widths.panels.matches && !widths.three.matches;
    workspace.dataset.workbenchLayout = widths.three.matches ? 'three' : middle ? 'two' : 'one';
    workspace.dataset.workbenchPane = shown;
    nav.hidden = !middle;
    for (const key of props) buttons[key].setAttribute('aria-pressed', String(shown === key));
  }
  function show(key) {
    if (!(key in buttons)) return;
    shown = key;
    render();
  }
  function resize() {
    if (widths.panels.matches && !widths.three.matches) {
      const active = workspace.getRootNode().activeElement;
      for (const key of props) if (panels[key].contains(active)) shown = key;
    }
    render();
  }
  widths.panels.addEventListener('change', resize);
  widths.three.addEventListener('change', resize);
  resize();
  return {show};
}

export const panelSwitchStyles = `
.workbench-panel-switch[hidden]{display:none!important}
[data-workbench-layout=two]{--adaptive-side-width:clamp(260px,36vw,340px)}
[data-workbench-layout=two]>.workbench-panel-switch{display:flex;grid-area:switch;align-items:center;justify-content:flex-end;gap:4px;padding:5px 10px;border-bottom:1px solid var(--wb-line,#e3e4ef);background:var(--wb-surface,#f8fafc)}
.workbench-panel-switch button{font:inherit;flex:0 1 auto;width:auto;min-height:34px;padding:4px 12px;touch-action:manipulation}
.workbench-panel-switch button[aria-pressed=true]{background:var(--wb-selected,#edeafb);border-color:var(--wb-selected-edge,#8c84b3);font-weight:650}
@media(pointer:coarse){
 [data-workbench-layout] .workbench-panel-switch button{min-height:44px}
}
`;
