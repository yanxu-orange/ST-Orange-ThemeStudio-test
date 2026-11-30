import {actionDisplay} from './action-display.mjs';
import {hasNativeArt,nativeArtDimensions} from '../../../native-art.mjs';
import {statArtworkHeight} from './native-artwork.mjs';
export function assessReading(c,{includeActions=true,allowModes=false}={}){
 const ns=c.nativeStyle,diagnostics=[],fieldCoverage=[],bad=(field,reason)=>diagnostics.push({severity:'error',code:'NATIVE_CONTROLS_UNSUPPORTED',field,reason}),check=(field,ok,reason)=>{fieldCoverage.push({field,owner:'reading-native-controls',status:ok?'consumed':'unsupported',reason});if(!ok)bad(field,reason);},within=(v,a,b)=>Number.isFinite(v)&&v>=a&&v<=b;
 check('cardPadding',c.cardPadding<=24,'Reading controls require padding<=24 and client width>=320');
 for(const g of includeActions?['actions','stats']:['stats'])check('nativeStyle.'+g+'.design',ns[g].design!=='separate','Only unified reading controls are implemented');
 for(const [g,min,max]of (includeActions?[['actions',10,18],['stats',10,14],['swipe',10,18]]:[['stats',10,14],['swipe',10,18]]))check('nativeStyle.'+g+'.size',within(ns[g].size,min,max),'Reading control font size is outside the bounded range');
 if(includeActions){for(const key of ['edit','more']){const v=ns.actions[key],p='nativeStyle.actions.'+key;for(const [k,ok]of Object.entries({position:v.position==='footer',anchor:v.anchor==='top',mode:allowModes||v.mode==='text',text:allowModes&&actionDisplay(ns.actions,v).mode!=='text'||!!v.text.trim()&&!/[\r\n]/.test(v.text)&&v.text.length<=4,y:within(v.y,24,64)&&v.y===ns.actions.edit.y,x:within(v.x,key==='edit'?-12:0,key==='edit'?35:30)}))check(p+'.'+k,ok,'Reading actions require footer/top text labels and bounded coordinates');}
 check('nativeStyle.actions.more.x',ns.actions.more.x>ns.actions.edit.x,'More must follow the Edit coordinate in the reading layout');}
 for(const [key,anchor]of [['floor','left'],['time','right'],['tokens','center']]){const v=ns.stats[key],p='nativeStyle.stats.'+key;for(const [k,ok]of Object.entries({position:v.position==='footer',anchor:v.anchor===anchor,x:v.x===0,y:within(v.y,0,16)&&v.y+statArtworkHeight(v,ns.stats.size)<=(includeActions?Math.min(ns.actions.edit.y,ns.swipe.y):ns.swipe.y),valueStyle:v.valueStyle==null,label:key==='floor'?v.label==null:v.label==null||v.label.style==null&&v.label.text.length<=12&&v.label.gap<=8}))check(p+'.'+k,ok,'Reading stats require left/center/right anchors, short plain labels and no overlap with action row');}
 for(const k of ['prefix','suffix'])check('nativeStyle.stats.floor.'+k,!/[\r\n]/.test(ns.stats.floor[k])&&ns.stats.floor[k].length<=12,'Reading floor labels must be short single-line strings');
 const w=ns.swipe;for(const [k,ok]of Object.entries({position:w.position==='footer',layout:w.layout==='compact',x:within(w.x,45,60),y:within(w.y,24,80),gap:within(w.gap,4,20),counter:w.counter==null,hideHistoryControls:!w.hideHistoryControls}))check('nativeStyle.swipe.'+k,ok,'Reading compact swipes require bounded footer coordinates and native group counter');
 if(includeActions)check('nativeStyle.actions.more.x',ns.actions.more.x<=w.x-15,'More must leave space before compact swipe controls');
 for(const side of ['left','right']){
  const v=w[side],art=hasNativeArt(v);
  const cap=((1-w.x/100)*(320-2*c.cardPadding)-w.gap)/2;
  check('nativeStyle.swipe.'+side,art?Math.max(25,nativeArtDimensions(v,Math.max(16,w.size)).width)<=cap: v.mode==='text'&&!!v.text.trim()&&!/[\r\n]/.test(v.text)&&v.text.length<=8&&v.valueStyle==null,'Reading swipes require a short label or artwork that fits at 320px');
 }
 for(const group of includeActions?['actions','stats','swipe']:['stats','swipe'])fieldCoverage.push({field:'nativeStyle.'+group,owner:'reading-native-controls',status:diagnostics.some(d=>d.field.startsWith('nativeStyle.'+group))?'unsupported':'consumed',reason:'Bounded text layout; image/icon-only inactive fields remain inactive, native values/events preserved'});
 if(allowModes){const available=(320-2*c.cardPadding),width=v=>{const m=actionDisplay(ns.actions,v);return m.mode==='text'?Math.max(25,v.text.length*ns.actions.size*1.25+6):m.mode==='default'?24:m.size;},mw=width(ns.actions.more),ew=width(ns.actions.edit);check('nativeStyle.actions',ns.actions.edit.position==='footer'&&mw+6+ns.actions.edit.x*available/100+ew<=w.x*available/100-8&&ns.actions.more.x*available/100+mw<=w.x*available/100-8,'Visual footer trigger occupancy must precede compact swipes at the320px contract width');}
 return {mode:diagnostics.length?'unsupported':'finite-footer',layout:allowModes?'reading-visual':'reading',diagnostics,fieldCoverage};
}
