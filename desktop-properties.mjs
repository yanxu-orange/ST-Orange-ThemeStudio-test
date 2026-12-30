// Use short hints only where the adjacent label already names the field.
export function setupPropertyHints(workbench,desktop) {
  const hints=new Map();
  for(const input of workbench.querySelectorAll('[data-properties] .field input[placeholder^="沿用酒馆"]')){
    if(!input.matches('[type=number], [type=text][maxlength="7"]'))continue;
    hints.set(input,input.placeholder);
  }
  // Static references in property hints must follow the visible directory.
  const paths = [...workbench.querySelectorAll('[data-properties] [data-pc-path]')]
    .map(node=>[node,node.textContent]);
  function refresh(){
    for(const [node,mobile] of paths)node.textContent=desktop.matches?node.dataset.pcPath:mobile;
    for(const [input,hint] of hints){
      if(desktop.matches && input.placeholder===hint)input.placeholder='沿用酒馆';
      else if(!desktop.matches && input.placeholder==='沿用酒馆')input.placeholder=hint;
    }
  }
  desktop.addEventListener('change',refresh);
  refresh();
}

export const desktopPropertyStyles=`
.workbench:not([data-workbench-mobile]) :is([data-layer-naming],[data-bundle-shift]){
  --rule:var(--hair,#dedfed);
  width:min(440px,calc(100vw - 32px));color:var(--ink,#2f335b);background:var(--wb-surface,#fff);border-color:var(--rule);
  &::backdrop{background:var(--wb-backdrop,#24284444)}
  & button[type=submit]{background:var(--blue,#635295);border-color:var(--blue,#635295);color:white;font-weight:650}
}
@media(min-width:980px){
.workbench[data-pc-layer-dock] .property-title[data-active-caption] h2{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}
.workbench[data-pc-layer-dock] .property-title [data-layer-jump]{min-width:0;flex:1;width:0;max-width:100%;font:inherit;font-weight:600;color:inherit;min-height:30px;border:1px solid var(--hair);border-radius:6px;background:transparent;padding:2px 8px;text-overflow:ellipsis;cursor:pointer}

.workbench:not([data-pc-layer-dock]) [data-art-source] [data-phone-current]{display:none}
.workbench[data-pc-layer-dock] [data-art-source]{
  & > .art-layer-list,& [data-art-existing] > label,& .art-layer-actions{display:none}
  & [data-phone-current]{display:flex;align-items:center;gap:8px;padding-inline:10px;min-width:0}
  & [data-phone-current] img{width:40px;height:40px;object-fit:contain;border-radius:5px;border:1px solid var(--hair)}
  & [data-phone-current] strong{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  & [data-art-replace]{margin:8px 10px;width:calc(100% - 20px)}
}
.workbench :is([data-art-menu],[data-layer-naming],[data-bundle-shift]){inset:0}
.workbench [data-art-menu]{
  margin:auto;width:280px;padding:16px;color:var(--ink);border:1px solid var(--hair);border-radius:12px;
  & h2{overflow-wrap:anywhere;font-size:15px;margin:0 0 10px}
  & button{display:block;width:100%;margin:4px 0}
  & [data-art-command=delete]{color:#a12b44}
}
.workbench [data-art-menu]::backdrop{background:#24284444}
.workbench[data-pc-layer-dock] [data-properties]::before{content:none}
.workbench[data-pc-layer-dock] [data-properties]{
  container:properties / inline-size;scroll-padding-top:56px;
}
.workbench[data-pc-layer-dock] .property-title{
  position:sticky;top:-4px;z-index:2;background:white;margin:0 0 10px;padding:4px 0 10px;
  border-bottom:1px solid #e8e9f5;min-height:46px;gap:6px;
}
/* Cover the 8px gap between the sticky heading and the scrollport padding. */
.workbench[data-pc-layer-dock] .property-title::after{content:"";position:absolute;inset:-8px 0 auto;height:8px;background:inherit;pointer-events:none}
.workbench[data-pc-layer-dock] .property-title::before{content:"属性";color:#76799a;font-size:13px;flex:none}
.workbench[data-pc-layer-dock] .property-title h2{display:flex;align-items:center;gap:7px;font-weight:650;font-size:15px;line-height:1.45}
.workbench[data-pc-layer-dock] .property-title h2::before{content:"";background:#c5c6de;width:10px;height:1px;flex:none}
.workbench[data-pc-layer-dock] .property-title h2:focus{outline:none}
.workbench[data-pc-layer-dock] [data-property-crumb]{font-size:12px;color:#727696;margin:0 0 8px;line-height:1.5}
.workbench[data-pc-layer-dock] [data-properties] .subtle{font-size:12px;line-height:1.65;color:#707394}
.workbench[data-pc-layer-dock] [data-properties]>.section{border-radius:10px;border-color:#e3e5f2;padding-block:4px}
.workbench[data-pc-layer-dock] [data-properties] .section :is(h3,.composer-fields legend){
  font-size:13px;color:#4f5281;background:#f5f6fc;padding:8px 10px;line-height:1.5;font-weight:650;
}
.workbench[data-pc-layer-dock] [data-properties] .composer-fields fieldset+fieldset{border-color:#e8eaf5}
.workbench[data-pc-layer-dock] [data-properties] .composer-fields legend{margin-bottom:5px}
.workbench[data-pc-layer-dock] [data-properties] .composer-fields fieldset > legend ~ *{clear:both}
.workbench[data-pc-layer-dock] [data-properties] .composer-fields fieldset{padding-top:0}
.workbench[data-pc-layer-dock] [data-properties] .field{font-size:13px;color:#444963;line-height:1.5}
.workbench[data-pc-layer-dock] [data-properties] .composer-fields .field{padding:5px 10px;column-gap:8px}
.workbench[data-pc-layer-dock] [data-properties] .composer-fields .field:has(>.composer-color,>.composer-value,>select,>input[type=text],>.copy-color){
  grid-template-columns:minmax(0,.82fr) minmax(128px,1.18fr)
}
.workbench[data-pc-layer-dock] [data-properties] .field :is(select,input[type=text],input[type=number]){
  font-size:13px;font-variant-numeric:tabular-nums;min-width:0;min-height:32px;
  padding:5px 7px;border-radius:7px;background:#fbfcff;
}
.workbench[data-pc-layer-dock] [data-properties] .composer-fields .field:has(>[data-font-samples]){
  grid-template-columns:minmax(0,1fr);gap:4px
}
.workbench[data-pc-layer-dock] [data-properties] .composer-fields .field:has(>.composer-value>.pc-steps){
  grid-template-columns:minmax(0,1fr) minmax(164px,1.65fr)
}
.workbench[data-pc-layer-dock] [data-properties] .field input::placeholder{color:#777c97;font-size:12px}
.workbench[data-pc-layer-dock] [data-properties] .field :is(input,select,textarea):focus-visible{
  outline:2px solid #a2a3df;outline-offset:1px;background:white
}
.workbench[data-pc-layer-dock] [data-properties] .composer-value{color:#777b98;font-size:12px}
.workbench[data-pc-layer-dock] [data-properties] .composer-color{grid-template-columns:32px minmax(0,1fr);gap:6px}
.workbench[data-pc-layer-dock] .composer-color input[type=color]{height:32px;min-width:0;border-radius:8px;padding:4px;cursor:pointer}
.workbench[data-pc-layer-dock] .composer-color input[type=color]::-webkit-color-swatch-wrapper{padding:0}
.workbench[data-pc-layer-dock] .composer-color input[type=color]::-webkit-color-swatch{border:1px solid #0001;border-radius:5px}
.workbench[data-pc-layer-dock] .composer-color:has(:is(input[placeholder^="沿用"],input[placeholder="无底色"]):placeholder-shown) input[type=color]{
  background:linear-gradient(135deg,white 47%,#b5b8d3 48% 52%,white 53%) center/22px 22px no-repeat white;
}
.workbench[data-pc-layer-dock] .composer-color:has(:is(input[placeholder^="沿用"],input[placeholder="无底色"]):placeholder-shown) input[type=color]::-webkit-color-swatch{opacity:0}
.workbench[data-pc-layer-dock] .composer-color:has(:is(input[placeholder^="沿用"],input[placeholder="无底色"]):placeholder-shown) input[type=color]::-moz-color-swatch{opacity:0}
.workbench[data-pc-layer-dock] .tree button[aria-current],
.workbench[data-studio-tools][data-pc-layer-dock] [data-docked] .workbench-layer-row[data-current-layer]>button[data-layer-control$="|select"]{
  background:linear-gradient(100deg,#ecebfc,#f5f6fd);border-color:transparent;color:#4c478b;
  box-shadow:none;border-radius:8px;font-weight:650;
}
.workbench[data-pc-layer-dock] .tree button[aria-current]::before,
.workbench[data-pc-layer-dock] [data-current-layer]>button[data-layer-control$="|select"]::before{
  content:"";display:inline-block;width:7px;height:7px;background:#7776bd;transform:rotate(45deg);
  border-radius:2px;margin:0 8px 2px 2px;
}
.workbench[data-pc-layer-dock] [data-current-layer]>button[data-layer-control$="|select"]{color:#4c478b;font-weight:650}
.workbench[data-pc-layer-dock] .tree>details:has([aria-current])>summary{color:#534e99}
.workbench[data-pc-layer-dock] .tree>details:has([aria-current])>summary::after{opacity:1;background:#7572bd}
.workbench[data-pc-layer-dock] .tree button:focus-visible{outline:2px solid #928ecd;outline-offset:1px}
.workbench[data-pc-layer-dock] [data-properties] .axis-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;padding:5px 10px}
.workbench[data-pc-layer-dock] [data-properties] .composer-fields :is(.axis-pair,.art-axis,.anchor-row) label.field:has(>.composer-value,>select){display:flex;flex-direction:column;align-items:stretch;gap:4px;padding:0;min-width:0}
.workbench[data-pc-layer-dock] [data-properties] .send-art-fields{
  & :is(.anchor-row,.art-axis){grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;padding:5px 10px;margin:0}
}
.workbench:not([data-workbench-mobile]) [data-properties] .send-art-fields{
  & .art-dimensions{grid-template-columns:minmax(0,1fr);gap:8px;padding:5px 10px;margin:0}
  & .art-dimensions>span{display:none}
  & .art-dimensions label{grid-template-columns:3em minmax(0,1fr);align-items:center;font-size:13px;min-width:0;gap:4px}
  & .art-dimensions input{text-align:center;font-variant-numeric:tabular-nums}
  & .art-dimensions :is(select,input){font-size:13px;color:var(--ink);border-color:var(--hair)}
}
.workbench[data-pc-layer-dock] .axis-pair:has([data-avatar-y][hidden]){grid-template-columns:1fr}
.workbench [data-properties] .art-layer-list + [data-canvas-position]{
 margin:6px 0;padding:0;min-width:0;border:0
}
.workbench [data-properties] .art-layer-list + [data-canvas-position] legend{background:none;padding:4px 10px}
.workbench [data-properties] [data-canvas-position-status]{margin:4px 10px 8px}
.workbench [data-properties] [data-canvas-position] .canvas-position-buttons{
 display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;padding:6px 10px 0
}
.workbench [data-properties] [data-canvas-position] [data-canvas-align]{margin:0}
.workbench [data-properties] [data-canvas-position] button{min-width:0;padding:5px 2px;line-height:1.4}
.workbench [data-properties] [data-canvas-arm]{margin:0 10px 6px;width:calc(100% - 20px)}
.workbench [data-properties] .composer-fields [data-canvas-position]:has([data-canvas-arm]:disabled) :is(.canvas-position-buttons,[data-canvas-arm],legend){display:none}
.workbench [data-properties] [data-attached-shape]{width:100%;min-width:0;margin-top:6px}
.workbench [data-properties] :is([data-head-word-add],[data-footer-text-add],[data-art-add]){
 min-height:32px;padding-inline:14px;font-weight:600
}
@container properties (max-width:270px){
 .workbench[data-pc-layer-dock] [data-properties] [data-song-add]{margin-inline:7px}
 .workbench[data-pc-layer-dock] [data-properties] .composer-fields .field:has(>.composer-color,>.composer-value,>select,>input[type=text],>.copy-color){padding-inline:7px;column-gap:5px}
}
@media(prefers-reduced-motion:no-preference){
 .workbench[data-pc-layer-dock] :is(.tree button,.workbench-layer-row,.field input,.field select){transition:background-color .14s,color .14s,border-color .14s}
}
}
`;

