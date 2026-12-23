import {RECENT_CHAT_CARD} from './shared-panel.mjs';

export const recentLayouts={
  list:['简洁列表','小头像和单行摘要，记录之间用细线分隔。'],
  cards:['独立卡片','左侧相片，右侧保留两行摘要和完整操作区。'],
  pair:['双列卡片','上图下文，最多两列。空间不足时排成一列。'],
  auto:['自适应图文','手机单列横排，电脑按宽度排成两至三列。']
};

// The list is the query container so the same rules work in a docked
// desktop chat, a phone and a standalone exported theme.
export function recentLayoutCss(scope,settings){
  if(settings.layout!=='auto')return recentRules(scope,settings);
  // Base the split on the available chat width, including docked desktop windows.
  const wrapper=scope+' '+RECENT_CHAT_CARD.split(' .recentChatList')[0];
  return wrapper+'{container:hj-recent / inline-size;min-width:0}'+
    '@container hj-recent (width < 480px){'+recentRules(scope,{...settings,layout:'cards'})+'}'+
    '@container hj-recent (width >= 480px){'+recentRules(scope,settings,true)+'}';
}
function recentRules(scope,{layout,avatar,lines,fontSize},insideWrapper=false){
  if(!layout)return '';
  const card=scope+' '+RECENT_CHAT_CARD;
  const list=card.slice(0,card.lastIndexOf(' > '));
  const plain=layout==='list', tiles=layout==='pair'||layout==='auto';
  const shape=avatar??(plain?'round':tiles?'cover':'portrait');
  const cover=shape==='cover',size=shape==='round'?40:72;
  const count=lines??(plain?1:2);
  const min=Math.max(164,Math.ceil((fontSize??16)*9.8));
  const columns=tiles?2:1;
  const rule=(target,body)=>target+'{'+body.split(';').filter(Boolean).map(x=>x+'!important').join(';')+'}';
  const child=(selector,body)=>rule(card+' '+selector,body);
  const grid=n=>rule(list,'grid-template-columns:repeat('+n+',minmax(0,1fr))');
  const css=[
    rule(list,'display:grid;container-type:inline-size;gap:'+(plain?0:10)+'px;align-items:stretch'),
    grid(1),
    rule(list+' > :not(.recentChat)','grid-column:1/-1;justify-self:center;max-width:100%'),
    rule(card,'min-width:0;container-type:inline-size;box-sizing:border-box;gap:'+(plain?9:12)+'px;align-items:'+(plain?'center':'flex-start')+';padding:'+(plain?'10px 4px':'12px')+';flex-direction:'+(cover?'column':'row')),
    child('.avatar','flex:none;align-self:'+(cover?'stretch':'flex-start')+';width:'+(cover?'100%':size+'px')+';height:'+(cover?'auto':shape==='round'?'40px':'94px')+';aspect-ratio:'+(cover?'16/9':'auto')+';max-width:100%'),
    child('.avatar img','width:100%;height:100%;object-fit:cover;border-radius:'+(shape==='round'?'50%':'9px')+';max-width:100%'),
    child('.recentChatInfo','min-width:0;flex:1 1 auto;width:'+(cover?'100%':'0px')+';align-self:stretch;display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-rows:auto 1fr auto;gap:5px 8px;align-items:center'),
    child(':is(.chatNameContainer,.chatMessageContainer)','display:contents'),
    child('.chatName > :is(strong,span)','overflow:hidden;text-overflow:ellipsis;min-width:0'),
    child('.chatName > strong','max-width:62%;flex-shrink:0'),
    child('.chatName','display:flex;gap:4px;grid-column:1;grid-row:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis'),
    child('.chatDate','grid-column:2;grid-row:1;justify-self:end;overflow-wrap:anywhere'),
    child('.chatMessage','grid-column:1/-1;grid-row:2;align-self:start;overflow-wrap:anywhere;line-height:1.5;-webkit-line-clamp:'+count+';line-clamp:'+count),
    child('.chatStats','grid-column:1;grid-row:3;align-self:center;justify-content:flex-start;flex-wrap:wrap;overflow-wrap:anywhere;min-width:0'),
    child('.chatActions','grid-column:2;grid-row:3;justify-content:flex-end;flex-wrap:wrap'),
    child('.chatActions button','min-width:30px;min-height:30px;margin:0;max-width:100%'),
    child('.chatStats > *','min-width:0;max-width:100%;overflow-wrap:anywhere'),
    child('.chatActions','min-width:0;max-width:100%'),
    child('.recentChatPinned','left:1px;top:1px;z-index:1;background:var(--SmartThemeBlurTintColor, #242633);border-radius:50%;line-height:18px;width:18px;text-align:center'),
    rule(card+':has(.recentChatPinned):not(:has(.avatar))','padding-inline-start:20px'),
    rule(card+':is(body.hideChatAvatars *):has(.recentChatPinned)','padding-inline-start:20px'),
  ];
  if(plain)css.push(rule(card,'border-width:0;border-radius:0;border-bottom:1px solid color-mix(in srgb,currentColor 58%,transparent)'));
  else css.push(rule(card,'border-radius:14px'),card+'{border-color:color-mix(in srgb,currentColor 58%,transparent)}');
  // Grid tracks are chosen on the parent, while the list itself is a
  // query container for the contents of narrow cards.
  if(columns>1){
    const wrapper=list.slice(0,list.lastIndexOf(' '));
    css.push(insideWrapper?'':rule(wrapper,'container-type:inline-size;min-width:0'),
      '@container (min-width:'+(2*min+10)+'px){'+grid(2)+'}');
    if(layout==='auto')css.push('@container (min-width:'+(3*Math.max(210,min)+20)+'px){'+grid(3)+'}');
  }
  // Size the information area independently from the viewport and avatar.
  css.push(child('.recentChatInfo','container-type:inline-size'));
  const narrow=child('.chatName','display:grid;grid-column:1/-1;grid-template-columns:minmax(0,1fr)')+
    child('.chatName > strong','max-width:100%')+
    child('.chatName > span:first-of-type:not(:last-child)','display:none')+
    child('.chatName > span:last-child','font-size:.86em')+
    child('.chatDate','grid-column:1;grid-row:3;justify-self:start')+
    child('.chatStats','grid-column:2;grid-row:3;justify-self:end')+
    child('.chatActions','grid-column:1/-1;grid-row:4;justify-content:space-between');
  css.push('@container (max-width:209px){'+narrow+'}');
  if(tiles)css.push(rule(card,'flex-direction:column;gap:8px;padding:10px'),child('.recentChatInfo','width:100%'));
  if(!plain)css.push('@container (min-width:210px){'+child('.chatName','display:grid;grid-template-columns:minmax(0,1fr)')+
    child('.chatName > strong','max-width:100%')+child('.chatName > span:first-of-type:not(:last-child)','display:none')+
    child('.chatName > span:last-child','font-size:.88em')+'}');
  if(plain)css.push(child('.recentChatInfo','gap:2px 6px'),rule(card,'padding-block:7px'));
  if(plain)css.push('@container (min-width:520px){'+child('.recentChatInfo','grid-template-columns:minmax(0,1fr) auto auto;grid-template-rows:auto auto')+
    child('.chatMessage','grid-column:1')+child('.chatStats','grid-column:2;grid-row:2')+
    child('.chatActions','grid-column:3;grid-row:1/3')+'}');
  css.push('@container (max-width:139px){'+child('.chatStats','grid-column:1/-1;grid-row:4;justify-self:start')+child('.chatActions','grid-row:5')+'}');
  return css.join('\n');
}
