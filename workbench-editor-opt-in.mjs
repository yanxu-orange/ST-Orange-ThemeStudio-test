// Global plugin preference, independent of theme overrides and workbench layout.
export const EDITOR_ENABLED_KEY='huijing.workbench.v2.editor-enabled';
export function editorEnabled(storage){try{return storage.getItem(EDITOR_ENABLED_KEY)==='true';}catch{return false;}}
export function saveEditorEnabled(storage,value){try{storage.setItem(EDITOR_ENABLED_KEY,String(value===true));return true;}catch{return false;}}
