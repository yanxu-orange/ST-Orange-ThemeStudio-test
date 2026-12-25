export const QUICK_SKIN_PROPERTY='--huijing-theme-quick-skin';
export const QUICK_SKIN_PREFERENCE='huijing.quick-panel.skin.v1';
export const QUICK_SKIN_LAYER='huijing-quick-skin';
export function readAuthoredQuickSkin(sheet){
  // A theme's reserved CSS layer is copied into only the quick panel's shadow
  // root, not evaluated as HTML or script. Keep media/container conditions.
  const layers=Array.from(sheet?.cssRules??[]).filter(rule=>rule.name===QUICK_SKIN_LAYER&&rule.cssRules&&/^@layer\b/.test(rule.cssText||''));
  const css=layers.flatMap(layer=>Array.from(layer.cssRules,rule=>rule.cssText)).join('\n').trim();
  return css&&css.length<=100000?css:'';
}
export function readQuickSkin(value,authoredCss=''){
  if(authoredCss&&(value==='custom'||value==='jinghai'||value==='snowrabbit'))return 'custom';
  return value==='jinghai'||value==='snowrabbit'?value:null;
}
export function quickPanelSkin(theme,preference){
  return preference==='original'?null:readQuickSkin(theme?.quickSkin,theme?.quickSkinCss);
}
export const quickSkinCss=String.raw`
 .quick-theme[data-quick-skin="jinghai"]{--ink:#edf3fb;--muted:#b6c5d9;--accent:#edd0a1;--edge:#b5cbe24a;--surface:#28425e;--control:#324c68;--active:#bca27226;color:var(--ink);background:linear-gradient(150deg,rgba(34,55,82,.96),rgba(21,37,60,.95));border-color:rgba(224,237,255,.66);border-radius:0;box-shadow:inset 0 0 0 1px #c6d9ee21,0 12px 40px #101c344a;backdrop-filter:blur(16px);scrollbar-color:#94acc080 #253d57;}
 .quick-theme[data-quick-skin="jinghai"] :is(.quick-head,.quick-tabs,.quick-deck,.quick-content,.quick-bottom){background:transparent!important;color:var(--ink)!important;border-color:var(--edge)!important;}
 .quick-theme[data-quick-skin="jinghai"] .quick-head{grid-template-columns:40px minmax(0,1fr) 28px 34px;gap:7px;padding-top:16px;}
 .quick-theme[data-quick-skin="jinghai"] .quick-head h2{font:600 18px 'Noto Serif SC',SimSun,serif;letter-spacing:.06em;color:var(--ink);}
 .quick-theme[data-quick-skin="jinghai"] .quick-head p{color:var(--muted);}.quick-theme[data-quick-skin="jinghai"] .quick-cat{border:1px solid #bdcce248;background:#c1d3e713;border-radius:0;padding:2px;}
 .quick-theme[data-quick-skin="jinghai"] .quick-close,.quick-theme[data-quick-skin="jinghai"] .quick-settings{color:var(--muted)!important;background:none!important;border:0!important;border-radius:0;padding:0;display:grid;place-items:center;}
 .quick-theme[data-quick-skin="jinghai"] .quick-settings svg{width:19px;height:19px;stroke:currentColor;stroke-width:1.35;fill:none;stroke-linecap:round;stroke-linejoin:round;}
 .quick-theme[data-quick-skin="jinghai"] .quick-handle-mark{background:radial-gradient(circle,#b6c5d996 1px,transparent 1.5px) left top/6px 6px;}
 .quick-theme[data-quick-skin="jinghai"] :is(.quick-song strong,.quick-editor-title,.mock-title,.quick-group h3,.quick-subhead,.quick-wallpaper h3,.quick-master,.quick-wallpaper-binding strong){color:var(--ink)!important;}
 .quick-theme[data-quick-skin="jinghai"] :is(.quick-song small,.quick-row>span,.quick-row>label,.quick-subhead small,.quick-empty,.recent-row,.layout-note,.quick-wallpaper-binding small,.quick-wallpaper-rules,.quick-feedback,.quick-img-title small){color:var(--muted)!important;}
 .quick-theme[data-quick-skin="jinghai"] :is(.quick-area,.quick-editor-group,.quick-group,.quick-ideas,.layout-group,.quick-role-bar,.quick-bottom,.quick-wallpaper){border-color:var(--edge)!important;}
 .quick-theme[data-quick-skin="jinghai"] button{color:var(--muted);border-color:var(--edge);border-radius:0;}
 .quick-theme[data-quick-skin="jinghai"] .quick-tabs button{color:var(--muted)!important;background:transparent!important;border:0!important;}
 .quick-theme[data-quick-skin="jinghai"] .quick-tabs button[aria-selected=true]{color:var(--accent)!important;font-weight:650;}.quick-theme[data-quick-skin="jinghai"] .quick-tabs button[aria-selected=true]:after{height:2px;background:var(--accent);border-radius:0;}
 .quick-theme[data-quick-skin="jinghai"] :is(.quick-note,.quick-editor-title svg,.mock-title svg,.quick-subhead svg,.quick-role-bar svg,.quick-picture-group button svg){stroke:#c5d5e7!important;color:#c5d5e7;}
 .quick-theme[data-quick-skin="jinghai"] :is(.quick-transport button,.quick-bottom button:not(.quick-switch),button[data-section-reset]){color:#b9cce0!important;background:none!important;}
 .quick-theme[data-quick-skin="jinghai"] .quick-transport [data-transport=play]{background:#e7cd9e18!important;color:var(--accent)!important;border:1px solid #e7cd9e66;border-radius:0;}
 .quick-theme[data-quick-skin="jinghai"] :is(.layout-choice button,.recent-cards button){border:1px solid #b5cbe247!important;background:#d1e5fe0a!important;color:var(--muted)!important;border-radius:0;}
 .quick-theme[data-quick-skin="jinghai"] :is(.layout-choice button,.recent-cards button)[aria-pressed=true]{background:#edd0a117!important;border-color:#edd0a1b1!important;color:var(--accent)!important;}
 .quick-theme[data-quick-skin="jinghai"] :is(.mini,.recent-mini){color:#b8cde4!important;border-radius:0;}.quick-theme[data-quick-skin="jinghai"] button[aria-pressed=true] :is(.mini,.recent-mini){color:#edd0a1!important;}.quick-theme[data-quick-skin="jinghai"] :is(.mini i,.recent-mini i){border-radius:0!important;}
 .quick-theme[data-quick-skin="jinghai"] :is(.group-toggle,.quick-switch){color:var(--muted)!important;background:transparent!important;}.quick-theme[data-quick-skin="jinghai"] .quick-track{background:#bdcce232;border-color:#bdcce24d;}.quick-theme[data-quick-skin="jinghai"] .quick-track:before{background:#d8e4f2;}.quick-theme[data-quick-skin="jinghai"] [aria-checked=true] .quick-track{background:#edd0a18e!important;border-color:#edd0a1!important;}.quick-theme[data-quick-skin="jinghai"] [aria-checked=true] .quick-track:before{background:#f7e6c9;}
 .quick-theme[data-quick-skin="jinghai"] .quick-role-bar{background:#b8cde416!important;border:1px solid #b5cbe247!important;border-radius:0!important;padding:2px;}
 .quick-theme[data-quick-skin="jinghai"] :is(.quick-frame-grid button,.quick-weather-grid button,.quick-role-bar button,.quick-snow-styles button){color:#b7c9dc!important;background:transparent!important;border-color:#9db5cf49!important;border-radius:0!important;}
 .quick-theme[data-quick-skin="jinghai"] :is(.quick-frame-grid button,.quick-weather-grid button,.quick-role-bar button,.quick-snow-styles button)[aria-pressed=true],.quick-theme[data-quick-skin="jinghai"] .quick-idea-options button[data-applied]{color:var(--accent)!important;background:#edd0a117!important;border-color:#edd0a18c!important;}
 .quick-theme[data-quick-skin="jinghai"] .quick-frame-art{background:#b8cde416!important;border-radius:0!important;border:1px solid #b5cbe23a;color:#c2d2e5!important;} .quick-theme[data-quick-skin="jinghai"] [aria-pressed=true] .quick-frame-art{background:#ead0a122!important;border-color:#edd0a18c;color:#edd0a1!important;}
 .quick-theme[data-quick-skin="jinghai"] .quick-weather-grid svg,.quick-theme[data-quick-skin="jinghai"] .quick-frame-art,.quick-theme[data-quick-skin="jinghai"] .quick-frame-head{stroke:#c2d2e5!important;fill:none!important;}.quick-theme[data-quick-skin="jinghai"] .quick-weather-grid button[aria-pressed=true] svg,.quick-theme[data-quick-skin="jinghai"] button[aria-pressed=true] .quick-frame-art{stroke:var(--accent)!important;}.quick-theme[data-quick-skin="jinghai"] .quick-weather-grid button[aria-pressed=true]:after{background:var(--accent);}
 .quick-theme[data-quick-skin="jinghai"] .quick-snow-preview{border-radius:0;}.quick-theme[data-quick-skin="jinghai"] .quick-slider output{color:var(--accent);}.quick-theme[data-quick-skin="jinghai"] .quick-slider input{background:linear-gradient(90deg,#e8cca1,#e8cca1 var(--position),#c0d2e537 var(--position)) center/100% 2px no-repeat!important;}.quick-theme[data-quick-skin="jinghai"] .quick-slider input::-webkit-slider-thumb{border:2px solid #e5c99b;background:#f7e5c5;width:13px;height:13px;}.quick-theme[data-quick-skin="jinghai"] .quick-slider input::-moz-range-thumb{border:2px solid #e5c99b;background:#f7e5c5;}
 .quick-theme[data-quick-skin="jinghai"] :is(.quick-wallpaper-binding,.quick-wallpaper-picker,.quick-music-links,.quick-music-link-row,.quick-idea-parameters,.quick-system-message){background:#c7dbf30a!important;color:var(--ink)!important;border-color:var(--edge)!important;border-radius:0!important;}
 .quick-theme[data-quick-skin="jinghai"] :is(.quick-wallpaper-binding button,.quick-wallpaper-picker button,.quick-url button,.quick-music-links button,select,.quick-font){color:var(--ink)!important;background:#c5d6e715!important;border-color:var(--edge)!important;border-radius:0!important;}
 .quick-theme[data-quick-skin="jinghai"] :is(input:not([type=range]):not([type=color]),select){color:var(--ink)!important;background:#142741!important;border-color:var(--edge)!important;border-radius:0!important;}
 .quick-theme[data-quick-skin="jinghai"] :is(button,input,select):focus-visible{outline-color:var(--accent)!important;}

.quick-theme[data-quick-skin="jinghai"]{color-scheme:dark}
.quick-theme[data-quick-skin="jinghai"] :is(.quick-plugin-settings label,.quick-appearance-row,.quick-img-title,.quick-effect-nav){border-color:var(--edge)!important}
.quick-theme[data-quick-skin="jinghai"] :is(.quick-plugin-settings p,.quick-item small,.quick-effect-banner p,.quick-add button,.quick-img-title,.quick-section-title){color:var(--muted)!important}
.quick-theme[data-quick-skin="jinghai"] :is(.quick-plugin-settings h3,.quick-effect-banner h3,.quick-item b){color:var(--ink)!important}
.quick-theme[data-quick-skin="jinghai"] :is(.quick-item,.quick-effect-nav,.quick-effect-nav button,.quick-add-trigger,.quick-font,.quick-crop-preview){background:var(--control)!important;color:var(--ink)!important;border-color:var(--edge)!important;border-radius:0!important}
.quick-theme[data-quick-skin="jinghai"] :is(.quick-item[data-current],.quick-idea-options button[data-parameter-focus]){box-shadow:inset 0 0 0 1px var(--accent)!important}
.quick-theme[data-quick-skin="jinghai"] .quick-plugin-settings select{min-height:34px;padding:4px 9px}
.quick-theme[data-quick-skin="jinghai"] .quick-plugin-settings input[role=switch]{background:#58708a!important;border-color:var(--edge)!important;border-radius:12px!important}
.quick-theme[data-quick-skin="jinghai"] .quick-plugin-settings input[role=switch]:checked{background:#a78b65!important;border-color:var(--accent)!important}
.quick-theme[data-quick-skin="jinghai"] :is(.quick-settings,.quick-close){color:var(--muted)!important}
.quick-theme[data-quick-skin="jinghai"] .quick-plugin-settings button{background:var(--control)!important;color:var(--ink)!important;border-color:var(--edge)!important}
.quick-theme[data-quick-skin="jinghai"] button:disabled{opacity:.45}
.quick-theme[data-quick-skin="jinghai"] :is(.quick-color,.quick-color span,.mock-title small){color:var(--muted)!important}
.quick-theme[data-quick-skin="jinghai"] .quick-color input{border-color:var(--edge);border-radius:0;background:var(--control)}
.quick-theme[data-quick-skin="jinghai"] .quick-portrait .quick-editor-title{border-color:var(--edge)!important}
.quick-theme[data-quick-skin="jinghai"] .quick-tabs button{white-space:nowrap}
@container(max-width:322px){.quick-theme[data-quick-skin="jinghai"] .quick-tabs button{font-size:11px;padding-inline:2px}}
.quick-theme[data-quick-skin="jinghai"] .quick-group h3:before{background:var(--accent);border-radius:0}

.quick-theme[data-quick-skin="jinghai"] .quick-music-links{background:#243b58!important;color:var(--ink)!important;border:1px solid #a7c0db!important;}
.quick-theme[data-quick-skin="jinghai"] .quick-music-links :is(p,label){color:#c0d0e1!important;}
.quick-theme[data-quick-skin="jinghai"] .quick-music-links :is(input,textarea){color:#edf3fb!important;background:#142741!important;border:1px solid #8ca6c0!important;border-radius:0!important;}
.quick-theme[data-quick-skin="jinghai"] .quick-music-links :is(input,textarea)::placeholder{color:#9db0c6;opacity:1;}
.quick-theme[data-quick-skin="jinghai"] .quick-music-links .quick-music-source-modes button[aria-pressed=true]{background:#5a5248!important;border-color:#edd0a1!important;color:#f6dfb9!important;}
.quick-theme[data-quick-skin="jinghai"] .quick-music-links [data-music-links-save]{background:#edd0a1!important;color:#243448!important;border-color:#edd0a1!important;}
.quick-theme[data-quick-skin="jinghai"] .quick-music-links .quick-music-add{border-color:#9db0c6!important;}

/* Snow Rabbit Post: the same frozen-blue paper, coral marks and straight edges as the theme. */
.quick-theme[data-quick-skin="snowrabbit"]{--ink:#2d4048;--muted:#5d7781;--accent:#b45c57;--edge:#bfd6dd;--surface:#f7fcfd;--control:#edf6f8;--active:#fff1ee;--blue:#486f7d;color:var(--ink);color-scheme:light;background:#fff;border:2px solid white;outline:1px solid var(--edge);border-radius:0;box-shadow:0 8px 28px #56798536;scrollbar-color:#9ab8c4 #f4fafb;}
.quick-theme[data-quick-skin="snowrabbit"] :is(.quick-head,.quick-tabs,.quick-deck,.quick-bottom){background:var(--surface)!important;color:var(--ink)!important;border-color:var(--edge)!important}
.quick-theme[data-quick-skin="snowrabbit"] .quick-head{position:relative;grid-template-columns:42px minmax(0,1fr) 28px 34px;gap:7px;padding-top:16px;background:linear-gradient(#aac6cf24 1px,transparent 1px) 0 0/10px 10px,linear-gradient(90deg,#aac6cf24 1px,transparent 1px) 0 0/10px 10px,#eef7fa!important;}
.quick-theme[data-quick-skin="snowrabbit"] .quick-head::before{content:"";position:absolute;inset:0 0 auto;height:5px;background:repeating-linear-gradient(130deg,#a9cad5 0 9px,#edf7fa 9px 17px);pointer-events:none;}
.quick-theme[data-quick-skin="snowrabbit"] .quick-head h2{font:600 17px "Noto Serif CJK SC",SimSun,Georgia,serif;letter-spacing:.035em;color:var(--blue);}
.quick-theme[data-quick-skin="snowrabbit"] .quick-head p{color:var(--muted);}.quick-theme[data-quick-skin="snowrabbit"] .quick-cat{width:42px;height:42px;content:var(--snow-user-hanger,normal);border:1px solid var(--edge);background:white;border-radius:0;padding:1px;}
.quick-theme[data-quick-skin="snowrabbit"] :is(.quick-close,.quick-settings){color:var(--blue)!important;background:white!important;border:1px solid var(--edge)!important;border-radius:0;display:grid;place-items:center;}
.quick-theme[data-quick-skin="snowrabbit"] .quick-handle-mark{background:radial-gradient(circle,#8aa9b4 1px,transparent 1.5px) left top/6px 6px;}
.quick-theme[data-quick-skin="snowrabbit"] :is(.quick-song strong,.quick-editor-title,.mock-title,.quick-group h3,.quick-subhead,.quick-wallpaper h3,.quick-master,.quick-wallpaper-binding strong,.quick-item b,.quick-plugin-settings h3){color:var(--blue)!important;}
.quick-theme[data-quick-skin="snowrabbit"] :is(.quick-song small,.quick-row>span,.quick-row>label,.quick-subhead small,.quick-empty,.recent-row,.layout-note,.quick-wallpaper-binding small,.quick-wallpaper-rules,.quick-feedback:not([data-error]),.quick-img-title small,.quick-plugin-settings p,.quick-item small,.quick-effect-banner p,.quick-section-title){color:var(--muted)!important;}
.quick-theme[data-quick-skin="snowrabbit"] :is(.quick-area,.quick-editor-group,.quick-group,.quick-ideas,.layout-group,.quick-role-bar,.quick-bottom,.quick-wallpaper,.quick-plugin-settings label,.quick-appearance-row,.quick-img-title,.quick-effect-nav){border-color:var(--edge)!important;}
.quick-theme[data-quick-skin="snowrabbit"] .quick-group h3:before{background:#dfa653;border-radius:0;}
.quick-theme[data-quick-skin="snowrabbit"] button{color:var(--blue);border-color:var(--edge);border-radius:0;}
.quick-theme[data-quick-skin="snowrabbit"] .quick-tabs button{color:var(--blue)!important;background:transparent!important;border:1px solid transparent!important;white-space:nowrap;}
.quick-theme[data-quick-skin="snowrabbit"] .quick-tabs button[aria-selected=true]{color:var(--accent)!important;background:#fff4f0!important;border-color:#e9c8c0!important;font-weight:650;}
.quick-theme[data-quick-skin="snowrabbit"] .quick-tabs button[aria-selected=true]:after{background:#b45c57;height:2px;border-radius:0;}
.quick-theme[data-quick-skin="snowrabbit"] :is(.quick-note,.quick-editor-title svg,.mock-title svg,.quick-subhead svg,.quick-role-bar svg,.quick-picture-group button svg){stroke:var(--blue)!important;color:var(--blue);}
.quick-theme[data-quick-skin="snowrabbit"] :is(.quick-transport button,.quick-bottom button:not(.quick-switch),button[data-section-reset]){color:var(--blue)!important;background:white!important;border-color:var(--edge)!important;}
.quick-theme[data-quick-skin="snowrabbit"] :is(.layout-choice button,.recent-cards button,.quick-frame-grid button,.quick-weather-grid button,.quick-role-bar button,.quick-snow-styles button){border:1px solid var(--edge)!important;background:#f7fcfd!important;color:var(--blue)!important;border-radius:0!important;}
.quick-theme[data-quick-skin="snowrabbit"] :is(.layout-choice button,.recent-cards button,.quick-frame-grid button,.quick-weather-grid button,.quick-role-bar button,.quick-snow-styles button)[aria-pressed=true],.quick-theme[data-quick-skin="snowrabbit"] .quick-idea-options button[data-applied]{background:#fff1ee!important;border-color:#d8aca4!important;color:var(--accent)!important;}
.quick-theme[data-quick-skin="snowrabbit"] :is(.mini,.recent-mini){color:var(--blue)!important;border-radius:0;}.quick-theme[data-quick-skin="snowrabbit"] button[aria-pressed=true] :is(.mini,.recent-mini){color:var(--accent)!important;}.quick-theme[data-quick-skin="snowrabbit"] :is(.mini i,.recent-mini i){border-radius:0!important;}
.quick-theme[data-quick-skin="snowrabbit"] :is(.group-toggle,.quick-switch){color:var(--muted)!important;background:transparent!important;}.quick-theme[data-quick-skin="snowrabbit"] .quick-track{background:#deedf1;border-color:#aac6d0;}.quick-theme[data-quick-skin="snowrabbit"] .quick-track:before{background:#fff;}.quick-theme[data-quick-skin="snowrabbit"] [aria-checked=true] .quick-track{background:#7fa4b2!important;border-color:#7597a4!important;}.quick-theme[data-quick-skin="snowrabbit"] .quick-role-bar{background:#eff7fa!important;border-color:var(--edge)!important;border-radius:0!important;padding:2px;}
.quick-theme[data-quick-skin="snowrabbit"] .quick-frame-art{background:#eef6f8!important;border-radius:0!important;border:1px solid var(--edge);color:var(--blue)!important;}.quick-theme[data-quick-skin="snowrabbit"] [aria-pressed=true] .quick-frame-art{background:#fff1ee!important;border-color:#d8aca4;color:var(--accent)!important;}
.quick-theme[data-quick-skin="snowrabbit"] .quick-weather-grid svg,.quick-theme[data-quick-skin="snowrabbit"] .quick-frame-art,.quick-theme[data-quick-skin="snowrabbit"] .quick-frame-head{stroke:var(--blue)!important;fill:none!important;}.quick-theme[data-quick-skin="snowrabbit"] .quick-weather-grid button[aria-pressed=true] svg,.quick-theme[data-quick-skin="snowrabbit"] button[aria-pressed=true] .quick-frame-art{stroke:var(--accent)!important;}.quick-theme[data-quick-skin="snowrabbit"] .quick-weather-grid button[aria-pressed=true]:after{background:var(--accent);}
.quick-theme[data-quick-skin="snowrabbit"] :is(.quick-slider output,.quick-color,.quick-step output){color:var(--blue);}.quick-theme[data-quick-skin="snowrabbit"] .quick-slider input{background:linear-gradient(90deg,#486f7d,#486f7d var(--position),#c4d9e0 var(--position)) center/100% 2px no-repeat!important;}.quick-theme[data-quick-skin="snowrabbit"] .quick-slider input::-webkit-slider-thumb{border:2px solid #486f7d;background:white;width:13px;height:13px;}.quick-theme[data-quick-skin="snowrabbit"] .quick-slider input::-moz-range-thumb{border:2px solid #486f7d;background:white;}
.quick-theme[data-quick-skin="snowrabbit"] :is(.quick-wallpaper-binding,.quick-wallpaper-picker,.quick-music-links,.quick-music-link-row,.quick-idea-parameters,.quick-system-message,.quick-item,.quick-effect-nav,.quick-effect-nav button,.quick-add-trigger,.quick-font,.quick-crop-preview,.quick-step){background:var(--surface)!important;color:var(--ink)!important;border-color:var(--edge)!important;border-radius:0!important;}
.quick-theme[data-quick-skin="snowrabbit"] :is(.quick-step button,.quick-wallpaper-binding button,.quick-wallpaper-picker button,.quick-url button,.quick-music-links button,.quick-plugin-settings button){color:var(--blue)!important;background:white!important;border-color:var(--edge)!important;border-radius:0!important;}
.quick-theme[data-quick-skin="snowrabbit"] :is(input:not([type=range]):not([type=color]),select){color:var(--ink)!important;background:white!important;border-color:var(--edge)!important;border-radius:0!important;}
.quick-theme[data-quick-skin="snowrabbit"] :is(.quick-item[data-current],.quick-idea-options button[data-parameter-focus]){box-shadow:inset 0 0 0 1px #d8aca4!important;}
.quick-theme[data-quick-skin="snowrabbit"] .quick-plugin-settings select{min-height:34px;padding:4px 9px;}
.quick-theme[data-quick-skin="snowrabbit"] .quick-plugin-settings input[role=switch]{background:#deedf1!important;border-color:var(--edge)!important;border-radius:12px!important;}.quick-theme[data-quick-skin="snowrabbit"] .quick-plugin-settings input[role=switch]:checked{background:#7fa4b2!important;border-color:#7597a4!important;}
.quick-theme[data-quick-skin="snowrabbit"] :is(button,input,select):focus-visible{outline-color:var(--accent)!important;}.quick-theme[data-quick-skin="snowrabbit"] button:disabled{opacity:.45;}.quick-theme[data-quick-skin="snowrabbit"] .quick-color input{border-color:var(--edge);border-radius:0;background:white;}
@container(max-width:322px){.quick-theme[data-quick-skin="snowrabbit"] .quick-tabs button{font-size:11px;padding-inline:2px}}
`;
