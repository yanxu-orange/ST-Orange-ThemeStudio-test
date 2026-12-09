import {DEFAULT_WORK_NAME, EMPTY_WORK_STATE, nextWorkState, normalizeWork, validateWorkState} from './work-model.mjs';
import {uniqueId} from './unique-id.mjs';

export const WORK_DB = 'huijing.workbench.v2';
const STORE = 'work';
const KEY = 'current';
const LAST_APPLIED = 'last:applied';
const RECORD_VERSION = 1;
const LIBRARY_INDEX = 'library:index';
const HIDDEN_BUILTINS = 'library:hidden-builtins';
const RECOVERY = 'draft:recovery';
const recoveryPart = key=>'draft:section:'+key;
const recoveryImage = id=>'draft:image:'+id;
const imageData = value=>typeof value === 'string' && /^data:image\/[^;,]+;base64,/u.test(value);
// Stored recovery sections use references for embedded images. Normal saved
// works retain their existing portable format and never include these markers.
function mapImageLeaves(value,visit,path=[]) {
  if (imageData(value)) return visit(value,path);
  if (Array.isArray(value)) return value.map((item,index)=>mapImageLeaves(item,visit,[...path,index]));
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value)
    .map(([key,item])=>[key,mapImageLeaves(item,visit,[...path,key])]));
  return value;
}
function checkpointImage(base,path) {
  let node=base;
  for (const key of path) node=node && Object.hasOwn(node,key) ? node[key] : undefined;
  if (!imageData(node)) throw Error('找不到草稿的图片。');
  return node;
}
function restoreSection(value,base,images) {
  if (Array.isArray(value)) return value.map(item=>restoreSection(item,base,images));
  if (value && typeof value === 'object') {
    if (Array.isArray(value.$checkpointImage)) return checkpointImage(base,value.$checkpointImage);
    if (typeof value.$recoveryImage === 'string') {
      if (!images.has(value.$recoveryImage)) throw Error('找不到草稿的图片。');
      return images.get(value.$recoveryImage);
    }
    return Object.fromEntries(Object.entries(value).map(([key,item])=>[key,restoreSection(item,base,images)]));
  }
  return value;
}
const sectionKey = key=>/^[a-z][a-z0-9]*$/iu.test(key) && !Object.hasOwn(Object.prototype,key);
const libraryKey = id=>'library:work:'+id;
const validId = id=>typeof id === 'string' && /^[a-z0-9-]{1,80}$/u.test(id);
function indexValue(record) {
  if (record === undefined) return [];
  if (record.version !== RECORD_VERSION || !Array.isArray(record.entries) || record.entries.some(entry=>
    !validId(entry?.id) || typeof entry.name !== 'string' || !Number.isSafeInteger(entry.revision) ||
    entry.revision < 1 || !Number.isFinite(entry.updated))) throw Error('作品库列表无法读取。');
  return record.entries;
}
function editingState(record) {
  const entry = record?.editing;
  return {
    editing: validId(entry?.id) && Number.isSafeInteger(entry.revision) && entry.revision > 0
      ? {id:entry.id,revision:entry.revision} : null,
    baseline: normalizeWork(record?.baseline ??
      (record && !Object.hasOwn(record,'baseline') ? record.state?.resume : null) ??
      {name:DEFAULT_WORK_NAME,overrides:{}}),
  };
}
function currentState(record) {
  if (record === undefined) return {...EMPTY_WORK_STATE};
  if (record.version !== RECORD_VERSION) throw Error('无法读取此版本的作品记录。');
  return validateWorkState(record.state);
}

