import {replaceTopIcon,TOPBAR_ICONS,topIconObjectId} from './topbar-icons.mjs';
import {prepareImageUpload} from './image-processing.mjs';

const files={
  presets:'ai-config-button',connection:'sys-settings-button',formatting:'advanced-formatting-button',
  worldbook:'wi-sp-button',settings:'user-settings-button',backgrounds:'backgrounds-button',
  extensions:'extensions-settings-button',personas:'persona-management-button',characters:'rightnavholder',
};
function material(page){
  const file='topbar-'+files[page]+'.png';
  const url=new URL('./materials/builtin-works/images/reading/flat/'+file,import.meta.url).href;
  return {kind:'image',id:'maiden-icon-'+page,name:'少女之书 · '+TOPBAR_ICONS[page],file,url,image:url};
}
async function load(item,valid){
  const response=await fetch(item.url,{credentials:'same-origin',redirect:'error'});
  if(!response.ok)throw Error('图标加载失败，请重试。');
  const blob=await response.blob();
  const asset=await prepareImageUpload(new File([blob],item.file,{type:blob.type}),{valid});
  return asset&&{kind:'image',image:asset.image,name:item.name};
}

export async function iconSet(){
  let icons;
  for(const key of Object.keys(files))icons=replaceTopIcon(icons,key,await load(material(key),()=>true));
  return icons;
}

// Only the practice draft receives the completed set. Never replace assigned slots.
export async function completeIcons(draft,active,validate,read=load){
  const before=draft.get('topIcons');
  const valid=()=>active()&&draft.get('topIcons')===before;
  if(!valid()||!before?.buttons.presets)return false;
  const missing=Object.keys(files).filter(key=>!before.buttons[key]);
  if(!missing.length)return true;
  const images=await Promise.all(missing.map(key=>read(material(key),valid)));
  if(!valid()||!images.every(Boolean))return false;
  const next=missing.reduce((value,key,i)=>replaceTopIcon(value,key,images[i]),before);
  validate('topIcons',next);
  draft.commit('topIcons',next);
  return true;
}

export function maidenIconLesson({draft,find,selected,assets,iconTarget,mode,choose,validate,refresh}){
  const id=topIconObjectId('presets');
  const example=material('presets');
  const manual=()=>draft.get('topIcons')?.buttons.presets;
  const instruction=()=>{
    if(assets.active)return [find('[data-material-id="'+example.id+'"]'),'选「少女之书 · 预设」。'];
    if(selected()!==id){
      return [iconTarget(),'点预览顶栏最左侧的「预设」图标，打开它的属性。'];
    }
    if(mode.value!=='replace')return [mode,'把「图标」改为「自定义图标」。'];
    return [choose,'点「从素材库选择」。'];
  };
  const chosen=()=>!!manual()&&!assets.active;
  return {
    title:'更换预设图标',practiceImage:example,
    copy:()=>chosen()?'顶栏的预设图标已更换。':instruction()[1],
    target:()=>chosen()?null:instruction()[0],
    canProceed:chosen,leave:()=>assets.closeTarget(id),
    async action(active){
      if(!chosen())throw Error('请先换好预设图标。');
      if(!await completeIcons(draft,active,validate))throw Error('图标有变化，请重试。');
      refresh();
    }
  };
}
