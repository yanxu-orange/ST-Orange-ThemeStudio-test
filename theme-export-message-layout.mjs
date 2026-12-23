import {SPLIT_ACTION_TOP,footerActionReserve} from './theme-export-message-buttons.mjs';
import {hasExplicitAvatarGeometry,wideBodyCompanion} from './chat-avatar.mjs';
import {messageFooterOffset} from './message-footer-offset.mjs';
import {actionMinimum} from './button-readability.mjs';
import {CHAT_CARD,footerDivider,PARALLEL_FOOTER,PAPER_STACK_WIDTH,paperStackWidth} from './chat-layout.mjs';
import {messageAnchors,messageAnchorScope,messageHeadingAnchors} from './theme-export-anchors.mjs';
import {STAT_ITEMS} from './native-stats.mjs';
import {visibleFooterText} from './footer-text.mjs';
import {compactSwipeDimensions,swipeImageSize} from './swipe-buttons.mjs';
import {movesSwipeGroup} from './swipe-group.mjs';
import {isSwipeCounterSeparate} from './swipe-counter.mjs';

export const nativeStatOff = {floor:'no-mesIDDisplay',tokens:'no-tokenCount',time:'no-timer'};
const ai = '[is_user="false"]', block = ' > .mes_block', header = block+' > .ch_name';
const avatar = ' > .mesAvatarWrapper > ';
const left = ' > .swipe_left', wrap = ' > .swipeRightBlock', right = wrap+' > .swipe_right', counter = wrap+' > .swipes-counter';
const visible = ':not([hidden],.displayNone,:empty)';
const liveControl = ':not([hidden],.displayNone)';
const {base:footerAnchor,head:headAnchor} = messageAnchors;
const statSpace = '--huijing-export-stat-row';
const pageSpace = '--huijing-export-page-row-';
const positioned = card=>card+':not(.selected)';
const px = n=>n+'px';
const {gap:laneGap,row:laneHeight,statInset,actionInset,actionTop,nativeTail,space,top,edge,paragraphEnd}=PARALLEL_FOOTER;
const nativeStatBoxes=':is('+Object.values(STAT_ITEMS).map(({selector})=>selector).join(',')+')';
const visibleStat = (card,id)=>'body:not(.'+nativeStatOff[id]+',.documentstyle,.hideChatAvatars) '+card;
const footerPages='var('+pageSpace+'group-footer,0px) + var('+pageSpace+'count-footer,0px)';

function parallelFooterCss(card,rows,room,pair,local,padding) {
  const css=[];
  if(local)css.push(rule(card+' > .mesAvatarWrapper',{
    'inset-block-end':px(padding),'block-size':'auto','max-block-size':'none',
    'justify-content':'flex-start','pointer-events':'none','overflow':'visible',
  }),rule(card+' > .mesAvatarWrapper > *',{'pointer-events':'auto'}));
  const actions=[pair.edit,pair.more].filter(item=>item?.region==='footer');
  const extra=Math.max(0,...actions.map(item=>(item.y??0)-2));
  const width=local?'100cqi':'anchor-size('+footerAnchor+' width)';
  const reserve='clamp('+px(2*actionMinimum(pair)+24)+',27cqi,190px)';
  const available='max(0px,calc('+width+' - '+reserve+'))';
  const heights=rows.length===1?[laneHeight]:room;
  const height=heights.reduce((sum,n)=>sum+n,0);
  rows.forEach((row,r)=>row.forEach(([id,item],i)=>{
    const cols=row.length;
    const below=heights.slice(r+1).reduce((sum,n)=>sum+n,0);
    const target=visibleStat(card,id)+avatar+STAT_ITEMS[id].selector+visible;
    const enabled=visibleStat(card,id)+':has('+avatar+STAT_ITEMS[id].selector+visible+')';
    const {x,y}=messageFooterOffset(item);
    const align=item.align??'left';
    const slot=align==='right'?available:align==='center'?available+' / 2':available+' * '+i+' / '+cols;
    const inlineOffset=align==='right'?x-statInset:align==='center'?x:x+statInset;
    const start='calc('+slot+' + '+px(inlineOffset)+')';
    const lift=px(below+heights[r]/2+extra-y);
    const a=align==='right'?'-100%':align==='center'?'-50%':'0';
    css.push(rule(enabled,{[statSpace]:'0px',[space]:px(laneGap+height+extra),[top]:px(actionTop),[edge]:px(actionInset),[paragraphEnd]:'0px'}),
      rule(enabled+avatar+nativeStatBoxes,{'pointer-events':'none'}),
      rule(target,{
        position:'absolute','position-anchor':footerAnchor,inset:'auto',
        [local?'bottom':'top']:local?'calc('+footerPages+' + '+lift+')':
          'calc(anchor('+footerAnchor+' bottom) - '+footerPages+' - '+lift+')',
        left:local?start:'calc(anchor('+footerAnchor+' left) + '+start+')',
        translate:a+(local?' 50%':' -50%'),'min-width':0,'max-width':'calc('+available+' / '+cols+' - 4px)',
        'white-space':'nowrap',overflow:'hidden','text-overflow':'ellipsis','text-align':align,margin:0,'z-index':5,
      }));
  }));
  return css;
}
const rule = (target,values)=>'html '+target+'{'+Object.entries(values).map(([k,v])=>k+':'+v+'!important').join(';')+'}';
const geometricSupport = css=>'@supports (anchor-scope: '+footerAnchor+') and (left:anchor(left)){\n'+css.join('\n')+'\n}';

