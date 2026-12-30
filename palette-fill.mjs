// Only controls backed by an actual fill opacity can edit a transparent colour.
// Keep the numeric field and the colour picker on the same model update.
const pairs=new WeakMap();
export function linkFill(picker,number,write,fallback=100){
  if(!picker||!number)return;
  pairs.set(picker,{
    read:()=>{
      // On a phone the quick-step input replaces its placeholder with a space.
      const percent=number.value||number.dataset.inheritedOpacity||fallback;
      return Number(percent);
    },
    write
  });
}
export const pairedFill=picker=>pairs.get(picker);

export function linkFields(pickers,fields,prefix,update,colorKey='background',opacityKey='alpha'){
  const picker=pickers.find(el=>el.dataset[prefix+'Picker']===colorKey);
  const number=fields.find(el=>el.dataset[prefix+'Value']===opacityKey);
  const hex=fields.find(el=>el.dataset[prefix+'Value']===colorKey);
  linkFill(picker,number,(color,alpha,tracking)=>{
    // An opacity-only adjustment need not freeze an inherited page tint.
    if(alpha!=null&&hex&&!hex.value&&picker.dataset.inheritLabel==='沿用共用外观'&&color===picker.value){
      return update(opacityKey,alpha,tracking);
    }
    return update(colorKey,color,tracking,alpha===undefined?undefined:{key:opacityKey,value:alpha});
  });
}

export function applyFillOpacity(target,change){
  if(!change)return;
  if(change.value===null)delete target[change.key];
  else target[change.key]=change.value;
}
