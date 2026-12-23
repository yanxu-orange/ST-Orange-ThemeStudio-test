import {uniqueId} from './unique-id.mjs';
import {validEmbeddedImage, validImageUrl} from './image-sources.mjs';
import {normalizeFontDescriptor} from './font-library.mjs';
import {readMaterialOrganization,changeMaterialOrganization} from './material-organization.mjs';

export const ASSET_LIBRARY_DB = 'orange.theme-lab.mobile-test.assets.v1';
export const ASSET_LIBRARY_STORE = 'images';
export const WORKBENCH_ASSET_DB = 'huijing.workbench.v2.assets';
const ICON_STORE = 'icons';
const PREFERENCES_STORE = 'preferences';

export class AssetLibraryError extends Error {
  constructor(code, message, cause) {
    super(message, cause ? {cause} : undefined);
    this.name = 'AssetLibraryError';
    this.code = code;
  }
}

function storageError(error) {
  if (error instanceof AssetLibraryError) return error;
  if (error?.name === 'QuotaExceededError') return new AssetLibraryError('QUOTA', '素材库空间不足，图片尚未保存。请清理不需要的素材后重试。', error);
  return new AssetLibraryError('STORAGE', '素材库读写失败，请重试。', error);
}

export function createAssetRecord({name = '我的图片', image,graphic,workshopScope} = {}, {id = uniqueId(), createdAt = Date.now()} = {}) {
  const kind = validEmbeddedImage(image) ? 'upload' : validImageUrl(image) ? 'url' : '';
  if (!kind) throw new AssetLibraryError('INVALID_IMAGE', '素材图片格式无效，请使用 PNG、JPG、WebP、GIF 或 HTTP(S) 图片链接。');
  if (typeof name !== 'string' || !name.trim() || name.length > 80) throw new AssetLibraryError('INVALID_NAME', '素材名称需要 1 至 80 个字符。');
  if (typeof id !== 'string' || !/^[\w-]{1,80}$/.test(id) || !Number.isSafeInteger(createdAt) || createdAt < 0) throw new AssetLibraryError('INVALID_RECORD', '素材记录无效。');
  if(workshopScope!==undefined&&!['shared','theme','status'].includes(workshopScope))
    throw new AssetLibraryError('INVALID_SCOPE','素材保存范围无效。');
  return {id, name: name.trim(), image, kind, createdAt,...graphic && {graphic},...workshopScope && {workshopScope}};
}

function readRecord(value) {
  if (value === undefined) return null;
  if (!value || typeof value.id !== 'string' || !Number.isSafeInteger(value.createdAt)) throw new AssetLibraryError('INVALID_RECORD', '素材记录无效。');
  const result = createAssetRecord(value, {id: value?.id, createdAt: value?.createdAt});
  if (value.kind !== result.kind) throw new AssetLibraryError('INVALID_RECORD', '素材记录无效。');
  return result;
}

/**
 * This database is independent of theme snapshots, undo and imports/exports.
 * To place an asset, copy record.image into the selected theme object. Never
 * save library IDs in themes: deleting a library entry cannot break a theme.
 * No fallback pretends an unsuccessful IndexedDB write was persisted.
 */
