import {normalizePresetContent,presetControls} from './preset-content.mjs';

export const regions={baiGroup:'柏宝箱分组',entry:'提示词条目'};
const row=values=>({source:'custom',values});
export const layouts={
  baiGroup:[
    ['原有分组',null],
    ['侧线渐变',{header:'#e1e7f1',fadeTo:'#fafbfd',title:'#344056',count:'#525f76',on:'#607495',off:'#848da0',border:'#8495b1',width:0,rail:3,radius:0}],
    ['圆角信纸',{header:'#f3eadc',title:'#494440',count:'#69615a',on:'#827366',off:'#948d85',border:'#cfc6bc',width:1,rail:1,radius:12}],
    ['直角纯色',{header:'#E4D9E2',title:'#493E49',count:'#625365',on:'#6A4E64',off:'#746A73',border:'#C8B9C6',width:1,rail:1,radius:0,iconSize:16}],
    ['细线分隔',{width:0,rail:0,radius:0,divider:true}]
  ],
  entry:[
    ['酒馆原生',null],
    ['紧凑列表',row({gap:1,paddingX:8,paddingY:3,radius:0,borderWidth:0})],
    ['分隔列表',row({gap:0,paddingX:8,paddingY:7,radius:0,borderWidth:0,divider:true})],
    ['直角卡片',row({gap:6,paddingX:10,paddingY:8,radius:0,borderWidth:1})],
    ['圆角卡片',row({gap:6,paddingX:10,paddingY:8,radius:12,borderWidth:1})]
  ]
};
const colors=new Set([...Object.keys(presetControls.baiGroup.colors),'background','fadeTo','borderColor','color','iconColor','tokenColor','hoverBackground','alpha']);
const split=value=>Object.entries(value||{});
export function composeLayout(base,changes,withColors){
  const result={...base};
  for(const key of Object.keys(regions)){
    if(!Object.hasOwn(changes,key))continue;
    let next=changes[key];
    if(!next){delete result[key];continue}
    const prior=key==='entry'?base?.entry?.values:base?.baiGroup;
    if(prior?.fontSize!==undefined && (key==='entry'?next.source==='custom' && next.values.fontSize===undefined:next.fontSize===undefined)){
      next=key==='entry'?row({...next.values,fontSize:prior.fontSize}):{...next,fontSize:prior.fontSize};
    }
    if(next.source==='page'){result[key]=next;continue}
    const values=value=>key==='entry'?value?.values:value;
    const style=Object.fromEntries([
      ...split(values(base?.[key])).filter(([k])=>!withColors||!colors.has(k)),
      ...split(values(next)).filter(([k])=>withColors||!colors.has(k))
    ]);
    if(!values(next).divider)delete style.divider;
    result[key]=key==='entry'?row(style):style;
  }
  return normalizePresetContent(result);
}
export const storageKey='huijing.layouts.presets.v1';
export function readLayouts(storage){
  const list=JSON.parse(storage.getItem(storageKey)??'[]');
  if(!Array.isArray(list))throw Error('布局列表格式无效');
  return list.map(({name,settings})=>{
    if(typeof name!=='string'||!name.trim()||!settings||!Object.keys(settings).length||
      Object.keys(settings).some(key=>!Object.hasOwn(regions,key)))throw Error('布局内容无效');
    return {name,settings:normalizePresetContent(settings)};
  });
}
