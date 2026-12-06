import {fontFamily} from './font-library.mjs';
import {sharedFontFamily} from './shared-text.mjs';
import {independentCounterStyle,independentPrefixStyle,parseSwipeCounter,swipeCounterText} from './swipe-counter.mjs';
import {swipeCounterTargets} from './swipe-group-paint.mjs';

const valueMark = 'data-huijing-v2-swipe-value';
const prefixMark = 'data-huijing-v2-swipe-prefix';
const singleMark = 'data-huijing-v2-swipe-single';
const reserveMark = 'data-huijing-v2-native-counter-reserve';
const preference = '--huijing-v2-counter-';
const targets = swipeCounterTargets.join(',');
const marked = '['+valueMark+']';
const prefixed = '['+prefixMark+']';
const prefixDefaultSize = 'var('+preference+'font-size,12px)';

function family(item,shared,fallBack) {
  const selected = item?.fontSource === 'library' ? fontFamily(item.font) : null;
  return selected ? '"'+selected+'",var(--mainFontFamily,sans-serif)' :
    item?.fontSource === 'common' ? sharedFontFamily(shared) || fallBack : undefined;
}

function effectiveHeight(settings,common) {
  return Math.max(independentCounterStyle(settings)?.size ?? common?.size ?? 0,
    settings?.prefix?.text ? independentPrefixStyle(settings)?.size ?? 0 : 0);
}

export function swipeCounterCss(scope,settings,shared,common) {
  if (!settings && common?.size === undefined) return '';
  const {latest,italic,hideSingle,prefix} = settings ?? {};
  const numeric = independentCounterStyle(settings);
  const customPrefix = independentPrefixStyle(settings);
  const requestedHeight = effectiveHeight(settings,common);
  const css = [];
  const rule = (selector,list)=>{
    const style = list.filter(Boolean);
    if (style.length) css.push(scope+' '+selector+'{'+style.join('!important;')+'!important}');
  };
  for (const target of swipeCounterTargets) {
    if (latest === 'hide') rule(target.replace('[is_user="false"]','[is_user="false"].last_mes'),['display:none']);
    if (hideSingle) rule(target+'['+singleMark+']',['display:none']);
    rule(target,[
      italic !== undefined && 'font-style:'+(italic ? 'italic' : 'normal'),
      numeric?.size !== undefined && 'font-size:'+numeric.size+'px',
      numeric?.weight && 'font-weight:'+numeric.weight,
      numeric?.colorSource === 'custom' && numeric.color && 'color:'+numeric.color,
      family(numeric,shared,'var(--mainFontFamily,sans-serif)') && 'font-family:'+family(numeric,shared,'var(--mainFontFamily,sans-serif)'),
      requestedHeight && 'min-block-size:'+Math.ceil(requestedHeight*1.1)+'px',
      requestedHeight && 'line-height:1.1',
    ]);
    if (settings?.format !== 'current' && !prefix?.text) continue;
    rule(target+marked,[
      'font-size:0','max-inline-size:var('+preference+'available,40px)','box-sizing:border-box',
      'min-inline-size:0','align-items:center','white-space:nowrap',
    ]);
    rule(target+marked+'::after',[
      'content:attr('+valueMark+') / ""','color:inherit','font-size:'+prefixDefaultSize,
      'line-height:1.1','flex:none','pointer-events:none',
    ]);
    if (prefix?.text) {
      rule(target+marked+prefixed+'::before',[
        'content:attr('+prefixMark+') / ""','pointer-events:none','min-inline-size:0','flex:0 1 auto',
        'margin-inline-end:var('+preference+'gap,0px)',
        'overflow:hidden','text-overflow:ellipsis','white-space:nowrap','line-height:1.1',
        'font-size:'+(customPrefix?.size === undefined ? prefixDefaultSize : 'min('+customPrefix.size+'px,var('+preference+'height,24px))'),
        customPrefix?.weight && 'font-weight:'+customPrefix.weight,
        customPrefix?.colorSource === 'custom' && customPrefix.color && 'color:'+customPrefix.color,
        customPrefix?.colorSource === 'theme' && 'color:var(--SmartThemeBodyColor)',
        family(customPrefix,null,undefined) && 'font-family:'+family(customPrefix,null,undefined),
      ]);
    }
  }
  if (requestedHeight) rule('.mes > .mes_block['+reserveMark+']',['padding-block-end:var('+preference+'native-reserve)']);
  return css.join('\n');
}