// This is editor chrome, independent of the theme being authored.
import {bindWorkbenchTheme} from './workbench-theme.mjs';
export function bindDesktopPalette(work,site){
  const panel=work.querySelector('[data-desktop-palette]');
  const inputs=[...panel.querySelectorAll('input')];
  const hint=panel.querySelector('[data-palette-hint]');
  const trigger=work.querySelector('[data-pc-theme]'), menu=work.querySelector('[data-hj-palette-menu]');
  const view=work.ownerDocument.defaultView;
  const swatches={butterfly:'#5275ad',lavender:'#6669a5',mist:'#3e6386',linen:'#80583e'};
  const options=menu?inputs.map(input=>{
    const button=work.ownerDocument.createElement('button');
    button.type='button';button.dataset.palette=input.value;
    const swatch=work.ownerDocument.createElement('span');
    swatch.className='theme-swatch';swatch.style.setProperty('--swatch',swatches[input.value]);swatch.setAttribute('aria-hidden','true');
    button.append(swatch,input.closest('label').textContent.trim());
    menu.append(button);return button;
  }):[];
  const choose=bindWorkbenchTheme(view,(value,{pc,phone,desktop,temporary})=>{
    work.dataset.desktopSkin=pc;
    work.dataset.mobilePalette=phone;
    for(const input of inputs){
      input.checked=input.value===value;
    }
    for(const item of options)item.setAttribute('aria-pressed',String(item.dataset.palette===value));
    if(!desktop&&menu?.matches(':popover-open'))menu.hidePopover();
    hint.textContent=temporary?'浏览器未能保存配色，本次仍可使用。':'';
    hint.hidden=!temporary;
  },site);
  if(menu){
    const place=()=>{
      const rect=trigger.getBoundingClientRect();
      menu.style.left=Math.max(8,Math.min(rect.right-menu.offsetWidth,view.innerWidth-menu.offsetWidth-8))+'px';
      menu.style.top=rect.bottom+6+'px';
    };
    menu.addEventListener('toggle',()=>{
      const open=menu.matches(':popover-open');
      trigger.setAttribute('aria-expanded',String(open));
      if(open){place();options.find(item=>item.getAttribute('aria-pressed')==='true')?.focus({preventScroll:true});}
    });
    view.addEventListener('resize',()=>{if(menu.matches(':popover-open'))place();});
    for(const item of options)item.onclick=()=>{
      choose(item.dataset.palette);menu.hidePopover();trigger.focus({preventScroll:true});
    };
  }
  panel.addEventListener('change' ,event=>{
    if(inputs.includes(event.target))choose(event.target.value);
  });
}

