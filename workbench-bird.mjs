import {featherMark} from './workbench-environment.mjs';

export const birdWorkbenchStyles = `
.bar{min-height:74px;padding:10px 16px;display:grid;grid-template-columns:auto minmax(108px,1fr) auto auto auto;grid-template-areas:"brand document tools secondary write";gap:10px 8px}
.bar>.brand{grid-area:brand}
.bar>.bar-actions{display:contents}
.brand{display:flex;align-items:center;gap:10px}
.brand strong{font:700 22px/1.2 "Songti SC",SimSun,serif;white-space:nowrap}
.brand img{width:57px;height:34px;object-fit:contain}
.bar-actions{gap:7px;min-width:0}
.bar :is(.workbench-tools,.workbench-bar-secondary,.workbench-bar-write){display:flex;align-items:center;gap:6px}
.bar :is(.workbench-tools,.workbench-bar-write) button{white-space:nowrap}
.workbench-tools{grid-area:tools}
.workbench-bar-secondary{grid-area:secondary;border-inline-start:1px solid #e3e4ef;padding-inline-start:6px}
.bar .workbench-bar-secondary>button,.bar .workbench-bar-secondary>:is(.workbench-file-control,.pc-tutorial-entry)>button{border-color:transparent;background:transparent;white-space:nowrap}
.bar .workbench-bar-secondary>button:hover:not(:disabled),.bar .workbench-bar-secondary>:is(.workbench-file-control,.pc-tutorial-entry)>button:is(:hover:not(:disabled),[aria-expanded=true]){background:#f0edf9}
.workbench-bar-write{grid-area:write;justify-content:flex-end}
.workbench-document{grid-area:document;min-width:0;max-width:220px;padding-inline:8px}
.bar .work-name{display:grid;grid-template-columns:minmax(0,1fr);gap:0}
.bar .work-name>span{font-size:11px;color:#6f728b}
.bar .work-name input{width:100%;min-width:0;min-height:29px;padding-block:2px}
.bar .workbench-document .work-notice{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-block-start:2px;font-size:11px}
.bar [popover=manual]{position:fixed;inset:auto;margin:0;color:inherit}
.workbench-file-panel{padding:5px;width:max-content;display:grid;gap:4px;background:#fff;border:1px solid #e3e4ef;border-radius:7px;box-shadow:0 5px 16px #39366b1c}
.workbench-file-panel button{text-align:start}
.bar [data-pc-file-button]::after{content:"";display:inline-block;width:5px;height:5px;margin-inline-start:6px;vertical-align:3px;border:solid currentColor;border-width:0 1px 1px 0;transform:rotate(45deg)}
.bar [data-close]{color:#6f728b;font-weight:500}
.bar-actions [data-apply]{background:#6367a4;border-color:#6367a4;color:white}
.bar-actions [data-apply]:hover:not(:disabled){background:#51558d}
.bar-actions :is([data-workbench-settings-button],[data-work-library-button])[aria-pressed=true]{background:#edeafb;font-weight:650}
.directory{padding:0}
.directory-heading{padding:23px 19px 16px;border-bottom:1px solid #e3e4ef}
.directory-heading h2{margin:0 0 12px}
.directory-heading input{width:100%;min-width:0;padding:7px 8px;border:1px solid #e3e4ef;background:white;border-radius:5px}
.directory-heading [role=status]:empty{display:none}
.tree{padding:10px 10px 15px}
.tree details{padding:0;margin-top:2px}

:is(details.work-material-links,.work-library-card details,.theme-export-dialog details,details[data-caption-special],dialog.layout-picker details)>summary{list-style:none;cursor:pointer}
:is(details.work-material-links,.work-library-card details,.theme-export-dialog details,details[data-caption-special],dialog.layout-picker details)>summary::-webkit-details-marker{display:none}
:is(details.work-material-links,.work-library-card details,.theme-export-dialog details,details[data-caption-special],dialog.layout-picker details)>summary::before{content:"";display:inline-block;width:7px;height:7px;border:solid var(--wb-accent,currentColor);border-width:1.6px 1.6px 0 0;transform:rotate(45deg);vertical-align:.12em;margin-inline:2px 10px}
:is(details.work-material-links,.work-library-card details,.theme-export-dialog details,details[data-caption-special],dialog.layout-picker details)[open]>summary::before{transform:rotate(135deg)}
@media(prefers-reduced-motion:no-preference){
 :is(details.work-material-links,.work-library-card details,.theme-export-dialog details,details[data-caption-special],dialog.layout-picker details)>summary::before,.tree summary::before{transition:transform .16s ease}
 @supports (interpolate-size:allow-keywords){
  :is(details.work-material-links,.work-library-card details,.theme-export-dialog details,details[data-caption-special],dialog.layout-picker details)::details-content{interpolate-size:allow-keywords;height:0;overflow:clip;transition:height .18s ease,content-visibility .18s allow-discrete}
  :is(details.work-material-links,.work-library-card details,.theme-export-dialog details,details[data-caption-special],dialog.layout-picker details)[open]::details-content{height:auto}
 }
}
.tree summary{list-style:none;display:flex;align-items:center;gap:8px;padding:8px 9px;line-height:1.5;border-radius:5px}
.tree summary::-webkit-details-marker{display:none}
.tree summary::before{content:"›";font-size:18px;color:#6f728b;line-height:1}
.tree details[open]>summary::before{transform:rotate(90deg)}
.directory .subtree{margin-inline-start:14px;padding-inline-start:6px}
.tree button{background:transparent;border:0;padding:7px 9px;margin:2px 0}
.tree [data-directory-path]{display:block;margin-top:2px;color:#626680;font-size:11px;font-weight:400;line-height:1.4;overflow-wrap:anywhere}
.tree :is(button,summary):hover{background:#f7f7fc}
.tree button[aria-current]{background:#edeafb;color:#45467e;font-weight:700;box-shadow:inset 3px 0 #8178b4}
.preview{padding:0;gap:0;grid-template-rows:auto minmax(0,1fr) auto}
.preview-bar{min-height:65px;padding:11px 17px;border-bottom:1px solid #e3e4ef;background:white}
.preview-status{min-height:32px;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:4px 17px;border-top:1px solid #e3e4ef;background:white;color:#6f728b;font-size:12px}
.preview-status output{white-space:nowrap}
.preview .switches{justify-content:flex-end;gap:7px}
.preview .segment{background:#f7f7fc;border-radius:5px;padding:2px;gap:2px}
.preview .segment>button{font-size:12px;background:transparent;padding:4px 8px}
.preview .segment>button[aria-pressed=true]{background:white;color:#41437b;box-shadow:0 0 0 1px #e3e4ef;font-weight:700}
.preview-stage{min-width:0;min-height:0;display:grid;grid-template-rows:minmax(0,1fr);padding:22px 23px 25px}
.workbench:not([data-chat-opening]) .preview-stage{background:radial-gradient(ellipse at 53% 23%,#fbfbff 0,transparent 65%),linear-gradient(155deg,#f0f0f9,#eceef9)}
.workbench[data-workbench-show-tavern-background] .preview-stage{background:transparent}
.preview-slot{outline:1px solid #e0deef;border-radius:12px;box-shadow:0 11px 34px #39366b16}
.property-title{display:flex;align-items:center;gap:7px;margin:0 0 12px}
.property-title h2{margin:0;min-width:0}
[data-properties] :is(.section h3,.composer-fields legend)::before{content:"";display:inline-block;width:15px;height:15px;margin-inline-end:7px;vertical-align:-2px;background:url("${featherMark}") center / contain no-repeat}
[data-properties]>.crumb{margin:0 0 5px;font-size:11px}
.workbench-settings fieldset{margin:14px 0 0;padding:8px 10px;border:1px solid #e3e4ef;border-radius:6px}
.workbench-settings legend{padding-inline:5px;font-weight:650}
.workbench-settings fieldset label{display:flex;gap:7px;align-items:center;padding-block:4px}
.workbench-settings [role=status]:empty{display:none}
.workbench[data-workbench-hide-scrollbars] :is(.directory,.inspector,[data-layer-rows],[data-material-grid],.mix-body){scrollbar-width:none!important}
.workbench[data-workbench-hide-scrollbars] :is(.directory,.inspector,[data-layer-rows],[data-material-grid],.mix-body)::-webkit-scrollbar{display:none!important;width:0!important;height:0!important}
@media(max-width:1130px){
  .columns{grid-template-columns:195px minmax(0,1fr) 287px}
  :is(.preview-bar,.preview-status){padding-inline:11px}
  .preview-stage{padding-inline:14px}
}
@media(max-width:1270px){
  .bar{grid-template-columns:auto minmax(0,1fr) auto;grid-template-areas:"brand document document" "tools secondary write";padding:9px 18px;row-gap:6px}
  .bar .workbench-bar-secondary{justify-content:center}
}
`;
