import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeQuickLayout} from '../theme-quick-layout.mjs';
import {stableRoleKey,groupNativeRecords} from '../theme-quick-recent-groups.mjs';
import {themeQuickFields} from '../theme-quick-settings.mjs';
test('layout preferences validate separate input, avatar, recent and grouping without changing theme default',()=>{
 assert.deepEqual(normalizeQuickLayout(),{input:null,avatar:null,recent:null,grouped:false});
 assert.deepEqual(normalizeQuickLayout({input:'native',avatar:'B',recent:'auto',grouped:true}),{input:'native',avatar:'B',recent:'auto',grouped:true});
 assert.deepEqual(normalizeQuickLayout({input:'oops',avatar:'auto',recent:'bad',grouped:'true'}),normalizeQuickLayout());
});
test('role grouping uses native stable avatar or group key, not matching display name',()=>{
 const card=(obj)=>({getAttribute:key=>obj[key]});const cards=[card({'data-avatar':'a'}),card({'data-avatar':'b'}),card({'data-avatar':'a'}),card({'data-group':'2','data-avatar':'a'}),card({}),card({})];
 assert.equal(stableRoleKey(cards[3],3),'group:2');
 assert.deepEqual([...groupNativeRecords(cards).values()].map(x=>x.length),[2,1,1,1,1]);
});
test('layout marker is explicit and resource declaration is separately recognized',()=>{
 const roots={'--huijing-theme-avatar-mode':'B','--huijing-theme-avatar-decoration-image':'var(--wallpaper)','--huijing-theme-input-layout':'原生','--huijing-theme-recent-layout':'pair'};const style=Object.keys(roots);style.getPropertyValue=k=>roots[k];
 assert.deepEqual(themeQuickFields({cssRules:[{selectorText:':root',style}]}).layoutMarkers,{avatar:'B',decoration:true,input:'原生',recent:'pair'});
});
