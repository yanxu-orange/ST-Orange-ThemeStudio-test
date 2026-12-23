import {avatarLayoutFallback} from './theme-avatar-layout.mjs';
import {CHAT_CARD} from './chat-layout.mjs';
import {avatarScopedValue,hasExplicitAvatarGeometry,wideBodyCompanion} from './chat-avatar.mjs';

const statColumns = {
  floor: ['no-mesIDDisplay','.mesIDDisplay'],
  tokens: ['no-tokenCount','.tokenCounterDisplay'],
  time: ['no-timer','.mes_timer'],
};

function usesNaturalStatLane(settings,role) {
  const items = settings?.roles?.[settings.scope === 'separate' ? role : 'common'];
  return !Object.values(items ?? {}).some(item=>item.region === 'footer' || item.align || item.x || item.y);
}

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
    const card='body:not(.documentstyle,.hideChatAvatars) '+CHAT_CARD+'[is_user="'+String(role==='user')+'"]'+
      ':has(> .mesAvatarWrapper > .avatar > img):not(:has(> .mes_block > '+wideBodyCompanion+'))';
    const cleared = ' > .mes_block > :is(.mes_reasoning_details,.mes_text,.mes_media_wrapper,.mes_file_wrapper)';
    if (hasExplicitAvatarGeometry(photo)) {
      if (!usesNaturalStatLane(values.nativeStats,role)) continue;
      // The wrapper retains its natural height, including the native last-message
      // spacing. Keep the footer's existing grid when its layout owns these rows.
      const targets = !values.cardLayout?.footerBar ? [card+':not(.selected)'] : Object.values(statColumns).map(([off,selector])=>card
        .replace('body:not(.documentstyle,.hideChatAvatars)', 'body:not(.documentstyle,.hideChatAvatars,.'+off+')')
        +':not(.selected):has(> .mesAvatarWrapper > '+selector+':not([hidden],.displayNone,:empty))');
      const joined = suffix=>targets.map(target=>target+suffix).join(',html ');
      css.push(rule(joined(''),{display:'flow-root'}),
        rule(joined(' > .mesAvatarWrapper'),{position:'relative',inset:'auto',float:'left','margin-inline-end':'10px'}),
        rule(joined(' > .mes_block'),{display:'block','overflow':'visible','inline-size':'auto','min-inline-size':'0'}),
        rule(joined(' > .mes_block > .ch_name'),{'margin-inline-start':'0px'}),
        rule(joined(cleared),{clear:'both'}));
      continue;
    }
    css.push(rule(card,{display:'flow-root'}),
      rule(card+' > .mesAvatarWrapper',{float:'left'}),
      rule(card+' > .mes_block',{display:'block','overflow':'visible','inline-size':'auto','min-inline-size':'0'}),
      rule(card+cleared,{clear:'both'}));
  }
  if (usesFullWidth) warn('bodyText.flow.companion','正文占满卡片','有其他扩展插入整组楼尾组件时，保留酒馆原排版，以免遮挡该组件。','conditional');
  return css.join('\n').replace(/html (?=body)/g,avatarLayoutFallback+' ');
}
