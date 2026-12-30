import {sections} from './workshop-actions.mjs';
import {revealDirectory} from './desktop-layout.mjs';
import {mobilePalette,paletteStyles} from './mobile-palette.mjs';
import {mobileFormStyles} from './mobile-form.mjs';
import {numberPanel,numberStyles} from './numeric-controls.mjs';
const defaultShare = 57;
export function mobileLayoutShare(value) {
  return Number.isFinite(value) ? Math.min(88,Math.max(20,Math.round(value))) : defaultShare;
}

export function mobilePreviewHeight(space,share) {
  const available = Math.max(0,space);
  const previewMin = Math.min(145,available*.38), inspectorMin = Math.min(76,available*.28);
  return Math.round(Math.max(previewMin,Math.min(available-inspectorMin,available*mobileLayoutShare(share)/100)));
}

export const mobileHeaderMarkup = (bird,website=false)=>`<header class="mobile-top" data-mobile-header hidden>
  <div class="mobile-work">
    <div><button type="button" data-mobile-rename aria-label="重命名作品" aria-haspopup="dialog"><span data-mobile-work-name></span></button><button type="button" data-title-new aria-label="新建作品" title="新建作品">＋</button>
    </div>
  </div>
  <button type="button" data-phone-mode>体验</button>
  <div class="mobile-quick-actions" data-mobile-quick-actions></div>

  <button type="button" class="mobile-icon" data-mobile-assets aria-label="素材库" aria-haspopup="dialog"><img class="mobile-mark" src="${bird}" alt=""></button>
  <button type="button" class="mobile-icon" data-mobile-more aria-label="更多" aria-haspopup="dialog">···</button>
</header>
<dialog class="mobile-sheet" data-mobile-menu aria-labelledby="huijing-mobile-menu-title">
  <header><h2 id="huijing-mobile-menu-title">更多</h2><button type="button" class="mobile-icon" data-mobile-dismiss aria-label="关闭更多">×</button></header>
  <div data-mobile-menu-actions>
    <section data-mobile-menu-work><h3>${sections.works}</h3></section>
    <section data-mobile-menu-files><h3>${sections.files}</h3></section>
    <section data-mobile-menu-output><h3>${sections.output}</h3></section>
    <section data-mobile-menu-tools><h3>${sections.tools}</h3>
      ${website?'<button type="button" data-mobile-tutorial-toggle>新手教程</button>':`
      <button type="button" data-mobile-tutorial-toggle aria-expanded="false" aria-controls="huijing-mobile-courses">新手教程</button>
      <div id="huijing-mobile-courses" data-mobile-courses role="group" aria-label="选择教程" hidden>
        <button type="button" data-start-mobile-tutorial>认识工作台</button>
        <button type="button" data-start-mobile-reading>跟做《少女之书》</button>
      </div>`}</section>
    <section data-mobile-menu-switch><h3>工坊切换</h3></section>
  </div>
</dialog>
<dialog class="mobile-sheet" data-mobile-rename-dialog aria-labelledby="huijing-mobile-rename-title">
  <header><h2 id="huijing-mobile-rename-title">重命名作品</h2><button type="button" class="mobile-icon" data-mobile-dismiss aria-label="取消重命名">×</button></header>
  <form><label>名称<input type="text" maxlength="80" required autofocus></label>
    <div class="bar-actions"><button type="button" data-mobile-dismiss>取消</button><button type="submit">完成</button></div></form>
</dialog>`;

export const mobileWorkbenchMarkup = `<div class="mobile-edit-controls" data-mobile-only hidden>
  <div class="mobile-height-strip">
    <div class="mobile-separator" role="separator" aria-label="手机预览高度" aria-orientation="horizontal" aria-valuemin="20" aria-valuemax="88" tabindex="0" data-mobile-splitter></div>
  </div>
  <div class="segment" role="group" aria-label="手机编辑栏">
    <div class="mobile-directory-tools" role="group" aria-label="目录与搜索">
      <button type="button" class="mobile-directory-search" data-mobile-directory-search hidden aria-label="查找设置" aria-expanded="false">
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5"/><path d="m12.2 12.2 4 4"/></svg>
      </button>
      <button type="button" data-mobile-panel="directory" aria-pressed="true">目录</button>
    </div>
    <button type="button" data-mobile-panel="inspector" aria-pressed="false">属性</button>
    <button type="button" data-mobile-panel="layers" aria-pressed="false">图层</button>
    <button type="button" data-mobile-panel="add" hidden>添加</button>
    <button type="button" data-mobile-panel="view">视图</button>
  </div>
  <div data-mobile-status-slot></div>
  <p class="subtle" role="status" data-mobile-status></p>
</div>`;

