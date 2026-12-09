import assert from 'node:assert/strict';
import test from 'node:test';
import {staticSelect2Css} from '../theme-export-select2.mjs';

test('use the opening page ownership, not all open dropdowns globally',()=>{
  const css=staticSelect2Css([
    {owner:'#WorldInfo',value:{color:'#225533',radius:11}},
    {owner:'#left-nav-panel',value:{}},
  ],{color:'#315379'});
  assert.match(css,/body:has\(#WorldInfo select\.select2-hidden-accessible/);
  assert.match(css,/\[aria-expanded="true"\]\[aria-owns\]:not\(#WorldInfo \*\)/);
  assert.match(css,/select2-container--open ~ .select2-container\.select2-container--open/);
  assert.match(css,/select2-results__option:not\(:is\(\.select2-results__option--highlighted/);
  assert.match(css,/border-radius:11px!important/);
  assert.doesNotMatch(css,/#left-nav-panel/);
  assert.equal(staticSelect2Css([],undefined),'');
});
