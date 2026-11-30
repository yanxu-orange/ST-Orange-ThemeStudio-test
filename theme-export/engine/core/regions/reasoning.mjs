import {Q,rule,esc} from './shared.mjs';
import {reasoningHeaderOverlayCss} from '../../../../reasoning.mjs';
import {reasoningActionsCss} from '../../../../reasoning-actions.mjs';
export function reasoningCss(c,ctx){
 const e=c.reasoningStyle.entry,b=c.reasoningStyle.body,g=e.geometry,a=e.background,t=b.container,root=Q+' .mes_reasoning_details',entry=root+' .mes_reasoning_header',title=entry+' .mes_reasoning_header_title',body=root+' .mes_reasoning',fonts=ctx.formatTypography;
 const typo=(v,part)=>({'font-family':part==='entry'?fonts.reasoningEntryFont:fonts.reasoningBodyFont,'font-size':`calc(${part==='entry'?fonts.reasoningEntrySize:fonts.reasoningBodySize} * var(--fontScale,1))`,'font-weight':v.weight==='auto'?400:v.weight,color:v.color==='auto'?(part==='entry'?c.accent:c.text):v.color,'line-height':part==='entry'?1.6:1.8});
 // Original cards keep authored fixed padding; the export's zero-padding query card
 // restores that space here, in addition to ST1.18/1.19's native 30px right margin.
 const out=[rule(root,{margin:`0 ${c.cardPadding+30}px 0 ${c.cardPadding}px`}),rule(root+' > .mes_reasoning_summary',{display:'flex',cursor:'pointer','box-sizing':'border-box','min-width':0,'max-width':'100%',margin:0,padding:0,gap:'8px','flex-wrap':'nowrap'}),rule(root+' .mes_reasoning_header_block',{display:'block',flex:1,'min-width':0}),
 rule(entry,{position:'relative',display:'flex','box-sizing':'border-box',gap:'8px','flex-wrap':'nowrap','align-items':'baseline','min-width':0,'max-width':'100%',width:g.width==='auto'?'auto':g.width+'%','min-height':g.minHeight+'px',padding:`${g.paddingY}px ${g.paddingX}px`,margin:0,border:0,'border-radius':g.radius+'px',background:'transparent',...typo(e,'entry'),'overflow-wrap':'anywhere'}),
 rule(entry+' > *',{position:'relative','z-index':1}),rule(entry+' .mes_reasoning_arrow',{display:e.showArrow?'inline-block':'none',position:'static','flex':'0 0 auto','align-self':'center',transform:'none','margin-left':'8px'}),rule(Q+' .mes_reasoning_details:not([open]) .mes_reasoning_arrow',{transform:'rotate(180deg)'}),
 rule(title,{display:'block',flex:1,'min-width':0,'font-size':0,'line-height':0}),
 rule(title+'::before',{content:esc(e.content),display:'block',...typo(e,'entry'),transform:`translate(${e.labelPosition.x}px,${e.labelPosition.y}px)`,'white-space':'pre-wrap','overflow-wrap':'anywhere'}),
 rule(title+'[data-duration]:not([data-duration="unknown"]):not([data-duration=""]):not([data-duration="null"])::before',{content:`${esc(e.content+' · ')} attr(data-duration) " s"`}),
 rule(title+'::after',{content:e.secondary?.content?esc(e.secondary.content):'none',display:e.secondary?.content?'block':'none','font-family':fonts.reasoningEntryFont,'font-size':`calc(${e.secondary?.size||12}px * var(--fontScale,1))`,color:e.secondary?.color==='auto'?'inherit':e.secondary?.color||e.color,'line-height':1.6,'text-align':e.secondary?.align||'right','white-space':'pre-wrap','overflow-wrap':'anywhere'}),
 rule(body,{position:'relative','box-sizing':'border-box','min-width':0,margin:'8px 0',padding:`${t.paddingY}px ${t.paddingX}px`,border:`${t.borderWidth}px ${t.borderStyle} ${t.borderColor}`,'border-radius':t.radius+'px',background:t.background==='color'?t.color:'transparent',...typo(b,'body'),'overflow-wrap':'anywhere',overflow:'visible'}),
 rule(body+' :is(em,i,q,u,strong,b,blockquote)',{color:'inherit'}),rule(body+' > p',{'font-family':'inherit','font-size':'inherit','line-height':'inherit',color:'inherit'}),rule(root+' .reasoning_edit_textarea',typo(b,'body'))];
 if(a.mode!=='none'){const field=ctx.firstField('reasoningStyle.entry.background.source.');out.push(rule(entry+'::before',{content:'""',position:'absolute',inset:0,'z-index':0,'pointer-events':'none','border-radius':'inherit','background-color':a.mode==='color'?a.color:'transparent','background-image':a.mode==='image'?ctx.source(field):'none','background-size':a.fit,'background-position':`${a.x}% ${a.y}%`,'background-repeat':'no-repeat',opacity:a.opacity}));}
 const overlay=reasoningHeaderOverlayCss(Q,c,true);
 if(overlay)out.push(overlay);
 const actions=reasoningActionsCss(Q,c,(_button,field)=>ctx.source(field));
 if(actions)out.push(actions);
 return out.join('\n');
}
