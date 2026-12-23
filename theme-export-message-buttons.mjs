import {artworkKind} from './send-icon-assets.mjs';
import {messageControlCss,messageLabel,actionMinimum} from './button-readability.mjs';
import {messageAnchors,messageHeadingAnchors} from './theme-export-anchors.mjs';
import {CHAT_CARD,PARALLEL_FOOTER} from './chat-layout.mjs';
import {buttonIconArtwork} from './send-icon-style.mjs';
import {themeCssString} from './theme-export-resources.mjs';

const ORIGINAL_GROUP = ' > .ch_name > .mes_buttons';
const NATIVE_FOOTER = PARALLEL_FOOTER.nativeTail;
const rail = '--huijing-theme-controls-rail';
// The controls rail lives inside .mes_block's own scope. Give sibling
// statistics a separate, card-scoped name for the very same flow edge.
const railNames=rail+', '+messageAnchors.statRail;
export const SPLIT_ACTION_TOP=42;
export function footerActionReserve(group,bar){
  const controls=[group.edit,group.more].filter(item=>item?.region==='footer');
  return (bar==='split'?76:52)+Math.max(0,...controls.map(item=>item.y??0));
}
const space = '--huijing-theme-controls-space';
const neighbor = '--huijing-theme-controls-neighbor';
const head = messageAnchors.controlHeading;
const lastContent = '--huijing-theme-controls-content';
const visibleContent = ':is(.mes_text,.mes_reasoning_details[data-has-content="true"],.mes_media_wrapper:not(:empty),.mes_file_wrapper:not(:empty),.mes_bias:not(:empty)):not([hidden],.displayNone)';
const hasPlacement = item=>['region','align','x','y'].some(key=>item?.[key]!==undefined);
const appearance = {'font-family':'var(--mainFontFamily,sans-serif)','font-weight':600};
const px = value=>value+'px';
const rule = (selector,style)=>'html '+selector+'{'+Object.entries(style)
  .map(([property,value])=>property+':'+value+'!important').join(';')+'}';
const path = {edit:ORIGINAL_GROUP+' > .mes_edit',more:ORIGINAL_GROUP+' > .extraMesButtonsHint'};
const panel = {edit:' > .ch_name > .mes_edit_buttons',more:ORIGINAL_GROUP+' > .extraMesButtons'};

function replacement(target,item,icon,url,size,bar) {
  if (item.mode === 'text' && item.text) {
    const label=messageLabel(item,size);
    return rule(target+'::before',{content:themeCssString(item.text),...appearance,
      display:'inline-block','vertical-align':'middle','white-space':'nowrap','max-width':'100%',overflow:'hidden',
      'text-overflow':'ellipsis','font-size':px(label.font),
      'line-height':1.2,'pointer-events':'none'});
  }
  if (!url) return '';
  return rule(target+'::before',{content:'""',display:'inline-block','vertical-align':'middle',
    'inline-size':px(Math.min(size ?? 17,24)),'block-size':px(Math.min(size ?? 17,24)),'pointer-events':'none'})+
    'html '+target+'::before{'+buttonIconArtwork(artworkKind(icon),url)+'}';
}

