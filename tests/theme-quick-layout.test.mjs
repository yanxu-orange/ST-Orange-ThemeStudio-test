import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeQuickLayout, groupTracks} from '../theme-quick-layout.mjs';
import {stableRoleKey,groupNativeRecords,parseRecentTimestamp} from '../theme-quick-recent-groups.mjs';
import {themeQuickFields} from '../theme-quick-settings.mjs';
test('layout preferences validate separate input, avatar, recent and grouping without changing theme default',()=>{
 assert.deepEqual(normalizeQuickLayout(),{input:null,avatar:null,recent:null,grouped:true});
 assert.deepEqual(normalizeQuickLayout({input:'native',avatar:'B',recent:'auto',grouped:true}),{input:'native',avatar:'B',recent:'auto',grouped:true});
 assert.equal(normalizeQuickLayout({grouped:false}).grouped,false);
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

test('group directory occupies one full track and pair layout belongs to nested records',()=>{
 assert.match(groupTracks,/recentChatList\{[^}]*grid-template-columns:minmax\(0,1fr\)!important/);
 assert.match(groupTracks,/jh-recent-role-group\{grid-column:1\/-1!important/);
 assert.match(groupTracks,/data-jh-recent-layout=pair\] \.jh-recent-records\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
 assert.doesNotMatch(groupTracks,/data-jh-recent-layout=pair\] \.recentChatList\{/);
});

test('recent timestamps compare latest independently of pinned ordering in Chinese and English',()=>{
 assert.equal(parseRecentTimestamp('2026年12月24日 下午2:30'),new Date(2026,11,24,14,30).getTime());
 assert.equal(parseRecentTimestamp('December 24, 2026 2:30 PM'),new Date(2026,11,24,14,30).getTime());
});

test('invalid or absent optional declarations do not advertise theme-specific layout support',()=>{
 const sheet=(roots)=>{const style=Object.keys(roots);style.getPropertyValue=k=>roots[k];return {cssRules:[{selectorText:':root',style}]}};
 assert.equal(themeQuickFields(sheet({'--huijing-theme-input-layout':'oops','--huijing-theme-recent-layout':'bad','--huijing-theme-avatar-mode':'B','--huijing-theme-avatar-decoration-image':'none'})),null);
 assert.equal(themeQuickFields(sheet({'--huijing-theme-avatar-mode':'B'})),null);
 const standalone=themeQuickFields(sheet({'--huijing-theme-avatar-mode':'A','--huijing-theme-avatar-decoration-image':'url("image.png")'}));
 assert.equal(standalone.layoutMarkers.decoration,true);assert.equal(standalone.layoutMarkers.legacyWallpaperBridge,undefined);
 const legacy=themeQuickFields(sheet({'--huijing-theme-avatar-mode':'B','--huijing-theme-avatar-decoration-image':'var(--jh-active-wallpaper,var(--jh-wallpaper-resource,none))'}));
 assert.equal(legacy.layoutMarkers.legacyWallpaperBridge,true);
 const input=themeQuickFields(sheet({'--huijing-theme-input-layout':'A'}));assert.equal(input.layoutMarkers.input,'A');
});
