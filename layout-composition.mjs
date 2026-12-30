import {editReasoningStyle} from './reasoning-style.mjs';
import {tonePatch} from './theme-base.mjs';
import {applyLibrary} from './layout-library.mjs';
import {layouts,composeLayout} from './preset-layouts.mjs';
import {detailValue} from './layout-fields.mjs';
import {editPageHeadContent} from './page-head-content.mjs';
import {AVATAR_AREA_HEIGHT} from './chat-avatar.mjs';
import {composeNativeHead} from './layout-native-head.mjs';
import {composeHeaders,loadBanner} from './layout-starters.mjs';
import {pageOptions,composePages} from './layout-navigation.mjs';
import {normalizeWork} from './work-model.mjs';
import {pageLabels} from './card-plans.mjs';
import {chatPlans} from './chat-plans.mjs';
import {typographyFonts,typographyPlans,typographyChanges} from './typography-layouts.mjs';
import {reshapeArt} from './send-art-model.mjs';

const bannerId='maiden-book-banner';
async function bookBanner(work,height,image){
  const art=work.cardArt??{layers:[],images:{}};
  const current=art.layers.find(layer=>layer.id===bannerId);
  if(!height){
    if(current?.asset!==bannerId||art.images[bannerId]?.image!==(image??await loadBanner()))return;
    const next=reshapeArt(art,layers=>layers.filter(layer=>layer.id!==bannerId),art.images,{area:'card'});
    if(next)work.cardArt=next;
    else delete work.cardArt;
    return;
  }
  if(current){
    if(current.kind==='image')current.imageSizing={...current.imageSizing,height,heightUnit:'px'};
    return;
  }
  image??=await loadBanner();
  const name='少女之书 · 顶部插画';
  const layer={id:bannerId,kind:'image',name,width:100,widthUnit:'percent',side:'left',vertical:'top',
    x:0,y:0,offsetUnit:'px',rotation:0,opacity:100,asset:bannerId,cover:false,scope:'both',
    imageSizing:{mode:'manual',fit:'cover',height,heightUnit:'px',lockRatio:false,ratio:3.69,driver:'width',focalX:50,focalY:50}};
  work.cardArt={...art,layers:[layer,...art.layers],images:{...art.images,[bannerId]:{name,image}}};
}
const bookCards={
 phone:{padding:8,gap:14,gutter:0,max:390,lane:390,area:123,photo:52,radius:26,banner:105},
 desktop:{padding:16,gap:18,gutter:8,max:740,lane:756,area:224,photo:88,radius:44,banner:196},
};
const cards = {
  book:bookCards.desktop,
  small:    {padding:12,gap:12,area:64,photo:52,radius:26,mode:'vertical',x:12,y:3},
  compact:  {padding:10,gap:6,area:48,photo:44,radius:22,mode:'row',x:12,y:9},
  portrait: {padding:16,gap:16,area:140,photo:172,ratio:'1.3333333333333333',radius:8,mode:'vertical',x:16,y:24},
  banner:   {padding:14,gap:18,area:240,mode:'row',below:true,x:0,y:10},
};
const permitted = {entry:layouts.entry.map((_,i)=>String(i)),baiGroup:layouts.baiGroup.map((_,i)=>String(i)),...Object.fromEntries(Object.entries(pageOptions).map(([key,[,,opts]])=>[key,opts.map(([id])=>id)])),footer:['classic','paper'],card:Object.keys(cards),type:typographyPlans.map(p=>p.id),face:Object.keys(typographyFonts),reasoning:['note','panel'],paging:['right','numbered','ends','dual'],input:['inline','stacked']};
const active = mode=>mode==='separate'?['ai','user']:['common'];
const omit = (value,keys)=>Object.fromEntries(Object.entries(value??{}).filter(([k])=>!keys.includes(k)));

// A scaled design owns its own editable settings. The unscaled settings are
// also needed when the author turns scaling off and restores the original.
function changeScope(field,change){
  const next={...field,mode:field?.mode??'common'};
  for(const key of active(next.mode))next[key]=change(next[key]??{});
  return next;
}
function footer(field,items){
  const roles={...field?.roles};
  for(const key of active(field?.scope)){
    const group={...roles[key]};
    for(const id of items){
      const old=group[id];
      if(old?.region==='avatar'||old&&['x','y','align'].some(k=>old[k]!==undefined))continue;
      group[id]={...old,region:'footer'};
    }
    roles[key]=group;
  }
  return {...field,roles};
}

