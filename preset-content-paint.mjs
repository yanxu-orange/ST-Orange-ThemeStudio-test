import {BUILTIN_ICONS} from './send-icon-assets.mjs';
import {createWorkImageSource} from './work-image-source.mjs';
import {presetPinLabels,presetControlValues} from './preset-content.mjs';
import {themeCssString} from './theme-export-resources.mjs';
import {controlCss} from './drawer-controls.mjs';
import {fieldBackground} from './shared-fields.mjs';
import {pageAppearanceValue} from './page-appearance.mjs';
import {rgba} from './glass-material.mjs';
import {preservePresetFeedback} from './preset-feedback.mjs';

const PAGE = '#left-nav-panel';
const MANAGER = PAGE+' #completion_prompt_manager';
const LIST = MANAGER+' :is(#completion_prompt_manager_list,.bai-bai-preset-global-library,.bai-bai-preset-group)';
export const PRESET_ROW = LIST+' li.completion_prompt_manager_prompt';
const BAI_GROUP = MANAGER+' :is(.bai-bai-preset-group,.bai-bai-preset-global-library)'+preservePresetFeedback;
const BAI_PRESET_GROUP_HEADER = MANAGER+' .bai-bai-preset-group:where(:not(.bai-bai-preset-global-library-group))'+
  preservePresetFeedback+' > .bai-bai-preset-group-header';
const BAI_PRESET_GROUP_POWER = BAI_PRESET_GROUP_HEADER+' .bai-bai-preset-group-enable-toggle';
const edges = ['top','right','bottom','left'];

