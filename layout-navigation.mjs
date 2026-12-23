import {chatPlans} from './chat-plans.mjs';
import {headingOptions,headings} from './layout-starters.mjs';
import {foldLayouts} from './fold-layout.mjs';
import {recentLayouts} from './recent-layout.mjs';
import {TAVERN_PAGES} from './tavern-page-roots.mjs';

const sections={
 presets:['预设',['sliderTip']],
 worldbook:['世界书',['worldTools','worldCards','worldSpace']],
 extensions:['扩展',['extensionTools','expanded','fold']],
 characters:['角色',['characters','characterDetail','characterTop','swapBar']],
 connection:['API',['statusGap']],backgrounds:['背景',['gallery']]
};
// Match the workbench directory; use the same canonical order for Tavern pages.
export const pages={
 fonts:['全局设置',['type','bar']],
 home:['首页',['recent','homePlace']],
 chat:['聊天',['card','reasoning','footer','paging','input']],
 ...Object.fromEntries(Object.entries(TAVERN_PAGES).map(([id,{name}])=>[id,sections[id]??[headings[id]??name,[]]]))
};
for(const [id,page] of Object.entries(pages))if(Object.hasOwn(headings,id))page[1].push('heading-'+id);
export const pageOptions={...headingOptions,
 bar:[chatPlans.bar.label,'全局设置，所有页面共用。'+chatPlans.bar.note,chatPlans.bar.items.map(({id,label,description})=>[id,label,description])],
 sliderTip:['滑块提示','调整「单击滑块以手动输入值」的显示位置。',[['native','酒馆默认','使用原有位置'],['flow','随内容排列','随面板内容排版']]],
 extensionTools:['扩展列表','简洁列表连续排列，分组卡片给每个扩展加独立边框。两种布局都将管理与安装并排。',[['compact','简洁列表','连续排列，保留折叠标题'],['cards','分组卡片','每个扩展外加独立边框']]],
 fold:['折叠标题','共用于扩展、预设、设置等页面。颜色跟随主题。',Object.entries(foldLayouts).map(([id,[name,tip]])=>[id,name,tip])],
 recent:['最近聊天','保留置顶、摘要和操作按钮。',Object.entries(recentLayouts).map(([id,[name,tip]])=>[id,name,tip])],
 characters:['角色列表','三种排法都会整理窄屏工具栏。只想调整工具栏时，选第一项。',[['compact','窄屏工具栏','保留酒馆原生列表，面板变窄时重排顶部按钮'],['rows','小头像列表','简介只显示一行'],['illustrated','大头像图文','显示更多角色信息']]],
 characterTop:['顶部顺序','调整收藏栏与顶部装饰的顺序。',[['favorites','收藏在前','先看到常用角色'],['art','装饰在前','先看到顶部图文']]],
 characterDetail:['角色详情','调整图片和操作区的位置。',[['cover','上图下操作','宽幅封面'],['side','左图右操作','竖版角色图']]],
 worldTools:['顶部工具栏','只整理选书、搜索和分页，保留现有条目样式。',[['native','酒馆原样','恢复原生工具栏排列'],['compact','分行工具栏','书名独占一行，搜索和排序并排']]],
 worldCards:['条目卡片','可选。已用柏宝箱排版时，建议保留当前样式。',[['list','紧凑列表','缩小条目间距和留白'],['cards','留白卡片','拉开条目间距，保留原有外观']]],
};
export function composePages(work,c){
 const tools={...work.pageToolbars};
 for(const key of ['characters','characterDetail','characterTop']){
  if(c[key]==='favorites')delete tools[key];
  else if(c[key])tools[key]=c[key];
 }
 if(c.extensionTools)tools.extensions=c.extensionTools;
 if(c.fold==='native')delete tools.fold;
 else if(c.fold)tools.fold=c.fold;
 if(c.worldTools==='native')delete tools.worldbook;
 if(c.worldTools==='compact')tools.worldbook='compact';
 if(c.worldCards){
  const cards=c.worldCards==='cards',old=work.worldEntries??{};
  work.worldEntries={images:{},...old,
   spacing:{...old.spacing,source:'custom',gap:cards?12:2,top:cards?8:4,bottom:cards?8:4,side:cards?8:2}};
 }
 if(Object.keys(tools).length)work.pageToolbars=tools;else delete work.pageToolbars;
 if(c.sliderTip)work.presetContent={...work.presetContent,slider:c.sliderTip};
 if(c.recent)work.homeRecentStyle={...work.homeRecentStyle,layout:c.recent};
}
