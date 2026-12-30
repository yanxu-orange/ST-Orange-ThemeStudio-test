// Minimal instrumented DOM for exercising the actual exported entry and handlers.
// Not a browser rendering test: exact native anchor IDs reproduced from ST 1.20.1.
import assert from 'node:assert/strict';
import test from 'node:test';
import { installThemeBatchDelete } from '../theme-batch-delete.mjs';
class E {
 constructor(tag,doc){this.tagName=tag;this.doc=doc;this.children=[];this.parentElement=null;this.listeners={};this.value='';this.textContent='';}
 append(...els){for(const el of els){el.parentElement=this;this.children.push(el);}}
 after(el){const p=this.parentElement;el.parentElement=p;p.children.splice(p.children.indexOf(this)+1,0,el);}
 replaceChildren(...els){for(const old of this.children)old.parentElement=null;this.children=[];this.append(...els);}
 remove(){if(this.parentElement){const p=this.parentElement;p.children.splice(p.children.indexOf(this),1);this.parentElement=null;}}
 setAttribute(k,v){this[k]=v;}
 addEventListener(k,fn){(this.listeners[k]??=[]).push(fn);}
 async click(){if(this.disabled)return;for(const fn of this.listeners.click??[])await fn({stopPropagation(){},preventDefault(){}});}
 async input(){for(const fn of this.listeners.input??[])await fn({});}
 async change(){for(const fn of this.listeners.change??[])await fn({});}
 showModal(){this.open=true;}
 close(){this.open=false;}
 get options(){return this.children;}
}
function all(root){return [root,...root.children.flatMap(all)];}
function fixture(){
 const doc={createElement(tag){return new E(tag,doc);},getElementById(id){return all(doc.documentElement).find(n=>n.id===id);}};
 doc.documentElement=doc.createElement('html');doc.head=doc.createElement('head');doc.body=doc.createElement('body');doc.documentElement.append(doc.head,doc.body);
 doc.defaultView={MutationObserver:class {observe(){}disconnect(){}}, fetch(){throw Error('real fetch forbidden');}};
 const native=doc.createElement('div'),top=doc.createElement('h4'),row=doc.createElement('div'),del=doc.createElement('div'),select=doc.createElement('select');
 del.id='ui-preset-delete-button';select.id='themes';select.value='当前';
 for(const name of ['当前','雪幕测试1','雪幕测试2','情书测试']){const option=doc.createElement('option');option.value=name;option.selected=name==='当前';select.append(option);}
 top.append(del);row.append(select);native.append(top,row);doc.body.append(native);
 const calls=[],headers={'Content-Type':'application/json','X-CSRF-Token':'fixture-token'},ctx={powerUserSettings:{theme:'当前'},getRequestHeaders:()=>headers};
 const install=installThemeBatchDelete(doc,{getContext:()=>ctx,fetcher:async(url,options)=>{calls.push({url,options});const {name}=JSON.parse(options.body);return {ok:name!=='雪幕测试2',status:name==='雪幕测试2'?500:200};}});
 return {doc,select,ctx,calls,headers,install, get dialog(){return doc.getElementById('huijing-theme-batch-manager');}};
}
const byText=(root,txt)=>all(root).find(n=>n.textContent===txt);
test('actual installed entry; search, scoped select all, explicit confirmation; success removes only one option',async()=>{
 const f=fixture(); const entry=f.doc.getElementById('huijing-theme-batch-entry');
 assert.ok(entry);await entry.click();assert.ok(f.dialog.open);
 const active=all(f.dialog).find(n=>n.tagName==='label'&&n.children.some(child=>child.textContent==='当前'));
 assert.equal(active.children[0].disabled,true);
 const input=all(f.dialog).find(n=>n.type==='search');input.value='雪幕';await input.input();
 await byText(f.dialog,'全选当前结果').click();
 await byText(f.dialog,'检查选中项').click();
 assert.equal(f.calls.length,0);
 assert.ok(byText(f.dialog,'雪幕测试1'));assert.ok(byText(f.dialog,'雪幕测试2'));
 await byText(f.dialog,'确认删除 2 项').click();
 assert.deepEqual(f.calls.map(x=>JSON.parse(x.options.body).name),['雪幕测试1','雪幕测试2']);
 for(const call of f.calls){assert.equal(call.url,'/api/themes/delete');assert.equal(call.options.method,'POST');assert.equal(call.options.headers,f.headers);}
 assert.equal(f.ctx.powerUserSettings.theme,'当前');
 assert.equal(f.select.value,'当前');
 assert.deepEqual(f.select.options.map(o=>o.value),['当前','雪幕测试2','情书测试']);
 assert.ok(byText(f.dialog,'已删除 1 项；失败 1 项；保留 0 项。'));
 assert.ok(f.doc.getElementById('huijing-theme-batch-reload-message'));
 await byText(f.dialog,'关闭').click();assert.equal(f.dialog,undefined);
});
test('cancel before commit issues zero requests',async()=>{
 const f=fixture();await f.doc.getElementById('huijing-theme-batch-entry').click();
 await byText(f.dialog,'全选当前结果').click();
 await byText(f.dialog,'检查选中项').click();
 await byText(f.dialog,'返回修改').click();
 await byText(f.dialog,'取消').click();
 assert.deepEqual(f.calls,[]);assert.equal(f.dialog,undefined);
});
test('native active theme changes after review; it is skipped, and no switch occurs',async()=>{
 const f=fixture();await f.doc.getElementById('huijing-theme-batch-entry').click();
 const input=all(f.dialog).find(n=>n.type==='search');input.value='情书';await input.input();
 await byText(f.dialog,'全选当前结果').click();await byText(f.dialog,'检查选中项').click();
 f.select.value='情书测试';f.ctx.powerUserSettings.theme='情书测试';
 await byText(f.dialog,'确认删除 1 项').click();
 assert.deepEqual(f.calls,[]);assert.equal(f.ctx.powerUserSettings.theme,'情书测试');assert.ok(byText(f.dialog,'已删除 0 项；失败 0 项；保留 1 项。'));
});
