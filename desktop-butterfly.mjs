// Workbench chrome only. Relative assets travel with the Tavern package.
const art = name => new URL('./materials/workbench/desk-'+name+'.png', import.meta.url).href;
export const butterflyDesktopStyles = `
@media (forced-colors:none) {
 .workbench .inspector [data-phone-current] strong[data-phone-layer-name]:not(:empty)::before {
     content:"";display:inline-block;width:15px;height:15px;margin-inline-end:6px;
     vertical-align:-2px;background:url("${art('yellow')}") center/contain no-repeat;
 }
}
@keyframes wing-pick {
  0%,100% {transform:none}
  32% {transform:translateY(-2px) scaleX(.48) rotate(-8deg)}
  68% {transform:scaleX(1.07)}
}
@media (min-width:980px) and (forced-colors:none) {
 .workbench[data-studio-tools][data-desktop-skin=butterfly] {
  --wing:url("${art('bird')}");
  --sun:url("${art('yellow')}");
  --hair:#dbe6f6;--air:#f4f8ff;--blue:#315897;--ink:#243f69;
  --wash:linear-gradient(100deg,#e5efff,#f6faff);
  color:var(--ink);accent-color:#527bc0;
  & :is(.directory,.inspector,.inspector *) {scrollbar-width:thin;scrollbar-color:#b4c9ea transparent}
  & :is(.bar,.preview-bar,.preview-status,.directory-heading) {background:white;border-color:var(--hair);color:var(--ink)}
  & .bar .brand img {display:none}
  & .bar .brand::after {
   content:"";width:46px;height:27px;background:var(--wing) left 75%/23px auto no-repeat,var(--sun) right 15%/14px auto no-repeat
  }
  & :is(.bar .workbench-bar-write,.preview-status,.inspector) button:not([role=switch]) {border-color:var(--hair);border-radius:5px}
  & .bar .workbench-bar-write>:is([data-apply],[data-export-theme]:last-child) {background:#4268aa;color:white;border-color:#4268aa}
  & .bar .workbench-bar-write>:is([data-apply],[data-export-theme]:last-child):hover:enabled {background:var(--blue)}
  & :is(.bar .bar-actions,.preview-status,.inspector .art-layer-list) button[aria-pressed=true] {
   background:var(--wash);border-color:#cadbf6;color:var(--blue)
  }
  & .columns h2, & .bar .brand, & .preview-bar .work-name button {color:var(--ink)}
  & .directory {background:var(--air)}
  & .tree>details {border-radius:6px;border-color:var(--hair)}
  & .tree>details[open] {border-color:#c9daf4}
  & .tree>details>summary {border-radius:5px;color:#38527a}
  & .tree>details[open]>summary {background:linear-gradient(110deg,#f0f6ff,white);color:var(--blue)}
  & .tree>details>summary::after {background:#5174aa}
  & .tree>details:has([aria-current])>summary::after {background:#496ec5}
  & .tree summary::before {color:#6584b2}
  & .tree button {font-size:13px;color:#3d5477}
  & :is(.tree button,.bar button,.preview-status button):hover:enabled,
  & .tree summary:hover {background-color:var(--air);color:var(--blue)}
  & .tree button[aria-current], & [data-docked] .workbench-layer-row[data-current-layer]>button[data-layer-control$="|select"] {
   color:var(--blue);background:var(--wash);border-radius:5px;box-shadow:none
  }
  & [data-current-layer]>button[data-layer-control$="|select"] {color:var(--blue)}
  & .tree button[aria-current]::before, & [data-current-layer]>button[data-layer-control$="|select"]::before {
   content:"";display:inline-block;width:15px;height:13px;vertical-align:middle;margin:0 6px 2px 0;
   transform:none;background:var(--wing) center/contain no-repeat
  }
  & .columns :is(input[type=search],.field input:is([type=text],[type=number],[type=color]),.field select) {
   min-height:32px;border-color:#d1e0f5;border-radius:5px;color:var(--ink);font-size:13px
  }
  & [data-properties] :is(.section h3,.composer-fields legend), & [data-docked] [data-layer-rows] h3 {color:var(--blue);background:var(--air)}
  & [data-properties] :is(.section h3,.composer-fields legend)::before {display:none}
  & .studio-divider {background:linear-gradient(var(--hair),var(--hair)) center/1px 100% no-repeat white}
  & .studio-divider::after {background:#aac3ea}
  & .studio-divider:is(:hover,:focus-visible,[data-dragging])::after {background:#517bc1}
  & .inspector .inspector-split {background:white}
  & .inspector-split [role=separator] {background:linear-gradient(90deg,transparent,#bad0f0 14% 86%,transparent) center/100% 1px no-repeat}
  & .inspector-split [role=separator]::before {
   width:38px;height:22px;background:var(--wing) center/18px auto no-repeat white;box-shadow:none;opacity:.76
  }
  & .inspector-split [role=separator]:is(:hover,:focus-visible,[data-dragging])::before {opacity:1}
  & .preview-stage {position:relative}
  & .preview-stage::after {
   content:"";position:absolute;inset:4px;pointer-events:none;border:1px solid transparent;
   border-image:url("${art('ink')}") 13 / 13px stretch;opacity:.78
  }
  &:not([data-chat-opening],[data-workbench-show-tavern-background]) .preview-stage {background:var(--air)}
  & .preview .preview-bar .segment {border-color:transparent;background:transparent;box-shadow:none}
  & .preview .preview-bar .segment button {background:transparent;color:#466389;box-shadow:none;position:relative}
  & .preview .preview-bar .segment button[aria-pressed=true] {background:transparent;color:var(--blue);box-shadow:none;font-weight:650}
  & .preview .preview-bar .segment[aria-label="交互模式"] {background:#eff5ff;border-radius:7px}
  & .preview .preview-bar .segment [data-mode][aria-pressed=true] {background:white;box-shadow:0 1px 4px #31589726}
  & .preview .preview-bar .segment :is([data-width],[data-demo-page])::after {
   content:"";position:absolute;inset:auto 12% 0;height:4px;background:transparent;
   border-top:2px solid #6286d6;border-radius:50%;transform:scaleX(0);pointer-events:none
  }
  & .preview .preview-bar .segment :is([data-width],[data-demo-page])[aria-pressed=true]::after {transform:scaleX(1)}
  & :is(button,input,select,summary,textarea,[role=separator]):focus-visible {outline:2px solid #648dcc;outline-offset:1px}
  @media (prefers-reduced-motion:no-preference) {
   & .tree button[aria-current]::before, & [data-current-layer]>button[data-layer-control$="|select"]::before,
   & .inspector-split [role=separator]:hover::before {animation:wing-pick .38s ease-out}
   & .segment button::after, & .workbench-layer-row [role=switch]::after {transition:transform .16s ease-out}
   & .bar button, & .tree summary, & .workbench-layer-row [role=switch] {transition:background-color .15s,color .15s}
  }
 }
}
`;
