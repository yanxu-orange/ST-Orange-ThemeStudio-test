import {extensionToolbar} from './page-toolbar-layout.mjs';
// Only emitted while a visible replacement owns the primary title. Never move
// DOM nodes: live preview, plugin and standalone themes use the same rules.
export const replacementNotes={
 settings:'版本号和帮助并排，语言与账户操作保留。',
 worldbook:'固定和帮助按钮会排在已启用的世界书旁。',
 presets:'图片标题铺满宽度，文字标题旁保留帮助。',
 formatting:'帮助与导入、导出排在一起。',
 personas:'帮助与统计、备份等操作排在一起。',
 backgrounds:'背景适应方式和操作按钮会自动补位。',
 extensions:'更新通知占一整行，下方并排显示管理与安装。',
 connection:'只替换 API 标题，连接档案及其帮助入口保留。'
};

// Keep the native controls in a separate row even when the banner has no title.
export function presetHeaderRows(root,fullWidth,artOnly){
 const panel=root+'.openDrawer';
 const rows=[];
 const add=(selector,style)=>rows.push(panel+selector+'{'+style+'}');
 add('','display:grid!important;grid-template-columns:32px minmax(0,1fr) 32px;grid-template-rows:auto auto auto minmax(0,1fr);align-content:start;gap:0!important'+(artOnly?';padding:0!important':''));
 for(const header of [' > [data-huijing-v2-page-head]','::before'])
  add(header,'grid-column:'+(fullWidth?'1/-1':'2')+'!important;grid-row:1!important;align-self:center;min-width:0');
 add(' > :is(#lm_button_panel_pin_div,.topRightInset)','position:static!important;inset:auto!important;margin:0!important;box-sizing:border-box;place-self:center;z-index:1');
 add(' > #lm_button_panel_pin_div','grid-area:2/3;padding:0!important;line-height:1');
 add(' > .topRightInset',artOnly?'display:none!important':'grid-area:2/1');
 if(artOnly){
  add(' > #left-nav-panelheader','position:static!important;grid-area:2/1;align-self:center;justify-self:start;margin:0!important');
  add(' > .scrollableInner','padding-inline:10px!important;box-sizing:border-box');
 }
 add(' > #clickSlidersTips:not(.displayNone)','grid-area:2/2;position:static!important;white-space:normal;overflow-wrap:anywhere;padding:6px 0!important;margin:0!important;width:100%!important;box-sizing:border-box');
 add(' > #labModeWarning','grid-column:1/-1;grid-row:3');
 add(' > #clickSlidersTips ~ .scrollableInner','grid-column:1/-1;grid-row:4;min-height:0;min-width:0;margin-top:0!important;padding-top:0!important;overflow-y:auto');
 add(' > #lm_button_panel_pin_div label','vertical-align:middle');
 return rows.join('');
}

