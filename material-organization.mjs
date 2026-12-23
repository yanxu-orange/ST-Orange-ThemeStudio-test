const keys=/^[\w-]{1,100}$/u;
const validKey=value=>typeof value==='string'&&keys.test(value)&&!['__proto__','constructor','prototype'].includes(value);
const normalizeName=value=>String(value??'').trim();

export function readMaterialOrganization(raw) {
  const folders=[];
  const known=new Set();
  for(const folder of Array.isArray(raw?.folders)?raw.folders:[]){
    const name=normalizeName(folder?.name);
    if(!validKey(folder?.id)||['all','unfiled'].includes(folder.id)||known.has(folder.id)||!name)continue;
    known.add(folder.id);
    folders.push({id:folder.id,name});
  }
  const items=Object.create(null);
  for(const [id,item] of Object.entries(raw?.items??{})){
    if(!validKey(id))continue;
    const entry={};
    if(known.has(item?.folder))entry.folder=item.folder;
    if(item?.favorite===true)entry.favorite=true;
    if(Number.isSafeInteger(item?.pinned)&&item.pinned>0)entry.pinned=item.pinned;
    if(Object.keys(entry).length)items[id]=entry;
  }
  return {folders,items};
}

export function changeMaterialOrganization(raw,command,createFolderId) {
  const state=readMaterialOrganization(raw);
  const {folders,items}=state;
  const findFolder=id=>folders.find(row=>row.id===id);
  const folderName=(name,except)=>{
    const next=normalizeName(name);
    if(!next||next.length>40)throw Error('文件夹名称需要 1 至 40 个字符。');
    if(folders.some(folder=>folder.id!==except&&folder.name===next))throw Error('已有同名文件夹。');
    return next;
  };
  switch(command.type){
    case 'create-folder':folders.push({id:createFolderId(),name:folderName(command.name)});break;
    case 'rename-folder': {
      const folder=findFolder(command.folder);
      if(!folder)throw Error('该文件夹已不存在。');
      folder.name=folderName(command.name,folder.id);
      break;
    }
    case 'remove-folder': {
      const index=folders.findIndex(row=>row.id===command.folder);
      if(index<0)throw Error('该文件夹已不存在。');
      folders.splice(index,1);
      for(const [id,item] of Object.entries(items)){
        if(item.folder===command.folder){delete item.folder;if(!Object.keys(item).length)delete items[id];}
      }
      break;
    }
    case 'remove-assets':
      for(const id of command.assets)delete items[id];
      break;
    case 'move':
    case 'favorite':
    case 'pin': {
      const id=command.asset;
      if(!validKey(id))throw Error('素材已不在素材库中。');
      const value=items[id]??{};
      if(command.type==='move'){
        if(command.folder&&!findFolder(command.folder))throw Error('该文件夹已不存在。');
        if(command.folder)value.folder=command.folder;else delete value.folder;
      }else if(command.type==='favorite'){
        if(command.value)value.favorite=true;else delete value.favorite;
      }else{
        if(command.value&&!value.pinned){
          let rank=0;
          for(const item of Object.values(items))rank=Math.max(rank,item.pinned??0);
          value.pinned=rank+1;
        }else if(!command.value)delete value.pinned;
      }
      if(Object.keys(value).length)items[id]=value;else delete items[id];
      break;
    }
    default:throw Error('无法识别整理操作。');
  }
  return state;
}

export function filterOrganizedMaterials(records,organization,{folder='all',favorites=false}={}) {
  const items=organization?.items;
  const meta=asset=>Object.hasOwn(items??{},asset.id)?items[asset.id]:undefined;
  return records.filter(asset=>{
    const entry=meta(asset);
    return (!favorites||entry?.favorite===true)&&
      (folder==='all'||(folder==='unfiled'?!entry?.folder:entry?.folder===folder));
  }).sort((a,b)=>(meta(b)?.pinned??0)-(meta(a)?.pinned??0));
}

export function updateFolderOptions(select,organization,preferred=select.value) {
  const doc=select.ownerDocument;
  const choices=[['all','全部文件夹'],['unfiled','未分组'],...(organization?.folders??[]).map(item=>[item.id,item.name])];
  select.replaceChildren(...choices.map(([value,name])=>{
    const option=doc.createElement('option');
    option.value=value;option.textContent=name;return option;
  }));
  select.value=choices.some(([value])=>value===preferred)?preferred:'all';
  return select.value;
}
