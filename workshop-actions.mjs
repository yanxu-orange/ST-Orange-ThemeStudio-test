// Both web workshops and the packaged theme editor use the same action vocabulary.
export const sections = Object.freeze({
  works:'作品（存在浏览器）', files:'工程（下载到设备）', output:'酒馆成品', tools:'工作台'
});
export const importWarning='导入会替换当前草稿，作品库中已保存的作品会保留。';

function present(dialog, fallback){
  dialog.returnValue=fallback;
  return new Promise(resolve=>{
    dialog.addEventListener('close',()=>resolve(dialog.returnValue),{once:true});
    dialog.showModal();
  });
}

export function bindWorkName(dialog){
  dialog.classList.add('hj-work-dialog');
  const form=dialog.querySelector('form'),field=form.querySelector('input');
  form.method='dialog';
  form.querySelector('[type=submit]').value='save';
  form.querySelector('[type=button]').onclick=()=>dialog.close('cancel');
  field.oninput=()=>field.setCustomValidity(field.value.trim()?'':'请输入作品名称。');
  return async function nameForSave({name,copy,existing,untitled,heading}){
    if(dialog.open)return null;
    if(!heading && !copy && (existing || !untitled))return name;
    dialog.querySelector('h2').textContent=heading||(copy?'另存为新作品':'保存到作品库');
    const suffix=copy?' 副本':'';
    const prefix=name.slice(0,field.maxLength-suffix.length).replace(/[\uD800-\uDBFF]$/,'');
    field.value=prefix+suffix;
    field.setCustomValidity('');
    const result=present(dialog,'cancel');
    field.select();
    return await result==='save' ? field.value.trim()||null : null;
  };
}

export function confirmReplacement(dialog,message=importWarning,label='放弃修改并导入'){
  if(dialog.open)return Promise.resolve(false);
  dialog.querySelector('p').textContent=message;
  dialog.querySelector('[value=discard]').textContent=label;
  return present(dialog,'stay').then(choice=>choice==='discard');
}

export const actionStyles=`
.hj-work-dialog[open]{
  box-sizing:border-box;width:min(400px,calc(100vw - 32px));max-width:calc(100vw - 32px);
  padding:20px;border-radius:12px;border:1px solid var(--wb-line,var(--rule,#dcdff0));
  background:var(--wb-surface,white);color:var(--wb-ink,var(--ink,#30344d));box-shadow:0 12px 48px #17234a24;
  font:14px/1.55 system-ui,sans-serif;
}
.hj-work-dialog::backdrop{background:#20254455}
.hj-work-dialog[open] form{display:grid;gap:16px;margin:0}
.hj-work-dialog[open] form h2{font-size:18px;font-weight:650;margin:0;color:inherit}
.hj-work-dialog[open] form p{margin:0;line-height:1.75}
.hj-work-dialog[open] form label{display:grid;grid-template-columns:minmax(0,1fr);gap:6px;margin:0}
.hj-work-dialog[open] form input{box-sizing:border-box;min-width:0;width:100%;min-height:42px;padding:7px 10px;font-size:16px;border:1px solid var(--wb-line,var(--rule,#dcdff0));border-radius:7px}
.hj-work-dialog[open] form input:focus{outline:2px solid var(--blue,var(--wb-focus,#586eac));outline-offset:1px}
.hj-work-dialog[open] form>div{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin:0;padding:0}
.hj-work-dialog[open] form button{min-height:40px;padding:5px 14px;font-size:14px;border-radius:7px}
.hj-work-dialog[open] form [value=save]{background:var(--blue,var(--tone,#6752a2));color:white;border-color:transparent}
.hj-work-dialog[open] form [value=discard]{color:#963446;background:#fff3f4;border-color:#edc5ca}
@media(max-width:740px){
 .hj-work-dialog[open] form button{min-height:44px;flex:auto;padding-inline:8px}
}
@media(min-width:980px) and (max-width:1250px){
 .workbench[data-studio-tools]:not([data-workbench-mobile]) .bar:has(.workshop-switch){
   gap:6px;padding-inline:8px;
   & .brand{gap:4px}
   & .brand strong{font-size:16px}
   & .brand img,& .brand::after{width:32px}
   & :is(.workbench-tools,.workbench-library-tools,.workbench-bar-secondary,.workbench-bar-write){gap:5px}
   & .workbench-bar-write{padding-left:5px}
   & :is(button,.workshop-help):not(.hj-project-menu button){font-size:12px;padding-inline:6px;min-height:32px}
 }
}
@media(min-width:980px){
 body[data-butterfly-pc-canvas]>header #saveBrowserDraft,.workbench .bar [data-save]{min-width:46px}
 body[data-butterfly-pc-canvas]>header #export,.workbench .bar [data-export-theme]{min-width:98px}

}
@media(min-width:741px){
 :is(#statusFileActions,#pc-workbench-files).hj-project-menu{
   min-width:190px;padding:7px;gap:4px;max-height:calc(100dvh - 72px);overflow:auto;
 }
 .hj-project-menu .desk-file-heading{font-size:12px;font-weight:600;color:var(--wb-muted,#53678a);padding:6px 9px 2px}
 .hj-project-menu button+.desk-file-heading{border-top:1px solid var(--desk-stroke,var(--rule,#dfe7f5));margin-top:4px;padding-top:12px}
 :is(#statusFileActions,#pc-workbench-files).hj-project-menu>button{
   font-size:13px;min-height:34px;padding:5px 9px;border:0;text-align:left;justify-content:flex-start;background:transparent;box-shadow:none
 }
 :is(#statusFileActions,#pc-workbench-files).hj-project-menu>button:is(:hover,:focus-visible):enabled{background:var(--wb-hover,var(--soft,#edf3ff))}
}
`;
