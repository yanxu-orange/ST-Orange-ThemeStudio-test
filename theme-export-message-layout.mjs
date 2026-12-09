import {CHAT_CARD} from './chat-layout.mjs';
import {messageAnchors,messageAnchorScope,messageHeadingAnchors} from './theme-export-anchors.mjs';
import {STAT_ITEMS} from './native-stats.mjs';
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
    eligible.push(base+'.last_mes:is(.swipes_visible,.last_swipe):has(> .swipeRightBlock > .swipe_right'+liveControl+')');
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
    if (!stats.length && !hasPages) continue;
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
      const total = room.reduce((a,b)=>a+b,0);
      for (const [id] of stats) css.push(rule('body:not(.'+nativeStatOff[id]+',.documentstyle,.hideChatAvatars) '+card+
        ':has('+avatar+STAT_ITEMS[id].selector+visible+')',{[statSpace]:px(total)}));
      rows.forEach((row,rowIndex)=>row.forEach(([id,o],index)=>{
        const align=o.align ?? 'left', cols=row.length;
        const after=room.slice(rowIndex).reduce((a,b)=>a+b,0);
        const target='body:not(.'+nativeStatOff[id]+',.documentstyle,.hideChatAvatars) '+card+avatar+STAT_ITEMS[id].selector+visible;
        const padding=cols===1?'6px':'4px', x=shift(o,'x',100), y=Math.max(-4,o.y ?? 0);
        const rel='anchor-size('+footerAnchor+' width)';
        const start=cols>1?'calc('+index+' * '+rel+' / '+cols+' + '+padding+')':padding;
        const offset=align==='center'?'calc('+rel+' / 2)':start;
        css.push(rule(target,{
          position:'absolute','position-anchor':footerAnchor,inset:'auto',
          top:'calc(anchor('+footerAnchor+' bottom) - var('+pageSpace+'group-footer,0px) - var('+pageSpace+'count-footer,0px) - '+px(after)+' + '+px(4+y)+')',
          left:align==='right'?'auto':'calc(anchor('+footerAnchor+' left) + '+offset+' + '+px(x)+')',
          right:align==='right'?'calc(anchor('+footerAnchor+' right) + '+padding+' - '+px(x)+')':'auto',
          translate:align==='center'?'-50% 0':'none','min-width':0,
          'max-width':'calc('+rel+' / '+cols+' - 8px)','white-space':'nowrap',overflow:'hidden','text-overflow':'ellipsis',
          'text-align':align,margin:0,'z-index':5,
        }));
      }));
    }
    if (!hasPages) continue;
    const rows=[
      ...(move?[{id:'group',region:group,settings:g,paths:split?[left,right]:[left,counter,right]}]:[]),
      ...(split?[{id:'count',region:s.region,settings:s,paths:[counter]}]:[]),
    ];
    const activeCard = 'body:not(.hideAllSwipeButtons) '+card;
    for (const row of rows) {
      const {id,region,settings,paths}=row;
      const chosen = id==='group';
      const y = Math.max(-2,settings?.y ?? 0), x = shift(settings,'x',100);
      const arrows = chosen ? Object.values(values.swipeButtons?.style ?? {}) : [];
      const artSizes = arrows.flatMap(b=>[b.mode==='material' ? b.imageSize ?? 25 : 0,b.fontSize ?? 0]);
      const size = Math.max(32,Math.ceil(1.3*(s?.appearance?.size ?? g?.size ?? 12)+6),...artSizes.map(v=>v+6));
      const height = size + Math.max(0,y) + 8;
      const property = pageSpace+id+'-'+region;
      const selectors=pageSelector(card,g,s,chosen,split);
      for (const selector of selectors) css.push(rule(selector,{[property]:px(height)}));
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
      const side='min('+px(Math.max(44,Math.ceil((g?.size ?? 12)*2),...artSizes))+', '+width+' / 4)';
      const center='min('+px(Math.max(72,Math.ceil((s?.appearance?.size ?? g?.size ?? 12)*6)))+', '+width+' / 3)';
      for (const path of paths) {
        const alignment = chosen ? (isEnds && path===left?'left':isEnds && path===right?'right':'center') : (s?.align ?? 'center');
        const laneOffset = chosen && !isEnds && path!==counter ?
          (path===left?'-1':'1')+' * ('+side+' / 2 + '+gap+(split?'':' + '+center+' / 2')+')' : '0px';
        const mid='calc('+width+' / 2 + '+laneOffset+' + '+px(x)+')';
        const extent=path===counter ? (chosen ? center : 'min(70%, '+width+')') : side;
        const target=activeCard+path+liveControl;
        css.push(rule(target,{
          position:'absolute','position-anchor':baseAnchor,inset:'auto',top,
          left:alignment==='right'?'auto':'calc(anchor('+baseAnchor+' left) + '+(alignment==='center'?mid:px(4+x))+')',
          right:alignment==='right'?'calc(anchor('+baseAnchor+' right) + '+px(4-x)+')':'auto',
          translate:alignment==='center'?'-50% 0':'none',transform:'none',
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
