import {FOOTER_BAR_BUTTON,FOOTER_BAR_GAP,FOOTER_BAR_HEIGHT,FOOTER_BAR_STAT_GAP,FOOTER_BAR_SWIPE_GROUP,PAPER_FOOTER_BAR,PAPER_FOOTER_SURFACE,
 footerBarButtonStyle,footerBarEnabled,footerBarStatStyle,footerBarVisibleSwipeSelector,footerStatSeparatorCss,paperFooterLabelStyle,
 PAPER_STATS_MAX_COLUMN,PAPER_STATS_COMPACT_WIDTH,
 paperFooterOffsetCss,paperFooterSpacingEnabled,paperFooterStatsEnabled,paperStatDivider,paperStatFontSize,paperStatInsetCss} from '../../../footer-bar.mjs';
import {MOBILE_FOOTER_SPACING,mobilePaperFooter,mobileFooterExtraCss,paperFooterGeometry} from '../../../footer-bar.mjs';
import {MOBILE_FOOTER_DETAIL,mobilePaperDetail,mobileStatDividerStyle,mobileStatGroupExtraCss,mobileFooterActionInset,refinedMobileFooter,mobileFooterBottomGap,mobileFooterCardBottom} from '../../../footer-bar.mjs';
import {paperFooterStatBoundary,PAPER_STATS_BOUNDARY_MIN_WIDTH,desktopFooterOutlineEnabled} from '../../../footer-bar.mjs';
import {statValueStyle} from '../../../native-stat-style.mjs';
import {actionDisplay,actionDisplayCss} from './action-display.mjs';
import {hasNativeArt,nativeArtDimensions} from '../../../native-art.mjs';
import {B,H,Q,rule} from '../core/regions/shared.mjs';
import {readingGridColumns} from '../controls-layout/proof-rules.mjs';

const statKeys=['floor','tokens','time'];
const actionKeys=['edit','more'];
const between=(value,min,max)=>Number.isFinite(value)&&value>=min&&value<=max;

export function assessFooterBar(c){
 const s=c.nativeStyle,{actions,stats,swipe}=s,diagnostics=[],fieldCoverage=[];
 const check=(field,ok,reason)=>{
  fieldCoverage.push({field,owner:'footer-bar',status:ok?'consumed':'unsupported',reason});
  if(!ok)diagnostics.push({severity:'error',code:'NATIVE_CONTROLS_UNSUPPORTED',field,reason});
 };
 check('nativeStyle.footerBar',footerBarEnabled(s),'The toolbar needs footer controls and compact swipes');
 if(s.footerStatSeparators)fieldCoverage.push({field:'nativeStyle.footerStatSeparators',owner:'footer-bar',status:'consumed',
  reason:'Short edges between visible native statistics use no paper styling'});
 check('cardPadding',c.cardPadding<=24,'The toolbar needs 320px with padding <=24');
 const spacing=paperFooterSpacingEnabled(c);
 const paperStats=paperFooterStatsEnabled(c);
 check('nativeStyle.actions',actions.design!=='separate'&&between(actions.size,10,12)&&actionKeys.every(key=>{
  const a=actions[key];return a.anchor==='top'&&a.x===0&&a.y===actions.edit.y&&
    between(a.y,18,spacing?48:34)&&(hasNativeArt(a)||(a.mode==='text'&&/^[^\r\n]{1,2}$/.test(a.text.trim())));
 }),'The toolbar uses two short text triggers at equal footer height');
 if(actionKeys.some(key=>hasNativeArt(actions[key]))){
  const minAvailable=(mobilePaperFooter(c)?390:320)-2*c.cardPadding;
  const widths=actionKeys.map(key=>hasNativeArt(actions[key])?actionDisplay(actions,actions[key]).size:mobilePaperDetail(c)?MOBILE_FOOTER_DETAIL[key+'Width']:FOOTER_BAR_BUTTON);
  check('nativeStyle.actions.imageWidth',widths[0]+widths[1]+FOOTER_BAR_GAP+96<=minAvailable,'Artwork buttons must leave room for the native stats at the minimum card width');
 }
 check('nativeStyle.stats',stats.design!=='separate'&&between(stats.size,10,paperStats?28:12)&&statKeys.every(key=>{
  const v=stats[key];
  return v.x===0&&v.anchor==='left'&&between(v.y,actions.edit.y,actions.edit.y+10)&&(paperStats||v.valueStyle==null)&&
    (!v.label||key!=='floor'&&(paperStats||v.label.style==null)&&v.label.text.length<=12&&v.label.gap<=8);
 })&&[stats.floor.prefix,stats.floor.suffix].every(text=>text.length<=12&&!/[\r\n]/.test(text)),
 'The toolbar uses three left stat columns with native values and short labels');
 const maxButtonHeight=mobilePaperFooter(c)?MOBILE_FOOTER_SPACING.height:c.lowerPanel?PAPER_FOOTER_BAR.height:FOOTER_BAR_HEIGHT;
 check('nativeStyle.swipe',swipe.x===0&&between(swipe.y,actions.edit.y+maxButtonHeight+4,100)&&
  between(swipe.size,10,18)&&between(swipe.gap,4,20)&&!swipe.counter&&!swipe.hideHistoryControls&&
  ['left','right'].every(key=>hasNativeArt(swipe[key])||(swipe[key].mode==='default'&&swipe[key].valueStyle==null)),
  'Toolbar navigation uses the original chevrons and grouped counter below the action row');
 return {mode:diagnostics.length?'unsupported':'finite-footer',layout:'reading-footer-bar',diagnostics,fieldCoverage};
}

