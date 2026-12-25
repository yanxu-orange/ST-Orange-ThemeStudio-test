import test from 'node:test';
import assert from 'node:assert/strict';
import {readAuthoredMusicAppearance} from '../theme-music-appearance.mjs';
import {effectiveLocalMusic} from '../theme-local-music.mjs';
const rule={name:'huijing-music-skin',cssText:'@layer huijing-music-skin {.theme-inline {color: blue;}}',cssRules:[{cssText:'.theme-inline {color: blue;}'}]};
test('theme authored player CSS follows the declared generic layout rather than a skin name',()=>{
 const appearance=readAuthoredMusicAppearance({cssRules:[rule]},'compact');
 assert.deepEqual(appearance,{layout:'compact',css:'.theme-inline {color: blue;}'});
 const config={audioSkin:'plain',audioMode:'local',place:'input',authoredMusic:appearance};
 assert.equal(effectiveLocalMusic(config,null,'12345','playlist').authoredMusic,appearance);
 assert.equal(readAuthoredMusicAppearance({cssRules:[rule]},'jinghai'),null);
 assert.equal(readAuthoredMusicAppearance({cssRules:[]},'compact'),null);
});
test('only bounded CSS layers and supported cover image formats are copied',()=>{
 const sheet={cssRules:[rule,{name:'unrelated',cssText:'@layer unrelated {}',cssRules:[{cssText:'body{display:none}'}]}]};
 assert.equal(readAuthoredMusicAppearance(sheet,'illustrated','url("https://example.invalid/art.webp")').art,'https://example.invalid/art.webp');
 assert.equal(readAuthoredMusicAppearance(sheet,'illustrated','url("data:image/webp;base64,AA==")').art,'data:image/webp;base64,AA==');
 assert.equal(readAuthoredMusicAppearance(sheet,'illustrated','url("javascript:alert(1)")').art,undefined);
 assert.equal(readAuthoredMusicAppearance({cssRules:[{...rule,cssRules:[{cssText:'x'.repeat(200001)}]}]},'compact'),null);
});