export const desktopFinish=`
@media(forced-colors:none){
 .workbench[data-studio-tools] .workbench-settings {
  --settings-accent:var(--tone,var(--blue,#635295));
  & fieldset label:has([role=switch]){min-height:42px;justify-content:space-between;cursor:pointer}
  & fieldset label input[role=switch]{
   order:1;appearance:none;display:flex;align-items:center;flex:none;box-sizing:border-box;
   min-width:0;min-height:0;width:39px;height:23px;margin:0;padding:3px;border:0;
   border-radius:16px;background:#828ca2;cursor:pointer
  }
  & input[role=switch]::before{content:"";width:17px;height:17px;border-radius:50%;background:white}
  & fieldset label input[role=switch]:checked{background:var(--settings-accent);justify-content:flex-end}
  & [data-desktop-palette]{display:grid;grid-template-columns:repeat(4,1fr);gap:0}
  & [data-desktop-palette] label{justify-content:center;min-height:40px;gap:4px;cursor:pointer;background:var(--soft,var(--air));font-size:13px}
  & [data-desktop-palette] label:first-of-type{border-radius:7px 0 0 7px}
  & [data-desktop-palette] label:last-of-type{border-radius:0 7px 7px 0}
  & [data-desktop-palette] input{margin:0;accent-color:var(--settings-accent)}
  & [data-desktop-palette] label:has(:checked){background:white;color:var(--settings-accent);box-shadow:inset 0 0 0 1px currentColor;border-radius:7px;font-weight:700}
  & [data-palette-hint]{grid-column:1/-1}
 }
}
@media(min-width:980px) and (forced-colors:none){
 .workbench[data-studio-tools][data-desktop-skin]{
  & [data-desktop-palette] p{margin:0;line-height:1.65}
  & [data-bai-preview] button{width:100%;color:var(--blue);background:var(--air);border-color:var(--hair)}
  & [data-bai-links]{margin-top:12px;padding-top:6px;border-top:1px solid var(--hair)}
  & [data-bai-links] button{font-size:12px;text-align:left;line-height:1.5}
  & .inspector .composer-fields .field:focus-within{background:var(--air)}
  & .inspector .composer-fields legend{letter-spacing:.025em}
  & .inspector .composer-fields .field input:focus-visible{outline:2px solid var(--blue);outline-offset:1px}
 }
 /* Status Studio desktop palette. Keep these tokens on editor chrome only. */
 .workbench[data-studio-tools][data-desktop-skin=mist]{
  --wb-ink:#253a50;--wb-group:#f4f8fb;--wb-nav:#e7f0f7;--wb-line:#d4e1eb;--wb-muted:#536779;
  --wb-selected:#e2edf7;--wb-selected-edge:#92abc2;--wb-hover:#eff5fa;--wb-focus:#3e6386;--wb-primary-hover:#325373;
  --wb-canvas:#edf3f8;--wb-dot:#a9c0d3;--wb-backdrop:#20374c55;--wb-ghost:#638cb530;--wb-checker:#e3ebf2;
  --wb-surface:#fff;
 }
 .workbench[data-studio-tools][data-desktop-skin=linen]{
  --wb-ink:#47382f;--wb-surface:#fffdf9;--wb-group:#f8f3eb;--wb-nav:#f0e9de;--wb-line:#e5d9ca;--wb-muted:#6d5b4f;
  --wb-selected:#eee1d3;--wb-selected-edge:#b99b81;--wb-hover:#f7efe6;--wb-focus:#80583e;--wb-primary-hover:#704a33;
  --wb-canvas:#f5efe6;--wb-dot:#c7ae97;--wb-backdrop:#49372b55;--wb-ghost:#aa816530;--wb-checker:#eee4d8;
 }
 .workbench[data-studio-tools][data-desktop-skin=butterfly]{
  --wb-ink:#26334d;--wb-surface:#fff;--wb-group:#fcfdff;--wb-nav:#fff;--wb-line:#dce3ee;--wb-muted:#536585;
  --wb-selected:#eaf0fa;--wb-selected-edge:#9bafd1;--wb-hover:#f1f5ff;--wb-focus:#4667a2;--wb-primary-hover:#385685;
  --wb-canvas:#f1f4fa;--wb-dot:#cbd5e6;--wb-backdrop:#1b2d5252;--wb-ghost:#2339761a;--wb-checker:#e7edf8;
 }
 .workbench[data-studio-tools]:is([data-desktop-skin=mist],[data-desktop-skin=linen],[data-desktop-skin=butterfly]){
  --ink:var(--wb-ink);--blue:var(--wb-focus);--hair:var(--wb-line);--air:var(--wb-group);--wash:var(--wb-selected);
  color:var(--ink);accent-color:var(--blue);
  &:not([data-chat-opening],[data-workbench-show-tavern-background]){background:var(--wb-surface)}
  &:not([data-chat-opening],[data-workbench-show-tavern-background]) .preview-stage{background:var(--wb-canvas)}
  &:not([data-workbench-hide-scrollbars]) :is(.directory,.inspector,.inspector *){scrollbar-width:thin;scrollbar-color:var(--wb-dot) transparent}
  & :is(.bar,.directory-heading,.preview-bar,.preview-status,.tree>details,.inspector,.inspector-split){
   background:var(--wb-surface);color:var(--ink);border-color:var(--hair)
  }
  & :is(.columns h2,.bar .brand strong,.preview-bar .work-name button,[data-properties] .field,.tree button){color:var(--ink)}
  & :is(.bar .workbench-bar-write,.property-title,[data-properties]>.section,[data-properties] .composer-fields fieldset+fieldset){border-color:var(--hair)}
  & :is([data-properties] .crumb,[data-properties] .subtle,.preview-status,.work-notice){color:var(--wb-muted)}
  & .property-title::before{color:var(--wb-muted)}
  & .property-title h2::before{background:var(--hair)}
  & .directory{background:var(--air);border-color:var(--hair)}
  & .tree>details[open]{border-color:var(--wb-selected-edge)}
  & .tree>details>summary{background:var(--wash);color:var(--ink)}
  & .tree>details>summary:is(:hover,:focus-visible){background:var(--wb-hover);color:var(--blue)}
  & .tree>details:is([open],:has([aria-current]))>summary{background:var(--blue);color:white}
  & .tree .object-index h3{color:var(--blue)}
  & .tree .object-index h3::after{background:linear-gradient(90deg,var(--wb-selected-edge),transparent)}
  & .tree button[aria-current],& [data-current-layer]>button[data-layer-control$="|select"]{color:var(--blue);background:var(--wash);border-color:var(--wb-selected-edge)}
  & .studio-divider{background:linear-gradient(var(--hair),var(--hair)) center/1px 100% no-repeat var(--wb-surface)}
  & .studio-divider::after{background:var(--wb-selected-edge)}
  & .studio-divider:is(:hover,:focus-visible,[data-dragging])::after{background:var(--blue)}
  & :is(.bar,.preview-status,.preview-bar) :is(button,.workshop-help){color:var(--ink)}
  & :is(.bar .workbench-bar-write,.preview-status,[data-no-selection]) button,
  & :is(.workbench-settings fieldset,.bar .workbench-bar-secondary,.preview-bar .preview-guide-button,.preview-bar [data-preview-tone]){border-color:var(--hair);background-color:var(--wb-surface)}
  & [data-no-selection] .subtle,& .workbench-settings :is(.subtle,[role=status]){color:var(--wb-muted)}
  & .preview-slot{outline-color:var(--hair)}
  & .preview-bar [data-demo-page]::after{border-top-color:var(--blue)}
  & :is(.tree,.bar,.preview-status,.preview-bar) button:hover:enabled{background-color:var(--wb-hover);color:var(--blue)}
  & :is(.bar .bar-actions,.preview-status) button[aria-pressed=true]{color:var(--ink);background:var(--wash);border-color:var(--wb-selected-edge)}
  & .bar .workbench-bar-write>:is([data-apply],[data-export-theme]:last-child){color:white;background:var(--blue);border-color:var(--blue)}
  & .bar .workbench-bar-write>:is([data-apply],[data-export-theme]:last-child):hover:enabled,& .directory-heading [data-mix-launch]:hover:enabled{color:white;background:var(--wb-primary-hover)}
  & .columns :is(input[type=search],.field input:is([type=text],[type=number]),.field select,.field textarea){color:var(--ink);background:var(--wb-surface);border-color:var(--hair)}
  & [data-properties] :is(.section h3,.composer-fields legend),& [data-docked] [data-layer-rows] h3{color:var(--blue);background:var(--air)}
  & .inspector .object-options{color:var(--ink);background:var(--wash)}
  & .inspector .object-options button[data-setting]{color:var(--ink)}
  & .inspector .object-options button[data-setting]:hover{background:var(--wb-hover)}
  & .inspector .object-options button[data-setting][aria-pressed=true]{color:var(--blue);background:var(--wb-surface);box-shadow:0 1px 4px var(--wb-ghost)}
  & :is(button,input,select,summary,textarea,[role=separator]):focus-visible{outline-color:var(--blue)}
 }
 .workbench[data-studio-tools]:is([data-desktop-skin=mist],[data-desktop-skin=linen]){
  & .preview .segment{background:var(--wb-nav);border-color:var(--hair)}
  & .preview .segment button{color:var(--wb-muted);background:transparent}
  & .preview .segment button[aria-pressed=true]{color:var(--blue);background:var(--wb-surface);box-shadow:0 1px 4px var(--wb-ghost)}
  & .tree button[aria-current]{box-shadow:inset 3px 0 var(--blue)}
  & .tree button[aria-current]::before{background:var(--blue)}
  & .inspector-split [role=separator]::before{background:var(--wb-selected-edge);box-shadow:none}
 }
 .workbench[data-studio-tools][data-desktop-skin=butterfly]{
  & .preview .preview-bar .segment[aria-label="交互模式"]{background:var(--wash)}
  & .preview .preview-bar .segment button:not([aria-pressed=true]){color:var(--wb-muted)}
  & .preview .preview-bar .segment :is([data-width],[data-demo-page])::after{border-top-color:var(--blue)}
 }
 .workbench[data-studio-tools][data-desktop-skin=lavender]{
  --blue:#635295;--ink:#393454;--hair:#e5dff3;--air:#f7f5fc;--wash:linear-gradient(100deg,#ede7fc,#faf8ff);
  accent-color:#7965ae;color:var(--ink);
  & :is(.directory,.inspector,.inspector *){scrollbar-width:thin;scrollbar-color:#c3b6de transparent}
  & .directory{background:var(--air)}
  & .bar .brand img{width:47px;height:29px}
  & .bar .brand strong{color:var(--ink)}
  & .bar .workbench-bar-write>:is([data-apply],[data-export-theme]:last-child){color:white;background:#69579d;border-color:#69579d}
  & .tree>details{border-radius:6px;border-color:var(--hair)}
  & .tree>details>summary{background:#f0ebfa;color:#56467e}
  & .tree>details>summary:is(:hover,:focus-visible){background:#e7dff8;color:var(--ink)}
  & .tree>details:is([open],:has([aria-current]))>summary{background:#7765a8;color:white}
  & .tree>details:has([aria-current])>summary::after{content:"✦";background:none;filter:none;color:#fff1c6;line-height:1;height:1em}
  & .tree .object-index h3,& [data-properties] .crumb,& .property-title h2{color:var(--blue)}
  & .tree .object-index h3::after{background:linear-gradient(90deg,#d4c7ed,transparent)}
  & .tree button[aria-current],& .object-options{background:var(--wash);color:var(--blue)}
  & .tree button[aria-current]::before{content:"✦";height:auto;width:auto;background:none;color:#8065b1;transform:none}
  & .inspector .object-options button[data-setting]{color:var(--blue)}
  & .inspector .object-options button[data-setting]:hover{background:#e9e2f8}
  & .inspector .object-options button[data-setting][aria-pressed=true]{color:#58438c;box-shadow:0 1px 4px #5e34851a}
  & [data-properties] :is(.section h3,.composer-fields legend){color:var(--blue);background:var(--air)}
  & .inspector-split [role=separator]::before{content:"✦";background:white;color:#826cb8;width:28px;height:20px;text-align:center;line-height:20px}
  & .preview-stage{position:relative}
  &:not([data-chat-opening],[data-workbench-show-tavern-background]) .preview-stage{background:var(--air)}
  & .preview-stage::after{content:"";position:absolute;inset:6px;border:1px solid #baaadd;box-shadow:0 0 0 3px #ede7fa;pointer-events:none;border-radius:9px}
  & .preview .preview-bar .segment{border:0;background:transparent;box-shadow:none}
  & .preview .preview-bar .segment button{position:relative;color:#71658b;background:transparent;box-shadow:none}
  & .preview .preview-bar .segment button[aria-pressed=true]{font-weight:650;color:#59418b}
  & .preview .preview-bar .segment button[aria-pressed=true]::after{content:"";position:absolute;bottom:0;left:14%;right:14%;height:4px;border-top:2px solid #9474cb;border-radius:50%}
  & :is(button,input,select,summary,textarea,[role=separator]):focus-visible{outline:2px solid #846abc;outline-offset:1px}
 }
}
`;

