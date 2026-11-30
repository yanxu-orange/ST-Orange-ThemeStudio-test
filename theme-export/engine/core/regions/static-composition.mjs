import {regionZ} from '../../../../region-layers.mjs';
import {isOrnamentDivider} from '../../../../shape-assets.mjs';
import {Q,B,rule} from './shared.mjs';
import {footerCaptionDiagnostics,footerCaptionCss} from './footer-caption.mjs';
import {PAPER_FOOTER_SURFACE,paperFooterGeometry,paperFooterSpacingEnabled,mobilePaperFooter,desktopFooterOutlineEnabled,desktopFooterOutline} from '../../../../footer-bar.mjs';
import {paperFooterStatBoundary,paperFooterStatsEnabled,paperStatBoundaryX} from '../../../../footer-bar.mjs';
import {MOBILE_FOOTER_SPACING,mobileFooterBoundaryRight,mobileFooterOutline,mobileFooterOutlineWithoutArt,mobilePaperDetail,refinedMobileFooter} from '../../../../footer-bar.mjs';
export const MIN_CARD_WIDTH=200;
const active=(c,anchor,role)=>c.layers.filter(l=>l.visible&&l.anchor===anchor&&(l.scope==='both'||l.scope===role));
const fixedFooterImage=l=>l.anchor==='footer'&&['asset','custom'].includes(l.kind)&&l.imageSizing?.mode==='manual'&&
 l.imageSizing.fit==='fill'&&l.imageSizing.heightUnit==='px'&&!l.imageSizing.lockRatio;
