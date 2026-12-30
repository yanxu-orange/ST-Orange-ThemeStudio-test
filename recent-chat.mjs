import {normalizeEdging,edgingCss} from './card-edging.mjs';
import {edgingMarkup,createEdgingEditor} from './card-edging-editor.mjs';
import {TAVERN_WELCOME} from './tavern-page-roots.mjs';
import {keepWheelScrolling} from './number-entry.mjs';
import {recentLayouts,recentLayoutCss} from './recent-layout.mjs';
import {RECENT_CHAT_CARD,SHARED_PANEL_NUMBERS,panelBorderCss} from './shared-panel.mjs';
import {rowMetrics,metricInputs,metricCss} from './control-metrics.mjs';
import {rgba} from './glass-material.mjs';

const ranges={...SHARED_PANEL_NUMBERS,...rowMetrics,alpha:[0,100]};
const text={
  character:['角色名','.chatName .characterName'],
  title:['聊天标题','.chatName, .chatName > span'],
  message:['消息摘要','.chatMessage'],
  date:['日期','.chatDate'],
  stats:['统计信息','.chatStats, .chatStats small, .chatStats i']
};
const colors={background:'卡片底色',hover:'悬停底色',borderColor:'边框颜色',
  ...Object.fromEntries(Object.entries(text).map(([key,[label]])=>[key,label+"颜色"]))};

export function normalizeRecentStyle(value){
  if(!value || typeof value!=='object' || Array.isArray(value))throw Error('最近聊天卡片设置无效。');
  const out={};
  for(const [key,raw] of Object.entries(value)){
    if(key==='edging')out.edging=normalizeEdging(raw);
    else if(key==='groups' && raw && typeof raw==='object' && Object.keys(raw).length===1 && raw.edging)out.groups={edging:normalizeEdging(raw.edging)};
    else if(key==='layout' && typeof raw==='string' && Object.hasOwn(recentLayouts,raw))out.layout=raw;
    else if(key==='avatar' && ['round','portrait','cover'].includes(raw))out.avatar=raw;
    else if(key==='lines' && [1,2,3].includes(raw))out.lines=raw;
    else if(['layout','avatar','lines'].includes(key))throw Error('最近聊天布局选项无效。');
    else if(Object.hasOwn(ranges,key)){
      const [min,max]=ranges[key];
      if(!Number.isInteger(raw)||raw<min||raw>max)throw Error('请输入 '+min+'–'+max+' 的整数。');
      out[key]=raw;
    }else if(Object.hasOwn(colors,key) && typeof raw==='string' && /^#[a-f0-9]{6}$/i.test(raw)){
      out[key]=raw.toLowerCase();
    }else throw Error('请填写六位色号，例如 #527BC0。');
  }
  if(!out.background)delete out.alpha;
  return out;
}

// Empty properties fall through to the shared panel and text styles. Glass owns the tint.
export function recentStyleCss(scope,value,glass){
  if(!value)return '';
  const card=scope+' '+RECENT_CHAT_CARD,css=[recentLayoutCss(scope,value)];
  if(value.edging)css.push(edgingCss(card,value.edging));
  if(value.groups?.edging)css.push(edgingCss(scope+' '+TAVERN_WELCOME+'[data-jh-recent-grouped=true] .welcomeRecent .recentChatList .jh-recent-role-head',value.groups.edging));
  const border=value.edging?'':panelBorderCss(value);
  const layout=metricCss({paddingX:value.paddingX,paddingY:value.paddingY});
  if(layout)css.push(card+'{'+layout+'}');
  if(value.gap!==undefined)css.push(scope+' '+RECENT_CHAT_CARD.slice(0,RECENT_CHAT_CARD.lastIndexOf(' > '))+'{row-gap:'+value.gap+'px!important}');
  if(value.fontSize!==undefined)css.push(card+' :is(.chatName,.chatName > span,.characterName,.chatMessage){font-size:'+value.fontSize+'px!important}');
  if(border)css.push(card+'{'+border+'}');
  if(value.background && !glass)
    css.push(card+'{background-color:'+rgba(value.background,(value.alpha??100)/100)+'!important}');
  if(value.hover)css.push('@media (hover:hover){'+card+':hover{background-color:'+value.hover+'!important}}');
  for(const [key,[,selectors]] of Object.entries(text)){
    if(value[key])css.push(card+' :is('+selectors+'){color:'+value[key]+'!important}');
    if(value.hoverColors?.[key])css.push('@media (hover:hover){'+card+':hover :is('+selectors+'){color:'+value.hoverColors[key]+'!important}}');
  }
  return css.join('\n');
}