export const mobileWorkbenchStyles = numberStyles + `
.workbench[data-workbench-mobile] [data-art-insert],
.workbench:not([data-workbench-mobile]) :is([data-phone-empty],[data-art-source]:has([data-art-existing][hidden])){display:none!important}
.workbench[data-workbench-mobile]{inset:auto 0 auto 0;top:var(--hj-mobile-top,0px);height:var(--hj-mobile-height,100dvh);
 padding-block:env(safe-area-inset-top,0px) env(safe-area-inset-bottom,0px);padding-inline:env(safe-area-inset-left,0px) env(safe-area-inset-right,0px)}
.workbench[data-workbench-mobile] .bar{display:none}
.workbench[data-workbench-mobile] button{touch-action:manipulation}
.mobile-top{display:grid;grid-template-columns:minmax(0,1fr) auto 136px 44px 44px;align-items:center;gap:2px;padding:0 5px;border-bottom:1px solid var(--rule);background:var(--mobile-paper);min-height:50px}
.mobile-work{display:grid;grid-template-columns:minmax(0,1fr);padding-inline-start:5px;align-items:center}
.mobile-work>div{display:flex;align-items:center;position:relative;min-width:0;container-type:inline-size}
.mobile-work [data-mobile-rename]{min-width:0}
.mobile-top .mobile-work [data-title-new]{flex:0 0 44px;min-height:44px;font-size:18px;padding:0;background:transparent;border-color:transparent}
@container (max-width:100px){.mobile-work [data-title-new]{display:none}}
.mobile-work [data-mobile-rename]{border:0;background:transparent;width:100%;min-height:44px;display:block;text-align:left;font-weight:700;padding:0;line-height:1.5}
.mobile-work [data-mobile-work-name]{display:block;text-overflow:ellipsis;overflow:hidden;white-space:nowrap}
[data-mobile-status-slot]{position:relative}
[data-mobile-status-slot] [data-work-save-state]:not([data-tutorial-status]){
  position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
[data-mobile-status-slot] .work-notice [data-work-save-state]:not([data-tutorial-status])+[data-work-notice]:not(:empty)::before{content:none}
[data-mobile-status-slot] .work-notice:has([data-brief]):not(:has([data-tutorial-status])){
 position:absolute;z-index:5;top:6px;left:50%;transform:translateX(-50%);pointer-events:none;
 width:max-content;max-width:calc(100% - 24px);margin:0;padding:7px 13px;
 border-radius:12px;background:var(--ink,#32354d);color:white;font-size:12px;line-height:1.5;text-align:center;
}
[data-mobile-status-slot] .work-notice{margin:0;padding:0 8px;font-size:11px;overflow-wrap:anywhere}
[data-mobile-status-slot] .work-notice:not(:has([data-tutorial-status], [data-work-notice]:not(:empty))){block-size:0;padding:0}
/* Keep the original button text for screen readers. Only the icon is painted. */
.mobile-top .mobile-quick-actions button{
 position:relative;display:block;flex:0 0 44px;width:44px;height:44px;padding:0;margin:0;
 font-size:0;border:0;box-shadow:none;background:transparent;color:var(--tone)}
.mobile-top .mobile-quick-actions button::before{
 content:'';position:absolute;inset:0;margin:auto;width:18px;height:18px;background:currentColor;
 mask:var(--mobile-glyph) center/contain no-repeat;pointer-events:none}
.mobile-quick-actions :is([data-undo],[data-redo]){--mobile-glyph:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='1.65' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M4 11h9a5.5 5.5 0 0 1 5.5 5.5M4 11l4-4m-4 4 4 4'/%3E%3C/svg%3E")}
.mobile-quick-actions [data-redo]::before{transform:scaleX(-1)}
.mobile-top .mobile-quick-actions [data-save]{color:var(--ink);--mobile-glyph:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='1.65' stroke-linejoin='round' stroke-linecap='round'%3E%3Cpath d='M5 4.5h11l3 3v12H5zM9 4.5v5h5v-5M9 19.5v-5h6v5'/%3E%3C/svg%3E")}
.mobile-top .mobile-quick-actions button:focus-visible{outline:2px solid var(--tone);outline-offset:-3px}
.mobile-quick-actions [data-save][data-mobile-dirty]::after{
  content:"";position:absolute;inset:5px 5px auto auto;inline-size:6px;block-size:6px;
  border-radius:50%;background:#a46135;pointer-events:none}
.mobile-quick-actions{display:flex;align-items:center;gap:2px}
.mobile-icon{min-height:44px;min-width:44px;padding:0 7px}
.mobile-icon{border:0;background:transparent;font-size:21px}
.mobile-top [data-mobile-assets]{display:grid;place-items:center;padding:0}
.mobile-top [data-mobile-assets]>img{width:35px;height:27px;object-fit:contain;pointer-events:none}
.mobile-top .mobile-work{min-width:0}
.mobile-sheet:where([data-workbench-mobile] *,[data-art-menu]) button[type=submit]{background:var(--tone);border-color:var(--tone);color:#fff;font-weight:650}
.mobile-sheet:where([data-workbench-mobile] *,[data-art-menu]){position:fixed;inset:auto 0 var(--hj-mobile-sheet-bottom,0px);width:100%;max-width:none;
  max-height:calc(var(--hj-mobile-height,100dvh)*.75);margin:0;padding:12px 14px max(12px,env(safe-area-inset-bottom,0px));
  border:1px solid var(--rule);border-radius:16px 16px 0 0;background:var(--mobile-paper);color:var(--ink);overflow:auto;overscroll-behavior:contain}
.mobile-sheet:where([data-workbench-mobile] *,[data-art-menu])::backdrop{background:var(--mobile-backdrop)}
.mobile-sheet header{display:flex;justify-content:space-between;align-items:center}
.mobile-sheet h2{margin:0}
.mobile-sheet h3{margin:6px 9px;font-size:12px;color:var(--mobile-muted)}
.mobile-sheet [data-mobile-menu-actions] > section+section{border-top:1px solid var(--rule);padding-top:5px;margin-top:5px}
.mobile-sheet :is(section,form) button{min-height:44px}
.mobile-sheet section button{display:block;width:100%;border:0;text-align:left}
.mobile-sheet [data-mobile-courses]{margin-inline-start:10px;padding-inline-start:8px;border-inline-start:2px solid var(--rule)}
.mobile-sheet [data-apply]{background:var(--soft);color:var(--ink);font-weight:700}
.mobile-sheet form label{display:grid;gap:4px}
.mobile-sheet form input{width:100%;min-height:44px;border:1px solid var(--rule);border-radius:7px;padding:6px 9px}
.mobile-sheet form .bar-actions{justify-content:flex-end;margin-top:8px}
.workbench[data-workbench-mobile] .columns{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,var(--hj-mobile-preview,54%)) auto minmax(0,1fr);overflow:hidden}
.workbench[data-workbench-mobile] .preview{grid-row:1;grid-template-rows:minmax(0,1fr);min-height:0;overflow:hidden;padding:0;gap:0}
.workbench[data-workbench-mobile] .preview-bar{display:none}
.workbench[data-workbench-mobile] .preview-bar .switches>.segment:first-child,.workbench[data-workbench-mobile] .preview-status{display:none}
.workbench[data-workbench-mobile] .preview .segment>button{min-width:44px;min-height:40px;padding:3px 7px}
.workbench[data-workbench-mobile] .preview-stage{padding:0;border-radius:0;overflow:hidden}
.workbench[data-workbench-mobile] .preview-slot,.workbench[data-workbench-mobile] .preview-slot[data-width=phone]{width:100%;max-width:none;border-radius:0;outline:0;box-shadow:none}
.workbench[data-workbench-mobile] :is(.directory,.inspector){grid-row:3;min-height:0;border:0;overscroll-behavior:contain}
.workbench[data-workbench-mobile] .directory{padding:8px 10px}
.workbench[data-workbench-mobile] .directory-heading{display:none}
.workbench[data-workbench-mobile][data-mobile-directory-search-open] .directory-heading{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:0 5px;position:sticky;top:-8px;z-index:1;margin-inline:-10px;padding:6px 10px;background:var(--mobile-paper)}
.workbench[data-workbench-mobile] .directory-heading h2{display:none}
.workbench[data-workbench-mobile] .directory-heading input{grid-column:1;grid-row:1;margin:0;min-height:44px;min-width:0}
.workbench[data-workbench-mobile] .directory-heading [data-mobile-directory-search-cancel]{grid-column:2;grid-row:1;min-width:44px;min-height:44px;margin:0;text-align:center}
.workbench[data-workbench-mobile] .directory-heading [data-directory-search-status]{grid-column:1/-1}
.workbench[data-workbench-mobile] .directory-heading [data-directory-search-status]:empty{display:none}
.workbench[data-workbench-mobile] .inspector{padding:10px 12px;min-width:0}
.workbench[data-workbench-mobile] .inspector :is(button,select,input:not([type=checkbox],[type=file],[type=hidden])){min-height:36px;min-width:0;max-width:100%}
.workbench[data-workbench-mobile] .inspector fieldset{min-width:0}
.workbench[data-workbench-mobile] .inspector label.field:has(>select:only-child){grid-template-columns:minmax(0,1fr) minmax(0,1.3fr)}
.workbench[data-workbench-mobile] .inspector label.field>select:only-child{width:100%;min-height:44px}
.workbench[data-workbench-mobile] .inspector [data-layer-panel] label.field:has(>:is([data-layer-group],[data-layer-destination])){grid-template-columns:72px minmax(0,1fr)}

.workbench[data-workbench-mobile] .tree :is(button,summary){min-height:44px}
.workbench[data-workbench-mobile][data-mobile-section=directory] .inspector,.workbench[data-workbench-mobile]:not([data-mobile-section=directory]) .directory{display:none}
.mobile-edit-controls{grid-row:2;background:var(--mobile-paper);border-block:1px solid var(--rule)}
.mobile-edit-controls>.segment{display:grid;grid-template-columns:repeat(3,minmax(0,1fr)) auto;border:0;gap:3px;padding:3px 6px}
.mobile-edit-controls>.segment:has(.mobile-directory-search:not([hidden])){grid-template-columns:minmax(88px,1.5fr) repeat(2,minmax(44px,1fr)) auto}
.mobile-directory-tools{display:flex;align-items:stretch;min-width:0;border-radius:7px}
.mobile-directory-tools:has(.mobile-directory-search:not([hidden])){background:var(--soft)}
.mobile-directory-tools>[data-mobile-panel]{flex:1;min-width:44px;min-height:44px;padding:4px 0;border:0;background:transparent;font-weight:650;white-space:nowrap}
.mobile-directory-tools .mobile-directory-search:not([hidden]){display:grid;flex:0 0 44px;min-height:44px;place-items:center;padding:0;border:0;background:transparent;color:var(--tone);box-shadow:inset -1px 0 var(--rule)}
.mobile-directory-tools .mobile-directory-search[aria-expanded=true]{background:var(--soft)}
.mobile-edit-controls>.segment>.segment{align-items:stretch;margin-inline-start:4px;padding:0 0 0 4px;border:0;border-inline-start:1px solid var(--rule);border-radius:0}
.mobile-edit-controls>.segment>.segment>button{min-width:44px;min-height:44px;font-weight:650}
.mobile-edit-controls>.segment>button{min-height:44px;font-weight:650}
.mobile-height-strip{position:relative;min-height:22px;border-bottom:1px solid var(--rule)}
.mobile-separator{height:21px;width:100%;position:relative;cursor:ns-resize;touch-action:none}
.mobile-separator::after{content:"";position:absolute;left:50%;top:calc(50% - 2px);width:42px;height:4px;transform:translateX(-50%);border-radius:4px;background:var(--mobile-edge)}
.mobile-separator:focus-visible{outline-offset:-2px}
.mobile-edit-controls [data-mobile-status]{margin:0}
.mobile-edit-controls [data-mobile-status]:empty{display:none}
.launcher[data-mobile-launcher]{bottom:auto;transform:translateY(-100%)}
@media(max-height:500px){
  .mobile-work .work-notice:not(:empty){max-height:1.4em}
}
.mobile-path,.phone-options{display:none}
/* The floating rail sits next to the workbench in the shadow root.
   Both read the same palette. Never recolor the underlying Tavern document. */
.workbench[data-workbench-mobile]{
 &,&~.phone-rail{
   --ink:#292f65;--mobile-paper:#fff;--pale:#f8f8fc;--rule:#dddff1;--mobile-muted:#666980;
   --soft:#edeafb;--mobile-edge:#a2a4ca;--mobile-hover:#f5f4fb;--tone:#6669a5;--mobile-backdrop:#25264155;
 }
 &[data-mobile-palette=butterfly],&[data-mobile-palette=butterfly]~.phone-rail{
   --ink:#26334d;--mobile-paper:#fff;--pale:#fcfdff;--rule:#dce3ee;--mobile-muted:#536585;
   --soft:#eaf0fa;--mobile-edge:#9bafd1;--mobile-hover:#f1f5ff;--tone:#4667a2;--mobile-backdrop:#1b2d5252;
 }
 &[data-mobile-palette=mist],&[data-mobile-palette=mist]~.phone-rail{
   --ink:#253a50;--pale:#f4f8fb;--rule:#d4e1eb;--mobile-muted:#536779;
   --soft:#e2edf7;--mobile-edge:#92abc2;--mobile-hover:#eff5fa;--tone:#3e6386;--mobile-backdrop:#20374c55;
 }
 &[data-mobile-palette=linen],&[data-mobile-palette=linen]~.phone-rail{
   --ink:#47382f;--mobile-paper:#fffdf9;--pale:#f8f3eb;--rule:#e5d9ca;--mobile-muted:#6d5b4f;
   --soft:#eee1d3;--mobile-edge:#b99b81;--mobile-hover:#f7efe6;--tone:#80583e;--mobile-backdrop:#49372b55;
 }

}
.phone-rail{color:var(--ink);position:fixed;z-index:10023;display:flex;flex-direction:column;padding:2px;touch-action:none;border-radius:13px;box-shadow:0 2px 12px #15152e22;background:color-mix(in srgb,var(--mobile-paper) 90%,transparent);backdrop-filter:blur(6px)}
.phone-rail.wide{flex-direction:row}
.phone-rail button[data-fold-tools]{background:var(--soft);border-radius:11px}
.phone-rail[data-folded]{padding:0;border-radius:50%}
.phone-rail[data-folded] button:not([data-fold-tools]){display:none}
.phone-rail[data-folded] button[data-fold-tools]{border-radius:50%;width:44px;height:44px}
.phone-rail[data-folded] svg{transform:rotate(180deg)}
.phone-rail[data-folded]:has([data-drag][aria-pressed=true]){outline:2px solid var(--tone)}
.phone-rail button{width:39px;height:37px;min-width:0;min-height:0;display:grid;place-items:center;padding:0;border:0;border-radius:10px;background:none;color:var(--tone);font:600 12px system-ui;touch-action:none}
.phone-rail button[aria-pressed=true]{background:var(--tone);color:white}
.phone-rail svg{width:19px;height:19px;stroke:currentColor;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round;fill:none;pointer-events:none}
.phone-rail[hidden],.workbench:is([hidden],:not([data-workbench-mobile]))~.phone-rail{display:none}
.workbench[data-studio-tools][data-workbench-mobile]{
 --line:var(--rule);
 color:var(--ink);accent-color:var(--tone);
 & :focus-visible{outline-color:var(--tone)}
 & .mobile-top :is(.mobile-icon,.mobile-quick-actions button):enabled:hover{background:var(--mobile-hover)}
 & .mobile-top :is(.mobile-icon,.mobile-quick-actions button):enabled:active{background:var(--soft)}
 & .directory-heading{background:var(--mobile-paper);border-color:var(--rule)}
 & :is(.directory,.inspector,.mobile-sheet) :is(select,textarea,input:not([type=range],[type=checkbox],[type=radio])):not([aria-invalid=true]){
   color:var(--ink);background-color:var(--mobile-paper);border-color:var(--rule)
 }
 & :is(.directory,.inspector,.mobile-sheet) :is(input,textarea)::placeholder{color:var(--mobile-muted)}
 & :is(.directory,.inspector) :is(.crumb,[role=status],[data-directory-path]){color:var(--mobile-muted)}
 & .tree :is(button,summary):hover{background:var(--mobile-hover)}
 & .tree button[aria-current]{box-shadow:inset 3px 0 var(--tone)}
 & .inspector .section h3{background:var(--soft);color:var(--ink)}
 & .inspector .field input[role="switch"]{border-color:var(--mobile-edge);background:var(--rule)}
 & .inspector .field input[role="switch"]:checked{background:var(--tone);border-color:var(--tone)}
 & :is(.inspector,.object-options,.mobile-sheet form) :where(button:not(.group-reset,.mobile-number-inherit,[data-shared-return],[data-layer-control],[data-art-command=delete],[type=submit],[aria-pressed=true])){
   background-color:var(--mobile-paper);border-color:var(--rule);color:var(--ink)
 }
 & .inspector button[aria-pressed=true]:not([data-layer-control]){background-color:var(--soft);color:var(--ink);border-color:var(--mobile-edge)}
 & .inspector [data-shared-material-manager]{color:var(--tone)}
 & .mobile-work{grid-template-columns:minmax(0,1fr)}
 & .mobile-mark{width:33px;height:27px;object-fit:contain}
 & .mobile-top .mobile-icon{min-width:0;width:100%;padding:0;display:grid;place-items:center}
 & .mobile-top [data-phone-mode]{border:none;background:var(--soft);color:var(--tone);padding:0 7px;font-size:13px;min-height:36px;border-radius:9px}
 & .mobile-top [data-mobile-assets]{background:none;border:0}
 & .columns{grid-template-rows:minmax(0,var(--hj-mobile-preview)) auto minmax(0,1fr) auto}
 & .preview{grid-template-rows:minmax(0,1fr)}
 & .preview .preview-bar{display:none}

 & [data-avatar-jump]{margin:0 0 8px;width:100%;text-align:left;background:var(--soft);color:var(--tone);border:0;min-height:40px}
 &:is([data-mobile-section=view],[data-mobile-section=add]) .inspector{display:none}
 &:is([data-mobile-section=view],[data-mobile-section=add]) .phone-options{display:block}
 &[data-mobile-section=view] [data-inserts],&[data-mobile-section=add] [data-views]{display:none}
 & .phone-options{grid-row:3;overflow:auto;background:var(--pale);padding:8px 10px;overscroll-behavior:contain}
 & .phone-options :is([data-views],[data-inserts]){background:var(--mobile-paper);border:1px solid var(--rule);border-radius:10px;padding:10px 11px}
 & .phone-options h3{font:650 14px/1.4 system-ui;margin:12px 0 8px}
 & .phone-options h3:first-child,& [data-scenes][hidden]+h3{margin-top:0}
 & .phone-options h3::before{
   content:"";display:inline-block;width:18px;height:18px;margin-right:7px;vertical-align:-4px;
   background:url("${new URL('./materials/workbench/feather.png',import.meta.url).href}") center/contain no-repeat
 }
 & .phone-options :is([data-views],[data-inserts],[data-scenes])>div:not([data-scenes]){display:flex;align-items:center;gap:6px}
 & .phone-options button{flex:1;padding:3px;min-height:40px;border:1px solid var(--rule);border-radius:9px;font-size:13px;color:var(--ink);background:var(--mobile-paper)}
 & .phone-options [aria-pressed=true]{color:var(--tone);background:var(--soft);border-color:var(--tone)}
 & .phone-options label{flex:1;display:flex;align-items:center;gap:3px;min-height:42px;font-size:13px}
 & [data-shape-options],& [data-insert=upload]{margin-top:10px}
 & [data-insert=upload],& [data-insert=music]{width:100%;margin-top:10px}
 & [data-shape-options] select{min-width:0;width:60%;border:1px solid var(--rule);padding:6px;border-radius:8px;background:var(--mobile-paper);min-height:40px}
 & [data-art-menu] h2{overflow-wrap:anywhere;margin-bottom:8px}
 & [data-art-menu] button{display:block;margin:4px 0;width:100%;min-height:44px}
 & [data-art-command=delete]{color:#ae4055}
 & button[data-layer-control$="|manage"]{width:36px}
 & .phone-options output{min-width:55px;text-align:center}
 & .phone-options p{font-size:12px;color:var(--tone)}
 & .mobile-height-strip{border:0}
 & .mobile-edit-controls{border:0}
 & .tree[data-filtering] details>summary{display:none}
 & .tree[data-filtering]>details{margin-bottom:6px}
 & .mobile-height-strip{display:flex;align-items:center;background:var(--mobile-paper);border-block:1px solid var(--rule)}
 & .mobile-separator{flex:1;min-width:44px;height:22px;container:splitter / inline-size}
 &:has(~.phone-rail[data-parked]:not([hidden],[data-folded])) .mobile-height-strip{
   padding-inline-end:212px;
   & .mobile-separator{height:44px}
 }
 &:has(~.phone-rail[data-parked][data-folded]:not([hidden])){
   & .mobile-height-strip{padding-inline-end:52px}
   & .mobile-separator::after{left:calc(50% + 26px)}
   & .mobile-path .mobile-directory-search{margin-inline-end:38px}
   & .directory-heading [data-mobile-directory-search-cancel]{width:auto;margin-inline-end:44px}
 }
 & .inspector:has([data-work-library]:not([hidden])){padding-block:5px 20px;scroll-padding-bottom:18px}
 & .inspector .work-library [data-work-library-builtin]{margin-top:6px;padding:7px 10px}
 & .inspector .work-library [data-work-library-builtin] h3{margin-bottom:1px}
 & .inspector .work-library [data-work-library-builtin] .work-library-detail{margin-bottom:5px}
 & .inspector .work-library [data-work-library-builtin] button{min-height:42px}
 & .mobile-separator::after{height:3px;width:40px;background:var(--mobile-edge)}
 @container splitter (min-width:112px){
   &:has([data-preview-pan][aria-pressed=true]) .mobile-separator::after{
     content:"双指缩放 · 单指移动";width:100%;top:calc(50% - 8px);height:16px;text-align:center;font:500 11px/16px system-ui;background:var(--mobile-paper);opacity:1
   }
 }
 /* Reserve both contextual slots, including when the website adds 工作台. */
 & .mobile-dock{grid-row:4;display:grid;grid-template-columns:repeat(var(--dock-count,5),minmax(0,1fr));border:0;border-top:1px solid var(--rule);border-radius:0;background:var(--mobile-paper);padding:3px 4px max(3px,env(safe-area-inset-bottom,0px));gap:2px}
 & .mobile-dock:has(>[data-studios-menu]){--dock-count:6}
 & .mobile-dock [data-mobile-panel=layers]{grid-column:-4}
 & .mobile-dock [data-mobile-panel=add]{grid-column:-3}
 & .mobile-dock [data-mobile-panel=view]{grid-column:-2}
 & .mobile-directory-tools{display:contents}
 & .mobile-dock button{display:flex;min-width:0;align-items:center;justify-content:center;flex-direction:column;gap:1px;padding:2px 0;font:400 11px/1.2 system-ui;color:var(--ink);min-height:44px;border:1px solid transparent;background:none;box-shadow:none;border-radius:7px}
 & .mobile-dock button[aria-pressed=true]{background:var(--soft);border-color:var(--mobile-edge);color:var(--ink);font-weight:650}
 & .mobile-dock [hidden]{display:none!important}
 & :is(.directory,.inspector){background:var(--pale);scrollbar-width:thin;scrollbar-color:var(--rule) transparent;overscroll-behavior:contain}
 & .mobile-path{
   display:flex;align-items:center;gap:6px;position:sticky;top:-8px;z-index:2;
   padding:8px 11px;border:1px solid var(--rule);border-bottom:none;border-radius:10px 10px 0 0;
   background:var(--mobile-paper);box-shadow:0 -9px var(--pale)
 }
 & .mobile-path strong{display:flex;align-items:center;gap:5px;font:650 14px/1.4 system-ui;min-width:0;overflow-wrap:anywhere}
 & .mobile-path [data-up][hidden]+strong::after{
   content:"";width:clamp(32px,calc(100vw - 308px),52px);height:26px;
   background:url("${new URL('./materials/workbench/toolbar-birds.png',import.meta.url).href}") center/contain no-repeat
 }
 & .mobile-path button{width:auto;flex:none;border:1px solid var(--rule);border-radius:7px;background:var(--mobile-paper);color:var(--ink);min-height:36px;padding:4px 9px;font-size:13px}
 & .mobile-path strong{margin-right:auto}
 & .mobile-path:has([data-up][hidden]){flex-wrap:wrap}
 & .mobile-path:has([data-up][hidden]) [data-layout-pair]{order:1;flex:1 0 100%;display:grid;grid-template-columns:1fr 1fr}
 & .mobile-path .mobile-directory-search{width:36px;display:grid;place-items:center;padding:0}
 & .mobile-path button:active,& .tree>details>summary:active{background:var(--soft)}
 & .tree{padding:0 11px 10px;border:1px solid var(--rule);border-top:none;border-radius:0 0 10px 10px;background:var(--mobile-paper)}
 &[data-mobile-directory-search-open] .tree{padding:8px 0;border:0;background:none}
 & .mobile-path:has([data-up]:not([hidden])) [data-directory-tutorial],
 &[data-book-lesson] [data-directory-tutorial], &[data-orientation] [data-directory-tutorial]{display:none}
 @media(max-width:405px){
   & .mobile-path [data-up][hidden]+strong::after{display:none}
 }
 @media(max-width:335px){
   & .mobile-path [data-up][hidden]+strong::after{display:none}
   & .mobile-path button{padding-inline:5px}
 }
 & .mobile-path button[hidden]{display:none}
 &[data-mobile-directory-search-open] .mobile-path{display:none}
 &:not([data-mobile-directory-search-open]) .tree:not(:has([data-drill])){display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
 &:not([data-mobile-directory-search-open]) .tree:has([data-drill])>[data-object=chatWallpaper]{display:none}
 & .tree>details{margin:0;min-width:0;border:0;background:var(--mobile-paper)}
 & .tree[data-filtering]>details{border:1px solid var(--rule);border-radius:9px}
 & .tree>details>summary{display:flex;align-items:center;justify-content:flex-start;font:500 14px/1.4 system-ui;min-height:44px;padding:6px 10px;color:var(--ink);border:1px solid var(--rule);border-radius:7px;background:var(--mobile-paper)}
 & .tree>details>summary::before{display:none}
 & .tree>details>summary svg{color:var(--tone);width:18px;height:18px}
 &:not([data-mobile-directory-search-open]) .tree:has([data-drill])>details:not([data-drill]),
 &:not([data-mobile-directory-search-open]) .tree>[data-drill]>summary{display:none}
 & .tree>details:has([aria-current])>summary{background:var(--soft);border-color:var(--mobile-edge);font-weight:650}
 & .object-index>section+section{margin-top:9px}
 & .object-index h3{font:650 14px/1.4 system-ui;color:var(--tone);padding:5px 0;margin:0 0 2px}
 & .object-index button[data-object]{font-size:14px;min-height:42px;margin:1px 0;padding:8px}
 & .object-index button[aria-current]{background:var(--soft);color:var(--tone)}
 & .object-options:not([hidden]){display:grid;grid-template-columns:repeat(var(--option-columns),minmax(0,1fr));gap:4px;margin-block:7px}
 & .object-options button{font-size:13px;width:100%;white-space:normal;min-height:40px}
 & .object-options button[aria-pressed=true]{background:var(--soft);color:var(--tone);border-color:var(--tone)}
 & [data-properties]>.crumb{display:inline;margin:0;font-size:12px;line-height:26px;vertical-align:middle}
 & [data-properties]>.crumb:not(:empty)::after{content:" / ";white-space:pre;color:var(--tone)}
 & [data-properties]>.property-title{display:inline-flex;vertical-align:middle;max-width:100%;margin:0}
 & .inspector [data-art-source]:has([data-frame-actions]:not([hidden])) [data-content-title]{justify-content:flex-start}
 & [data-frame-actions]:not([hidden]){display:grid;grid-template-columns:1fr 1fr;gap:8px}
 & [data-frame-actions] button{min-height:42px;margin:0}
 & [data-frame-upload]{background:var(--wash);color:var(--tone);border-color:currentColor}
 & [data-material-panel][data-image-picker]:has([data-shared-material-manager]:not([hidden])){
   & [data-picker-filters]{display:grid!important;grid-template-columns:minmax(0,2fr) minmax(0,.85fr) minmax(0,1.15fr);gap:8px;align-items:center;margin:9px 0}
   & [data-material-organization]:not([hidden]){display:contents}
   & :is([data-material-folder],[data-material-favorites],[data-shared-material-manager]){
     display:flex;align-items:center;justify-content:center;box-sizing:border-box;width:100%;min-width:0;min-height:38px;margin:0;padding:0 5px;font-size:14px;white-space:nowrap
   }
   & [data-shared-material-manager]{border:1px solid var(--rule);background:var(--mobile-paper);border-radius:7px;text-decoration:none}
   & [data-material-folder]{display:block;text-overflow:ellipsis}
   & [data-material-empty]{text-align:center;margin:0;padding:10px;color:var(--mobile-muted);font-size:13px}
 }
 & .material-head{align-items:center;margin:0 0 6px}
 & .material-head>div{min-width:0;overflow-wrap:anywhere}
 & .material-head button{flex:none;min-height:38px;font-size:13px}
 & .material-head .crumb:not(:empty){display:inline;margin:0;font-size:12px}
 & .material-head .crumb:not(:empty)::after{content:" / ";white-space:pre}
 & .material-head h2{display:inline-block;font-size:15px;margin:0;line-height:26px}
 & .material-filters{display:flex;flex-wrap:wrap;gap:9px}
 & .material-filters>.material-tabs{flex:1 0 max-content;margin:0}
 & .material-filters>.material-tabs>button{flex:1;min-width:56px;min-height:36px;font-size:14px}
 & [data-split-image-sources] .material-filters{
   gap:7px;
   &>.material-tabs{flex:1 0 94px}
   &>[data-material-sources]{flex:2 0 208px}
   &>.material-tabs>button{min-width:0;min-height:38px;padding-inline:2px}
   &>[data-material-sources]>button{flex:1 0 auto}
 }
 & .material-filters>[data-material-shape-target]{flex-basis:100%}
 & .property-title h2{font-size:15px;line-height:26px;color:var(--ink);overflow-wrap:anywhere}
 & :is(.directory,.property-title h2):focus{outline:none}
 & [data-properties]>.section{border-radius:12px;border:1px solid var(--rule);background:var(--mobile-paper)}
 & .inspector .field{font-size:13px;line-height:1.45}
 & .inspector label.field:has(>select:last-child):not([hidden],fieldset *,[data-mobile-form] *,[data-layer-panel] *){
   display:grid;grid-template-columns:fit-content(42%) minmax(0,1fr);gap:9px;align-items:center;padding:5px 10px;
   & > select{min-height:36px;height:36px;font-size:13px;min-width:0;width:100%}
 }
 & .inspector .subtle{font-size:12px;line-height:1.65;color:var(--mobile-muted)}
 /* Short fields share a row. Leave compound controls and copy at full width. */
 & .inspector .composer-fields:not([data-mobile-form]) fieldset:has(.field){
   display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:9px;row-gap:8px;
   align-items:end;
   & > *,& .axis-pair>*,& [data-reasoning-condition]>*{grid-column:1/-1;min-width:0}
   & :is(.axis-pair,[data-reasoning-condition]):not([hidden]){display:contents}
   & :is(label.field:has(> select:only-child,> .composer-value:first-child,> textarea),.field:has(>.composer-color)){
     display:grid;grid-template-columns:var(--field-columns,minmax(0,1fr));gap:4px;padding:0;min-width:0;align-self:end;
     & :is(select,input:not([type=color])){width:100%;height:36px;min-height:36px;min-width:0;padding-inline:6px;font-size:13px}
     & textarea{width:100%;min-width:0}
     & .composer-value{min-width:0}
   }
   & > label.field:where(:has(> select:only-child,> .composer-value:first-child):not(:has(.mobile-number-inherit),[data-phone-single])),
   & > .field:has(>.composer-color),& > [data-body-color-slot],
   & :is(.axis-pair,[data-reasoning-condition])>.field:not(:has(textarea)){grid-column:auto}
   & label.field:has(>textarea){grid-column:1/-1}
   & label.field:has(>.composer-value .mobile-number-inherit):not([data-phone-single]){
     position:relative;grid-column:auto;grid-template-columns:minmax(0,1fr);
     & .composer-value{position:static}
     & .composer-value button.mobile-number-inherit{
       position:absolute;right:0;top:-5px;min-height:22px;width:28px;outline-offset:-2px;background:none;color:var(--tone)
     }
     & input:placeholder-shown~button.mobile-number-inherit{visibility:hidden}
   }
   & > div.field:has(>.composer-color [data-shared-title-picker=color]){
     grid-column:1/-1;grid-template-columns:auto minmax(0,1fr);align-items:center;gap:10px
   }
   & > .axis-pair:not([hidden]){display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
   @media(max-width:319px){
     & > .axis-pair:not([hidden]){grid-template-columns:1fr}
   }
   & p.subtle{margin:0;line-height:1.5}
 }
 & .inspector [data-layer-panel] label:has(>[data-layer-group]){display:none}
 & [data-layer-close]{display:none}
 & [data-layer-panel] .layer-panel-heading{margin-bottom:4px}
 & .layer-panel-heading [data-layer-multi]{order:1;margin:0}
 & [data-layer-tools]:not(:has(button:not([hidden]))){display:none}
 & .inspector .layer-bundle{gap:4px}
 & .inspector .layer-bundle button{width:36px;min-height:40px;margin:0;color:var(--tone)}
 & .inspector .layer-bundle strong{margin-bottom:3px}
 & [data-layer-help]:empty{display:none}
 & [data-layer-help]{margin:4px 0 8px}
 & [data-layer-rows] h3{margin:6px 0 3px;padding:0;font-size:13px;color:var(--ink);background:none}
 & [data-layer-rows] h3:only-of-type{display:none}
 & .workbench-layer-row.layer-boundary{display:flex;justify-content:center;gap:8px}
 & .workbench-layer-row button[data-layer-control$="|rename"]{display:grid;place-items:center;width:34px}
 & [data-layer-rows] .workbench-layer-row>div{gap:1px}
 & .workbench-layer-row{
   display:grid;grid-template-columns:32px minmax(0,1fr) auto;gap:3px;align-items:center;border:0;padding:2px 0;
   & button{border:0;background:none;color:var(--tone);padding:3px;font-size:13px}
   & button[data-layer-control$="|sort"]{touch-action:none;cursor:grab;display:grid;place-items:center;min-height:44px}
   & button[data-layer-control$="|select"]{grid-column:2;min-height:40px;color:var(--ink);font-weight:500;background:var(--mobile-paper);border:1px solid var(--rule);padding:5px 7px;border-radius:7px}
   &[data-current-layer] button[data-layer-control$="|select"]{background:var(--soft);border-color:var(--tone)}
   & small{display:block;font-size:11px;color:var(--mobile-muted);font-weight:400}
   & >div{justify-content:end;gap:6px}
   & input[type=checkbox]{width:18px;height:18px;accent-color:var(--tone)}
   & button[role=switch]{position:relative;width:40px;display:grid;place-items:center}
   & button[role=switch]::before{content:"";width:12px;height:12px;border:1px solid currentColor;border-radius:50%;box-sizing:border-box}
   & button[aria-checked=true]::before{background:currentColor;box-shadow:inset 0 0 0 1.5px white}
   & button[data-layer-control$="|sort"] path{d:path("M4 8h8M4 12h8");stroke-width:1.3}
   &[data-sorting]{background:var(--soft)}
   &[data-drop=before]{box-shadow:inset 0 2px var(--tone)}
   &[data-drop=after]{box-shadow:inset 0 -2px var(--tone)}
 }
 & [data-layer-panel] .layer-panel-heading h2{font-size:15px;flex:1}
 & .inspector{padding:8px 10px 12px}
 & .inspector [data-properties]>.section:has(.composer-fields:not([hidden])){
   background:none;border:0;padding:0;box-shadow:none
 }
 & .inspector .composer-fields fieldset{
   background:var(--mobile-paper);border:1px solid var(--rule);border-radius:10px;
   margin:0 0 8px;padding:11px;min-width:0;
   & > legend{float:left;grid-column:1/-1;width:100%;margin:0;padding:0;background:none;color:var(--ink);font:650 14px/1.5 system-ui}
   & > legend::before{display:inline-block;width:18px;height:18px;vertical-align:-4px}
   & .field{color:var(--ink)}
   & .field :is(select,input:not([type=color],[data-art-value=extendToBody],[data-auto-ink])),& .art-dimensions :is(input,select){
     height:36px;min-height:36px;min-width:0;border-radius:6px;border-color:var(--rule);font-size:13px
   }
   & :is([data-top-surface],[data-card-base],[data-send-frame-normal-tint],[data-topbar-border-options],[data-topbar-regular]):not([hidden]){
     display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;align-items:end;
     & > *{min-width:0}
     & > :is(p,button){grid-column:1/-1}
     & .composer-color{grid-template-columns:34px minmax(0,1fr);gap:4px}
     & .composer-color input[type=color]{width:34px;height:36px;padding:3px}
   }
   & .art-layer-list{margin:0;padding:0;gap:6px}
   & .art-layer-list:empty{display:none}
   & .bar-actions{display:flex;padding:0;gap:7px}
   & .bar-actions button{flex:1;margin:0}
   & [data-song-add]{margin-inline:0}
   & [data-footer-text-manage]:not([hidden]){display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
   & [data-footer-text-manage] button{margin:0}
 }
 & .inspector .composer-fields.send-art-fields:not([hidden]) fieldset{
   display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;
   & > *{grid-column:1/-1;min-width:0}
   &:has(> [data-art-extend-group]:not([hidden])){
     & > legend{grid-area:1/1;align-self:center}
     & > label.field[data-art-extend-group]{
       grid-area:1/2;display:flex;align-items:center;justify-content:flex-end;
       gap:8px;padding:0;min-height:36px;margin:-5px 0;font-size:13px;cursor:pointer
     }
   }
   /* Creation belongs to Add, ordering and layer actions to Layers. */
   &[data-art-source]{
     & > .art-layer-list,
     & [data-art-existing] > label,& .art-layer-actions{display:none!important}
     & [data-phone-current]:has(strong:empty){display:none}
     & [data-phone-current]{display:flex;align-items:center;gap:8px;min-width:0;font-size:13px;color:var(--ink)}
     & [data-phone-current] strong{overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font-weight:600}
     & [data-phone-current] img{width:40px;height:40px;object-fit:contain;flex:none;border-radius:6px;background:var(--pale);border:1px solid var(--rule)}
     &:has([data-art-existing]:not([hidden]) [data-art-replace]:not([hidden])){grid-template-columns:minmax(0,1fr) auto}
     & [data-phone-current]{grid-column:1;align-self:center}
     & [data-art-existing]:not([hidden]){display:contents}
     & [data-art-replace]{grid-area:2/2;justify-self:end;min-height:36px;margin:0;padding-inline:12px}
     & :is([data-art-scope],[data-art-existing-shape]){grid-column:1/-1}
   }
   & [data-art-existing] :is([data-art-scope],[data-art-existing-shape]) label.field:has(>select:only-child):not([hidden]),
   & > label.field:has(>select:is([data-art-value=cover],[data-art-value=lockRatio])):not([hidden]){
     display:grid;grid-column:1/-1;grid-template-columns:auto minmax(0,1fr);align-items:center;gap:10px;padding:0
   }
   & :is(.anchor-row,.art-axis,[data-art-focal]:not([hidden]),[data-art-fill]:not([hidden]),[data-art-gradient]:not([hidden])){
     display:grid;grid-template-columns:repeat(2,minmax(0,1fr));padding:0;margin:0;gap:9px;align-items:end
   }
   & [data-art-fill]{
     & [data-art-gradient]{grid-column:1/-1;order:1}
     & [data-art-gradient]:has([hidden]){display:contents}
     & label.field:has(input[type=color],[data-art-value=gradientAngle],[data-art-value=cornerRadius]),
     & > label.field:has([data-art-value=fillMode]){
       display:flex;align-items:center;justify-content:space-between;gap:5px;padding:0;min-width:0
     }
     & > label.field:has([data-art-value=fillMode]){white-space:nowrap}
     & > label.field:has([data-art-value=fillMode]) select{width:auto;min-width:0;flex:1}
     &:has([data-art-radius]:not([hidden])) > label.field:has([data-art-value=fillMode]){grid-column:1/-1}
     &:has([data-art-radius]:not([hidden])),& [data-art-gradient]:not([hidden]){column-gap:20px}
     & label.field:has(input[type=color]){justify-content:flex-start;gap:8px}
     & label.field:has(input[type=color]) [data-art-label]{min-width:5em}
     & input[type=color]{width:38px;height:36px;flex:none;padding:3px;border-radius:7px}
     & .composer-value{max-width:86px;flex:1}
     & [data-art-label]{flex:none}
   }
   & .art-dimensions{grid-template-columns:repeat(2,minmax(0,1fr));margin:0;gap:8px}
   & .art-dimensions>span{display:none}
   & .art-dimensions label{min-width:0;font-size:13px;color:var(--ink)}
   & .art-dimensions label>span{gap:4px}
   & .art-fixed-unit{border:none}
   & label.field:has([data-art-label]:not([data-art-label=name],[data-art-label=cornerRadius])){
     display:grid;grid-column:auto;grid-template-columns:minmax(0,1fr);gap:4px;padding:0;align-self:end
   }
 }
 & .inspector .composer-fields:not(.send-art-fields,[data-mobile-form]) fieldset:has(.field){
   & :is([data-metadata-independent],[data-metadata-width],[data-metadata-font]):not([hidden]){display:contents}

   & [data-metadata-independent] > p{grid-column:1/-1}
   & [data-metadata-independent] label.field:not([hidden],[data-phone-single]){grid-column:auto}
   & [data-phone-width]:has([data-metadata-width]:not([hidden])){
     grid-column:1/-1;display:grid;grid-template-columns:minmax(0,1fr) minmax(78px,30%);align-items:center;gap:7px;
     & label.field:has([data-metadata-value=widthMode]){display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center;gap:8px}
     & label.field:has([data-metadata-value=width]){display:block;padding:0;font-size:0}
     & [data-metadata-value=width]{font-size:13px}
   }
   & [data-phone-width]:has([data-metadata-width][hidden]){display:contents}
   & .field[data-phone-single]:not([hidden]){
     grid-column:1/-1;display:grid;align-items:center;padding:0;gap:9px;
     --field-columns:fit-content(42%) minmax(0,1fr);grid-template-columns:var(--field-columns);
     & > :is(input,select,.composer-color,.composer-value){width:100%;min-width:0}
     & > .composer-value{max-width:112px;justify-self:start}
     & > .composer-value:has(button){max-width:182px}
     & > .composer-color{max-width:none;justify-self:start}
   }
 }
 & .inspector .send-art-fields fieldset:has(>[data-art-fill][hidden]):not(:has([data-art-value=opacity])){display:none}
 & [data-mobile-menu]{
   padding:0 12px max(12px,env(safe-area-inset-bottom,0px));color:var(--ink);border-color:var(--rule);
   & > header{position:sticky;top:0;background:var(--mobile-paper);z-index:1;padding:10px 0 6px;border-bottom:1px solid var(--rule)}
   & h2{font-size:18px}
   & h3{font-size:13px;margin:8px 4px 2px;color:var(--mobile-muted)}
   & [data-mobile-menu-actions] > section+section{margin-top:6px;padding:0;border-color:var(--rule)}
   & [data-mobile-menu-switch]:not(:has(a)){display:none}
   & section :is(button,a):not([hidden]){
     display:flex;align-items:center;min-height:44px;width:100%;padding:4px 9px;
     color:var(--ink);font-size:14px;line-height:1.45;text-decoration:none;box-shadow:none;background:transparent}
   & section :is(button:enabled,a):is(:active,:focus-visible,:hover){background:var(--soft)}
 }
}
` + mobileFormStyles + paletteStyles;

