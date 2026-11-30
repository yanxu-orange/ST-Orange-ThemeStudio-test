import {hasFooterCaption} from '../core/regions/footer-caption.mjs';
import {actionDisplay,actionDisplayCss,actionPlaceholder} from './action-display.mjs';
import {paragraphBoundarySelector} from '../controls-formulas/body-boundary-r4.mjs';
import {Q,H,B,rule,esc} from '../core/regions/shared.mjs';
import {headerSpacer} from '../controls-layout/proof-rules.mjs';
import {FOOTER_BAR_ARROW,paperFooterGeometry,paperFooterSpacingEnabled,mobileFooterOutlineWithoutArt} from '../../../footer-bar.mjs';
export function readingControlsCss(c,{includeActions=true,displayModes=false,nativeArrows=false,ctx}={}){
 const {actions:a,stats:s,swipe:w}=c.nativeStyle,P=c.cardPadding,W='var(--yj-controls-width)',pct=n=>`calc(${n/100} * ${W})`,x=n=>`calc(${P}px + ${pct(n)})`,top=y=>`calc(var(--yj-footer-leading,12px) + ${y}px)`;
 const floor=Q+'[mesid]:not([mesid=""])::after',normal=H+' > .mes_buttons',editing=H+' > .mes_edit_buttons',tray=normal+' > .extraMesButtons';
 const out=[`@property --yj-controls-width{syntax:"<length>";inherits:true;initial-value:0px}`,`${H} .mes_button{min-width:24px;min-height:24px}`,
 rule(B,{'--yj-controls-width':`calc(100cqw - ${2*P}px)`}),rule(Q+' > .mesAvatarWrapper',{'--yj-controls-width':`calc(100cqw - ${2*P}px)`}),
 // Q cannot query itself; floor uses native available width percentages instead of this variable.
 rule(floor,{position:'relative','grid-row':7,'grid-column':'1 / -1','align-self':'start','justify-self':'start',left:'auto',right:'auto',top:'auto',bottom:'auto',width:'max-content','max-width':`calc((100% - ${2*P}px) / 3)`,'white-space':'nowrap',overflow:'hidden','text-overflow':'ellipsis',margin:`${top(s.floor.y)} 0 8px ${P}px`,content:esc(s.floor.prefix)+' attr(mesid) '+esc(s.floor.suffix),font:`${s.size}px/1.5 sans-serif`,color:s.color==='auto'?c.timeColor:s.color})
];
 if(includeActions)out.push(rule(normal,{position:'relative',left:'auto',top:'auto',right:'auto',bottom:'auto','justify-self':'start','justify-content':'flex-start','align-items':'flex-start','box-sizing':'border-box',width:'max-content','max-width':W,margin:`${top(a.edit.y)} 0 8px ${x(a.edit.x)}`,padding:'0 0 2px','column-gap':'6px','row-gap':0,'flex-wrap':'wrap',overflow:'visible','z-index':60}),
 rule(editing,{position:'relative',left:'auto',top:'auto',right:'auto',bottom:'auto','grid-row':8,'justify-self':'start','justify-content':'flex-start','align-items':'flex-start','box-sizing':'border-box',width:'max-content','max-width':W,margin:`0px 0 8px ${P}px`,padding:'0 0 5px','column-gap':'5px','row-gap':'5px','flex-wrap':'wrap',overflow:'visible','z-index':62}));
 {for(const role of ['false','true'])out.push(rule(Q+`[is_user="${role}"]`,{'grid-template-rows':'repeat(8,auto)'}));out.push(rule(editing+' > .menu_button',{'flex-shrink':0}));}
 const label={display:'inline','font-family':c.font,'font-size':a.size+'px','line-height':1.5,'white-space':'pre-wrap','overflow-wrap':'anywhere','pointer-events':'none'};
 // A persistent, intrinsic more-label box; never read its width with script or approximate it as ch.
 const phantom={content:esc(a.more.text),display:'block',visibility:'hidden','box-sizing':'border-box',width:'max-content','min-width':'25px','min-height':'24px',padding:'1px 3px',margin:0,order:0,'flex-shrink':0,'font-family':c.font,'font-size':a.size+'px','line-height':1.5,'font-weight':900,'font-style':'normal','letter-spacing':'normal','white-space':'pre-wrap','overflow-wrap':'anywhere','pointer-events':'none'};
 if(displayModes)Object.assign(phantom,actionPlaceholder(c,a.more));
 if(includeActions){out.push(rule(normal+'::before',phantom),
 rule(normal+' > .mes_edit',{position:'static',order:0,'flex-shrink':0,margin:0}),
 rule(normal+' > .extraMesButtonsHint',{position:'absolute',left:`calc(${pct(a.more.x-a.edit.x)} + 1px)`,top:`${a.more.y-a.edit.y+1}px`,right:'auto',bottom:'auto'}),
 rule(normal+'::after',{content:'none'}),rule(normal+':has(> .extraMesButtons.visible)',{'padding-bottom':0}),rule(normal+':has(> .extraMesButtons.visible)::after',{content:'""',display:'block',order:1,'flex-basis':'100%',height:'6px',padding:0,margin:0}),
 rule(tray,{position:'relative',left:pct(a.more.x-a.edit.x),top:'auto',right:'auto',bottom:'auto',order:2,'flex':'0 0 auto',width:'max-content','max-width':W,'box-sizing':'border-box','justify-content':'flex-end','column-gap':'6px','row-gap':'6px','flex-wrap':'wrap',transform:`translateX(min(0px,calc(${pct(100-a.more.x)} - 100%)))`,margin:0,overflow:'visible'}));
 if(displayModes){for(const [key,v]of [['edit',a.edit],['more',a.more]]){const selector=normal+' > '+(key==='edit'?'.mes_edit':'.extraMesButtonsHint');if(key==='edit'&&actionDisplay(a,v).mode==='icon')out.push(rule(selector,{position:'relative'}));out.push(actionDisplayCss(selector,c,v,key,ctx));}}
 else for(const [key,text]of [['.mes_edit',a.edit.text],['.extraMesButtonsHint',a.more.text]])out.push(rule(normal+' > '+key,{'font-size':0,width:'max-content','min-width':'25px',color:a.color==='auto'?c.accent:a.color,filter:'none','text-shadow':'none'}),rule(normal+' > '+key+'::before',{content:'none',display:'none'}),rule(normal+' > '+key+'::after',{...label,content:esc(text)}));
 out.push(rule(normal+' :is(.mes_button,.menu_button),'+editing+' :is(.mes_button,.menu_button)',{color:a.color==='auto'?c.accent:a.color,filter:'none','text-shadow':'none'}),
 rule(normal+' :is(.mes_button,.menu_button):not(:disabled):not([aria-disabled=true]):not(.disabled),'+editing+' :is(.mes_button,.menu_button):not(:disabled):not([aria-disabled=true]):not(.disabled)',{opacity:1}),
 rule(tray+' > .mes_button,'+editing+' > .menu_button',{'font-size':a.size+'px'}));
 }
 for(const [key,selector]of [['time','.mes_timer'],['tokens','.tokenCounterDisplay']]){const v=s[key],node=Q+' > .mesAvatarWrapper > '+selector,align={left:'start',center:'center',right:'end'}[v.anchor];out.push(rule(node,{position:'relative','grid-row':7,'grid-column':'1 / -1','align-self':'start','justify-self':align,left:'auto',right:'auto',top:'auto',bottom:'auto',width:'max-content','max-width':`calc(${W} / 3)`,margin:`${top(v.y)} ${P}px 8px`,padding:0,font:`${s.size}px/1.5 sans-serif`,'white-space':'nowrap',overflow:'hidden','text-overflow':'ellipsis',color:s.color==='auto'?c.timeColor:s.color}),rule(node+':empty',{display:'none'}));if(v.label?.text)out.push(rule(node+'::before',{content:esc(v.label.text),display:'inline','margin-right':v.label.gap+'px','pointer-events':'none'}));}
 const latest=':not([is_user="true"]):not(:has(~ .mes:not([is_user="true"]):not([is_system="true"]):not(.smallSysMes)))',historical=':is([is_user="true"],:has(~ .mes:not([is_user="true"]):not([is_system="true"]):not(.smallSysMes)))';
 if(w.hideHistory)out.push(rule(Q+historical+' .swipes-counter',{display:'none'}));if(w.hideLatest)out.push(rule(Q+latest+' .swipes-counter',{display:'none'}));
 const start=`calc(${w.x}% + ${P*(1-2*w.x/100)}px)`,remain=`calc(${pct(100-w.x)} - ${w.gap}px)`,cap=`calc(${remain} / 2)`;
 for(const role of ['false','true'])out.push(rule(Q+`[is_user="${role}"]`,{'grid-template-columns':`${start} max-content var(--yj-reading-swipe-gap,${w.gap}px) max-content minmax(0,1fr)`,'column-gap':0,'--yj-reading-swipe-gap':w.gap+'px'}));
 for(const [sel,col]of [['.swipe_left',2],['.swipeRightBlock',4]])out.push(rule(Q+' > '+sel,{position:'relative','grid-row':7,'grid-column':col,'--yj-controls-width':`calc(100cqw - ${2*P}px)`,'align-self':'start','justify-self':'start',left:'auto',right:'auto',top:'auto',bottom:'auto',width:'max-content','max-width':cap,margin:`${top(w.y)} 0 8px`,'white-space':'normal','overflow-wrap':'anywhere','z-index':60}));
 out.push(rule(Q+' .swipe_right',{'max-width':'100%','white-space':'normal','overflow-wrap':'anywhere'}));
 for(const [sel,text]of [['.swipe_left',w.left.text],['.swipe_right',w.right.text]]){
  if(nativeArrows)out.push(rule(Q+' '+sel,{...FOOTER_BAR_ARROW,'font-size':w.size+'px',color:w.color==='auto'?c.accent:w.color}));
  else out.push(rule(Q+' '+sel,{'font-size':0,width:'max-content','min-width':'25px',color:w.color==='auto'?c.accent:w.color}),rule(Q+' '+sel+'::before',{content:'none',display:'none'}),rule(Q+' '+sel+'::after',{...label,'font-size':w.size+'px',content:esc(text)}));
 }
 // Runtime swipeContentBox excludes the counter's bottom margin from measured reserve.
 out.push(rule(Q+' .swipes-counter',{'font-size':w.size+'px',color:w.color==='auto'?c.accent:w.color,'margin-bottom':0}));
 // Mirror known native hidden states only for row contribution; never make a forbidden arrow visible.
 const zero={'width':0,'min-width':0,'max-width':0,overflow:'hidden','height':0,'min-height':0,'margin-top':0,'margin-bottom':0,'padding-top':0,'padding-bottom':0};
 out.push(rule('body:not(.swipeAllMessages) '+Q+':not(.last_mes) > .swipe_left,'+Q+':not(.swipes_visible) > .swipe_left,body.hideAllSwipeButtons '+Q+' > .swipe_left,'+Q+' > .swipe_left[hidden]',zero),rule('body:not(.swipeAllMessages) '+Q+':not(.last_mes) > .swipeRightBlock',zero));
 const counterOff=[...(w.hideHistory?[historical]:[]),...(w.hideLatest?[latest]:[]),':has(> .swipeRightBlock > .swipes-counter[hidden])'];
 const rightOff=[':not(.swipes_visible):not(.last_swipe)',':has(> .swipeRightBlock > .swipe_right[hidden])'];
 for(const counter of counterOff){out.push(rule(rightOff.map(right=>Q+counter+right+' > .swipeRightBlock').join(',')+',body.hideAllSwipeButtons '+Q+counter+' > .swipeRightBlock',zero));}
 const hiddenLeft=['body:not(.swipeAllMessages) '+Q+':not(.last_mes)',Q+':not(.swipes_visible)','body.hideAllSwipeButtons '+Q,Q+':has(> .swipe_left[hidden])'];
 out.push(rule(hiddenLeft.join(','),{'--yj-reading-swipe-gap':'0px'}));
 const full=[B+' > .mes_reasoning_details',B+' > .mes_text',B+' > .mes_media_wrapper',B+' > .mes_file_wrapper',B+' > .mes_bias',B+'::after',headerSpacer(Q,c),normal,editing];for(const role of ['false','true'])out.push(rule(full.map(sel=>sel.replace(Q,Q+`[is_user="${role}"]`)).join(','),{'grid-column':'1 / -1'}));
 return readingBoundaryRules(c)+'\n'+'/* Bounded reading controls: native nodes, intrinsic swipe columns, safe editor row. */\n'+out.join('\n');
}

