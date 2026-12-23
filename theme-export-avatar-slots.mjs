// The stock 1.19 message template has both pseudo-elements on these nodes.
// Allocate only from regions not already used by a compiled feature.
export function avatarLayerSlots(root,{cardUsed=0,blockOwned=false,tailOwned=false,wrapperOwned=false,separatorOwned=false,captionOwned=false,textOwned=false}={}) {
  const block=root+' > .mes_block';
  const heading=block+' > .ch_name';
  const text=block+' > .mes_text';
  const rows=heading+' > .flex1 > .alignItemsBaseline';
  const wrapper=root+' > .mesAvatarWrapper';
  const spacer=root+' > .for_checkbox:empty';
  const both=(host,region='')=>['::before','::after'].map(side=>({selector:host+side,region}));
  return [
    ...both(root,'card').slice(cardUsed),
    ...both(heading),
    ...both(heading+' > .flex1'),
    ...both(rows).slice(0,captionOwned?1:2),
    ...blockOwned ? [] : [{selector:block+'::before',region:'block'}],
    ...tailOwned ? [] : [{selector:block+'::after',region:'block'}],
    ...textOwned ? [] : both(text,'text'),
    ...wrapperOwned ? [] : both(wrapper,'wrapper'),
    // The native delete-mode spacer has no content outside batch deletion.
    // Never use the name/timestamp: those may have their own stacking or be hidden.
    ...separatorOwned ? [] : both(spacer,'separator'),
  ];
}

// A fitted image uses an empty parent for the inverse crop and one child
// for its original fitting rectangle. Never replace a real file or bias.
export function fittedAvatarHosts(root){
  const media=' > .mes_block > .mes_media_wrapper:empty:not([hidden],.displayNone)';
  const bias=' > .mes_block > .mes_bias:empty:not([hidden],.displayNone)';
  return [
    {selector:root+media,fallback:root+':not(:has('+media+'))'+bias},
    {selector:root+':has('+media+')'+bias},
  ];
}
