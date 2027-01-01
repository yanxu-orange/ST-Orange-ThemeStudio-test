import {createQuickPanelSkinController,bindQuickSkinPreferenceSelect} from './theme-quick-skin.mjs';
import {localMusicSource,playlistHint} from './theme-local-music.mjs';
import {normalizeQuickWallpaper,tavernBackgroundPath} from './theme-quick-wallpaper.mjs';
import {normalizeWallpaperWeather,weatherDensityLabel,WEATHER_CONTROLS,QUICK_WEATHER_KINDS,DEFAULT_PETAL_COLORS,SNOW_STYLES,wallpaperWeatherImage} from './wallpaper-weather.mjs';
import {portraitFields,portraitFrames,frameArt,framingFields,framingStyle,nativeAvatarOriginal} from './theme-quick-portrait.mjs';
import {AVATAR_FX} from './avatar-fx.mjs';
import {publicThemeUrl} from './theme-export-resources.mjs';
import {TAVERN_PAGES} from './tavern-page-roots.mjs';
import {quickParameterFields} from './theme-quick-effect-settings.mjs';
import {quickEffectKey,quickFontLabel} from './theme-quick-settings.mjs';
import {GLASS_DEFAULTS} from './glass-material.mjs';
import {quickEffectOn} from './theme-quick-effects.mjs';

// Read the same installed manifest that SillyTavern uses, never a copied version constant.
export async function installedPluginVersion(fetcher) {
  try {
    const response=await fetcher(new URL('./manifest.json',import.meta.url).href,{cache:'no-cache'});
    if(!response.ok)return null;
    const {version}=await response.json();
    return typeof version==='string'&&/^\d+\.\d+\.\d+(?:[-+][0-9a-z.-]+)?$/iu.test(version)?version:null;
  }catch{return null;}
}

