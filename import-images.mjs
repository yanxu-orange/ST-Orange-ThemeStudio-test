// Decode one image at a time. A bad file must not discard its neighbours.
export async function importImages(files,save,notify,valid=()=>true){
  const saved=[],failed=[];
  for(const [i,file] of files.entries()){
    if(!valid())break;
    notify('正在添加 '+(i+1)+' / '+files.length+' · '+file.name);
    try{
      const asset=await save(file);
      if(asset)saved.push(asset);
      else if(valid())failed.push(file.name+'（未保存）');
    }catch(e){
      if(valid())failed.push(file.name+'（'+(e.message||'未能保存')+'）');
    }
  }
  const message=files.length===1&&saved.length?'已添加「'+saved[0].name+'」。':
    '已添加 '+saved.length+' / '+files.length+' 个素材。'+(failed.length?'未添加：'+failed.join('、'):'');
  return {saved,message};
}
