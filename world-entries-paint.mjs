import {worldEntryFlow} from './drawer-layouts.mjs';
import {validImageUrl} from './image-sources.mjs';
import {dataUrlToBlob} from './image-processing.mjs';
import {rgba} from './glass-material.mjs';
import {pageAppearanceValue} from './page-appearance.mjs';

const WORLD_ENTRY = '#WorldInfo #world_popup_entries_list .world_entry';
const FORM = ' > form.world_entry_form.wi-card-entry';
export const WORLD_ENTRY_CARD = WORLD_ENTRY+FORM;
export const WORLD_ENTRY_HEADER = WORLD_ENTRY_CARD+' > .inline-drawer > .inline-drawer-header';
export const WORLD_ENTRY_TITLE = WORLD_ENTRY_HEADER+' .WIEntryTitleAndStatus textarea[name="comment"]';
const CONTENT = WORLD_ENTRY_CARD+' > .inline-drawer > .inline-drawer-content.inline-drawer-outlet';
const EDITABLE_TEXT = ':is(textarea,input:not([type]),input[type=text],input[type=number],input[type=search],input[type=url])';
const titleLabel = '#WorldInfo h3 > span[data-i18n="Worlds/Lorebooks"]';
const edges = ['top','right','bottom','left'];
const style = declarations=>declarations.filter(([,value])=>value !== undefined && value !== '').map(([key,value])=>key+':'+value+'!important').join(';');
const pixels = value=>value === undefined ? undefined : value+'px';

export function worldEntriesCss(scope,settings,effective,imageUrl) {
  const {card,title,spacing,controls,disabled} = settings ?? {};
  const css = spacing?.source==='custom' ? [worldEntryFlow(scope+' #WorldInfo')] : [];
  function rule(target,paint) {
    const declarations = style(paint);
    if (declarations) css.push(scope+' '+target+'{'+declarations+'}');
  }
  if(!card&&spacing?.source==='custom')rule(WORLD_ENTRY_CARD, [['border-color','color-mix(in srgb,currentColor 58%,transparent)']]);
  if (card) {
    const follow = card.source !== 'custom';
    const v = card.values;
    const current = follow ? effective.card : undefined;
    const paint = [
      ['background-color',follow ? current?.backgroundColor : v?.background && rgba(v.background,(v.alpha ?? 100)/100)],
      ['border-radius',follow ? current?.borderRadius : pixels(v?.radius)],
    ];
    for (const [index,edge] of edges.entries()) {
      const show = card.border !== 'none' && (card.border !== 'bottom' || edge === 'bottom');
      const format = current?.edges[index];
      paint.push(
        ['border-'+edge+'-width',show ? (follow ? format?.width : pixels(v?.borderWidth)) : '0px'],
        ['border-'+edge+'-color',show ? (follow ? format?.color : v?.borderColor) : undefined],
        ['border-'+edge+'-style',show ? (card.border ? 'solid' : format?.style) : 'none'],
      );
    }
    if (imageUrl) paint.push(
      ['background-image','url('+JSON.stringify(imageUrl)+')'],
      ['background-size',card.image.fit ?? 'cover'],
      ['background-position',(card.image.x ?? 50)+'% '+(card.image.y ?? 50)+'%'],
      ['background-repeat','no-repeat'],
    );
    const declarations = style(paint);
    if (declarations) css.push(scope+' '+WORLD_ENTRY_CARD+'{'+declarations+'}');
  }
  if (title) {
    const follow = title.source !== 'custom';
    const v = title.values;
    const current = follow ? effective.title : undefined;
    const gradient = !follow && title.fill === 'gradient';
    const colors = [title.left,title.right];
    const background = gradient && colors.some(Boolean) ?
      'linear-gradient(to right,'+colors.map(color=>color ?? 'transparent').join(',')+')' : undefined;
    const text = style([
      ['font-size',follow ? current?.fontSize : pixels(v?.size)],
      ['font-weight',follow ? current?.fontWeight : v?.weight],
      ['color',follow ? current?.color : v?.color],
    ]);
    const header = style([
      ['border-radius',follow ? current?.borderRadius : pixels(v?.radius)],
      ['background-color',follow ? current?.backgroundColor : gradient ? undefined : v?.background],
      ['background-image',background ?? (!follow && !gradient && v?.background ? 'none' : undefined)],
    ]);
    if (text) css.push(scope+' '+WORLD_ENTRY_TITLE+'{'+text+'}');
    if (header) css.push(scope+' '+WORLD_ENTRY_HEADER+'{'+header+'}');
  }
  if (spacing?.source === 'custom') {
    rule(WORLD_ENTRY+':has(+ .world_entry)'+FORM,[['margin-bottom',pixels(spacing.gap)]]);
    rule(WORLD_ENTRY_CARD,[
      ['padding-top',pixels(spacing.top)],['padding-inline',pixels(spacing.side)],['padding-bottom',pixels(spacing.bottom)],
    ]);
    for (const target of [WORLD_ENTRY_HEADER,CONTENT])
      rule(target,[['padding-block',pixels(spacing.contentY)],['padding-inline',pixels(spacing.contentX)]]);
  }
  if (controls) {
    rule(WORLD_ENTRY_HEADER+' .inline-drawer-toggle.inline-drawer-icon',[['font-size',pixels(controls.arrow)],['color',controls.arrowColor]]);
    rule(WORLD_ENTRY_HEADER+' > :is(.move_entry_button,.duplicate_entry_button)',[['color',controls.actionColor]]);
    if (controls.icons === 'plain') rule(WORLD_ENTRY_HEADER+' > :is(.move_entry_button,.duplicate_entry_button)',
      [['background-color','transparent'],['background-image','none'],['border-color','transparent']]);
    rule(WORLD_ENTRY_HEADER+' > .delete_entry_button',[
      ['color',controls.deleteColor],['background-color',controls.deleteBackground],['border-color',controls.deleteBorder],
    ]);
    if (controls.inputFont) {
      const native = controls.inputFont === 'native';
      const owner = effective.text;
      rule(WORLD_ENTRY_CARD+' '+EDITABLE_TEXT,[
        ['font-family',native ? 'var(--mainFontFamily)' : owner?.fontFamily],
        ['font-size',native ? 'var(--mainFontSize)' : owner?.fontSize],
      ]);
    }
    rule(CONTENT+' textarea[name="content"]',[
      ['color',controls.contentColor],['background-color',controls.contentBackground],['font-size',pixels(controls.contentSize)],
    ]);
  }

  if (disabled==='muted'||spacing?.source==='custom'){
    const off=WORLD_ENTRY+'.disabledWIEntry';
    rule(off,[['filter','none'],['opacity','1']]);
    rule(off+FORM+' > .inline-drawer',[['filter','grayscale(1)'],['opacity','.72']]);
  }
  return css.join('\n');
}

