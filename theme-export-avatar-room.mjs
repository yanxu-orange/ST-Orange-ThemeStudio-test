// The chat owns the scrollport and each message owns an independent query box.
// Capture chat width before entering the inner container; percentages and cqi
// in the artwork must continue to refer to the original card content box.
import {CHAT_CARD} from './chat-layout.mjs';

export const roomTop='var(--hj-room-up,0px)';
export const roomLeft='var(--hj-room-left,0px)';
export const roomRight='var(--hj-room-right,0px)';

// Absolute artwork starts at the padding edge. Grid cards have independent
// insets and must not borrow a border or a neighbouring gutter as paint space.
export function avatarPaintInsets(values){
  const grid=values.messageGrid, pad=values.cardLayout?.padding??10;
  return {top:(grid?.ct??pad)+'px',left:(grid?.cl??pad)+'px',right:(grid?.cr??pad)+'px'};
}

export function avatarRoomCss(values){
  const layout=values.cardLayout??{},border=values.cardAppearance?.border;
  const edge=name=>border?.range==='all'||border?.range==='sides'&&(!border.edges||border.edges.includes(name))
    ? Math.floor(border.width??1) : 0;
  const shift=(edge('left')-edge('right'))/2;
  const grid=values.messageGrid && avatarPaintInsets(values);
  const own=grid?values.messageGrid.ct:(layout.padding??10)+edge('top');
  const card='html body:not(.documentstyle,.hideChatAvatars) '+CHAT_CARD;
  const normal=':not(.selected,.smallSysMes,[style*="display: none"],[style*="display:none"]):has(> .mesAvatarWrapper > .avatar > img)';
  const target=card+normal;
  const next=target+' + '+CHAT_CARD.split(' > ').at(-1)+normal;
  const spare='(var(--hj-room-chat,100cqi) - 100cqi) / 2';
  const side=delta=>'max(0px,calc('+spare+' + '+delta+'px))';
  return [
    '@property --hj-room-chat{syntax:"<length>";inherits:true;initial-value:0px}',
    'html #sheld > #chat{container-type:inline-size!important}',
    target+'{--hj-room-chat:100cqi;--hj-room-up:'+own+'px;--hj-room-left:'+(grid?.left??side(shift))+';--hj-room-right:'+(grid?.right??side(-shift))+';container-type:inline-size!important}',
    layout.gap?next+'{--hj-room-up:'+(own+layout.gap)+'px}':'',
  ].join('');
}

// The original rectangle becomes the content box. Padding only creates paint
// space; cover must still be cropped to the old rectangle, even in a mixed run.
export function outerPaint(paint){
  return {...paint,'box-sizing':'content-box',
    margin:'calc(0px - '+roomTop+') calc(0px - '+roomRight+') 0 calc(0px - '+roomLeft+')',
    padding:roomTop+' '+roomRight+' 0 '+roomLeft,
    'background-origin':'content-box',
    'background-clip':paint['background-size'].split(/,(?![^()]*\))/).map(s=>s.trim()==='cover'?'content-box':'border-box').join(',')};
}