function positioned(button,root,group,bar) {
  const item = group[button];
  const footer = item.region==='footer';
  const siblingId = button==='edit' ? 'more' : 'edit';
  const sibling = group[siblingId];
  const both = hasPlacement(sibling) && (sibling.region ?? 'avatar')===(item.region ?? 'avatar');
  const reserveNativeSibling = !footer && !hasPlacement(sibling);
  const y = bar===true && footer ? 'calc(var('+PARALLEL_FOOTER.top+',12px) + '+px(item.y??0)+')' :
    px((item.y ?? 0)+(bar && footer?(bar==='split'?SPLIT_ACTION_TOP:12):0));
  const separation = both && button==='more' ? (messageLabel(sibling,group.appearance?.fontSize)?.width ?? 25)+5 : 0;
  const edge = px((footer ? bar?4:28 : 2)+separation-(item.x ?? 0));
  const boundary = reserveNativeSibling ? 'anchor('+neighbor+' left,32px)' : '2px';
  const right = 'min(max('+boundary+','+edge+'),max(0px,100% - 30px))';
  const menuRight = 'min('+right+',max(0px,100% - 132px))';
  const floor = 'calc(anchor('+rail+' top) - var('+space+')'+(bar==='outline'?' + 48px':'')+')';
  const headStart = 'anchor('+head+' top,0px)';
  const headerAlign = {bottom:'calc(anchor('+head+' bottom) - 25px)',center:'calc(anchor('+head+' center) - 12px)'};
  const start = footer ? 'max(anchor('+lastContent+' bottom,'+floor+'),calc('+floor+' + '+y+'))' :
    'max('+headStart+',calc('+ (headerAlign[item.align] ?? headStart)+' + '+y+'))';
  const base = {position:'absolute',inset:'auto',top:start,right,margin:0,'z-index':5,transition:'opacity .15s',
    'position-anchor':footer ? rail : head};
  if(bar && footer){
    const width='var(--hj-action-slot)';
    if(bar==='split'){
      base.left='calc('+(button==='more'&&both?width+' + max(8px,4cqi)':'0px')+' + '+px(item.x??0)+')';
      base.right='auto';
    }else base.right='calc('+(bar===true?'var('+PARALLEL_FOOTER.edge+',8px)':'8px')+' + '+(button==='edit'&&both?width+' + 5px':'0px')+' - '+px(item.x??0)+')';
  }
  const actions = {...base,top:'calc('+start+' + 24px)',left:'2px',right:menuRight,width:'auto',
    'justify-content':'flex-end','flex-wrap':'wrap',overflow:'visible','pointer-events':'none','z-index':6};
  if(footer && button==='edit'){
    // Edit mode gets a dedicated row above the statistics and swipes.
    actions.top='calc(anchor('+lastContent+' bottom) + 6px)';
    actions.right='2px';
    actions['column-gap']='4px';
    actions['padding-bottom']='0';
  }
  let flipped='';
  if(bar && footer && button==='more'){
    // Keep the menu compact so the backdrop covers only the tray.
    actions.width='max-content';
    actions['max-width']='calc(100% - 16px)';
    actions.left='auto';
    actions.right='8px';
    actions.top='calc('+start+' - 4px - var(--huijing-stat-lift,0px))';
    actions['box-sizing']='border-box';
    actions.translate='0 -100%';
    actions.background='var(--SmartThemeBlurTintColor,Canvas)';
    actions['backdrop-filter']='blur(12px)';
    actions['border-radius']='6px';
    actions.padding='5px';
    const split=bar==='split';
    const slot='var(--hj-action-slot)';
    const trigger=split?base.left:'100% - ('+base.right+') - '+slot;
    const at='clamp(0px, '+trigger+', 100% - '+slot+')';
    const fromLeft={left:at,right:'auto','max-width':'calc(100% - '+at+')','justify-content':'flex-start'};
    const fromRight={left:'auto',right:'calc(100% - '+at+' - '+slot+')','max-width':'calc('+at+' + '+slot+')','justify-content':'flex-end'};
    if(split){
      Object.assign(fromLeft,{top:start,translate:'0 -3px'});
      Object.assign(fromRight,{top:'calc('+start+' - 36px)',translate:'0 -100%'});
    }
    Object.assign(actions,split?fromLeft:fromRight);
    // Evaluate the same responsive button midpoint for static CSS at export time.
    if ((split?1:-1)*(item.x??0)>0) {
      const crosses=w=>{
        const size=Math.max(actionMinimum(group),Math.min(74,w*.1));
        const x=(split?(both?size+Math.max(8,w*.04):0):w-8-size)+item.x;
        return split ? x+size/2>w/2 : x+size/2<=w/2;
      };
      let limit=0;
      while(limit<1200 && crosses(limit+1)) limit++;
      if(limit) flipped='@container (max-width:'+limit+'px){'+rule(root+panel.more,split?fromRight:fromLeft)+'}';
    }
  }
  // The original sibling relationship drives the menu and the real edit controls.
  const siblingAnchor = reserveNativeSibling ? rule(root+path[siblingId],{'anchor-name':neighbor}) : '';
  return siblingAnchor+rule(root+path[button],base)+rule(root+panel[button],actions)+flipped+
    rule(root+panel[button]+' > :is(.mes_button,.menu_button)',{'pointer-events':'auto'});
}

