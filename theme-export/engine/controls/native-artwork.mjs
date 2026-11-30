import {hasNativeArt,nativeArtDimensions,nativeArtField,STAT_ART_SIZE,STAT_ART_TEXT_PADDING,statArtworkPadding} from '../../../native-art.mjs';
import {iconFill,iconStyle} from '../../../icon-style.mjs';
import {mobilePaperFooter,mobilePaperDetail,paperFooterSpacingEnabled,paperFooterOffsetCss,paperFooterStatsEnabled,paperStatInsetCss,paperStatFontSize,MOBILE_FOOTER_SPACING} from '../../../footer-bar.mjs';
import {actionDisplayCss} from './action-display.mjs';
import {Q,rule} from '../core/regions/shared.mjs';

const ART_ROLES=['floor','tokens','time'];
const artSelectors={floor:'.mesIDDisplay',tokens:'.tokenCounterDisplay',time:'.mes_timer'};
const actionSelectors={edit:'.mes_edit',more:'.extraMesButtonsHint'};

function paint(value,base,ctx,width,height,position){
 const source=ctx.source(base+'.'+nativeArtField(value)),tint=value.mode==='icon'&&iconStyle(value).tint;
 return {content:'""',position:'absolute',...position,width:width+'px',height:height+'px','pointer-events':'none',
  background:tint?iconFill(value):`${source} center/contain no-repeat`,
  ...(tint?{'mask-image':source,'mask-mode':'alpha','mask-size':'contain','mask-position':'center','mask-repeat':'no-repeat',
   '-webkit-mask-image':source,'-webkit-mask-size':'contain','-webkit-mask-position':'center','-webkit-mask-repeat':'no-repeat'}:{})};
}

function variants(group){
 return group.design==='separate'?['ai','user'].map(role=>[Q+`[is_user="${role==='user'}"]`,group.roles[role],'.roles.'+role]):[[Q,group,'']];
}

export function statArtworkHeight(stat,size){
 return Math.max(size*1.5,hasNativeArt(stat.leadingArt)?nativeArtDimensions(stat.leadingArt,STAT_ART_SIZE).height:0);
}

function floorArtwork(c,card,native,width,height,padding,layout){
 const stats=c.nativeStyle.stats,placement=layout==='reading-footer-bar',paper=placement&&paperFooterStatsEnabled(c);
 const mobile=mobilePaperFooter(c),P=c.cardPadding;
 const x=paper?`calc(${P}px + ${mobile?MOBILE_FOOTER_SPACING.statInset+'px':paperStatInsetCss})`:P+'px';
 const y=`calc(var(--yj-footer-leading,12px) + ${stats.floor.y}px${placement&&paperFooterSpacingEnabled(c)&&!mobile?' + '+paperFooterOffsetCss.stat:''})`;
 const lines=paper?paperStatFontSize(stats.floor.valueStyle?.size??stats.size):stats.size+'px';
 const size=`max(${height}px, calc(${lines} * 1.5))`;
 const floor=card+'[mesid]:not([mesid=""])::after';
 const visible='body:not(.no-mesIDDisplay) '+native+':not([hidden])';
 return [
  rule(floor,{'padding-left':padding,'min-height':size,'align-content':'center','background-image':'none'}),
  rule(visible,{position:'relative','grid-row':7,'grid-column':layout?'1 / -1':1,'align-self':'start','justify-self':'start',
   left:'auto',right:'auto',top:'auto',bottom:'auto',width:width+'px','min-width':width+'px','max-width':width+'px',height:size,
   margin:`${y} 0 0 ${x}`,padding:0,opacity:1,color:'transparent','font-size':0,
   'pointer-events':'none','background-image':'none',
   ...(paper?{transform:`translateY(calc((12px - ${lines}) * .75))`}:{}),
  }),
 ];
}

export function nativeArtworkCss(c,ctx,plan){
 const {actions,stats,swipe}=c.nativeStyle,out=[];
 const isLayout=plan.mode==='finite-footer';
 for(const [key,selector]of [['left',Q+' > .swipe_left'],['right',Q+' > .swipeRightBlock > .swipe_right']]){
  const value=swipe[key];
  if(!hasNativeArt(value))continue;
  const {width,height}=nativeArtDimensions(value,Math.max(16,swipe.size));
  const w=Math.max(25,width)+'px',h=Math.max(24,height)+'px';
  out.push(rule(selector,{...(isLayout&&key==='left'?{}:{position:'relative'}),width:w,'min-width':w,height:h,'min-height':h,'font-size':0,
   'box-sizing':'border-box','flex-shrink':0}),rule(selector+'::before',{content:'none',display:'none'}),
   rule(selector+'::after',paint(value,'nativeStyle.swipe.'+key,ctx,width,height,{left:'50%',top:'50%',transform:'translate(-50%,-50%)',display:'block'})));
 }
 for(const [card,group,path]of variants(stats))for(const key of ART_ROLES){
  const value=group[key].leadingArt;
  if(!hasNativeArt(value))continue;
  const native=card+' > .mesAvatarWrapper > '+artSelectors[key],node=native+':not(:empty,[hidden])';
  const {width,height}=nativeArtDimensions(value,STAT_ART_SIZE),base='nativeStyle.stats'+path+'.'+key+'.leadingArt';
  const padding=statArtworkPadding(value,width)+'px';
  const properties=paint(value,base,ctx,width,height,{left:0,top:'50%',transform:'translateY(-50%)'});
  if(key==='floor'&&isLayout){
   out.push(...floorArtwork(c,card,native,width,height,padding,plan.layout));
   out.push(rule('body:not(.no-mesIDDisplay) '+native+':not([hidden])::after',properties));
  }else{
   out.push(rule(node,{...(!isLayout?{position:'relative'}:{}),'padding-left':padding,...(value.textGap===undefined?{}:{[STAT_ART_TEXT_PADDING]:padding}),'min-height':height+'px','background-image':'none','align-content':'center'}),rule(node+'::after',properties));
  }
 }
 if(!isLayout)for(const [card,group,path]of variants(actions))for(const key of ['edit','more']){
  const value=group[key];
  if(!hasNativeArt(value))continue;
  const selector=card+' > .mes_block > .ch_name > .mes_buttons > '+actionSelectors[key];
  if(value.mode==='icon')out.push(rule(selector,{position:'relative'}));
  out.push(actionDisplayCss(selector,c,value,key,ctx,{field:'nativeStyle.actions'+path+'.'+key}));
 }
 return out.join('\n');
}