export function createWorldEntriesPaint(document,scope) {
  const view = document.defaultView;
  let active, values, styleNode, source, url, watch=false, pending=false;
  const observer = view.MutationObserver && new view.MutationObserver(()=>{
    if (pending) return;
    pending = true;
    queueMicrotask(()=>{ pending = false; if (watch) paint(); });
  });
  const observed = new Set();
  function observeTargets(root,heading,needed) {
    const next = new Set(needed ? [document.documentElement,document.body,root,heading,heading?.parentElement,
      document.querySelector('#custom-style')].filter(Boolean) : []);
    if (next.size === observed.size && [...next].every(node=>observed.has(node))) return;
    observer?.disconnect();
    observed.clear();
    for (const node of next) {
      observed.add(node);
      observer?.observe(node,{attributes:true,attributeFilter:['style','class'],
        childList:true,characterData:node.id === 'custom-style',subtree:node.id === 'custom-style'});
    }
  }
  function paint() {
    const {card,title,images,controls,disabled} = active ?? {};
    const root = document.querySelector('#WorldInfo');
    const label = root && document.querySelector(titleLabel);
    watch = !!(card && card.source !== 'custom' || title && title.source !== 'custom' ||
      controls?.inputFont === 'page' || disabled === 'muted');
    observeTargets(root,label,watch);
    const effective = {};
    if (root && card && card.source !== 'custom') {
      const panel = view.getComputedStyle(root);
      effective.card = {backgroundColor:panel.backgroundColor,borderRadius:panel.borderRadius,
        edges:edges.map(edge=>Object.fromEntries(['width','color','style'].map(key=>[key,panel.getPropertyValue('border-'+edge+'-'+key)])))};
    }
    if (label && title && title.source !== 'custom') {
      const text = view.getComputedStyle(label), header = view.getComputedStyle(label.parentElement);
      effective.title = {fontSize:text.fontSize,fontWeight:text.fontWeight,color:text.color,
        borderRadius:header.borderRadius,backgroundColor:header.backgroundColor};
    }
    if (root && controls?.inputFont === 'page') {
      const text = view.getComputedStyle(root);
      effective.text = {fontFamily:text.fontFamily,fontSize:text.fontSize};
    }
    if (disabled === 'muted') {
      effective.muted = pageAppearanceValue(values,'worldbook','text')?.muted;
      const input = root?.querySelector('#world_info_search');
      if (input) effective.fieldBackground = view.getComputedStyle(input).backgroundColor;
    }
    const picture = card?.image?.mode === 'image' && images[card.image.asset]?.image;
    if (picture !== source) {
      if (url && url.startsWith('blob:')) view.URL.revokeObjectURL(url);
      source = picture;
      url = validImageUrl(picture) ? picture : picture && view.URL.createObjectURL(dataUrlToBlob(picture));
    }
    const code = worldEntriesCss(scope,active,effective,url);
    if (!code) { styleNode?.remove(); styleNode = null; return; }
    if (!styleNode) {
      styleNode = document.createElement('style');
      styleNode.dataset.huijingV2WorldEntries = '';
      document.head.append(styleNode);
    }
    if (styleNode.textContent !== code) styleNode.textContent = code;
  }
  return {
    render(overrides) { values = overrides; active = values.worldEntries; paint(); },
    refresh() { if (watch) paint(); },
  };
}