export function createSwipeCounterPaint(document,scope) {
  const view = document.defaultView;
  let settings,requestedHeight,observer,themeObserver,frame,key;
  const leases = new Map();
  const resize = view.ResizeObserver && new view.ResizeObserver(refresh);
  let meter;

  function set(node,lease,attribute,value) {
    const current = node.getAttribute(attribute), prior = lease.attrs.get(attribute);
    if (value === undefined) {
      if (prior?.current === current) {
        if (prior.previous === null) node.removeAttribute(attribute);
        else node.setAttribute(attribute,prior.previous);
      }
      lease.attrs.delete(attribute);
    } else if (current !== value) {
      lease.attrs.set(attribute,{previous:prior?.current === current ? prior.previous : current,current:value});
      node.setAttribute(attribute,value);
    }
  }
  function style(node,lease,name,value) {
    const current = node.style.getPropertyValue(name), prior = lease.vars.get(name);
    if (value === undefined) {
      if (prior?.current === current) {
        if (prior.previous) node.style.setProperty(name,prior.previous,prior.priority);
        else node.style.removeProperty(name);
      }
      lease.vars.delete(name);
    } else if (current !== value) {
      lease.vars.set(name,{previous:prior?.current === current ? prior.previous : current,
        priority:prior?.current === current ? prior.priority : node.style.getPropertyPriority(name),current:value});
      node.style.setProperty(name,value);
    }
  }
  function remove(node,lease) {
    for (const attribute of lease.attrs.keys()) set(node,lease,attribute,undefined);
    for (const variable of lease.vars.keys()) style(node,lease,variable,undefined);
    clearPadding(lease);
    resize?.unobserve(lease.block);
    resize?.unobserve(node);
    leases.delete(node);
  }
  function clearPadding({block,padding}) {
    if (!padding) return;
    set(block,padding,reserveMark,undefined);
    style(block,padding,preference+'native-reserve',undefined);
  }
  function reserveNativeSpace(node,lease) {
    const {block} = lease, card = block.parentElement, native = node.parentElement;
    const existing = lease.padding;
    const visible = part=>{
      if (!part?.getClientRects().length) return false;
      const css = view.getComputedStyle(part);
      return css.display !== 'none' && css.visibility === 'visible' && Number(css.opacity) > 0;
    };
    const stockHeight = parseFloat(view.getComputedStyle(node).getPropertyValue('--swipeCounterHeight')) || 15;
    if (!requestedHeight || native?.parentElement !== card || !native.matches('.swipeRightBlock') ||
        requestedHeight*1.1 <= stockHeight || !visible(node)) {
      if (existing) clearPadding(lease);
      return;
    }
    const padding = existing ?? (lease.padding = {attrs:new Map(),vars:new Map()});
    set(block,padding,reserveMark,undefined);
    const readingBoxes = [...block.querySelectorAll(':scope > :is(.ch_name,.mes_text,.mes_reasoning_details,.mes_media_wrapper,.mes_file_wrapper,.mes_bias,[data-huijing-v2-footer-text],.otl-footer,.otl-native-footer,.lantai-latest-summary,.lantai-workshop-results,.lantai-round-record,.lantai-world-briefing)')]
      .filter(visible)
      .map(part=>{
        const {left,top,right,bottom} = part.getBoundingClientRect();
        const readingInset = part.matches('.mes_text') ? parseFloat(view.getComputedStyle(part).paddingRight) || 0 : 0;
        return {left,top,right:right-readingInset,bottom};
      });
    const controls = [node,native.querySelector(':scope > .swipe_right')]
      .filter(visible)
      .map(part=>part.getBoundingClientRect());
    const shifts = controls.flatMap(control=>readingBoxes.filter(box=>control.right > box.left && control.left < box.right &&
      control.bottom > box.top && control.top < box.bottom).map(box=>box.bottom-control.top+2));
    const needed = Math.max(0,...shifts);
    if (!needed) { style(block,padding,preference+'native-reserve',undefined);return; }
    const baseline = parseFloat(view.getComputedStyle(block).paddingBlockEnd) || 0;
    const cardEnd = card.getBoundingClientRect().bottom-(parseFloat(view.getComputedStyle(card).paddingBottom) || 0);
    const existingSlack = Math.max(0,cardEnd-block.getBoundingClientRect().bottom);
    style(block,padding,preference+'native-reserve',Math.ceil(baseline+needed+existingSlack)+'px');
    set(block,padding,reserveMark,'');
  }
  function sample(node,lease,value) {
    const old = node.getAttribute(valueMark);
    if (old !== null) node.removeAttribute(valueMark);
    const css = view.getComputedStyle(node);
    const block = lease.block.clientWidth;
    const isolated = node.parentElement?.hasAttribute('data-huijing-v2-swipe-counter-row');
    const grouped = node.parentElement?.hasAttribute('data-huijing-v2-swipe-group');
    const width = isolated ? Math.min(300,block) : grouped ? Math.max(40,Math.min(160,block*.44)) : Math.max(40,node.offsetWidth);
    const height = node.clientHeight || parseFloat(css.height) || parseFloat(css.fontSize) || 12;
    let pixels = Math.min(parseFloat(css.fontSize) || 12,Math.max(1,height/1.1));
    const available = Math.max(1,width-(parseFloat(css.paddingLeft) || 0)-(parseFloat(css.paddingRight) || 0));
    meter ??= document.createElement('canvas').getContext('2d');
    if (meter) meter.font = (css.fontStyle === 'italic' ? 'italic ' : '')+css.fontWeight+' '+pixels+'px '+css.fontFamily;
    const natural = meter?.measureText(value).width ?? 0;
    if (natural > available) pixels *= available/natural;
    const gap = Math.min(settings.prefix?.gap ?? 4,Math.max(0,available-natural-1));
    if (old !== null) node.setAttribute(valueMark,old);
    style(node,lease,preference+'font-size',pixels+'px');
    style(node,lease,preference+'available',width+'px');
    style(node,lease,preference+'height',Math.max(8,height/1.1)+'px');
    style(node,lease,preference+'gap',gap+'px');
    set(node,lease,valueMark,value);
  }
  function sync() {
    frame = null;
    const replace = settings?.format === 'current' || !!settings?.prefix?.text;
    const wanted = new Set();
    if (replace || settings?.hideSingle || requestedHeight) for (const node of document.querySelectorAll(targets)) {
      const raw = node.textContent, parsed = parseSwipeCounter(raw);
      const block = node.closest('.mes')?.querySelector(':scope > .mes_block');
      if (!parsed || !block) continue;
      wanted.add(node);
      let lease = leases.get(node);
      if (!lease) {
        lease = {attrs:new Map(),vars:new Map(),block};
        leases.set(node,lease);
        resize?.observe(block);
        resize?.observe(node);
      }
      set(node,lease,singleMark,settings?.hideSingle && parsed.total === 1 ? '' : undefined);
      if (replace) {
        set(node,lease,prefixMark,settings.prefix?.text);
        sample(node,lease,swipeCounterText(raw,settings));
      } else {
        set(node,lease,prefixMark,undefined);
        set(node,lease,valueMark,undefined);
        for (const variable of lease.vars.keys()) style(node,lease,variable,undefined);
      }
      reserveNativeSpace(node,lease);
    }
    for (const [node,lease] of leases) if (!wanted.has(node)) remove(node,lease);
  }
  function refresh() {
    if ((requestedHeight || settings?.format === 'current' || settings?.prefix?.text || settings?.hideSingle) && !frame)
      frame = view.requestAnimationFrame(sync);
  }
  function observe() {
    const chat = document.querySelector('#chat');
    if (!chat || !view.MutationObserver || observer) return;
    const relevant = '.mes,.mes_block,.swipes-counter,.swipeRightBlock,[data-huijing-v2-swipe-group],[data-huijing-v2-swipe-counter-row]';
    observer = new view.MutationObserver(records=>{
      if (records.some(record=>record.type === 'attributes' ? record.target.matches(relevant) :
        record.target.matches?.('.swipes-counter') || record.target.parentElement?.matches('.swipes-counter') ||
        [...record.addedNodes,...record.removedNodes].some(node=>node.nodeType === 1 && node.matches(relevant)))) refresh();
    });
    observer.observe(chat,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','hidden']});
    themeObserver = new view.MutationObserver(records=>{
      const isTheme = node=>node?.matches?.('#custom-style,#customCSS');
      if (records.some(record=>record.type === 'attributes' || isTheme(record.target) || isTheme(record.target.parentElement) ||
          [...record.addedNodes,...record.removedNodes].some(isTheme))) refresh();
    });
    themeObserver.observe(document.head,{subtree:true,childList:true,characterData:true});
    for (const node of [document.documentElement,document.body]) themeObserver.observe(node,{attributes:true,attributeFilter:['class','style']});
  }
  return {
    render(next,shared,common) {
      const current = JSON.stringify([next,shared?.font,common?.size]);
      settings = next;
      requestedHeight = effectiveHeight(next,common);
      if (key !== current) {
        key = current;
        if (requestedHeight || next?.format === 'current' || next?.prefix?.text || next?.hideSingle) { observe();refresh(); }
        else {
          observer?.disconnect();themeObserver?.disconnect();
          observer = themeObserver = null;
          if (frame) view.cancelAnimationFrame(frame);
          if (leases.size || frame) sync();
        }
      }
      return swipeCounterCss(scope,next,shared,common);
    },
    refresh,
  };
}