export function companionCss(root,page,values){
 const image=values?.pageHeadContent?.pages?.[page]?.titleDisplay==='image';
 const rules=[];
 const add=(selector,style)=>rules.push(root+selector+'{'+style+'}');
 const bar='display:flex!important;align-items:center!important;flex-wrap:wrap!important;justify-content:flex-start!important;gap:6px!important;min-width:0';
 const tight='flex:0 0 auto!important;width:auto!important;margin:0!important;min-width:0';
 const help='display:inline-grid;place-items:center;vertical-align:middle;width:28px;height:28px;margin:0!important;font-size:16px;line-height:1;border-radius:8px;background:color-mix(in srgb,currentColor 6%,transparent)';
 const buttonRow='display:flex!important;flex-wrap:wrap!important;align-items:center!important;min-width:0;gap:5px!important';
 const tool=' > :is(.menu_button,label,button)';
 if(page==='worldbook'){
  const row=' > .flex-container:has(> #WI_panel_pin_div):has(> h3 > span[data-i18n="Worlds/Lorebooks"])';
  // Reserve a slot at the start of the first field label, even when it wraps.
  add(row,bar+';position:relative;z-index:1;box-sizing:border-box;width:64px!important;height:32px;padding:0!important;margin:5px 5px -37px auto!important;flex:none;align-self:flex-start');
  add(row+' > h3',tight+';line-height:1');
  add(row+' > h3 a',help);
  add(row+' > #WI_panel_pin_div','padding:0!important;margin:0!important');
  add(' #wiTopBlock','align-items:flex-start');
  add(' #WIMultiSelector','min-width:min(100%,210px)');
  add(' #WIMultiSelector > .range-block-title','display:flex;align-items:center;box-sizing:border-box;min-height:32px;padding-inline-end:70px!important;overflow-wrap:anywhere');
 }
 if(page==='presets'){
  const open='.openDrawer';
  rules.push(presetHeaderRows(root,image,image));
  if(!image)add(open+' > .topRightInset',help);
  const title=' :is(#kobold_api-presets,#novel_api-presets,#openai_api-presets > div,#textgenerationwebui_api-presets) > .standoutHeader';
  add(open+title,bar+';padding-block:3px');
  add(open+title+' > strong:has(> span[data-i18n])',tight);
  add(open+title+' > strong:has(> span[data-i18n]):not(:has(> :not(span[data-i18n])))','display:none!important');
 }
 if(page==='formatting'||page==='personas'){
  const person=page==='personas';
  const row=person?' .flex-container:has(> .flex1 > h3 > span[data-i18n="Persona Management"])':' .flex-container:has(> h3 > span[data-i18n="Advanced Formatting"])';
  add(row,bar+';padding-block:4px');
  add(row+(person?' > .flex1':' > h3'),tight+';align-self:flex-start');
  add(row+' h3 a',help);
  add(row+' > .flex-container:not(.flex1)',buttonRow+';flex:1 1 0!important');
  add(row+' > .flex-container:not(.flex1)'+tool,'margin:0!important;max-width:100%;white-space:normal;overflow-wrap:anywhere');
 }
 if(page==='backgrounds'){
  const row=' #bg-header-fixed .bg-header-row-1';
  add(row,bar);
  add(row+' > h3:has(> span[data-i18n="Backgrounds"]):not(:has(> :not(span[data-i18n="Backgrounds"])))','display:none!important');
  add(row+' > .expander','display:none!important');
  add(row+' > #background_fitting','flex:1 1 100px!important;max-width:100%;min-width:0');
 }
 if(page==='extensions'){
  rules.push(extensionToolbar(root));
  add(' > .extensions_block','padding-block-start:9px');
 }
 if(page==='settings'){
  add(' [name="userSettingsRowOne"] > .flex-container:first-child','position:relative;z-index:1');
  add(' [name="userSettingsRowOne"] h3 a',help);
  add(' #version_display','margin:0!important;text-align:start!important;justify-self:start');
 }
 if(image)imageHeader(add,page,values.pageHeadContent.pages[page].geometry);
 return rules.join('\n');
}

// The drawer keeps a gutter for its controls. Only the artwork spans it.
// In preview the inner surface owns the artwork inset. In exports the
// pseudo-element itself owns it, including any custom side spacing.
function imageHeader(add,page,geometry){
 const frame=' > [data-huijing-v2-page-head]';
 const inset=page==='presets'?0:5;
 const gap=8;
 const after={worldbook:5,backgrounds:5}[page]??0;
 const spacing='margin-block-end:'+(gap-after)+'px!important';
 add('.openDrawer','padding-top:0!important;padding-inline:'+inset+'px!important');
 add('.openDrawer'+frame,spacing+';width:calc(100% + '+2*inset+'px)!important;margin-inline:-'+inset+'px!important');
 const side='min('+(geometry?.side??0)+'px,max(0px,50% + '+inset+'px - 16px))';
 add('.openDrawer::before',spacing+';inline-size:calc(100% + '+2*inset+'px - '+side+' * 2)!important;margin-inline:calc('+side+' - '+inset+'px)!important');
 const control='box-sizing:border-box;min-height:34px;min-width:32px;align-self:center;margin-block:0!important';
 const tools={
  presets:' .standoutHeader',
  formatting:' > .flex-container:has(#af_master_import)',
  backgrounds:' #bg-header-fixed .bg-header-row-1',
  personas:' .flex-container:has(> .flex1 > h3 > span[data-i18n="Persona Management"])',
  connection:' > .wide100p:first-of-type',
 };
 const row=tools[page];
 if(row){
  add(row,'padding-block:0!important;align-items:center!important;gap:6px!important');
  add(row+' :is(.menu_button,button,select,h3 a)',control);
 }
 if(page==='extensions')add(' > .extensions_block','padding-block-start:0!important');
 if(page==='worldbook'){
  add(' > #WorldInfoheader','position:relative!important;inset:auto!important;float:right;width:24px;margin:10px 5px -30px 0!important;height:20px;z-index:2');
  add(' #wiTopBlock','padding-inline-end:30px');
 }
}
