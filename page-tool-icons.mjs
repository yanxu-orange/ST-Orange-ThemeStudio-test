import {BUILTIN_ICONS,artworkKind} from './send-icon-assets.mjs';
import {buttonIconArtwork} from './send-icon-style.mjs';
import {TAVERN_DRAWERS} from './tavern-page-roots.mjs';
import {RECENT_CHAT_CARD} from './shared-panel.mjs';

// Same 24-unit, round 1.75 stroke as the workbench's outline icon family.
// Only map known actions. Unknown glyphs, toggles and status marks stay native.
const file='M13 3H5v18h14V9l-6-6v6h6';
const folder='M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z';
const user='M15 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M3 21v-2a6 6 0 0 1 6-6h4';
const circle='M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0';
const lock='M4 10h16v11H4zM12 14v3';
const link='M9 15l6-6M7 11l-3 3a4.24 4.24 0 0 0 6 6l3-3M11 7l3-3a4.24 4.24 0 0 1 6 6l-3 3';
const eye='M2 12Q12-3 22 12 12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0';
const icons={
  'file-import':'M10 3h5l5 5v13H6v-4M15 3v5h5M2 12h11m-4-4 4 4-4 4',
  'file-export':'M13 3H5v18h10v-4M13 3l4 4h-4V3M10 12h12m-4-4 4 4-4 4',
  'save floppy-disk':'M4 3h12l5 5v13H3V3ZM8 3v6h7V3M7 21v-8h10v8',
  'thumbtack thumb-tack':'M7 3h10M9 3l-1 8-3 3v1h14v-1l-3-3-1-8M12 15v6',
  'thumbtack-slash':'M8 3h9M15 3l1 8 3 3v1M8 8l-.5 3L5 14v1h10M12 15v6M3 3l18 18',
  'pencil pen pen-to-square edit':'m4 20 1-5L16 4a2.1 2.1 0 0 1 3 3L8 18Zm1-5 3 3M14.5 5.5l3 3M4 21h16',
  'file-circle-plus file-plus':file+'M8 15h8m-4-4v8',
  'trash trash-can trash-alt':'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
  'undo arrow-rotate-left clock-rotate-left recycle':'M4 4v6h6M4 10a8 8 0 1 1 1 7M12 8v4l3 2',
  'arrows-rotate sync sync-alt repeat rotate':'M4 10a8 8 0 0 1 14-3l2 3m0-6v6h-6M20 14a8 8 0 0 1-14 3l-2-3m0 6v-6h6',
  'paste clipboard':'M8 5H5v16h14V5h-3M8 3h8v5H8zM9 12h6m-6 4h4',
  'copy clone window-restore':'M8 8h13v13H8zM4 16H3V3h13v1',
  'cut scissors':'M9 17a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm0-10a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM8 9l12 11M8 15 20 4',
  globe:circle+'M3 12h18M12 3c-5 4-5 14 0 18 5-4 5-14 0-18Z',
  plus:'M4 12h16M12 4v16',
  minus:'M4 12h16',
  'square-plus plus-square':'M3 3h18v18H3ZM7 12h10m-5-5v10',
  'expand maximize':'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',
  'compress minimize':'M9 3v6H3m12-6v6h6M9 21v-6H3m12 6v-6h6',
  'notes-medical':'M4 3h16v13l-5 5H4ZM15 21v-5h5M8 10h8m-4-4v8',
  'arrow-down-9-1 sort-numeric-down-alt':'M5 3v18m-3-4 3 4 3-4M12 5h9m-9 7h6m-6 7h3',
  'right-left arrow-right-arrow-left exchange-alt':'M3 7h18l-4-4M21 17H3l4 4',
  'link chain':link,
  'link-slash unlink':'M8 8l-4 5a4.6 4.6 0 0 0 7 6l3-3M10 7l4-4a4.6 4.6 0 0 1 7 6l-4 5M3 3l18 18',
  'info-circle circle-info':circle+'M12 8v.1M11 11h1v5m-1 0h2',
  'x xmark times':'M5 5l14 14M19 5 5 19',
  'check check-double':'M4 12l5 5L20 6',
  'download file-arrow-down':'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
  'upload file-arrow-up':'M12 16V3M7 8l5-5 5 5M4 16v5h16v-5',
  'cloud-arrow-down cloud-download-alt':'M7 17a5 5 0 1 1 0-10 6 6 0 0 1 11 2 4 4 0 0 1 0 8h-1M12 11v10m-4-4 4 4 4-4',
  'plug plug-circle-exclamation':'M8 4v5m8-5v5M6 9h12v3a6 6 0 0 1-12 0Zm6 9v3',
  key:'M12 9a5 5 0 1 1 3 3l-9 9H3v-4l2-2h3v-3h2Zm5-2h.1',
  'search magnifying-glass':'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM15 15l6 6',
  'table-cells-large th-large':'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z',
  eye,
  'eye-slash':eye+'M3 3l18 18',
  'wand-magic wand-magic-sparkles magic':'m3 18 12-12 3 3L6 21Zm9-9 3 3M6 3v6M3 6h6m9 8v6m-3-3h6',
  folder,
  'folder-plus':folder+'M8 13h8m-4-4v8',
  'folder-minus':folder+'M8 13h8',
  'folder-tree':'M3 4v14h6m-6-12h6m1-3h4l1 2h6v5H10Zm0 11h4l1 2h6v5H10Z',
  'arrow-left left-long':'M21 12H3l7-7m-7 7 7 7',
  'chevron-up':'M5 15l7-7 7 7',
  'image images image-portrait':'M3 4h18v16H3ZM3 17l5-5 4 4 4-6 5 7M10 9a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0',
  lock:lock+'M7 10V8a5 5 0 0 1 10 0v2',
  'lock-open unlock':lock+'M7 10V8a5 5 0 0 1 10 0',
  'cubes cube':'M3 7l9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5M12 12v10M8 4l9 5',
  'cog gear':'M9 3h6l.5 2 2 1 2-.5 2 4-1.5 1.5v2l1.5 1.5-2 4-2-.5-2 1-.5 2H9l-.5-2-2-1-2 .5-2-4L4 13v-2L2.5 9.5l2-4 2 .5 2-1ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  'sliders sliders-h':'M3 7h5m4 0h9M3 17h10m4 0h4M8 5h4v4H8Zm5 10h4v4h-4Z',
  'user user-tie':user+'a6 6 0 0 1 6 6v2Z',
  'user-plus':user+'M19 12v8m-4-4h8',
  'user-check':user+'M14 17l3 3 5-6',
  'user-shield':user+'M18 11l4 2v3q0 3-4 5-4-2-4-5v-3Z',
  'users users-gear':'M12 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M2 21v-2a6 6 0 0 1 12 0v2ZM16 4a4 4 0 0 1 0 7m1 3q5 0 5 6',
  'right-from-bracket sign-out-alt':'M11 3H4v18h7M10 12h11m-4-4 4 4-4 4',
  'list-ul list':'M3 6h1m4 0h13M3 12h1m4 0h13M3 18h1m4 0h13',
  'book passport address-card':'M6 17h14V3H6a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h14M8 8h7m-7 4h5',
  'comments message':'M3 5h18v13H11l-5 4v-4H3ZM7 10h10m-10 4h6',
  'tags tag':'M3 3h8l10 10-8 8L3 11ZM7 7h.1',
  'file-zipper':file+'M9 4v2m0 3v2m0 3v2',
  'database':'M3 6a9 3.5 0 1 0 18 0 9 3.5 0 1 0-18 0Zm0 0v12a9 3.5 0 0 0 18 0V6M3 12a9 3.5 0 0 0 18 0',
  'truck-arrow-right':'M2 5h12v11H2ZM14 9h5l3 4v3h-8M5 10h6L8 7m3 3-3 3M8 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0m12 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  'person-circle-question':user+'M15 15c0-4 6-4 6 0q0 1-3 3m0 3v.1',
  'check-to-slot':'M6 8l4 4 8-9M6 13H3v7h18v-7h-3',
  'bug-slash':'M8 6l1-3m7 3-1-3M6 11v4a6 6 0 0 0 10 4M10 7h5q3 0 3 4v3M3 12h3m12 0h3M3 3l18 18',
  'skull':'M8 21h8v-4a8 8 0 1 0-8 0Zm3-11a2 2 0 1 1-4 0 2 2 0 1 1 4 0m6 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0M12 18v3',
  crown:'M5 17 2 6l6 4 4-7 4 7 6-4-3 11ZM5 21h14',
  'ranking-star':'M8 20H3v-6h5m8 6h5v-8h-5M8 20v-9h8v9ZM12 2l1.2 2.2 2.5.3-1.9 1.7.6 2.4L12 7.5 9.6 8.6l.6-2.4-1.9-1.7 2.5-.3Z',
  'face-smile':circle+'M8 10v.1m8-.1v.1M8 14q4 5 8 0',
  'palette':'M12 21a9 9 0 1 1 9-9q0 3-4 3h-2a2 2 0 0 0-2 3q2 3-1 3ZM7 11v.1M10 7v.1m5 .9v.1m2 2.9v.1',
  'scroll':'M3 7V5a2 2 0 0 1 4 0v14a2 2 0 0 0 4 0v-2h10v2q0 2-2 2H9M5 3h11q2 0 2 2v12M10 8h5m-5 4h4',
  'terminal':'M4 6l6 6-6 6m8 0h8',
  'wrench':'M21 7l-5 4-3-3 4-5a6 6 0 0 0-8 8L3 17a3 3 0 0 0 4 4l6-6a6 6 0 0 0 8-8Z'
};

