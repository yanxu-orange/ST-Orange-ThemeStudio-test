import {CHAT_CARD} from './chat-layout.mjs';
import {messageAnchors,messageAnchorScope,messageHeadingAnchors} from './theme-export-anchors.mjs';
import {REASONING_OVERLAY_DEFAULTS,overlayActionCss,usesReasoningIcon} from './reasoning-avatar-entry.mjs';

const emit=(target,styles)=>target+'{'+Object.entries(styles).map(([k,v])=>k+':'+v+'!important').join(';')+'}';

const rule=(target,styles)=>emit('html '+target,styles);

export function staticReasoningEntry(values,nativeContent) {
  if (!nativeContent) return "";
  const {title} = values.reasoningStyle ?? {};
  const overlay=title?.overlay;
  if (!usesReasoningIcon(title)) return textReasoningEntry('html',values,nativeContent);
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
          top:design?'calc(0px - '+length(Math.max(rise,size/2))+' - '+(grid.thinkTop??0)+'px)':'-'+(Math.max(rise,size/2)+(grid.thinkTop??0))+'px',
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

// Preview and standalone themes use the same anchors. Keep the live header
// inside its summary so the native toggle and editing states remain intact.
export function textReasoningEntry(scope,values,nativeContent){
  const title=values?.reasoningStyle?.title;
  const overlay=title?.overlay;
  if (!overlay?.mode) return '';
  const grid=values.messageGrid, pair=overlay.mode==='time';
  if(pair && grid && (!grid.show[5]||!grid.g.some(g=>g.a.includes(5))))return '';
  const {center,rise,minWidth}={...REASONING_OVERLAY_DEFAULTS,...overlay};
  const {reasoningCard:base,head,reasoningTime:time}=messageAnchors;
  const card=scope+' body:not(.documentstyle,.hideChatAvatars) '+CHAT_CARD.replace('#chat','#chat#chat')+
    '.reasoning:not(.selected)'+(pair?':has(> .mes_block > .ch_name .timestamp:not([hidden],.displayNone,:empty))':'');
  const block=card+' > .mes_block';
  const details=' > details.mes_reasoning_details'+nativeContent+':not([data-state="thinking"],:has(.reasoning_edit_textarea))';
  const summary=block+details+' > summary';
  const entry=summary+' > .mes_reasoning_header_block > .mes_reasoning_header';
  const css=[
    emit(block,{overflow:'visible'}),
    emit(block+' > .ch_name',{'anchor-name':messageHeadingAnchors}),
    // A positioned summary isolates absolute timestamps from their CSS anchor.
    emit(summary,{position:pair?'static':'relative',overflow:'visible','z-index':73}),
    emit(block+details+':not([open]) > summary',{height:'1px','min-height':0,padding:0}),
    pair?'':overlayActionCss(block+details+'[open] > summary')
  ];
  const design=values.avatarScale?.width;
  const offset=design?(100*rise/design)+'cqi':rise+'px';
  // Native cards have only one line above the body. Reserve movement room
  // independently of rise; otherwise changing rise would grow the row instead.
  if(!pair&&!grid)css.push(emit(block+' > .ch_name',{'min-height':'max(94px,calc('+offset+' + 2.8em))'}));
  const position={
    position:'absolute',inset:'auto',margin:0,'z-index':74,'box-sizing':'border-box',
    'inline-size':'max-content','max-inline-size':'100cqi','min-inline-size':0,
    'overflow-wrap':'anywhere','white-space':'normal',
    top:grid?'calc(0px - '+offset+' - '+(grid.thinkTop??0)+'px)':'calc(anchor('+head+' bottom, 0px) - '+offset+')',
    left:grid?'calc(50% + '+(center-50)+'cqi)':center+'%',transform:'translate(-'+center+'%,-50%)'
  };
  if(pair){
    const region=grid?.g.find(g=>g.a.includes(5));
    const f=region?(region.a.indexOf(5)%region.c+.5)/region.c:.5;
    const dx=grid?.off[5][0]??0;
    const centered=!!grid && f===.5&&Math.abs(dx)<60;
    const before=f>.5||f===.5&&!centered&&dx>0;
    const stamp=block+' > .ch_name .timestamp';
    css.push(emit(stamp,{'anchor-name':time,...(grid&&centered?{
      left:'calc(50% + '+(dx-4)+'px)',right:'auto',transform:'translate(-100%,-50%)','max-inline-size':'calc(48cqi - '+Math.max(0,-dx)+'px)',
      overflow:'hidden','text-overflow':'ellipsis'
    }:{})}));
    Object.assign(position,{
      top:'anchor('+time+' center, -20px)',
      left:'calc(anchor('+time+(before?' left, 50%) - 6px)':' right, 50%) + 6px)'),
      transform:'translate('+(before?'-100%':'0')+',-50%)','max-inline-size':centered?'calc(47cqi - '+Math.max(0,dx)+'px)':'47cqi',
      ...(title.paddingX===undefined?{'padding-inline':'4px'}:{}),
      ...(title.paddingY===undefined?{'padding-block':'2px'}:{})
    });
  }
  css.push(emit(entry,position));
  if(title.content&&title.size===undefined)css.push(emit(entry+' > .mes_reasoning_header_title::before',
    {'font-size':'calc(.9 * var(--mainFontSize,16px))'}));
  return '@supports (anchor-scope:'+base+') and (top:anchor(center)){\n'+
    emit(card,{'anchor-name':base,'anchor-scope':messageAnchorScope,'container-type':'inline-size','container-name':'huijing-reasoning-card'})+
    '\n@container huijing-reasoning-card (min-width:'+(pair?0:minWidth)+'px){\n'+css.join('\n')+'\n}}';
}
