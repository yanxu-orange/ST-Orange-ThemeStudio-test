import {rowMetrics,checkedMetric} from './control-metrics.mjs';
import {normalizeWorkImages} from './send-icon-assets.mjs';
import {normalizePagePanel} from './page-appearance.mjs';

const object = value=>value && typeof value === 'object' && !Array.isArray(value);
const allowed = (value,keys)=>object(value) && Object.keys(value).every(key=>keys.includes(key));

import {controlTypes,normalizeControl,hex} from './drawer-controls.mjs';
const baiFields={
  colors:{title:'标题文字',header:'标题底色',fadeTo:'标题渐变结束色',background:'内容底色',border:'边框颜色',count:'条目数量',on:'启用图标',off:'停用图标',hover:'标题悬停底色'},
  sizes:{fontSize:['标题字号',10,26],width:['边框粗细',0,5],rail:['左侧线宽',0,8],radius:['外框圆角',0,24],iconSize:['开关大小',12,26]}
};
export const presetControls={
  range:controlTypes.range,check:controlTypes.check,
  baiGroup:{...baiFields,name:'柏宝箱分组'},baiLibrary:{...baiFields,name:'柏宝箱全局库'}
};

export const presetPinLabels = {fixed:'固定图标',unfixed:'未固定图标'};
export const presetSwitchFields = {
  colors:{on:'启用轨道',off:'停用轨道',knob:'滑钮颜色'},
  sizes:{width:['轨道宽度',24,40],height:['轨道高度',12,22],knobSize:['滑钮大小',8,18]},
};
const linkedGroups=['range','check'];
// Unmarked local groups belong to projects with whole-group replacement.
// Clearing a group returns it to shared defaults, including future edits.
export function followsSharedControl(content,group){
  return !content?.[group] || !!content.inheritControls?.includes(group);
}
export function presetControlValues({presetContent:local,commonControls:shared}){
  return Object.fromEntries(linkedGroups.map(group=>[group,
    !local?.[group]?shared?.[group]:followsSharedControl(local,group)
      ? {...shared?.[group],...local[group]} : local[group]
  ]));
}
const presetSwitchShapes = ['round','square'];
export function normalizePresetContent(value) {
  if (!allowed(value,['slider','entry','switchStyle','images','inheritControls',...Object.keys(presetControls)]) || value.slider !== undefined && !['native','flow'].includes(value.slider))
    throw Error('预设内容设置无效。');
  const result = {};
  if (value.images !== undefined) {
    if (!allowed(value.images,Object.keys(presetPinLabels))) throw Error('固定面板图标设置无效。');
    const images=normalizeWorkImages(value.images,new Set(Object.keys(value.images)),{external:true});
    if (Object.keys(images).length) result.images=images;
  }
  if (value.switchStyle !== undefined) {
    if (!allowed(value.switchStyle,['shape',...Object.keys(presetSwitchFields.colors),...Object.keys(presetSwitchFields.sizes)]) ||
        !presetSwitchShapes.includes(value.switchStyle.shape)) throw Error('提示词开关样式无效。');
    const {shape,...fields}=value.switchStyle;
    const look=normalizeControl('switchStyle',fields,presetSwitchFields);
    if(look.height!==undefined&&look.knobSize!==undefined&&look.height<look.knobSize+4)
      throw Error('轨道高度需比滑钮大小至少多 4 px。');
    result.switchStyle={shape,...look};
  }
  if (value.slider === 'flow') result.slider = value.slider;
  for(const group of Object.keys(presetControls)){
    if(value[group]===undefined)continue;
    const settings=value[group];
    const divider=['baiGroup','baiLibrary'].includes(group)&&settings?.divider===true;
    const style=normalizeControl(group,divider?Object.fromEntries(Object.entries(settings).filter(([k])=>k!=='divider')):settings,presetControls[group]);
    if(divider)style.divider=true;
    if(Object.keys(style).length)result[group]=style;
  }
  if (value.inheritControls!==undefined) {
    const keys=value.inheritControls;
    if (!Array.isArray(keys)||new Set(keys).size!==keys.length||keys.some(key=>!linkedGroups.includes(key)))
      throw Error('预设控件继承设置无效。');
    const active=linkedGroups.filter(group=>result[group] && keys.includes(group));
    if(active.length)result.inheritControls=active;
  }
  if (value.entry !== undefined) {
    const entry = value.entry;
    if (!allowed(entry,['source','values']) || !['page','custom'].includes(entry.source)) throw Error('提示词条目底色与边框来源无效。');
    const settings=entry.values??{};
    if(!object(settings))throw Error('条目外观无效。');
    const panel={...settings};if(panel.divider===true)delete panel.divider;
    const style={};
    for(const key of ['color','iconColor','tokenColor','hoverBackground','fadeTo']){
      if(panel[key]!==undefined)style[key]=hex(panel[key]);
      delete panel[key];
    }
    for(const [key,range] of Object.entries(rowMetrics)){
      if(panel[key]!==undefined)style[key]=checkedMetric(panel[key],range);
      delete panel[key];
    }
    result.entry = {source:entry.source,values:{...(settings.divider===true?{divider:true}:{}),...normalizePagePanel(panel),...style}};
  }
  return result;
}