function pagePlan(values) {
  const g = values.swipeGroup, s = values.swipeCounter;
  return {g,s,move:movesSwipeGroup(g),split:isSwipeCounterSeparate(s),group:g?.region==='avatar'?'avatar':'footer'};
}

function statPlan(stats,role) {
  const group = stats?.roles?.[stats.scope==='separate'?role:'common'];
  return Object.keys(STAT_ITEMS).filter(id=>group?.[id]?.region==='footer').map(id=>[id,group[id]]);
}

function pageSelector(card,g,s,withGroup,isSplit) {
  const base = 'body:not(.hideAllSwipeButtons) '+card;
  const eligible = [];
  if (withGroup) {
    eligible.push(base+'.last_mes:is(.swipes_visible,.last_swipe):has('+left+liveControl+','+right+liveControl+')');
    if (g?.history==='arrows' || g?.history==='both') eligible.push(base+
      ':not(.last_mes):has(> .swipeRightBlock > .swipes-counter.swipe-picker-enabled'+visible+')');
  }
  if (!isSplit || !withGroup) {
    const path = counter+(s?.hideSingle ? '.swipe-picker-enabled' : '')+visible;
    if (s?.latest!=='hide') eligible.push(base+'.last_mes:has('+path+')');
    if (g?.history!=='none' && g?.history!=='arrows') eligible.push(
      'body.swipeAllMessages:not(.hideAllSwipeButtons) '+card+':not(.last_mes):has('+path+')');
    if (g?.history==='count'||g?.history==='both') eligible.push(
      base+':not(.last_mes):has('+counter+'.swipe-picker-enabled'+visible+')');
  }
  return [...new Set(eligible)];
}

