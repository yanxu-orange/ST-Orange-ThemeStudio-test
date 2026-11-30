import {hasNativeArt,nativeArtDimensions,STAT_ART_TEXT_PADDING} from './native-art.mjs';

export const FOOTER_BAR_BUTTON=48;
export const FOOTER_BAR_GAP=6;
export const FOOTER_BAR_STAT_GAP=3;
export const FOOTER_BAR_HEIGHT=25;
export const PAPER_FOOTER_BAR={width:98,height:36};
export const PAPER_FOOTER_SURFACE='#f9eeeb';
export const PAPER_FOOTER_SPACING={leading:7,carrierTop:33,carrierHeight:60,carrierMinHeight:45};
export const MOBILE_FOOTER_SPACING={leading:4,carrierTop:17,carrierHeight:27,extra:29,breakpoint:345,width:54,height:24,statInset:10,bottomGap:4};
export const MOBILE_FOOTER_DETAIL={editWidth:60,moreWidth:55,right:5,statGap:12,tokenLeft:73,timeLeft:157,boundaryHeight:12};
export const mobilePaperFooter=c=>c.lowerPanel?.mobileProfile===true;
export const mobilePaperDetail=c=>mobilePaperFooter(c)&&c.lowerPanel.mobileDetail===true;
export const refinedMobileFooter=c=>mobilePaperDetail(c)&&c.lowerPanel.mobileFooterFinish===true;
export const mobileFooterActionInset=c=>mobilePaperDetail(c)?MOBILE_FOOTER_DETAIL.right+(refinedMobileFooter(c)?3:0):0;
export const mobileFooterBottomGap=c=>refinedMobileFooter(c)?0:MOBILE_FOOTER_SPACING.bottomGap;
export const mobileFooterCardBottom=c=>Math.max(0,(c.cardPadding??24)-4);
export const mobileFooterCarrierHeight=c=>MOBILE_FOOTER_SPACING.carrierHeight+(refinedMobileFooter(c)?3:0);
const STAT_GROUP_COMPACT_WIDTH=MOBILE_FOOTER_SPACING.breakpoint;
const STAT_GROUP_FULL_WIDTH=390;
function mobileStatGroupExpansion(c){return (c.lowerPanel?.statGroupGap??MOBILE_FOOTER_DETAIL.statGap)-MOBILE_FOOTER_DETAIL.statGap;}
export function mobileStatGroupGap(c,width){
 const ratio=(width-STAT_GROUP_COMPACT_WIDTH)/(STAT_GROUP_FULL_WIDTH-STAT_GROUP_COMPACT_WIDTH);
 return MOBILE_FOOTER_DETAIL.statGap+mobileStatGroupExpansion(c)*Math.min(1,Math.max(0,ratio));
}
export function mobileStatGroupExtraCss(c){
 const extra=mobileStatGroupExpansion(c),range=STAT_GROUP_FULL_WIDTH-STAT_GROUP_COMPACT_WIDTH;
 return `clamp(0px, (100cqw - ${STAT_GROUP_COMPACT_WIDTH}px) * ${extra} / ${range}, ${extra}px)`;
}
export function mobileFooterBoundaryRight(actions){
  return ['edit','more'].reduce((right,key)=>right+(hasNativeArt(actions[key])?nativeArtDimensions(actions[key]).width:MOBILE_FOOTER_DETAIL[key+'Width']),MOBILE_FOOTER_DETAIL.right+FOOTER_BAR_GAP+5);
}
export const mobileFooterOutline=c=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 374 27" preserveAspectRatio="none"><rect x=".5" y=".5" width="373" height="26" rx="12" fill="none" stroke="${refinedMobileFooter(c)?'#f5e9e4':'#f0e2df'}" vector-effect="non-scaling-stroke"/></svg>`)}")`;
export const mobileFooterExtra=width=>width<MOBILE_FOOTER_SPACING.breakpoint?MOBILE_FOOTER_SPACING.extra:0;
// 100cqw is the card width. The transition covers less than one CSS pixel.
export const mobileFooterExtraCss=`clamp(0px, calc(${MOBILE_FOOTER_SPACING.breakpoint*100}px - 10000cqw), ${MOBILE_FOOTER_SPACING.extra}px)`;
const paperLength=(max,min)=>`clamp(${min}px, ${Number((max/7.4).toFixed(4))}cqw, ${max}px)`;
const paperPixels=(width,max,min)=>Math.min(max,Math.max(min,width*max/740));
export const paperFooterCarrierHeight=paperLength(PAPER_FOOTER_SPACING.carrierHeight,PAPER_FOOTER_SPACING.carrierMinHeight);
export function paperFooterGeometry(c){
  return mobilePaperFooter(c)?{
    leading:MOBILE_FOOTER_SPACING.leading,carrierTop:MOBILE_FOOTER_SPACING.carrierTop,
    height:`calc(${mobileFooterCarrierHeight(c)}px + ${mobileFooterExtraCss})`,
  }:{leading:PAPER_FOOTER_SPACING.leading,carrierTop:PAPER_FOOTER_SPACING.carrierTop,height:paperFooterCarrierHeight};
}
const paperFooterButtonHeight=paperLength(PAPER_FOOTER_BAR.height,FOOTER_BAR_HEIGHT);
export const paperFooterSpacingEnabled=c=>c.lowerPanel?.referenceSpacing===true&&footerBarEnabled(c.nativeStyle);
export const paperFooterStatsEnabled=c=>c.lowerPanel?.referenceStats===true&&footerBarEnabled(c.nativeStyle);
export const desktopFooterOutlineEnabled=c=>c.lowerPanel?.footerOutline===true&&!mobilePaperFooter(c)&&paperFooterSpacingEnabled(c);
export const mobileFooterOutlineWithoutArt=c=>c.lowerPanel?.footerOutline===true&&mobilePaperDetail(c)&&paperFooterSpacingEnabled(c);
export const desktopFooterOutline=`url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 740 60" preserveAspectRatio="none"><rect x=".75" y=".75" width="738.5" height="58.5" rx="12" fill="none" stroke="#efe4df" vector-effect="non-scaling-stroke"/></svg>')}")`;
export const PAPER_STATS_MAX_COLUMN=144;
export const PAPER_STATS_COMPACT_WIDTH=430;
export const PAPER_STATS_BOUNDARY_MIN_WIDTH=700;
export const PAPER_STATS_BOUNDARY_COLOR='#e5b6bd';
export const PAPER_STATS_BOUNDARY_HEIGHT=20;
export function paperFooterStatBoundary(c){
 const mobile=mobilePaperDetail(c),height=mobile?c.lowerPanel.statDividerHeight:undefined;
 const refined=refinedMobileFooter(c),color=height===undefined?PAPER_STATS_BOUNDARY_COLOR:'#f0d2d4';
 return {
  height:height??(mobile?MOBILE_FOOTER_DETAIL.boundaryHeight:PAPER_STATS_BOUNDARY_HEIGHT),
  color,tailColor:refined?'#f7e1e0':color,tailShift:refined?2:0,
 };
}
export const paperStatBoundaryX=padding=>`calc(64cqw - ${padding}px)`;
export const paperStatInsetCss='clamp(0px, calc(5.8824cqw - 23.5294px), 20px)';
export const paperStatInset=width=>Math.min(20,Math.max(0,(width-400)/17));
export const paperStatFontSize=size=>paperLength(size,Math.min(size,12));
const paperStatIconSize=paperLength(18,11);
const paperStatIconGap=paperLength(5,3);

