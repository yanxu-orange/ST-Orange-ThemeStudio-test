// The grid owns all geometry once a quick layout is applied. Non-grid panel
// values remain intact so leaving the layout restores the original settings.
const ids=['floor','tokens','time','edit','more','timestamp','name'];
const indexOf=id=>Number.isInteger(id)?id:ids.indexOf(id);

export function gridPosition(grid,id,role) {
  const i=indexOf(id);
  if (!grid || i<0 || i>=ids.length) return;
  const layout=role==='user'?grid.user:null;
  const zone=(layout?.g??grid.g).findIndex(g=>g.a.includes(i));
  const [x,y]=(layout?.off??grid.off)[i];
  return {region:zone<0?'unplaced':zone?'footer':'avatar',x,y,hidden:!grid.show[i]};
}

function relocate(groups,i,region) {
  const zone=region==='footer'?1:region==='avatar'?0:-1;
  if (zone<0) throw Error('请选择头像区或消息底部。');
  if (groups[zone].a.includes(i)) return groups;
  const copy=groups.map(g=>({...g,a:g.a.map(cell=>cell===i?null:cell)}));
  const target=copy[zone];
  const {r,c,a}=target;
  // Prefer the same column. Leave a row containing paging controls intact.
  const source=groups[1-zone],from=source.a.indexOf(i);
  const x=from<0 ? .5 : (from%source.c+.5)/source.c;
  const pager=row=>a.slice(row*c,(row+1)*c).some(n=>n>=7);
  function vacant(includePager) {
    let at=-1,best=Infinity;
    for(let j=0;j<a.length;j++){
      if(a[j]!==null||(!includePager&&pager(Math.floor(j/c))))continue;
      const d=Math.abs((j%c+.5)/c-x);
      if(d<best){best=d;at=j;}
    }
    return at;
  }
  let at=vacant(false);
  if(at<0 && r<3){
    const first=a.findIndex(n=>n>=7);
    const start=first<0?a.length:first-first%c;
    a.splice(start,0,...Array(c).fill(null));
    target.r++;
    at=start+Math.floor(x*c);
  } else if(at<0 && c<5){
    const column=x<.5?0:c;
    for(let row=r-1;row>=0;row--)a.splice(row*c+column,0,null);
    target.c++;
    at=column;
    for(let row=0;row<r;row++){
      const start=row*target.c;
      if(!a.slice(start,start+target.c).some(n=>n>=7)){at=start+column;break;}
    }
  } else if(at<0)at=vacant(true);
  if(at<0)throw Error('目标区域没有空格，请先在「排格子」中腾出位置。');
  a[at]=i;
  return copy;
}

export function editGridPosition(grid,id,role,key,value) {
  const i=indexOf(id);
  if(!grid || i<0 || i>=ids.length || !['x','y','region'].includes(key))return;
  const field=key==='region'?'g':'off';
  function edit(data){
    if(field==='g')return relocate(data,i,value);
    const n=value??0;
    if(!Number.isFinite(n)||Math.abs(n)>1000)throw Error('偏移须在 -1000 至 1000 px 之间。');
    const next=data.slice();
    next[i]=[...data[i]];
    next[i][key==='x'?0:1]=n;
    return next;
  }
  const base=grid[field],original=grid.user?.[field]??base;
  const ai=role==='user'?base:edit(base);
  const user=role==='ai'?original:original===base && role==='common'?ai:edit(original);
  const next={...grid,[field]:ai,user:{...grid.user}};
  if(JSON.stringify(ai)===JSON.stringify(user))delete next.user[field];
  else next.user[field]=user;
  if(!Object.keys(next.user).length)delete next.user;
  return next;
}

// Resetting a position group clears nudges without discarding assigned cells.
export function resetGridOffset(grid,id,role) {
  const roles=role==='common'?['ai','user']:[role];
  if(!roles.some(r=>{
    const pos=gridPosition(grid,id,r);
    return pos && (pos.x || pos.y);
  }))return;
  return editGridPosition(editGridPosition(grid,id,role,'x',0),id,role,'y',0);
}
