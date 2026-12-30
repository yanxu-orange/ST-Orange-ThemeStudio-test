import {controlTypes} from './drawer-controls.mjs';
import {PAGE_HEAD_HOSTS,editPageHeadContent} from './page-head-content.mjs';
export function headSizeTargets(targets,field){
 return (targets.length>1?Object.keys(PAGE_HEAD_HOSTS):targets).filter(p=>p!=='home'||!['side','top'].includes(field));
}
export const lists={
 worldbook:['world_info_search','world_info_pagination','世界书'],
 personas:['persona_search_bar','persona_pagination_container','人设'],
 characters:['character_search_bar','rm_print_characters_pagination','角色'],
 models:['featherless_model_search_bar','featherless_model_pagination_container','API · Featherless 模型'],
 members:['rm_group_members_filter','rm_group_members_pagination','群组 · 现有成员'],
 addMembers:['rm_group_filter','rm_group_add_members_pagination','群组 · 添加成员'],
 backgrounds:['bg-filter',null,'背景']
};
export const sceneOf=p=>p==='models'?'connection':['members','addMembers'].includes(p)?'characters':p;
const controls=(group,...keys)=>Object.fromEntries(keys.map(k=>[group+'.'+k,controlTypes[group].sizes[k]]));
export const details={
 avatarList:['列表头像',['characters','personas'],controls('characterRows','size','gap','padding')],
 entrySpacing:['条目留白',['presets','worldbook'],{gap:['条目间距',0,48],side:['左右留白',0,40],vertical:['上下留白',0,30]}],
 listTools:['搜索与分页',Object.keys(lists),{search:['搜索框',{native:'原位',wide:'独占一行'}],pagination:['分页对齐',{native:'原位',start:'靠左',center:'居中',end:'靠右'}]}],
 homePlace:['版头位置',['home'],{placement:['顶部装饰区',{separate:'新增区域',overlay:'叠在内容上'}]}],
 statusGap:['连接状态',['connection'],controls('connectionStatus','gap')],
 gallery:['缩略图',['backgrounds'],controls('tiles','gap')],
 expanded:['展开区',['extensions'],controls('extensionBody','x','y')],
 swapBar:['快捷切换栏',['characters'],controls('quickSwap','size','gap','padding')],
 worldSpace:['条目细调',['worldbook'],{top:['条目上留白',0,48],bottom:['条目下留白',0,48],contentX:['内容左右留白',0,48],contentY:['内容上下留白',0,48]}]
};
export const toolModes=Object.fromEntries(Object.entries(lists).flatMap(([p,[,pager]])=>[['search_'+p,['wide']],...(pager?[['pagination_'+p,['start','center','end']]]:[])]));
export function listCss(scope,v){
 const rules=[];
 for(const [p,[search,pager]] of Object.entries(lists)){
  if(v?.['search_'+p])rules.push(scope+' #'+search+'{width:100%!important;flex:0 0 100%!important;min-width:0;box-sizing:border-box}'+scope+' :has(> #'+search+'){flex-wrap:wrap!important}');
  const align=v?.['pagination_'+p];
  if(pager&&align)rules.push(scope+' #'+pager+'{justify-content:'+align+'!important;min-width:0}'+scope+' #'+pager+' .paginationjs{display:flex;flex-wrap:wrap;justify-content:'+align+'!important;flex:1 1 auto;min-width:0}');
 }
 return rules.join('\n');
}
export function detailValue(w,p,k,value){
 const write=value!==undefined;
 if(k==='placement'){
  if(write){
   const content=editPageHeadContent(w.pageHeadContent,p,k,{mode:value});
   if(content)w.pageHeadContent=content;else delete w.pageHeadContent;
  }
  return w.pageHeadContent?.pages[p]?.placement?.mode??'separate';
 }
 if(['search','pagination'].includes(k)){
  const id=k+'_'+p;
  if(!toolModes[id])return;
  if(write){
   const tools={...w.pageToolbars};
   if(value==='native')delete tools[id];else tools[id]=value;
   if(Object.keys(tools).length)w.pageToolbars=tools;else delete w.pageToolbars;
  }
  return w.pageToolbars?.[id]??'native';
 }
 if(k.includes('.')){
  const [g,f]=k.split('.'),group=p==='personas'?'personaRows':g,page=w.pageAppearance?.[p],old=page?.[group];
  if(write)w.pageAppearance={...w.pageAppearance,[p]:{...page,[group]:{mode:'custom',...(old?.inherit||old?.mode!=='custom'&&['range','radio','check','buttons','fields','text','panel','titles','foldArrows'].includes(group)?{inherit:true}:{}),values:{...old?.values,[f]:value}}}};
  return old?.mode==='custom'?old.values[f]:undefined;
 }
 if(p==='presets'){
  const prop={side:'paddingX',vertical:'paddingY',gap:'gap'}[k],old=w.presetContent?.entry;
  if(write)w.presetContent={...w.presetContent,entry:{...old,source:'custom',values:{...old?.values,[prop]:value}}};
  return old?.source==='custom'?old.values?.[prop]:undefined;
 }
 const old=w.worldEntries?.spacing;
 if(write)w.worldEntries={images:{},...w.worldEntries,spacing:{...old,source:'custom',...(k==='vertical'?{top:value,bottom:value}:{[k]:value})}};
 return old?.source==='custom'?(k==='vertical'?old.top===old.bottom?old.top:'不同':old[k]):undefined;
}

export function applyHeadSizes(next,targets,states,field,value){
 for(const page of headSizeTargets(targets,field)){
  const state=states.get(page);
  if(!state?.available)continue;
  if(field==='mode'&&(value==='ratio'&&(!state.mainImage||state.decoration)||!value&&(state.mainImage||state.decoration)))continue;
  if(field==='height'&&value!==undefined)next.set('head/'+page+'/mode','fixed');
  next.set('head/'+page+'/'+field,value);
 }
}
