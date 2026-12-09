import {messageAnchors,messageHeadingAnchors} from './theme-export-anchors.mjs';
import {CHAT_CARD} from './chat-layout.mjs';
import {buttonIconArtwork} from './send-icon-style.mjs';
import {themeCssString} from './theme-export-resources.mjs';

const ORIGINAL_GROUP = ' > .ch_name > .mes_buttons';
const NATIVE_FOOTER = ':is(.otl-footer,.otl-native-footer,.lantai-latest-summary,.lantai-workshop-results,.lantai-round-record,.lantai-world-briefing)';
const rail = '--huijing-theme-controls-rail';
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

function replacement(target,item,icon,url,size) {
  if (item.mode === 'text' && item.text) {
    const count = Array.from(item.text).length;
    return rule(target+'::before',{content:themeCssString(item.text),...appearance,
      display:'inline-block','vertical-align':'middle','white-space':'nowrap','max-width':'100%',overflow:'hidden',
      'text-overflow':'ellipsis','font-size':px(Math.min(size ?? 14,count<=3 ? Math.floor(22/count) : 13)),
      'line-height':1,'pointer-events':'none'});
  }
  if (!url) return '';
  return rule(target+'::before',{content:'""',display:'inline-block','vertical-align':'middle',
    'inline-size':px(Math.min(size ?? 17,24)),'block-size':px(Math.min(size ?? 17,24)),'pointer-events':'none'})+
    'html '+target+'::before{'+buttonIconArtwork(icon.kind,url)+'}';
}

function positioned(button,root,group) {
  const item = group[button];
  const footer = item.region==='footer';
  const siblingId = button==='edit' ? 'more' : 'edit';
  const sibling = group[siblingId];
  const both = hasPlacement(sibling) && (sibling.region ?? 'avatar')===(item.region ?? 'avatar');
  const reserveNativeSibling = !footer && !hasPlacement(sibling);
  const y = px(item.y ?? 0);
  const separation = both && button==='more' ? 30 : 0;
  const edge = px((footer ? 28 : 2)+separation-(item.x ?? 0));
  const boundary = reserveNativeSibling ? 'anchor('+neighbor+' left,32px)' : '2px';
  const right = 'min(max('+boundary+','+edge+'),max(0px,100% - 30px))';
  const menuRight = 'min('+right+',max(0px,100% - 132px))';
  const floor = 'calc(anchor('+rail+' top) - var('+space+'))';
  const headStart = 'anchor('+head+' top,0px)';
  const headerAlign = {bottom:'calc(anchor('+head+' bottom) - 25px)',center:'calc(anchor('+head+' center) - 12px)'};
  const start = footer ? 'max(anchor('+lastContent+' bottom,'+floor+'),calc('+floor+' + '+y+'))' :
    'max('+headStart+',calc('+ (headerAlign[item.align] ?? headStart)+' + '+y+'))';
  const base = {position:'absolute',inset:'auto',top:start,right,margin:0,'z-index':5,transition:'opacity .15s',
    'position-anchor':footer ? rail : head};
  const actions = {...base,top:'calc('+start+' + 24px)',left:'2px',right:menuRight,width:'auto',
    'justify-content':'flex-end','flex-wrap':'wrap',overflow:'visible','pointer-events':'none','z-index':6};
  // The original sibling relationship drives the menu and the real edit controls.
  const siblingAnchor = reserveNativeSibling ? rule(root+path[siblingId],{'anchor-name':neighbor}) : '';
  return siblingAnchor+rule(root+path[button],base)+rule(root+panel[button],actions)+
    rule(root+panel[button]+' > :is(.mes_button,.menu_button)',{'pointer-events':'auto'});
}

export async function staticMessageButtonsCss(settings,store,warn,buttonImages) {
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
    const looks = group.appearance;
    for (const selector of [...Object.values(path),panel.more+' > .mes_button',panel.edit+' > .menu_button']) {
      if (looks?.colorSource==='custom' && looks.color) css.push(rule(root+selector,{color:looks.color}));
      if (looks?.fontSize !== undefined) css.push(rule(root+selector+'::before',{
        display:'inline-block',scale:'min(1.35,calc('+looks.fontSize+' / 16))',
      }));
    }
    for (const button of ['edit','more']) {
      const item = group[button];
      if (!item) continue;
      const icon = item.mode==='material' && settings.buttons[role+'-'+button];
      const url = icon && (icon.kind==='icon' ? vector(icon.id) : image(settings.images[icon.id].image));
      css.push(replacement(root+path[button],item,icon,url,looks?.fontSize));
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
      const reserve = 52+Math.max(...foot.map(button=>Math.max(0,group[button].y ?? 0)));
      rules.push(rule(root,{[space]:px(reserve)}),
        rule(root+' > :nth-last-child(1 of '+visibleContent+')',{'anchor-name':lastContent}),
        rule(root+' > .mes_text:nth-last-child(1 of '+visibleContent+')',
          {'anchor-name':lastContent+', --huijing-metadata-reading'}),
        rule(root+':where(:not(:has(> '+NATIVE_FOOTER+')))::after',{content:'""',display:'block','anchor-name':rail,
          'margin-block-start':'var('+space+')'}),
        rule(root+' > :nth-child(1 of '+NATIVE_FOOTER+')',{'anchor-name':rail,'margin-block-start':'var('+space+')'}));
    }
    for (const button of moved) rules.push(positioned(button,root,group));
    css.push('@supports (anchor-scope: --huijing-theme-controls-rail) and (top:anchor(top)){'+rules.join('\n')+'}');
    warn('messageButtons.'+role+'.placement','编辑与更多的位置','支持 CSS 锚点的浏览器可显示头尾位置。按钮在所在楼的可用宽度内定位，较宽的操作栏会换行。');
  }
  return css.join('\n');
}
