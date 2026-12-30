import {SHARED_BUTTON_TARGET} from './shared-buttons.mjs';
import {checkedMetric} from './control-metrics.mjs';
import {tickColor} from './shared-text.mjs';
const sliderAndCheck={range:'input[type=range]',check:'input[type=checkbox]'};
export const foldPages=['presets','settings','connection','worldbook','extensions'];
export const pageControls={
  presets:{}, // Slider and checkbox styles use presetContent. Arrows use pageAppearance.
  characters:{characterSwitch:':is(#rm_button_characters,#rm_button_back)',characterRows:'#rm_print_characters_block .character_select',quickSwap:'#HotSwapWrapper',multiline:'textarea'},
  personas:{personaRows:'#user_avatar_block .avatar-container',multiline:'textarea',check:'input[type=checkbox]'},
  backgrounds:{innerPanel:'#bg_tabs',tiles:'.bg_example .thumbnail-clipper',tileMenu:'.bg_example',backgroundTabs:'.bg_tab_button'},
  extensions:{innerPanel:'label[for="extensions_notify_updates"]',...sliderAndCheck,radio:'input[type=radio]',multiline:'textarea',extensionBody:'.inline-drawer-content'},
  settings:sliderAndCheck,
  worldbook:sliderAndCheck,
  connection:{check:'input[type=checkbox]',connectionStatus:'.online_status'},
  formatting:{check:'input[type=checkbox]',multiline:'textarea'},
};
const listStyle={
  colors:{background:'条目底色',hover:'悬停底色',color:'名称颜色',summary:'简介颜色',line:'分隔线颜色'},
  sizes:{size:['头像边长',28,100],radius:['头像圆角',0,50],nameSize:['名称字号',10,32],descSize:['简介字号',10,24],gap:['图文间距',0,28],padding:['上下留白',0,24],width:['分隔线粗细',0,4]}
};
export const controlTypes={
  innerPanel:{name:'内部底板',colors:{background:'底色'},sizes:{opacity:['底色不透明度',0,100,'%']}},
  characterSwitch:{name:'列表与详情切换按钮',colors:{color:'图标颜色',background:'底色',border:'边框颜色',hover:'悬停底色',hoverColor:'悬停图标'},
    sizes:{size:['图标大小',12,32],radius:['圆角',0,24],width:['边框粗细',0,4],padding:['内边距',0,10]}},
  characterRows:{name:'角色条目与头像',...listStyle},
  personaRows:{name:'人设条目与头像',...listStyle,colors:{...listStyle.colors,selected:'选中底色'}},
  quickSwap:{name:'快捷切换栏',colors:{background:'底色',color:'提示文字',border:'边框颜色'},sizes:{size:['头像边长',20,54],radius:['头像圆角',0,27],gap:['头像间距',0,16],padding:['上下留白',0,12],width:['边框粗细',0,4]}},
  tiles:{name:'背景缩略图',colors:{edge:'边框颜色',hover:'悬停边框',selected:'选中边框',locked:'锁定边框',color:'名称文字',caption:'名称底色'},
    sizes:{width:['边框粗细',0,6],radius:['圆角',0,32],gap:['缩略图间距',0,20],fontSize:['名称字号',10,26]}},
  tileMenu:{name:'缩略图操作栏',colors:{background:'底色',border:'边框颜色',color:'操作图标',hover:'悬停图标'},
    sizes:{radius:['圆角',0,20],size:['图标大小',10,24]}},
  backgroundTabs:{name:'全局与聊天标签',colors:{color:'文字颜色',background:'底色',activeColor:'选中文字',active:'选中底色',border:'边框颜色'},
    sizes:{radius:['圆角',0,24],fontSize:['字号',10,26]}},
  extensionBody:{name:'展开区外观',colors:{background:'底色',border:'边框颜色'},
    sizes:{width:['边框粗细',0,6],radius:['圆角',0,32],x:['左右内边距',0,30],y:['上下内边距',0,30]}},

  radio:{name:'单选框',colors:{accent:'选中颜色'},sizes:{size:['按钮大小',12,26]}},
  range:{name:'参数滑块',colors:{track:'轨道颜色',thumb:'滑块颜色'},sizes:{thickness:['轨道粗细',2,12],size:['滑块大小',8,24],radius:['滑块圆角',0,12]}},
  connectionStatus:{name:'连接状态',colors:{color:'状态文字',off:'未连接指示灯',on:'已连接指示灯'},sizes:{size:['指示灯大小',6,24],fontSize:['字号',10,32],gap:['图文间距',0,24]}},
  check:{name:'复选框',colors:{off:'未选中底色',on:'选中底色',tick:'勾选标记',border:'边框颜色'},sizes:{size:['方框大小',12,28],radius:['圆角',0,14]}},
};
export function hex(value){
  if(typeof value!=='string'||!/^#[a-f0-9]{6}$/i.test(value))throw Error('请填写六位色号。');
  return value.toLowerCase();
}

export function normalizeControl(group,input,type=controlTypes[group]){
  const {colors,sizes}=type;
  if(!input||typeof input!=='object'||Array.isArray(input))throw Error('控件外观设置无效。');
  const style={};
  for(const [key,v] of Object.entries(input)){
    if(Object.hasOwn(colors,key))style[key]=hex(v);
    else if(Object.hasOwn(sizes,key))style[key]=checkedMetric(v,sizes[key].slice(1));
    else throw Error('未知控件设置。');
  }
  return style;
}

export function controlCss(root,{characterSwitch,characterRows,personaRows,quickSwap,range,check,radio,connectionStatus,tiles,tileMenu,backgroundTabs,extensionBody}){
  const css=[];
  function rule(target,values){
    const props=values.filter(([,v])=>v!==undefined).map(([k,v])=>k+':'+v+'!important');
    if(props.length)css.push(target+'{'+props.join(';')+'}');
  }
  const px=n=>n===undefined?undefined:n+'px';
  const frame=v=>[['background-color',v.background],['color',v.color],['border-color',v.border],['border-width',px(v.width)],['border-style',v.width?'solid':undefined]];
  if(characterSwitch){
    const v=characterSwitch,button=root+' '+SHARED_BUTTON_TARGET+':is(#rm_button_characters,#rm_button_back)';
    rule(button,[...frame(v),['font-size',px(v.size)],['padding',px(v.padding)],['border-radius',px(v.radius)]]);
    rule(button+':hover',[['background-color',v.hover],['color',v.hoverColor]]);
  }
  function portrait(target,v){
    const size=px(v.size);
    rule(target,[['width',size],['height',size],['flex-shrink',size?'0':undefined],['border-radius',px(v.radius)]]);
    rule(target+' img',[['width',size],['height',size],['object-fit',size?'cover':undefined],['border-radius',px(v.radius)]]);
  }
  if(quickSwap){
    const bar=root+' #HotSwapWrapper';
    rule(bar,[...frame(quickSwap),['padding-block',px(quickSwap.padding)]]);
    rule(bar+' .hotswap',[['gap',px(quickSwap.gap)]]);
    portrait(bar+' .hotswap .avatar',quickSwap);
  }
  if(characterRows||personaRows){
    const v=characterRows??personaRows;
    const row=root+(characterRows?' #rm_print_characters_block#rm_print_characters_block .character_select':' #user_avatar_block .avatar-container');
    rule(row,[['background-color',v.background],['column-gap',px(v.gap)],['row-gap',px(v.gap)],['padding-block',px(v.padding)],
      ['border-bottom-width',px(v.width)],['border-bottom-style',v.width?'dashed':undefined],['border-bottom-color',v.line]]);
    rule(row+':hover',[['background-color',v.hover]]);
    rule(row+'.selected',[['background-color',v.selected]]);
    rule(row+' .ch_name',[['color',v.color],['font-size',px(v.nameSize)]]);
    rule(row+' .ch_description',[['color',v.summary],['font-size',px(v.descSize)]]);
    if(v.size!==undefined||v.gap!==undefined)rule(row+' .character_select_container',[['min-width','0'],['flex','1 1 0']]);
    portrait(row+' > .avatar',v);
  }
  if(tiles){
    const card=root+' #bg_tabs .bg_example';
    rule(root+' :is(#bg_menu_content,#bg_custom_content)',[['gap',px(tiles.gap)]]);
    rule(card,[['border-radius',px(tiles.radius)]]);
    // Preserve the host's focus outline and folder multi-selection feedback.
    const outline=card+':not(:focus-visible,.folder-group-selected)';
    rule(outline+':not(.selected-background,.locked-background)',[['outline-color',tiles.edge],['outline-width',px(tiles.width)]]);
    rule(outline+':not(.selected-background,.locked-background):hover',[['outline-color',tiles.hover]]);
    rule(outline+'.selected-background',[['outline-color',tiles.selected]]);
    rule(outline+'.locked-background',[['outline-color',tiles.locked]]);
    rule(card+' .BGSampleTitle',[['color',tiles.color],['background',tiles.caption],['font-size',px(tiles.fontSize)],['border-bottom-left-radius',px(tiles.radius)],['border-bottom-right-radius',px(tiles.radius)]]);
  }
  if(tileMenu){
    const menu=root+' #bg_tabs .bg_example .jg-menu';
    rule(menu,[['background-color',tileMenu.background],['border-color',tileMenu.border],['border-radius',px(tileMenu.radius)]]);
    const icon=menu+' .jg-button:not(.jg-delete,[aria-disabled=true],.disabled)';
    rule(icon,[['color',tileMenu.color],['font-size',px(tileMenu.size)]]);
    rule(icon+':hover',[['color',tileMenu.hover]]);
  }
  if(backgroundTabs){
    const tab=root+' #bg_tabs .bg_tabs_list .bg_tab_button';
    const active=tab+':is(.ui-tabs-active,[aria-selected=true])';
    rule(tab+':not(.ui-tabs-active,[aria-selected=true])',[['background',backgroundTabs.background]]);
    rule(tab,[['color',backgroundTabs.color],['border-color',backgroundTabs.border],['border-radius',px(backgroundTabs.radius)]]);
    rule(tab+' .ui-tabs-anchor',[['color',backgroundTabs.color],['font-size',px(backgroundTabs.fontSize)]]);
    rule(active,[['background',backgroundTabs.active],['color',backgroundTabs.activeColor]]);
    rule(active+' .ui-tabs-anchor',[['color',backgroundTabs.activeColor]]);
  }
  if(extensionBody){
    const {background,border,width,radius,x,y}=extensionBody;
    rule(root+' .inline-drawer > .inline-drawer-content',[['background-color',background],['border-color',border],['border-width',px(width)],['border-style',width>0?'solid':undefined],['border-radius',px(radius)],['padding-inline',px(x)],['padding-block',px(y)],['box-sizing',x!==undefined||y!==undefined||width!==undefined?'border-box':undefined]]);
  }
  if(radio)rule(root+' input[type=radio]:not(:disabled)',[['accent-color',radio.accent],['width',px(radio.size)],['height',px(radio.size)]]);
  if(range){
    const track=root+' input[type=range]:not(:disabled)';
    // Native range brightness also affects its thumb, including on hover.
    rule(track,[['background-color',range.track],['filter',range.track||range.thumb?'none':undefined],['box-shadow',range.track?'none':undefined],['height',px(range.thickness)]]);
    for(const thumb of ['::-webkit-slider-thumb','::-moz-range-thumb'])
      rule(track+thumb,[['background-color',range.thumb],['width',px(range.size)],['height',px(range.size)],['border-radius',px(range.radius)]]);
  }
  if(check){
    const box=root+' input[type=checkbox]:not(:disabled)';
    rule(box,[['width',px(check.size)],['height',px(check.size)],['font-size',px(check.size)],['border-radius',px(check.radius)],['border-color',check.border]]);
    rule(box+':not(:checked)',[['background-color',check.off]]);
    rule(box+':checked',[['background-color',check.on],['--SmartThemeCheckboxTickColor',check.tick??(check.on&&tickColor(check.on))]]);
  }
  if(connectionStatus){
    const {color,off,on,size,fontSize,gap}=connectionStatus;
    const dot=root+' .online_status_indicator';
    rule(dot,[['width',px(size)],['height',px(size)]]);
    rule(dot+':not(.success)',[['background-color',off]]);
    rule(dot+'.success',[['background-color',on]]);
    // The native flex gap otherwise adds 5px to the chosen text offset.
    if(gap!==undefined)rule(root+' .online_status',[['column-gap','0px']]);
    rule(root+' .online_status_text',[['color',color],['font-size',px(fontSize)],['margin-left',px(gap)]]);
  }
  return css.join('\n');
}
