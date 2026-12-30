import {details} from './layout-fields.mjs';
import {pageOptions} from './layout-navigation.mjs';
import {quickNames, special, exclusiveKeys, preset, headDimensions} from './quick-pages.mjs';

function quickSettings() {
  const items=[];
  const shared='首页与功能页布局 › 共用设计';
  const add=(label,params={})=>items.push({label,path:shared,mode:'shared',page:'settings',...params});
  const toggle='顶部装饰区';
  add(toggle);
  for(const [,label] of headDimensions)add(label,{fallbackLabel:toggle});
  for(const label of ['装饰区布局模板','整理原标题与按钮','显示副标题'])add(label,{fallbackLabel:toggle});
  function group(key,params){
    const [label,,fields]=details[key]??preset[key]??pageOptions[key];
    add(label,params);
    if(details[key])for(const [name] of Object.values(fields))
      add(name,{...params,path:params.path+' › '+label,fallbackLabel:label});
  }
  for(const key of ['entrySpacing','avatarList','listTools','fold','bar'])
    group(key,{more:true,path:shared+' › 高级设置'});
  for(const page of special)for(const key of exclusiveKeys(page))
    group(key,{page,mode:'exclusive',path:'首页与功能页布局 › 页面专享 › '+quickNames[page]});
  return items;
}

// Read the grid's own panel templates once, on first search. No draft or preview is mounted.
export function layoutSettings(directory){
  const frame=directory.ownerDocument.createElement('iframe');
  frame.hidden=true;
  frame.src=new URL('./message-grid.html',import.meta.url).href;
  const other=quickSettings();
  return new Promise(resolve=>{
    frame.onload=()=>{
      try{resolve([...structuredClone(frame.contentWindow.gridSettings()),...other])}
      catch(error){console.error(error);resolve(other)}
      finally{frame.remove()}
    };
    directory.append(frame);
  });
}