export function paperFooterOffsets(width){
  const carrier=paperPixels(width,PAPER_FOOTER_SPACING.carrierHeight,PAPER_FOOTER_SPACING.carrierMinHeight)-PAPER_FOOTER_SPACING.carrierHeight;
  const button=paperPixels(width,PAPER_FOOTER_BAR.height,FOOTER_BAR_HEIGHT)-PAPER_FOOTER_BAR.height;
  return {action:(carrier-button)/2,stat:carrier/2,swipe:carrier};
}

const carrierDelta=`(${paperFooterCarrierHeight} - ${PAPER_FOOTER_SPACING.carrierHeight}px)`;
export const paperFooterOffsetCss={
  action:`(${carrierDelta} - (${paperFooterButtonHeight} - ${PAPER_FOOTER_BAR.height}px)) / 2`,
  stat:`${carrierDelta} / 2`,
};

const icons={
  edit:'<path d="m3 15 2.5-.5 9-9a1.4 1.4 0 0 0-2-2l-9 9L3 15Zm8-10 2 2"/>',
  more:'<circle cx="4" cy="9" r="1"/><circle cx="9" cy="9" r="1"/><circle cx="14" cy="9" r="1"/>',
  floor:'<path d="M15.5 8.6a6 6 0 0 1-6.2 5.9 8 8 0 0 1-2.6-.4l-3.2 1 .8-2.6a5.7 5.7 0 0 1-1.2-3.9 6.2 6.2 0 0 1 12.4 0Z"/><path d="M6.4 8.7h.1m2.6 0h.1m2.6 0h.1"/>',
  tokens:'<ellipse cx="9" cy="5" rx="5.5" ry="2.4"/><path d="M3.5 5v7c0 1.4 2.5 2.5 5.5 2.5s5.5-1.1 5.5-2.5V5M3.5 8.5C3.5 10 6 11 9 11s5.5-1 5.5-2.5"/>',
  time:'<path d="M9.8 2.6 4.4 10h4l-.5 5.4 5.8-7.5H9.8z"/>',
};

