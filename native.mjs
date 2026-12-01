import {cardPadding} from './body-card.mjs';
import {validateSwipeExtras,swipeExtraRules,parseSwipeCounter,swipeVisualAlignmentRules} from './native-swipe-style.mjs';
import {validateStatStyle,validateStatLabel,nativeStatRules,resolveNativeStats} from './native-stat-style.mjs';
import {styleIconElement} from './icon-style.mjs';
import {NATIVE_ART_FIELDS,NATIVE_IMAGE_DIMENSIONS,NATIVE_ART_MODES,validateNativeArt,validateStatArt,nativeImageUrl,nativeIconUrl,effectiveNativeMode,nativeArtDimensions,hasNativeArt,STAT_ART_SIZE} from './native-art.mjs';
import {runLayoutPass} from './layout-pass.mjs';
import {placeBeforeLantaiFloorTail} from './lantai-floor-tail.mjs';
export {nativeImageUrl,nativeIconUrl,effectiveNativeMode} from './native-art.mjs';
import {FOOTER_BAR_ARROW,FOOTER_BAR_BUTTON,FOOTER_BAR_GAP,FOOTER_BAR_STAT_GAP,FOOTER_BAR_SWIPE_GROUP,PAPER_FOOTER_SURFACE,footerBarButtonStyle,footerBarEnabled,footerBarStatStyle,footerBarStatWidth,footerBarVisibleSwipeSelector,footerStatSeparatorCss,paperFooterButtonWidth,paperFooterLabelStyle} from './footer-bar.mjs';
import {PAPER_FOOTER_SPACING,PAPER_STATS_MAX_COLUMN,PAPER_STATS_COMPACT_WIDTH,paperFooterGeometry,paperFooterOffsets,paperFooterSpacingEnabled,paperFooterStatsEnabled,paperStatDivider,paperStatInset,MOBILE_FOOTER_SPACING,mobilePaperFooter,mobileFooterExtra,desktopFooterOutlineEnabled,desktopFooterOutline} from './footer-bar.mjs';
import {PAPER_STATS_BOUNDARY_MIN_WIDTH,paperFooterStatBoundary,paperStatBoundaryX} from './footer-bar.mjs';
import {MOBILE_FOOTER_DETAIL,mobilePaperDetail,mobileFooterOutline,mobileFooterBoundaryRight,mobileStatDividerStyle,mobileStatGroupGap,mobileFooterActionInset,mobileFooterCarrierHeight,refinedMobileFooter,mobileFooterBottomGap,mobileFooterCardBottom} from './footer-bar.mjs';
const point={position:'header',x:0,y:0};
const actionPoint={...point,anchor:'top'};
const statKeys=['floor','time','tokens'];
export const NATIVE_DEFAULTS={actions:{size:15,color:'auto',edit:{...actionPoint,mode:'default',text:'编辑',source:null,imageSize:23},more:{...actionPoint,mode:'default',text:'更多',source:null,imageSize:23}},stats:{size:11,color:'auto',floor:{...point,prefix:'#',suffix:''},time:{...point},tokens:{...point}},swipe:{size:15,color:'auto',gap:6,x:0,y:0,position:'footer',layout:'compact',left:{mode:'default',text:'上一页'},right:{mode:'default',text:'下一页'},hideHistory:true,hideLatest:false}};
function object(v,keys){if(!v||typeof v!=='object'||Array.isArray(v)||Object.keys(v).some(k=>!keys.includes(k)))throw Error('原生功能字段无效');}
function choice(v,values){if(!values.includes(v))throw Error('原生功能选项无效');}
function number(v,min,max){if(!Number.isFinite(v)||v<min||v>max)throw Error('原生功能数值超出范围');}
function placement(v,anchor=false){choice(v.position,['header','footer']);number(v.x,-100,100);number(v.y,-160,160);if(anchor)choice(v.anchor,['top','center','bottom']);}
export function validateNativeStyle(raw){
 object(raw,['actions','stats','swipe','footerBar','footerStatSeparators']);
 if(raw.footerBar!==undefined&&typeof raw.footerBar!=='boolean')throw Error('消息尾栏样式无效');
 if(raw.footerStatSeparators!==undefined&&typeof raw.footerStatSeparators!=='boolean')throw Error('尾栏统计分隔设置无效');
 // New independent settings are optional on existing saved themes. Seed them once
 // from that theme's current group settings; never rewrite supplied positions.
 raw=structuredClone(raw);
 const groupFields=['position','anchor','gap','x','y'];
 for(const key of ['actions','stats'])if(raw[key])for(const name of groupFields)if(Object.hasOwn(raw[key],name)){const v=raw[key][name];if(name==='position')choice(v,['header','footer']);else if(name==='anchor')choice(v,['top','center','bottom']);else number(v,name==='gap'?0:name==='x'?-100:-160,name==='gap'?40:name==='x'?100:160);}
 if(raw.actions){const base={...actionPoint,...Object.fromEntries(['position','anchor','x','y'].filter(k=>Object.hasOwn(raw.actions,k)).map(k=>[k,raw.actions[k]]))};raw.actions.more={...base,mode:'default',text:'更多',source:null,imageSize:(raw.actions.size??15)+8,...raw.actions.more};if(raw.actions.edit)raw.actions.edit={...base,imageSize:(raw.actions.size??15)+8,...raw.actions.edit};}
 if(raw.stats){const base={...point,...Object.fromEntries(['position','x','y'].filter(k=>Object.hasOwn(raw.stats,k)).map(k=>[k,raw.stats[k]]))};for(const key of statKeys)raw.stats[key]??={...base};raw.stats.floor={prefix:'#',suffix:'',...raw.stats.floor};}
 if(raw.swipe)raw.swipe.layout??='compact';
 object(raw.actions,['size','color','edit','more','design','roles',...groupFields]);object(raw.stats,['size','color','design','roles',...statKeys,...groupFields]);object(raw.swipe,['size','color','gap','x','y','position','layout','left','right','hideHistory','hideLatest','hideHistoryControls','counter']);
 for(const v of [raw.actions,raw.stats,raw.swipe]){number(v.size,10,28);if(v.color!=='auto'&&(typeof v.color!=='string'||!/^#[a-f0-9]{6}$/i.test(v.color)))throw Error('原生功能颜色无效');}
 if(raw.actions.design!==undefined)choice(raw.actions.design,['unified','separate']);if(raw.actions.roles!==undefined){object(raw.actions.roles,['ai','user']);for(const role of ['ai','user']){const a=raw.actions.roles[role];object(a,['size','color','edit','more']);number(a.size,10,28);if(a.color!=='auto'&&(typeof a.color!=='string'||!/^#[a-f0-9]{6}$/i.test(a.color)))throw Error('原生功能颜色无效');}}if(raw.actions.design==='separate'&&!raw.actions.roles)throw Error('分别设置缺少操作按钮');
 const actionSets=[raw.actions,...(raw.actions.roles?[raw.actions.roles.ai,raw.actions.roles.user]:[])];for(const a of actionSets)for(const key of ['edit','more']){placement(a[key],true);number(a[key].imageSize,8,120);}
 const validateStats=stats=>{for(const key of statKeys){const item=stats[key];object(item,['position','anchor','x','y','valueStyle','label','leadingArt',...(key==='floor'?['prefix','suffix']:[])]);placement(item);if(item.anchor!==undefined)choice(item.anchor,['default','left','center','right']);validateStatStyle(item.valueStyle);validateStatLabel(item.label);validateStatArt(item.leadingArt);}for(const key of ['prefix','suffix'])if(typeof stats.floor[key]!=='string'||stats.floor[key].length>40)throw Error('楼层号文字过长');};
 validateStats(raw.stats);if(raw.stats.design!==undefined)choice(raw.stats.design,['unified','separate']);if(raw.stats.roles!==undefined){object(raw.stats.roles,['ai','user']);for(const role of ['ai','user']){object(raw.stats.roles[role],statKeys);validateStats(raw.stats.roles[role]);}}if(raw.stats.design==='separate'&&!raw.stats.roles)throw Error('分别设计缺少楼层信息');
 placement(raw.swipe);number(raw.swipe.gap,0,40);choice(raw.swipe.layout,['compact','ends']);
 for(const [v,action]of [...actionSets.flatMap(a=>[[a.edit,true],[a.more,true]]),[raw.swipe.left,false],[raw.swipe.right,false]]){
  object(v,[...NATIVE_ART_FIELDS,'text',...(action?['position','anchor','x','y',...NATIVE_IMAGE_DIMENSIONS]:['valueStyle'])]);
  choice(v.mode,NATIVE_ART_MODES);
  if(typeof v.text!=='string'||v.text.length>40)throw Error('原生功能文字过长');
  validateNativeArt(v,{rectangular:action,max:action?120:64});
  if(!action&&['image','icon'].includes(v.mode)&&!hasNativeArt(v))throw Error('翻页素材未设置');
 }
 if(typeof raw.swipe.hideHistory!=='boolean'||typeof raw.swipe.hideLatest!=='boolean')throw Error('版本计数开关无效');validateSwipeExtras(raw.swipe);return structuredClone(raw);
}
export function normalizeNativeConfig(raw){if(!raw||![1,2,3,4,5,6,7,8,9,10,11,12].includes(raw.version))throw Error('方案版本不支持');if(raw.version<7&&Object.hasOwn(raw,'nativeStyle'))throw Error('旧版本不能包含原生功能设置');return {...raw,version:Math.max(7,raw.version),nativeStyle:raw.version>=7?validateNativeStyle(raw.nativeStyle):structuredClone(NATIVE_DEFAULTS)};}
export function resolveNativeActions(actions,isUser=false){return actions.design==='separate'?actions.roles[isUser?'user':'ai']:actions;}
export function latestAI(messages){return [...messages].reverse().find(m=>m.getAttribute('is_user')!=='true'&&m.getAttribute('is_system')!=='true'&&!m.classList.contains('smallSysMes'))||null;}
function actionImageRule(selector,v){
 const {width,height}=nativeArtDimensions(v,23,'image');
 if(NATIVE_IMAGE_DIMENSIONS.some(key=>v[key]!==undefined)){
  const target=selector+'[data-otl-native-mode=image]',src=JSON.stringify(nativeImageUrl(v.source));
  return `${target}{font-size:0!important;background-image:none!important;width:${width}px!important;height:${Math.max(24,height)}px!important;min-width:${width}px!important;}${target}::after{content:""!important;display:block!important;width:${width}px!important;height:${height}px!important;margin:auto!important;background:url(${src}) center/contain no-repeat!important;pointer-events:none!important;}`;
 }
 return `${selector}[data-otl-native-mode=image]{font-size:0!important;background-image:url(${JSON.stringify(nativeImageUrl(v.source))})!important;background-size:contain!important;background-repeat:no-repeat!important;background-position:center!important;width:${width}px!important;height:${height}px!important;min-width:${width}px!important;}`;
}
function swipeArtRules(q,swipe){
 return [['left',q+' > .swipe_left'],['right',q+' > .swipeRightBlock > .swipe_right']].map(([key,selector])=>{
  const value=swipe[key],mode=effectiveNativeMode(value);
  if(!hasNativeArt(value))return '';
  const {width,height}=nativeArtDimensions(value,Math.max(16,swipe.size),mode),w=Math.max(25,width),h=Math.max(24,height);
  const target=selector+`[data-otl-native-mode=${mode}]`;
  const bg=mode==='image'?`${target}::after{content:""!important;position:absolute!important;left:50%!important;top:50%!important;transform:translate(-50%,-50%)!important;width:${width}px!important;height:${height}px!important;background:url(${JSON.stringify(nativeImageUrl(value.source))}) center/contain no-repeat!important;pointer-events:none!important;}`:'';
  return `${target}{font-size:0!important;width:${w}px!important;min-width:${w}px!important;height:${h}px!important;min-height:${h}px!important;flex-shrink:0!important;${key==='right'?'position:relative!important;':''}}${bg}`;
 }).join('\n');
}
function scopedActionRules(q,c,actions){const ac=actions.color==='auto'?c.accent:actions.color,role=k=>`${q} [data-otl-native-role="${k}"]`;return `${role('actions')} :is(.mes_button,.menu_button),${role('editing')} :is(.mes_button,.menu_button){font-size:${actions.size}px!important;color:${ac}!important;filter:none!important;text-shadow:none!important;}
${q} :is(.mes_edit,.extraMesButtonsHint)[data-otl-native-mode=text]{font-size:0!important;}
${q} :is(.mes_edit,.extraMesButtonsHint) > .otl-native-label{font-size:${actions.size}px!important;line-height:1.5}
${[['.mes_edit',actions.edit],['.extraMesButtonsHint',actions.more]].map(([selector,v])=>actionImageRule(q+' '+selector,v)).join('\n')}
${[['.mes_edit',actions.edit],['.extraMesButtonsHint',actions.more]].map(([selector,v])=>`${q} ${selector}[data-otl-native-mode=icon]{font-size:0!important;position:relative;width:${v.size||v.imageSize}px!important;height:${v.size||v.imageSize}px!important;min-width:${v.size||v.imageSize}px!important;background-image:none!important;}`).join('\n')}
`;}
export function nativeActionRules(q,c){const a=c.nativeStyle.actions;return a.design==='separate'?scopedActionRules(q+':not([is_user="true"])',c,resolveNativeActions(a,false))+'\n'+scopedActionRules(q+'[is_user="true"]',c,resolveNativeActions(a,true)):scopedActionRules(q,c,a);}
export function nativeRules(q,c,header='.ch_name',families={}){
 const s=c.nativeStyle,stats=s.stats,swipe=s.swipe,sc=stats.color==='auto'?c.timeColor:stats.color,wc=swipe.color==='auto'?c.accent:swipe.color;
 const role=k=>`${q} [data-otl-native-role="${k}"]`;
 const rule=(selector,style)=>selector+'{'+Object.entries(style).map(([key,value])=>key+':'+value+'!important;').join('')+'}';
 const paperStats=paperFooterStatsEnabled(c);
 const mobile=mobilePaperFooter(c),geometry=paperFooterGeometry(c);
 const detail=mobilePaperDetail(c),boundary=paperFooterStatBoundary(c);
 const hasFloor=`${q}:where(body:not(.no-mesIDDisplay) .mes):has(> .mesAvatarWrapper > .mesIDDisplay[data-otl-stat-value="true"]:not([hidden]))`;
 const hasTokens=`${q}:where(body:not(.no-tokenCount) .mes):has(> .mesAvatarWrapper > .tokenCounterDisplay[data-otl-stat-value="true"]:not([hidden]))`;
 const hasTime=`${q}:where(body:not(.no-timer) .mes):has(> .mesAvatarWrapper > .mes_timer[data-otl-stat-value="true"]:not([hidden]))`;
 const statNode=i=>` > .mesAvatarWrapper > [data-otl-native-role="stat-${i}"][data-otl-stat-value="true"]:not([hidden])`;
 const separator=paperStats&&paperFooterSpacingEnabled(c)?rule(
  [hasFloor,hasTokens,hasTime].map(source=>source+' > .mes_block > .otl-footer::before').join(','),
  detail?{'background-image':`linear-gradient(${boundary.tailColor},${boundary.tailColor}),${mobileFooterOutline(c)}`,
   'background-repeat':'no-repeat',
   'background-position':boundary.tailShift?`calc(100% - ${mobileFooterBoundaryRight(s.actions)}px) calc(50% + .5px),center`:`right ${mobileFooterBoundaryRight(s.actions)}px center,center`,
   'background-size':`1px ${boundary.height}px,100% 100%`}
  :{'background-image':`linear-gradient(${boundary.color},${boundary.color})`,'background-repeat':'no-repeat',
   'background-position':`${paperStatBoundaryX(cardPadding(c))} center`,'background-size':`1px ${boundary.height}px`}
 ):'';
 const toolbar=footerBarEnabled(s)?[
  ...(refinedMobileFooter(c)?[rule(q,{'padding-bottom':mobileFooterCardBottom(c)+'px'})]:[]),
  ...[['edit','.mes_edit'],['more','.extraMesButtonsHint']].flatMap(([key,selector])=>{
   const button=role('actions')+' > '+selector+'[data-otl-native-mode=text]';
   const style=rule(button,footerBarButtonStyle(key,!!c.lowerPanel,detail?MOBILE_FOOTER_DETAIL[key+'Width']+'px':undefined,mobile));
   return c.lowerPanel?[style,rule(button+' > .otl-native-label',paperFooterLabelStyle(key,mobile))]:[style];
  }),
  ...statKeys.map((key,index)=>rule(role('stat-'+index),{...footerBarStatStyle(key,paperStats?stats[key].valueStyle?.size??stats.size:undefined,detail),'max-width':'var(--on-footer-stat-width,60px)'})),
  rule(role('swipe-left')+','+role('swipe-right')+' > .swipe_right',FOOTER_BAR_ARROW),
  rule(role('swipe-right'),FOOTER_BAR_SWIPE_GROUP),
  rule(role('swipe-right')+' .swipes-counter',{'margin-bottom':0}),
  rule(footerBarVisibleSwipeSelector(q),{opacity:.78}),
  // Native editing becomes visible before its first measurable layout. Anchor it
  // inward immediately from the same right edge as the mobile toolbar.
  ...(mobile?[rule(role('editing'),{left:'auto',right:(cardPadding(c)+mobileFooterActionInset(c))+'px'})]:[]),
  ...(paperStats?[
   ...(boundary.tailShift?[
    rule(hasFloor+statNode(2),mobileStatDividerStyle(c,'tokens')),
    rule(hasFloor+statNode(1)+','+hasTokens+statNode(1),mobileStatDividerStyle(c,'time')),
   ]:[rule(hasFloor+statNode(2)+','+hasFloor+statNode(1)+','+hasTokens+statNode(1),detail?mobileStatDividerStyle(c):paperStatDivider)]),
   ...(!mobile?[`@container (max-width: ${PAPER_STATS_COMPACT_WIDTH}px){${rule(role('stat-1')+'[data-otl-stat-value=true]::before,'+role('stat-2')+'[data-otl-stat-value=true]::before',{display:'none'})}}`]:[]),
  ]:[]),
  ...(c.lowerPanel?[rule(q+' > .mes_block > .otl-footer::before',{
   content:'""',position:'absolute',
   inset:paperFooterSpacingEnabled(c)?geometry.carrierTop+'px 0 auto':'0 0 auto',
   height:paperFooterSpacingEnabled(c)?geometry.height:(s.actions.edit.y+36)+'px','border-radius':'10px',
   background:detail?`${mobileFooterOutline(c)} center / 100% 100% no-repeat`:desktopFooterOutlineEnabled(c)?`${desktopFooterOutline} center / 100% 100% no-repeat`:PAPER_FOOTER_SURFACE,'pointer-events':'none','z-index':-1,
  })]:[]),
  ...(separator?[`@container (min-width: ${detail?MOBILE_FOOTER_SPACING.breakpoint:PAPER_STATS_BOUNDARY_MIN_WIDTH}px){${separator}}`]:[]),
  ...(s.footerStatSeparators?[footerStatSeparatorCss(c,rule,{
   hasFloor,hasTokens,
   token:statNode(2)+':where(body:not(.no-tokenCount) *)',
   time:statNode(1)+':where(body:not(.no-timer) *)',
  })]:[]),
 ].join('\n'):'';
 return `${q} ${header}{overflow:visible!important}
${q}[data-otl-native-stats-footer=true] > .mesAvatarWrapper,${q} > .mes_block:has(.otl-native-footer){overflow:visible!important}
${q} :is(.otl-native-head,.otl-native-footer){box-sizing:border-box!important;pointer-events:none!important;min-width:0!important;padding:0!important;border:0!important;margin:0!important;overflow:visible!important;}
${q} .otl-native-head{position:absolute!important;left:0!important;right:0!important;top:var(--on-head-top,0px)!important;width:100%!important;height:var(--on-head-height,0px)!important;}
${q} .otl-native-footer{position:relative!important;width:100%!important;height:var(--on-footer-height,0px)!important;}
${role('actions')}{position:absolute!important;transition:none!important;box-sizing:border-box!important;left:var(--on-actions-x,0px)!important;top:var(--on-actions-y,0px)!important;right:auto!important;bottom:auto!important;max-width:var(--on-region-width,100%)!important;width:max-content!important;flex-wrap:wrap!important;gap:6px!important;overflow:visible!important;z-index:30!important;}
${nativeActionRules(q,c)}
${role('actions')} :is(.mes_button,.menu_button):not(:disabled):not([aria-disabled=true]):not(.disabled),${role('editing')} :is(.mes_button,.menu_button):not(:disabled):not([aria-disabled=true]):not(.disabled){opacity:1!important;}
${role('editing')}{filter:none!important;text-shadow:none!important;transition:none!important;box-sizing:border-box!important;width:max-content!important;max-width:var(--on-editing-max-width,100%)!important;flex-wrap:wrap!important;}
${['edit','editing'].map(key=>`${role(key)}{position:absolute!important;left:var(--on-${key}-x,0px)!important;top:var(--on-${key}-y,0px)!important;right:auto!important;bottom:auto!important;z-index:31!important;}`).join('\n')}
${role('actions')} .extraMesButtons{position:absolute!important;left:var(--on-tools-x,0px)!important;top:var(--on-tools-y,0px)!important;right:auto!important;bottom:auto!important;gap:6px!important;flex-wrap:wrap!important;width:max-content!important;max-width:var(--on-tools-max-width,100%)!important;}
${role('actions')}:has(> .extraMesButtons.visible),${q}:where(body.expandMessageActions .mes) [data-otl-native-role="actions"]:has(> .extraMesButtons){z-index:32!important;}
${[0,1,2].map(i=>`${role('stat-'+i)}{position:absolute!important;left:var(--on-stat-${i}-x,0px)!important;top:var(--on-stat-${i}-y,0px)!important;right:auto!important;bottom:auto!important;width:max-content!important;max-width:none!important;white-space:nowrap!important;font-size:${stats.size}px!important;color:${sc}!important;z-index:30!important;}`).join('\n')}
${role('swipe-left')},${role('swipe-right')}{position:absolute!important;right:auto!important;bottom:auto!important;width:max-content!important;max-width:none!important;z-index:30!important;}
${role('swipe-left')}{left:var(--on-swipe-left-x,0px)!important;top:var(--on-swipe-left-y,0px)!important;}
${role('swipe-right')}{left:var(--on-swipe-right-x,0px)!important;top:var(--on-swipe-right-y,0px)!important;}
${q} :is(.swipe_left,.swipe_right,.swipes-counter){font-size:${swipe.size}px!important;color:${wc}!important;}
${q}[data-otl-native-hide-counter=true] .swipes-counter{display:none!important}
${q} [data-otl-native-mode=text]::before,${q} [data-otl-native-mode=image]::before,${q} [data-otl-native-mode=icon]::before{display:none!important}
${q} :is(.mes_edit,.extraMesButtonsHint)[data-otl-native-mode=text],${q} [data-otl-native-mode=text]{font-size:0!important;width:max-content!important;min-width:25px!important;}
${q} .otl-native-label{font-family:${c.font}!important;font-size:inherit;pointer-events:none!important;white-space:pre-wrap;overflow-wrap:anywhere;}
${q} :is(.swipe_left,.swipe_right) > .otl-native-label{font-size:${swipe.size}px!important;line-height:1.5}
${q} .otl-native-icon{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);pointer-events:none!important;}
${q} .mesIDDisplay[data-otl-native-floor-custom=true]{font-size:0!important;}
${q} .mesIDDisplay[data-otl-native-floor-custom=true]::before{display:none!important;}
${q} .mesIDDisplay[data-otl-native-floor-custom=true]::after{content:attr(data-otl-native-floor-label)!important;font-size:${stats.size}px!important;}
${nativeStatRules(q,c,families)}
${swipeExtraRules(q,c,families)}
${toolbar}
${swipeArtRules(q,swipe)}
${swipeVisualAlignmentRules(q,swipe)}
`;
}
// The host hides the More hint while its tray is expanded. Preserve its last
// visible footprint so the independent Edit anchor does not jump on that toggle.
const moreHintFootprints=new WeakMap();
function moreHintFootprint(node,measured,style,size,font){
 if(!node)return measured;
 const key=[style.mode,style.text,style.imageSize,style.size,size,font].join('|'),cached=moreHintFootprints.get(node);
 if(measured.width&&measured.height){moreHintFootprints.set(node,{key,box:measured});return measured;}
 if(cached?.key===key)return cached.box;
 return measured;
}
function box(node){if(!node||node.hidden)return {width:0,height:0};const css=node.ownerDocument.defaultView?.getComputedStyle?.(node);if(css?.display==='none'||css?.visibility==='hidden')return {width:0,height:0};const r=node.getBoundingClientRect();return {width:r.width||0,height:r.height||0};}
const exists=d=>d.width>0&&d.height>0;
function swipeContentBox(node){
 const outer=box(node);if(!exists(outer))return outer;
 const visible=[...node.querySelectorAll('.swipe_right,.swipes-counter')].filter(n=>exists(box(n)));
 if(!visible.length)return {width:0,height:0};
 const top=node.getBoundingClientRect().top;
 return {width:outer.width,height:Math.max(0,...visible.map(n=>{const r=n.getBoundingClientRect();return r.top+r.height-top;}))};
}
export function nativeControlNodes(msg){return [...msg.querySelectorAll('.mes_buttons,.mes_edit,.mes_edit_buttons,.mesIDDisplay,.mes_timer,.tokenCounterDisplay,.swipe_left,.swipeRightBlock,.swipe_right,.swipes-counter,.extraMesButtonsHint,.extraMesButtons')];}
export function renderNative(...args){return runLayoutPass([nativeLayout(...args)])[0];}
const failedIcons=new WeakMap();
export function clearNativeIconFailures(nodes){for(const node of nodes)failedIcons.delete(node);}
function syncNativeArt(node,style,cls,source,fallback,{create,remove,attr}){
 let wrapper=node.querySelector(':scope > .'+cls);
 if(wrapper&&wrapper.querySelector('img')?.getAttribute('src')!==source){remove(wrapper);wrapper=null;}
 if(!source){if(wrapper)remove(wrapper);failedIcons.delete(node);return false;}
 if(failedIcons.get(node)===source)return false;
 if(!wrapper){
  wrapper=create('span',cls,node);
  const picture=create('img','',wrapper),current=wrapper;
  picture.onerror=()=>{
   if(current.isConnected&&current.parentNode===node&&node.querySelector(':scope > .'+cls)===current&&picture.getAttribute('src')===source){
    failedIcons.set(node,source);remove(current);
    attr(node,cls==='otl-native-icon'?'data-otl-native-mode':'data-otl-native-stat-art',cls==='otl-native-icon'?'default':'false');
   }
  };
  picture.src=source;
 }
 styleIconElement(wrapper,wrapper.querySelector('img'),source,style,fallback);
 return true;
}
export function* nativeLayout(msg,c,{createNode,removeNode,attribute,variable,latest=false,headerSelector='.ch_name',wrapperSelector=':scope > .mesAvatarWrapper'}={}){
 const block=msg.querySelector(':scope > .mes_block'),header=msg.querySelector(headerSelector),wrapper=msg.querySelector(wrapperSelector);if(!block||!header||!wrapper)return;
 // SillyTavern slides these nodes but leaves the sibling swipe arrows in place.
 // Keep the last stable coordinates until the observed host class is removed.
 if(block.classList.contains('slide')||wrapper.classList.contains('slide'))return;
 const create=createNode||((tag,cls,parent)=>{const n=msg.ownerDocument.createElement(tag);n.className=cls;parent.append(n);return n;}),remove=removeNode||(n=>n.remove()),attr=attribute||((n,k,v)=>{if(n.getAttribute(k)!==String(v))n.setAttribute(k,String(v));}),set=(k,v)=>variable?variable(msg,k,String(v)):msg.style.setProperty(k,String(v));
 const s={...c.nativeStyle,actions:resolveNativeActions(c.nativeStyle.actions,msg.getAttribute('is_user')==='true'),stats:resolveNativeStats(c.nativeStyle.stats,msg.getAttribute('is_user')==='true')},normal=header.querySelector('.mes_buttons'),editing=header.querySelector('.mes_edit_buttons'),stats=['.mesIDDisplay','.mes_timer','.tokenCounterDisplay'].map(x=>wrapper.querySelector(x)),left=msg.querySelector(':scope > .swipe_left'),right=msg.querySelector(':scope > .swipeRightBlock'),edit=normal?.querySelector('.mes_edit'),extra=normal?.querySelector('.extraMesButtons'),rightArrow=right?.querySelector('.swipe_right');
 const toolbar=footerBarEnabled(s);
 attr(msg,'data-otl-native-latest-ai',latest?'true':'false');attr(msg,'data-otl-native-hide-counter',(latest?s.swipe.hideLatest:s.swipe.hideHistory)?'true':'false');attr(msg,'data-otl-native-stats-footer',statKeys.some(k=>s.stats[k].position==='footer')?'true':'false');
 if(normal)attr(normal,'data-otl-native-role','actions');if(editing)attr(editing,'data-otl-native-role','editing');if(edit)attr(edit,'data-otl-native-role','edit');for(const [i,n]of stats.entries())if(n)attr(n,'data-otl-native-role','stat-'+i);if(left)attr(left,'data-otl-native-role','swipe-left');if(right)attr(right,'data-otl-native-role','swipe-right');
 const artNodes={create,remove,attr};
 for(const [node,style]of [[edit,s.actions.edit],[normal?.querySelector('.extraMesButtonsHint'),s.actions.more],[left,s.swipe.left],[rightArrow,s.swipe.right]]){if(!node)continue;let mode=effectiveNativeMode(style);const src=mode==='icon'?nativeIconUrl(style):'';
 if(!syncNativeArt(node,style,'otl-native-icon',src,style.imageSize||Math.max(16,s.swipe.size),artNodes)&&mode==='icon')mode='default';
 attr(node,'data-otl-native-mode',mode);let label=node.querySelector(':scope > .otl-native-label');if(mode==='text'){if(!label)label=create('span','otl-native-label',node);if(label.textContent!==style.text)label.textContent=style.text;label.setAttribute('aria-hidden','true');}else if(label)remove(label);}
 const counter=right?.querySelector('.swipes-counter'),counterStyle=s.swipe.counter,splitCounter=counterStyle&&counterStyle.position!=='group';
 if(counter){const parsed=parseSwipeCounter(counter.textContent),custom=counterStyle?.mode==='current'&&Boolean(parsed);attr(counter,'data-otl-counter-custom',String(custom));attr(counter,'data-otl-counter-text',custom?(counterStyle.pad?String(parsed.current).padStart(2,'0'):String(parsed.current)):'');attr(counter,'data-otl-counter-value',String(Boolean(counter.textContent.trim())));attr(counter,'data-otl-counter-label',counterStyle?.label?.text||'');attr(counter,'data-otl-counter-single',String(Boolean(counterStyle?.hideSingle&&parsed?.total===1)));}
 const floor=stats[0],mesid=msg.getAttribute('mesid');if(floor){const custom=/^\d+$/.test(mesid||'')&&(s.stats.floor.prefix!=='#'||s.stats.floor.suffix!=='');attr(floor,'data-otl-native-floor-custom',String(custom));attr(floor,'data-otl-native-floor-label',custom?s.stats.floor.prefix+mesid+s.stats.floor.suffix:'');}
 for(const [i,node]of stats.entries())if(node){
  const item=s.stats[statKeys[i]],value=Boolean(node.textContent.trim()),art=item.leadingArt;
  attr(node,'data-otl-stat-value',String(value));attr(node,'data-otl-stat-label',item.label?.text||'');
  const source=value&&hasNativeArt(art)?art.mode==='icon'?nativeIconUrl(art):nativeImageUrl(art.source):'';
  if(art||node.hasAttribute('data-otl-native-stat-art')){
   const shown=syncNativeArt(node,art?.mode==='image'?{...art,tint:false,size:0}:art,'otl-native-stat-art',source,art?.imageSize||STAT_ART_SIZE,artNodes);
   attr(node,'data-otl-native-stat-art',String(shown));
  }
 }
 // Docks never change the fixed header height. Only the footer reserves flow space.
 set('--on-head-height','0px');
 const widths=yield()=>({header:header.getBoundingClientRect().width,footer:s.actions.more.position==='footer'||s.actions.edit.position==='footer'?block.getBoundingClientRect().width:null,card:c.lowerPanel?msg.clientWidth:0});
 const regionWidth=widths.header||Math.max(1,c.cardWidth-cardPadding(c)*2);set('--on-region-width',regionWidth+'px');set('--on-tools-max-width',((s.actions.more.position==='footer'?widths.footer:widths.header)||regionWidth)+'px');
 set('--on-editing-max-width',((s.actions.edit.position==='footer'?widths.footer:widths.header)||regionWidth)+'px');
 const mobile=mobilePaperFooter(c),cardWidth=widths.card||regionWidth,stackedHeight=mobile?mobileFooterExtra(cardWidth):0;
 const detail=mobilePaperDetail(c);
 const barButton=mobile?MOBILE_FOOTER_SPACING.width:toolbar&&c.lowerPanel?paperFooterButtonWidth(cardWidth):FOOTER_BAR_BUTTON;
 const editArtwork=toolbar&&hasNativeArt(s.actions.edit)?nativeArtDimensions(s.actions.edit):null;
 const moreArtwork=toolbar&&hasNativeArt(s.actions.more)?nativeArtDimensions(s.actions.more):null;
 const editButton=editArtwork?.width??(detail?MOBILE_FOOTER_DETAIL.editWidth:barButton);
 const moreButton=moreArtwork?.width??(detail?MOBILE_FOOTER_DETAIL.moreWidth:barButton);
 const actionInset=mobileFooterActionInset(c);
 const paperStats=paperFooterStatsEnabled(c),statInset=mobile?MOBILE_FOOTER_SPACING.statInset:paperStats?paperStatInset(cardWidth):0;
 const statWidth=width=>footerBarStatWidth(width,stackedHeight?0:(editButton+moreButton+actionInset)/2,statInset,paperStats?PAPER_STATS_MAX_COLUMN:Infinity);
 if(toolbar){
  set('--on-footer-stat-width',statWidth(widths.footer||regionWidth)+'px');
  if(c.lowerPanel)set('--on-footer-button-width',barButton+'px');
 }
 const {moreD,moreHintD,editD,editingD,toolsD,sd,ld,rightD,counterD}=yield()=>({toolsD:box(extra),moreD:box(normal),moreHintD:box(normal?.querySelector('.extraMesButtonsHint')),editD:box(edit),editingD:box(editing),sd:stats.map(n=>n?.textContent.trim()?box(n):{width:0,height:0}),ld:box(left),rightD:splitCounter?box(rightArrow):swipeContentBox(right),counterD:splitCounter?box(counter):{width:0,height:0}});
 const anchorHintD=moreHintFootprint(normal?.querySelector('.extraMesButtonsHint'),moreHintD,s.actions.more,s.actions.size,c.font);
 const ed=exists(editingD)?editingD:editD;
 const offsets=mobile?{action:stackedHeight,stat:0,swipe:stackedHeight}:paperFooterSpacingEnabled(c)?paperFooterOffsets(cardWidth):null;
 const offset=(style,type)=>offsets?{...style,y:style.y+offsets[type]}:style;
 const moreStyle=offset(s.actions.more,'action'),editStyle=offset(s.actions.edit,'action');
 const swipeStyle=offset(s.swipe,'swipe');
 const swipeY=Math.max(swipeStyle.y,editArtwork?editStyle.y+Math.max(24,editArtwork.height)+4:-Infinity,moreArtwork?moreStyle.y+Math.max(24,moreArtwork.height)+4:-Infinity);
 const controls=[{key:'more',style:moreStyle,d:moreD},{key:'edit',style:editStyle,d:ed},...statKeys.map((key,i)=>({key,style:offset(s.stats[key],'stat'),d:sd[i]})),{key:'swipe',style:{...swipeStyle,y:swipeY},d:{width:ld.width+rightD.width+(exists(ld)&&exists(rightD)?s.swipe.gap:0),height:Math.max(ld.height,rightD.height)}}];
 const columns=['floor','tokens','time'];
 const statGap=mobileStatGroupGap(c,cardWidth);
 const statOffsets=detail?columns.map((_,i)=>statInset+columns.slice(0,i).reduce((sum,key)=>{
  const dims=sd[statKeys.indexOf(key)];
  return sum+(exists(dims)?dims.width+statGap:0);
 },0)):null;
 // All controls share a stable area origin, never stacked group cursors. Negative
 // offsets remain literal: reserve only the occupied space below the footer origin.
 if(splitCounter)controls.push({key:'counter',style:counterStyle,d:counterD});
 const footerControls=controls.filter(v=>v.style.position==='footer'&&exists(v.d));
 let footer=block.querySelector(':scope > .otl-native-footer');
 if(footerControls.length){if(!footer)footer=create('div','otl-native-footer',block);footer.setAttribute('aria-hidden','true');placeBeforeLantaiFloorTail(block,footer);}else if(footer){remove(footer);footer=null;}
 const oldHead=header.querySelector(':scope > .otl-native-head');if(oldHead)remove(oldHead);
 set('--on-head-top','0px');
 const captionFooter=block.querySelector(':scope > .otl-footer');
 const footerHeight=yield()=>{if(!footerControls.length)return 0;const slotRect=footer.getBoundingClientRect(),footerRect=captionFooter?.getBoundingClientRect()||slotRect;
  const trayBottom=moreStyle.position==='footer'&&exists(toolsD)?Math.max(moreStyle.y+(exists(moreHintD)?moreHintD.height:moreD.height),editStyle.position==='footer'&&exists(ed)?editStyle.y+ed.height:-Infinity)+6+toolsD.height:0;
  const paperGeometry=mobile?MOBILE_FOOTER_SPACING:PAPER_FOOTER_SPACING;
  const paperBottom=offsets&&captionFooter?paperGeometry.carrierTop+(mobile?mobileFooterCarrierHeight(c):paperGeometry.carrierHeight)+offsets.swipe:0;
  return Math.max(0,footerRect.top+Math.max(trayBottom,paperBottom)-slotRect.top,...footerControls.map(v=>footerRect.top+v.style.y+v.d.height-slotRect.top));};
 set('--on-footer-height',(footerHeight>0?Math.ceil(footerHeight+(mobile?mobileFooterBottomGap(c):8)):0)+'px');
 // Footer heights can move later messages. Read all viewport origins after every
 // message has reserved its flow space, then write only absolute positions.
 const {placements,mp,ep,cp,moreRegion}=yield()=>{
 const headerRect=header.getBoundingClientRect(),slotRect=footer?.getBoundingClientRect()||headerRect,footerRect=captionFooter?.getBoundingClientRect()||slotRect;
 const target=(key,baseline=0)=>{const {style:v,d}=controls.find(v=>v.key===key),isAction=key==='more'||key==='edit',r=v.position==='footer'?footerRect:headerRect;
  let x=baseline,y=0;
  if(key==='edit'&&v.position==='footer'&&s.actions.more.position==='footer'&&exists(moreD))x=(exists(anchorHintD)?anchorHintD.width:moreD.width)+6;
  if(isAction&&v.position==='header'){x=regionWidth-(key==='more'&&exists(moreHintD)?moreHintD.width:d.width)-(key==='more'&&s.actions.edit.position==='header'&&exists(ed)?ed.width+6:0);y=Math.max(0,headerRect.height-(key==='more'&&exists(moreHintD)?moreHintD.height:d.height))*({top:0,center:.5,bottom:1}[v.anchor]);}
  else if(v.position==='header')y=Math.max(0,headerRect.height-d.height-8);
  if(key==='counter')x=Math.max(0,(r.width||regionWidth)-d.width)*({left:0,center:.5,right:1}[v.anchor]);
 if(statKeys.includes(key)&&v.anchor&&v.anchor!=='default')x=((r.width||regionWidth)-d.width)*({left:0,center:.5,right:1}[v.anchor]);
 const width=r.width||regionWidth;
 if(toolbar){
  if(key==='edit')x=Math.max(0,width-actionInset-editButton-moreButton-FOOTER_BAR_GAP);
  if(key==='more')x=Math.max(0,width-actionInset-moreButton);
  const column=columns.indexOf(key);
  if(column!==-1)x=statOffsets?.[column]??statInset+column*(statWidth(width)+FOOTER_BAR_STAT_GAP);
  if(key==='swipe')x=Math.max(0,(width-d.width)/2);
 }
 return {left:r.left+x+v.x*width/100,top:r.top+y+v.y};};
 const origins=new Map([[header,headerRect]]),placements=[];
 const position=(node,key,point,parent)=>{if(!node||!parent)return;const offset=node.offsetParent||parent;let r=origins.get(offset);if(!r){r=offset.getBoundingClientRect();origins.set(offset,r);}placements.push({key,x:point.left-r.left-(offset.clientLeft||0)+(offset.scrollLeft||0),y:point.top-r.top-(offset.clientTop||0)+(offset.scrollTop||0)});};
 const mp=target('more'),ep=target('edit'),editRegion=s.actions.edit.position==='footer'?footerRect:headerRect;
 const editRoom=editRegion.width||regionWidth,editWidth=Math.min(editingD.width,editRoom);
 const paneLeft=Math.max(editRegion.left,Math.min(ep.left,editRegion.left+editRoom-editWidth));
 position(normal,'actions',mp,header);position(editing,'editing',{left:paneLeft,top:ep.top},header);
 for(const [i,n]of stats.entries())position(n,'stat-'+i,target(statKeys[i],i*s.stats.size*4),wrapper);
 const wp=target('swipe');position(left,'swipe-left',wp,msg);position(right,'swipe-right',{left:wp.left+(s.swipe.layout==='ends'?Math.max(0,(s.swipe.position==='footer'?footerRect.width||regionWidth:regionWidth)-rightD.width):(exists(ld)?ld.width+s.swipe.gap:0)),top:wp.top},msg);
 return {placements,mp,ep,cp:splitCounter?target('counter'):null,moreRegion:s.actions.more.position==='footer'?footerRect:headerRect};
 };
 const write=placements=>{for(const {key,x,y}of placements){set('--on-'+key+'-x',x+'px');set('--on-'+key+'-y',y+'px');}};
 write(placements);
 // Edit and More's tray retain their native parent, whose position just changed.
 const nested=yield()=>{
   const toolsWidth=moreRegion.width||regionWidth,toolsTop=Math.max(mp.top+(exists(moreHintD)?moreHintD.height:moreD.height),s.actions.edit.position===s.actions.more.position&&exists(ed)?ep.top+ed.height:-Infinity)+6,points=[[extra,'tools',{left:Math.max(moreRegion.left,Math.min(mp.left,moreRegion.left+toolsWidth-toolsD.width)),top:toolsTop}],[edit,'edit',ep]],origins=new Map(),placements=[];
   if(cp&&counter)points.push([counter,'counter',cp]);
   for(const [node,key,point]of points){if(!node)continue;const offset=node.offsetParent||(key==='counter'?right:normal)||header;let r=origins.get(offset);if(!r){r=offset.getBoundingClientRect();origins.set(offset,r);}placements.push({key,x:point.left-r.left-(offset.clientLeft||0)+(offset.scrollLeft||0),y:point.top-r.top-(offset.clientTop||0)+(offset.scrollTop||0)});}
   return placements;
 };
 write(nested);
}


