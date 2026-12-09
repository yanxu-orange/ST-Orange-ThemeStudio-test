import {DEFAULT_WORK_NAME, EMPTY_WORK_STATE, nextWorkState, normalizeWork, validateWorkState} from './work-model.mjs';
import {uniqueId} from './unique-id.mjs';

export const WORK_DB = 'huijing.workbench.v2';
const STORE = 'work';
const KEY = 'current';
const LAST_APPLIED = 'last:applied';
const RECORD_VERSION = 1;
const LIBRARY_INDEX = 'library:index';
const HIDDEN_BUILTINS = 'library:hidden-builtins';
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

  async function transact(action,work) {
    const db = await open();
    return new Promise((resolve,reject) => {
      let state, editing, canEnable = false, failure;
      const tx = db.transaction(STORE,action ? 'readwrite' : 'readonly');
      tx.oncomplete = () => resolve({...state,...editing,canEnable});
      tx.onabort = () => reject(failure || tx.error || Error('作品操作未完成。'));
      tx.onerror = () => { failure ??= tx.error; };
      const store = tx.objectStore(STORE);
      const request = store.get(KEY);
      request.onsuccess = () => {
        try {
          state = currentState(request.result);
          editing = editingState(request.result);
          const commit = () => store.put({version:RECORD_VERSION,state,...editing},KEY);
          if (action === 'enable') {
            const previous = store.get(LAST_APPLIED);
            previous.onsuccess = () => {
              try {
                if (state.applied) return;
                if (previous.result?.version !== RECORD_VERSION) throw Error('没有可启用的上次美化。');
                state = {...state,applied:normalizeWork(previous.result.work)};
                commit();
                store.delete(LAST_APPLIED);
              } catch (error) { failure = error;tx.abort(); }
            };
            return;
          }
          const priorApplied = state.applied;
          if (action) {
            if (action === 'draft') state = nextWorkState(state,'resume',work);
            else if (action === 'applyLibrary') state = {...state,applied:normalizeWork(work)};
            else if (action === 'start') {
              state = nextWorkState(state,'resume',work);
              editing = {editing:null,baseline:state.resume};
            } else state = nextWorkState(state,action,work);
            commit();
          }
          if (action === 'stop' && priorApplied) {
            store.put({version:RECORD_VERSION,work:priorApplied},LAST_APPLIED);
            canEnable = true;
          } else if (action === 'apply' || action === 'applyLibrary') store.delete(LAST_APPLIED);
          else if (!state.applied) {
            const previous = store.getKey(LAST_APPLIED);
            previous.onsuccess = () => { canEnable = previous.result !== undefined; };
          }
        } catch (error) {
          failure = error;
          tx.abort();
        }
      };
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
            done({...state,...editing,canEnable:false});
          } else if (state.applied) done({...state,...editing,canEnable:false});
          else {
            const previous=store.getKey(LAST_APPLIED);
            previous.onsuccess=()=>done({...state,...editing,canEnable:previous.result!==undefined});
          }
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
              if (state.applied) done({entry,state:{...state,editing,baseline:next,canEnable:false}});
              else {
                const previous = store.getKey(LAST_APPLIED);
                previous.onsuccess = ()=>done({entry,state:{...state,editing,baseline:next,canEnable:previous.result!==undefined}});
              }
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
  return {load:() => transact(),write:(action,work) => transact(action,work),
    saveCurrent:(work,entry)=>changeEntry(entry ? 'overwrite' : 'add',work,entry?.id,entry?.revision,true),
    library:{list,load:loadEntry,use:useEntry,add:work=>changeEntry('add',work),
      overwrite:(entry,work)=>changeEntry('overwrite',work,entry.id,entry.revision),
      remove:entry=>changeEntry('remove',null,entry.id,entry.revision),setBuiltinHidden}};
}