async function cardLayout(work,spec,image){
  await bookBanner(work,spec.banner,image);
  if(spec.banner){
    work.chatWidth={...work.chatWidth,mode:'shared',max:spec.lane};
    work.cardLayout={...work.cardLayout,mode:'limit',max:spec.max,gutter:spec.gutter};
  }
  const scale=work.avatarScale;
  const scene=scale?.working??work;
  // Derive avatar scaling from the resulting content width. A phone design must
  // not be measured against a 740px desktop column.
  const max=work.cardLayout?.mode==='limit'?work.cardLayout.max??740:740;
  const gutter=work.cardLayout?.gutter??8;
  const lane=work.chatWidth?.mode==='shared'?(work.chatWidth.max??780)-2*gutter:max;
  const content=Math.max(144,Math.min(lane,max)-2*spec.padding);
  const ratio=scale?scale.width/content:1;
  const px=n=>Math.round(n*ratio*100)/100;
  const area=Math.max(AVATAR_AREA_HEIGHT[0],px(spec.below?Math.min(spec.area,content*.6):spec.area));
  if(area>AVATAR_AREA_HEIGHT[1]||spec.photo && px(spec.photo)<1)throw Error('当前头像缩放基准不适合这套布局，请先调整设计宽度。');
  scene.avatarArea=changeScope(scene.avatarArea,()=>area);
  scene.avatarPhoto=changeScope(scene.avatarPhoto,old=>{
    const style=omit(old,['display','widthUnit','widthPercent','widthPx','heightMode','height','ratio','scale','x','y','bottom','rotation']);
    if(spec.below)return {...style,display:'fill'};
    return {...style,widthUnit:'px',widthPx:px(spec.photo),heightMode:'ratio',ratio:spec.ratio??'1',
      ...spec.banner&&{bottom:true},radius:style.radius??spec.radius};
  });
  scene.metadata=changeScope(omit(scene.metadata,['widths']),group=>{
    if(spec.banner){
      const overlay=(prior,align,x,y)=>({...omit(prior,['widthMode','width','widthUnit']),region:'header',flow:'overlay',align,x:px(x),y:px(y)});
      return {layout:{mode:'free'},name:overlay(group.name,'left',8,spec.banner-spec.padding+4),
        time:overlay(group.time,'right',-4,spec.banner-spec.padding-23)};
    }
    const item=prior=>({...omit(prior,['widthMode','width','widthUnit']),
      region:'header',flow:'reserve',align:'left',x:px(spec.x),y:px(spec.y)});
    return {
      layout:{...omit(group.layout,['belowAvatar','maxWidth']),mode:spec.mode,...spec.below&&{belowAvatar:true}},
      name:item(group.name),time:item(group.time),
    };
  });
  work.cardLayout={mode:'limit',max:740,...work.cardLayout,gutter,padding:spec.padding,gap:spec.gap};
  work.bodyText={...work.bodyText,flow:'wide'};
}
function footerLayout(work,paper,device){
  work.cardLayout={...work.cardLayout,footerBar:paper?'paper':true};
  work.nativeStats=footer(work.nativeStats,['floor','tokens','time']);
  work.messageButtons=footer(work.messageButtons,['edit','more']);
  for(const role of active(work.messageButtons.scope)){
    const group=work.messageButtons.roles[role];
    if(paper)group.appearance={fontSize:device==='phone'?12:13,...group.appearance};
    for(const [key,text] of [['edit','Edit'],['more','More']]){
      const action=group[key];
      if(paper&&(!action.mode||action.mode==='native'))Object.assign(action,{mode:'text',text});
      if(!paper&&action.mode==='text'&&action.text===text){
        action.mode='native';
        delete action.text;
      }
    }
  }
}

// Paging owns only the navigation controls. It must never reposition the
// author's stats or message actions, even when applied to an existing card.
function arrangePaging(work,paging='ends'){
  if(paging!=='dual')work.swipeButtons=pageLabels(work.swipeButtons,'page');
  work.swipeGroup={...work.swipeGroup,arrangement:paging==='dual'?'compact':paging==='right'?'right':'ends',
    history:'none',region:'footer',gap:8,x:0,y:7};
  work.swipeCounter={...omit(work.swipeCounter,['x','y','align']),
    region:'group',hideSingle:true,latest:paging==='ends'?'hide':'show'};
}