export function staticCompositionDiagnostics(c){
 const errors=[...footerCaptionDiagnostics(c)],bad=(l,reason)=>errors.push({severity:'error',code:'STATIC_COMPOSITION',field:'layers.'+c.layers.indexOf(l),reason});
 if(c.layers.some(l=>l.visible&&l.anchor==='footer')&&2*c.cardPadding>=MIN_CARD_WIDTH)errors.push({severity:'error',code:'STATIC_COMPOSITION',field:'cardPadding',reason:'Footer content width must remain positive at the 200px minimum card width'});
 for(const role of ['ai','user'])if(active(c,'message',role).length>1)errors.push({severity:'error',code:'CAPACITY',field:'layers.message',reason:role+' needs more than one overall paint slot'});
 for(const l of c.layers.filter(l=>l.visible&&['message','footer'].includes(l.anchor))){
  if(!['asset','custom',...(l.anchor==='footer'?['shape']:[])].includes(l.kind)||l.rotation||l.imageSizing&&!fixedFooterImage(l)||l.heightPercent||l.vertical!=='top'||l.offsetUnit!=='px'||l.y<0)bad(l,'Only natural images or finite footer objects, unrotated top anchors and px offsets are supported');
  if(l.anchor==='footer'){
   if(l.opacity!==1||l.x<0||l.widthUnit==='percent'&&(l.x!==0||l.width>100)||l.widthUnit==='px'&&l.width+l.x>MIN_CARD_WIDTH-2*c.cardPadding)bad(l,'Footer backgrounds require opacity1 and guaranteed horizontal containment at the 200px minimum card width');
   if(l.kind==='shape'&&(l.shape!=='rectangle'&&!isOrnamentDivider(l.shape)||l.heightUnit!=='px'))bad(l,'Only explicit px-height footer rectangles and ornament dividers are supported');
   if(l.kind!=='shape'&&l.widthUnit==='percent'&&!fixedFooterImage(l))bad(l,'Percentage-width natural images require dynamic union rounding outside this finite contract; use an explicit pixel height');
  }
 }
 return errors;
}
export function staticCompositionCss(c,ctx){
 const out=[rule(Q+' > .swipeRightBlock',{'z-index':60})],P=c.cardPadding,paper=paperFooterSpacingEnabled(c),geometry=paperFooterGeometry(c),detail=mobilePaperDetail(c);
 for(const role of ['ai','user']){
  const selector=Q+`[is_user="${role==='user'}"]`,whole=active(c,'message',role)[0],footer=active(c,'footer',role);
  if(whole){const ix=c.layers.indexOf(whole),field=ctx.firstField('layers.'+ix+'.'),info=ctx.image(field),w=whole.widthUnit==='percent'?whole.width+'%':whole.width+'px',h=whole.widthUnit==='percent'?`calc(${whole.width/100*info.height/info.width} * var(--yj-static-card-width))`:whole.width*info.height/info.width+'px';out.push(rule(selector+'::before',{'--yj-static-card-width':'100cqw',content:'""',position:'absolute',[whole.side]:whole.x+'px',top:whole.y+'px',width:w,height:h,background:`${ctx.source(field)} center / 100% 100% no-repeat`,opacity:whole.opacity,'pointer-events':'none','z-index':2*regionZ(c,'overall','image:'+whole.id)+1,'clip-path':'none'}));}
  if(!footer.length&&!mobileFooterOutlineWithoutArt(c))continue;
  const width=l=>l.widthUnit==='percent'?`calc(${l.width/100} * var(--yj-static-footer-width))`:l.width+'px';
  const fixedHeight=l=>l.kind==='shape'?l.height:fixedFooterImage(l)?l.imageSizing.height:null;
  const ratio=l=>{const r=ctx.image(ctx.firstField('layers.'+c.layers.indexOf(l)+'.'));return r.height/r.width;};
  const size=l=>fixedHeight(l)!==null?fixedHeight(l)+'px':`calc(${width(l)} * ${ratio(l)})`;
  const height=(footer.length?Math.ceil(Math.max(...footer.map(l=>l.y+(fixedHeight(l)??l.width*ratio(l))))):0)+'px';
  const ordered=[...footer].sort((a,b)=>regionZ(c,'footer','image:'+b.id)-regionZ(c,'footer','image:'+a.id));
  const images=ordered.map(l=>ctx.source(ctx.firstField('layers.'+c.layers.indexOf(l)+'.')));
  const sizes=ordered.map(l=>`${width(l)} ${size(l)}`);
  const positions=ordered.map(l=>`${l.side} ${l.x}px top ${l.y}px`);
  const flowHeight=paper?`max(${height}, calc(${geometry.carrierTop}px + ${geometry.height}))`:height;
  if(paper){
   if(paperFooterStatsEnabled(c)&&(!mobilePaperFooter(c)||detail)){
    const color='var(--yj-paper-stats-boundary,transparent)',{height:boundaryHeight,tailShift}=paperFooterStatBoundary(c);
    images.push(`linear-gradient(${color},${color})`);
    sizes.push(`1px ${boundaryHeight}px`);
    positions.push(detail?`right ${mobileFooterBoundaryRight(c.nativeStyle.actions)}px top ${geometry.carrierTop+(MOBILE_FOOTER_SPACING.carrierHeight-boundaryHeight)/2+tailShift}px`
     :`left ${paperStatBoundaryX(P)} top calc(${geometry.carrierTop}px + (${geometry.height} - ${boundaryHeight}px) / 2)`);
   }
   images.push(detail?mobileFooterOutline(c):desktopFooterOutlineEnabled(c)?desktopFooterOutline:`linear-gradient(${PAPER_FOOTER_SURFACE},${PAPER_FOOTER_SURFACE})`);
   sizes.push(`100% ${geometry.height}`);
   positions.push(`center top ${geometry.carrierTop}px`);
  }
  // Resolve container lengths on B (whose query ancestor is the whole card), then inherit.
  out.push(rule(selector+' > .mes_block',{'--yj-static-footer-width':`calc(100cqw - ${2*P}px)`,'padding-bottom':P+'px'}),rule(selector+' > .mes_block::after',{content:'""',display:'block',position:'relative','box-sizing':'border-box',width:`calc(100% - ${2*P}px)`,height:flowHeight,'min-height':flowHeight,margin:`${paper?geometry.leading:12}px ${P}px ${refinedMobileFooter(c)?'3px':mobilePaperFooter(c)?'6px':'0'}`,padding:0,border:0,...(paper?{'border-radius':'0 0 10px 10px'}:{}),'pointer-events':'none',isolation:'isolate','z-index':0,'background-image':images.join(','),'background-size':sizes.join(','),'background-position':positions.join(','),'background-repeat':'no-repeat','background-origin':'border-box','background-clip':'border-box'}));
 }
 const caption=footerCaptionCss(c,ctx);
 return '@property --yj-static-card-width{syntax:"<length>";inherits:true;initial-value:0px}\n@property --yj-static-footer-width{syntax:"<length>";inherits:true;initial-value:0px}\n'+out.join('\n')+(caption?'\n'+caption:'');
}
