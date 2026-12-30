import {controls,actions,cleanControls,cleanOperations} from './common-tools.mjs';
import {controlFields} from './drawer-control-fields.mjs';
import {createPagePanelEditor} from './page-surfaces-editor.mjs';
import {replaceButtonIcon,BUILTIN_ICONS} from './send-icon-assets.mjs';
const options=group=>Object.entries(group).map(([id,v])=>`<option value="${id}">${v.name??v}</option>`).join('');
export const commonToolsMarkup=`
<div class="composer-fields" data-theme-scrollbars hidden>
<label class="field">聊天区与功能页<select data-theme-scrollbar-mode>
<option value="">沿用原设置</option><option value="show">显示</option><option value="hide">隐藏</option>
</select></label>
<p class="subtle" data-scrollbar-preview-note hidden>工作台已隐藏预览滚动条，不影响主题导出。</p>
</div>
<div class="composer-fields" data-common-controls hidden>

${Object.entries(controls).map(([id,spec])=>`<div data-common-item="${id}" hidden>
${id==='foldArrows'?'<label class="field">箭头样式<select data-common-fold><option value="">沿用酒馆</option><option value="plain">只显示箭头</option></select></label>':''}
${controlFields(spec)}<p role="status" data-page-panel-status></p></div>`).join('')}
<button type="button" data-common-reset class="group-reset" aria-label="重置当前控件" title="重置当前控件">↺</button>
</div>
<div class="composer-fields" data-operation-icons hidden>
<fieldset><legend>整体风格</legend>
  <label class="field">图标风格<select data-shared-button-value="toolIcons">
  <option value="">酒馆原样</option><option value="outline">统一细线</option></select></label>
  <p class="subtle">适用于功能页和首页的「最近的聊天」。信息和钥匙图标仅跟随整体风格。</p>
</fieldset>
<fieldset><legend>按操作替换<button type="button" data-operation-clear class="group-reset" aria-label="重置当前图标" title="重置当前图标" hidden>↺</button></legend>
  <label class="field">操作<select data-operation-key>${options(actions)}</select></label>
  <div class="field"><span>图标<img alt="" width="32" height="32" style="object-fit:contain;vertical-align:middle" data-operation-sample hidden></span>
  <button type="button" data-operation-pick>选择图标</button></div>
  <label class="field" data-operation-follow-row hidden>同时替换消息卡片的编辑图标<input type="checkbox" role="switch" data-operation-follow></label>
  <p class="subtle">单项替换优先，重置后沿用整体风格。</p>
</fieldset>
</div>`;
export function installCommonTools(shadow,{get,write,choose}){
 const find=s=>shadow.querySelector(s),style=find('[data-shared-button-value=toolIcons]'),action=find('[data-operation-key]');
 const scroll=find('[data-theme-scrollbar-mode]');
 scroll.onchange=()=>write('themeScrollbars',scroll.value||null);
 const follow=find('[data-operation-follow]'),fold=find('[data-common-fold]');
 let live=false,kind='';
 function edit(id,key,v,tracking=false){
   if(!live || id!==kind)return '';
   const data={...get('commonControls')},item={...data[id]};
   if(!key)delete data[id];
   else {if(v===undefined)delete item[key];else item[key]=v;data[id]=item;}
   try{write('commonControls',cleanControls(data),tracking);return ''}catch(e){return e.message}
 }
 const panes=Object.keys(controls).map(id=>{
   const pane=find('[data-common-item='+id+']');
   return {id,pane,editor:createPagePanelEditor(shadow,pane,(...args)=>edit(id,...args))};
 });
 const reset=find('[data-common-reset]'),pick=find('[data-operation-pick]'),clear=find('[data-operation-clear]');
 function sync(){
   const data=get('commonControls'),ops=get('operationIcons'),ref=ops?.buttons[action.value];
   for(const {id,pane,editor} of panes){
     pane.hidden=id!==kind;
     if(!pane.hidden)editor.present(data?.[id],live,false,false);
   }
   fold.value=data?.foldArrows?.style??'';
   reset.disabled=!live||!data?.[kind];
   clear.hidden=!ref;
   clear.disabled=!live||!ref;
   pick.disabled=fold.disabled=follow.disabled=!live;
   pick.textContent=ref?'更换图标':'选择图标';
   const img=find('[data-operation-sample]');
   img.hidden=!ref;
   if(ref)img.src=ref.kind==='icon'?BUILTIN_ICONS[ref.id].url:ops.images[ref.id].image;
   else img.removeAttribute('src');
   follow.checked=!!ops?.followEdit;
   find('[data-operation-follow-row]').hidden=action.value!=='edit'||!ref;
 }
 function replace(id,asset){
   const old=get('operationIcons');
   const next=replaceButtonIcon(old,id,asset,cleanOperations);
   if(next?.buttons.edit&&old?.followEdit)next.followEdit=true;
   write('operationIcons',next);
 }
 reset.onclick=()=>edit(kind);
 fold.onchange=()=>edit('foldArrows','style',fold.value||undefined);
 action.onchange=sync;
 style.onchange=()=>{
   const next={...get('sharedButtons')};
   if(style.value)next.toolIcons=style.value;else delete next.toolIcons;
   write('sharedButtons',Object.keys(next).length?next:null);
 };
 pick.onclick=()=>choose(action.value,pick,actions[action.value]);
 clear.onclick=()=>replace(action.value,null);
 follow.onchange=()=>write('operationIcons',cleanOperations({...get('operationIcons'),followEdit:follow.checked}));
 return {replace,present(section,editable){
   find('[data-theme-scrollbars]').hidden=section!=='themeScrollbars';
   if(section==='themeScrollbars'){
     scroll.disabled=!editable;
     scroll.value=get('themeScrollbars')??'';
     find('[data-scrollbar-preview-note]').hidden=scroll.value==='hide'||!find('.workbench').hasAttribute('data-workbench-hide-scrollbars');
   }
   kind=Object.hasOwn(controls,section)?section:'';
   find('[data-common-controls]').hidden=!kind;
   find('[data-operation-icons]').hidden=section!=='operationIcons';
   live=editable;
   if(section==='operationIcons'){
     style.value=get('sharedButtons')?.toolIcons??'';
     style.disabled=!live;
   }
   if(kind||section==='operationIcons')sync();
 }};
}