function applySection(work,kind,id){
  const section=chatPlans[kind],plan=section.items.find(item=>item.id===id);
  const patch=section.changes(key=>work[key],plan);
  if(kind==='input'){
    // The standalone picker also supplies default typography. A layout does
    // not own those fields, even when the draft inherits the host defaults.
    patch.composer={...work.composer,minHeight:patch.composer.minHeight};
    const frame=patch.sendFrame;
    frame.radius??=id==='inline'?24:9;
    frame.borderWidth??=1;
    if(frame.width===undefined&&frame.leftGap===undefined&&frame.rightGap===undefined)
      frame.leftGap=frame.rightGap=12;
    Object.assign(work,patch);
    return;
  }
  const old=work.reasoningStyle;
  const {title,body}=patch.reasoningStyle;
  work.reasoningStyle={...old,
    title:{...omit(old?.title,['overlay','x','y','width']),...omit(title,['size','weight','fontSource','arrow'])},
    body:{...old?.body,...omit(body,['size','fontSource'])}};
}

function typography(work,plan,face){
  const sans=typographyFonts.sans,reading=typographyFonts[face];
  const font=(size,id=reading)=>({fontSource:'library',font:id,size});
  Object.assign(work,typographyChanges(key=>work[key],{...plan,face}));
  work.bodyText={...work.bodyText,...font(plan.body),lineHeight:plan.lineHeight,
    ...(!work.bodyText?.weightMode && work.bodyText?.weight===undefined ? {weightMode:'custom',weight:400}:{})};
  const stats=work.nativeStats??={};
  stats.roles??={};
  for(const role of active(stats.scope)){
    const columns=stats.roles[role]??={};
    for(const id of ['floor','tokens','time']){
      const item=columns[id]??={};
      item.appearance={...item.appearance,source:'custom',...font(plan.time,sans)};
    }
  }
  const scene=work.avatarScale?.working??work;
  scene.metadata=changeScope(scene.metadata,group=>({...group,
    name:{...group.name,...font(plan.name)},time:{...group.time,...font(plan.time,sans)}}));
  const old=work.reasoningStyle;
  work.reasoningStyle={...old,title:{...old?.title,...font(plan.thought)},body:{...old?.body,...font(plan.thought)}};
}

// Settings are JSON data. Property insertion order is not an edit, and
// stringifying entire embedded image collections would duplicate the payload.
function same(a,b){
  if(a===b)return true;
  if(!a || !b || typeof a!=='object' || typeof b!=='object' || Array.isArray(a)!==Array.isArray(b))return false;
  const keys=Object.keys(a);
  return keys.length===Object.keys(b).length && keys.every(key=>Object.hasOwn(b,key)&&same(a[key],b[key]));
}

const normalize=overrides=>normalizeWork({name:'快捷设计',overrides}).overrides;
// Only explicitly edited fonts override a typography plan. It may have changed
// the other fields since the grid was opened, including scale and type size.
function applyGridLettering(scene,source,touched){
  const metadata=structuredClone(scene.metadata??{mode:source.mode});
  for(const role of metadata.mode==='separate'?['ai','user']:['common']){
    for(const key of ['name','time']){
      const from=source[role]?.[key],current=metadata[role]?.[key];
      if(!from&&!current)continue;
      const item={...current};
      const ownsFont=touched?touched.includes(role+'.'+key):from?.fontSource;
      for(const property of ['weight','color',...ownsFont?['fontSource','font']:[]]){
        if(from?.[property]!==undefined)item[property]=from[property];
        else delete item[property];
      }
      (metadata[role]??={})[key]=item;
    }
  }
  scene.metadata=metadata;
}

