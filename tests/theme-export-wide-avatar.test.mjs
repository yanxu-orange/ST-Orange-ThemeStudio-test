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
  // Natural statistics flow below the avatar only without the enhanced layout.
  const rules=fallback.split('\n');
  assert.ok(rules.length>0 && rules.every(rule=>rule.startsWith('html:not([data-huijing-theme-avatar-layout]) body:not(.documentstyle,.hideChatAvatars)')));
  for(const role of ['true','false']){
    const scoped=rules.filter(rule=>rule.includes('[is_user="'+role+'"]')).join('\n');
    assert.match(scoped,/\.mesAvatarWrapper\{position:relative!important;inset:auto!important;float:left!important/);
    assert.match(scoped,/\.mes_block > :is\([^{}]*\.mes_text[^{}]*\)\{clear:both!important/);
    assert.ok(scoped.split('\n').every(rule=>rule.includes(':not(:has(> .mes_block > :is(.otl-footer,')&&rule.includes(':not(.selected)')));
  }
  const grid={bodyText:{flow:'wide'},avatarPhoto:photos,cardLayout:{footerBar:true}};
  const conditional=staticWideBodyCss(grid,()=>{});
  assert.match(conditional,/\.mesIDDisplay:not\(\[hidden\],\.displayNone,:empty\)/);
  assert.ok(conditional.split('\n').every(rule=>rule.split('{')[0].split(',html ').every(target=>
    /:has\(> \.mesAvatarWrapper > \.(mesIDDisplay|tokenCounterDisplay|mes_timer):not\(\[hidden\],\.displayNone,:empty\)\)/.test(target))));
  const moved={roles:{common:{floor:{region:'footer'}}}};
  assert.equal(staticWideBodyCss({...grid,nativeStats:moved},()=>{}),'');
  assert.equal(warnings[0][0],'bodyText.flow.companion');
});
