import test from 'node:test';
import assert from 'node:assert/strict';
import {themeQuickFields} from '../theme-quick-settings.mjs';
import {readQuickSkin,quickPanelSkin} from '../theme-quick-skin.mjs';
const sheet=(value,format='2',selector=':root')=>{
  const map={'--huijing-theme-format':format,'--huijing-theme-quick-skin':value};
  return {cssRules:[{selectorText:selector,style:{*[Symbol.iterator](){yield*Object.keys(map)},getPropertyValue:key=>map[key]}}]};
};
test('theme explicitly declares its quick skin with format 2',()=>{
  assert.equal(themeQuickFields(sheet('jinghai')).quickSkin,'jinghai');
  assert.equal(themeQuickFields(sheet('jinghai','1')),null);
  assert.equal(themeQuickFields(sheet('jinghai','2','.unrelated')),null);
  assert.equal(themeQuickFields(sheet('unknown')),null);
  assert.equal(readQuickSkin('url(https://example.invalid/style.css)'),null);
});
test('follow theme uses only the current recognized skin and original overrides it',()=>{
  assert.equal(quickPanelSkin({quickSkin:'jinghai'},'follow'),'jinghai');
  assert.equal(quickPanelSkin({quickSkin:'jinghai'},'original'),null);
  assert.equal(quickPanelSkin({name:'京海雪夜'},'follow'),null);
  assert.equal(quickPanelSkin(null,'follow'),null);
  assert.equal(quickPanelSkin({quickSkin:'other'},'follow'),null);
});