export function footerBarEnabled(s){
  return s.footerBar===true&&s.actions.edit.position==='footer'&&s.actions.more.position==='footer'&&
    ['floor','tokens','time'].every(key=>s.stats[key].position==='footer')&&s.swipe.position==='footer'&&s.swipe.layout==='compact';
}

function icon(key){
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 18 18" fill="none" stroke="#a65d67" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round">${icons[key]}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

export function footerBarStatWidth(width,button=FOOTER_BAR_BUTTON,statInset=0,maxColumn=Infinity){
  return Math.min(maxColumn,Math.max(1,(width-button*2-FOOTER_BAR_GAP*2-FOOTER_BAR_STAT_GAP*2-statInset)/3));
}

export function paperFooterButtonWidth(cardWidth){
  return Math.min(PAPER_FOOTER_BAR.width,Math.max(FOOTER_BAR_BUTTON,cardWidth*PAPER_FOOTER_BAR.width/740));
}

export function footerBarButtonStyle(key,paper=false,width='var(--on-footer-button-width,48px)',mobile=false){
  const w=paper?width:FOOTER_BAR_BUTTON+'px';
  const h=mobile?MOBILE_FOOTER_SPACING.height+'px':paper?paperFooterButtonHeight:FOOTER_BAR_HEIGHT+'px';
  return {
    'box-sizing':'border-box',width:w,'min-width':w,'max-width':w,height:h,'min-height':h,
    padding:paper?'0 3px':'0 5px 0 17px',border:'1px solid #dca2aa','border-radius':'999px',
    background:paper?'#fff0f0':`#fff0f0 ${icon(key)} left 5px center / 11px no-repeat`,
    'text-align':'center','line-height':paper?`calc(${h} - 2px)`:FOOTER_BAR_HEIGHT-2+'px',
    ...(paper?{'justify-content':'center','align-items':'center'}:{}),
  };
}

export function paperFooterLabelStyle(key,mobile=false){
  const size=mobile?'10px':'clamp(11px, 2.3cqw, 17px)',gap=mobile?'2px':'clamp(3px, .67cqw, 5px)';
  return {
    display:'inline-block','box-sizing':'border-box','max-width':'100%','vertical-align':'middle',
    'padding-left':`calc(${size} + ${gap})`,background:`${icon(key)} left center / ${size} no-repeat`,
    'white-space':'nowrap',overflow:'hidden','text-overflow':'ellipsis',
  };
}

export function footerBarStatStyle(key,paperSize,mobileDetail=false){
  const iconSize=mobileDetail&&key==='time'?'13px':paperStatIconSize;
  if(paperSize!==undefined)return {
    'box-sizing':'border-box','min-width':0,opacity:1,'line-height':1.5,
    'padding-left':`calc(${iconSize} + ${paperStatIconGap})`,
    'background-image':icon(key),'background-repeat':'no-repeat','background-position':'0 center',
    'background-size':iconSize,
    transform:`translateY(calc((12px - ${paperStatFontSize(paperSize)}) * .75))`,
  };
  return {'box-sizing':'border-box','min-width':0,overflow:'hidden','text-overflow':'ellipsis',opacity:1,
    'padding-left':'12px','background-image':icon(key),'background-repeat':'no-repeat',
    'background-position':'0 center','background-size':'10px'};
}

export const paperStatDivider={
  'border-left':'1px solid '+PAPER_STATS_BOUNDARY_COLOR,'background-position':'5px center',
  'padding-left':`calc(5px + ${paperStatIconSize} + ${paperStatIconGap})`,
};

export function footerStatSeparatorCss(c,rule,{hasFloor,hasTokens,token,time}){
  if(c.nativeStyle.footerStatSeparators!==true||!footerBarEnabled(c.nativeStyle))return '';
  const ink='color-mix(in srgb, '+c.accent+' 33%, transparent)';
  // The painted edge has no layout width and leaves native labels and icons alone.
  return '@container (min-width: 440px){'+rule(
    [hasFloor+token,hasFloor+time,hasTokens+time].join(','),
    {'border-left':'0 solid transparent',
      'border-image-source':`linear-gradient(transparent calc(50% - 5px), ${ink} 0 calc(50% + 5px), transparent 0)`,
      'border-image-slice':1,'border-image-width':'0 0 0 1px','border-image-outset':'0 0 0 6px'},
  )+'}';
}

const mobileStatDivider={...paperStatDivider,'background-position':'5px center','padding-left':'21px'};
export function mobileStatDividerStyle(c,key){
 const {stats}=c.nativeStyle;
 const groups=stats.design==='separate'?Object.values(stats.roles):[stats];
 const hasExplicitSpacing=groups.some(group=>['tokens','time'].some(key=>group[key].leadingArt?.textGap!==undefined));
 const style=hasExplicitSpacing?{...mobileStatDivider,'padding-left':`var(${STAT_ART_TEXT_PADDING},21px)`}:mobileStatDivider;
 if(c.lowerPanel.statDividerHeight===undefined)return style;
 const {height,color,tailShift}=paperFooterStatBoundary(c);
 const start=`calc(50% - ${height/2-tailShift}px)`,end=`calc(50% + ${height/2+tailShift}px)`;
 // Paint the two lines before the group without moving its icon, padding or text.
 const outset=key==='tokens'?12:18;
 const lead=refinedMobileFooter(c)&&key?`0 0 0 clamp(0px, (100cqw - ${STAT_GROUP_COMPACT_WIDTH}px) * ${outset} / 24, ${outset}px)`:null;
 return {...style,'border-image':`linear-gradient(transparent ${start}, ${color} ${start} ${end}, transparent ${end}) 0 1`,
  ...(lead?{'border-image-outset':lead}:{})};
}

export const FOOTER_BAR_SWIPE_GROUP={'flex-direction':'row-reverse','align-items':'center',gap:'6px'};
export const FOOTER_BAR_ARROW={'width':'25px','min-width':'25px'};

export function footerBarVisibleSwipeSelector(q){
  const message=q+':is(.last_mes,body.swipeAllMessages .mes)';
  const available=message+':where(body:not(.hideAllSwipeButtons) .mes)';
  return [
    available+'.swipes_visible > .swipe_left:not([hidden])',
    available+':is(.swipes_visible,.last_swipe) > .swipeRightBlock > .swipe_right:not([hidden])',
    message+' > .swipeRightBlock > .swipes-counter:not([hidden])',
  ].join(',');
}

