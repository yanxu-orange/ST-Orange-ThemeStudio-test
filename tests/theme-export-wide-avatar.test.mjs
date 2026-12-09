import assert from 'node:assert/strict';
import {test} from 'node:test';
import {chatAvatarCss} from '../chat-avatar.mjs';
import {staticWideBodyCss} from '../theme-export-body-flow.mjs';

test('explicit wide avatar takes no horizontal space from a grid footer or its body',()=>{
  const area={mode:'common',common:280};
  const photos={mode:'common',common:{widthPx:140,heightMode:'fixed',height:170}};
  const css=chatAvatarCss('html',area,photos,14,undefined,undefined,'wide',()=>{});
  assert.match(css,/\.mesAvatarWrapper\{position:absolute!important;inset-inline-start:14px!/);
  assert.match(css,/\.mes_block\{position:relative!important;inline-size:100%!important/);
  assert.match(css,/\.ch_name\{margin-inline-start:max\(/);
  const warnings=[];
  const fallback=staticWideBodyCss({bodyText:{flow:'wide'},avatarPhoto:photos},(...args)=>warnings.push(args));
  assert.equal(fallback,'');
  assert.equal(warnings[0][0],'bodyText.flow.companion');
});
