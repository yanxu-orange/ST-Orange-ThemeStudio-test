import {normalizeWork} from './work-model.mjs';
import {landscape} from './page-title-layouts.mjs';
import {blobToDataUrl} from './image-processing.mjs';
import {avatarDecorReferences,updateAvatarDecor} from './avatar-decor.mjs';

export const cardPlans=[
  {id:'native',label:'酒馆原生',description:'恢复酒馆的头像、正文和操作布局。'},
  {id:'compact',label:'插画与小圆头像',description:'头像叠在插画下沿，点花朵展开思维链。'},
  {id:'banner',label:'平铺大头像',description:'头像铺满上方，名字和时间排在图下。'},
  {id:'portrait',label:'矩形头像',description:'头像在左，名字与时间在右，正文通栏。'}
];

// Desktop measurements from 绘境 2.0 at 740px. Text sizes are CSS pixels.
// Each row describes the original content rectangle, not a complete theme.
const serif={fontSource:'library',font:'source-han-serif-cn'};
const layouts={
  compact:{padding:16,gap:18,height:254,photo:{widthPx:88,height:88,x:2,radius:44,bottom:true},
    name:[104,183,24,700],time:[127,222,15,600],body:[18,1.5,4,17,48,34]},
  banner:{padding:16,gap:20,height:419,photo:{display:'fill'},name:[0,0,30,700],time:[0,0,17,600],
    body:[19,1.7,5,20,24,24]},
  portrait:{padding:18,gap:16,height:180,photo:{widthPx:232,height:146,x:5,y:3,radius:6},
    name:[302,23,20,600],time:[302,55,12],body:[17,1.85,12,0,10,10]}
};
const sampleId='layout-landscape',flowerId='layout-flower';
const common=value=>({mode:'common',common:value});
const omit=(source,keys)=>Object.fromEntries(Object.entries(source??{}).filter(([key])=>!keys.includes(key)));
async function examples(){
  const response=await fetch(new URL('./materials/builtin-works/images/reading/desktop-portrait/reasoning-flower.png',import.meta.url));
  if(!response.ok)throw Error('花朵入口加载失败。');
  return {banner:landscape(document),flower:{name:'花朵入口',image:await blobToDataUrl(await response.blob())}};
}

function illustration(scene,banner){
  const art=scene?.art??[];
  const kept=art.filter(layer=>layer.id!==sampleId||layer.asset!==sampleId);
  if(banner&&!kept.some(layer=>layer.kind==='image'&&layer.widthUnit==='percent'&&layer.width>=80)){
    kept.unshift({id:sampleId,asset:sampleId,name:'顶部插画',kind:'image',scope:'both',side:'left',vertical:'top',
      x:0,y:0,width:100,widthUnit:'percent',offsetUnit:'px',rotation:0,opacity:100,cover:false,
      imageSizing:{mode:'manual',fit:'cover',height:184,heightUnit:'px',lockRatio:false,ratio:960/180,driver:'width',focalX:50,focalY:50}});
  }
  return updateAvatarDecor(scene,'art',kept,true);
}
function identity(plan,prior){
  const {photo,name,time}=layouts[plan.id];
  // The new name line begins immediately after the portrait's occupied width.
  const lane=(photo.widthPx??0)+(photo.x??0);
  function text(key,[x,y,size,weight]){
    const old=prior?.[key];
    return {region:'header',flow:'overlay',align:'left',x:x-lane,y,size,...weight&&{weight},
      ...plan.id!=='portrait'&&serif,...old?.color&&{color:old.color},...old?.prefix&&{prefix:old.prefix}};
  }
  return {layout:plan.id==='banner'?{mode:'row',belowAvatar:true}:{mode:plan.id==='portrait'?'vertical':'free'},
    name:text('name',name),time:text('time',time)};
}

function placeInFooter(settings,keys,size){
  const roles={...settings?.roles};
  for(const role of settings?.scope==='separate'?['ai','user']:['common']){
    const group={...roles[role]};
    for(const key of keys){
      const item=omit(group[key],['x','y','align']);
      if(size)item.appearance={...item.appearance,source:'custom',size};
      if(size===11&&key!=='floor'&&!item.prefix)item.prefix={text:key==='tokens'?'Token':'生成',gap:4};
      if(!size&&!item.mode&&!item.text)Object.assign(item,{mode:'text',text:key==='edit'?'编辑':'更多'});
      group[key]={...item,region:'footer'};
    }
    roles[role]=group;
  }
  return {...settings,roles};
}

