// Only the first conversion needs translation. Keep old fields in the work
// so exiting the grid restores the exact original instead of reverse mapping.
export function gridSeed(values){
 if(values.messageGrid)return gridWithAvatar(values);
 const scene=values.avatarScale?.working??values;
 function seed(role){
  const read=v=>v?.[v.mode==='separate'?role:'common'];
  const group=v=>v?.roles?.[v.scope==='separate'?role:'common']??{};
  const photo=read(scene.avatarPhoto),meta=read(scene.metadata),stats=group(values.nativeStats),buttons=group(values.messageButtons);
  const o={head:read(scene.avatarArea)??76,size:photo?.widthPx??48,percent:photo?.widthUnit==='percent'?photo.widthPercent??25:0,
   ax:photo?.x??0,ay:photo?.y??0,tail:values.cardLayout?.footerHeight??70,space:values.cardLayout?.gap??22};
  const fields=[stats.floor,stats.tokens,stats.time,buttons.edit,buttons.more,meta?.time,meta?.name,values.swipeGroup,values.swipeCounter,values.swipeGroup];
  o.off=fields.map(item=>['x','y'].map(k=>Math.min(1000,Math.max(-1000,item?.[k]??0))));
  const head=[6,5],foot=[];
  for(let i=0;i<5;i++){
   const item=fields[i];
   (item?.region==='avatar'||item&&!item.region&&!values.cardLayout?.footerBar?head:foot).push(i);
  }
  const cols=Math.max(3,foot.length),last=Array(cols).fill(null);
  last[0]=7;last[Math.floor(cols/2)]=8;last[cols-1]=9;
  const n=head.length>2?Math.ceil(head.length/2):1;
  o.g=[{r:2,c:n,a:Array.from({length:2*n},(_,i)=>head[i]??null)},
   {r:foot.length?2:1,c:cols,a:foot.length?[...Array.from({length:cols},(_,i)=>foot[i]??null),...last]:last}];
  return o;
 }
 const ai=seed('ai'),user=seed('user');
 const diff=Object.fromEntries(Object.entries(user).filter(([k,v])=>JSON.stringify(ai[k])!==JSON.stringify(v)));
 if(Object.keys(diff).length)ai.user=diff;
 if(values.bodyPanel?.bodyPaper)ai.bodyPaper=values.bodyPanel.bodyPaper;
 if(values.bodyPanel?.paper!==undefined)ai.paper=values.bodyPanel.paper;
 return ai;
}

// Read explicit inspector overrides without changing the saved fallback on cancel.
export function gridWithAvatar({messageGrid:grid,avatarPhoto,avatarArea,avatarScale}){
 if(!grid||avatarScale||(!avatarPhoto&&!avatarArea))return grid;
 function geometry(role){
  const g=role==='ai'?grid:{...grid,...grid.user};
  const read=group=>group?.[group.mode==='separate'?role:'common'];
  const p=read(avatarPhoto)??{};
  const percent=p.widthUnit==='percent'?p.widthPercent??25:p.widthPx!=null||p.widthUnit==='px'?0:g.percent;
  return {head:read(avatarArea)??g.head,size:p.widthPx??g.size,percent,ax:p.x??g.ax,ay:p.y??g.ay};
 }
 const ai=geometry('ai'),user=geometry('user'),result={...grid,user:{...grid.user}};
 for(const key of Object.keys(ai)){
  if(ai[key]!==undefined)result[key]=ai[key];
  if((user[key]??0)!==(ai[key]??0))result.user[key]=user[key]??0;
  else delete result.user[key];
 }
 if(!Object.keys(result.user).length)delete result.user;
 return result;
}

// A shared quick edit updates the AI value only when the inspector split the roles.
export function avatarGridPatch(values,initial,grid,resetPosition=false){
 if(values.avatarScale)return {};
 const patch={};
 const photo=values.avatarPhoto,area=values.avatarArea;
 if(photo&&(initial.size!==grid.size||(initial.percent??0)!==(grid.percent??0))){
  const role=photo.mode==='separate'?'ai':'common';
  const width=grid.percent?{widthUnit:'percent',widthPercent:grid.percent}:{widthUnit:'px',widthPx:grid.size};
  patch.avatarPhoto={...photo,[role]:{...photo[role],...width}};
 }
 if(resetPosition&&photo){
  const next={...(patch.avatarPhoto??photo)};
  for(const key of photo.mode==='separate'?['ai','user']:['common']){
   if(!next[key])continue;
   const {x,y,bottom,...appearance}=next[key];
   next[key]=appearance;
  }
  patch.avatarPhoto=next;
 }
 if(area&&initial.head!==grid.head){
  // The grid can collapse the header below the ordinary inspector's 40px minimum.
  const role=area.mode==='separate'?'ai':'common';
  const next={...area};
  if(grid.head<40)delete next[role];
  else next[role]=grid.head;
  patch.avatarArea=next.mode==='common'&&Object.keys(next).length===1?null:next;
 }
 return patch;
}