function readingBoundaryRules(c){const out=[],matched=paragraphBoundarySelector(),leading=paperFooterSpacingEnabled(c)?paperFooterGeometry(c).leading:12;for(const role of ['ai','user']){const q=Q+`[is_user="${role==='user'}"]`,hasArt=c.layers.some(l=>l.visible&&l.anchor==='footer'&&(l.scope==='both'||l.scope===role)),gap=hasArt||hasFooterCaption(c,role)||mobileFooterOutlineWithoutArt(c)?leading:0;out.push(rule(q,{'--yj-footer-leading':gap+'px'}),rule(matched+`[is_user="${role==='user'}"]`,{'--yj-footer-leading':'0px'}),rule(matched+`[is_user="${role==='user'}"] > .mes_block > .mes_text > p:last-child`,{'margin-bottom':0}),rule(matched+`[is_user="${role==='user'}"] > .mes_block > .mes_text`,{'margin-bottom':Math.max(c.bodyParagraphGap,gap)+'px'}),rule(q+' > .mes_block::after',{'margin-top':'var(--yj-footer-leading,0px)'}));}return out.join('\n');}

export function readingSafetyCss(c){const normal=H+' > .mes_buttons',editing=H+' > .mes_edit_buttons',open=normal+':has(> .extraMesButtons.visible)',flag=Q+'[bookmark_link]:not([bookmark_link=""]) > .mes_block > .ch_name > .mes_buttons',safe=open+','+flag,W='var(--yj-controls-width)',P=c.cardPadding;return [rule(normal+','+editing,{transition:'none'}),rule(safe,{'grid-row':8,'margin-top':0,'margin-left':P+'px','max-width':W}),rule(open+'::before,'+flag+'::before',{content:'none',display:'none'}),rule(open+' > .extraMesButtonsHint,'+flag+' > .extraMesButtonsHint',{position:'static',left:'auto',top:'auto',order:1}),rule(normal+' > .mes_bookmark',{order:2,flex:'0 0 100%',width:'100%','box-sizing':'border-box','margin-top':'6px','min-height':'24px','font-size':c.nativeStyle.actions.size+'px'}),rule(open+'::after,'+flag+'::after',{order:3}),rule(open+' > .extraMesButtons,'+flag+' > .extraMesButtons',{order:4,left:0,transform:'none','max-width':W})].join('\n');}
