// Modes are shared by the live inspector and the work-file validator.
export const drawerModes={
  characters:{compact:'窄屏工具栏',illustrated:'大头像图文',rows:'小头像列表'},
  worldbook:{compact:'分行工具栏'},
  extensions:{compact:'简洁列表',cards:'分组卡片'}
};
export const drawerHints={
 characters:'大头像图文保留完整简介，小头像列表只显示一行。窄屏工具栏只整理顶部按钮。',
 extensions:'更新提醒独占一行，管理和安装并排。分组卡片还会分隔各个扩展，长名称自动换行。'
};

export function worldToolbar(root){
 const popup=root+' #world_popup';
 const book=popup+' > .flex-container:has(> #world_editor_select)';
 const tools=popup+' > .flex-container:has(> #world_info_search)';
 return `
${book},${tools}{display:flex!important;flex-wrap:wrap!important;align-items:center;min-width:0;gap:6px!important;margin-block:8px}
${book} > :is(#world_editor_select:not(.select2-hidden-accessible),.select2-container){order:-1;flex:1 0 100%!important;min-width:0!important;max-width:100%!important;width:100%!important;margin:0;box-sizing:border-box}
${book} .select2-selection__rendered{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
${book} > .menu_button,${tools} > .menu_button{min-width:29px;min-height:32px;flex:1 0 29px;margin:0!important;aspect-ratio:auto!important;justify-content:center}
${book} > #world_create_button{flex-basis:auto;max-width:100%;white-space:normal;overflow-wrap:anywhere}
${tools} > :is(#world_info_search,#world_info_sort_order){order:-1;box-sizing:border-box;flex:1 1 calc(50% - 4px)!important;min-width:min(110px,100%)!important;max-width:100%;width:0;margin:0;min-height:34px}
${tools} > #world_info_pagination{flex:1 0 100%;max-width:100%;min-width:0}
${tools} .paginationjs{display:flex;flex-wrap:wrap;align-items:center;max-width:100%;gap:4px}
${tools} .paginationjs > *{max-width:100%;margin-inline:0;min-width:0}
`;
}

export function worldEntryFlow(root){
 const popup=root+' #world_popup';
 const entry=popup+' #world_popup_entries_list > .world_entry';
 const row=entry+' .world_entry_thin_controls';
 const fields=row+' .WIEnteryHeaderControls';
 return `${entry}{container:huijing-world / inline-size}
@container huijing-world (max-width:600px){
${row}{display:contents!important}
${entry} .inline-drawer-header:has(> .world_entry_thin_controls){display:flex!important;flex-wrap:wrap!important;align-items:center;gap:5px;min-width:0;max-width:100%}
${row} > .flex-container{order:1;flex:1 0 100%!important;min-width:0;max-width:100%}
${row} + .move_entry_button{margin-inline-start:auto}
${row} > :is(.killSwitch,.inline-drawer-toggle){min-width:28px;min-height:28px;display:inline-grid;place-items:center}
${row} .WIEntryTitleAndStatus,${fields}{flex:1 0 100%!important;max-width:100%}
${row} .WIEntryTitleAndStatus > .flex-container{min-width:0;flex:1 1 0!important}
${row} .WIEntryTitleAndStatus textarea[name=comment]{width:100%;margin:0}
${fields}{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
${fields} > *{min-width:0;max-width:100%}
${fields} > :has(select[name=position]){grid-column:1/-1}
${fields} :is(select,input){max-width:100%;width:100%;min-width:0}
}
${entry} .WIEntryTitleAndStatus{min-width:0;max-width:100%;flex-wrap:wrap}
${entry} .WIEntryTitleAndStatus textarea[name=comment]{overflow-wrap:anywhere;min-width:0;max-width:100%}
`;
}

export function extensionList(root,mode){
 const list=root+' > .extensions_block > :is(#extensions_settings,#extensions_settings2)';
 const section=list+' :is(.extension_container > .inline-drawer,.extension_container > :not(.inline-drawer) > .inline-drawer)';
 const heading=section+' > .inline-drawer-header.inline-drawer-toggle';
 return `
${list},${section}{min-width:0;max-width:100%;box-sizing:border-box}
${heading}{gap:8px;align-items:center;max-width:100%;box-sizing:border-box}
${heading} > :is(b,strong,div,span:not(.inline-drawer-icon)){min-width:0;white-space:normal;overflow-wrap:anywhere;line-height:1.45}
${heading} > .inline-drawer-icon{flex-shrink:0}
${mode==='cards'?`
${section}:has(> .inline-drawer-header){border:1px solid color-mix(in srgb,currentColor 58%,transparent);border-radius:12px;margin-block:7px;padding:4px 9px}
${heading}{min-height:38px;padding:5px 0;margin:0;border:0;background:none;box-shadow:none}
${section} > .inline-drawer-content{padding-block:6px}`:''}`;
}