const roots=':where('+[...TAVERN_DRAWERS,RECENT_CHAT_CARD+' .chatActions'].join(',')+')';
const tools=':is(.menu_button,.right_menu_button,.jg-button,.bg_tab_button,button)';
const glyph=':is('+tools+','+tools+' > :is(i,span),.prompt_manager_prompt_controls > .prompt-manager-edit-action)'+
  ':is(.fa-solid,.fa-regular,.fas,.far,.fa)';
const nonTools='.inline-drawer-icon,.checked,.unchecked,.fa-spin,[style*="background-image"],[style*="mask"],:has(img,svg)';
const skip=':not(:disabled,[disabled],.disabled,[aria-disabled=true],:is(:disabled,[disabled],.disabled,[aria-disabled=true]) *,'+nonTools+')';
const actionKeys={'file-import':'import','file-export':'export',save:'save',thumbtack:'pin','thumbtack-slash':'unpin',pencil:'edit','file-circle-plus':'add',trash:'delete',undo:'undo','arrows-rotate':'refresh',copy:'copy',plus:'add','square-plus':'add',x:'close'};
const shapes=Object.entries(icons).map(([names,path])=>{
  const classes=names.split(' ').map(name=>'.fa-'+name).join(',');
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>';
  return {classes,action:actionKeys[names.split(' ')[0]],mask:'url("data:image/svg+xml,'+encodeURIComponent(svg)+'")'};
});

