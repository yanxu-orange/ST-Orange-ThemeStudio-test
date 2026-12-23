export const metrics={borderWidth:[0,6],radius:[0,32],fontSize:[10,40],minHeight:[0,120],paddingX:[0,40],paddingY:[0,30]};
export const rowMetrics={fontSize:metrics.fontSize,gap:[0,48],paddingX:metrics.paddingX,paddingY:metrics.paddingY};
const names={borderWidth:'边框粗细',radius:'圆角',fontSize:'字号',minWidth:'最小宽度',minHeight:'最小高度',paddingX:'左右内边距',paddingY:'上下内边距',gap:'条目间距',iconSize:'图标大小',size:'按钮大小'};
export function metricInputs(attr,ranges,keys){
  return keys.map(key=>`<label class="field">${names[key]}<span class="composer-value"><input type="number" ${attr}="${key}" min="${ranges[key][0]}" max="${ranges[key][1]}" step="1" placeholder="沿用"> px</span></label>`).join('');
}
export function checkedMetric(value,[min,max]){
  if(!Number.isInteger(value)||value<min||value>max)throw Error('请输入 '+min+'–'+max+' 的整数。');
  return value;
}
export function metricCss(value){
  const css=[];
  for(const [key,prop] of Object.entries({borderWidth:'border-width',fontSize:'font-size',minWidth:'min-width',minHeight:'min-height',paddingX:'padding-inline',paddingY:'padding-block'})){
    if(value[key]!==undefined)css.push(prop+':'+value[key]+'px!important');
  }
  if(value.borderWidth>0)css.push('border-style:solid!important');
  if(value.paddingX!==undefined||value.paddingY!==undefined)css.push('box-sizing:border-box!important');
  return css.join(';');
}
export function hasNewMetrics(values){
  const changed=v=>v&&['borderWidth','fontSize','minWidth','minHeight','paddingX','paddingY'].some(k=>v[k]!==undefined);
  const row=v=>v&&Object.keys(rowMetrics).some(k=>v[k]!==undefined);
  const preset=values.presetContent;
  const world=values.worldEntries?.controls;
  return ['arrowColor','actionColor','contentColor','contentBackground','contentSize'].some(k=>world?.[k]!==undefined)||preset?.baiGroup||preset?.baiLibrary||preset?.range||preset?.check||['iconColor','tokenColor','hoverBackground'].some(k=>preset?.entry?.values?.[k])||values.iconAppearance||row(values.homeRecentStyle)||row(values.presetContent?.entry?.values)||values.presetContent?.entry?.values?.color||
    [values.sharedButtons,values.sharedDeleteButtons,values.sharedFields].some(changed)||
    Object.entries(values.pageAppearance??{}).some(([id,page])=>page.characterSwitch||page.characterRows||page.personaRows||page.quickSwap||page.radio||page.tiles||page.tileMenu||page.backgroundTabs||page.extensionBody||page.range||page.check||page.connectionStatus||page.multiline||(id!=='settings'&&page.foldArrows)||['buttons','fields','deleteThemeButton'].some(k=>changed(page[k]?.values)));
}