export async function loadCard(plan,source={},assets=examples){
  const spec=layouts[plan.id],compact=plan.id==='compact';
  const sample=compact?await assets():{};
  const scale=source.avatarScale;
  const scene=illustration(scale?.working.avatarDecor??source.avatarDecor,sample.banner);
  const patch=source.messageGrid?{messageGrid:null}:{};
  const priorPhotos=scale?.working.avatarPhoto??source.avatarPhoto;
  function photos(geometry){
    const apply=old=>({...geometry,framing:{x:50,y:plan.id==='banner'?22:14,...old?.framing}});
    return priorPhotos?.mode==='separate'?{mode:'separate',ai:apply(priorPhotos.ai),user:apply(priorPhotos.user)}:common(apply(priorPhotos?.common));
  }
  if(spec){
    const {photo,padding,height,gap,body:[size,lineHeight,paragraphGap,inset,paddingLeft,paddingRight]}=spec;
    patch.cardLayout={mode:'limit',max:740,padding,gap,gutter:8,footerBar:plan.id==='portrait'?'split':plan.id==='banner'?'outline':true};
    patch.bodyText={...omit(source.bodyText,['font','fontSource']),...serif,size,lineHeight,paragraphGap,inset,paddingLeft,paddingRight,
      indent:true,flow:'wide'};
    patch.avatarArea=common(height);
    patch.avatarPhoto=photos({...photo.widthPx&&{widthUnit:'px',heightMode:'fixed'},...photo});
    const prior=scale?.working.metadata??source.metadata;
    patch.metadata=prior?.mode==='separate'?{mode:'separate',ai:identity(plan,prior.ai),user:identity(plan,prior.user)}:common(identity(plan,prior?.common));
    const working={avatarArea:patch.avatarArea,avatarPhoto:patch.avatarPhoto,metadata:patch.metadata,...scene&&{avatarDecor:scene}};
    patch.avatarScale={width:740-2*padding,textScale:plan.id==='banner'?'fixed':'follow',working,bases:{}};
    patch.nativeStats=placeInFooter(source.nativeStats,['floor','tokens','time'],plan.id==='portrait'?11:12);
    patch.messageButtons=placeInFooter(source.messageButtons??{buttons:{},images:{}},['edit','more']);
    patch.swipeGroup={...source.swipeGroup,arrangement:'compact',region:'footer',gap:8,size:12,history:'none',x:0,y:plan.id==='banner'?10:4};
    patch.swipeButtons=pageLabels(source.swipeButtons);
    patch.swipeCounter={...source.swipeCounter,region:'group',hideSingle:true,italic:false,appearance:{...source.swipeCounter?.appearance,source:'custom',size:12,weight:'500'}};
  }else{
    for(const k of ['cardLayout','avatarArea','avatarPhoto','metadata','avatarScale','nativeStats','messageButtons','swipeGroup','swipeButtons','swipeCounter'])patch[k]=null;
    if(source.avatarMaskAssets)patch.avatarPhoto=photos({});
    const body=omit(source.bodyText,['flow','size','lineHeight','paragraphGap','inset','paddingLeft','paddingRight','indent','fontSource','font']);
    patch.bodyText=Object.keys(body).length?body:null;
  }
  patch.avatarDecor=scene;
  const refs=avatarDecorReferences(scene,patch.avatarScale);
  patch.avatarDecorAssets=refs.size?{images:Object.fromEntries([...refs].map(id=>[id,id===sampleId?sample.banner:source.avatarDecorAssets?.images[id]]))}:null;
  const current=source.reasoningStyle??{};
  const oldFlower=current.title?.background?.asset===flowerId;
  const title=oldFlower?omit(current.title,['overlay','background','arrow','content']):{...current.title};
  const body={...current.body};
  if(spec){
    Object.assign(title,{size:14,...serif});
    Object.assign(body,{size:15,...serif});
  }
  if(compact&&!title.background?.asset){
    Object.assign(title,{content:'查看思维',arrow:false,overlay:{mode:'avatar',center:46.474,rise:27,size:48.7,minWidth:500},
      background:{mode:'image',asset:flowerId,fit:'contain',opacity:78}});
  }
  const images=title.background?.asset===flowerId?{[flowerId]:sample.flower}:oldFlower?undefined:current.images;
  if(!spec){
    for(const item of [title,body]){
      delete item.size;
      delete item.font;
      delete item.fontSource;
    }
  }
  patch.reasoningStyle=Object.keys(title).length||Object.keys(body).length?{title,body,...images&&{images}}:null;
  return patch;
}

export function baseCard(source){
  const photo=source.avatarScale?.working?.avatarPhoto??source.avatarPhoto;
  const id=photo?.common?.display==='fill'?'banner':photo?.common?.widthPx===88?'compact':photo?.common?.height===146?'portrait':'native';
  return cardPlans.find(p=>p.id===id);
}
// A card is portable without the rest of the conversation or any page settings.
const parts=['messageGrid','reasoning','reasoningStyle','reasoningActions','reasoningArt','body','cardLayout','cardAppearance','bodyText','bodyPanel','avatarArea','avatarPhoto','avatarScale','avatarDecor','avatarDecorAssets','avatarMaskAssets','metadata','nativeStats','messageButtons','swipeGroup','swipeButtons','swipeCounter','cardArt','footerArt','footerText'];
export function cardSnapshot(source){
  const overrides=Object.fromEntries([...parts,'fontRefs'].filter(k=>source[k]!=null).map(k=>[k,source[k]]));
  return normalizeWork({name:'消息卡片',overrides}).overrides;
}
export function restoreCard(get,source){
  const saved=cardSnapshot(source);
  return {...Object.fromEntries(parts.map(k=>[k,saved[k]??null])),fontRefs:{...get('fontRefs'),...saved.fontRefs}};
}

const captions={card:['‹ 上一版','下一版 ›'],page:['‹ 上一页','下一页 ›']};
export function pageLabels(buttons,layout='card'){
  const style={...buttons?.style};
  for(const [index,side] of ['left','right'].entries()){
    const old=style[side];
    if(!old?.mode||old.mode==='native')
      style[side]={...old,mode:'text',text:captions[layout][index],styleSource:'custom',fontSize:layout==='card'?12:13,weight:'500'};
  }
  return {...buttons,style};
}
