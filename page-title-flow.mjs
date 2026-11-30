import { PAGE_TITLE_SUBTITLE_SELECTORS } from './page-title-subtitle.mjs';

export function nativeTitleRows(root, page) {
  const targets = PAGE_TITLE_SUBTITLE_SELECTORS[page];
  if (page === 'presets') return Object.values(targets).map(selector => root + ' ' + selector.split(' > strong')[0]);
  if (page === 'connection') return [
    root + ' .flex-container:has(> h3 > span[data-i18n="Connection Profile"])',
    root + ':not(:has(#connection_profiles)) #title_api',
  ];
  if (page === 'backgrounds') return [root + ' #bg-header-fixed .bg-header-row-1'];
  const [target] = Object.values(targets);
  const inner = page === 'personas' ? '> .flex1 > ' + target : '> ' + target;
  return [root + ' .flex-container:has(' + inner + ')'];
}

const rule = (selector, declarations) => selector + '{' + Object.entries(declarations)
  .map(([name, value]) => name + ':' + value + '!important').join(';') + '}';

/** Use the real drawer row and keep every interactive child in host ownership. */
export function compactNativeTitleCss(root, page) {
  const rows = nativeTitleRows(root, page);
  const row = suffix => rows.map(selector => selector + suffix).join(',');
  const out = [
    rule(row(''), {
      position: 'relative', 'box-sizing': 'border-box', display: 'flex', 'flex-wrap': 'wrap',
      'align-items': 'center', 'justify-content': 'flex-start', 'min-height': 0, padding: '7px 10px',
      margin: '0 0 8px', gap: '6px 10px', border: 0,
      'border-bottom': '1px solid var(--SmartThemeBorderColor,rgba(0,0,0,.15))', 'border-radius': 0,
    }),
    rule(row(' > :is(h3,strong,.flex1)'), {
      flex: '1 1 145px', width: 'auto', 'min-width': 0, margin: 0, padding: 0, 'overflow-wrap': 'anywhere',
    }),
    rule(row(' > :is(.flex-container:not(.flex1),[data-cc-null])'), {
      flex: '0 1 auto', width: 'auto', 'min-width': 0, 'max-width': '100%',
      'margin-left': 'auto', 'flex-wrap': 'wrap', 'justify-content': 'flex-end', gap: '6px',
    }),
    rule(row(' .menu_button'), {
      width: 'max-content', 'max-width': '100%', 'flex-shrink': 0, 'white-space': 'normal',
    }),
  ];
  if (page === 'presets') out.push(presetAuxiliaryRowCss(root));
  if (page === 'worldbook') out.push(
    rule(row(''), { 'flex-wrap': 'nowrap', 'padding-right': '34px' }),
    rule(row(' > h3'), { position: 'static' }),
    rule(row(' > #WI_panel_pin_div'), { order: 1, flex: '0 0 auto', 'margin-left': 'auto' }),
    rule(row(' > h3 > a.notes-link'), {
      position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)',
      width: '24px', height: '24px', margin: 0, display: 'grid', 'place-items': 'center',
    }),
  );
  if (page === 'connection') out.push(
    rule(rows[1], { display: 'block' }),
    rule(rows[0] + ' > #connection_profile_spinner', { flex: '0 0 auto', 'margin-left': 'auto' }),
  );
  if (page === 'backgrounds') out.push(
    rule(row(' > h3'), { 'grid-column': 'auto' }),
    rule(row(' > .expander'), { display: 'none' }),
    rule(row(' > #background_fitting'), { flex: '1 1 105px', width: 'auto', 'min-width': 0 }),
    rule(row(' > :is(#auto_background,#bg_add_folder_button,#add_background_button_top)'), {
      flex: '0 0 auto', 'min-width': '32px', 'min-height': '32px', margin: 0,
    }),
  );
  if (page === 'extensions') out.push(rule(row(' > label:has(#extensions_notify_updates)'), {
    flex: '0 1 auto', 'max-width': '100%', 'white-space': 'normal',
  }));
  return out.join('\n');
}

function presetAuxiliaryRowCss(root) {
  const lock = '#lm_button_panel_pin_div', tip = '#clickSlidersTips';
  const helpLink = 'a.topRightInset', helpIcon = '[name="samplerHelpButton"]';
  const help = helpLink + ':has(> ' + helpIcon + ')';
  const panel = root + '.openDrawer' + [lock, tip, helpLink + ' > ' + helpIcon, '.scrollableInner']
    .map(selector => ':has(> ' + selector + ')').join('');
  const child = selector => panel + ' > ' + selector;
  return [
    rule(panel, {
      display: 'grid', 'grid-template-columns': 'max-content minmax(0,1fr) max-content',
      'grid-template-rows': 'auto auto minmax(0,1fr)', 'align-items': 'center', 'column-gap': '8px',
    }),
    rule(child(lock), { 'grid-row': 1, 'grid-column': 1, 'justify-self': 'start' }),
    rule(child(tip), {
      'grid-row': 1, 'grid-column': 2, position: 'static', inset: 'auto',
      width: 'auto', 'min-width': 0, margin: 0, 'overflow-wrap': 'anywhere',
    }),
    rule(child(help), {
      'grid-row': 1, 'grid-column': 3, position: 'static', inset: 'auto', 'justify-self': 'end',
    }),
    rule('body.movingUI ' + child(help), { 'margin-right': '18px' }),
    rule(child('#labModeWarning'), { 'grid-row': 2, 'grid-column': '1 / -1' }),
    rule(child('.scrollableInner'), {
      'grid-row': 3, 'grid-column': '1 / -1', 'align-self': 'stretch', height: 'auto', 'min-height': 0,
    }),
  ].join('\n');
}