export function presetContentCss(scope,overrides,effective,pinUrls={}) {
  const {slider,entry} = overrides.presetContent ?? {};
  const css = [];
  function rule(target,values) {
    const declarations = values.filter(([,value])=>value !== undefined && value !== '').map(([name,value])=>name+':'+value+'!important').join(';');
    if (declarations) css.push(scope+' '+target+'{'+declarations+'}');
  }
  const px=n=>n===undefined?undefined:n+'px';
  const controls=controlCss(scope+' '+PAGE,presetControlValues(overrides));
  if(controls)css.push(controls);
  // On narrow drawers, a number field's intrinsic width can push the track
  // out of its column. Allow shrinkage without hiding the numeric control.
  if(controls||overrides.sharedFields||overrides.pageAppearance?.presets?.fields){
    rule(PAGE+' .range-block > .range-block-range-and-counter:has(> .range-block-range)',[['flex-basis','100%']]);
    rule(PAGE+' :is(.range-block-range,.range-block-counter)',[
      ['min-width','0'],['max-width','100%'],['box-sizing','border-box']]);
    rule(PAGE+' .range-block-range-and-counter :is(input[type=range],input[type=number])',[
      ['min-width','0'],['max-width','100%'],['box-sizing','border-box']]);
    rule(PAGE+' .range-block-counter:has(> input[type=number])',[['flex','0 1 75px']]);
  }
  // Large button widths on the adjacent preset rows must not widen the
  // entire scrollable area, which also contains the sliders.
  if(overrides.sharedButtons||overrides.sharedFields||overrides.pageAppearance?.presets){
    rule(PAGE+' :is(.openai_logit_bias_preset_form,.completion_prompt_manager_footer)',[['flex-wrap','wrap']]);
    rule(PAGE+' :is(.openai_logit_bias_preset_form,.completion_prompt_manager_footer) > select',[
      ['flex','1 1 5em'],['min-width','0'],['max-width','100%'],['box-sizing','border-box']]);
  }
  if (slider === 'flow') rule(PAGE+' > #clickSlidersTips',[
    ['position','static'],['inset','auto'],['box-sizing','border-box'],['width','auto'],['margin','2px 32px 3px 10px'],['text-align','left'],
  ]);
  // Preserve the native slider tip's absolute position but reserve its
  // space above the scrolling list. Explicit flow mode already reserves it.
  if(slider!=='flow' && (entry||overrides.presetContent?.baiGroup||overrides.presetContent?.baiLibrary))
    rule(PAGE+':has(> #clickSlidersTips:not([hidden],.displayNone)) > .scrollableInner',[['margin-top','1.75em']]);
  if (entry) {
    let declarations;
    if (entry.source === 'page') declarations = effective?.surface ?? [];
    else {
      const {background,alpha,borderColor,borderWidth,radius} = entry.values;
      const {color,fontSize,gap,paddingX,paddingY}=entry.values;
      const row=PRESET_ROW+preservePresetFeedback;
      rule(row+' .completion_prompt_manager_prompt_name',[['min-width','0'],['overflow','hidden'],['text-overflow','ellipsis']]);
      rule(row+' .prompt_manager_prompt_tokens',[['overflow-wrap','anywhere'],['min-width','0']]);
      const active=row+':not(.completion_prompt_manager_prompt_disabled)';
      // Tavern's translucent white disabled labels disappear on opaque pale cards.
      if(background && (alpha??100)===100 && color){
        const disabled=row+'.completion_prompt_manager_prompt_disabled';
        rule(disabled+' :is(.completion_prompt_manager_prompt_name,.prompt_manager_prompt_tokens,.prompt-manager-inspect-action)',[
          ['color',rgba(color,.74)]]);
      }
      rule(active+' .completion_prompt_manager_prompt_name > .fa-fw',[['color',entry.values.iconColor]]);
      if(background && (alpha??100)===100 && color){
        rule(row+' :is(.prompt-manager-edit-action,.drag-handle,.prompt_manager_prompt_tokens)',[
          ['color',entry.values.iconColor??color],['text-shadow','none']]);
        rule(row+' .completion_prompt_manager_prompt_name',[['text-shadow','none']]);
      }
      rule(active+' .prompt_manager_prompt_tokens',[['color',entry.values.tokenColor]]);
      if(entry.values.hoverBackground)css.push('@media (hover:hover){'+scope+' '+active+':hover{background-color:'+entry.values.hoverBackground+'!important}}');
      rule(row+':not(.completion_prompt_manager_prompt_disabled) .completion_prompt_manager_prompt_name',[
        ['color',color],['font-size',px(fontSize)]]);
      rule(row, [['padding-inline',px(paddingX)],['padding-block',px(paddingY)]]);
      if(gap!==undefined)rule(row+' + li.completion_prompt_manager_prompt'+preservePresetFeedback,[['margin-top',px(gap)]]);
      declarations = [
        ['border-style',borderWidth>0?'solid':undefined],
        ['background-color',background && rgba(background,(alpha ?? 100)/100)],
        ['background-image',entry.values.fadeTo?'linear-gradient(90deg,transparent,'+entry.values.fadeTo+')':background?'none':undefined],
        ['border-color',borderColor??(borderWidth>0?'color-mix(in srgb,currentColor 58%,transparent)':undefined)],['border-width',borderWidth === undefined ? undefined : borderWidth+'px'],
        ['border-radius',radius === undefined ? undefined : radius+'px'],
      ];
    }

    const row=PRESET_ROW+preservePresetFeedback;
    const off=PRESET_ROW+'.completion_prompt_manager_prompt_disabled'+preservePresetFeedback;
    if(entry.source==='custom'&&entry.values.divider){
      rule(row,declarations.filter(([name])=>!['border-width','border-color','border-style'].includes(name)).concat([['border-width','1px 0 0'],['border-style','solid'],['border-color',entry.values.borderColor??'color-mix(in srgb,currentColor 58%,transparent)']]));
      rule(row+':first-child',[['border-top-width','0']]);
    }else rule(row,declarations);
    rule(off+' .completion_prompt_manager_prompt_name',[['color',entry.values?.color??'inherit']]);
    rule(off+' .prompt-manager-inspect-action',[['color','inherit']]);
    rule(off+' > *',[['filter','grayscale(1)'],['opacity','.72']]);
    rule(off+' .fa-toggle-off',[['opacity','1']]);
  }
  const pagePanel = pageAppearanceValue(overrides,'presets','panel');
  const pageField = pageAppearanceValue(overrides,'presets','fields');
  const pageText = pageAppearanceValue(overrides,'presets','text');
  rule(BAI_GROUP,[
    ['border-color',pagePanel?.borderColor],['border-width',pagePanel?.borderWidth === undefined ? undefined : pagePanel.borderWidth+'px'],
  ]);
  for (const parent of [BAI_GROUP, BAI_GROUP+' > .bai-bai-preset-group-body'])
    rule(parent+' > .bai-bai-preset-group-body-inner',[['background-color',fieldBackground(pageField)]]);
  rule(BAI_GROUP+' > .bai-bai-preset-group-header .bai-bai-preset-group-count',[['color',pageText?.muted]]);
  rule(BAI_PRESET_GROUP_POWER+'.fa-toggle-on',[['color',pageText?.accent]]);
  rule(BAI_PRESET_GROUP_POWER+'.fa-toggle-off',[['color',pageText?.muted]]);
  for(const [key,kind] of [['baiGroup','group'],['baiLibrary','global-library']]){
    const v=overrides.presetContent?.[key];
    if(!v)continue;
    const box=MANAGER+(kind==='group'?' .bai-bai-preset-group':' :is(.bai-bai-preset-global-library,.bai-bai-preset-global-library-group)')+preservePresetFeedback;
    const header=box+' > .bai-bai-preset-group-header';
    rule(box,[['border-color',v.border??(v.width||v.rail?'color-mix(in srgb,currentColor 58%,transparent)':undefined)],['border-width',px(v.width)],['border-style',v.width?'solid':undefined],['border-radius',px(v.radius)]]);
    if(v.divider)rule(box,[['border-top','1px solid '+(v.border??'color-mix(in srgb,currentColor 58%,transparent)')]]);
    if(v.rail!==undefined)rule(box,[['border-left-width',px(v.rail)],['border-left-style',v.rail?'solid':'none']]);
    rule(header,[['flex-wrap','wrap'],['min-width','0']]);
    rule(header+' .bai-bai-preset-group-title',[['min-width','0'],['flex','1 1 6em'],['overflow-wrap','anywhere']]);
    rule(header+' .bai-bai-preset-group-title-content > strong',[['white-space','normal'],['overflow-wrap','anywhere']]);
    rule(header,[['background-color',v.header],['background-image',v.fadeTo?'linear-gradient(90deg,transparent,'+v.fadeTo+')':undefined]]);
    rule(header+':hover',[['background-color',v.hover]]);
    rule(header+' .bai-bai-preset-group-title-content > strong',[['color',v.title],['font-size',px(v.fontSize)]]);
    rule(header+' .bai-bai-preset-group-count',[['color',v.count]]);
    if(v.header&&v.title)rule(header+' :is(strong,.bai-bai-preset-group-count)',[['text-shadow','none']]);
    if(key==='baiGroup'){
      rule(BAI_PRESET_GROUP_POWER,[['font-size',px(v.iconSize)]]);
      rule(BAI_PRESET_GROUP_POWER+'.fa-toggle-on',[['color',v.on]]);
      rule(BAI_PRESET_GROUP_POWER+'.fa-toggle-off',[['color',v.off]]);
    }
    for(const parent of [box,box+' > .bai-bai-preset-group-body'])
      rule(parent+' > .bai-bai-preset-group-body-inner',[['background-color',v.background]]);
  }
  if (Object.keys(pinUrls).some(state=>pinUrls[state])) {
    // Match Tavern's mobile-styles.css. Only reserve a slot on desktop.
    css.push('@media screen and (min-width:1001px){');
    rule(PAGE+' > #lm_button_panel_pin_div',[
      ['display','inline-flex'],['align-items','center'],['justify-content','center'],
      ['align-self','flex-start'],['min-width','28px'],['min-height','28px'],['opacity','1'],['position','relative'],['z-index','1']
    ]);
    rule(PAGE+' > #lm_button_panel_pin_div label',[
      ['display','inline-grid'],['place-items','center'],['min-height','28px'],['min-width','28px']
    ]);
    if(slider!=='flow'){
      // In the default header, Tavern's absolute helper covers the entire
      // row (even its invisible background). Leave both side buttons free.
      rule(PAGE+' > #lm_button_panel_pin_div + #clickSlidersTips',[
        ['inset-inline','40px 50px'],['width','auto'],['margin-inline','0'],['box-sizing','border-box']
      ]);
    }
    css.push('}');
  }
  const mainRules=css.splice(0);
  for (const [state,url] of Object.entries(pinUrls)) {
    if (!url || !Object.hasOwn(presetPinLabels,state)) continue;
    const active=state==='fixed'?':checked':':not(:checked)';
    for(const selector of ['#lm_button_panel_pin','#WI_panel_pin','#rm_button_panel_pin']){
      const icon=selector+active+
        ' + label > .'+(state==='fixed'?'checked':'unchecked');
      rule(icon,[['opacity','1'],['box-shadow','none'],['background-color','transparent']]);
      const id=overrides.presetContent?.images?.[state]?.imageAssetId;
      const tint=id?.startsWith('builtin-')&&BUILTIN_ICONS[id.slice(8)]?.folder==='tint';
      const art='url('+themeCssString(url)+') center/contain no-repeat';
      rule(icon+'::before',[
        ['content','""'],['display','inline-block'],['vertical-align','middle'],['width','22px'],['height','22px'],
        ['background',tint?'currentColor':art],['mask',tint?art:undefined]
      ]);
    }
  }
  const look=overrides.presetContent?.switchStyle;
  if(look){
    const w=look.width??30, h=look.height??Math.max(16,(look.knobSize??0)+4);
    const dot=look.knobSize??Math.min(10,h-4), inset=(h-dot)/2;
    const line=look.shape==='square'?'3px':'100vmax';
    const selector=(target,state,background)=>rule(target+'.fa-toggle-'+state+'::before',[
      ['content','""'],['display','inline-block'],['vertical-align','middle'],['width',px(w)],['height',px(h)],['border-radius',line],
      ['background','radial-gradient(circle at '+px(state==='on'?w-inset-dot/2:inset+dot/2)+' center,'+
        (look.knob??'#ffffff')+' '+px(dot/2-.4)+',transparent '+px(dot/2+.4)+'),'+background]
    ]);
    const rows=PRESET_ROW+':where(:not(.bai-bai-preset-global-library-prompt,.bai-bai-preset-global-library *))'+
      preservePresetFeedback+' .prompt-manager-toggle-action';
    selector(rows,'on',look.on??'#467386');
    selector(rows,'off',look.off??'#ced7db');
    const group=overrides.presetContent.baiGroup;
    selector(BAI_PRESET_GROUP_POWER,'on',group?.on??look.on??'#467386');
    selector(BAI_PRESET_GROUP_POWER,'off',group?.off??look.off??'#ced7db');
  }
  if(css.length)mainRules.push('@media (forced-colors:none){'+css.join('\n')+'}');
  return mainRules.join('\n');
}

