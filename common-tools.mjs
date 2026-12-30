import {TAVERN_DRAWERS} from './tavern-page-roots.mjs';
import {controlTypes,normalizeControl} from './drawer-controls.mjs';
import {normalizeButtonIcons} from './send-icon-assets.mjs';

export const actions={save:'保存',edit:'编辑',delete:'删除',copy:'复制',add:'新增',import:'导入',export:'导出',refresh:'刷新',undo:'撤销',close:'关闭',pin:'固定',unpin:'取消固定'};
export const controls={range:controlTypes.range,check:controlTypes.check,radio:controlTypes.radio,
  foldArrows:{name:'折叠箭头',colors:{color:'箭头颜色'},sizes:{}}};
export function cleanControls(raw){
  const result={};
  if(!raw || typeof raw!=='object'||Array.isArray(raw))throw Error('通用控件无效');
  for(const [id,item] of Object.entries(raw)){
    if(!Object.hasOwn(controls,id))throw Error('未知通用控件');
    const {style,...fields}=item;
    const entry=normalizeControl(id,fields,controls[id]);
    if(style!==undefined){
      if(id!=='foldArrows'||style!=='plain')throw Error('折叠箭头样式无效');
      entry.style=style;
    }
    if(Object.keys(entry).length)result[id]=entry;
  }
  return Object.keys(result).length?result:null;
}
export function cleanOperations(raw){
  const {followEdit,...icons}=raw;
  const result=normalizeButtonIcons(icons,actions,'通用操作图标无效');
  if(followEdit!==undefined && typeof followEdit!=='boolean')throw Error('消息编辑图标选项无效');
  if(followEdit && result.buttons.edit)result.followEdit=true;
  return Object.keys(result.buttons).length?result:null;
}
// Build a view only. The user's per-role text, icons and offsets stay in the work.
export function messageLook({messageButtons:value,operationIcons:ops}){
  const ref=ops?.buttons?.edit;
  if(!ops?.followEdit||!ref)return value;
  const roles={...value?.roles},buttons={...value?.buttons},images={...value?.images};
  let key='sharedEdit';
  while(Object.hasOwn(images,key))key+='x';
  if(ref.kind==='image')images[key]=ops.images[ref.id];
  for(const role of value?.scope==='separate'?['ai','user']:['common']){
    roles[role]={...roles[role],edit:{...roles[role]?.edit,mode:'material'}};
    buttons[role+'-edit']=ref.kind==='image'?{kind:'image',id:key}:ref;
  }
  return {...value,roles,buttons,images};
}

export function themeScrollbarCss(scope,mode){
  if(!mode)return '';
  const targets=['#sheld > #chat',...TAVERN_DRAWERS.flatMap(root=>[root,root+' *'])];
  const selector=scope+' :is('+targets.join(',')+')';
  // Let the OS handle transient scrollbars. Never change overflow or gesture handling.
  if(mode==='show')return selector+'{scrollbar-width:auto!important}';
  return selector+'{scrollbar-width:none!important;scrollbar-gutter:auto!important}'+
    selector+'::-webkit-scrollbar{display:none!important;width:0!important;height:0!important}';
}
