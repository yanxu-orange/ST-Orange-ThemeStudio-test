import {createAssetLibrary, WORKBENCH_ASSET_DB} from './asset-library.mjs';

export function exportAddress(value) {
  try {
    const url = new URL(String(value).trim());
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : '';
  } catch { return ''; }
}

export function createMaterialExportRegistry({indexedDB = globalThis.indexedDB} = {}) {
  const library = createAssetLibrary({indexedDB, databaseName: WORKBENCH_ASSET_DB});
  const key = id => {
    if (typeof id !== 'string' || !/^[\w-]{1,80}$/.test(id)) throw Error('Invalid material ID');
    return `materialExport:${id}`;
  };
  async function transact(mode, operation) {
    // Open through the shared library first so either editor can initialize it.
    await library.hiddenImages();
    const db = await new Promise((resolve,reject) => {
      const request = indexedDB.open(WORKBENCH_ASSET_DB, 2);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
      request.onblocked = () => reject(Error('Material registry is blocked'));
    });
    try {
      return await new Promise((resolve,reject) => {
        const tx = db.transaction('preferences',mode);
        let result;
        tx.oncomplete = () => resolve(result);
        tx.onerror = tx.onabort = () => reject(tx.error || Error('Material registry transaction failed'));
        try {
          const request = operation(tx.objectStore('preferences'));
          request.onsuccess = () => { result = request.result; };
        } catch(error) { tx.abort(); reject(error); }
      });
    } finally { db.close(); }
  }
  return {
    async get(id) { return exportAddress(await transact('readonly',store => store.get(key(id)))); },
    async set(record,address) {
      if (record?.kind !== 'upload' || !String(record.image).startsWith('data:image/')) throw Error('Only embedded local materials can be registered');
      const url = exportAddress(address);
      if (!url) throw Error('An HTTPS address without credentials is required');
      await transact('readwrite',store => store.put(url,key(record.id)));
      return url;
    },
    async remove(id) { await transact('readwrite',store => store.delete(key(id))); },
    close() { library.close(); }
  };
}
