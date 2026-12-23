const icons={
  copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M5 16H4a1 1 0 0 1-1-1V5a2 2 0 0 1 2-2h10a1 1 0 0 1 1 1v1"/>',
  delete:'<path d="M3 6h18M9 6V3h6v3M6 6l1 14a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-14M10 10v7m4-7v7"/>'
};
export function layerButtons(prefix){
  return '<span data-layer-buttons>'+['copy','delete'].map(action=>{
    const name=action==='copy'?'复制图层':'删除图层';
    const suffix=prefix==='footer-text'&&action==='delete'?'remove':action;
    return `<button type="button" data-${prefix}-${suffix} title="${name}" aria-label="${name}"><svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${icons[action]}</svg></button>`;
  }).join('')+'</span>';
}

// Both format painters share the roller. Draw the A so it stays legible in every font.
export function brushIcon(kind){
  const mark=kind==='text'
    ? '<path d="M6.5 10 9.5 4h1l3 6M8 8h4" stroke-width="1.6"/>'
    : '<path d="m2.5 10 4.7-4.5 4.4 4 2.7-2.4 3.4 3.3" stroke-width="1.6"/><circle cx="12" cy="5" r="1.35" fill="currentColor" stroke="none"/>';
  return '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:middle"><rect x="2" y="1.5" width="16" height="11" rx="1.5"/>'+mark+'<path d="M18 7h4v8H10v2"/><rect x="8" y="17" width="4" height="5.5" rx=".7"/></svg>';
}