export function staticMessageLayout(values,warn) {
  const css=[], plan=pagePlan(values), {g,s,move,split,group}=plan;
  const shift = (config,key,max)=>(Math.min(max,Math.max(-max,config?.[key] ?? 0)));
  for (const role of ['ai','user']) {
    const card = positioned(CHAT_CARD+(role==='ai' ? ai : '[is_user="true"]'));
    const stats = statPlan(values.nativeStats,role);
    const hasPages = role==='ai' && (move || split);
    const controls=values.messageButtons;
    const pair=controls?.roles?.[controls.scope==='separate'?role:'common'];
    const nativePages=role==='ai' && !move && [pair?.edit,pair?.more].some(item=>item?.region==='footer');
    if (!stats.length && !hasPages && !nativePages) continue;
    if (nativePages) {
      // Tavern anchors the 25px arrows above its counter at the card edge.
      // Reuse the footer row so both actions and statistics clear the hit area.
      const room='max(0px,calc(29px + var(--swipeCounterHeight,15px) + var(--swipeCounterMargin,5px) - '+px(values.cardLayout?.padding??0)+'))';
      for (const selector of pageSelector(card,g,s,true,split)) css.push(rule(selector,{[pageSpace+'group-footer']:room}));
    }
    css.push(rule(card,{'anchor-scope':messageAnchorScope}),
      rule(card+block,{'anchor-name':footerAnchor,
        'padding-block-end':'calc(var('+statSpace+',0px) + var('+pageSpace+'group-footer,0px) + var('+pageSpace+'count-footer,0px))'}),
      rule(card+header,{'anchor-name':messageHeadingAnchors,
        'margin-block-end':'calc(var('+pageSpace+'group-avatar,0px) + var('+pageSpace+'count-avatar,0px))'}));
    if (stats.length) {
      let rows = [], sharedRow;
      for (const entry of stats) {
        if (entry[1].align) rows.push([entry]);
        else { if (!sharedRow) {sharedRow=[];rows.push(sharedRow);} sharedRow.push(entry); }
      }
      const rowHeight = row=>Math.max(25,...row.map(([,o])=>Math.max((o.appearance?.size ?? 13)*1.3,
        (o.prefix?.size ?? 13)*1.3,o.icon?.size ?? 0)+8+Math.max(0,o.y ?? 0)));
      const room = rows.map(rowHeight);
      const bar=values.cardLayout?.footerBar && rows.length===1 && !rows[0].some(([,o])=>o.align) &&
        [pair?.edit,pair?.more].some(control=>control?.region==='footer');
      const paper=bar && values.cardLayout.footerBar==='paper';
      const stackWidth=paperStackWidth(pair);
      const stackable=paper && (stats.length===3 || stackWidth>PAPER_STACK_WIDTH);
      if(stackable){
        css.push('@container (width < '+stackWidth+'px){'+
          rule(card+' > :is(.mes_block,.mesAvatarWrapper)',{'--huijing-stat-lift':'28px','--huijing-stat-reserve':'0px'})+'}');
      }
      const divided=bar && values.cardLayout.footerBar==='split';
      const photo=values.avatarScale?.working.avatarPhoto??values.avatarPhoto;
      const widePhoto=values.bodyText?.flow==='wide' && photo?.[photo.mode==='separate'?role:'common']?.widthPx;
      const wide=bar && widePhoto;
      const portrait=photo?.[photo.mode==='separate'?role:'common'];
      const alignedSplit=values.cardLayout?.footerBar==='split' && rows.length===1 && stats.length===1 &&
        stats[0][1].align && [pair?.edit,pair?.more].some(item=>item?.region==='footer');
      const separateArt=values.footerArt?.layers.some(layer=>layer.visible!==false &&
        (!layer.scope || layer.scope==='both' || layer.scope===role));
      const parallel=values.cardLayout?.footerBar===true && (rows.length===1 || (rows.length===2 && sharedRow)) &&
        [pair?.edit,pair?.more].some(item=>item?.region==='footer') &&
        !separateArt && !visibleFooterText(values.footerText,role).length;
      // A positioned avatar column cannot resolve a later sibling as an
      // anchor. Stack the two in-flow items when stats use the message or
      // split rail anchor. Pixel-width single bars already position locally.
      if(!wide && !(parallel && widePhoto) && values.bodyText?.flow==='wide' &&
          hasExplicitAvatarGeometry(portrait) && portrait.display!=='fill'){
        const enabled=stats.map(([id])=>visibleStat(card,id)+':has('+avatar+STAT_ITEMS[id].selector+visible+')');
        const grid=':is('+enabled.join(',')+'):has(> .mesAvatarWrapper > .avatar > img)'+
          ':not(:has(> .mes_block > '+wideBodyCompanion+'))';
        css.push(rule(grid,{display:'grid','grid-template-columns':'minmax(0,1fr)'}),
          rule(grid+' > :is(.mes_block,.mesAvatarWrapper)',{'grid-area':'1 / 1','align-self':'start'}),
          rule(grid+' > .mesAvatarWrapper',{position:'static',inset:'auto'}));
      }
      const companion=':has('+block+' > '+nativeTail+')';
      const statCard=parallel?card+companion:card;
      if(wide){
        // An absolutely positioned portrait column cannot anchor its children to
        // a later sibling. Give it the card height and position stats locally.
        css.push(rule(statCard+' > .mesAvatarWrapper',{'inset-block-end':px(values.cardLayout.padding??10),
          'block-size':'auto','max-block-size':'none','justify-content':'flex-start','pointer-events':'none','overflow':'visible'}),
          rule(statCard+' > .mesAvatarWrapper > *',{'pointer-events':'auto'}));
      }
      const total = bar||alignedSplit?0:room.reduce((a,b)=>a+b,0);
      for (const [id] of stats) css.push(rule(visibleStat(statCard,id)+
        ':has('+avatar+STAT_ITEMS[id].selector+visible+')',{[statSpace]:px(total)}));
      if(parallel)css.push(...parallelFooterCss(card+':not('+companion+')',rows,room,pair,widePhoto,values.cardLayout.padding??10));
      rows.forEach((row,rowIndex)=>row.forEach(([id,o],index)=>{
        const align=o.align ?? 'left', cols=row.length;
        const after=bar?(divided?66:38):room.slice(rowIndex).reduce((a,b)=>a+b,0);
        const target=visibleStat(statCard,id)+avatar+STAT_ITEMS[id].selector+visible;
        const padding=alignedSplit?px(statInset):cols===1?'6px':'4px', {x,y}=messageFooterOffset(o);
        const full=wide?'100cqi':'anchor-size('+footerAnchor+' width)';
        const lane='clamp('+px(2*actionMinimum(pair)+24)+',27cqi,190px)';
        const reserve=stackable?'var(--huijing-stat-reserve,'+lane+')':lane;
        const rel=bar&&!divided?'max(0px,calc('+full+' - '+reserve+'))':full;
        // Reserve the actual star and prefix widths, plus four floor digits,
        // five token digits with a suffix, or a decimal duration with a suffix.
        const widths=paper?row.map(([key,stat])=>{
          const em=stat.appearance?.size??13;
          const label=key==='floor'?(stat.before??'#')+(stat.after??''):'';
          const glyphs=(key==='floor'?4:6)+Array.from(label).length;
          const icon=stat.icon?.style==='maiden'?(stat.icon.size??14):0;
          const prefix=Array.from(stat.prefix?.text??'').length*(stat.prefix?.size??em);
          return Math.ceil(glyphs*em*.64+prefix+icon+(icon||prefix?stat.prefix?.gap??4:0))+7;
        }):[];
        const sum=list=>list.reduce((a,b)=>a+b,0);
        const share=n=>'min('+px(n)+', '+rel+' * '+n+' / '+sum(widths)+')';
        const slot=paper?share(widths[index]):rel+' / '+cols;
        const before=paper?share(sum(widths.slice(0,index))):index+' * '+slot;
        const start=cols>1?'calc('+before+' + '+padding+')':padding;
        const lift=stackable?'var(--huijing-stat-lift,0px)':'0px';
        const offset=divided&&cols>1?'calc('+index+' * ('+rel+' - 8px) / '+(cols-1)+' + 4px)':align==='center'?'calc('+rel+' / 2)':start;
        css.push(rule(target,{
          position:'absolute','position-anchor':footerAnchor,inset:'auto',
          top:'calc(anchor('+footerAnchor+' bottom) - var('+pageSpace+'group-footer,0px) - var('+pageSpace+'count-footer,0px) - var(--huijing-footer-art-height,0px) - '+px(after)+' - '+lift+' + '+px(4+y)+')',
          left:align==='right'?'auto':'calc(anchor('+footerAnchor+' left) + '+offset+' + '+px(x)+')',
          right:align==='right'?'calc(anchor('+footerAnchor+' right) + '+padding+' - '+px(x)+')':'auto',
          ...(wide ? {top:'auto',bottom:'calc(var('+pageSpace+'group-footer,0px) + var('+pageSpace+'count-footer,0px) + '+lift+' + '+px((divided?52:18)-y)+')',
            left:'calc('+offset+' + '+px(x)+')'}:{}),
          ...alignedSplit&&{
            'position-anchor':messageAnchors.statRail,
            top:'calc(anchor('+messageAnchors.statRail+' top) - '+px(footerActionReserve(pair,'split')-SPLIT_ACTION_TOP+laneHeight/2-y)+')',
          },
          ...bar&&!divided&&!paper&&index>0&&{'border-inline-start':'1px solid color-mix(in srgb,currentColor 25%,transparent)','padding-inline-start':'6px'},
          translate:alignedSplit?(align==='center'?'-50%':'0%')+' -50%':divided&&cols>1?(-100*index/(cols-1))+'% 0':align==='center'?'-50% 0':'none','min-width':0,
          'max-width':'calc('+slot+(paper?' - 7px)':' - 8px)'),'white-space':'nowrap',overflow:'hidden','text-overflow':'ellipsis',
          'text-align':align,margin:0,'z-index':5,
        }));
      }));
    }
    if (!hasPages) continue;
    // A contents wrapper promotes the native counter to a flex item. Its
    // display:flex rule must not reserve the 40px minimum when hidden.
    if (move) css.push(rule(card+counter+'[hidden]',{display:'none'}));
    const rows=[
      ...(move?[{id:'group',region:group,settings:g,paths:split?[left,right]:[left,counter,right]}]:[]),
      ...(split?[{id:'count',region:s.region,settings:s,paths:[counter]}]:[]),
    ];
    const activeCard = 'body:not(.hideAllSwipeButtons) '+card;
    for (const row of rows) {
      const {id,region,settings,paths}=row;
      const chosen = id==='group';
      const {x,y} = region === 'footer' ? messageFooterOffset(settings) : {x:shift(settings,'x',100),y:Math.max(-2,settings?.y ?? 0)};
      const arrows = chosen ? Object.values(values.swipeButtons?.style ?? {}) : [];
      const artSizes = arrows.flatMap(b=>[b.mode==='material' ? swipeImageSize(b,g) : 0,b.fontSize ?? 0]);
      const centered=chosen && region==='footer' && g?.arrangement==='compact';
      const compact=centered?compactSwipeDimensions(g,values.swipeButtons,s):null;
      const size = compact?.height ?? Math.max(chosen&&g?.arrangement==="ends"?36:32,Math.ceil(1.3*(s?.appearance?.size ?? g?.size ?? 12)+6),...artSizes.map(v=>v+6));
      const height = size + Math.max(0,y) + 8;
      const property = pageSpace+id+'-'+region;
      const selectors=pageSelector(card,g,s,chosen,split);
      for (const selector of selectors) css.push(rule(selector,{[property]:px(height),
        ...(chosen && region==='footer' && values.cardLayout?.footerBar==='paper' && {'--huijing-page-divider':footerDivider(g)})}));
      if (chosen) css.push(rule(activeCard+wrap+liveControl,{position:'static',display:'contents'}));
      const baseAnchor=region==='avatar'?headAnchor:footerAnchor;
      const width='anchor-size('+baseAnchor+' width)';
      const peer=pageSpace+(region==='avatar'?'group-avatar':'count-footer');
      const mayOverlapPrevious=region==='avatar' ? !chosen : chosen;
      const extra=mayOverlapPrevious ? ' + var('+peer+',0px)' : '';
      if (!move && !chosen && region==='footer') {
        // Leave both native buttons and their wrapper in place when only the counter is moved.
        css.push(rule(activeCard+wrap+liveControl,{bottom:'var('+property+',0px)'}),
          rule(activeCard+left+liveControl,{bottom:'calc(var(--swipeCounterHeight) + var(--swipeCounterMargin) + var('+property+',0px))'}));
      }
      const top=region==='avatar' ?
        'calc(anchor('+baseAnchor+' bottom) + '+px(y+2)+extra+')':
        'calc(anchor('+baseAnchor+' bottom) - var('+property+',0px) - '+(chosen?'var('+peer+',0px)':'0px')+' + '+px(y+2)+')';
      const gap='min('+px(g?.gap ?? 5)+', '+width+' / 16)';
      const isEnds=chosen && g?.arrangement==='ends';
      const rightGroup=chosen&&g?.arrangement==='right';
      const side=rightGroup?'min(64px, '+width+' * .3)':'min('+px(compact?.side??Math.max(isEnds?84:44,Math.ceil((g?.size ?? 12)*2),...artSizes))+', '+width+(isEnds?' / 3)':' / 4)');
      const center=rightGroup?'min(48px, '+width+' * .3)':'min('+px(compact?.center??Math.max(72,Math.ceil((s?.appearance?.size ?? g?.size ?? 12)*6)))+', '+width+' / 3)';
      for (const path of paths) {
        const alignment = chosen ? (isEnds && path===left?'left':isEnds && path===right?'right':'center') : (s?.align ?? 'center');
        const laneOffset = chosen && !isEnds && path!==counter ?
          (path===left?'-1':'1')+' * ('+side+' / 2 + '+gap+(split?'':' + '+center+' / 2')+')' : '0px';
        const origin=rightGroup?width+' - '+side+' - '+gap+(split?'':' - '+center+' / 2'):width+' / 2';
        const mid='calc('+origin+' + '+laneOffset+' + '+px(x)+')';
        const extent=path===counter ? (chosen ? center : 'min(70%, '+width+')') : side;
        const target=activeCard+path+liveControl;
        if(centered && !split && s?.hideSingle && path!==counter){
          // Tavern also shows both controls on pristine greetings with just
          // one reply. Match the flex preview when the counter takes no space.
          const single=activeCard+'.last_mes:not(:has('+counter+'.swipe-picker-enabled))';
          const both='.swipes_visible:has('+left+liveControl+'):has('+right+liveControl+')';
          const offset=(path===left?'-':'+')+' ('+side+' / 2 + '+gap+' / 2)';
          const atCenter='calc(anchor('+baseAnchor+' left) + '+width+' / 2 + '+px(x);
          css.push(rule(single+':not('+both+')'+path+liveControl,{left:atCenter+')'}),
            rule(single+both+path+liveControl,{left:atCenter+' '+offset+')'}));
        }
        css.push(rule(target,{
          position:'absolute','position-anchor':baseAnchor,inset:'auto',top,
          left:alignment==='right'?'auto':'calc(anchor('+baseAnchor+' left) + '+(alignment==='center'?mid:px(4+x))+')',
          right:alignment==='right'?'calc(anchor('+baseAnchor+' right) + '+px(4-x)+')':'auto',
          translate:alignment==='center'?'-50% 0':'none',transform:'none',
          ...(rightGroup||centered||isEnds)&&{'text-align':'center','line-height':px(size),'font-variant-numeric':'tabular-nums'},
          width:extent,'min-width':0,height:px(size),'min-height':px(size),margin:0,padding:0,
          'box-sizing':'border-box','align-items':'center','justify-content':'center','flex-direction':'row',
          'white-space':'nowrap',overflow:'hidden','z-index':7,
        }));
      }
    }
  }
  if (!css.length) return '';
  if ([...statPlan(values.nativeStats,'ai'),...statPlan(values.nativeStats,'user')].length)
    warn('nativeStats.messageBottomBrowser','统计信息的位置','支持 CSS 锚点的浏览器可将统计信息显示在消息底部。旧浏览器保留头像区位置。','conditional');
  if (move || split)
    warn('swipeGroup.positionBrowser','回复翻页的位置','支持 CSS 锚点的浏览器可显示配置的位置。旧浏览器保留酒馆的翻页位置。','conditional');
  return geometricSupport(css);
}
