import {newWork,DEFAULT_WORK_NAME, EMPTY_WORK_STATE, nextWorkState, normalizeWork, validateWorkState} from './work-model.mjs';
import {uniqueId} from './unique-id.mjs';

export const WORK_DB = 'huijing.workbench.v2';
const STORE = 'work';
const KEY = 'current';
const LAST_APPLIED = 'last:applied';
const RECORD_VERSION = 1;
const LIBRARY_INDEX = 'library:index';
const RECOVERY = 'draft:recovery';
const RECOVERY_INDEX = 'draft:archive:index';
const archivedDraft = id=>'draft:archive:'+id;
const archiveHeads = record=>{
  if (record === undefined) return [];
  if (!Array.isArray(record.entries) || record.entries.some(entry=>!validId(entry?.id) ||
      typeof entry.name!=='string' || !Number.isFinite(entry.updated))) throw Error('草稿列表无法读取。');
  return record.entries;
};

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
      newWork()),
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
        done({...state,recoveryId,recoveryUpdated:meta?.updated});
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
        done({...state,recoveryId,recoveryUpdated:meta?.updated,resume:normalizeWork({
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
  // Recovery IDs change on a checkpoint, but two tabs may share a checkpoint.
  // Make each incremental write monotonic as well, even within one millisecond.
  const stale=(expected,meta)=>expected.id!==(meta?.id??null) ||
    (Object.hasOwn(expected,'updated') && expected.updated!==meta?.updated);
  function putArchive(store,get,id,record,updated,done) {
    get(RECOVERY_INDEX,index=>{
      const entries=archiveHeads(index).filter(item=>item.id!==id);
      if(record){
        store.put(record,archivedDraft(id));
        entries.unshift({id,name:record.work.name,updated});
      }else store.delete(archivedDraft(id));
      store.put({entries},RECOVERY_INDEX);
      done();
    });
  }
  function writeRecovery(recoveryId,name,changes,backup) {
    let written;
    return libraryTransaction('readwrite',(store,get,done)=>{
      get(RECOVERY,meta=>{
        if(backup && (backup.branch||stale({id:recoveryId,updated:backup.updated},meta))){
          const branch=backup.branch||uniqueId(),updated=Date.now();
          const record=backup.dirty?{work:normalizeWork(backup.work),baseline:backup.baseline,editing:backup.editing}:null;
          putArchive(store,get,branch,record,updated,()=>done({branch,updated}));
          return;
        }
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
        const updated=Math.max(Date.now(),(meta?.updated??0)+1);
        store.put({id:recoveryId,name:name ?? meta?.name ?? null,parts,updated},RECOVERY);
        written={context,fresh,used};
        done({updated});
      });
    }).then(result=>{
      if(!written)return result;
      const {context,fresh,used}=written;
      if (imageContext !== context) return result;
      for (const [value,id] of context.assetsByValue) if (!used.has(id)) context.assetsByValue.delete(value);
      for (const [value,id] of fresh) context.assetsByValue.set(value,id);
      return result;
    });
  }

  // Park an editable snapshot and its source revision in the same transaction
  // that switches the live slot. The old single-slot format stays readable.
  function parkCurrent(store,get,current,transition,done) {
    if (!transition) { done();return; }
    get(RECOVERY,meta=>{
      const id=meta?.id ?? null;
      const other=!!transition.branch||stale(transition,meta);
      if(other&&!Object.hasOwn(transition,'updated'))throw Error('草稿已在其他页面切换，请重新打开工作台。');
      // A stale window's discard choice never applies to another window.
      const finish=()=>{
        if(transition.branch && transition.choice==='discard')putArchive(store,get,transition.branch,null,null,done);
        else done();
      };
      if (!other && transition.choice!=='keep') { finish();return; }
      const context=editingState(current);
      readRecovery(get,currentState(current),state=>{
        if(!state.resume || (other&&JSON.stringify(state.resume)===JSON.stringify(context.baseline)&&context.editing)){finish();return}
        putArchive(store,get,id||uniqueId(),{work:state.resume,...context},meta?.updated??Date.now(),finish);
      });
    });
  }

  function archivedWork(record) {
    if(!record)throw Error('草稿已移除，请重新打开作品库。');
    return normalizeWork(record.work);
  }
  function loadDraft(id) {
    if(!validId(id))throw Error('草稿编号无效。');
    return libraryTransaction('readonly',(_,get,done)=>get(archivedDraft(id),record=>done(archivedWork(record))));
  }
  function restoreDraft(id,transition) {
    if(!validId(id)) throw Error('草稿编号无效。');
    return libraryTransaction('readwrite',(store,get,done)=>{
      get(archivedDraft(id),record=>{
        const work=archivedWork(record),context=editingState(record);
        get(KEY,current=>parkCurrent(store,get,current,transition,()=>{
          get(RECOVERY_INDEX,index=>{
            if(!archiveHeads(index).some(item=>item.id===id))throw Error('草稿已移除，请重新打开作品库。');
            const resume = editing=>{
              const state=nextWorkState(currentState(current),'resume',work);
              const baseline=context.baseline;
              store.put({version:RECORD_VERSION,state,editing,baseline},KEY);
              store.delete(archivedDraft(id));
              store.put({entries:archiveHeads(index).filter(item=>item.id!==id)},RECOVERY_INDEX);
              resetRecovery(store,get,work.overrides,recoveryId=>{
                const finish=canEnable=>done({...state,editing,baseline,recoveryId,canEnable,restoredAsCopy:!!context.editing&&!editing});
                if(state.applied) finish(false);
                else get(LAST_APPLIED,previous=>finish(previous!==undefined));
              });
            };
            if (!context.editing) resume(null);
            else get(libraryKey(context.editing.id),source=>resume(source?.revision===context.editing.revision ? context.editing : null));
          });
        }));
      });
    });
  }

  function removeDraft(id) {
    if(!validId(id)) throw Error('草稿编号无效。');
    return libraryTransaction('readwrite',(store,get,done)=>get(RECOVERY_INDEX,index=>{
      store.delete(archivedDraft(id));
      store.put({entries:archiveHeads(index).filter(item=>item.id!==id)},RECOVERY_INDEX);
      done();
    }));
  }

  function transact(action,work,transition) {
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
        const proceed=()=>{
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
        };
        if (action==='start') parkCurrent(store,get,record,transition,proceed);
        else proceed();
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
      get(LIBRARY_INDEX,index=>get(RECOVERY_INDEX,archive=>done({entries:indexValue(index),drafts:archiveHeads(archive)})));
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
  function useEntry(entry,action,transition) {
    if (!validId(entry.id) || !['resume','apply'].includes(action)) throw Error('无法识别作品操作。');
    return libraryTransaction('readwrite',(store,get,done)=>{
      get(libraryKey(entry.id),record=>{
        const work = entryWork(record,entry.revision);
        get(KEY,current=>{
          const proceed=()=>{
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
          };
          if (action==='resume') parkCurrent(store,get,current,transition,proceed);
          else proceed();
        });
      });
    });
  }
  function renameEditing(store,get,entry,revision,source,done) {
    get(KEY,current=>{
      if (current?.editing?.id !== entry.id || current.editing.revision !== revision) return done(entry);
      current.editing.revision = entry.revision;
      current.baseline = {...(current.baseline ?? source),name:entry.name};
      const state = current.state;
      // Only a save puts the very same snapshot in both slots. A different
      // saved or applied work may have the same title as the open one.
      if (state.resume?.name === source.name) {
        const resume = {...state.resume,name:entry.name};
        if (state.saved === state.resume) state.saved = resume;
        state.resume = resume;
      }
      store.put(current,KEY);
      get(RECOVERY,meta=>{
        // Keep the draft's own title, section references and write stamp.
        if (meta?.name === source.name) store.put({...meta,name:entry.name},RECOVERY);
        done(entry);
      });
    });
  }
  function changeEntry(action,work,id,revision,select=false,expected) {
    const next = action === 'remove' ? null : normalizeWork(work);
    let fresh = action === 'add',conflict=false;
    if (fresh) id = uniqueId();
    else if (!validId(id)) throw Error('作品编号无效。');
    return libraryTransaction('readwrite',(store,get,done)=>{
      get(LIBRARY_INDEX,record=>{
        const entries = indexValue(record), existing = entries.find(entry=>entry.id === id);
        function save(current) {
          if(!fresh&&select&&expected&&Object.hasOwn(expected,'updated')&&
              (!existing||!current||current.revision!==revision||existing.revision!==revision)){
            id=uniqueId();fresh=true;conflict=true;
            next.name=next.name.slice(0,77).replace(/[\uD800-\uDBFF]$/,'')+' 副本';
          }
          if (!fresh && (!existing || !current)) throw Error('这件作品已移除。');
          if (!fresh && (current.version !== RECORD_VERSION || current.revision !== revision || existing.revision !== revision))
            throw Error(unchanged);
          if (action === 'rename') {
            if (current.work.name === next.name) return done(existing);
            // Copy only from the revision checked in this transaction, never the live canvas.
            next.overrides = current.work.overrides;
          }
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
              const finishSave=()=>{
                const state = nextWorkState(currentState(current),'save',next);
                const editing = {id:entry.id,revision:entry.revision};
                store.put({version:RECORD_VERSION,state,editing,baseline:next},KEY);
                resetRecovery(store,get,state.resume?.overrides,recoveryId=>{
                  const finish=canEnable=>done({entry,conflict,state:{...state,editing,baseline:next,recoveryId,canEnable}});
                  if (state.applied) finish(false);
                  else get(LAST_APPLIED,previous=>finish(previous !== undefined));
                });
              };
              parkCurrent(store,get,current,expected?{...expected,choice:'discard'}:null,finishSave);
            });
          } else if (action === 'rename') {
            renameEditing(store,get,entry,revision,current.work,done);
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
  return {
    hasPractice:key=>libraryTransaction('readonly',(store,_,done)=>{
      const request=store.count('lesson:book:'+key);
      request.onsuccess=()=>done(request.result>0);
    }),
    readPractice:key=>libraryTransaction('readonly',(_,get,done)=>get('lesson:book:'+key,done)),
    writePractice:(key,value)=>libraryTransaction('readwrite',store=>{
      if(value)store.put(value,'lesson:book:'+key);else store.delete('lesson:book:'+key);
    }),
    load:() => transact(),write:(action,work,transition) => transact(action,work,transition),writeRecovery,restoreDraft,removeDraft,
    saveCurrent:(work,entry,expected)=>changeEntry(entry ? 'overwrite' : 'add',work,entry?.id,entry?.revision,true,expected),
    library:{list,load:loadEntry,loadDraft,use:useEntry,add:work=>changeEntry('add',work),
      rename:(entry,name)=>changeEntry('rename',{name,overrides:{}},entry.id,entry.revision),
      overwrite:(entry,work)=>changeEntry('overwrite',work,entry.id,entry.revision),
      remove:entry=>changeEntry('remove',null,entry.id,entry.revision)}};
}
