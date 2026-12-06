const FRAME = '#form_sheld:not(.isExecutingCommandsFromChatInput) #send_form:not(.no-connection)';
const INPUT = '#send_textarea:placeholder-shown:not(:disabled):not([readonly])';
const LABEL = '[data-huijing-v2-input-placeholder]';
const MASK = 'data-huijing-v2-placeholder-mask';
export const INPUT_SELECTOR = '#form_sheld #send_form #nonQRFormItems > #send_textarea';

export const inputPlaceholderCss = scope => `
${scope} #nonQRFormItems>${LABEL}{display:none!important;position:absolute!important;pointer-events:none;user-select:none;box-sizing:border-box;overflow:hidden;white-space:pre-wrap;overflow-wrap:anywhere;z-index:2}
@supports selector(:has(textarea:placeholder-shown)){
${scope} ${FRAME} #nonQRFormItems:has(>${INPUT})>${LABEL}{display:block!important}
${scope} ${FRAME} #nonQRFormItems:has(>${LABEL}[${MASK}])>${INPUT}::placeholder{color:transparent!important;opacity:0!important}
}`;

export function ordinaryPlaceholder(area) {
  const ordinary = area?.getAttribute('connected_text');
  return !!ordinary && area.getAttribute('placeholder') === ordinary &&
    !area.disabled && !area.readOnly && !!area.closest(FRAME);
}

export function inputCopyForState(settings,generating = false) {
  if (!settings?.enabled) return '';
  if (generating && settings.generating?.trim()) return settings.generating;
  return settings.idle?.trim() ? settings.idle : '';
}

export function createInputPlaceholder(document, scope) {
  const view = document.defaultView;
  let overlay, frame, input, observedStop, resize, observer, treeObserver, themeObserver, themeStyle, style, settings, nativeStyle;

  function place() {
    if (!overlay?.isConnected) return;
    const box = frame.getBoundingClientRect(), rect = input.getBoundingClientRect();
    const css = view.getComputedStyle(input);
    const pixels = value => parseFloat(value) || 0;
    const left = pixels(css.paddingLeft) + pixels(css.borderLeftWidth);
    const right = pixels(css.paddingRight) + pixels(css.borderRightWidth);
    const top = pixels(css.paddingTop) + pixels(css.borderTopWidth);
    Object.assign(overlay.style,{
      left:(rect.left - box.left - frame.clientLeft + left)+'px',
      top:(rect.top - box.top - frame.clientTop + top)+'px',
      width:Math.max(0,rect.width-left-right)+'px',
      height:Math.max(0,rect.height-top)+'px',
      fontFamily:nativeStyle.fontFamily || css.fontFamily,
      fontSize:settings.size === undefined ? nativeStyle.fontSize || css.fontSize : `calc(${settings.size}px * var(--fontScale, 1))`,
      fontWeight:nativeStyle.fontWeight || css.fontWeight,
      lineHeight:settings.size === undefined ? css.lineHeight : '1.25',textAlign:css.textAlign,
      color:settings.color ?? (nativeStyle.color || css.color),
    });
  }
  function reconcile() {
    const area = document.querySelector(INPUT_SELECTOR);
    const stop = document.querySelector('#mes_stop');
    const inputChanged = input !== area;
    if (observedStop !== stop || inputChanged) {
      observer?.disconnect();
      observedStop = stop;
      input = area;
      for (const node of [area,stop,area?.closest('#send_form'),area?.closest('#form_sheld')]) {
        if (node) observer?.observe(node,{attributes:true,attributeFilter:['class','style','hidden','placeholder','connected_text','disabled','readonly']});
      }
    }
    const stopStyle = stop && view.getComputedStyle(stop);
    const generating = stopStyle && !stop.hidden && stopStyle.display !== 'none' &&
      stopStyle.visibility !== 'hidden' && stop.getClientRects().length > 0;
    const copy = ordinaryPlaceholder(area) ? inputCopyForState(settings,generating) : '';
    if (!copy) {
      overlay?.remove();
      overlay = frame = null;
      resize?.disconnect();
      return;
    }
    if (inputChanged || frame !== area.parentElement || !overlay?.isConnected) {
      overlay?.remove();
      frame = area.parentElement;
      overlay = document.createElement('span');
      overlay.dataset.huijingV2InputPlaceholder = '';
      overlay.setAttribute('aria-hidden','true');
      frame.append(overlay);
      resize?.disconnect();
      resize?.observe(area);
      resize?.observe(frame);
    }
    if (overlay.textContent !== copy) overlay.textContent = copy;
    readNativeStyle();
    place();
  }
  function readNativeStyle() {
    // Unmask only the pseudo-element during sampling; the overlay geometry is unchanged.
    overlay.removeAttribute(MASK);
    const inherited = view.getComputedStyle(input,'::placeholder');
    nativeStyle = {color:inherited.color,fontSize:inherited.fontSize,fontFamily:inherited.fontFamily,fontWeight:inherited.fontWeight};
    overlay.setAttribute(MASK,'');
  }
  function observeTheme() {
    themeStyle = document.getElementById('custom-style');
    themeObserver.disconnect();
    for (const node of [document.documentElement,document.body]) {
      themeObserver.observe(node,{attributes:true,attributeFilter:['style','class']});
    }
    if (themeStyle) themeObserver.observe(themeStyle,{childList:true,characterData:true,subtree:true});
  }
  function start(config) {
    settings = config;
    if (!observer && view.MutationObserver) observer = new view.MutationObserver(reconcile);
    if (!treeObserver && view.MutationObserver) {
      themeObserver = new view.MutationObserver(reconcile);
      observeTheme();
      const anchor = '#form_sheld,#send_form,#nonQRFormItems,#send_textarea,#mes_stop';
      treeObserver = new view.MutationObserver(records => {
        const changedThemeStyle = themeStyle !== document.getElementById('custom-style');
        if (changedThemeStyle) observeTheme();
        if (changedThemeStyle || records.some(record => [...record.addedNodes,...record.removedNodes].some(node =>
          node.nodeType === 1 && (node.matches(anchor) || node.querySelector(anchor))))) reconcile();
      });
      treeObserver.observe(document.body,{childList:true,subtree:true});
      treeObserver.observe(document.head,{childList:true});
    }
    if (!resize && view.ResizeObserver) resize = new view.ResizeObserver(place);
    if (!style) {
      style = document.createElement('style');
      style.dataset.huijingV2PlaceholderStyle = '';
      style.textContent = inputPlaceholderCss(scope);
      document.head.append(style);
    }
    reconcile();
  }
  return {
    set(config) { if (inputCopyForState(config) || inputCopyForState(config,true)) start(config); else this.stop(); },
    reconcile() { if (settings) reconcile(); },
    readColor() {
      const area = document.querySelector(INPUT_SELECTOR);
      if (!area) return '';
      return overlay?.isConnected ? nativeStyle.color : view.getComputedStyle(area,'::placeholder').color;
    },
    stop() {
      observer?.disconnect();
      treeObserver?.disconnect();
      themeObserver?.disconnect();
      resize?.disconnect();
      overlay?.remove();
      style?.remove();
      overlay = frame = input = observedStop = resize = observer = treeObserver = themeObserver = themeStyle = style = settings = nativeStyle = null;
    },
  };
}