export async function staticMessageButtonsCss(settings,store,warn,buttonImages,bar) {
  if (!settings) return '';
  const roles = settings.scope==='separate' ? ['ai','user'] : ['common'];
  const [image,vector] = await buttonImages(settings,store,'消息按钮图标',slot=>{
    const [role,button] = slot.split('-');
    return roles.includes(role) && settings.roles[role]?.[button]?.mode==='material';
  });
  const css = [];
  for (const role of roles) {
    const group = settings.roles[role];
    if (!group) continue;
    const root = CHAT_CARD+(role==='common' ? '' : '[is_user="'+(role==='user')+'"]')+' > .mes_block';
    css.push(messageControlCss('html',root,group));
    const looks = group.appearance;
    for (const selector of [...Object.values(path),panel.more+' > .mes_button',panel.edit+' > .menu_button']) {
      if (looks?.colorSource==='custom' && looks.color) css.push(rule(root+selector,{color:looks.color}));
      if (Object.keys(path).some(id=>path[id]===selector && ['text','material'].includes(group[id]?.mode))) continue;
      if (looks?.fontSize !== undefined) css.push(rule(root+selector+'::before',{
        display:'inline-block',scale:'min(1.35,calc('+looks.fontSize+' / 16))',
      }));
    }
    for (const button of ['edit','more']) {
      const item = group[button];
      if (!item) continue;
      const icon = item.mode==='material' && settings.buttons[role+'-'+button];
      const url = icon && (icon.kind==='icon' ? vector(icon.id) : image(settings.images[icon.id].image));
      css.push(replacement(root+path[button],item,icon,url,looks?.fontSize,bar));
    }
    const moved = ['edit','more'].filter(button=>hasPlacement(group[button]));
    if (!moved.length) continue;
    const foot = moved.filter(button=>group[button].region==='footer');
    const rules = [rule(root,{position:'relative','anchor-scope':[rail,head,neighbor,lastContent,'--huijing-metadata-reading'].join(', ')}),
      rule(root+' > .ch_name',{'anchor-name':messageHeadingAnchors,position:'static'}),
      rule(root+ORIGINAL_GROUP,{position:'static',overflow:'visible'})];
    const lowered = moved.filter(button=>!foot.includes(button) && (group[button].y ?? 0)>0);
    const reserveByButton = lowered.filter(button=>!['center','bottom'].includes(group[button].align));
    const row = ' > .ch_name > .flex1';
    const reserve = Math.max(0,...reserveByButton.map(button=>group[button].y+30));
    if (reserve) rules.push(rule(root+row,{'min-block-size':px(reserve)}));
    for (const button of lowered) {
      const item = group[button];
      if (item.align==='center' || item.align==='bottom') {
        warn('messageButtons.'+role+'.'+button+'.vertical','头部按钮的靠中／靠下位移',
          '原生主题保留位移。按头像区高度靠中或靠下时，较大的向下位移可能需要增加头像区高度。');
        continue;
      }
      const opened = button==='more' ? panel.more+'.visible' : ' > .mes_text > #curEditTextarea';
      rules.push(rule(root+':has('+opened+')'+row,{'min-block-size':px(Math.max(reserve,item.y+112))}));
    }
    if (foot.length) {
      const height = footerActionReserve(group,bar);
      const reserve = bar===true ? 'var('+PARALLEL_FOOTER.space+','+px(height)+')' : px(height);
      if(foot.includes('edit')) rules.push(rule(root+':has(> .mes_text > #curEditTextarea)',{
        [space]:'calc('+reserve+' + var(--hj-edit-height,44px))'
      }), '@container (width < 300px){'+rule(root,{'--hj-edit-height':'84px'})+'}');
      const spacer=bar==='paper'?'calc(var('+space+') + var(--huijing-stat-lift,0px))':'var('+space+')';
      rules.push(rule(root,{[space]:reserve}),
        rule(root+' > :nth-last-child(1 of '+visibleContent+')',{'anchor-name':lastContent}),
        rule(root+' > .mes_text:nth-last-child(1 of '+visibleContent+')',
          {'anchor-name':lastContent+', --huijing-metadata-reading'}),
        rule(root+':where(:not(:has(> '+NATIVE_FOOTER+')))::after',{content:'""',display:'block','anchor-name':railNames,
          'margin-block-start':spacer,...bar==='paper'&&{'border-block-end':'var(--huijing-page-divider,none)'},...bar==='outline'&&{
            'height':'44px','margin-block-start':'calc(var('+space+') - 48px)',
            'margin-block-end':'4px','outline':'1px solid color-mix(in srgb,currentColor 22%,transparent)','outline-offset':'-1px','border-radius':'8px',
            'pointer-events':'none'}}),
        rule(root+' > :nth-child(1 of '+NATIVE_FOOTER+')',{'anchor-name':railNames,'margin-block-start':spacer}));
    }
    for (const button of moved) rules.push(positioned(button,root,group,bar));
    css.push('@supports (anchor-scope: --huijing-theme-controls-rail) and (top:anchor(top)){'+rules.join('\n')+'}');
    warn('messageButtons.'+role+'.placement','编辑与更多的位置','支持 CSS 锚点的浏览器可显示头尾位置。按钮在所在楼的可用宽度内定位，较宽的操作栏会换行。');
  }
  return css.join('\n');
}