export function createMobileWorkbench(root,view,{desktop,readShare,saveShare,focusDesktop,onViewportMove,onSelectPanel,onRename,nudgeDefault}={}) {
  const workbench = root.querySelector('.workbench');
  const columns = root.querySelector('.columns'), launcher = root.querySelector('.launcher');
  const directory = root.querySelector('.directory'), inspector = root.querySelector('.inspector');
  const heightPref = root.querySelector('[data-mobile-height-preference]');
  const numbers=numberPanel(inspector,view,nudgeDefault);
  const palette=mobilePalette(workbench,inspector);
  directory.tabIndex = -1;
  const controls = root.querySelector('[data-mobile-only]');
  const buttons = [...controls.querySelectorAll('[data-mobile-panel]')];
  const splitter = controls.querySelector('[data-mobile-splitter]');
  const tabs=controls.querySelector(':scope > .segment');
  const searchButton = tabs.querySelector('[data-mobile-directory-search]');
  tabs.classList.add('mobile-dock');
  const glyphs=[
    'M3 5h3m4 0h11M3 12h3m4 0h11M3 19h3m4 0h11',
    'M3 7h4m4 0h10M3 17h10m4 0h4M7 4h4v6H7zM13 14h4v6h-4z',
    'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
    'M12 4v16M4 12h16','M3 4h18v16H3zM3 9h18M9 9v11'
  ];
  buttons.forEach((button,i)=>{
    button.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.65"><path d="'+glyphs[i]+'"/></svg>');
  });
  const searchInput = directory.querySelector('[data-directory-search]');
  const searchHeading = searchInput.closest('.directory-heading');
  searchHeading.id = 'huijing-mobile-directory-search';
  searchButton.setAttribute('aria-controls',searchHeading.id);
  const searchCancel = view.document.createElement('button');
  searchCancel.type = 'button';
  searchCancel.textContent = '取消';
  searchCancel.hidden = true;
  searchCancel.dataset.mobileDirectorySearchCancel = '';
  searchInput.after(searchCancel);
  const branches = [...directory.querySelectorAll('details')];
  const branchStates = {desktop:branches.map(branch=>branch.open),mobile:branches.map(()=>false)};
  let searchOpen = false, searchScroll = 0;
  function clearDirectorySearch() {
    if (!searchInput.value) return;
    searchInput.value = '';
    searchInput.dispatchEvent(new view.Event('input',{bubbles:true}));
  }
  function setSearchOpen(value,{focus=false}={}) {
    if (value === searchOpen) return;
    searchOpen = value;
    if (value) searchScroll = directory.scrollTop;
    else {clearDirectorySearch();navigate(currentChapter());}
    workbench.toggleAttribute('data-mobile-directory-search-open',value);
    searchButton.setAttribute('aria-expanded',String(value));
    searchCancel.hidden = !value;
    if (value) {
      directory.scrollTop = 0;
      if (focus) searchInput.focus({preventScroll:true});
    } else {
      directory.scrollTop = searchScroll;
      if (focus && !searchButton.hidden) searchButton.focus({preventScroll:true});
    }
  }
  searchButton.addEventListener('click',()=>{
    if (mobile && opened && section === 'directory') setSearchOpen(!searchOpen,{focus:true});
  });
  searchCancel.addEventListener('click',()=>setSearchOpen(false,{focus:true}));
  searchInput.addEventListener('keydown',event=>{
    if (!mobile || !searchOpen || event.key !== 'Escape' || event.isComposing) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    setSearchOpen(false,{focus:true});
  },{capture:true});
  const tree=directory.querySelector('.tree');
  const roots=[...tree.querySelectorAll(':scope > details')];
  const currentChapter=()=>roots.find(entry=>entry.hasAttribute('data-drill'));
  const heading=view.document.createElement('div');
  heading.className='mobile-path';
  heading.innerHTML='<button type="button" data-up hidden>‹ 返回</button><strong>编辑目录</strong><button type="button" data-directory-tutorial>教程</button><div data-layout-pair><button type="button" data-message-launch>消息卡片布局</button><button type="button" data-mix-launch>首页与功能页布局</button></div>';
  heading.append(searchButton);
  directory.prepend(heading);
  const back=heading.querySelector('[data-up]');
  function navigate(chapter,top=0){
    for(const entry of roots){
      entry.toggleAttribute('data-drill',entry===chapter);
      entry.open=entry===chapter;
    }
    back.hidden=!chapter;
    heading.querySelector('strong').textContent=chapter?.querySelector('summary').textContent.trim()||'编辑目录';
    directory.scrollTop=top;
  }
  back.onclick=()=>navigate(null);
  tree.addEventListener('click',e=>{
    const title=e.target.closest('summary');
    if(!mobile||searchOpen||!title||!roots.includes(title.parentElement))return;
    const page={'首页':'home','聊天':'chat'}[title.dataset.directoryKey || title.textContent.trim()];
    if(page)root.querySelector('[data-demo-page="'+page+'"][aria-pressed=false]')?.click();
    e.preventDefault();
    navigate(title.parentElement);
  });
  const notice = controls.querySelector('[data-mobile-status]');
  const header = root.querySelector('[data-mobile-header]');
  const more = header.querySelector('[data-mobile-more]');
  const rename = header.querySelector('[data-mobile-rename]');
  const title = header.querySelector('[data-mobile-work-name]');
  const menu = root.querySelector('[data-mobile-menu]');
  const tutorialToggle = menu.querySelector('[data-mobile-tutorial-toggle]');
  const courses = menu.querySelector('[data-mobile-courses]');
  function showCourses(show) {
    if (!courses) return;
    courses.hidden = !show;
    tutorialToggle.setAttribute('aria-expanded',String(show));
  }
  if (courses) tutorialToggle.addEventListener('click',()=>showCourses(courses.hidden));
  const renameDialog = root.querySelector('[data-mobile-rename-dialog]');
  const renameForm = renameDialog.querySelector('form'), renameInput = renameForm.querySelector('input');
  const workName = root.querySelector('[data-work-name]');
  const undo = root.querySelector('[data-undo]'), redo = root.querySelector('[data-redo]'), save = root.querySelector('[data-save]');
  const toolbar = [
    ['[data-mobile-status-slot]',['[data-work-status]']],
    ['[data-mobile-quick-actions]',['[data-undo]','[data-redo]','[data-save]']],
    ['[data-mobile-menu-work]',['[data-new-work]','[data-work-library-button]','[data-save-copy]']],
    ['[data-mobile-menu-files]',['[data-import]','[data-export]']],
    ['[data-mobile-menu-output]',['[data-export-theme]','[data-apply]']],
    ['[data-mobile-menu-tools]',['[data-library]','[data-workbench-settings-button]','[data-close]']],
  ].flatMap(([targetSelector,selectors])=>{
    const target = root.querySelector(targetSelector);
    return selectors.filter(selector=>root.querySelector(selector)).map(selector=>{
      const node = root.querySelector(selector);
      const anchor = view.document.createComment('workbench toolbar');
      node.before(anchor);
      return {node,target,anchor};
    });
  });
  let section = 'directory', pending, drag, opened = false, mobile = false, redraw;

  // Pair adjacent controls within a section. Notes and compound widgets end a run.
  // Inspect the DOM, not measured widths, so typing never forces a layout read.
  const pairedContainers='[data-top-surface],[data-card-base],[data-send-frame-normal-tint],[data-topbar-border-options],[data-topbar-regular],.axis-pair';
  const transparentGroups='[data-body-color-slot],[data-reasoning-condition],[data-metadata-independent],[data-metadata-width],[data-metadata-font]';
  function arrangeFields(container){
    let run=[];
    function finish(){
      if(run.length%2){
        // Preserve adjacent width/height, offsets and padding pairs.
        const first=run[1]?.matches(':has([data-shared-button-value=minWidth],[data-metadata-value=x],[data-shared-field-value=minWidth])');
        (first?run[0]:run.at(-1)).dataset.phoneSingle='';
      }
      run=[];
    }
    function visit(node){
      for(const child of node.children){
        if(child.hidden)continue;
        // Each body colour selector starts a pair with its own optional HEX row.
        if(child.hasAttribute('data-color-source-row')&&child.closest('[data-body-text-fields]'))finish();
        if(child.hasAttribute('data-phone-width')){
          if(child.querySelector('[data-metadata-width]').hidden)visit(child);
          else finish();
          continue;
        }
        if(child.matches(transparentGroups)){visit(child);continue}
        if(child.matches(pairedContainers))arrangeFields(child);
        if(!child.matches('.field')||child.querySelector('textarea,button:not(.mobile-number-inherit,.mobile-number-nudge,.color-trigger),input[type=checkbox]')){
          finish();continue;
        }
        child.removeAttribute('data-phone-single');
        if(child.matches(':has([data-shared-title-picker=color],[data-metadata-value=prefix])') ||
           child.querySelector(':scope > input[type=text]')){
          finish();child.dataset.phoneSingle='';continue;
        }
        run.push(child);
      }
    }
    visit(container);finish();
  }
  function refreshFields(){
    numbers.refresh();
    palette.refresh();
    for(const group of inspector.querySelectorAll('.composer-fields:not([hidden],.send-art-fields,[data-mobile-form]) fieldset:not([hidden])')){
      if(!group.closest('[hidden]'))arrangeFields(group);
    }
  }
  const fieldObserver=new view.MutationObserver(refreshFields);
  function moveToolbar(on) {
    fieldObserver.disconnect();
    const metadata=inspector.querySelector('[data-metadata-independent]');
    if(metadata){
      const mode=metadata.querySelector('[data-metadata-value=widthMode]').closest('label');
      const size=metadata.querySelector('[data-metadata-width]');
      if(on){
        const width=view.document.createElement('div');
        width.dataset.phoneWidth='';
        metadata.querySelector('[data-metadata-value=align]').closest('label').after(width);
        width.append(mode,size);
      }else{
        const width=mode.parentElement;
        metadata.append(mode,size);
        width.remove();
      }
    }
    if(on){
      for(const input of inspector.querySelectorAll('.composer-color input[placeholder^="沿用酒馆"]')){
        input.dataset.phonePlaceholder=input.placeholder;
        input.placeholder='沿用';
      }
      refreshFields();
      fieldObserver.observe(inspector,{subtree:true,attributes:true,attributeFilter:['hidden'],childList:true});
    }
    (on?columns:controls).append(tabs);
    if(!on)for(const input of inspector.querySelectorAll('[data-phone-placeholder]')){
      input.placeholder=input.dataset.phonePlaceholder;
      delete input.dataset.phonePlaceholder;
    }
    // Keep the image adjustments together on phones, restoring the desktop groups on resize.
    for (const pane of inspector.querySelectorAll('.send-art-fields')) {
      const opacity=pane.querySelector('[data-art-value=opacity]').closest('label');
      const rotation=pane.querySelector('[data-art-value=rotation]').closest('label');
      if(on) rotation.after(opacity);
      else pane.querySelector('[data-art-fill]').before(opacity);
      rotation.closest('fieldset').querySelector('legend').textContent=on?'位置与外观':'位置';
    }
    for (const {node,target,anchor} of toolbar) {
      if (on) target.append(node);
      else anchor.after(node);
    }
  }
  more.addEventListener('click',()=>{ if (mobile && opened && !more.disabled && !menu.open) { showCourses(false); menu.showModal(); menu.scrollTop=0; } });
  rename.addEventListener('click',()=>{
    if (!mobile || !opened || rename.disabled || renameDialog.open) return;
    renameInput.value = workName.value;
    renameInput.setCustomValidity('');
    renameDialog.showModal();
    renameInput.select();
  });
  renameInput.addEventListener('input',()=>renameInput.setCustomValidity(''));
  renameForm.addEventListener('submit',event=>{
    event.preventDefault();
    if (!mobile || !opened || rename.disabled) return;
    const name = renameInput.value.trim();
    if (!name) {
      renameInput.setCustomValidity('请输入作品名称。');
      renameInput.reportValidity();
      return;
    }
    onRename?.(name);
    renameDialog.close();
  });
  for (const dialog of [menu,renameDialog]) dialog.addEventListener('click',event=>{
    if (event.target.closest?.('[data-mobile-dismiss]')) { dialog.close();return; }
    if (event.target !== dialog) return;
    const {left,right,top,bottom} = dialog.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) dialog.close();
  });
  menu.addEventListener('click',event=>{
    const button = event.target.closest?.('[data-mobile-menu-actions] button');
    if (button && (!courses || button !== tutorialToggle)) menu.close();
  },{capture:true});

  // Recheck after the visual viewport and the preview splitter have settled.
  let focusFrame;
  function revealInput(){
    if(focusFrame)return;
    focusFrame=view.requestAnimationFrame(()=>{
      focusFrame=undefined;
      const field=inspector.getRootNode().activeElement;
      if(!mobile||!opened||!inspector.contains(field)||!field.matches('textarea,input:not([type=checkbox],[type=radio],[type=range])'))return;
      const pane=inspector.getBoundingClientRect(),box=field.getBoundingClientRect();
      const bottom=Math.min(pane.bottom,tabs.getBoundingClientRect().top)-6;
      if(box.bottom>bottom)inspector.scrollTop+=box.bottom-bottom;
      else if(box.top<pane.top+6)inspector.scrollTop+=box.top-pane.top-6;
    });
  }
  inspector.addEventListener('focusin',revealInput);
  function present() {
    if (!mobile) return;
    const viewport = view.visualViewport, top = viewport?.offsetTop ?? 0, height = viewport?.height || view.innerHeight;
    launcher.style.setProperty('--hj-mobile-edge',top+height+'px');
    if (!opened) return;
    const offset = top+'px';
    if (workbench.style.getPropertyValue('--hj-mobile-top') !== offset) {
      workbench.style.setProperty('--hj-mobile-top',offset);
      redraw ??= view.requestAnimationFrame(()=>{
        redraw = undefined;
        if (mobile && opened) onViewportMove?.();
      });
    }
    workbench.style.setProperty('--hj-mobile-height',height+'px');
    workbench.style.setProperty('--hj-mobile-sheet-bottom',Math.max(0,view.innerHeight-top-height)+'px');
    const share = pending ?? readShare();
    splitter.setAttribute('aria-valuenow',String(share));
    splitter.setAttribute('aria-valuetext','预览目标比例 '+share+'%');
    const space = columns.clientHeight-controls.offsetHeight-tabs.offsetHeight;
    workbench.style.setProperty('--hj-mobile-preview',mobilePreviewHeight(space,share)+'px');
    revealInput();
  }
  let directoryPosition,propertyPosition;
  function show(next,focus=false,{resetScroll=false}={}) {
    const changed = section !== next;
    if(mobile&&changed){
      // Save before display:none. The directory and property sheet share a mobile slot.
      if(section==='directory'&&!searchOpen){
        directoryPosition={chapter:currentChapter(),top:directory.scrollTop,selected:directory.querySelector('[aria-current]')};
      }
      if(section==='inspector')propertyPosition=inspector.scrollTop;
    }
    section = next;
    workbench.dataset.mobileSection = section;
    searchButton.hidden = !mobile || section !== 'directory';
    for (const item of buttons) item.setAttribute('aria-pressed',String(item.dataset.mobilePanel === section));
    if (mobile && (changed || resetScroll) && next !== 'directory') {
      // selectObject flags a different object before the directory's aria-current changes.
      inspector.scrollTop = next==='inspector'&&!resetScroll ? (propertyPosition??0) : 0;
    }
    if(mobile&&next==='directory'&&!searchOpen&&changed){
      const selected=directory.querySelector('[aria-current]');
      const chapter=selected||directoryPosition?.selected ? roots.find(item=>item.contains(selected)) : directoryPosition?.chapter;
      navigate(chapter,directoryPosition?.chapter===chapter?directoryPosition?.top:0);
      revealDirectory(selected,heading);
    }
    if(mobile&&['view','add'].includes(next))return;
    if (mobile && focus) {
      const chosen = directory.querySelector('[aria-current]');
      const target = next === 'directory' ? chosen?.getClientRects().length ? chosen : directory :
        [...root.querySelectorAll('.inspector h2')].find(node=>node.getClientRects().length);
      if (target) {
        if (!target.matches('input,[tabindex]')) target.tabIndex = -1;
        target.focus({preventScroll:true});
      }
    }
  }
  function stopDrag() {
    if (!drag) return;
    const id = drag.id;
    drag = undefined;
    if (splitter.hasPointerCapture(id)) splitter.releasePointerCapture(id);
  }
  function cancel() {
    stopDrag();
    pending = undefined;
    notice.textContent = '';
    present();
  }
  function commitShare(share) {
    stopDrag();
    pending = undefined;
    const saved = share === readShare() || saveShare(share);
    notice.textContent = saved ? '' : '未能保存手机工作台比例。';
    present();
    return saved;
  }

  for (const button of buttons) button.addEventListener('click',()=>{
    const next = button.dataset.mobilePanel;
    if(next==='directory'&&section==='directory'){
      setSearchOpen(false);navigate(null);
    }
    if (onSelectPanel?.(next,button) !== false) show(next,true);
  });
  splitter.addEventListener('pointerdown',event=>{
    if (!mobile || event.button !== 0 || drag) return;
    event.preventDefault();
    splitter.focus({preventScroll:true});
    const space = columns.clientHeight-controls.offsetHeight-tabs.offsetHeight;
    if (space <= 0) return;
    pending = readShare();
    notice.textContent = '';
    drag = {id:event.pointerId,share:pending,y:event.clientY,space};
    present();
    splitter.setPointerCapture(event.pointerId);
  });
  splitter.addEventListener('pointermove',event=>{
    if (drag?.id !== event.pointerId) return;
    pending = mobileLayoutShare(drag.share+(event.clientY-drag.y)*100/drag.space);
    present();
  });
  splitter.addEventListener('pointerup',event=>{ if (drag?.id === event.pointerId) commitShare(pending); });
  for (const type of ['pointercancel','lostpointercapture']) splitter.addEventListener(type,event=>{
    if (drag?.id !== event.pointerId) return;
    cancel();
  });
  splitter.addEventListener('keydown',event=>{
    if (event.isComposing) return;
    if (event.key === 'Escape' && drag) {
      event.preventDefault();event.stopPropagation();cancel();return;
    }
    if (drag || !['ArrowUp','ArrowDown','Home','End'].includes(event.key)) return;
    event.preventDefault();
    event.stopPropagation();
    commitShare(mobileLayoutShare(event.key === 'Home' ? 20 : event.key === 'End' ? 88 :
      readShare()+(event.key === 'ArrowUp' ? -4 : 4)));
  });
  let pendingResize;
  const resize = new view.ResizeObserver(()=>{
    pendingResize??=view.requestAnimationFrame(()=>{pendingResize=undefined;present()});
  });
  resize.observe(columns);
  resize.observe(inspector);
  resize.observe(controls);
  view.visualViewport?.addEventListener('resize',present);
  view.visualViewport?.addEventListener('scroll',present);

  return {
    present,
    get active() { return mobile && opened; },
    closeMenu() { if(menu.open)menu.close(); },
    get section() { return section; },
    get chapter(){return currentChapter()},
    navigate,
    actionAnchor(control) { return mobile && menu.contains(control) ? more : control; },
    setTitle(name) {
      if (title.textContent !== name) title.textContent = name;
    },
    setDisabled(busy,protectedPreview) {
      more.disabled = busy;
      rename.disabled = busy || protectedPreview;
    },
    show,
    resetShare() { return commitShare(defaultShare); },
    sync(nextOpened) {
      const opening = !opened && nextOpened;
      opened = nextOpened;
      const next = !desktop.matches;
      const active = root.activeElement;
      const changing = next !== mobile;
      const restore = next !== mobile && !next && (controls.contains(active) || header.contains(active) ||
        menu.contains(active) || renameDialog.contains(active));
      const hiddenWidthControl = next !== mobile && next && active?.matches('[data-width]');
      if (next !== mobile || !opened) {
        directoryPosition=propertyPosition=undefined;
        menu.close();
        renameDialog.close();
        cancel();
      }
      if (next !== mobile && opened && next) {
        if (active?.closest('.directory')) section = 'directory';
        else if (active?.closest('.inspector')) section = 'inspector';
      }
      if (changing) {
        setSearchOpen(false);
        clearDirectorySearch();
        branchStates[mobile ? 'mobile' : 'desktop'] = branches.map(branch=>branch.open);
        branches.forEach((branch,index)=>{ branch.open = branchStates[next ? 'mobile' : 'desktop'][index]; });
        moveToolbar(next);
      } else if (!nextOpened && searchOpen) setSearchOpen(false);
      mobile = next;
      if(mobile)refreshFields();
      if(changing)numbers.enable(mobile);
      if(changing)palette.close();
      workbench.toggleAttribute('data-workbench-mobile',mobile);
      launcher.toggleAttribute('data-mobile-launcher',mobile);
      controls.hidden = heightPref.hidden = !mobile;
      header.hidden = !mobile;
      show(section,opening && mobile);
      present();
      if (hiddenWidthControl) workbench.querySelector('[data-mode][aria-pressed=true]').focus({preventScroll:true});
      if (changing && next && opened) {
        if (active === workName) rename.focus({preventScroll:true});
        else if (active?.matches('[data-workbench-layers]')) buttons.find(button=>button.dataset.mobilePanel === 'layers').focus({preventScroll:true});
        else if (menu.contains(active)) more.focus({preventScroll:true});
        else if (active === undo || active === redo || active === save) active.focus({preventScroll:true});
      }
      if (restore && opened) {
        if (active === undo || active === redo || active === save || menu.contains(active)) active.focus({preventScroll:true});
        else if (active === rename || renameDialog.contains(active)) workName.focus({preventScroll:true});
        else focusDesktop?.();
      }
    },
  };
}
