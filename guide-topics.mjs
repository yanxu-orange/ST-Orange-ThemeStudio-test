// An exact diagram can stand alone. Related diagrams are optional links below a short note.
const diagrams = {
 tiles:'gallery-controls',tileMenu:'gallery-controls',backgroundTabs:'gallery-controls',extensionBody:'extension-controls',
 topbarAppearance:'toolbar-icons',homePlacement:'head-layout',mainImage:'head-layout',
 headHeight:'head-layout',headSpacing:'head-layout',
 worldEntry:'world-entry',worldTitle:'world-entry',worldSpacing:'world-entry',
 worldControls:'world-entry',worldDisabled:'world-entry',
 headArt:'decor-layers',headWords:'decor-layers',avatarText:'decor-layers',
 sendArt:'decor-layers',avatarArt:'decor-layers',footerArt:'decor-layers',reasoningArt:'decor-layers',
 homeRecentMaterial:'home', cardLayout:'spacing', cardArt:'help-decoration-position',
 avatarFraming:'help-avatar-effects', metadataName:'help-name-region', metadataTime:'help-name-region',
 reasoning:'reasoning', reasoningBody:'reasoning', reasoningActions:'reasoning', body:'help-body-spacing',
 messageButtons:'actions', statsScope:'actions', statsFloor:'actions', statsTime:'actions', statsTokens:'actions',
 sendFrame:'help-composer', composer:'help-composer',
 sharedPanel:'panels', sharedTitles:'buttons', sharedButtons:'buttons', sharedDeleteButtons:'buttons',
 connectionStatus:'api-status',sharedFields:'fields', presetEntry:'presets', baiGroup:'presets',baiLibrary:'presets', fields:'fields', buttons:'buttons',
 deleteThemeButton:'buttons', subtitle:'help-page-title'
};
const notes = {
 sharedText:'这里设置页面共用的字体、字号和文字颜色。单页可独立设置。聊天正文和对白请到「消息正文排版」调整。',
 sharedGlass:'未单独设置的区域自动沿用共用材质。需要恢复时，在对应区域选择「沿用共用外观」。',
 commonPopup:'切换示例查看不同弹窗。独立设置对普通弹窗共同生效。',
 operationNotices:'调整酒馆弹出的提示、成功、警告和错误消息。选择「独立设置」后再改外观。',
 homeRecentTitle:'这里调整列表上方的「最近聊天」。要改每张卡片内的角色名和聊天标题，选「最近聊天卡片」。',
 homeLogo:'调整首页标志的大小、圆角和位置。要调整旁边的版本信息，请选「版本信息文字」。',
 homeVersion:'调整首页版本信息的显示、位置和文字样式。首字母可单独调整。',
 gear:'这个按钮打开最近聊天的设置。这里调整按钮外观，卡片样式请选「最近聊天卡片」。',
 homeShow:'调整展开最近聊天列表的按钮。收起状态的按钮外观可另行设置。',
 homeHide:'调整收起最近聊天列表的按钮。展开按钮可另行设置。',
 chatWidth:'设置聊天区和输入区共用的最大宽度。PC 左右分栏会为两侧面板留出空间，窗口窄于 900 px 时沿用酒馆布局。',
 chatWallpaper:'首页和聊天共用酒馆背景、纯色或方案壁纸。消息卡片和正文的底色分别在「消息卡片」和「消息正文排版」里设置。',
 avatarArea:'先确定头像区高度和布局，再开启缩放。缩放以开启时的卡片宽度为基准，单张头像的宽度另在「头像」中设置。',
 avatarPhoto:'先选普通显示或铺满卡片顶部，再调头像尺寸。只想移动框内的照片，请到「取景/特效/形状」。',
 avatarAttached:'装饰随头像一起移动。相对头像的位置在属性里调整。',
 metadataScope:'选择 AI 与用户一起设置或分别设置，再切到「名字」或「时间」调整显示内容和位置。',
 metadataLayout:'这里调整名字与时间的排列。要改变某一项的所在区域，请切到「名字」或「时间」。',
 footerText:'添加文案后选中对应图层，再设置文字、尺寸和位置。消息编号与生成耗时在「统计信息」中设置。',
 input:'输入框为空时显示自定义文案。断线等特殊状态下仍显示酒馆提示。',
 sendTools:'按钮大小决定按钮占用的空间，图标大小决定图案尺寸。间距只影响同侧并排的按钮。',
 text:'沿用共用外观时，本页使用共用字体和文字颜色。选择独立设置后，可以单独调整本页的字号与颜色。',
 panel:'选择本页材质，再调整底色与不透明度。修改沿用的底色或边框后，本页会切换为独立设置。',
 glass:'这里选择本页的纸张、玻璃或常规材质。页面底色和边框位于「页面背景与材质」。',
 presetSlider:'控制滑块旁“单击滑块以手动输入值”这行提示的位置。可保留酒馆默认位置，或让它跟随页面内容排列。',
 titleLayout:'调整酒馆原标题和同排控件的排列。切换原标题和自定义标题请到「顶部装饰区 → 标题」。',
 titles:'这里设置页面原有标题的文字和底色。新增标题请到「顶部装饰区 → 标题」。',
 titleDecoration:'这里给酒馆原标题添加装饰。另加主图或独立文字请到「顶部装饰区」。',
 multiline:'可单独设置回复格式页的多行文本框。单行输入框和下拉框仍由「输入框与下拉框」控制。',
 check:'复选框按页面分别设置。勾选标记留空时，会根据自定义选中底色自动配黑色或白色。',
 range:'参数滑块可以分别调整轨道和滑块，旁边的数字框请选「输入框与下拉框」。',
 foldArrows:'这里调整本页各分组的展开与收起箭头。标题文字请选「文字与背景」。',
 settingsPanels:'影响 UI 主题、角色处理和聊天／消息处理三块面板。可以沿用酒馆样式、沿用本页设置或独立设置。',
 extensionManager:'在酒馆的扩展页打开「管理扩展」查看这个弹窗。扩展页本身的外观在「页面基础」里调整。',
 regexEditor:'在扩展页的正则列表中打开一条正则，查看编辑弹窗。'
};
export function guideTopic(key,scene){
 if(key==='sharedPanel')return ['选常规、玻璃或纸张，调整底色和不透明度。单独设置过的页面会保留原样。','panels'];
 if(!key)return scene==='home'?'home':'overview';
 if(key.startsWith('topIcon:'))return 'toolbar-icons';
 const id=key.startsWith('page:')?key.split(':')[2]:key;
 if(key==='page:worldbook:foldArrows')return ['这里调整分组上的折叠箭头。条目左侧的小箭头请点「按钮与输入框」。','world-entry'];
 if(key==='page:worldbook:check')return [notes.check,'world-entry'];
 if(key==='page:worldbook:range')return ['展开世界书的全局激活设置，调整扫描深度等参数滑块的颜色和大小。'];
 if(key==='page:presets:foldArrows')return ['点预设页分组右侧的箭头调整展开和收起样式。柏宝箱的启用开关在对应分组中设置。','presets'];
 if(key==='page:settings:range')return [notes.range];
 if(key==='page:connection:check')return [notes.check,'api-status'];
 if(key==='page:connection:foldArrows')return [notes.foldArrows];
 if(key.startsWith('page:extensions:')&&['check','range','radio','foldArrows','multiline','titles'].includes(id))return 'extension-controls';
 if(id==='newTitle')return key==='page:home:newTitle'?['填写首页自定义标题，再调整字号、文字颜色和对齐方式。']:'help-page-title';
 if(key==='page:characters:toolbar'||['characterRows','characterSwitch','quickSwap'].includes(id))return 'character-list-layout';
 if(id==='personaRows')return ['点人设头像或名称调整人设条目。选中底色用于当前人设，和角色列表分开设置。'];
 if(id==='toolbar')return ['选择扩展操作按钮的排版方式。工坊排版将更新通知单独放一行，管理和安装按钮等宽排列。'];
 if(id.startsWith('swipe'))return ['左右按钮用来切换同一条消息的不同回复。历史消息的箭头不能点击，请用页码或更多菜单查看其他回复。','actions'];
 if(id==='mes_stop')return ['停止按钮在酒馆生成回复时出现。网页版选中此项会临时显示停止图标，切换到其他设置就会恢复发送图标。','help-composer'];
 if(['options_button','extensionsMenuButton','send_but'].includes(id))return ['这里只修改当前按钮的图标。留空沿用整组设置，上传的图片保留原色。按钮间距请到「大小与间距」调整。','help-composer'];
 if(Object.hasOwn(diagrams,id))return diagrams[id];
 const related={
  homeRecentTitle:'welcome-map',homeLogo:'welcome-map',homeVersion:'welcome-map',gear:'welcome-map',homeShow:'welcome-map',homeHide:'welcome-map',
  chatWidth:'chat-map',chatWallpaper:'chat-map',avatarArea:'avatar-map',avatarAttached:'avatar-map',footerText:'avatar-map',
  multiline:'fields',range:'control-map',check:'control-map',presetSlider:'control-map',foldArrows:'control-map',
  sharedText:'style-source',text:'style-source',sharedGlass:'style-source',settingsPanels:'style-source',avatarPhoto:'help-avatar-effects',metadataScope:'help-name-region',metadataLayout:'help-name-region',input:'help-composer',sendTools:'help-composer',panel:'panels',titles:'buttons',titleLayout:'help-page-title',titleDecoration:'help-page-title'};
 return [notes[id],related[id]];
}