export function footerBarCss(c,ctx){
 const {actions,stats,swipe}=c.nativeStyle,P=c.cardPadding,spacing=paperFooterSpacingEnabled(c);
 const mobile=mobilePaperFooter(c),geometry=paperFooterGeometry(c);
 const detail=mobilePaperDetail(c),alignStats=detail&&c.lowerPanel.statGroupGap!==undefined;
 const statExtra=alignStats?mobileStatGroupExtraCss(c):null;
 const outlined=desktopFooterOutlineEnabled(c);
 const paperStats=paperFooterStatsEnabled(c),inset=mobile?MOBILE_FOOTER_SPACING.statInset+'px':paperStats?paperStatInsetCss:'0px';
 const top=(y,kind)=>`calc(var(--yj-footer-leading,0px) + ${y}px${mobile?(kind==='action'?' + '+mobileFooterExtraCss:''):spacing&&kind?' + '+paperFooterOffsetCss[kind]:''})`;
 const normal=H+' > .mes_buttons',editing=H+' > .mes_edit_buttons',tray=normal+' > .extraMesButtons';
 const open=normal+':has(> .extraMesButtons.visible),body.expandMessageActions '+normal+
   ','+Q+'[bookmark_link]:not([bookmark_link=""]) > .mes_block > .ch_name > .mes_buttons';
 const paper=!!c.lowerPanel;
 const buttonWidth=mobile?MOBILE_FOOTER_SPACING.width+'px':paper?'clamp(48px, 13.243cqw, 98px)':FOOTER_BAR_BUTTON+'px';
 const moreArt=hasNativeArt(actions.more)?actionDisplay(actions,actions.more):null,editArt=hasNativeArt(actions.edit)?actionDisplay(actions,actions.edit):null;
 const moreWidth=moreArt?.width??(detail?MOBILE_FOOTER_DETAIL.moreWidth+'px':buttonWidth);
 const editWidth=editArt?.width??(detail?MOBILE_FOOTER_DETAIL.editWidth+'px':buttonWidth);
 const actionInset=mobileFooterActionInset(c);
 const paperGap=FOOTER_BAR_GAP*2+FOOTER_BAR_STAT_GAP*2;
 const occupied=(editArt?.size??(detail?MOBILE_FOOTER_DETAIL.editWidth:MOBILE_FOOTER_SPACING.width))+
  (moreArt?.size??(detail?MOBILE_FOOTER_DETAIL.moreWidth:MOBILE_FOOTER_SPACING.width))+actionInset;
 const statSpace=width=>`(${detail||mobile&&(editArt||moreArt)?occupied+'px':!mobile&&(editArt||moreArt)?(editArt?.width??width)+' + '+(moreArt?.width??width):width+' * 2'} + ${paperGap}px${mobile?` - ${mobileFooterExtraCss} * ${occupied} / ${MOBILE_FOOTER_SPACING.extra}`:''})`;
 const color=actions.color==='auto'?c.accent:actions.color;
 const safe={
   'grid-row':9,'grid-column':'1 / -1','justify-self':'end','align-self':'start',
   width:'max-content','max-width':`calc(100% - ${2*P}px)`,'min-width':0,
   margin:`3px ${P}px 8px 0`,'box-sizing':'border-box','flex-wrap':'wrap',
   gap:'6px','justify-content':'flex-end',overflow:'visible','z-index':68,
 };
 const out=[
  rule(normal,{position:'static','grid-row':7,'grid-column':'1 / -1','justify-self':'end',
   'align-self':'start',width:'auto','min-width':0,'max-width':`calc(100% - ${2*P}px)`,margin:0,
   padding:0,height:'auto',overflow:'visible',transform:'none',filter:'none',transition:'none'}),
  rule(normal+'::before,'+normal+'::after',{content:'none',display:'none'}),
  rule(open,safe),rule(editing,{...safe,position:'relative',left:'auto',top:'auto',right:'auto',bottom:'auto',padding:'0 0 4px',transition:'none'}),
  rule(tray,{position:'static',top:'auto',left:'auto',right:'auto',bottom:'auto',
   'justify-content':'flex-end',width:'max-content','max-width':'100%','flex-wrap':'wrap',gap:'6px',padding:0,margin:0}),
  rule(tray+' > .mes_button,'+editing+' > .menu_button',{'font-size':actions.size+'px',color,'flex-shrink':0}),
 ];
 if(paper&&!spacing)out.push(rule(B+'::after',{
  'background-color':PAPER_FOOTER_SURFACE,'border-radius':'10px',
  'box-shadow':`0 17px 0 ${PAPER_FOOTER_SURFACE},0 38px 0 ${PAPER_FOOTER_SURFACE}`,
 }));
 const actionBottom=actions.edit.y+Math.max(mobile?MOBILE_FOOTER_SPACING.height:paper?PAPER_FOOTER_BAR.height:FOOTER_BAR_HEIGHT,moreArt?.height??0,editArt?.height??0)+6;
 const flowCarrierHeight=refinedMobileFooter(c)?`calc(${MOBILE_FOOTER_SPACING.carrierHeight}px + ${mobileFooterExtraCss})`:geometry.height;
 const rowHeight=spacing
   ?`max(${top(actionBottom,'action')}, calc(var(--yj-footer-leading,0px) + ${geometry.carrierTop+6}px + ${flowCarrierHeight}))`
   :top(actionBottom);
 for(const role of ['false','true'])out.push(rule(Q+`[is_user="${role}"]`,{
   'grid-template-rows':`repeat(6,auto) minmax(${rowHeight},auto) auto auto`,
   'grid-template-columns':readingGridColumns(swipe,P,true),
   ...(refinedMobileFooter(c)?{'padding-bottom':mobileFooterCardBottom(c)+'px'}:{}),
 }));
 for(const [key,selector,right,width] of [['edit','.mes_edit',`calc(${P+actionInset+FOOTER_BAR_GAP}px + ${moreWidth})`,editWidth],['more','.extraMesButtonsHint',P+actionInset+'px',moreWidth]]){
  const node=normal+' > '+selector,v=actions[key];
  out.push(actionDisplayCss(node,c,v,key,ctx,{ellipsis:true}),rule(node,{
   ...(hasNativeArt(v)?{}:footerBarButtonStyle(key,paper,width,mobile)),position:'absolute','grid-row':7,'grid-column':'1 / -1',
   left:'auto',right,top:top(v.y,'action'),bottom:'auto',margin:0,'z-index':64,
  }));
  if(paper&&!hasNativeArt(v))out.push(rule(node+'::after',paperFooterLabelStyle(key,mobile)));
  if((alignStats||outlined)&&v.mode==='image'&&hasNativeArt(v))out.push(rule(node+`:not(${outlined?'[disabled],':''}:disabled,[aria-disabled=true],.disabled)`,{opacity:1}));
 }
 const statNode={tokens:' > .mesAvatarWrapper > .tokenCounterDisplay',time:' > .mesAvatarWrapper > .mes_timer'};
 const floorNode=Q+'[mesid]:not([mesid=""])::after';
 const detailMargin=index=>{
  const left=(P+[MOBILE_FOOTER_SPACING.statInset,MOBILE_FOOTER_DETAIL.tokenLeft,MOBILE_FOOTER_DETAIL.timeLeft][index])+'px';
  return alignStats&&index?`calc(${left} + ${statExtra} * ${index===2?1.5:1})`:left;
 };
 const statTypography=(style,field)=>({
  'font-family':ctx.family(field+'.fontLink.url',style.font==='auto'?'serif':style.font),
  'font-size':paperStatFontSize(style.size),'font-weight':style.weight==='auto'?400:style.weight,
  color:style.color==='auto'?c.timeColor:style.color,
 });
 for(const [index,key] of statKeys.entries()){
  const node=key==='floor'?floorNode:Q+statNode[key];
  const floorButtonWidth=paper&&!mobile?'clamp(48px, 13.243%, 98px)':buttonWidth;
  const rawWidth=key==='floor'?`calc((100% - ${2*P}px - ${statSpace(floorButtonWidth)}${paperStats?' - '+inset:''}) / 3)`:`calc((var(--yj-controls-width) - ${statSpace(buttonWidth)}${paperStats?' - '+inset:''}) / 3)`;
  const width=paperStats?`min(${PAPER_STATS_MAX_COLUMN}px, ${rawWidth})`:rawWidth;
  const value=statValueStyle(stats,key),label=stats[key].label,field='nativeStyle.stats.'+key;
  out.push(rule(node,{...footerBarStatStyle(key,paperStats?value.size:undefined,detail),'justify-self':'start','max-width':width,
   ...(spacing?{'margin-top':top(stats[key].y,'stat')}:{}),
   'margin-left':detail?detailMargin(index)
    :paperStats?`calc(${P+index*FOOTER_BAR_STAT_GAP}px + ${inset} + ${index} * ${width})`
    :index===0?P+'px':`calc(${P+index*FOOTER_BAR_STAT_GAP}px + ${index} * ${width})`,
   ...(paperStats?statTypography(value,field+'.valueStyle'):{})}));
  if(paperStats&&label?.text&&key!=='floor')out.push(rule(node+'::before',statTypography(label.style||value,field+(label.style?'.label.style':'.valueStyle'))));
 }
 if(paperStats){
  const fromFloor=Q+'[mesid]:not([mesid=""]):where(body:not(.no-mesIDDisplay) .mes)';
  const fromTokens=Q+`:where(body:not(.no-tokenCount) .mes):has(${statNode.tokens}:not(:empty,[hidden]))`;
  const boundary=paperFooterStatBoundary(c);
  if(boundary.tailShift)out.push(
   rule(fromFloor+statNode.tokens,mobileStatDividerStyle(c,'tokens')),
   rule(fromFloor+statNode.time+','+fromTokens+statNode.time,mobileStatDividerStyle(c,'time')),
  );
  else out.push(rule(fromFloor+statNode.tokens+','+fromFloor+statNode.time+','+fromTokens+statNode.time,detail?mobileStatDividerStyle(c):paperStatDivider));
  if(!mobile)out.push(`@container (max-width: ${PAPER_STATS_COMPACT_WIDTH}px){${rule(Q+statNode.tokens+'::before,'+Q+statNode.time+'::before',{display:'none'})}}`);
  if(spacing&&(!mobile||detail)){
   const fromTime=Q+`:where(body:not(.no-timer) .mes):has(${statNode.time}:not(:empty,[hidden]))`;
   const carrier=[fromFloor,fromTokens,fromTime].map(source=>source+' > .mes_block::after').join(',');
   out.push(`@container (min-width: ${detail?MOBILE_FOOTER_SPACING.breakpoint:PAPER_STATS_BOUNDARY_MIN_WIDTH}px){${rule(carrier,{'--yj-paper-stats-boundary':boundary.tailColor})}}`);
  }
 }
 if(alignStats){
  const floorEnd='--yj-paper-floor-end',baseGap=MOBILE_FOOTER_DETAIL.statGap;
  const gap=`calc(${baseGap}px + ${statExtra})`,step=MOBILE_FOOTER_DETAIL.timeLeft-MOBILE_FOOTER_DETAIL.tokenLeft;
  const start=P+MOBILE_FOOTER_SPACING.statInset;
  const fromFloor=`anchor(${floorEnd} right, calc(${start-baseGap}px - ${statExtra}))`;
  const towardsStart=`calc(${fromFloor} + ${gap})`;
  const towardsTime=`calc(${towardsStart} + ${step}px + ${statExtra} * .5)`;
  const token=Q+statNode.tokens,time=Q+statNode.time;
  const withTokens=Q+`:where(body:not(.no-tokenCount) .mes):has(${statNode.tokens}:not(:empty,[hidden]))`;
  // SillyTavern lays out the timer before the token node, so it cannot anchor to the latter.
  out.push(`@supports (anchor-scope: ${floorEnd}) and (left: anchor(${floorEnd} right)){${
   rule(Q,{'anchor-scope':floorEnd})+
   rule(floorNode,{'anchor-name':floorEnd})+
   rule(token+','+time,{position:'absolute',left:towardsStart,margin:0})+
   rule(token,{top:top(stats.tokens.y,'stat')})+
   rule(time,{top:top(stats.time.y,'stat')})+
   rule(withTokens+statNode.time,{left:towardsTime})
  }}`);
 }else if(detail){
  const floorEnd='--yj-paper-floor-end',gap=MOBILE_FOOTER_DETAIL.statGap;
  const first=P+MOBILE_FOOTER_SPACING.statInset,tokenFallback=P+MOBILE_FOOTER_DETAIL.tokenLeft,timeFallback=P+MOBILE_FOOTER_DETAIL.timeLeft;
  const anchored=(key,advance,fallback)=>rule(Q+statNode[key],{
   position:'absolute',left:`calc(anchor(${floorEnd} right, ${fallback-advance}px) + ${advance}px)`,
   top:top(stats[key].y,'stat'),margin:0,
  });
  out.push(`@supports (anchor-scope: ${floorEnd}) and (left: anchor(${floorEnd} right)){${
   rule(Q,{'anchor-scope':floorEnd})+
   rule(floorNode,{'anchor-name':floorEnd})+
   anchored('tokens',gap,first)+
   anchored('time',timeFallback-tokenFallback+gap,first+timeFallback-tokenFallback)+
   rule(Q+`:is(body.no-tokenCount .mes,:not(:has(${statNode.tokens}:not(:empty,[hidden]))))`+statNode.time,{
    left:`calc(anchor(${floorEnd} right, ${first-gap}px) + ${gap}px)`,
   })
  }}`);
 }
 out.push(
  rule(Q+' > :is(.swipe_left,.swipeRightBlock)',{'grid-row':8,'margin-top':'1px','max-width':'none',...(mobile?{'margin-bottom':mobileFooterBottomGap(c)+'px'}:{})}),
  rule(Q+' > .swipeRightBlock',FOOTER_BAR_SWIPE_GROUP),
  rule(footerBarVisibleSwipeSelector(Q),{opacity:.78}),
 );
 if(c.nativeStyle.footerStatSeparators){
  const token=statNode.tokens+':not(:empty,[hidden]):where(body:not(.no-tokenCount) *)';
  const time=statNode.time+':not(:empty,[hidden]):where(body:not(.no-timer) *)';
  const hasFloor=Q+'[mesid]:not([mesid=""]):where(body:not(.no-mesIDDisplay) .mes):not(:has(> .mesAvatarWrapper > .mesIDDisplay[hidden]))';
  const hasTokens=Q+':where(body:not(.no-tokenCount) .mes):has('+statNode.tokens+':not(:empty,[hidden]))';
  out.push(footerStatSeparatorCss(c,rule,{hasFloor,hasTokens,token,time}));
 }
 return out.join('\n');
}