// Keep navigation inside the existing heading. Never scroll the scene or the layer list.
export function setupLayerHeading(workbench,desktop) {
  const panel=workbench.querySelector('[data-properties]');
  const title=panel.querySelector('.property-title');
  const doc=panel.ownerDocument;
  const jump=doc.createElement('select');
  jump.dataset.layerJump='';
  jump.hidden=true;
  title.append(jump);
  let groups=[],scheduled=false;
  jump.onchange=()=>{
    if(jump.value.startsWith('layer:')){
      const key=jump.value.slice(6);jump.selectedIndex=0;
      const target=[...workbench.querySelectorAll('[data-layer-rows] [data-layer-control]')].find(el=>el.dataset.layerControl===key);
      if(target&&!target.disabled){target.click();target.scrollIntoView({block:'nearest'})}
      return;
    }
    const group=groups[Number(jump.value)];
    jump.selectedIndex=0;
    if(!group?.getClientRects().length)return;
    panel.scrollTop+=group.getBoundingClientRect().top-title.getBoundingClientRect().bottom-6;
  };
  function refresh(){
    scheduled=false;
    const visible=desktop.matches && workbench.hasAttribute('data-pc-layer-dock') && panel.isConnected;
    const row=visible&&workbench.querySelector('[data-layer-rows] [data-current-layer] [data-layer-control$="|select"]');
    const name=row?.title&&[row.dataset.layerOrdinal,row.title,row.dataset.layerScope].filter(Boolean).join(' · ');
    groups=name&&row.getClientRects().length&&!workbench.querySelector('[data-multi-current]')?
      [...panel.querySelectorAll(':is([data-send-art-fields],[data-page-head-art-fields],[data-page-head-words],[data-footer-text-fields],[data-avatar-text-fields]) fieldset > legend')]
        .filter(el=>el.getClientRects().length&&el.textContent.trim()):[];
    jump.hidden=groups.length<2;
    title.toggleAttribute('data-active-caption',!jump.hidden);
    if(jump.hidden)return;
    const names=[name,...groups.map(el=>el.textContent.trim())];
    const layers=[...workbench.querySelectorAll('[data-layer-rows] [data-layer-control$="|select"]')];
    const options=layers.length>4?layers.map((el,i)=>['layer:'+el.dataset.layerControl,(i+1)+' · '+[el.title,el.dataset.layerScope].filter(Boolean).join(' · ')]):[];
    const signature=JSON.stringify([names,options]);
    if(jump.dataset.signature!==signature){
      jump.dataset.signature=signature;
      jump.replaceChildren(...names.map((text,i)=>{
        const op=doc.createElement('option');
        op.textContent=text;op.value=i?String(i-1):'';op.disabled=!i;
        return op;
      }));
      jump.selectedIndex=0;
      if(options.length){
        const group=doc.createElement('optgroup');group.label='选择图层';
        for(const [key,text] of options){const opt=doc.createElement('option');opt.value=key;opt.textContent=text;group.append(opt)}
        jump.append(group);
      }
      jump.title=name+' · 跳转到属性分组'+(options.length?'或选择图层':'');
      jump.setAttribute('aria-label',jump.title);
    }
  }
  function schedule(){
    if(!scheduled){scheduled=true;doc.defaultView.requestAnimationFrame(refresh);}
  }
  desktop.addEventListener('change',schedule);
  return schedule;
}
