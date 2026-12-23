import {CHAT_CARD} from './chat-layout.mjs';
import {messageAnchors,messageAnchorScope,messageHeadingAnchors} from './theme-export-anchors.mjs';
import {REASONING_OVERLAY_DEFAULTS,overlayActionCss} from './reasoning-avatar-entry.mjs';

const rule=(target,styles)=>'html '+target+'{'+Object.entries(styles).map(([k,v])=>k+':'+v+'!important').join(';')+'}';

export function staticReasoningEntry(values,nativeContent) {
  const {title} = values.reasoningStyle ?? {};
  const overlay=title?.overlay;
  if (overlay?.mode!=='avatar'||title.background?.mode!=='image'||(title.background.opacity ?? 100)<=0) return '';
  const {center,rise,size,minWidth}={...REASONING_OVERLAY_DEFAULTS,...overlay};
  const card=CHAT_CARD+'.reasoning:not(.selected)', block=card+' > .mes_block';
  const details=' > details.mes_reasoning_details'+nativeContent+':not([data-state="thinking"],:has(.reasoning_edit_textarea))';
  const entry=' > summary > .mes_reasoning_header_block > .mes_reasoning_header';
  const stage='body:not(.documentstyle,.hideChatAvatars) ';
  const target=stage+block+details+entry;
  // The generic message-decoration rule includes #curEditTextarea in its :is()
  // specificity even on summaries. Match the existing chat ID twice to outrank it.
  const overlaySummary=(stage+block+details+' > summary').replace('#chat','#chat#chat');
  const {reasoningCard:base,head}=messageAnchors;
  const design=values.avatarScale?.width;
  const length=value=>design ? Number((100*value/design).toFixed(6))+'cqi' : value+'px';
  // A grid heading has zero width. Use the card's content width and the
  // summary's own offset, just like the preview's avatar region.
  const grid=values.messageGrid;
  const minCard=Math.max(minWidth,size,32);
  return '@supports (anchor-scope: '+base+') and (left:anchor(left)){\n'+
    rule(stage+card,{'anchor-name':base,'anchor-scope':messageAnchorScope,'container-type':'inline-size','container-name':'huijing-reasoning-card'})+'\n'+
    '@container huijing-reasoning-card (min-width:'+minCard+'px){\n'+[
      rule(stage+block,{overflow:'visible'}),
      overlayActionCss('html '+stage+block+details+'[open] > summary'),
      rule(stage+block+' > .ch_name',{'anchor-name':messageHeadingAnchors}),
      // Raise the summary’s context, not just the icon, above the portrait.
      rule(stage+block+details+' > summary',{overflow:'visible',position:'relative'}),
      rule(overlaySummary,{'z-index':73}),
      rule(stage+block+details+':not([open]) > summary',{'min-height':'1px',height:'1px',padding:0}),
      rule(target,{position:'absolute','position-anchor':head,inset:'auto',
        ...(grid?{
          top:'-'+(Math.max(rise,size/2)+(grid.thinkTop??0))+'px',
          right:'calc(50% + '+(50-center)+'cqi)',
        }:values.cardLayout?.footerBar?{
          top:'calc(0px - '+length(Math.max(rise,size/2))+')',right:(100-center)+'%',
        }:{
          top:'calc(anchor('+head+' bottom) - '+length(Math.max(rise,size/2))+')',
          right:'calc(anchor('+head+' right) + '+(100-center)+'cqi)',
        }),
        'inline-size':length(size),'block-size':length(size),
        'min-block-size':'0','max-inline-size':'none',margin:0,padding:0,
        transform:'translate(50%,-50%)','z-index':72}),
      rule(target+' > :is(.mes_reasoning_header_title,.mes_reasoning_arrow)',{
        position:'absolute',width:'1px',height:'1px',overflow:'hidden','clip-path':'inset(50%)','white-space':'nowrap'}),
      rule(stage+block+details+' > summary:focus-visible > .mes_reasoning_header_block > .mes_reasoning_header',
        {outline:'2px solid currentColor','outline-offset':'2px'}),
    ].join('\n')+'\n}}';
}
