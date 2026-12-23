// One browser preference for both workshops, including mobile.
const key='huijing.workbench-theme';
const choices=['butterfly','lavender','mist','linen'];
export function bindWorkbenchTheme(view,apply,site=true){
  const desktop=view.matchMedia('(min-width:980px)');
  const read=(store,name)=>{try{return view[store].getItem(name)}catch{return null}};
  const requested=site?new URLSearchParams(view.location?.search||'').get('openingPalette'):null;
  if(requested==='butterfly'||requested==='lavender'){
    try{view.sessionStorage.setItem('huijing.opening.palette',requested)}catch{}
  }
  let temporary;
  function refresh(){
    const saved=temporary||read('localStorage',key);
    const opening=site&&((requested==='butterfly'||requested==='lavender')?requested:read('sessionStorage','huijing.opening.palette'));
    const pc=choices.includes(saved)?saved:opening==='lavender'?'lavender':'butterfly';
    const phone=choices.includes(saved)?saved:opening==='butterfly'?'butterfly':'lavender';
    apply(desktop.matches?pc:phone,{pc,phone,desktop:desktop.matches,temporary:!!temporary});
  }
  view.addEventListener('storage',event=>{
    if(!event.key||event.key===key){temporary=null;refresh()}
  });
  view.addEventListener('pageshow',refresh);
  desktop.addEventListener('change',refresh);
  refresh();
  return value=>{
    if(!choices.includes(value))return;
    try{view.localStorage.setItem(key,value);temporary=null}
    catch{temporary=value}
    refresh();
  };
}