const kitten=new URL('./materials/workbench/quick-kitten.webp',import.meta.url).href;
const categories={text:'文字',image:'图片',portrait:'头像外观',layout:'布局',effects:'特效'};
const places={'send-frame':'输入区外框','chat-card':'消息卡片','home-recent':'最近聊天',topbar:'酒馆顶栏','topbar-island':'灵动岛'};
const roles={common:'共用头像',ai:'AI 头像',user:'用户头像'};
const css=`
.quick-theme[hidden]{display:none}
.quick-theme{position:fixed;inset:auto max(18px,env(safe-area-inset-right,0px)) 18px auto;z-index:10080;width:min(372px,calc(100vw - 28px));min-height:min(370px,calc(100dvh - 22px));max-height:min(calc(100dvh - 45px),720px);max-width:calc(100vw - 18px);display:flex;flex-direction:column;overflow:hidden;border:1px solid #e1d5eb;border-radius:12px;box-shadow:0 12px 35px #37233c30;background:#fff;color:#393044;font:13px/1.55 "Microsoft YaHei","PingFang SC",system-ui,sans-serif}
.quick-theme button{font:inherit;background:#fff;border:1px solid #e8deef;border-radius:6px;cursor:pointer}.quick-theme button:disabled{cursor:default}.quick-head{display:grid;grid-template-columns:36px minmax(0,1fr) auto 34px;gap:9px;align-items:center;padding:12px 13px 8px;background:#fcf9ff;flex:none}
.quick-head h2{font-size:16px;font-weight:700;color:#42334e;margin:0;letter-spacing:.025em}.quick-head p{font-size:11px;color:#675b76;margin:3px 0 0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.quick-cat{width:36px;height:36px;object-fit:contain;padding:3px;border:1px solid #ebdef1;border-radius:8px;background:#f5edf9;user-select:none;pointer-events:none}
.quick-close{width:34px;height:34px;padding:0!important;font-size:19px!important;color:#695779!important;border-color:#eadff1!important}
.quick-wallpaper{display:grid;gap:9px}.quick-wallpaper-picker[hidden]{display:none!important}.quick-wallpaper-picker{display:grid;gap:7px;border:1px solid #e5dced;background:#fcfaff;padding:9px;border-radius:7px}.quick-theme .quick-wallpaper-picker .quick-wallpaper-choices button[aria-pressed=true]{background:#eee6fb;color:#7652a0;border-color:#bca5d4}.quick-wallpaper-picker>p{margin:0;font-size:12px;color:#796b8c}.quick-theme .quick-wallpaper-picker .quick-wallpaper-choices{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}.quick-theme .quick-wallpaper-binding{display:grid;grid-template-columns:60px minmax(0,1fr) auto;align-items:center;gap:8px;min-width:0}.quick-theme .quick-wallpaper-binding .quick-wallpaper-thumb{width:60px;height:48px;object-fit:cover;grid-column:1;grid-row:1}.quick-theme .quick-wallpaper-binding .quick-wallpaper-thumb[hidden]{display:block;visibility:hidden}.quick-theme .quick-wallpaper-binding>div{grid-column:2;min-width:0}.quick-theme .quick-wallpaper-binding [data-wallpaper-change]{grid-column:3;border:1px solid #d6c5e8;background:#fff;color:#7955a6;border-radius:6px;padding:6px 9px;font-size:12px;min-height:33px}.quick-theme .quick-wallpaper-rules{font-size:11px;color:#81738f}.quick-wallpaper-rules p{margin:0}.quick-theme .quick-wallpaper-binding strong{font-size:13px}.quick-theme .quick-wallpaper-binding small{font-size:11px}.quick-wallpaper h3{margin:0}.quick-wallpaper-current{display:flex;gap:8px;flex-wrap:wrap;justify-content:space-between;align-items:center}
.quick-wallpaper .quick-wallpaper-rules{display:grid;gap:3px;margin:0;color:#62526f;font-size:12px;line-height:1.55}
.quick-wallpaper-rules p,.quick-wallpaper-binding p{margin:0}
.quick-wallpaper-binding{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:center;padding:7px 8px 7px 11px;background:#f8f4fb;border:1px solid #eadff1;border-radius:7px;color:#59456b;font-size:12px;min-height:47px}
.quick-wallpaper-binding strong{font-weight:650;color:#483555}
.quick-wallpaper-binding p{overflow-wrap:anywhere;line-height:1.45}
.quick-wallpaper-binding small{display:block;margin-top:2px;color:#62526f;font-size:12px}
.quick-wallpaper-thumb{display:block;width:70px;height:43px;border-radius:4px;object-fit:cover;background:#eee7f4}
.quick-wallpaper [hidden]{display:none!important}
.quick-wallpaper-choices{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}
.quick-wallpaper-choices button{min-height:36px;padding-inline:3px;white-space:nowrap}
.quick-wallpaper-setup form{display:flex;gap:6px;align-items:center}.quick-wallpaper-setup :is(input,select){flex:1;min-width:0;width:100%}
.quick-wallpaper-setup button{flex:none;min-height:34px}.quick-wallpaper .quick-feedback{margin:0}.quick-wallpaper .quick-feedback:not([data-error]){color:#62526f}
.quick-tabs{display:grid;grid-template-columns:repeat(var(--quick-tab-count,4),minmax(0,1fr));gap:5px;padding:0 11px 8px;border-bottom:1px solid #eee7f2;background:#fcf9ff;flex:none}
.quick-tabs button{padding:6px 5px;text-align:center;color:#62526f;background:transparent;border-color:transparent}.quick-tabs button[aria-selected=true]{color:#513773;font-weight:680;background:#eee5f8;border-color:#e8dcf3}
.quick-content{min-height:0;flex:1 1 auto;overflow:auto;overscroll-behavior:contain;padding:0 13px 9px}.quick-content:empty{display:none}
.quick-group{border-bottom:1px solid #f0e9f3;padding:9px 0}.quick-group:last-child{border-bottom:0}.quick-group h3{margin:0 0 3px;color:#533e69;font-size:13px;font-weight:680;display:flex;align-items:center;gap:6px}
.quick-group h3:before{content:"";display:inline-block;width:4px;height:11px;background:#bea3d5;border-radius:2px}
.quick-row{display:flex;justify-content:space-between;gap:8px;align-items:center;min-height:32px}.quick-row>label,.quick-row>span{font-size:12px;color:#665a71}
.quick-theme select{max-width:155px;font-size:12px;border:1px solid #e8deef;border-radius:5px;padding:4px 6px;background:#fcf9ff}
.quick-step{display:grid;grid-template-columns:30px 54px 30px;text-align:center;align-items:center;border:1px solid #e8deef;border-radius:5px;overflow:hidden}
.quick-step output{font-size:11px;font-variant-numeric:tabular-nums}.quick-step button{padding:2px 0;height:28px;background:#f7f2fb;border:0;border-radius:0;color:#674786;font-size:17px;line-height:1}
.quick-color{display:flex;align-items:center;gap:7px;font:11px monospace;color:#655872}.quick-color input{padding:2px;width:24px;height:25px;border:1px solid #e8deef;border-radius:5px;background:#fff}
.quick-img-title{display:flex;align-items:center;gap:8px;margin-bottom:6px;min-height:35px}.quick-thumb{width:35px;height:35px;flex:none;border:1px solid #eddfef;border-radius:5px;background: center/contain no-repeat #fcf5fb}
.quick-img-title small,.quick-row small{display:block;color:#756780;font-size:11px}
.quick-url{display:flex;gap:5px;max-width:100%;margin-top:4px;align-items:center}.quick-url input{min-width:0;width:0;flex:1;padding:5px 7px;border:1px solid #e8deef;border-radius:5px;font-size:12px}
.quick-url button,.quick-bottom button{font-size:11px;padding:5px 7px;border-color:#eadff1;white-space:nowrap;color:#60477a}
.quick-url button[type=submit]{background:#eee6f8;color:#4f376c}.quick-empty{margin:13px 0;color:#6d6079;font-size:12px}.quick-feedback:not(:empty){margin:4px 0 0;color:#8a4663;font-size:11px}
.quick-switch{display:grid;grid-template-columns:34px 12px;gap:6px;align-items:center;border:0!important;padding:6px 2px!important;color:#6a5a78;font-size:11px!important;flex:none;background:#fff!important}.quick-track{position:relative;width:34px;height:19px;border-radius:20px;background:#ded6e8;border:1px solid #d8cde2}
.quick-track:before{content:"";position:absolute;top:2px;left:2px;width:13px;height:13px;background:#fff;border-radius:50%;box-shadow:0 1px 2px #0002}.quick-switch[aria-checked=true] .quick-track{background:#8967ac;border-color:#8967ac}.quick-switch[aria-checked=true] .quick-track:before{left:17px}
.quick-music{justify-content:initial;gap:8px}.quick-music strong{margin-inline-end:auto;white-space:nowrap}.quick-music .quick-switch{white-space:nowrap;flex:none}.quick-music [data-quick-playback]{border:1px solid #d8cae8;padding:5px 10px;border-radius:6px;background:#f1e9f7}.quick-music [data-quick-playback]:disabled{opacity:.55}.quick-effect{padding:8px 0}.quick-effect strong{font-size:13px}.quick-bottom{padding:7px 13px;display:flex;align-items:center;justify-content:space-between;gap:8px;background:#fcf9ff;border-top:1px solid #eee7f2;font-size:11px;color:#655773;flex:none}
.quick-effect-body{border-bottom:1px solid #f0e9f3;padding-bottom:7px}.quick-effect-body:last-child{border-bottom:0}
.quick-effect-body>.quick-effect{border:0;padding-bottom:3px}.quick-effect-actions{display:flex;gap:6px;flex-wrap:wrap}
.quick-effect-actions button,.quick-add button{padding:3px 7px;font-size:11px;border-color:#eadff1;color:#59416c;background:#fff}
.quick-effect-actions button[data-remove]{color:#86536d}
.quick-params{margin-top:6px;padding:2px 7px 5px;background:#fcf9ff;border:1px solid #f0e8f3;border-radius:5px}
.quick-params .quick-row{min-height:30px}
.quick-add{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:8px 0 2px}
.quick-add select{padding:4px 5px;max-width:130px;flex:0 1 auto}
.quick-add button[type=submit]{background:#eee5f8;padding:5px 7px}
.quick-add .quick-add-trigger{appearance:none;display:inline-flex;align-items:center;gap:7px;min-height:44px;padding:6px 8px!important;border:0;border-radius:6px;box-shadow:none;background:transparent;color:#674b83;font-size:12px;font-weight:650;text-align:left}
.quick-add .quick-add-trigger:before{content:'+';display:grid;place-items:center;width:22px;height:22px;line-height:1;border-radius:50%;color:#72528d;background:#f1e9f8;font-size:16px;font-weight:500}
.quick-add .quick-add-trigger:hover{background:#f9f4fc}
.quick-add .quick-add-trigger:focus-visible{outline:2px solid #9169af;outline-offset:2px}
.quick-add button[type=button]:not(.quick-add-trigger){border:0;box-shadow:none;color:#665676;background:transparent;min-height:38px}






.quick-head{touch-action:none;cursor:grab;user-select:none}.quick-theme[data-dragging] :is(.quick-head,.quick-move){cursor:grabbing}
.quick-bottom{min-height:40px}.quick-master{display:flex;align-items:center;gap:6px;color:#533f67;font-weight:650;white-space:nowrap;margin-inline-end:auto}
.quick-portrait .quick-appearance-row{min-height:36px;border-bottom:1px solid #eee7f2}.quick-portrait summary.quick-appearance-row{list-style:none;cursor:pointer}.quick-portrait summary::-webkit-details-marker{display:none}.quick-portrait summary.quick-appearance-row{border-bottom-color:transparent}.quick-portrait details[open]>summary{border-bottom-color:transparent}.quick-portrait summary svg{width:14px;height:14px;stroke:#9274b6;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}.quick-portrait details[open] summary svg{transform:rotate(180deg)}.quick-crop-preview{display:block;width:74px;height:70px;border-radius:6px;overflow:hidden;margin:5px auto 8px;background:#eee6f5;touch-action:none;cursor:grab}.quick-crop-preview img{width:100%;height:100%;object-fit:cover;pointer-events:none}.quick-crop-controls{padding-bottom:0}.quick-portrait .quick-crop-reset{display:flex;justify-content:flex-end}.quick-theme .quick-crop-reset button{min-height:36px;padding:5px 0 5px 12px;border:0;background:transparent;color:#7952a6}
.quick-theme .quick-framing-reset{width:40px;height:40px;display:inline-grid;place-items:center;border:0;background:transparent;padding:0;margin-left:-5px;border-radius:7px}.quick-theme button[data-section-reset]{min-width:32px;width:32px;height:32px;min-height:32px;border:0;background:transparent!important;color:#9274b6}.quick-theme button[data-section-reset]:disabled{opacity:.4;background:transparent!important;box-shadow:none!important}.quick-theme button[data-section-reset]:disabled svg{display:block!important;visibility:visible!important;opacity:1!important;stroke:currentColor!important;fill:none!important}.quick-theme .quick-framing-reset svg{width:16px;height:16px}.quick-theme .quick-framing-reset:hover{background:#f3ebfa}.quick-theme .quick-idea-options button:disabled{opacity:.45}.quick-ideas{padding:3px 0 8px;border-bottom:1px solid #eee9f5}.quick-ideas .quick-editor-title{min-height:29px}.quick-ideas .quick-frame-grid.quick-idea-options{grid-template-columns:repeat(6,minmax(0,1fr))}.quick-theme .quick-frame-grid.quick-idea-options button{min-height:52px;gap:4px;font-size:10px;padding:3px 0}.quick-theme .quick-frame-grid.quick-idea-options button span:last-child{white-space:nowrap}.quick-idea-options .quick-frame-art{width:22px;height:22px}.quick-idea-options .quick-frame-head{width:15px;height:15px;stroke:#9877b8;fill:none;stroke-width:1.7}.quick-theme .quick-idea-options button[data-applied]{background:#f2ebfd;color:#6f4799}.quick-theme .quick-idea-options button[data-parameter-focus]{box-shadow:inset 0 0 0 1px #c4aadf}.quick-idea-parameters{background:#f9f5fd;border-radius:7px;margin-top:6px;padding:0 9px}.quick-idea-parameters .quick-slider{min-height:34px}.quick-idea-parameters .quick-row:first-child{min-height:30px}.quick-idea-parameters button[data-close-effect]{min-height:32px;background:transparent;border:0;color:#7952a6}.quick-ideas .quick-weather-grid{padding-bottom:0}.quick-ideas .quick-weather-grid button{min-height:52px}
.quick-master .quick-switch{background:transparent!important;font-weight:500}.quick-master .quick-switch:focus-visible,.quick-item:focus-visible,.quick-fit:focus-visible{outline:2px solid #9169af;outline-offset:2px}
.quick-system-message{margin:8px 0;padding:8px 10px;border:1px solid #ece4f2;background:#faf7fd;color:#665378;border-radius:6px}
.quick-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:8px 0 2px}.quick-item{min-width:0;display:grid;grid-template-columns:22px minmax(0,1fr);gap:7px;align-items:start;text-align:left;padding:9px 8px!important;border:1px solid #e9dff0;background:#fcf9fe;color:#483559;border-radius:6px;min-height:59px}
.quick-item[data-current]{background:#f2eafa;border-color:#d7c0e8}.quick-item svg{width:20px;height:20px;stroke:#82649a;fill:none;stroke-width:1.55;stroke-linecap:round;stroke-linejoin:round}.quick-item b{display:block;font-size:13px;line-height:1.25}.quick-item small{display:block;font-size:10px;color:#6c597c;margin-top:3px;line-height:1.24}
.quick-effect-nav{position:sticky;top:0;z-index:1;display:flex;gap:8px;align-items:center;background:white;padding:9px 1px 5px;border-bottom:1px solid #f0e8f3}.quick-effect-nav button{background:#fcf9fe;border:1px solid #e9dff0;color:#654a7b;padding:5px 8px;border-radius:5px}
.quick-effect-banner h3{font-size:13px;margin:9px 0 2px;color:#513a64}.quick-effect-banner p{margin:0;color:#6c597c;font-size:11px}.quick-theme button:disabled{opacity:.58}
.quick-theme:dir(ltr) select{max-width:min(175px,55%)}

@media(max-width:979px){.quick-theme{inset:auto auto max(13px,env(safe-area-inset-bottom,0px)) 50%;translate:-50% 0;width:min(405px,calc(100vw - 18px));min-height:min(368px,calc(100dvh - 22px));max-height:min(calc(100dvh - 22px),670px);border-radius:10px}.quick-theme[data-roomy]{height:min(83dvh,740px);width:min(405px,calc(100vw - 18px))}.quick-theme[data-positioned]{translate:none}.quick-head{touch-action:none;cursor:grab;user-select:none}.quick-theme[data-dragging] .quick-head{cursor:grabbing}}
@media(max-height:440px){.quick-theme{inset-block-end:6px;max-height:calc(100dvh - 12px)}}


.quick-theme{box-sizing:border-box;min-height:0;max-height:calc(100dvh - 18px);width:min(394px,calc(100vw - 32px));height:min(585px,calc(100dvh - 18px));container-type:inline-size;text-shadow:none;border-color:#e9e4f4;color:#38334c}
.quick-theme :is(button,input,select){text-shadow:none}.quick-head,.quick-tabs,.quick-deck{background:linear-gradient(110deg,#f6f2ff,#fff7fb)}
.quick-head{position:relative;grid-template-columns:40px minmax(0,1fr) 34px 40px;gap:9px;padding:16px 10px 9px 16px;min-height:67px}
.quick-head h2{font-size:18px;color:#3c3054}.quick-head p{font-size:12px;color:#6d6482}.quick-cat{background:none;border:0;width:40px;height:40px;padding:0}
.quick-head .quick-settings,.quick-head .quick-close{background:none;border:0!important;width:40px;height:42px;font-size:24px!important}
.quick-head .quick-settings{display:grid;place-items:center;width:34px;height:42px;color:#695779;padding:0!important;font-size:19px!important}
.quick-theme nav[hidden],.quick-theme footer[hidden],.quick-theme aside[hidden],.quick-head button[hidden]{display:none!important}
.quick-plugin-settings{padding-block:14px}.quick-plugin-settings h3{font-size:16px;margin:0 0 16px}.quick-plugin-settings label{display:flex;align-items:center;justify-content:space-between;gap:12px;padding-block:12px;border-bottom:1px solid #ece8f4}.quick-plugin-settings p{color:#675b76;font-size:12px}.quick-workbench-intro{display:grid;gap:5px;padding:9px 0}.quick-workbench-intro p{margin:0;line-height:1.5}.quick-workbench-intro a{color:inherit;text-decoration:underline;text-underline-offset:2px}.quick-workbench-intro a:focus-visible{outline:2px solid currentColor;outline-offset:2px}.quick-head .quick-settings svg{width:19px;height:19px;display:block;stroke:currentColor;stroke-width:1.7;fill:none;stroke-linecap:round;stroke-linejoin:round}.quick-plugin-settings button{padding:6px 12px}.quick-plugin-settings [role=status]{min-height:1em}.quick-plugin-version{margin:16px 0 0!important;padding-top:10px;border-top:1px solid #ece8f4;font-size:11px!important;opacity:.85;text-align:center;font-variant-numeric:tabular-nums}.quick-plugin-settings input[role=switch]{appearance:none;width:38px;height:21px;flex:none;border:1px solid #c8bdd7;border-radius:12px;background:#dcd5e7;position:relative;cursor:pointer;margin:0}.quick-plugin-settings input[role=switch]:before{content:"";position:absolute;left:2px;top:2px;width:15px;height:15px;border-radius:50%;background:white}.quick-plugin-settings input[role=switch]:checked{background:#916cbe;border-color:#916cbe}.quick-plugin-settings input[role=switch]:checked:before{left:19px}.quick-plugin-settings input[role=switch]:focus-visible{outline:2px solid #916cbe;outline-offset:3px}
.quick-handle-mark{width:30px;height:12px;position:absolute;top:3px;left:calc(50% - 15px);background:radial-gradient(circle,#ad9cc5 1px,transparent 1.5px) left top/6px 6px;pointer-events:none}
.quick-tabs{gap:0;padding:0 5px}.quick-tabs button{font-size:14px;position:relative;min-height:44px;border:0;border-radius:0;background:none}.quick-tabs button[aria-selected=true]{color:#6f4a9e;background:none;border:0}
.quick-tabs button[aria-selected=true]:after{content:'';position:absolute;bottom:0;left:50%;transform:translateX(-50%);width:32px;height:3px;background:#916cbe;border-radius:4px}
.quick-content{padding:0 16px 7px;scrollbar-width:thin}
.quick-area+.quick-area{border-top:1px solid #ece8f4}
.quick-theme .quick-subhead{display:flex;width:100%;height:46px;gap:9px;align-items:center;min-width:0;border:0;background:none;padding:0;text-align:left;color:#3e3654;font-size:14px}
.quick-subhead small{margin-left:auto;min-width:0;white-space:nowrap;text-overflow:ellipsis;overflow:hidden;color:#736687}
.quick-subhead svg{width:19px;height:19px;flex:none;stroke:#9274b6;fill:none;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
.quick-subhead .quick-chevron{width:16px;height:16px}.quick-subhead[aria-expanded=true] .quick-chevron{transform:rotate(180deg)}
.quick-weather-grid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:2px;margin:2px 0 8px}
.quick-weather-grid button{display:grid;justify-items:center;align-content:center;gap:5px;min-height:63px;position:relative;font-size:clamp(11px,3.4cqi,13px);padding:0;border:0;background:none;color:#605771;white-space:nowrap}
.quick-weather-grid svg{width:28px;height:28px;display:block;fill:var(--weather-fill,none);stroke:var(--weather-ink,#9388a5);stroke-width:1.4;stroke-linecap:round;stroke-linejoin:round}
.quick-weather-grid :is([data-weather-kind=mist],[data-weather-kind=rain]){--weather-fill:#dfebff;--weather-ink:#6c86af}
.quick-weather-grid [data-weather-kind=snow]{--weather-ink:#5799bd}.quick-weather-grid [data-weather-kind=windowlight]{--weather-fill:#ffedc0;--weather-ink:#b1864f}.quick-weather-grid [data-weather-kind=petals]{--weather-fill:#f8d7e6;--weather-ink:#c4769f}
.quick-snow-styles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:0 0 5px}.quick-snow-styles button{display:grid;gap:3px;min-width:0;padding:4px!important;border:1px solid #dfd5ee!important;border-radius:7px;background:transparent;color:#605771;font-size:12px}.quick-snow-styles button[aria-pressed=true]{border-color:#a88ad2!important;background:#f3edff;color:#7143a8;font-weight:650}.quick-snow-preview{display:block;height:40px;border-radius:4px;background-color:#243449;background-position:center;background-size:cover}[data-snow-style=B] .quick-snow-preview{background-size:625px 1352px;background-position:35% 34%}.quick-weather-grid button[aria-pressed=true]{background:#f3edff;color:#7143a8;font-weight:650}
.quick-weather-grid button[aria-pressed=true]:after{content:'';position:absolute;bottom:3px;left:calc(50% - 2px);width:4px;height:4px;border-radius:50%;background:#8b64b5}
.quick-slider{gap:9px;min-height:42px}.quick-slider>span{min-width:38px}.quick-slider output{min-width:40px;text-align:right;color:#6c489c;font-variant-numeric:tabular-nums}
.quick-theme .quick-slider input{appearance:none;flex:1;min-width:0;height:40px;background:linear-gradient(90deg,#a884cc,#8762b3 var(--position),#ece7f5 var(--position)) center/100% 4px no-repeat;touch-action:pan-y;cursor:pointer;margin:0}
.quick-slider input::-webkit-slider-thumb{appearance:none;background:white;border:3px solid #8b67b9;border-radius:50%;width:17px;height:17px}
.quick-slider input::-moz-range-thumb{background:white;border:3px solid #8b67b9;border-radius:50%;width:12px;height:12px}
.quick-petal-color{min-height:44px}.quick-swatches{display:flex;gap:8px;align-items:center}
.quick-theme .quick-swatches input{padding:7px;width:40px;height:40px;border:0;background:none;cursor:pointer}
.quick-swatches input::-webkit-color-swatch{border:1px solid #d8c6e7;border-radius:50%;box-shadow:0 0 0 2px #f7f1fc}
.quick-swatches input::-webkit-color-swatch-wrapper{padding:0}
.quick-swatches input::-moz-color-swatch{border:1px solid #d8c6e7;border-radius:50%}
.quick-theme:has(>[data-music-links-editor])>:not([data-music-links-editor]){visibility:hidden!important;pointer-events:none!important}.quick-music-links{position:absolute;inset:10px;z-index:10;display:flex;flex-direction:column;gap:8px;padding:15px;background:#fbf9ff;color:#403452;border:1px solid #d8cbe8;border-radius:9px;box-shadow:0 10px 45px #121d3a40;max-height:calc(100% - 20px);overflow:auto}.quick-music-source-modes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}.quick-theme .quick-music-source-modes button{border:1px solid #ded3eb;background:#fff;border-radius:5px;color:#7955a6}.quick-theme .quick-music-source-modes button[aria-pressed=true]{background:#eee6fb;border-color:#bca5d4;font-weight:650}.quick-music-links-title,.quick-music-link-head,.quick-music-links-foot{display:flex;justify-content:space-between;align-items:center;gap:8px}.quick-music-links h3{font-size:19px;margin:0}.quick-music-links p{font-size:12px;color:#796d88;margin:0;line-height:1.5}.quick-theme .quick-music-links button{background:transparent;color:#7955a6;border:0;padding:6px;min-height:30px}.quick-music-links-title button{font-size:20px}.quick-music-links-list{display:grid;grid-template-columns:minmax(0,1fr);gap:8px;overflow-y:auto;overflow-x:hidden;scrollbar-width:thin;min-height:0;min-width:0}.quick-music-link-row{display:grid;grid-template-columns:minmax(0,1fr);min-width:0;box-sizing:border-box;gap:7px;border:1px solid #e4dced;background:#fff;padding:10px;border-radius:7px}.quick-music-link-row label{display:grid;grid-template-columns:minmax(0,1fr);min-width:0;gap:4px;color:#61566e;font-size:12px}.quick-theme .quick-music-link-row textarea{width:100%;max-width:100%;min-width:0;min-height:52px;resize:vertical;box-sizing:border-box;padding:6px;border:1px solid #e5ddea;background:#fcfaff;color:#433850;border-radius:4px;font:inherit}.quick-theme .quick-music-link-row input{width:100%;max-width:100%;min-width:0;box-sizing:border-box;margin:0;height:34px;padding:6px;border:1px solid #e5ddea;background:#fcfaff;color:#433850;border-radius:4px}.quick-theme .quick-music-links .quick-music-add{border:1px dashed #ccb9e0;border-radius:5px}.quick-theme .quick-music-links [data-music-links-save]{background:#8665b0;color:#fff;padding:8px 22px;border-radius:5px}.quick-deck[hidden]{display:none}.quick-deck{display:grid;grid-template-columns:auto minmax(0,1fr) auto;min-height:55px;flex:none;align-items:center;gap:8px;padding:4px 10px 4px 16px;border-bottom:1px solid #ece8f4}
.quick-playback-tools{grid-column:1/-1;display:grid;grid-template-columns:1fr 1fr 1.25fr;gap:6px;padding-bottom:4px}
.quick-playback-tools[hidden]{display:none}
.quick-playback-tools button{min-width:0;min-height:36px;font-size:13px;padding:1px 4px;color:inherit}
.quick-playback-tools button[aria-pressed=true]{background:color-mix(in srgb,currentColor 9%,transparent);border-color:currentColor}
.quick-note{width:19px;height:19px;flex:none;fill:none;stroke:#987cbb;stroke-width:1.4}.quick-song{flex:1;min-width:0;color:#4f3d70;line-height:1.32}
.quick-song strong,.quick-song small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.quick-song strong{font-size:14px}
.quick-song small{color:#695c80;font-size:11px}.quick-song .quick-music-status:empty{display:none}
.quick-transport{display:flex;align-items:center;gap:1px}.quick-transport button{border:0;background:none;width:clamp(32px,10.8cqi,43px);height:44px;color:#73539d;display:grid;place-items:center;padding:0}
.quick-transport .quick-player-switch{width:clamp(42px,12cqi,50px);height:44px;display:flex;flex-direction:column;justify-content:center;gap:2px;font-size:10px!important;padding:1px!important;background:transparent!important;border:0!important}.quick-player-switch .quick-track{flex:none}.quick-music-setting-label{font-size:12px;margin:3px 0 0;font-weight:600;color:inherit}.quick-theme .quick-music-source-modes button[aria-pressed=true]{box-shadow:inset 0 -2px currentColor;outline:1px solid currentColor;outline-offset:-1px}.quick-play-order{margin-bottom:4px}.quick-transport svg{width:19px;height:19px;fill:currentColor}.quick-transport [data-transport=play]{background:#ede0fc}
.quick-transport [data-transport=links] svg{fill:none;stroke:currentColor;stroke-width:1.45;width:17px}
.quick-bottom{padding:0 0 0 14px;min-height:48px;gap:3px}.quick-bottom button:not(.quick-switch){border:0;background:none}
.quick-bottom .quick-corner{width:44px;height:46px;flex:none;position:relative;display:grid;place-items:end;padding:0 5px 5px 0;color:#8b73b7;touch-action:none;cursor:nwse-resize}
.quick-theme :is(button,input,select):focus-visible{outline:2px solid #8662b0;outline-offset:-2px}
@container(max-width:322px){.quick-head{padding-left:11px}.quick-deck{padding-inline:8px;gap:6px}.quick-content{padding-inline:10px}.quick-bottom{padding-left:9px}.quick-subhead small{max-width:30%}.quick-weather-grid svg{width:25px;height:25px}}
@media(max-width:979px){.quick-theme{width:min(405px,calc(100vw - 24px));min-height:0}}

.quick-editor-group{padding:9px 0 12px;border-bottom:1px solid #eee9f5}
.quick-editor-group:last-child{border-bottom:0}
.quick-editor-title{margin:0;display:flex;align-items:center;gap:8px;min-height:38px;font-size:14px;font-weight:650;color:#413653}
.quick-editor-title svg,.quick-role-bar svg,.quick-picture-group button svg{width:19px;height:19px;flex:none;stroke:#9274b6;fill:none;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
.quick-editor-row{min-height:43px}.quick-editor-row>span,.quick-editor-row>label{font-size:13px}
.quick-theme .quick-font{appearance:auto;border:0;border-bottom:1px solid #d9cce9;border-radius:0;background:#f8f4fd;color:#5a427a;width:min(68%,210px);max-width:none;padding:8px 7px;min-height:36px}
.quick-editor-row .quick-color{gap:9px;color:#625473;font-size:12px}
.quick-theme .quick-editor-row .quick-swatch{box-sizing:border-box;width:36px;height:37px;border:none;background:none;padding:6px;cursor:pointer}
.quick-swatch::-webkit-color-swatch-wrapper{padding:0}.quick-swatch::-webkit-color-swatch{border:1px solid #d9cbe9;border-radius:50%;box-shadow:0 0 0 2px #f7f1fc}
.quick-swatch::-moz-color-swatch{border:1px solid #d9cbe9;border-radius:50%}
.quick-role-bar{display:grid;grid-template-columns:1fr 1fr;background:#f8f4fc;border-radius:8px;padding:3px;gap:3px;margin:3px 0 8px}
.quick-theme .quick-role-bar button{display:flex;align-items:center;justify-content:center;gap:7px;min-height:41px;border:none;border-radius:6px;background:none;color:#5d536f}
.quick-role-bar button[aria-pressed=true]{background:#ede4fa;color:#694399;font-weight:650}
.quick-portrait .quick-editor-title{border-top:1px solid #eee9f5;margin-top:10px;padding-top:7px}
.quick-frame-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:3px;margin-top:4px}
.quick-theme .quick-frame-grid button{display:grid;justify-items:center;align-content:center;gap:7px;padding:5px 0;min-height:87px;border:0;background:none;color:#5d516e;font-size:clamp(11px,3.2cqi,13px)}
.quick-frame-grid button[aria-pressed=true]{background:#f2ebfd;color:#6f4799;font-weight:650}
.quick-frame-art{display:grid;position:relative;place-items:center;width:43px;height:43px;background:#eee9f8;border-radius:50%;color:#a38fbd}
.quick-frame-head{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.45}
.quick-frame-art .quick-frame-line{position:absolute;inset:0;width:100%;height:100%;fill:none;stroke-width:6;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 1px #59477765)}
.quick-picture-group .quick-img-title{gap:11px;margin:2px 0 7px}
.quick-picture-group .quick-thumb{width:45px;height:42px;border:0;background-color:#f5effa;border-radius:5px}
.quick-picture-group .quick-img-title strong{display:block;color:#493d5b;font-size:14px}
.quick-picture-group .quick-url{background:#faf7fd;border:0;border-bottom:1px solid #e3d7ee;gap:4px;border-radius:5px 5px 0 0;align-items:stretch}
.quick-picture-group .quick-url input{min-height:42px;border:0;background:transparent;color:#493c5e;padding-inline:10px}
.quick-picture-group .quick-url button{display:flex;gap:4px;align-items:center;justify-content:center;min-width:61px;border:0;background:none;color:#71479d;border-radius:4px;padding:0 8px;font-size:12px;font-weight:650}
.quick-picture-group .quick-url button svg{width:15px;height:15px}
.quick-picture-group .quick-url button:hover,.quick-role-bar button:hover,.quick-frame-grid button:hover{background:#f0e8fa}

.quick-effect-body .quick-params{background:#f9f5fd;border:0;border-radius:6px;padding:3px 10px 6px}
.quick-effect-body .quick-slider{min-height:40px}.quick-effect-body .quick-slider>span{min-width:0;font-size:12px}.quick-effect-body .quick-slider output{min-width:43px}
.quick-effect-actions{align-items:center}.quick-effect-actions .quick-parameter-button,.quick-effect-actions button[data-remove]{display:flex;gap:5px;align-items:center;border:0;background:none;min-height:36px;padding:2px 5px;font-size:12px;color:#714c99}
.quick-effect-actions button[data-remove]{color:#85536f;margin-left:auto}.quick-parameter-button svg{height:15px;width:15px;stroke:currentColor;fill:none;stroke-width:1.55;stroke-linecap:round}
.quick-effect-body .quick-motion{background:none!important;min-height:38px}
.quick-noparams{font-size:11px;color:#766783;padding:0 0 4px 1px}
.quick-editor-row input:disabled{opacity:.55;cursor:default}
.quick-params .quick-empty{margin:5px 0;color:#746286}

.mock-title{display:flex;align-items:center;gap:7px;font-size:14px;color:#413653;margin:0;font-weight:650}.mock-title svg{width:19px;height:19px;stroke:#9274b6;fill:none;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}.mock-title small{margin-left:auto;font-weight:400;font-size:11px;color:#796b8c}
.layout-group{padding:10px 0 11px;border-bottom:1px solid #eee9f5}.layout-group:last-child{border:0}.layout-choice{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:9px}.layout-choice button,.recent-cards button{display:grid;place-items:center;gap:4px;min-height:54px;padding:5px 2px 5px;background:#fcf9fe;color:#665578;border:1px solid #e8e0ef;border-radius:6px;font-size:11px;line-height:1.35}
.layout-choice button[aria-pressed=true],.recent-cards button[aria-pressed=true]{background:#eee5fa;border-color:#c9b4e4;color:#694399;font-weight:650}.layout-choice .mini{width:40px;height:22px;border:1px solid currentColor;border-radius:3px;display:flex;align-items:center;justify-content:center;gap:2px;color:#9275ae;overflow:hidden}.mini i{display:block;background:currentColor;border-radius:1px;opacity:.65}
.native i:first-child{width:26px;height:3px}.native i:nth-child(2){width:2px;height:3px}.single i:first-child,.single i:last-child{width:3px;height:5px}.single i:nth-child(2){width:24px;height:9px;border:1px solid currentColor;background:none}.double{flex-wrap:wrap;padding:2px;align-content:center}.double i:first-child{width:32px;height:6px;border:1px solid currentColor;background:none}.double i:not(:first-child){height:3px;width:6px}.mini.auto-avatar{position:relative}.mini.auto-avatar:before{content:"A / B";font-size:9px;color:currentColor}.mini.portrait i{width:11px;height:14px;background:linear-gradient(currentColor 0 0) center/6px 3px no-repeat;border:1px solid currentColor;opacity:.8}.mini.portrait i:last-child{width:17px;height:3px;background:currentColor;border:none}.mini.image i{width:15px;height:14px;position:relative;opacity:.85;background:linear-gradient(145deg,transparent 45%,currentColor 45% 58%,transparent 58%),linear-gradient(-132deg,transparent 55%,currentColor 55% 75%,transparent 75%);border:1px solid currentColor}.mini.image i:last-child{width:16px;height:3px;border:none;background:currentColor}
.recent-row{display:flex;align-items:center;justify-content:space-between;min-height:42px;color:#665578;font-size:13px}.group-toggle{display:flex;align-items:center;gap:5px;background:none!important;border:0!important;padding:3px 0!important;font-size:12px!important;color:#6b5684}.group-toggle .quick-track:before{transition:none}.group-toggle[aria-checked=true] .quick-track{background:#9272b9;border-color:#9272b9}.group-toggle[aria-checked=true] .quick-track:before{left:17px}.recent-cards{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}.recent-cards button{min-height:69px;padding:6px 2px}.recent-mini{width:40px;height:34px;color:#a18bb8;display:grid;gap:3px;padding:3px;overflow:hidden;border:1px solid currentColor;border-radius:3px}.recent-mini i{display:block;border:1px solid currentColor;background:#c3b1d726;border-radius:1px}.recent-mini.list{grid-template-rows:repeat(3,1fr)}.recent-mini.cards{grid-template-rows:repeat(2,1fr);gap:3px}.recent-mini.pair{grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr}.recent-mini.auto{grid-template-columns:1fr 1fr;grid-template-rows:1.2fr .8fr}.recent-mini.auto i:first-child{grid-column:1/-1}.recent-mini.list i{background:linear-gradient(90deg,currentColor 0 16%,transparent 16% 27%,currentColor 27% 75%,transparent 75%);opacity:.58;border:0;height:3px;align-self:center}.recent-mini.cards i{background:linear-gradient(90deg,#b39ac682 0 28%,transparent 28%);border-color:currentColor}
.layout-note{margin:8px 0 0;font-size:11px;color:#786a87;line-height:1.4}.state-message{padding-top:6px;min-height:16px;color:#6f568a;font-size:11px}.quick-corner span{font-size:20px;line-height:1}.other-tab{padding:12px 0}.other-tab p{color:#726580;font-size:12px}.other-tab h3{font-size:14px;color:#413653}.quick-theme[hidden]{display:none}.reopen{position:fixed;bottom:24px;right:18px;padding:9px;background:#fff;color:#60477a;border:1px solid #e9dff3;border-radius:8px;font:14px system-ui}
@container(max-width:322px){.quick-tabs button{font-size:12px}.layout-choice button{min-height:49px}.recent-cards{gap:4px}.recent-cards button{font-size:10px}.recent-mini{width:35px}.layout-group{padding-block:9px}}
.state-message{position:absolute;width:1px;height:1px;min-height:0;overflow:hidden;clip-path:inset(50%);padding:0}[data-choice=avatar]{grid-template-columns:1fr 1fr}.layout-group[hidden]{display:none!important}
`;
const val = (value,defaultValue='')=>value||defaultValue;
function make(document,tag,text,cls) {
  const el=document.createElement(tag);
  if(text) el.textContent=text;
  if(cls) el.className=cls;
  return el;
}
const effectCopy=effect=>{
  const {id,target,settings}=effect;
  const avatar=roles[target.slice(7)];
  const place=target.startsWith('page:')?TAVERN_PAGES[target.slice(5)]?.name:places[target];
  if(id==='avatar-fx') return [avatar+' · '+AVATAR_FX[settings.kind],settings.motion===false?'按作者设置静止显示':''];
  if(id==='avatar-reflection') return [avatar+' · 倒影',(settings.strength===0?'作者将倒影强度设为 0':'')];
  if(id==='liquid-glass') return [place+' · 液态玻璃','关闭液态效果时保留磨砂'];
  return ['顶栏 · 灵动岛','关闭后保留固定的酒馆按钮栏'];
};
const colorHex=value=>{
  if(/^#[0-9a-f]{6}$/iu.test(value))return value;
  if(/^#[0-9a-f]{3}$/iu.test(value))return '#'+[...value.slice(1)].map(c=>c+c).join('');
  const parts=/^rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)/u.exec(value);
  return parts?'#'+parts.slice(1).map(c=>Math.min(255,Number(c)).toString(16).padStart(2,'0')).join(''):null;
};
export function createThemeQuickPanel(document,_workbenchShadow,actions) {
  const view=document.defaultView;
  const style=make(document,'style',css),authoredStyle=make(document,'style');
  const panel=make(document,'aside',null,'quick-theme');
  panel.hidden=true;panel.dataset.themeQuickPanel='';panel.setAttribute('aria-label','主题快调');
  panel.innerHTML=`<header class="quick-head" title="拖标题栏移动面板"><b class="quick-handle-mark" aria-hidden="true"></b><img alt="" class="quick-cat"><div><h2>主题快调</h2><p></p></div><button type="button" class="quick-settings" aria-label="插件设置" title="插件设置">⚙</button><button type="button" class="quick-close" aria-label="关闭主题快调">×</button></header><aside class="quick-deck" aria-label="音乐播放器" hidden></aside><nav class="quick-tabs" role="tablist" aria-label="快调分类"></nav><div class="quick-content" role="tabpanel"></div><footer class="quick-bottom"><label class="quick-master">插件效果<button type="button" data-quick-master class="quick-switch" role="switch" aria-label="插件效果"><span class="quick-track" aria-hidden="true"></span><span></span></button></label><button type="button" data-quick-reset>恢复主题默认</button><button type="button" class="quick-corner" aria-label="拖动窗角调整大小" title="拖动窗角调整大小"><svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 20L20 4M11 20L20 11M18 20L20 18"/></svg></button></footer><div data-quick-live aria-live="polite" style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)"></div>`;
  panel.querySelector('img').src=kitten;
  // Tavern's editor launcher can live under a transformed, zero-height container.
  // Keep the fixed-size panel in a document-level portal so it tracks the viewport.
  const host=make(document,'div');host.dataset.huijingQuickPortal='';host.style.display='contents';
  host.attachShadow({mode:'open'}).append(style,authoredStyle,panel);
  document.documentElement.append(host);
  const content=panel.querySelector('.quick-content'),nav=panel.querySelector('nav'),head=panel.querySelector('header');
  const master=panel.querySelector('[data-quick-master]'),reset=panel.querySelector('[data-quick-reset]');
  const status=panel.querySelector('[data-quick-live]'),buttons=new Map(),closeButton=panel.querySelector('.quick-close');
  let tab='text',theme,state,trigger,epoch=0,drag,settingsOpen=false;
  const settingsButton=panel.querySelector('.quick-settings'),footer=panel.querySelector('.quick-bottom');
  let versionRequest;
  const skinController=createQuickPanelSkinController(panel,authoredStyle,()=>view.localStorage);
  settingsButton.hidden=false;
  let focusedEffect='',portraitRole='ai';
  const visibleTabs=()=>[...buttons.keys()].filter(id=>!(theme?.external&&id==='text')&&(id!=='portrait'||actions.portraitAvailable));
  const syncTab=()=>{
    if(settingsOpen){drawPluginSettings();return;}
    nav.hidden=footer.hidden=!theme;
    head.querySelector('h2').textContent='主题快调';
    settingsButton.setAttribute('aria-expanded','false');settingsButton.textContent='⚙';settingsButton.setAttribute('aria-label','插件设置');settingsButton.title='插件设置';
    const shown=visibleTabs();
    if(!shown.includes(tab))tab=theme?.external?'effects':'text';
    for(const [id,button] of buttons){button.hidden=!shown.includes(id);button.setAttribute('aria-selected',String(id===tab));button.tabIndex=id===tab?0:-1;}
    nav.style.setProperty('--quick-tab-count', String(shown.length));
    content.setAttribute('aria-label',categories[tab]);draw();
  };
  for (const [id,label] of Object.entries(categories)) {
    const button=make(document,'button',label);button.type='button';button.setAttribute('role','tab');nav.append(button);buttons.set(id,button);
    button.onclick=()=>{tab=id;focusedEffect='';syncTab();content.scrollTop=0};
    button.onkeydown=e=>{
      const tabs=visibleTabs(),direction={ArrowRight:1,ArrowLeft:-1}[e.key];
      if (direction) {e.preventDefault();e.stopPropagation();tab=tabs[(tabs.indexOf(id)+direction+tabs.length)%tabs.length];syncTab();buttons.get(tab).focus();}
    };
  }
  const open=control=>{
    if (!panel.hidden) return;
    trigger=control;settingsOpen=false;panel.hidden=false;status.textContent=theme?'改动仅用于当前主题':'';syncTab();restorePosition();(theme&&!theme.external?buttons.get(tab):settingsButton.hidden?closeButton:settingsButton).focus({preventScroll:true});
  };
  const close=(restore=true)=>{if(panel.hidden)return;closeMusicLinks();panel.hidden=true;epoch++;drag=undefined;panel.removeAttribute('data-dragging');
    if(restore)trigger?.focus({preventScroll:true});
  };
  function drawPluginSettings(){
    nav.hidden=footer.hidden=true;panel.querySelector('.quick-deck').hidden=true;
    head.querySelector('h2').textContent='插件设置';head.querySelector('p').textContent='全局设置';settingsButton.setAttribute('aria-expanded','true');settingsButton.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5l-7 7 7 7M5 12h14"/></svg>';settingsButton.setAttribute('aria-label','返回主题快调');settingsButton.title='返回主题快调';
    content.replaceChildren();content.setAttribute('aria-label','插件设置');
    const section=make(document,'section',null,'quick-plugin-settings');
    const label=make(document,'label'),text=make(document,'span','启用工作台编辑器'),control=make(document,'input');control.type='checkbox';control.setAttribute('role','switch');control.setAttribute('aria-label','启用工作台编辑器');control.checked=actions.pluginSettings?.editorEnabled?.()===true;
    const result=make(document,'p');result.setAttribute('role','status');
    control.onchange=()=>{if(!actions.pluginSettings?.setEditorEnabled(control.checked)){control.checked=actions.pluginSettings?.editorEnabled?.()===true;result.textContent='未能保存插件设置。';}else{result.textContent='已保存设置。';}};
    if(actions.pluginSettings?.setEditorEnabled){
      label.append(text,control);
      const intro=make(document,'div',null,'quick-workbench-intro');
      const posts=make(document,'p','详细介绍：');
      for(const [i,url] of ['https://discord.com/channels/1379304008157499423/1572236919688007730','https://discord.com/channels/1291925535324110879/1572241350580240435'].entries()){
        if(i)posts.append(document.createTextNode(' · '));
        const link=make(document,'a','帖子 '+(i+1));link.href=url;link.target='_blank';link.rel='noopener noreferrer';posts.append(link);
      }
      intro.append(make(document,'p','工作台用于制作和编辑酒馆美化主题。'),posts,make(document,'p','仅使用主题快调功能（如特效、音乐播放器等）的用户无需开启。'));
      section.append(label,intro);
    }
    const skinLabel=make(document,'label'),skinName=make(document,'span','快调外观'),skinSelect=make(document,'select');
    skinSelect.setAttribute('aria-label','快调外观');skinSelect.dataset.quickSkinPreference='';
    bindQuickSkinPreferenceSelect(document,skinSelect,skinController,saved=>{result.textContent=saved?'已保存快调外观。':'未能保存快调外观。';});
    skinLabel.append(skinName,skinSelect);
    section.append(skinLabel,make(document,'p','跟随主题会自动使用主题提供的专属皮肤；绘境原版与纸间来信在切换主题后保持不变。'),result);
    const version=make(document,'p','版本读取中…','quick-plugin-version');version.dataset.pluginVersion='';
    section.append(version);
    content.append(section);
    if(!versionRequest)versionRequest=installedPluginVersion((...args)=>view.fetch(...args));
    void versionRequest.then(value=>{
      if(!value)versionRequest=null;
      if(version.isConnected)version.textContent=value?'绘境 · v'+value:'版本暂不可用';
    });
  }
  settingsButton.onclick=()=>{settingsOpen=!settingsOpen;closeMusicLinks();syncTab();};
  closeButton.onclick=()=>close();
  panel.onkeydown=e=>{if(e.key==='Escape'&&!e.isComposing){e.preventDefault();e.stopPropagation();const editor=panel.querySelector('[data-music-links-editor]');if(editor)closeMusicLinks(true);else if(settingsOpen){settingsOpen=false;syncTab();settingsButton.focus();}else close();}};
  for(const type of ['mousedown','touchstart'])panel.addEventListener(type,e=>e.stopPropagation());
  master.onclick=()=>{
    const on=!actions.enabled();
    actions.setEnabled(on);epoch++;draw();
    status.textContent=on?'已开启插件效果':'已关闭插件效果，设置保留';
  };
  reset.onclick=()=>{actions.reset();epoch++;focusedEffect='';draw();status.textContent='已恢复当前主题默认设置';};
  function place(left,top,moved=true) {
    const port=view.visualViewport;
    const x=port?.offsetLeft??0,y=port?.offsetTop??0,w=port?.width??view.innerWidth,h=port?.height??view.innerHeight;
    const r=panel.getBoundingClientRect(),edge=9;
    panel.dataset.positioned='';
    if(moved)panel.dataset.moved='';
    panel.style.left=Math.max(x+edge,Math.min(x+w-r.width-edge,left))+'px';
    panel.style.top=Math.max(y+edge,Math.min(y+h-r.height-edge,top))+'px';
    panel.style.right='auto';panel.style.bottom='auto';
  }
  function restorePosition() {
    if(panel.hidden)return;
    const port=view.visualViewport,w=port?.width??view.innerWidth,h=port?.height??view.innerHeight;
    const x=port?.offsetLeft??0,y=port?.offsetTop??0,r=panel.getBoundingClientRect();
    if(panel.hasAttribute('data-moved'))place(r.left,r.top);
    else place(x+(w<980?(w-r.width)/2:w-r.width-75),y+h-r.height-Math.max(9,Math.min(100,(h-r.height)*.43)),false);
  }
  // Some Tavern themes establish a fixed containing block with zero height.
  // Coordinates measured from the visual viewport keep the panel reachable.
  if(view.ResizeObserver)new view.ResizeObserver(restorePosition).observe(panel);
  view.visualViewport?.addEventListener('resize',restorePosition);
  view.visualViewport?.addEventListener('scroll',restorePosition);
  const grip=panel.querySelector('.quick-corner');
  function resizeFrom(size,dx,dy){
    const port=view.visualViewport;
    const right=(port?.offsetLeft??0)+(port?.width??view.innerWidth)-9;
    const bottom=(port?.offsetTop??0)+(port?.height??view.innerHeight)-9;
    const maxW=right-size.left,maxH=bottom-size.top;
    panel.dataset.moved='';
    panel.style.width=Math.min(maxW,Math.max(Math.min(maxW,270),size.w+dx))+'px';
    panel.style.height=Math.min(maxH,Math.max(Math.min(maxH,248),size.h+dy))+'px';
    place(size.left,size.top);
  }
  let sizing;
  const measure=()=>{const r=panel.getBoundingClientRect();return {left:r.left,top:r.top,w:r.width,h:r.height};};
  grip.onpointerdown=e=>{
    if(e.button!==0||!e.isPrimary)return;
    sizing={...measure(),x:e.clientX,y:e.clientY,id:e.pointerId};
    grip.setPointerCapture(e.pointerId);e.preventDefault();
  };
  grip.onpointermove=e=>{if(sizing?.id===e.pointerId)resizeFrom(sizing,e.clientX-sizing.x,e.clientY-sizing.y);};
  grip.onpointerup=grip.onpointercancel=grip.onlostpointercapture=()=>{sizing=undefined;};
  grip.onkeydown=e=>{
    const step={ArrowUp:[0,-12],ArrowDown:[0,12],ArrowLeft:[-12,0],ArrowRight:[12,0]}[e.key];
    if(step){e.preventDefault();resizeFrom(measure(),...step);}
  };
  for(const handle of [head]){
    handle.addEventListener('pointerdown',e=>{
      if(e.button!==0 || !e.isPrimary || e.target.closest('button'))return;
      const r=panel.getBoundingClientRect();drag={id:e.pointerId,x:e.clientX-r.left,y:e.clientY-r.top};
      handle.setPointerCapture(e.pointerId);panel.dataset.dragging='';e.preventDefault();
    });
    handle.addEventListener('pointermove',e=>{if(drag?.id===e.pointerId)place(e.clientX-drag.x,e.clientY-drag.y)});
    for(const type of ['pointerup','pointercancel','lostpointercapture'])handle.addEventListener(type,()=>{
      drag=undefined;panel.removeAttribute('data-dragging');
    });
  }
  view.addEventListener('resize',()=>{
    restorePosition();
  });
  function edit(field,value){actions.field(field,value);status.textContent='已更新当前主题';}
  function original(field){return actions.authoredValue(field)||field.authored;}
  function editorHeading(group,title,picture){
    const h=make(document,'h3',null,'quick-editor-title');
    h.append(svg(picture),make(document,'span',title));group.append(h);
  }
  function slider(caption,name,value,min,max,step,unit,update){
    const row=make(document,'label',null,'quick-row quick-slider quick-editor-row');
    const control=make(document,'input'),out=make(document,'output');
    control.type='range';control.min=min;control.max=max;control.step=step;control.value=String(value);
    control.setAttribute('aria-label',name);
    const paint=()=>{out.value=control.value+unit;control.style.setProperty('--position',(100*(control.value-min)/(max-min))+'%');};
    paint();control.oninput=()=>{paint();update(control.value);};
    row.append(make(document,'span',caption),control,out);return row;
  }
  function drawText() {
    const fields=theme.fields.filter(f=>f.type!=='image');
    if(!fields.length){content.append(make(document,'p','当前主题没有可快调的文字设置。','quick-empty'));return;}
    for(const name of [...new Set(fields.map(field=>field.group))]){
      const rows=fields.filter(f=>f.group===name);
      if(!rows.length)continue;
      const group=make(document,'section',null,'quick-editor-group');editorHeading(group,name,'M3 6h18M6 6v3m12-3v3m-6-3v14m-4 0h8');content.append(group);
      for(const field of rows){
        const row=make(document,'div',null,'quick-row quick-editor-row');
        const caption=make(document,'label',field.label);
        caption.htmlFor='quick-'+field.key;row.append(caption);group.append(row);
        const previous=state.fields[field.key];
        const name=field.group+field.label;
        if(field.type==='font'){
          const sel=make(document,'select');sel.id=caption.htmlFor;sel.classList.add('quick-font');sel.setAttribute('aria-label',name);
          for(const [value,label] of [['','主题原字体（'+quickFontLabel(field.authored)+'）'],['serif','系统宋体'],['sans','系统黑体']]){
            const option=make(document,'option',label);option.value=value;sel.append(option);
          }
          sel.value=previous||'';sel.onchange=()=>edit(field,sel.value);row.append(sel);
        }else if(field.type==='size'){
          let value=parseFloat(previous||original(field));if(!Number.isFinite(value))value=16;
          row.replaceWith(slider(field.label,name,value,8,72,.1,' px',v=>edit(field,v+'px')));
        }else if(field.type==='color'){
          const wrapper=make(document,'div',null,'quick-color'),hex=colorHex(previous||original(field)),shown=make(document,'span',hex?.toUpperCase()||'主题颜色');
          const input=make(document,'input');input.type='color';input.classList.add('quick-swatch');input.id=caption.htmlFor;input.value=hex||'#594663';input.setAttribute('aria-label',name);
          input.oninput=()=>{shown.textContent=input.value.toUpperCase();edit(field,input.value)};wrapper.append(shown,input);row.append(wrapper);
        }
      }
    }
  }
  function drawWallpaper(){
    if(!actions.wallpaperStatus)return;
    const group=make(document,'section',null,'quick-editor-group quick-wallpaper');group.dataset.quickWallpaper='';
    const current=make(document,'div',null,'quick-wallpaper-current'),headline=make(document,'h3','壁纸');
    const change=make(document,'button','更换');change.type='button';change.dataset.wallpaperChange='';change.setAttribute('aria-expanded','false');
    const clear=make(document,'button','跟随酒馆全局');clear.type='button';clear.dataset.wallpaperClear='';
    const rules=make(document,'div',null,'quick-wallpaper-rules');
    rules.append(make(document,'p','优先级：聊天锁定壁纸 ＞ 主题壁纸 ＞ 酒馆全局壁纸'));
    const binding=make(document,'div',null,'quick-wallpaper-binding');binding.dataset.wallpaperBinding='';
    const caption=make(document,'div'),name=make(document,'strong','当前壁纸'),source=make(document,'small');name.dataset.wallpaperName='';
    source.dataset.wallpaperSource='';source.setAttribute('role','status');
    const thumb=make(document,'img',null,'quick-wallpaper-thumb');thumb.alt='绘境主题壁纸预览';thumb.referrerPolicy='no-referrer';thumb.hidden=true;
    const lock=make(document,'p','当前聊天使用锁定壁纸；更换只会修改主题壁纸。','quick-system-message');lock.dataset.wallpaperLock='';lock.setAttribute('role','status');
    caption.append(name,source);binding.append(thumb,caption,change);
    const feedback=make(document,'p',null,'quick-feedback');feedback.setAttribute('role','status');
    const report=(text='',error=false)=>{feedback.toggleAttribute('data-error',error);feedback.textContent=text;};
    const choices=make(document,'div',null,'quick-wallpaper-choices'),setup=make(document,'div',null,'quick-wallpaper-setup');
    let generation=0;
    const from=label=>{const b=make(document,'button',label);b.type='button';choices.append(b);return b};
    const tavern=from('从酒馆图库选择'),local=from('本地上传'),remote=from('外部链接');choices.append(clear);
    const picker=make(document,'div',null,'quick-wallpaper-picker');picker.hidden=true;picker.append(make(document,'p','选择更换方式'),choices,setup);
    current.append(headline);sectionReset(current,'恢复主题原图',()=>{closePicker();actions.wallpaperReset();wallpaperChanged();report('已恢复主题原图。');},'wallpaper');group.append(current,binding,lock,rules,picker,feedback);content.append(group);
    wallpaperChanged();
    const open=(choice)=>{setup.replaceChildren();report();for(const b of [tavern,local,remote,clear])b.setAttribute('aria-pressed',String(b===choice));return ++generation};
    const closePicker=()=>{open();picker.hidden=true;change.textContent='更换';change.setAttribute('aria-expanded','false');};
    change.onclick=()=>{if(!picker.hidden){closePicker();return;}picker.hidden=false;change.textContent='取消';change.setAttribute('aria-expanded','true');report();};
    const active=ticket=>generation===ticket&&group.isConnected&&!panel.hidden&&!picker.hidden;
    const finish=(value,ticket)=>{
      if(!active(ticket)||!actions.wallpaperSelect(value))return;
      closePicker();wallpaperChanged();report('已设为当前主题的壁纸。');clear.disabled=false;
    };
    clear.onclick=()=>{const ticket=open(clear);if(active(ticket)&&actions.wallpaperSelect({kind:'native'})){closePicker();wallpaperChanged();report('已跟随酒馆。');}};
    tavern.onclick=async()=>{
      const ticket=open(tavern);report('正在读取酒馆背景…');
      try{
        const files=await actions.wallpaperBackgrounds();
        if(!active(ticket))return;
        if(!files.length){report('酒馆里还没有背景。');return;}
        report();
        const form=make(document,'form'),select=make(document,'select');select.setAttribute('aria-label','选择酒馆背景');
        for(const file of files){const option=make(document,'option',file);option.value=file;select.append(option);}
        if(files.includes(state.wallpaper?.file))select.value=state.wallpaper.file;
        const apply=make(document,'button','设为壁纸');apply.type='submit';form.append(select,apply);setup.append(form);
        form.onsubmit=event=>{event.preventDefault();finish({kind:'tavern',file:select.value},ticket);};
        select.focus();
      }catch(error){if(active(ticket))report(error.message,true);}
    };
    local.onclick=()=>{
      const ticket=open(local),file=make(document,'input');file.type='file';file.accept='image/png,image/jpeg,image/webp,image/gif';file.hidden=true;setup.append(file);
      file.onchange=async()=>{
        if(!file.files[0])return;
        report('正在上传壁纸…');
        try{
          if(await actions.wallpaperUpload(file.files[0],()=>active(ticket))&&active(ticket)){
            closePicker();wallpaperChanged();report('已设为当前主题的壁纸。');
          }
        }catch(error){if(active(ticket))report(error.message,true);}
      };
      file.click();
    };
    remote.onclick=()=>{
      const ticket=open(remote),form=make(document,'form'),input=make(document,'input');
      input.type='url';input.required=true;input.placeholder='粘贴 HTTPS 图片链接';input.setAttribute('aria-label','壁纸图片链接');
      if(state.wallpaper?.kind==='remote')input.value=state.wallpaper.url;else if(!state.wallpaper)input.value=actions.wallpaperStatus()?.authoredUrl||'';
      const apply=make(document,'button','设为壁纸');apply.type='submit';form.append(input,apply);setup.append(form);
      form.onsubmit=event=>{
        event.preventDefault();
        const value=normalizeQuickWallpaper({kind:'remote',url:input.value});
        if(!value){report('请填写可公开访问的 HTTPS 图片链接。',true);return;}
        apply.disabled=true;report('正在读取图片…');
        const image=new view.Image();image.referrerPolicy='no-referrer';
        const done=ok=>{
          view.clearTimeout(timer);image.onload=image.onerror=null;
          if(!active(ticket))return;
          apply.disabled=false;
          if(ok)finish(value,ticket);else report('图片未能读取，原壁纸保持不变。',true);
        };
        const timer=view.setTimeout(()=>done(false),7000);
        image.onload=()=>done(Boolean(image.naturalWidth&&image.naturalHeight));image.onerror=()=>done(false);image.src=value.url;
      };
      input.focus();
    };
  }
  function wallpaperChanged(){
    const group=content.querySelector('[data-quick-wallpaper]');
    if(!group)return;
    const selected=actions.wallpaperStatus(),assigned=normalizeQuickWallpaper(state.wallpaper);
    const assignedUrl=assigned?.kind==='remote'?assigned.url:assigned?.file?tavernBackgroundPath(assigned.file):'';
    const binding=group.querySelector('[data-wallpaper-binding]'),thumb=binding.querySelector('img'),source=binding.querySelector('[data-wallpaper-source]'),name=binding.querySelector('[data-wallpaper-name]');
    const locked=selected.kind==='locked',native=selected.kind==='native';
    const url=locked||native?selected.nativeUrl||'':assignedUrl||selected.authoredUrl||'';
    name.textContent=locked?'当前：聊天锁定壁纸':native?'当前：酒馆全局壁纸':'当前：主题壁纸';
    group.querySelector('[data-wallpaper-lock]').hidden=!locked;
    group.querySelector('[data-wallpaper-clear]').disabled=native;
    const reset=group.querySelector('[data-section-reset=wallpaper]');if(reset)reset.disabled=!assigned;
    source.textContent=locked?'聊天独立设置':native?'跟随酒馆':assigned?.kind==='local'?'本地上传':assigned?.kind==='remote'?'自定义 · 外部链接':assigned?.file?'酒馆背景':'主题原图 · '+(url?'外部链接':'未检测到原图');
    if(thumb.dataset.source===(url||''))return;
    thumb.dataset.source=url||'';
    thumb.hidden=true;
    thumb.removeAttribute('src');
    if(!url)return;
    // Avoid showing a broken image, and discard an older load when the choice changes.
    const probe=new view.Image();
    probe.referrerPolicy='no-referrer';
    probe.onload=()=>{if(thumb.dataset.source===url){thumb.src=url;thumb.hidden=false;}};
    probe.onerror=()=>{if(thumb.dataset.source===url){thumb.hidden=true;source.textContent='暂时无法预览';}};
    thumb.onerror=()=>{if(thumb.dataset.source===url){thumb.hidden=true;source.textContent='暂时无法预览';}};
    probe.src=url;
  }
  function drawImages() {
    drawWallpaper();
    const fields=theme.fields.filter(f=>f.type==='image');
    if(!fields.length)return;
    content.append(make(document,'h3','其他图片','quick-editor-title'));
    for(const field of fields){
      const group=make(document,'section',null,'quick-editor-group quick-picture-group'),h=make(document,'div',null,'quick-img-title');
      const thumb=make(document,'div',null,'quick-thumb');thumb.setAttribute('aria-hidden','true');thumb.style.backgroundImage=actions.currentValue(field);
      const info=make(document,'div');info.append(make(document,'strong',field.label),make(document,'small',state.fields[field.key]?'当前：自定义图片链接':'当前：主题原图'));
      const form=make(document,'form',null,'quick-url'),input=make(document,'input');input.type='url';input.inputMode='url';input.placeholder='粘贴图片直链';input.value=val(state.fields[field.key]);input.setAttribute('aria-label',field.label+'的图片直链');
      const send=make(document,'button','应用');send.type='submit';send.append(svg('M5 12l4 4 10-10'));
      const feedback=make(document,'p',null,'quick-feedback');feedback.setAttribute('role','status');
      form.onsubmit=e=>{
        e.preventDefault();
        if(!input.value.trim()){
          edit(field,'');thumb.style.backgroundImage=actions.currentValue(field);
          info.querySelector('small').textContent='当前：主题原图';feedback.textContent='';return;
        }
        let url;try{url=publicThemeUrl(input.value);}catch(error){feedback.textContent=error.message;return;}
        const ticket=epoch,probe=new view.Image();probe.referrerPolicy='no-referrer';send.disabled=true;feedback.textContent='正在读取图片…';
        const finish=ok=>{
          if(ticket!==epoch||!group.isConnected)return;
          send.disabled=false;
          if(!ok){feedback.textContent='图片未能读取，原图已保留。';return;}
          edit(field,url);thumb.style.backgroundImage=actions.currentValue(field);info.querySelector('small').textContent='当前：自定义图片链接';feedback.textContent='';
        };
        const timeout=view.setTimeout(()=>{probe.onload=probe.onerror=null;finish(false);},7000);
        probe.onerror=()=>{view.clearTimeout(timeout);finish(false)};
        probe.onload=()=>{view.clearTimeout(timeout);finish(true)};probe.src=url;
      };
      h.append(thumb,info);form.append(input,send);group.append(h,form,feedback);content.append(group);
    }
  }
  function parameterControls(effect,title,key,container){
    const isGlass=effect.id==='liquid-glass', disabled=isGlass&&!actions.liquidAvailable();
    if(isGlass)container.append(make(document,'p',disabled?'当前浏览器未声明支持所需的 SVG 背景滤镜，保留磨砂。':'液态折射可能增加设备负担，若卡顿或效果异常，可随时关闭。','quick-empty'));
    for(const [id,def] of Object.entries(quickParameterFields(effect))){
      const name=title+' · '+def.label;
      const value=effect.settings[id]??(isGlass?GLASS_DEFAULTS[id]:({motion:true,color:'#ffffff',size:100,strength:100,density:6,speed:100})[id]);
      const editValue=next=>{actions.parameter(key,id,next);status.textContent='已更新当前主题特效';};
      if(def.type==='number'){
        const row=slider(def.label,name,value,...def.range,def.step,def.suffix,next=>editValue(Number(next)));
        row.querySelector('input').disabled=disabled;container.append(row);continue;
      }
      const row=make(document,'div',null,'quick-row quick-editor-row');row.append(make(document,'span',def.label));
      if(def.type==='color'){
        const input=make(document,'input');input.type='color';input.classList.add('quick-swatch');input.value=value||'#ffffff';input.disabled=disabled;input.setAttribute('aria-label',name);
        const swatch=make(document,'div',null,'quick-color'),hex=make(document,'span',input.value.toUpperCase());
        input.oninput=()=>{editValue(input.value);hex.textContent=input.value.toUpperCase();};swatch.append(hex,input);row.append(swatch);
      } else {
        const control=make(document,'button',null,'quick-switch quick-motion');control.type='button';control.setAttribute('role','switch');control.disabled=disabled;control.setAttribute('aria-label',name);
        control.append(make(document,'span',null,'quick-track'),make(document,'span'));
        const sync=on=>{control.setAttribute('aria-checked',String(on));control.lastChild.textContent=on?'开':'关';};
        sync(value===true);control.onclick=()=>{const on=control.getAttribute('aria-checked')!=='true';editValue(on);sync(on);};row.append(control);
      }
      container.append(row);
    }
  }
  function drawPortrait(){
    if(!actions.portraitAvailable)return;
    const section=make(document,'section',null,'quick-editor-group quick-portrait');
    const roleBar=make(document,'div',null,'quick-role-bar');
    for(const [id,name] of [['ai','AI 头像'],['user','用户头像']]){
      const button=make(document,'button',name);button.type='button';button.dataset.portraitRole=id;
      button.setAttribute('aria-pressed',String(id===portraitRole));
      button.prepend(svg(id==='ai'?'M4 10A8 8 0 0 1 20 10v4a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zm4 2v1m8-1v1M12 2V0M9 15h6':'M12 3a4 4 0 1 1 0 8 4 4 0 1 1 0-8zm-7 17a7 7 0 0 1 14 0'));
      button.onclick=()=>{portraitRole=id;draw();content.querySelector('[data-portrait-role="'+id+'"]')?.focus({preventScroll:true});};
      roleBar.append(button);
    }
    section.append(roleBar);
    for(const [key,{label,min,max}] of Object.entries(portraitFields)){
      const value=state.portrait?.[portraitRole]?.[key]??100;
      section.append(slider(label,'头像'+label,value,min,max,1,'%',v=>{actions.portrait(portraitRole,key,Number(v));status.textContent='已更新当前主题头像';}));
    }
    const role=portraitRole, prefs=state.portrait?.[role]??{};
    const hdRow=make(document,'div',null,'quick-row quick-appearance-row'),hd=make(document,'button',null,'quick-switch');
    hd.type='button';hd.setAttribute('role','switch');hd.setAttribute('aria-label','高清头像');
    const track=make(document,'span',null,'quick-track');track.setAttribute('aria-hidden','true');hd.append(track,make(document,'span'));
    hdRow.append(make(document,'span','高清头像'),hd);section.append(hdRow);
    const details=make(document,'section',null,'quick-static-framing');
    editorHeading(details,'头像取景',effectIcons.portrait);
    const framingHeading=details.querySelector('.quick-editor-title');
    const body=make(document,'div',null,'quick-crop-controls'),preview=make(document,'div',null,'quick-crop-preview'),photo=make(document,'img');
    photo.alt='头像取景预览';photo.draggable=false;preview.append(photo);body.append(preview);
    const values=Object.fromEntries(Object.entries(framingFields).map(([key,f])=>[key,prefs[key]??f.initial])), controls={};
    function updatePhoto(){
      const source=actions.portraitSample(role);
      if(!source)return;
      photo.src=source;
      const original=hd.getAttribute('aria-checked')==='true'&&nativeAvatarOriginal(source,document.baseURI,role);
      if(original){const img=new view.Image();img.onload=()=>{if(photo.isConnected&&photo.getAttribute('src')===source&&hd.getAttribute('aria-checked')==='true')photo.src=original;};img.src=original;}
    }
    const showHD=on=>{hd.setAttribute('aria-checked',String(on));hd.lastElementChild.textContent=on?'开':'关';updatePhoto();};
    showHD(prefs.hd===true);
    hd.onclick=()=>{const on=hd.getAttribute('aria-checked')!=='true';actions.portraitAppearance(role,'hd',on);showHD(on);};
    function paintCrop(){
      for(const key of ['object-fit','object-position','object-view-box'])photo.style.removeProperty(key);
      for(const [key,value] of Object.entries(framingStyle(values)??{}))photo.style.setProperty(key,value);
    }
    for(const [key,f] of Object.entries(framingFields)){
      const row=slider(f.label,'头像'+f.label,values[key],f.min,f.max,1,'%',v=>{values[key]=Number(v);actions.portraitAppearance(role,key,values[key]);paintCrop();});
      controls[key]=row.querySelector('input');body.append(row);
    }
    let drag;
    preview.onpointerdown=e=>{if(!photo.getAttribute('src'))return;drag=[e.clientX,e.clientY,values.x,values.y];preview.setPointerCapture(e.pointerId);};
    preview.onpointermove=e=>{if(!drag)return;for(const [axis,delta,offset] of [['x',e.clientX-drag[0],2],['y',e.clientY-drag[1],3]]){
      controls[axis].value=Math.min(100,Math.max(0,drag[offset]-Math.round(delta)));
      controls[axis].dispatchEvent(new view.Event('input',{bubbles:true}));
    }};
    preview.onpointerup=preview.onpointercancel=()=>{drag=null;};
    const reset=make(document,'button',null,'quick-framing-reset');reset.type='button';reset.title='重置取景';reset.setAttribute('aria-label','重置取景');
    reset.append(svg('M4 11a8 8 0 1 1 2 7m-2-7V5m0 6h6'));reset.onclick=()=>{
      actions.resetFraming(role);
      for(const [key,f] of Object.entries(framingFields)){controls[key].value=f.initial;controls[key].dispatchEvent(new view.Event('input',{bubbles:true}));}
      paintCrop();
    };
    framingHeading.append(reset);
    details.append(body);
    editorHeading(section,'头像框',effectIcons.portrait);
    const frames=make(document,'div',null,'quick-frame-grid');
    const selected=state.portrait?.[portraitRole]?.frame??'original';
    for(const [id,name] of Object.entries(portraitFrames)){
      const button=make(document,'button');button.type='button';button.dataset.portraitFrame=id;
      button.setAttribute('aria-label',name);button.setAttribute('aria-pressed',String(id===selected));
      const art=make(document,'span',null,'quick-frame-art');
      art.setAttribute('aria-hidden','true');
      art.append(svg('M12 7a3 3 0 1 1 0 6 3 3 0 1 1 0-6m-6 11a6 6 0 0 1 12 0','quick-frame-head'));
      if(frameArt[id]){
        const [color,path,style]=frameArt[id],sample=svg(path,'quick-frame-line');
        sample.setAttribute('viewBox','0 0 100 100');sample.style.stroke=color;
        if(style)sample.style.strokeWidth=String(style.sampleWidth);
        art.append(sample);
      }
      button.append(art,make(document,'span',id==='original'?'主题原样':name));
      button.onclick=()=>{actions.portraitFrame(portraitRole,id);draw();
        content.querySelector('[data-portrait-frame="'+id+'"]')?.focus({preventScroll:true});status.textContent='已更新所选头像框';};
      frames.append(button);
    }
    section.append(frames,details);content.append(section);updatePhoto();paintCrop();
  }
  const svg=(key,cls='')=>{
    const node=document.createElementNS('http://www.w3.org/2000/svg','svg');
    node.setAttribute('viewBox','0 0 24 24');node.setAttribute('aria-hidden','true');if(cls)node.classList.add(cls);
    const path=document.createElementNS(node.namespaceURI,'path');
    path.setAttribute('d',key);node.append(path);return node;
  };
  const weatherPictures={
    none:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M6 18L18 6',
    mist:'M5 14a4 4 0 1 1 1-8 5 5 0 0 1 10-.5 4 4 0 1 1 2 8H5Zm1 4h9m-2 3h7',
    rain:'M5 14a4 4 0 1 1 1-8 5 5 0 0 1 10-.5 4 4 0 1 1 2 8H5Zm3 3-2 3m7-3-3 5m7-5-2 3',
    snow:'M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3M4 10l4-1-1-4m13 9-4 1 1 4M4 14l4 1-1 4m13-9-4-1 1-4',
    windowlight:'M4 21h16M6 21V10a6 6 0 1 1 12 0v11M12 4v17M6 13h12M21 3v5m-2.5-2.5h5',
    petals:'M12 4c-2-4-8-1-6 4-5-1-6 6-1 7-1 5 5 8 7 3 3 4 8 2 7-3 5-1 4-8-1-7 2-5-3-8-6-4Zm2 8a2 2 0 1 0-4 0 2 2 0 1 0 4 0'
  };
  function drawWeather(section){
    let value=state.weather??theme.wallpaper?.weather??{kind:'none'};
    const grid=make(document,'div',null,'quick-weather-grid');section.append(grid);
    for(const [kind,full] of Object.entries(QUICK_WEATHER_KINDS)){
      const label={windowlight:'窗光',petals:'落花'}[kind]||full;
      const b=make(document,'button',label);b.type='button';b.title=full;b.dataset.weatherKind=kind;b.setAttribute('aria-pressed',String(kind===value.kind));
      b.prepend(svg(weatherPictures[kind]));
      b.onclick=()=>{
        const colors=state.petalColors??theme.wallpaper?.weather?.colors;
        focusedEffect='weather:'+kind;
        if(kind!==value.kind){
          const authored=theme.wallpaper?.weather;
          actions.weather(kind==='snow'&&authored?.kind==='snow'?authored:{kind,...(kind==='petals'&&colors?{colors}:{})});
        }
        draw();content.querySelector('[data-weather-kind="'+kind+'"]')?.focus({preventScroll:true});
      };grid.append(b);
    }
    if(value.kind==='snow'&&focusedEffect==='weather:snow'){
      const styles=make(document,'div',null,'quick-snow-styles');styles.setAttribute('role','group');styles.setAttribute('aria-label','雪效样式');
      for(const [style,label] of Object.entries(SNOW_STYLES)){
        const button=make(document,'button');button.type='button';button.dataset.snowStyle=style;
        button.setAttribute('aria-pressed',String(style===(value.style??'A')));
        const preview=make(document,'span',null,'quick-snow-preview');preview.style.backgroundImage=wallpaperWeatherImage({kind:'snow',density:50,speed:100,style},false);
        button.append(preview,make(document,'span',style+' · '+label));
        button.onclick=()=>{actions.weather({...value,style});draw();content.querySelector('[data-snow-style=+style+]')?.focus({preventScroll:true});};styles.append(button);
      }
      section.append(styles);
    }
    if(value.kind!=='none'&&focusedEffect==='weather:'+value.kind)for(const [key,{min,max,step}] of Object.entries(WEATHER_CONTROLS)){
      const name=key==='density'?weatherDensityLabel(value.kind):'速度';
      const row=make(document,'label',null,'quick-row quick-slider'),input=make(document,'input'),out=make(document,'output');
      input.type='range';input.min=min;input.max=max;input.step=step;input.value=value[key];input.setAttribute('aria-label',name);
      const update=()=>{out.textContent=input.value+'%';input.style.setProperty('--position',(100*(input.value-min)/(max-min))+'%');};
      update();input.oninput=()=>{value={...value,[key]:Number(input.value)};update();actions.weather(value);};
      row.append(make(document,'span',name),input,out);section.append(row);
    }
    if(value.kind==='petals'&&focusedEffect==='weather:'+value.kind){
      const row=make(document,'div',null,'quick-row quick-petal-color'),label=make(document,'span','花瓣颜色'),colors=[...(value.colors??DEFAULT_PETAL_COLORS)],group=make(document,'div',null,'quick-swatches');
      colors.forEach((c,i)=>{
        const swatch=make(document,'input');swatch.type='color';swatch.value=c;
        swatch.title='花瓣颜色'+(i?'二':'一');swatch.setAttribute('aria-label',swatch.title);
        swatch.oninput=()=>{colors[i]=swatch.value;value={...value,colors:[...colors]};actions.weather(value);};group.append(swatch);
      });row.append(label,group);section.append(row);
    }
  }
  const deck=panel.querySelector('.quick-deck');
  const musicModalInert=new Map();
  let musicReturnFocus;
  function closeMusicLinks(restore=false){
    const editor=panel.querySelector('[data-music-links-editor]');
    if(!editor)return;
    editor.remove();
    for(const [node,was] of musicModalInert)node.inert=was;
    musicModalInert.clear();
    const target=musicReturnFocus;musicReturnFocus=undefined;
    if(restore&&target?.isConnected)target.focus({preventScroll:true});
  }
  function editMusicLinks(){
    if(!theme?.music)return;
    closeMusicLinks();
    musicReturnFocus=panel.querySelector('[data-transport="links"]');
    const overlay=make(document,'section',null,'quick-music-links');overlay.dataset.musicLinksEditor='';overlay.setAttribute('role','dialog');overlay.setAttribute('aria-label','音乐链接');overlay.setAttribute('aria-modal','true');
    const title=make(document,'div',null,'quick-music-links-title'),close=make(document,'button','×');close.type='button';close.setAttribute('aria-label','关闭音乐链接');close.onclick=()=>closeMusicLinks(true);title.append(make(document,'h3','音乐链接'),close);
    const intro=make(document,'p','为当前主题选择音乐来源和播放方式。只保存在当前设备，不会改写主题文件。');
    const modes=make(document,'div',null,'quick-music-source-modes');modes.setAttribute('role','group');modes.setAttribute('aria-label','音乐来源');const direct=make(document,'button','音频直链'),playlist=make(document,'button','在线歌单');direct.type=playlist.type='button';direct.dataset.musicSourceMode='links';playlist.dataset.musicSourceMode='playlist';modes.append(direct,playlist);
    const list=make(document,'div',null,'quick-music-links-list');const feedback=make(document,'p');feedback.setAttribute('role','status');
    let mode=localMusicSource(state.musicSource,state.musicLinks,state.musicPlaylist)??(theme.music.audioMode==='playlist'?'playlist':'links');
    let order=state.musicOrder==='shuffle'?'shuffle':'sequence';
    let playlistOrder=musicState?.sourceMode==='playlist'&&musicState.order?musicState.order:(state.playlistOrder||'list');
    let playlistValue=state.musicPlaylist||theme.music.audioPlaylist||'';
    let rows=(state.musicLinks??(theme.music.audioMode==='play'&&theme.music.audioUrl?[{title:theme.music.audioTitle||'',url:theme.music.audioUrl}]:[])).map(x=>({...x}));
    if(!rows.length)rows.push({title:'',url:''});
    const typeHeading=make(document,'h4','音源类型','quick-music-setting-label');
    const orderHeading=()=>make(document,'h4','播放方式','quick-music-setting-label');
    function ordering(options,selected,onChange){const g=make(document,'div',null,'quick-music-source-modes quick-play-order');g.style.gridTemplateColumns='repeat('+options.length+',minmax(0,1fr))';g.setAttribute('role','group');g.setAttribute('aria-label','播放方式');for(const [id,label] of options){const b=make(document,'button',label);b.type='button';b.dataset.playOrder=id;b.setAttribute('aria-pressed',String(selected===id));b.onclick=()=>{onChange(id);for(const child of g.children)child.setAttribute('aria-pressed',String(child.dataset.playOrder===id));};g.append(b);}return g;}
    const render=()=>{list.replaceChildren();direct.setAttribute('aria-pressed',String(mode==='links'));playlist.setAttribute('aria-pressed',String(mode==='playlist'));add.hidden=mode!=='links';add.style.display=add.hidden?'none':'';if(mode==='playlist'){list.append(orderHeading(),ordering([['random','随机播放'],['list','列表循环'],['single','单曲循环']],playlistOrder,v=>playlistOrder=v));const box=make(document,'div',null,'quick-music-link-row'),field=make(document,'label','歌单链接或平台:编号'),input=make(document,'input');input.type='text';input.placeholder='歌单链接、文件直链或 audius:关键词';input.value=playlistValue;input.dataset.musicPlaylistLink='';input.oninput=()=>{playlistValue=input.value;};field.append(input);box.append(field,make(document,'p',playlistHint+'保存不会自动播放。'));list.append(box);return;}list.append(orderHeading(),ordering([['sequence','顺序播放'],['shuffle','随机播放']],order,v=>order=v));rows.forEach((row,index)=>{const section=make(document,'div',null,'quick-music-link-row'),head=make(document,'div',null,'quick-music-link-head'),remove=make(document,'button','移除');remove.type='button';remove.onclick=()=>{rows.splice(index,1);render();};head.append(make(document,'strong',String(index+1).padStart(2,'0')+'　曲目'),remove);section.append(head);for(const [key,label,placeholder] of [['title','曲名','输入曲名'],['url','音频直链','https://…/audio.mp3']]){const field=make(document,'label',label),input=make(document,'input');input.type=key==='url'?'url':'text';input.maxLength=key==='url'?2048:60;input.placeholder=placeholder;input.value=row[key];input.dataset.musicLinkField=key;input.oninput=()=>{row[key]=input.value;};field.append(input);section.append(field);}const label=make(document,'label','时间戳歌词（可选，自己提供）'),lyrics=make(document,'textarea');lyrics.maxLength=20000;lyrics.placeholder='[00:05.00] 文本';lyrics.value=row.lyrics??'';lyrics.dataset.musicLyrics='';lyrics.oninput=()=>{row.lyrics=lyrics.value;};label.append(lyrics);section.append(label);list.append(section);});};
    direct.onclick=()=>{mode='links';feedback.textContent='';render();};playlist.onclick=()=>{mode='playlist';feedback.textContent='';render();};
    const add=make(document,'button','＋ 添加曲目', 'quick-music-add');add.type='button';add.onclick=()=>{if(rows.length<20){rows.push({title:'',url:''});render();}else feedback.textContent='最多添加 20 首曲目。';};
    const foot=make(document,'div',null,'quick-music-links-foot'),restore=make(document,'button','恢复主题默认'),save=make(document,'button','保存');restore.type=save.type='button';save.dataset.musicLinksSave='';restore.dataset.musicLinksRestore='';
    restore.onclick=()=>{actions.musicReset();closeMusicLinks(true);refreshMusic();};save.onclick=()=>{try{if(mode==='playlist')actions.musicPlaylist(playlistValue,playlistOrder);else {
      const filled=rows.filter(x=>x.title.trim()||x.url.trim()||x.lyrics?.trim());
      if(!filled.length)throw Error('请填写音频直链。');
      actions.musicLinks(filled,order);
    }
    closeMusicLinks(true);refreshMusic();}catch(e){feedback.textContent=e.message;}};
    foot.append(restore,save);overlay.append(title,intro,typeHeading,modes,list,add,feedback,foot);panel.append(overlay);for(const child of panel.children)if(child!==overlay){musicModalInert.set(child,child.inert);child.inert=true;}render();close.focus();
  }

  const copy=make(document,'div',null,'quick-song'),caption=make(document,'small','音乐播放器'),song=make(document,'strong');
  const note=make(document,'small',null,'quick-music-status');note.setAttribute('role','status');
  const musicNote=svg('M9 17V5l11-2v12M9 17a3.6 3 0 1 1-7 0 3.6 3 0 1 1 7 0M20 15a3.6 3 0 1 1-7 0 3.6 3 0 1 1 7 0','quick-note');
  const transport=make(document,'div',null,'quick-transport');
  const playShape='M8 5v14l11-7Z',pauseShape='M8 6h3v12H8zM15 6h3v12h-3z';
  function deckButton(name,shape,fn,id){
    const b=make(document,'button');b.type='button';b.dataset.transport=id;b.setAttribute('aria-label',name);b.title=name;
    b.append(svg(shape));b.onclick=fn;transport.append(b);return b;
  }
  const previous=deckButton('上一首','M17 5v14L7 12zM4 5h2v14H4z',()=>actions.stepTrack(-1),'previous');
  const play=deckButton('播放',playShape,()=>actions.togglePlayback(),'play');
  const next=deckButton('下一首','M7 5v14l10-7zM18 5h2v14h-2z',()=>actions.stepTrack(1),'next');
  const links=deckButton('音乐链接','M10 13l4-4m-6 6-2 2a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 0m4 2 2-2a4 4 0 0 1 6 6l-4 4a4 4 0 0 1-6 0',editMusicLinks,'links');
  const show=make(document,'button',null,'quick-switch quick-player-switch');show.type='button';show.dataset.transport='visibility';show.setAttribute('role','switch');show.setAttribute('aria-label','显示播放器');show.append(make(document,'span',null,'quick-track'),make(document,'span','显示'));show.onclick=()=>{actions.music(state.musicOff!==false);refreshMusic()};transport.append(show);
  const tools=make(document,'div',null,'quick-playback-tools');
  function playbackButton(id,text,action){
    const b=make(document,'button',text);b.type='button';b.dataset.transport=id;
    b.onclick=()=>action?.();tools.append(b);return b;
  }
  const listButton=playbackButton('list','歌单',actions.openPlaylist);
  listButton.setAttribute('aria-haspopup','dialog');listButton.setAttribute('aria-label','打开歌单');
  const lyricsButton=playbackButton('lyrics','歌词',actions.toggleLyrics);
  const orderButton=playbackButton('order','播放模式',actions.cycleOrder);
  copy.append(caption,song,note);deck.append(musicNote,copy,transport,tools);
  let musicState;
  function refreshMusic(){
    const m=theme?.music,v=musicState??{},enabled=actions.enabled();
    deck.hidden=!m;
    if(!m)return;
    const visible=state.musicOff===false, playing=!!v.playing, source=localMusicSource(state.musicSource,state.musicLinks,state.musicPlaylist), local=source==='links', ownPlaylist=source==='playlist', list=ownPlaylist|| (local?state.musicLinks.length>1:m.audioMode==='playlist');
    const label=ownPlaylist?(v.track||'在线歌单'):local?(v.track||state.musicLinks[0]?.title||'未设置音源'):m.audioMode==='local'?'未设置音源':m.audioMode==='decor'?(m.audioTitle||'仅作装饰'):list?(v.track||'在线歌单'):(m.audioTitle||'未命名音频');links.disabled=!enabled;
    song.textContent=song.title=label;
    note.textContent=v.notice||v.lyric||(visible?'':'播放器已隐藏');note.title=note.textContent;
    tools.hidden=!v.playlist;
    listButton.disabled=lyricsButton.disabled=!enabled||!v.available;
    orderButton.disabled=listButton.disabled||!list||v.playableCount===1;
    const lyrics=!!v.lyricsEnabled;
    lyricsButton.setAttribute('aria-pressed',String(lyrics));
    lyricsButton.title=lyrics?'关闭歌词':'开启歌词';
    lyricsButton.textContent=lyrics?'歌词 · 开':'歌词 · 关';
    orderButton.textContent=({random:'随机播放',single:'单曲循环',list:v.sequential?'顺序播放':'列表循环'})[v.order]||'播放模式';
    orderButton.title='切换播放模式，当前为'+orderButton.textContent;
    for(const b of [previous,next])b.disabled=!enabled||!v.available||v.busy||!list||v.playableCount===1;
    play.disabled=!enabled||!v.available||v.busy&&!playing;
    play.setAttribute('aria-label',playing?'暂停':'播放');play.title=play.getAttribute('aria-label');
    play.querySelector('path').setAttribute('d',playing?pauseShape:playShape);show.disabled=!enabled;
    show.title=visible?'关闭播放器显示':'打开播放器显示';
     show.setAttribute('aria-checked',String(visible));
  }
  actions.playback(v=>{musicState=v;refreshMusic();});
  const effectIcons={
    avatar:'M12 2l2.4 6.4L21 11l-6.6 2.6L12 20l-2.6-6.4L3 11l6.4-2.6L12 2zm7 0v4m2-2h-4',
    portrait:'M4 3h16v16H4z M12 7a2 2 0 1 1 0 4a2 2 0 0 1 0-4m-4 8a5 5 0 0 1 8 0',
    weather:'M3 4h18v15H3z M4 16l5-5 4 4 2-2 5 4 M15 8a1 1 0 1 0 0-.01',
    interface:'M4 4h16v5H4z M4 13h6v6H4z M14 13h6v6h-6z',
    music:'M9 16V5l11-2v11m-11 2c0 3-6 4-6 1 0-2 4-3 6-1zm11-2c0 3-6 4-6 1 0-2 4-3 6-1z',
  };
  function drawEffects(){
    const owned=actions.effective(), avatars=owned.filter(e=>e.target.startsWith('avatar:')), other=owned.filter(e=>!e.target.startsWith('avatar:')&&!e.preset);
    const redrawFocus=(selector,key)=>{draw();[...content.querySelectorAll(selector)].find(el=>el.dataset.effectFocus===key)?.focus({preventScroll:true});};
    const group=(title,icon)=>{const g=make(document,'section',null,'quick-ideas');editorHeading(g,title,effectIcons[icon]);content.append(g);return g;};
    const weather=group('壁纸特效','weather');drawWeather(weather);
    const picture=group('头像动效','avatar');
    const roleGroup=make(document,'div',null,'quick-role-bar');
    for(const [id,name] of [['ai','AI 头像'],['user','用户头像']]){
      const button=make(document,'button',name);button.type='button';button.setAttribute('aria-pressed',String(portraitRole===id));
      button.dataset.effectFocus='role:'+id;button.onclick=()=>{portraitRole=id;focusedEffect='';redrawFocus('[data-effect-focus]','role:'+id)};roleGroup.append(button);
    }
    picture.append(roleGroup);
    const effectArt={sparkle:'M12 2l2 7 7 3-7 2-2 7-3-7-7-2 7-3z',breathe:'M6 12a6 6 0 1 0 12 0 6 6 0 0 0-12 0z M2 12a10 10 0 1 0 20 0',sweep:'M3 16L17 2M6 20L20 6M11 21l10-10',snow:'M12 2v20M3 7l18 10M3 17L21 7',float:'M6 8a1 1 0 1 0 2 0 1 1 0 1 0-2 0m8-3a1 1 0 1 0 2 0 1 1 0 1 0-2 0m-1 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0'};
    const tile=(label,icon,key,applied,onPick)=>{
      const b=make(document,'button');b.type='button';b.dataset.effectFocus=key;b.setAttribute('aria-pressed',String(applied));b.toggleAttribute('data-applied',applied);b.toggleAttribute('data-parameter-focus',focusedEffect===key);
      const art=make(document,'span',null,'quick-frame-art');art.append(svg(icon,'quick-frame-head'));
      b.append(art,make(document,'span',label));b.onclick=onPick;return b;
    };
    const options=make(document,'div',null,'quick-frame-grid quick-idea-options');picture.append(options);
    const roleEffects=avatars.filter(e=>e.target==='avatar:'+portraitRole);
    const shared=avatars.filter(e=>e.target==='avatar:common');
    const author=roleEffects.find(e=>e.id==='avatar-fx'&&!e.local);
    const local=roleEffects.find(e=>e.id==='avatar-fx'&&e.local);
    options.append(tile('无特效',weatherPictures.none,'avatar:none',![...roleEffects,...shared].some(e=>quickEffectOn(e,state)),()=>{
      actions.avatarNone(portraitRole);focusedEffect='';redrawFocus('[data-effect-focus]','avatar:none');
      if(shared.some(e=>quickEffectOn(e,state)))status.textContent='独立动效已关闭。共用动效仍作用于双方。';
    }));
    for(const [kind,title] of Object.entries(AVATAR_FX)){
      const key='avatar:'+kind, matching=[local,author].find(x=>x?.settings.kind===kind);
      const b=tile(title,effectArt[kind],key,!!matching&&quickEffectOn(matching,state),()=>{
        focusedEffect=key;
        if(!matching)actions.avatarChoice(portraitRole,kind);
        else if(!quickEffectOn(matching,state))actions.effect(quickEffectKey(matching),true);
        redrawFocus('[data-effect-focus]',key);
      });b.disabled=!matching&&!actions.canChooseAvatar(portraitRole);options.append(b);
    }
    function detailsFor(group,effect){
      if(!effect)return;
      const key=quickEffectKey(effect),name=effectCopy(effect)[0], prefs=make(document,'div',null,'quick-idea-parameters');
      const row=make(document,'div',null,'quick-row');row.append(make(document,'strong',name));
      const both=effect.target==='avatar:common';
      const off=make(document,'button',(quickEffectOn(effect,state)?'关闭':'开启')+(both?'双方':''));off.type='button';off.dataset.closeEffect='';
      if(both)off.dataset.effectFocus='shared-toggle:'+key;
      off.onclick=()=>{actions.effect(key,!quickEffectOn(effect,state));if(both)redrawFocus('[data-close-effect]','shared-toggle:'+key);else draw()};row.append(off);prefs.append(row);
      parameterControls(effect,name,key,prefs);group.append(prefs);
    }
    for(const e of roleEffects.filter(e=>e.id!=='avatar-fx')){
      const k=quickEffectKey(e);options.append(tile(effectCopy(e)[0],effectIcons.avatar,k,quickEffectOn(e,state),()=>{
        focusedEffect=k;if(!quickEffectOn(e,state))actions.effect(k,true);redrawFocus('[data-effect-focus]',k);
      }));
    }
    detailsFor(picture,roleEffects.find(x=>quickEffectKey(x)===focusedEffect)||[local,author].find(x=>x?.settings.kind===focusedEffect.replace('avatar:','')));
    if(shared.length){
      const g=group('共用头像动效（双方）','avatar'), grid=make(document,'div',null,'quick-frame-grid');g.append(grid);
      if(shared.some(e=>quickEffectOn(e,state)))g.append(make(document,'small','共用动效仍作用于双方','quick-empty'));
      for(const effect of shared){const key=quickEffectKey(effect);grid.append(tile(effectCopy(effect)[0],effectIcons.avatar,key,quickEffectOn(effect,state),()=>{focusedEffect=key;redrawFocus('[data-effect-focus]',key)}));}
      detailsFor(g,shared.find(e=>quickEffectKey(e)===focusedEffect));
    }
    if(theme.glassPresets){
      const g=group('消息卡片玻璃材质','interface');
      const current=actions.glassChoice();
      for(const [heading,ids] of [['磨砂玻璃',['A','B','C']],['液态玻璃',['D','E']]]){
        g.append(make(document,'small',heading,'quick-empty'));
        const grid=make(document,'div',null,'quick-frame-grid');g.append(grid);
        for(const id of ids){
          const b=tile(id,effectIcons.interface,'glass-material:'+id,current===id,()=>{
            actions.selectGlassMaterial(id);redrawFocus('[data-effect-focus]','glass-material:'+id);
          });grid.append(b);
        }
      }
      sectionReset(g.querySelector('.quick-editor-title'),'恢复主题材质',()=>{actions.resetGlassMaterial();draw();},'glass');
      g.append(make(document,'small',actions.liquidAvailable()?'D / E 使用液态折射，若卡顿可切换 A / B / C。':'当前浏览器不支持所需滤镜，D / E 保留主题的普通玻璃效果。','quick-empty'));
    }
    if(other.length){
      const g=group('界面特效','interface'), grid=make(document,'div',null,'quick-frame-grid');g.append(grid);
      for(const effect of other){
        const key=quickEffectKey(effect);grid.append(tile(effectCopy(effect)[0],effectIcons.interface,key,quickEffectOn(effect,state),()=>{
          focusedEffect=key;if(!quickEffectOn(effect,state))actions.effect(key,true);redrawFocus('[data-effect-focus]',key);
        }));
      }
      detailsFor(g,other.find(e=>quickEffectKey(e)===focusedEffect));
    }
  }
  function sectionReset(header,label,fn,key){const b=make(document,'button',null,'quick-framing-reset');b.type='button';b.title=label;b.setAttribute('aria-label',label);b.dataset.sectionReset=key;b.style.marginLeft='auto';b.append(svg('M4 11a8 8 0 1 1 2 7m-2-7V5m0 6h6'));b.onclick=fn;header.append(b);return b;}
  function drawLayout(){
    const values=actions.layoutValues();
    const miniature=(kind,count,klass='mini')=>{const icon=make(document,'span',null,klass+' '+kind);for(let i=0;i<count;i++)icon.append(make(document,'i'));return icon;};
    function section(title,key,options,selected,icon){
      const g=make(document,'section',null,'layout-group'),h=make(document,'h3',null,'mock-title');h.append(svg(icon),make(document,'span',title));content.append(g);g.append(h);sectionReset(h,'恢复'+title,()=>{actions.resetLayout(key);draw();},key);
      const grid=make(document,'div',null,key==='recent'?'recent-cards':'layout-choice');grid.dataset.choice=key;g.append(grid);
      for(const [id,label,shape,count] of options){const b=make(document,'button');b.type='button';b.dataset.layoutChoice=key+':'+id;b.setAttribute('aria-pressed',String(id===selected));b.append(miniature(shape,count,key==='recent'?'recent-mini':'mini'),make(document,'span',label));b.onclick=()=>{actions.layoutChoice(key,id);draw();};grid.append(b);}return g;
    }
    if(actions.layoutInputAvailable())section('输入框布局','input',[['native','酒馆原生','native',2],['A','单栏','single',3],['B','双栏','double',4]],values.input??'native','M3 6h18v12H3zM7 10h10M7 14h5m4 0h1');
    if(actions.layoutAvatarAvailable())section('消息头像显示','avatar',[['A','原头像','portrait',2],['B','壁纸节选','image',2]],values.avatar,'M5 4h14v16H5zM9 8a3 3 0 1 0 6 0a3 3 0 1 0-6 0M7 18v-2c0-3 10-3 10 0v2');
    const recent=section('最近聊天','recent',[['list','目录','list',3],['cards','单列卡片','cards',2],['pair','双列卡片','pair',4],['auto','自适应','auto',3]],values.recent??'list','M4 5h16v14H4zM4 10h16M4 15h16M8 5v14');
    const row=make(document,'div',null,'recent-row'),label=make(document,'span','按角色分组'),toggle=make(document,'button',null,'group-toggle');toggle.append(make(document,'span',null,'quick-track'),make(document,'span',values.grouped?'开':'关'));toggle.type='button';toggle.dataset.layoutGroup='';toggle.setAttribute('role','switch');toggle.setAttribute('aria-label','按角色分组');toggle.setAttribute('aria-checked',String(values.grouped));toggle.onclick=()=>{actions.layoutChoice('grouped',!values.grouped);draw();};row.append(label,toggle);recent.querySelector('.recent-cards').before(row);
    recent.append(make(document,'p',values.grouped?'每个角色为一组，展开查看该角色的会话。':'不分组，按原始最近顺序展示。','layout-note'));

  }
  function draw(){
    refreshMusic();
    const enabled=actions.enabled();
    master.setAttribute('aria-checked',String(enabled));master.lastElementChild.textContent=enabled?'开':'关';
    reset.disabled=!enabled;
    content.replaceChildren();
    if(!theme){head.querySelector('p').textContent='';content.append(make(document,'p','当前主题没有可快调项目。','quick-system-message'));return;}
    head.querySelector('p').textContent='当前主题：'+theme.name;
    if(!enabled)content.append(make(document,'p','插件效果已关闭。已保存的设置会在重新开启时恢复。','quick-system-message'));
    if(tab==='text')drawText();else if(tab==='image')drawImages();else if(tab==='portrait')drawPortrait();else if(tab==='layout')drawLayout();else drawEffects();
    if(!enabled)for(const control of content.querySelectorAll('input,select,button:not([data-effect-area],[data-effect-back])'))if(!control.closest('[data-quick-wallpaper]'))control.disabled=true;
  }
  return {open,close,wallpaperChanged,visible:()=>!panel.hidden,present(next,nextState) {
    if(theme!==next)epoch++;
    if(theme?.name!==next?.name){closeMusicLinks();focusedEffect='';portraitRole='ai';if(theme?.external&&!next?.external)tab='text';}
    theme=next;state=nextState;skinController.present(theme);
    if(next?.external&&tab==='text')tab='effects';
    head.querySelector('p').textContent=next?'当前主题：'+next.name:'';
    if(!panel.hidden)syncTab();
  }};
}