export function createWorkStorage(indexedDB = globalThis.indexedDB) {
  let database, opening;
  async function open() {
    if (database) return database;
    if (opening) return opening;
    if (!indexedDB?.open) throw Error('此浏览器无法使用本地作品存储。');
    opening = new Promise((resolve,reject) => {
      const request = indexedDB.open(WORK_DB,1);
      let blocked = false;
      request.onupgradeneeded = () => { if (blocked) request.transaction.abort(); else request.result.createObjectStore(STORE); };
      request.onerror = () => reject(request.error);
      request.onblocked = () => { blocked = true; reject(Error('作品存储被其他页面占用。')); };
      request.onsuccess = () => {
        if (blocked) { request.result.close(); return; }
        database = request.result;
        database.onversionchange = () => { database.close(); database = opening = null; };
        resolve(database);
      };
    }).catch(error => { opening = null; throw error; });
    return opening;
  }

  // The full resume is a checkpoint. Automatic recovery writes only edited
  // sections and newly referenced images, never reapplies or saves a library work.
  let imageContext;
  function cacheImages(id,base,assets=new Map()) {
    imageContext={id,base:base ?? {},assetsByValue:new Map([...assets].map(([key,value])=>[value,key]))};
  }
  function readRecovery(get,state,done) {
    get(RECOVERY,meta=>{
      const recoveryId=meta?.id ?? null, base=state.resume?.overrides ?? {};
      const sections=Object.keys(meta?.parts ?? {}), ids=Object.values(meta?.parts ?? {}).flat();
      if (!sections.length && !meta?.name) {
        cacheImages(recoveryId,base);
        done({...state,recoveryId});
        return;
      }
      const assets=new Map(), encoded=new Map();
      const finish=()=>{
        cacheImages(recoveryId,base,assets);
        const overrides={...base};
        for (const [key,value] of encoded) {
          if (value == null) delete overrides[key];
          else overrides[key]=restoreSection(value,base,assets);
        }
        done({...state,recoveryId,resume:normalizeWork({
          name:meta.name ?? state.resume?.name ?? DEFAULT_WORK_NAME,overrides,
        })});
      };
      const unique=new Set(ids);
      let pending=sections.length+unique.size;
      if (!pending) { finish();return; }
      for (const id of unique) get(recoveryImage(id),value=>{
        if (!imageData(value)) throw Error('找不到草稿的图片。');
        assets.set(id,value);
        if (!--pending) finish();
      });
      for (const key of sections) get(recoveryPart(key),value=>{
        encoded.set(key,value);
        if (!--pending) finish();
      });
    });
  }
  function resetRecovery(store,get,base,done) {
    get(RECOVERY,meta=>{
      for (const [key,ids] of Object.entries(meta?.parts ?? {})) {
        store.delete(recoveryPart(key));
        for (const id of new Set(ids)) store.delete(recoveryImage(id));
      }
      const recoveryId=uniqueId();
      store.put({id:recoveryId,parts:{}},RECOVERY);
      cacheImages(recoveryId,base);
      done(recoveryId);
    });
  }
  function writeRecovery(recoveryId,name,changes) {
    let written;
    return libraryTransaction('readwrite',(store,get,done)=>{
      get(RECOVERY,meta=>{
        if ((meta?.id ?? null) !== recoveryId || imageContext?.id !== recoveryId)
          throw Error('草稿已在其他页面切换，请重新打开工作台。');
        const context=imageContext, parts={...meta?.parts};
        const previouslyUsed=new Set(Object.values(parts).flat());
        const fresh=new Map();
        for (const [key,value] of Object.entries(changes)) {
          if (!sectionKey(key)) throw Error('草稿设置无效。');
          const used=new Set();
          const packed=mapImageLeaves(value,image=>{
            if (!context.checkpointPaths) {
              context.checkpointPaths=new Map();
              mapImageLeaves(context.base,(data,path)=>{context.checkpointPaths.set(data,path);return data;});
            }
            const path=context.checkpointPaths.get(image);
            if (path) return {$checkpointImage:path};
            const cached=context.assetsByValue.get(image);
            let id=previouslyUsed.has(cached) ? cached : fresh.get(image);
            if (!id) {
              id=uniqueId();
              fresh.set(image,id);
              store.put(image,recoveryImage(id));
            }
            used.add(id);
            return {$recoveryImage:id};
          });
          store.put(packed,recoveryPart(key));
          parts[key]=[...used];
        }
        const used=new Set(Object.values(parts).flat());
        for (const id of previouslyUsed) if (!used.has(id)) store.delete(recoveryImage(id));
        store.put({id:recoveryId,name:name ?? meta?.name ?? null,parts},RECOVERY);
        written={context,fresh,used};
        done();
      });
    }).then(()=>{
      const {context,fresh,used}=written;
      if (imageContext !== context) return;
      for (const [value,id] of context.assetsByValue) if (!used.has(id)) context.assetsByValue.delete(value);
      for (const [value,id] of fresh) context.assetsByValue.set(value,id);
    });
  }

  function transact(action,work) {
    return libraryTransaction(action ? 'readwrite' : 'readonly',(store,get,done)=>{
      get(KEY,record=>{
        let state=currentState(record), editing=editingState(record), reset=false;
        const commit=()=>store.put({version:RECORD_VERSION,state,...editing},KEY);
        const finish=canEnable=>{
          const result=merged=>done({...merged,...editing,canEnable});
          if (reset) resetRecovery(store,get,state.resume?.overrides,recoveryId=>result({...state,recoveryId}));
          else readRecovery(get,state,result);
        };
        if (action === 'enable') {
          get(LAST_APPLIED,previous=>{
            if (!state.applied) {
              if (previous?.version !== RECORD_VERSION) throw Error('没有可启用的上次美化。');
              state={...state,applied:normalizeWork(previous.work)};
              commit();
              store.delete(LAST_APPLIED);
            }
            finish(false);
          });
          return;
        }
        const priorApplied=state.applied;
        if (action) {
          if (action === 'applyLibrary') state={...state,applied:normalizeWork(work)};
          else if (action === 'start') {
            state=nextWorkState(state,'resume',work);
            editing={editing:null,baseline:state.resume};
            reset=true;
          } else {
            state=nextWorkState(state,action,work);
            reset=action !== 'stop';
          }
          commit();
        }
        if (action === 'stop' && priorApplied) {
          store.put({version:RECORD_VERSION,work:priorApplied},LAST_APPLIED);
          finish(true);
        } else if (action === 'apply' || action === 'applyLibrary') {
          store.delete(LAST_APPLIED);
          finish(false);
        } else if (state.applied) finish(false);
        else get(LAST_APPLIED,previous=>finish(previous !== undefined));
      });
    });
  }
  async function libraryTransaction(mode,operation) {
    const db = await open();
    return new Promise((resolve,reject)=>{
      let value,failure;
      const tx = db.transaction(STORE,mode), store = tx.objectStore(STORE);
      tx.oncomplete = ()=>resolve(value);
      tx.onabort = ()=>reject(failure || tx.error || Error('作品库操作未完成。'));
      tx.onerror = ()=>{ failure ??= tx.error; };
      const guarded = action=>{
        try { action(); }
        catch(error) { failure = error;tx.abort(); }
      };
      const get = (key,read)=>{
        const request = store.get(key);
        request.onsuccess = ()=>guarded(()=>read(request.result));
      };
      guarded(()=>operation(store,get,result=>{ value = result; }));
    });
  }
  function list() {
    return libraryTransaction('readonly',(_store,get,done)=>{
      get(LIBRARY_INDEX,index=>get(HIDDEN_BUILTINS,hidden=>done({
        entries:indexValue(index),
        hidden:Array.isArray(hidden) ? hidden.filter(validId) : [],
      })));
    });
  }
  const unchanged = '这件作品已在其他页面更新，请重新选择。';
  function entryWork(record,revision) {
    if (!record) throw Error('这件作品已移除。');
    if (record.version !== RECORD_VERSION || record.revision !== revision) throw Error(unchanged);
    return normalizeWork(record.work);
  }
  function loadEntry(id,revision) {
    if (!validId(id)) throw Error('作品编号无效。');
    return libraryTransaction('readonly',(_store,get,done)=>{
      get(libraryKey(id),record=>done(entryWork(record,revision)));
    });
  }
  function useEntry(entry,action) {
    if (!validId(entry.id) || !['resume','apply'].includes(action)) throw Error('无法识别作品操作。');
    return libraryTransaction('readwrite',(store,get,done)=>{
      get(libraryKey(entry.id),record=>{
        const work = entryWork(record,entry.revision);
        get(KEY,current=>{
          const previousState = currentState(current);
          const state = nextWorkState(previousState,action,work);
          const editing = action === 'resume' ? {editing:{id:entry.id,revision:entry.revision},baseline:work} : editingState(current);
          if (action === 'apply') state.resume = previousState.resume;
          store.put({version:RECORD_VERSION,state,...editing},KEY);
          if (action === 'apply') {
            store.delete(LAST_APPLIED);
            readRecovery(get,state,merged=>done({...merged,...editing,canEnable:false}));
          } else resetRecovery(store,get,state.resume?.overrides,recoveryId=>{
            const finish=canEnable=>done({...state,...editing,recoveryId,canEnable});
            if (state.applied) finish(false);
            else get(LAST_APPLIED,previous=>finish(previous !== undefined));
          });
        });
      });
    });
  }
  function changeEntry(action,work,id,revision,select=false) {
    const next = action === 'remove' ? null : normalizeWork(work);
    const fresh = action === 'add';
    if (fresh) id = uniqueId();
    else if (!validId(id)) throw Error('作品编号无效。');
    return libraryTransaction('readwrite',(store,get,done)=>{
      get(LIBRARY_INDEX,record=>{
        const entries = indexValue(record), existing = entries.find(entry=>entry.id === id);
        function save(current) {
          if (!fresh && (!existing || !current)) throw Error('这件作品已移除。');
          if (!fresh && (current.version !== RECORD_VERSION || current.revision !== revision || existing.revision !== revision))
            throw Error(unchanged);
          const rest = entries.filter(entry=>entry.id !== id);
          let entry;
          if (next) {
            entry = {id,name:next.name,revision:fresh ? 1 : revision+1,updated:Date.now()};
            const payload = {version:RECORD_VERSION,revision:entry.revision,work:next};
            if (fresh) store.add(payload,libraryKey(id));
            else store.put(payload,libraryKey(id));
            rest.unshift(entry);
          } else store.delete(libraryKey(id));
          store.put({version:RECORD_VERSION,entries:rest},LIBRARY_INDEX);
          if (select) {
            get(KEY,current=>{
              const state = nextWorkState(currentState(current),'save',next);
              const editing = {id:entry.id,revision:entry.revision};
              store.put({version:RECORD_VERSION,state,editing,baseline:next},KEY);
              resetRecovery(store,get,state.resume?.overrides,recoveryId=>{
                const finish=canEnable=>done({entry,state:{...state,editing,baseline:next,recoveryId,canEnable}});
                if (state.applied) finish(false);
                else get(LAST_APPLIED,previous=>finish(previous !== undefined));
              });
            });
          } else if (action === 'remove') {
            get(KEY,current=>{
              const context = editingState(current);
              if (context.editing?.id === id)
                store.put({version:RECORD_VERSION,state:currentState(current),...context,editing:null},KEY);
              done(entry);
            });
          } else done(entry);
        }
        if (fresh) save();
        else get(libraryKey(id),save);
      });
    });
  }
  function setBuiltinHidden(id,hidden) {
    if (!validId(id)) throw Error('内置作品编号无效。');
    return libraryTransaction('readwrite',(store,get)=>{
      get(HIDDEN_BUILTINS,record=>{
        const ids = new Set(Array.isArray(record) ? record.filter(validId) : []);
        if (hidden) ids.add(id);
        else ids.delete(id);
        store.put([...ids],HIDDEN_BUILTINS);
      });
    });
  }
  return {load:() => transact(),write:(action,work) => transact(action,work),writeRecovery,
    saveCurrent:(work,entry)=>changeEntry(entry ? 'overwrite' : 'add',work,entry?.id,entry?.revision,true),
    library:{list,load:loadEntry,use:useEntry,add:work=>changeEntry('add',work),
      overwrite:(entry,work)=>changeEntry('overwrite',work,entry.id,entry.revision),
      remove:entry=>changeEntry('remove',null,entry.id,entry.revision),setBuiltinHidden}};
}
