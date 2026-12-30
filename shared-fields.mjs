import {TAVERN_DRAWERS,TAVERN_PLAIN_POPUP} from './tavern-page-roots.mjs';

import {rgba} from './glass-material.mjs';
import {metrics,metricCss,checkedMetric} from './control-metrics.mjs';
export const SHARED_FIELD_ROOT = ':is('+[...TAVERN_DRAWERS,TAVERN_PLAIN_POPUP].join(',')+')';
export const SHARED_FIELD_RADIUS = [0,32];
const sizes = {...metrics,opacity:[0,100]};
const keys = ['color','background','borderColor','focusColor',...Object.keys(sizes)];
const disabled = ':not(:disabled,[disabled],[aria-disabled="true"])';
export const SHARED_NATIVE_FIELD = ':is(input:not([type]),input[type=text],input[type=search],input[type=number],input[type=password],input[type=email],input[type=url],input[type=tel],textarea,select)'+
  ':not(.select2-hidden-accessible,.select2-search__field)'+disabled;
const select2 = 'select.select2-hidden-accessible'+disabled+' + .select2-container:not(.select2-container--disabled)';
const select2Selection = ' > .selection > .select2-selection:not([aria-disabled="true"])';
export const SHARED_SELECT2_FIELD = select2+select2Selection;
const retainedText = ':is(.select2-selection__rendered,.select2-selection__choice__display)';
const nativeOptionState = ':is(.select2-results__option--highlighted,.select2-results__option--selected,.select2-results__option--disabled,[aria-selected="true"],[aria-disabled="true"])';
const searchField = '.select2-search__field'+disabled;

export function normalizeSharedFields(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || Object.keys(value).some(key=>!keys.includes(key)))
    throw Error('共用输入框设置无效。');
  const result = {};
  for (const key of keys) {
    const raw = value[key];
    if (raw === undefined) continue;
    if (Object.hasOwn(sizes,key)) {
      result[key]=checkedMetric(raw,sizes[key]);
    } else {
      const hex = typeof raw === 'string' && raw.trim();
      if (!hex || !/^#[\da-f]{6}$/iu.test(hex)) throw Error('请输入完整的 6 位颜色代码。');
      result[key] = hex.toLowerCase();
    }
  }
  return result;
}

export function fieldBackground(value) {
  if (!value?.background || value.opacity === undefined) return value?.background;
  return rgba(value.background,value.opacity/100);
}

function declarations(value) {
  return [
    value.color && 'color:'+value.color+'!important',
    value.background && 'background-color:'+fieldBackground(value)+'!important',
    value.borderColor && 'border-color:'+value.borderColor+'!important',
    value.radius !== undefined && 'border-radius:'+value.radius+'px!important',
  ].filter(Boolean).join(';');
}
const rule = (selector,css)=>css ? selector+'{'+css+'}' : '';

export function multilineCss(root,value){
  if(!value)return '';
  const field=root+' textarea'+SHARED_NATIVE_FIELD;
  return rule(field,[declarations(value),metricCss(value)].filter(Boolean).join(';'))+
    rule(field+':focus',value.focusColor && 'border-color:'+value.focusColor+'!important');
}

export function sharedFieldsCss(scope,value,owner=SHARED_FIELD_ROOT) {
  if (!value) return '';
  const root = scope+' '+owner;
  const fields = root+' '+SHARED_NATIVE_FIELD;
  const container = root+' '+select2;
  const selection = root+' '+SHARED_SELECT2_FIELD;
  const search = selection+' '+searchField;
  return [
    rule([fields,selection,search].join(','),declarations(value)),
    rule([fields,selection].join(','),metricCss(value)),
    rule(selection+' '+retainedText,metricCss({fontSize:value.fontSize})),
    rule(selection+' '+retainedText,value.color && 'color:'+value.color+'!important'),
    rule([fields+':focus',container+':focus-within'+select2Selection,selection+'[aria-expanded="true"]',search+':focus'].join(','),
      value.focusColor && 'border-color:'+value.focusColor+'!important'),
  ].join('');
}

export function select2PortalCss(portal,value) {
  const dropdown = portal+' > .select2-dropdown';
  return [
    rule(dropdown,metricCss({fontSize:value.fontSize})),
    rule(dropdown+','+dropdown+' '+searchField,declarations(value)),
    rule(dropdown+' .select2-results__option:not('+nativeOptionState+')',
      value.color && 'color:'+value.color+'!important'),
    rule(dropdown+' '+searchField+':focus',value.focusColor && 'border-color:'+value.focusColor+'!important'),
  ].join('');
}
