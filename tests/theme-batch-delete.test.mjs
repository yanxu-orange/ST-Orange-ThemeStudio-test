import assert from 'node:assert/strict';
import test from 'node:test';
import {buildThemeRows, filteredRows, selectionAfterFilter, deleteSelectedThemes, isSafeThemeName} from '../theme-batch-delete.mjs';

test('active theme is protected, including case aliases',()=>{
 const rows=buildThemeRows(['正在使用','雪幕','测试 A','当前','CURRENT','current'],['正在使用','current']);
 assert.deepEqual(rows.map(r=>r.reason),['正在使用','','','','正在使用','正在使用']);
});
test('literal Chinese/emoji are valid; path, names with unsafe chars, collisions, duplicate names protected',()=>{
 assert.equal(isSafeThemeName('🍊雪幕 v0.69'),true);
 for(const name of ['','../abc','a:b','CON','name.',' name','a'.repeat(252)]) assert.equal(isSafeThemeName(name),false,name);
 const result=buildThemeRows(['A/B','AB','duplicate','duplicate','相同','相同']);
 assert.equal(result.every(r=>r.reason),true);
});
test('filter select-all is scoped, never modifies hidden selections or active row',()=>{
 const rows=buildThemeRows(['雪幕 当前','雪幕 测试1','雪幕 测试2','情书测试'],['雪幕 当前']);
 const filtered=filteredRows(rows,'雪幕');
 const after=selectionAfterFilter(filtered,new Set(['情书测试']),true);
 assert.deepEqual([...after],['情书测试','雪幕 测试1','雪幕 测试2']);
 assert.deepEqual([...selectionAfterFilter(filtered,after,false)],['情书测试']);
});
test('sequential delete successes, HTTP failures, missing entries, and active changes',async()=>{
 let themeNames=['当前','试1','试2','试3','试4'];
 let active='当前';
 const calls=[],success=[],progress=[];
 let inFlight=0;
 const result=await deleteSelectedThemes(['当前','试1','试2','试3','试4','消失','试1'],{
  snapshot:()=>({ready:true,rows:buildThemeRows(themeNames,[active])}),
  request:async name=>{assert.equal(inFlight++,0); calls.push(name); await Promise.resolve(); --inFlight;
    if(name==='试1'){active='试4';return {ok:true,status:200};}
    if(name==='试2')return {ok:false,status:500};
    throw new Error('network');
  },
  onSuccess:name=>{success.push(name);themeNames=themeNames.filter(x=>x!==name);},
  onProgress:(...x)=>progress.push(x),
 });
 assert.deepEqual(calls,['试1','试2','试3']);
 assert.deepEqual(success,['试1']);
 assert.deepEqual(result.deleted,['试1']);
 assert.equal(result.failed.length,2);
 assert.equal(result.skipped.length,3);
 assert.equal(result.refreshNeeded,true);
 assert.equal(progress.length,6);
});
test('when native current state is unavailable no request is sent',async()=>{
 const result=await deleteSelectedThemes(['试'],{snapshot:()=>({ready:false,rows:[{name:'试',reason:''}]}),request:()=>assert.fail('deleted despite unsafe context')});
 assert.equal(result.skipped.length,1);assert.equal(result.refreshNeeded,false);
});
test('404 and network uncertainty require refresh, no retries',async()=>{
 const calls=[];
 const result=await deleteSelectedThemes(['a','b'],{snapshot:()=>({ready:true,rows:buildThemeRows(['a','b'],['current'])}),request:async name=>{calls.push(name);if(name==='a')return {ok:false,status:404};throw Error('network');}});
 assert.deepEqual(calls,['a','b']);assert.equal(result.deleted.length,0);assert.equal(result.failed.length,2);assert.equal(result.refreshNeeded,true);
});
