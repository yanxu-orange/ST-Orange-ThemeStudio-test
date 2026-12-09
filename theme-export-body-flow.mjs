import {CHAT_CARD} from './chat-layout.mjs';
import {avatarScopedValue,hasExplicitAvatarGeometry,wideBodyCompanion} from './chat-avatar.mjs';

const rule = (selector,props)=>'html '+selector+'{'+Object.entries(props).map(([name,value])=>name+':'+value+'!important').join(';')+'}';

export function staticWideBodyCss(values,warn) {
  if (values.bodyText?.flow!=='wide') return '';
  const css = [];
  let usesFullWidth=false;
  const avatars = values.avatarScale?.working.avatarPhoto ?? values.avatarPhoto;
  for (const role of ['ai','user']) {
    const photo=avatarScopedValue(avatars,role);
    if (photo?.display==='fill') continue;
    usesFullWidth=true;
    if (hasExplicitAvatarGeometry(photo)) continue; // The exported avatar geometry handles this case.
    const card='body:not(.documentstyle,.hideChatAvatars) '+CHAT_CARD+'[is_user="'+String(role==='user')+'"]'+
      ':has(> .mesAvatarWrapper > .avatar > img):not(:has(> .mes_block > '+wideBodyCompanion+'))';
    css.push(rule(card,{display:'flow-root'}),
      rule(card+' > .mesAvatarWrapper',{float:'left','padding-block-end':'0px'}),
      rule(card+' > .mes_block',{display:'block','overflow':'visible','inline-size':'auto','min-inline-size':'0'}),
      rule(card+' > .mes_block > :is(.mes_reasoning_details,.mes_text,.mes_media_wrapper,.mes_file_wrapper)',{clear:'both'}));
  }
  if (usesFullWidth) warn('bodyText.flow.companion','正文占满卡片','有其他扩展插入整组楼尾组件时，保留酒馆原排版，以免遮挡该组件。','conditional');
  return css.join('\n');
}