const color=key=>`<div class="field"><span>${colors[key]}</span><span class="composer-color">
  <input type="color" aria-label="选择${colors[key]}" data-recent-picker="${key}">
  <input type="text" aria-label="${colors[key]} HEX" data-recent-value="${key}" maxlength="7" placeholder="${key==='hover'?'沿用卡片底色':'沿用原色'}" spellcheck="false">
</span></div>`;
const number=(key,label)=>`<label class="field">${label}<span class="composer-value">
 <input type="number" data-recent-value="${key}" min="0" max="${ranges[key][1]}" step="1" placeholder="${key==='alpha'?'100':'沿用'}"> ${key==='alpha'?'%':'px'}
</span></label>`;
export const recentStyleMarkup=`<div data-recent-style>
  <fieldset><legend>最近聊天布局</legend>
    <label class="field">排列方式<select data-recent-value="layout"><option value="">酒馆原样</option>${Object.entries(recentLayouts).map(([id,[name]])=>'<option value="'+id+'">'+name+'</option>').join('')}</select></label>
    <p class="subtle" data-layout-help></p>
    <div data-recent-details hidden>
      <label class="field">头像样式<select data-recent-value="avatar"><option value="">跟随布局</option><option value="round">圆形小头像</option><option value="portrait">竖向相片</option><option value="cover">横向封面</option></select></label>
      <label class="field">摘要行数<select data-recent-value="lines"><option value="">跟随布局</option><option value="1">一行</option><option value="2">两行</option><option value="3">三行</option></select></label>
    </div>
  </fieldset>
  <p class="subtle">只影响首页的最近聊天卡片。清空单项可恢复共用或酒馆样式。</p>
  <div data-trim-chat>${edgingMarkup}</div>
  <div data-trim-groups>${edgingMarkup.replace('卡片边饰','角色分组卡片边饰')}</div>
  <fieldset><legend>基础外观</legend>
    <div data-recent-tint>${color('background')}<div data-recent-alpha>${number('alpha','底色不透明度')}</div></div>
    <p class="subtle" data-recent-glass-note hidden>玻璃材质控制底色。切回常规可继续编辑原来的底色。</p>
    ${color('borderColor')}${number('borderWidth','边框粗细')}${number('radius','圆角')}
    ${Object.keys(text).map(color).join('')}
  </fieldset>
  <fieldset><legend>尺寸与排版</legend>${metricInputs('data-recent-value',ranges,Object.keys(rowMetrics))}</fieldset>
  <fieldset><legend>交互外观</legend>${color('hover')}<p class="subtle">留空时保留卡片底色和透明度。未设底色或材质时沿用酒馆效果。</p></fieldset>
  <button type="button" data-recent-reset>重置外观与排版</button>
  <p class="subtle">重置后，卡片材质保持不变。</p>
  <p role="status" data-recent-error></p>
</div>`;

export function createRecentStyleEditor(shadow,update,clear){
  const root=shadow.querySelector('[data-recent-style]');
  const trim=createEdgingEditor(root.querySelector('[data-trim-chat]'),(v,t)=>edit('edging',v,t));
  const groups=createEdgingEditor(root.querySelector('[data-trim-groups]'),(v,t)=>edit('groups',v?{edging:v}:undefined,t));
  const fields=[...root.querySelectorAll('[data-recent-value]')];
  const pickers=[...root.querySelectorAll('[data-recent-picker]')];
  const reset=root.querySelector('[data-recent-reset]');
  const status=root.querySelector('[data-recent-error]');
  function edit(key,value,tracking=false){
    status.textContent=update(key,value,tracking);
  }
  for(const field of fields)if(field.type==='number'){
    keepWheelScrolling(field);
    field.addEventListener('input',()=>{
      if(field.value!==''&&field.validity.valid)edit(field.dataset.recentValue,field.valueAsNumber,true);
    });
  }
  for(const field of fields)field.addEventListener('change',()=>{
    const raw=field.value.trim(),key=field.dataset.recentValue;
    edit(key,field.validity.badInput?NaN:!raw?undefined:field.type==='number'||key==='lines'?Number(raw):raw);
    if(!status.textContent && field.type==='text')field.value=raw.toLowerCase();
  });
  for(const picker of pickers){
    picker.addEventListener('input',()=>edit(picker.dataset.recentPicker,picker.value,true));
    picker.addEventListener('change',()=>edit(picker.dataset.recentPicker,picker.value));
  }
  reset.onclick=()=>{status.textContent='';clear();};
  return {
    reset(){status.textContent='';},
    present(value,editable,glass){
      trim(value?.edging,editable);groups(value?.groups?.edging,editable);
      root.querySelector('[data-layout-help]').textContent=recentLayouts[value?.layout]?.[1]??'选择排列方式后，可继续调整头像和摘要。';
      root.querySelector('[data-recent-details]').hidden=!value?.layout;
      root.querySelector('[data-recent-tint]').hidden=glass;
      root.querySelector('[data-recent-glass-note]').hidden=!glass;
      root.querySelector('[data-recent-alpha]').hidden=!value?.background;
      reset.disabled=!editable||!value;
      for(const field of fields){
        field.disabled=!editable;
        if(shadow.activeElement!==field)field.value=value?.[field.dataset.recentValue]??'';
      }
      for(const picker of pickers){
        picker.disabled=!editable;
        picker.value=value?.[picker.dataset.recentPicker]??'#000000';
      }
    }
  };
}
