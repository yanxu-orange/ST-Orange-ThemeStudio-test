// A creation preference only. Never reclassify existing assets when it changes.
const key='huijing.materials.defaultScope.v1';
const names={shared:'两边共用',theme:'仅美化工坊',status:'仅状态栏工坊'};
export const scopeOptions=Object.entries(names).map(([id,name])=>'<option value="'+id+'">'+name+'</option>').join('');
export function visibleIn(entry,workshop){
  const scope=entry?.workshopScope??'shared';
  return scope==='shared'||(Object.hasOwn(names,scope)&&scope===workshop);
}
export function defaultScope(){
  try{
    const saved=globalThis.localStorage.getItem(key);
    if(Object.hasOwn(names,saved))return saved;
  }catch{}
  return 'shared';
}
export function bindScopePreference(select){
  if(!select)return;
  select.innerHTML=scopeOptions;
  select.value=defaultScope();
  select.onchange=()=>{
    if(!Object.hasOwn(names,select.value))return;
    try{
      globalThis.localStorage.setItem(key,select.value);
      for(const node of select.getRootNode().querySelectorAll('[data-material-scope-preference]'))node.value=select.value;
      select.setCustomValidity('');
    }catch{
      select.value=defaultScope();
      select.setCustomValidity('浏览器未允许保存设置。');
      select.reportValidity();
    }
  };
}
