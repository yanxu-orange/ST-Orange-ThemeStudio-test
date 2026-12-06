export const TAVERN_PAGES = Object.freeze({
  presets: {name:'预设',root:'#left-nav-panel',opener:'#ai-config-button'},
  connection: {name:'API',root:'#rm_api_block',opener:'#sys-settings-button'},
  formatting: {name:'回复格式',root:'#AdvancedFormatting',opener:'#advanced-formatting-button'},
  worldbook: {name:'世界书',root:'#WorldInfo',opener:'#WI-SP-button'},
  settings: {name:'设置',root:'#user-settings-block',opener:'#user-settings-button'},
  backgrounds: {name:'背景',root:'#Backgrounds',opener:'#backgrounds-button'},
  extensions: {name:'扩展',root:'#rm_extensions_block',opener:'#extensions-settings-button'},
  personas: {name:'人设',root:'#PersonaManagement',opener:'#persona-management-button'},
  characters: {name:'角色',root:'#right-nav-panel',opener:'#rightNavHolder'},
});
export const TAVERN_DRAWERS = Object.freeze(Object.values(TAVERN_PAGES).map(page=>page.root));
export const pageObjectId = (page,group)=>'page:'+page+':'+group;
export const TAVERN_WELCOME = '#chat > .welcomePanel';
export const TAVERN_PLAIN_POPUP = 'body > dialog.popup:not(.transparent_dialogue_popup):not(:has(.img_enlarged_container,.popup-crop-wrap > .popup-crop-image[src]:not([src=""]),.droppedFilesTarget))';