export function createPresetContentPaint(document,scope) {
  const view = document.defaultView;
  let current, styleNode, pending = false;
  const observed = new Set();
  const observer = view.MutationObserver && new view.MutationObserver(()=>{
    if (pending) return;
    pending = true;
    queueMicrotask(()=>{ pending = false; refresh(); });
  });
  const pinSources=Object.fromEntries(Object.keys(presetPinLabels).map(state=>[state,createWorkImageSource(view,refresh)]));
  function refresh() {
    const follows = current?.presetContent?.entry?.source === 'page';
    const owner = follows && document.querySelector(PAGE);
    const nodes = new Set(follows ? [document.documentElement,owner,document.querySelector('#custom-style')].filter(Boolean) : []);
    if (nodes.size !== observed.size || [...nodes].some(node=>!observed.has(node))) {
      observer?.disconnect();
      observed.clear();
      for (const node of nodes) {
        observed.add(node);
        const theme = node.id === 'custom-style';
        observer?.observe(node,theme ? {childList:true,characterData:true,subtree:true} : {attributes:true,attributeFilter:['class','style']});
      }
    }
    let surface;
    if (owner) {
      const panel = view.getComputedStyle(owner);
      surface = [['background-color',panel.backgroundColor],['border-radius',panel.borderRadius],
        ...edges.flatMap(edge=>['width','color','style'].map(key=>{
          const property = 'border-'+edge+'-'+key;
          return [property,panel.getPropertyValue(property)];
        }))];
    }
    const pinUrls=Object.fromEntries(Object.entries(pinSources).map(([state,source])=>[state,source.read(current?.presetContent?.images?.[state]?.image)]));
    const code = presetContentCss(scope,current ?? {},{surface},pinUrls);
    if (!code) { styleNode?.remove(); styleNode = null; return; }
    if (!styleNode) {
      styleNode = document.createElement('style');
      styleNode.dataset.huijingV2PresetContent = '';
      document.head.append(styleNode);
    }
    if (styleNode.textContent !== code) styleNode.textContent = code;
  }
  return {
    render(overrides) { current = overrides; refresh(); },
    refresh() { if (current?.presetContent?.entry?.source === 'page') refresh(); },
  };
}
