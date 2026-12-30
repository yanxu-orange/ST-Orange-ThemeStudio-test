// Neutralize native icon effects only on controls whose artwork is replaced.
// Leave visibility, disabled states, custom backgrounds and box shadows alone.
export function clearIcon(scope,target,{opaque=true}={}) {
  const live=scope+' '+target+':not(:disabled,[disabled],[aria-disabled="true"],.disabled,[hidden],.displayNone)';
  return live+'{filter:none!important;text-shadow:none!important;'+(opaque?'opacity:1!important;':'')+'}';
}

export function messageLabel(item,size) {
  if(item?.mode!=='text' || !item.text) return null;
  const font=size??14;
  // Reserve space for both full-width CJK glyphs and Latin words.
  const units=Array.from(item.text).reduce((n,c)=>n+(/[ -~]/.test(c)?0.68:1),0);
  const naturalWidth=Math.max(30,Math.ceil(units*font)+10);
  return {font,naturalWidth,width:Math.min(128,naturalWidth)};
}

export function messageControlCss(scope,root,group) {
  const menu=root+' > .ch_name > .mes_buttons';
  const editor=root+' > .ch_name > .mes_edit_buttons';
  const min=actionMinimum(group);
  const css=[scope+' '+root+'{--hj-min-action:'+min+'px;--hj-reserve-actions:'+ (2*min+24)+'px}'];
  for(const [id,selector] of [['edit','.mes_edit'],['more','.extraMesButtonsHint']]){
    const item=group[id], target=menu+' > '+selector;
    const label=messageLabel(item,group.appearance?.fontSize);
    const customized=label || item?.mode==='material' || group.appearance?.colorSource==='custom' || group.appearance?.fontSize!==undefined;
    if(!customized && !item?.region) continue;
    if(customized) css.push(clearIcon(scope,target));
    if(label){
      css.push(scope+' '+target+'{--hj-message-label-width:'+label.naturalWidth+'px;box-sizing:border-box!important;inline-size:var(--hj-grid-label-width,var(--hj-action-slot,'+label.width+'px))!important;max-inline-size:100%!important;min-block-size:'+Math.max(24,label.font+6)+'px!important;padding-inline:0!important;text-align:center!important;align-content:center!important}');
    }
    if(id==='more'){
      css.push(clearIcon(scope,menu+' > .extraMesButtons.visible > .mes_button'));
    }else{
      // Keep the chosen ink readable on the native green and red actions.
      const color=group.appearance?.colorSource==='custom' && group.appearance.color;
      if(color){
        const [r,g,b]=color.slice(1).match(/../g).map(part=>parseInt(part,16));
        const base=r*.299+g*.587+b*.114<140?'white':'black';
        for(const [key,tint] of [['done','var(--okGreen70a)'],['cancel','var(--crimson70a)']]){
          css.push(scope+' '+editor+' > .mes_edit_'+key+'{background-color:color-mix(in srgb,'+base+' 85%,'+tint+')!important}');
        }
      }
      css.push(scope+' '+editor+'{filter:none!important;text-shadow:none!important;flex-wrap:wrap!important;row-gap:4px!important}',
        clearIcon(scope,editor+' > .menu_button'));
    }
  }
  return css.join('\n');
}

// Both members use the same slot so opening More never shifts Edit.
export function actionMinimum(group) {
  const sizes=['edit','more'].map(id=>messageLabel(group?.[id],group?.appearance?.fontSize)?.width??0);
  return Math.min(96,Math.max(48,...sizes));
}

export function swipeArtworkCss(scope,target,text,moved,size) {
  // Do not resurrect a hidden arrow or brighten a historical/inactive one.
  const active=target.replace('[is_user="false"]','[is_user="false"].last_mes:not(.fade)');
  const reset=clearIcon(scope,target,{opaque:false})+clearIcon(scope,active);
  if(!text || moved) return reset;
  const width=Math.min(84,Math.max(25,Math.ceil(Array.from(text).length*(size??12))+6));
  return reset+scope+' '+target+'{width:'+width+'px!important;max-width:24vw!important;padding-inline:0!important}';
}
