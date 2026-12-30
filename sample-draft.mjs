import {collectFontRefs} from './font-library.mjs';

export function createSampleDraft(initial = {}, fontOption) {
  const values = {...initial};
  // Retain changed fields only. A batch, including a layout preset, is one entry.
  const past = [], future = [], limit = 30;
  let transient, revision = 0;
  function restore(changes) {
    const inverse = {};
    for (const [id,value] of Object.entries(changes)) {
      inverse[id] = values[id] ?? null;
      if (value === null) delete values[id];
      else values[id] = value;
    }
    transient = null;
    revision++;
    return inverse;
  }
  return {
    saveHistory(cache,identity) { return cache.save(identity,past,future); },
    resumeHistory(saved) {
      if (saved && !revision && !past.length && !future.length) {
        past.push(...saved.past); future.push(...saved.future);
      }
    },
    get canUndo() { return past.length > 0; },
    get canRedo() { return future.length > 0; },
    get revision() { return revision; },
    get(id) { return values[id] ?? null; },
    current(id) { return transient?.id === id ? transient.value : values[id] ?? null; },
    snapshot({includePreview=true}={}) {
      const snapshot = {...values};
      if (includePreview && transient) {
        if (transient.value === null) delete snapshot[transient.id];
        else snapshot[transient.id] = transient.value;
      }
      return snapshot;
    },
    preview(id,value) { transient = {id,value}; },
    discardPreview() { transient=null; },
    cancelPreview(id) { if (transient?.id === id) transient = null; },
    commit(id,value) { this.commitChanges({[id]:value}); },
    commitChanges(changes) {
      if (fontOption) {
        const used = collectFontRefs({...values,...changes});
        const old = changes.fontRefs ?? values.fontRefs ?? {};
        const next = Object.fromEntries([...used].map(id=>{
          const record = old[id] ?? fontOption(id);
          if (!record) throw Error('找不到选用的外链字体。');
          return [id,record];
        }));
        changes = {...changes,fontRefs:Object.keys(next).length ? next : null};
      }
      transient = null;
      const before = {};
      for (const [id,value] of Object.entries(changes)) {
        const old = values[id] ?? null;
        if (value === old || value && old && typeof value === 'object' && typeof old === 'object' &&
            JSON.stringify(value) === JSON.stringify(old)) continue;
        before[id] = old;
        if (value === null) delete values[id];
        else values[id] = value;
      }
      if (Object.keys(before).length) {
        past.push(before);
        if (past.length > limit) past.shift();
        future.length = 0;
        revision++;
      }
    },
    undo() {
      if (past.length) future.push(restore(past.pop()));
    },
    redo() {
      if (future.length) past.push(restore(future.pop()));
    },
  };
}
