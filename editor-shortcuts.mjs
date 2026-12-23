// Both workshops share keyboard routing and keep their own model and history.
export const EDITOR_CLIPBOARD_TYPE='application/x-huijing-editor-selection';

const arrows=new Map([['ArrowLeft',[-1,0]],['ArrowRight',[1,0]],['ArrowUp',[0,-1]],['ArrowDown',[0,1]]]);
export function editorDirection(event) {
  if(!event||event.defaultPrevented||event.isComposing||event.keyCode===229||event.ctrlKey||
    event.metaKey||event.altKey||event.getModifierState?.('AltGraph'))return null;
  const axis=arrows.get(event.key);
  if(axis)return {action:'nudge',x:axis[0],y:axis[1],large:!!event.shiftKey};
  if(event.key==='Escape'&&!event.shiftKey&&!event.repeat)return {action:'cancel'};
  return null;
}
export function editorCommand(event) {
  if (!event || event.defaultPrevented || event.isComposing || event.keyCode===229 ||
      event.repeat || event.altKey || (!event.ctrlKey && !event.metaKey) ||
      (event.ctrlKey && event.metaKey) || event.getModifierState?.('AltGraph')) return null;
  const key=event.key?.toLowerCase();
  if(key==='z')return event.shiftKey?'redo':'undo';
  if(event.shiftKey)return null;
  if(key==='y')return 'redo';
  if(key==='c')return 'copy';
  if(key==='v')return 'paste';
  return null;
}

export function activeEditorTextTarget(event,document) {
  const path=event.composedPath?.()??[event.target];
  const target=path.find(node=>node?.nodeType===1);
  // isContentEditable covers descendants, including retargeted Shadow DOM events.
  if(target?.isContentEditable||target?.closest?.('input,textarea,select,[role="textbox"]'))return true;
  let active=document.activeElement;
  while(active?.shadowRoot?.activeElement)active=active.shadowRoot.activeElement;
  return !!(active?.isContentEditable||active?.closest?.('input,textarea,select,[role="textbox"]'));
}

export function installEditorShortcuts(document,{enabled=()=>true,command,copy,paste,
  makeToken=()=>document.defaultView.crypto.randomUUID()}={}) {
  let snapshot,token;
  const nativeText=event=>activeEditorTextTarget(event,document);
  const allowed=(action,event)=>!event.defaultPrevented&&!nativeText(event)&&enabled(action,event);
  const onKey=event=>{
    const action=editorCommand(event);
    if((action==='undo'||action==='redo')&&allowed(action,event)&&command?.(action,event)===true){
      event.preventDefault();return;
    }
    const direction=editorDirection(event);
    if(direction&&allowed(direction.action,event)&&command?.(direction.action,event,direction)===true)
      event.preventDefault();
  };
  const onCopy=event=>{
    if(!event.clipboardData||!allowed('copy',event))return;
    const path=event.composedPath?.()??[];
    if([document,...path.filter(node=>node?.host)].some(root=>{
      const selected=root.getSelection?.();
      return selected&&!selected.isCollapsed&&String(selected).length>0;
    }))return;
    const value=copy?.(event);
    if(value==null)return;
    try {
      const next=makeToken();
      event.clipboardData.setData(EDITOR_CLIPBOARD_TYPE,next);
      snapshot=value;token=next;
      event.preventDefault();
    } catch {
      // If the browser does not support custom clipboard data, leave native copy alone.
    }
  };
  const onPaste=event=>{
    const data=event.clipboardData;
    if(!token||!data||!allowed('paste',event))return;
    // Never use a stale private snapshot to override new text, files or images.
    if(data.files?.length||[...(data.types??[])].some(type=>type==='Files'||type.startsWith('image/')))return;
    if(![...(data.types??[])].includes(EDITOR_CLIPBOARD_TYPE)||data.getData(EDITOR_CLIPBOARD_TYPE)!==token)return;
    if(paste?.(snapshot,event)===true)event.preventDefault();
  };
  for(const [type,listener] of [['keydown',onKey],['copy',onCopy],['paste',onPaste]])document.addEventListener(type,listener);
  return ()=>{
    for(const [type,listener] of [['keydown',onKey],['copy',onCopy],['paste',onPaste]])document.removeEventListener(type,listener);
    snapshot=token=undefined;
  };
}
