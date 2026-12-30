import {metrics,metricCss} from './control-metrics.mjs';
import {rgba,resolveSendMaterial} from './glass-material.mjs';
import {RECENT_CHAT_CARD} from './shared-panel.mjs';
import {TAVERN_DRAWERS,TAVERN_PAGES,TAVERN_PLAIN_POPUP} from './tavern-page-roots.mjs';

export const SHARED_BUTTON_NUMBERS = Object.freeze({...metrics,minWidth:[0,240],opacity:[0,100],hoverOpacity:[0,100]});
const fields = ['color','background','borderColor','hover',...Object.keys(SHARED_BUTTON_NUMBERS)];
export const EXTRA_PAGE_BUTTONS = '.right_menu_button,.jg-button,.bg_tab_button,:where(#right-nav-panel) .tag.actionable[role=button]';
const buttons = ':is(button,.menu_button,'+EXTRA_PAGE_BUTTONS+',input[type=button],input[type=submit]):not(.select2-results__option)';
const dangerous = ':is(.red_button,.redWarningBG,.warning,.danger,.btn-danger,.delete_entry_button,.deleteChat,.delete_alternate_greeting,.userDelete,.fa-trash,.fa-trash-can,.fa-trash-alt,.fa-skull,[data-preset-manager-delete],[data-action="remove"],[data-action="delete"],[data-action^="delete-"],#delete_oai_preset,#ui-preset-delete-button,#rm_group_delete)';
const disabled = ':is(:disabled,[disabled],.disabled,[aria-disabled=true])';
const usable = ':not('+dangerous+','+dangerous+' *,'+disabled+','+disabled+' *):not(:has('+dangerous+'))';
export const usableButtonSuffix=usable;
export const SHARED_BUTTON_TARGET = buttons+usable;
export const DELETE_THEME_BUTTON = '#ui-preset-delete-button';
// Explicit native delete actions only: a warning color or a decorative trash glyph is not enough.
export const SHARED_DELETE_TARGET = ':is('+[
  DELETE_THEME_BUTTON,'#delete_oai_preset','#regex_preset_delete','#persona_delete_button','#openai_logit_bias_delete_preset','#delete_proxy','[data-preset-manager-delete]',
  '#world_popup_delete','.delete_entry_button','#rm_group_delete','#bulkDeleteButton',
  '.jg-delete[data-action="delete"]','.jg-button[data-action="delete-folder"]','.mes_edit_delete',
].join(',')+'):not('+disabled+','+disabled+' *)';
const deleteRoots = ':is('+[...TAVERN_DRAWERS,'#chat'].join(',')+')';
const selected = ':is(.active,.toggled,.toggleEnabled,[aria-pressed=true],[aria-selected=true],label.menu_button:has(> input[type=checkbox]:checked))';
const popupButton = ':is(.popup-button-cancel,.popup-button-close,.popup-button-ok,.popup-button-custom)';

export function normalizeSharedButtons(value,shared=false) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || Object.keys(value).some(key=>!fields.includes(key) && !(shared && key==='toolIcons')))
    throw Error('共用按钮样式无效。');
  const result = {};
  if (shared && value.toolIcons !== undefined) {
    if (value.toolIcons !== 'outline') throw Error('页面工具图标样式无效。');
    result.toolIcons = value.toolIcons;
  }
  for (const key of fields) {
    const raw = value[key];
    if (raw === undefined) continue;
    if (Object.hasOwn(SHARED_BUTTON_NUMBERS,key)) {
      const [min,max] = SHARED_BUTTON_NUMBERS[key];
      if (!Number.isInteger(raw) || raw < min || raw > max) throw Error('请输入 '+min+'–'+max+' 的整数。');
      result[key] = raw;
    } else {
      const hex = typeof raw === 'string' && raw.trim();
      if (!hex || !/^#[\da-f]{6}$/iu.test(hex)) throw Error('请输入完整的 6 位颜色代码。');
      result[key] = hex.toLowerCase();
    }
  }
  return result;
}

const actions=RECENT_CHAT_CARD+' .chatActions > button';
export const RECENT_BUTTON=actions+':is(.pinChat,.renameChat,.editChat):not('+disabled+','+disabled+' *)';
export const RECENT_DELETE=actions+'.deleteChat:not('+disabled+','+disabled+' *)';

export function recentButtonsCss(scope,values) {
  const buttons=values.sharedButtons?.recent??values.sharedButtons;
  const removal=values.sharedDeleteButtons;
  const regular=scope+' '+RECENT_BUTTON,trash=scope+' '+RECENT_DELETE;
  const glass=resolveSendMaterial(values.homeRecentMaterial,values.sharedGlass);
  const css=[];
  // A glass list should not acquire opaque native button tiles. Leave the
  // native active/hover cues and paper defaults in place unless customised.
  if(glass && !['paper','none'].includes(glass.type) && !buttons?.background)
    css.push([regular,trash].map(target=>target+':not('+selected+',:hover)').join(',')+'{background-color:transparent}');
  if(buttons)css.push(buttonStyles([regular,trash],buttons));
  if(removal)css.push(buttonStyles([trash],removal));
  return css.filter(Boolean).join('\n');
}

export function sharedButtonsCss(scope,value,owner) {
  if (!value || owner && owner !== TAVERN_PLAIN_POPUP && !TAVERN_DRAWERS.includes(owner)) return '';
  const roots = owner === TAVERN_PLAIN_POPUP ? [] : owner ? [owner] : TAVERN_DRAWERS;
  const targets = roots.map(root=>scope+' '+root+' '+SHARED_BUTTON_TARGET);
  if (!owner || owner === TAVERN_PLAIN_POPUP) targets.push(scope+' '+TAVERN_PLAIN_POPUP+' '+popupButton+usable);
  return buttonStyles(targets,value);
}

export function deleteButtonsCss(scope,shared,themeButton) {
  const separate = themeButton?.mode === 'custom';
  const common = shared ? buttonStyles([
    scope+' '+deleteRoots+' '+SHARED_DELETE_TARGET+(separate ? ':not('+DELETE_THEME_BUTTON+')' : ''),
  ],shared) : '';
  const local = separate && themeButton.values ? buttonStyles([
    scope+' '+TAVERN_PAGES.settings.root+' '+DELETE_THEME_BUTTON+':not('+disabled+')',
  ],themeButton.inherit?{...shared,...themeButton.values}:themeButton.values) : '';
  return [common,local].filter(Boolean).join('\n');
}

function buttonStyles(targets,value) {
  const rule = (state,declarations)=>targets.map(target=>target+state).join(',')+'{'+declarations+'}';
  const {color,borderColor,radius,background,opacity,hover,hoverOpacity} = value;
  const common = [metricCss(value),
    color && 'color:'+color+'!important',
    borderColor && 'border-color:'+borderColor+'!important',
    radius !== undefined && 'border-radius:'+radius+'px!important',
  ].filter(Boolean).join(';');
  const paint = (hex,alpha)=>'background-color:'+rgba(hex,(alpha ?? 100)/100)+'!important';
  const css = [];
  if (common) css.push(rule('',common));
  if (background) {
    const normal = ':not('+selected+')', fill = paint(background,opacity);
    css.push('@media (hover:hover){'+rule(normal+':not(:hover)',fill)+'}', '@media (hover:none){'+rule(normal,fill)+'}');
  }
  if (hover) {
    const fill = paint(hover,hoverOpacity)+(value.hoverInk ? ';color:'+value.hoverInk+'!important' : '');
    css.push(rule(selected,fill), '@media (hover:hover){'+rule(':hover',fill)+'}');
  }
  return css.join('\n');
}
