import {pageAppearanceValue} from './page-appearance.mjs';
import {rgba} from './glass-material.mjs';
import {preservePresetFeedback} from './preset-feedback.mjs';

const PAGE = '#left-nav-panel';
const MANAGER = PAGE+' #completion_prompt_manager';
const LIST = MANAGER+' #completion_prompt_manager_list';
export const PRESET_ROW = LIST+' li.completion_prompt_manager_prompt';
const BAI_GROUP = MANAGER+' :is(.bai-bai-preset-group,.bai-bai-preset-global-library)'+preservePresetFeedback;
const edges = ['top','right','bottom','left'];

export function presetContentCss(scope,overrides,effective) {
  const {slider,entry} = overrides.presetContent ?? {};
  const css = [];
  function rule(target,values) {
    const declarations = values.filter(([,value])=>value !== undefined && value !== '').map(([name,value])=>name+':'+value+'!important').join(';');
    if (declarations) css.push(scope+' '+target+'{'+declarations+'}');
  }
  if (slider === 'flow') rule(PAGE+' > #clickSlidersTips',[
    ['position','static'],['inset','auto'],['box-sizing','border-box'],['width','auto'],['margin','2px 32px 3px 10px'],['text-align','left'],
  ]);
  if (entry) {
    let declarations;
    if (entry.source === 'page') declarations = effective?.surface ?? [];
    else {
      const {background,alpha,borderColor,borderWidth,radius} = entry.values;
      declarations = [
        ['background-color',background && rgba(background,(alpha ?? 100)/100)],
        ['border-color',borderColor],['border-width',borderWidth === undefined ? undefined : borderWidth+'px'],
        ['border-radius',radius === undefined ? undefined : radius+'px'],
      ];
    }
    const border = ([property])=>property.startsWith('border-') && property !== 'border-radius';
    rule(PRESET_ROW+preservePresetFeedback,declarations.filter(setting=>!border(setting)));
    rule(PRESET_ROW+':not(.completion_prompt_manager_prompt_disabled)'+preservePresetFeedback,declarations.filter(border));
  }
  const pagePanel = pageAppearanceValue(overrides,'presets','panel');
  const pageField = pageAppearanceValue(overrides,'presets','fields');
  const pageText = pageAppearanceValue(overrides,'presets','text');
  rule(BAI_GROUP,[
    ['border-color',pagePanel?.borderColor],['border-width',pagePanel?.borderWidth === undefined ? undefined : pagePanel.borderWidth+'px'],
  ]);
  rule(BAI_GROUP+' > .bai-bai-preset-group-body > .bai-bai-preset-group-body-inner',[['background-color',pageField?.background]]);
  rule(BAI_GROUP+' > .bai-bai-preset-group-header .bai-bai-preset-group-count',[['color',pageText?.muted]]);
  rule(BAI_GROUP+' > .bai-bai-preset-group-header .bai-bai-preset-group-enable-toggle.fa-toggle-on',[['color',pageText?.accent]]);
  rule(BAI_GROUP+' > .bai-bai-preset-group-header .bai-bai-preset-group-enable-toggle.fa-toggle-off',[['color',pageText?.muted]]);
  return css.join('\n');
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
    const code = presetContentCss(scope,current ?? {},{surface});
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