// The directory shows which controls belong here, including disabled actions.
// Keep the stricter replacement filter below.
export const PAGE_TOOL_ICON_TARGET=roots+' '+glyph+':is('+shapes.map(v=>v.classes).join(',')+'):not('+nonTools+')';

// Keep the native hit target, text nodes, focus and color (including deletion warnings).
export function pageToolIconsCss(scope,buttons,custom,image=x=>x,builtin=id=>BUILTIN_ICONS[id]?.url){
  const rules=[outlineCss(scope,buttons)];
  for(const {classes,action} of shapes){
    const ref=custom?.buttons?.[action];
    if(!ref)continue;
    const url=ref.kind==='icon'?builtin(ref.id):image(custom.images[ref.id].image);
    if(!url)continue;
    const kind=artworkKind(ref);
    rules.push(scope+' '+roots+' '+glyph+':is('+classes+')'+skip+'::before{content:""!important;display:inline-block!important;width:1em;height:1em;vertical-align:-.125em;pointer-events:none;'+
      (kind==='image'?'mask:none!important;':'')+buttonIconArtwork(kind,url)+'}');
  }
  return rules.join('\n');
}
function outlineCss(scope,buttons){
  if(buttons?.toolIcons!=='outline')return '';
  const page=scope+' '+roots+' ';
  const known=':is('+shapes.map(v=>v.classes).join(',')+')';
  return shapes.map(({classes,mask})=>page+':is('+classes+')::before{--hj-page-tool:'+mask+'}').join('\n')+'\n'+
    page+glyph+known+skip+'::before{content:""!important;display:inline-block!important;width:1em;height:1em;vertical-align:-.125em;'+
      'background:currentColor!important;mask:var(--hj-page-tool) center/contain no-repeat!important;pointer-events:none}';
}