export async function composeChatLayout(base={},choices={},edits={}){
  if(!choices || typeof choices!=='object'||Array.isArray(choices))throw Error('布局选择无效。');
  for(const [part,id] of Object.entries(choices)){
    if(!Object.hasOwn(permitted,part)||!permitted[part].includes(id))throw Error('未识别的布局选项：'+part);
  }
  const original=normalize(base);
  if(!Object.keys(choices).length&&!edits.baseTone&&!edits.messageGrid&&!edits.exitGrid&&!edits.nativeHead&&!edits.library)return {values:original,patch:{}};
  const work=structuredClone(original);
  applyLibrary(work,edits.library);
  if(edits.baseTone)Object.assign(work,tonePatch(work,edits.baseTone));
  if(choices.card)await cardLayout(work,choices.card==='book'&&edits.device==='phone'?bookCards.phone:cards[choices.card],edits.bookImage);
  if(choices.footer)footerLayout(work,choices.footer==='paper',edits.device);

  for(const kind of ['reasoning','input'])if(choices[kind])applySection(work,kind,choices[kind]);
  if(choices.bar){
    const next=chatPlans.bar.changes(key=>work[key],chatPlans.bar.items.find(p=>p.id===choices.bar)).topbarIsland;
    if(next)work.topbarIsland={...next,appearance:work.topbarIsland?.appearance??next.appearance};
    else delete work.topbarIsland;
  }
  composePages(work,choices);
  // Preserve appearance in existing teaching templates only.
  for(const id of ["entry","baiGroup"])if(choices[id])work.presetContent=composeLayout(work.presetContent??{},{[id]:layouts[id][Number(choices[id])][1]},false);
  await composeHeaders(work,choices,edits);
  composeNativeHead(work,edits.nativeHead);
  if(choices.type||choices.face){
    const plan=typographyPlans.find(p=>p.id===choices.type)??typographyPlans.find(p=>p.id==='standard');
    typography(work,plan,choices.face??'sans');
  }
  if(edits.exitGrid||choices.card||choices.footer){
    const grid=work.messageGrid;
    if(grid&&work.bodyPanel?.enabled){
      if(grid.bodyPaper)work.bodyPanel.bodyPaper=grid.bodyPaper;
      if(grid.paper!==1)work.bodyPanel.paper=grid.paper;
    }
    delete work.messageGrid;
  }
  if(edits.messageGrid) {
    work.messageGrid=edits.messageGrid;
    if(edits.gridTitleRadiusChanged){
      const style=editReasoningStyle(work.reasoningStyle,'title','radius',undefined);
      if(style)work.reasoningStyle=style;
      else delete work.reasoningStyle;
    }
    if(edits.gridPhoto)work.avatarPhoto=edits.gridPhoto;
    if(edits.gridLettering)applyGridLettering(work.avatarScale?.working??work,edits.gridLettering,edits.gridFonts);
    if(edits.gridFontRefs)work.fontRefs={...work.fontRefs,...edits.gridFontRefs};
    if(edits.gridWallpaper)work.chatWallpaper=edits.gridWallpaper;
  }
  if(choices.paging){
    if(work.messageGrid)work.messageGrid={...work.messageGrid,paging:choices.paging};
    else arrangePaging(work,choices.paging);
  }
  return diffLayout(original,work);
}
function diffLayout(original,work){
  const values=normalize(work),patch={};
  for(const key of new Set([...Object.keys(original),...Object.keys(values)])){
    if(!same(values[key],original[key]))patch[key]=values[key]??null;
  }
  return {patch,values};
}


// Sizes are explicit edits on top of the chosen templates, not a second draft.
// Reapply only the touched keys so changing pages doesn't reset adjacent fields.
export function withSizes(original,template,edits){
  if(!edits.size)return template;
  const work={...template.values};
  function set(source,key,value){
    const next={...source};
    if(value===undefined)delete next[key];else next[key]=value;
    return next;
  }
  for(const [path,value] of edits){
    const [kind,key,field]=path.split('/');
    if(kind==='detail'){detailValue(work,key,field,value);continue}
    if(kind==='head'){
      const previous=work.pageHeadContent?.pages?.[key];
      if(!previous)continue;
      const geometry=set(previous.geometry,field,value);
      if(field==='height'&&geometry.mode===undefined&&value!==undefined)geometry.mode='fixed';
      const content=editPageHeadContent(work.pageHeadContent,key,'geometry',geometry);
      if(content)work.pageHeadContent=content;else delete work.pageHeadContent;
    }else if(kind==='chat'){
      const id=key.startsWith('chat')?'chatWidth':'cardLayout';
      const name=key.endsWith('Mode')?'mode':key==='chatMax'?'max':key;
      const next=set(work[id],name,value);
      if(id==='chatWidth'&&next.mode==='native'&&next.max===undefined)delete work[id];
      else work[id]=next;
    }else{
      const scale=work.avatarScale;
      const scene=scale?{...scale.working}:work;
      const id=kind==='area'?'avatarArea':'avatarPhoto';
      const settings={mode:'common',...scene[id]};
      scene[id]=set(settings,key,field?set(settings[key],field,value):value);
      if(scale)work.avatarScale={...scale,working:scene};
    }
  }
  return diffLayout(original,work);
}
