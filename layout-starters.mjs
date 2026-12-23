import {editPageHeadContent,replacePageHeadImage} from './page-head-content.mjs';
import {togglePaperLayers} from './paper-heading.mjs';
import {blobToDataUrl} from './image-processing.mjs';
import {replacementNotes} from './header-tools.mjs';

export const headings={home:'我的酒馆',presets:'预设',settings:'用户设置',worldbook:'世界书',extensions:'扩展程序',connection:'API 连接',personas:'用户人设',formatting:'回复格式',backgrounds:'背景'};
export const headingOptions=Object.fromEntries(Object.keys(headings).map(page=>['heading-'+page,[
 '顶部装饰',replacementNotes[page],[
  ['blank','预留空白','保留装饰空间'],['native','酒馆原标题','收起自定义标题与主图'],
  ['new','文字标题','用居中文字替换原标题'],
  ['image','图片标题','用主图替换原标题'],
  ['paper','图文标题','纸张底图、中英文标题和短线'],
  ['banner','头图与原标题','把主图放在原标题上方']
 ]
]]));
headingOptions['heading-characters']=['角色顶部','保留收藏栏与角色信息',headingOptions['heading-home'][2]];
export const presetSubtitle='CHAT MODEL PRESETS';
headingOptions['heading-home']=['页头','版本号与操作按钮保留在同一行。',[
 ['blank','预留空白','保留装饰空间'],['native','简洁版头','仅显示版本与操作按钮'],
 ['new','文字版头','居中标题，下方显示版本'],
 ['image','插图版头','选择横幅图片，版本放在图下']
]];
let paperImage;
export async function loadBanner(){
 if(!paperImage){
  const response=await fetch(new URL('./materials/builtin-works/images/reading/desktop-portrait/banner.png',import.meta.url));
  if(!response.ok)throw Error('内置花猫图加载失败。');
  paperImage=await blobToDataUrl(await response.blob());
 }
 return paperImage;
}
export async function composeHeaders(work,choices,edits){
 for(const [page,label] of Object.entries({...headings,characters:'角色'})){
  const mode=choices['heading-'+page];
  if(!mode)continue;
  let content=work.pageHeadContent;
  const prev=content?.pages[page],draft=edits[page];
  const paper=mode==='paper';
  const image=paper||mode==='image'||mode==='banner';
  const change=(key,value)=>{content=editPageHeadContent(content,page,key,value)};
  if(page==='home'){
   if(mode!=='blank'&&mode!=='native'){
   const native=work.homeNative??={};
   if(!native.homeLogo&&mode!=='blank')native.homeLogo={...native.homeLogo,hidden:true};
   native.homeVersion={size:13,weight:500,...native.homeVersion,hidden:false};
   }
   if(prev?.title&&mode!=='new')change('title',{...prev.title,visible:false});
  }
  const nativeTitle=mode==='native'||mode==='blank';
  if(mode==='blank')change('geometry',{...prev?.geometry,mode:'fixed',height:prev?.geometry?.height??120,reserve:true});
  else if(prev?.geometry?.reserve){
   const {reserve,...rest}=prev.geometry;
   change('geometry',rest);
  }
  if(mode==='native'&&!prev)continue;
  if((mode==='native'||page==='characters'&&mode!=='new')&&prev?.title)change('title',{...prev.title,visible:false});
  const asset=draft?.asset??(image&&!prev?.image?{name:'花间小猫',image:await loadBanner()}:null);
  if(image&&asset)content=replacePageHeadImage(content,page,asset,asset.id?()=>asset.id:undefined);
  if(page!=='home'){
   const layers=togglePaperLayers(page,label,prev?.layers,paper);
   if(layers.length)change('layers',layers);
  }
  const picture=content?.pages[page]?.image;
  if(image&&!picture)throw Error('请为「'+label+'」选择一张图片。');
  if(picture)change('image',{...picture,visible:image});
  if(paper)change('geometry',{...content?.pages[page]?.geometry,mode:'fixed',height:Math.max(65,prev?.geometry?.height??0)});
  else if(image&&!prev?.geometry&&!prev?.layers?.length)change('geometry',{mode:'ratio'});
  if(draft?.fixedHeight&&mode!=='native')change('geometry',{...content?.pages[page]?.geometry,mode:'fixed',height:draft.fixedHeight});
  if(mode==='new'){
   const text=draft?.text??(prev?.title?.text||label);
   if(!text.trim())throw Error('请填写「'+label+'」的标题。');
   change('title',{align:'center',...prev?.title,text,visible:true});
  }
  if(page!=='home')change('titleDisplay',paper?'image':mode==='banner'||nativeTitle?'native':mode);
  work.pageHeadContent=content;
 }
}