export function createAssetLibrary({indexedDB = globalThis.indexedDB, databaseName = ASSET_LIBRARY_DB,
  createId = () => uniqueId(), now = () => Date.now(), canEdit = null} = {}) {
  const catalog = databaseName === WORKBENCH_ASSET_DB;
  let database = null, opening = null, closed = false;

  function open() {
    if (closed) return Promise.reject(new AssetLibraryError('CLOSED', '素材库已关闭，请重新打开编辑器。'));
    if (database) return Promise.resolve(database);
    if (opening) return opening;
    if (!indexedDB?.open) return Promise.reject(new AssetLibraryError('UNAVAILABLE', '此浏览器无法使用本地素材库。请允许网站存储后重试。'));
    opening = new Promise((resolve, reject) => {
      let request, settled = false;
      const fail = error => { if (!settled) { settled = true; reject(storageError(error)); } };
      try { request = indexedDB.open(databaseName, catalog ? 2 : 1); }
      catch (error) { fail(error); return; }
      request.onupgradeneeded = () => {
        if (settled || closed) { request.transaction.abort(); return; }
        try {
          if (!request.result.objectStoreNames.contains(ASSET_LIBRARY_STORE)) request.result.createObjectStore(ASSET_LIBRARY_STORE, {keyPath: 'id'});
          if (catalog && !request.result.objectStoreNames.contains(ICON_STORE)) request.result.createObjectStore(ICON_STORE, {keyPath: 'id'});
          if (catalog && !request.result.objectStoreNames.contains(PREFERENCES_STORE)) request.result.createObjectStore(PREFERENCES_STORE);
        } catch (error) { request.transaction.abort(); fail(error); }
      };
      request.onerror = () => fail(request.error);
      request.onblocked = () => fail(new AssetLibraryError('BLOCKED', '素材库被其他页面占用，请关闭其他编辑页面后重试。'));
      request.onsuccess = () => {
        const db = request.result;
        if (settled || closed) { db.close(); fail(new AssetLibraryError('CLOSED', '素材库已关闭。')); return; }
        settled = true; database = db;
        db.onversionchange = () => { db.close(); if (database === db) { database = null; opening = null; } };
        resolve(db);
      };
    }).catch(error => { opening = null; throw error; });
    return opening;
  }

  async function transaction(mode, operation, storeName = ASSET_LIBRARY_STORE) {
    const db = await open();
    return new Promise((resolve, reject) => {
      let tx, request, result;
      try {
        tx = db.transaction(storeName, mode);
        // Only transaction completion confirms a durable write. A request can
        // succeed and still be rolled back by a later quota/abort failure.
        tx.oncomplete = () => resolve(result);
        tx.onerror = () => reject(storageError(tx.error || request?.error));
        tx.onabort = () => reject(storageError(tx.error || request?.error));
        request = operation(tx.objectStore(Array.isArray(storeName)?storeName[0]:storeName));
        if (request) request.onsuccess = () => { result = request.result; };
      } catch (error) { try { tx?.abort(); } catch {} reject(storageError(error)); }
    });
  }

  function changeFonts(edit) {
    return transaction('readwrite',store=>{
      const request = store.get('fonts');
      request.onsuccess = ()=>store.put(edit(request.result ?? []),'fonts');
    },PREFERENCES_STORE);
  }

  return {
    async reassignImage(id,expected,scope) {
      if(!['shared','theme','status'].includes(scope))throw Error('请选择素材归属。');
      let changed=false;
      await transaction('readwrite',store=>{
        const read=store.get(id);
        read.onsuccess=()=>{
          const item=read.result;
          if(!item||(canEdit&&!canEdit(item))||(item.workshopScope??'shared')!==expected)return;
          store.put({...item,workshopScope:scope});
          changed=true;
        };
      });
      if(!changed)throw Error('素材已移除或归属已变更，请重新选择。');
    },
    async renameImage(id,name,collection) {
      let renamed;
      await transaction('readwrite',store=>{
        const read=store.get(id);
        read.onsuccess=()=>{
          try{
            if(!read.result||canEdit&&!canEdit(read.result))throw new AssetLibraryError('MISSING','这张图片已不在素材库里。');
            renamed=createAssetRecord({...read.result,name},{id,createdAt:read.result.createdAt});
            store.put(renamed);
          }catch {store.transaction.abort();}
        };
      },collection === 'icons' ? ICON_STORE : ASSET_LIBRARY_STORE);
      return renamed;
    },
    async list(collection) {
      const records = await transaction('readonly', store => store.getAll(),collection === 'icons' ? ICON_STORE : ASSET_LIBRARY_STORE);
      return records.map(readRecord).sort((a, b) => b.createdAt - a.createdAt || a.id.localeCompare(b.id));
    },
    async add(input,collection) {
      const record = createAssetRecord(input, {id: createId(), createdAt: now()});
      await transaction('readwrite', store => store.add(record),collection === 'icons' ? ICON_STORE : ASSET_LIBRARY_STORE);
      return structuredClone(record);
    },
    async updateGraphic(id,changes) {
      let updated;
      await transaction('readwrite',store=>{
        const request=store.get(id);
        request.onsuccess=()=>{
          const item=request.result;
          if (!item?.graphic||canEdit&&!canEdit(item)) return;
          updated=createAssetRecord({...changes,workshopScope:changes.workshopScope??item.workshopScope},{id,createdAt:item.createdAt});
          store.put(updated);
        };
      });
      if (!updated) throw Error('这张原稿已被移除，请重新制作。');
      return updated;
    },
    async get(id) { return readRecord(await transaction('readonly', store => store.get(id))); },
    async remove(id,collection) {
      await transaction('readwrite', store => store.delete(id),collection === 'icons' ? ICON_STORE : ASSET_LIBRARY_STORE);
    },
    async removeMany(ids) {
      await transaction('readwrite', store => {
        for (const id of ids) {
          if(!canEdit){store.delete(id);continue;}
          // A different tab may have moved this image since the list loaded.
          // Abort the batch atomically, including changes to favorites and folders.
          const read=store.get(id);
          read.onsuccess=()=>{
            if(read.result&&!canEdit(read.result))store.transaction.abort();
            else store.delete(id);
          };
        }
        if(catalog){
          const preferences=store.transaction.objectStore(PREFERENCES_STORE);
          const read=preferences.get('materialOrganization');
          read.onsuccess=()=>{
            if(read.result)preferences.put(changeMaterialOrganization(read.result,{type:'remove-assets',assets:ids}),'materialOrganization');
          };
        }
      },catalog?[ASSET_LIBRARY_STORE,PREFERENCES_STORE]:ASSET_LIBRARY_STORE);
    },
    async hiddenImages() {
      const values = await transaction('readonly',store=>store.get('hiddenImages'),PREFERENCES_STORE);
      return new Set(Array.isArray(values) ? values : []);
    },
    async setImageHidden(ids,hidden) {
      await transaction('readwrite',store=>{
        const request = store.get('hiddenImages');
        request.onsuccess = ()=>{
          const next = new Set(Array.isArray(request.result) ? request.result : []);
          for (const id of ids) if (hidden) next.add(id);else next.delete(id);
          store.put([...next],'hiddenImages');
        };
      },PREFERENCES_STORE);
    },
    async materialOrganization() {
      return readMaterialOrganization(await transaction('readonly',store=>store.get('materialOrganization'),PREFERENCES_STORE));
    },
    async organizeMaterials(command) {
      let changed,problem;
      try{
        await transaction('readwrite',store=>{
          const read=store.get('materialOrganization');
          read.onsuccess=()=>{
            try{
              changed=changeMaterialOrganization(read.result,command,()=>('folder-'+uniqueId()));
              store.put(changed,'materialOrganization');
            }catch(error){problem=error;store.transaction.abort();}
          };
        },PREFERENCES_STORE);
      }catch(error){throw problem||error;}
      return changed;
    },
    async listFonts() {
      const value = await transaction('readonly',store=>store.get('fonts'),PREFERENCES_STORE);
      return (value ?? []).map(({id,revision,name,faces})=>({id,revision,...normalizeFontDescriptor({name,faces})}));
    },
    async saveFont(value,id) {
      const descriptor = normalizeFontDescriptor(value);
      const record = {id:id ?? createId(),revision:createId(),...descriptor};
      await changeFonts(items=>[record,...items.filter(item=>item.id !== record.id)]);
      return record;
    },
    async removeFont(id) {
      await changeFonts(items=>items.filter(item=>item.id !== id));
    },
    close() { closed = true; database?.close(); database = null; },
  };
}
