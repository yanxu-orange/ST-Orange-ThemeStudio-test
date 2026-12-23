import {FONT_LIBRARY,fontFamily} from './font-library.mjs';
import {preservePresetFeedback} from './preset-feedback.mjs';

const label = name=>'span[data-i18n="'+name+'"]';
const heading = (root,tag,name)=>[root+' '+tag+':has(> '+label(name)+')',' > '+label(name)];
const drawerHeading = (root,name)=>[root+' .inline-drawer-header:has(> b > '+label(name)+')',' > b > '+label(name)];
const foldLabel = (root,name)=>[root+' .inline-drawer-header:has(> b[data-i18n="'+name+'"])',' > b[data-i18n="'+name+'"]'];
const presetPromptSettings = '#left-nav-panel #openai_settings';
const nativePresets = ['#kobold_api-presets','#novel_api-presets','#openai_api-presets > div','#textgenerationwebui_api-presets'];
const extensionHost = '#rm_extensions_block :is(#extensions_settings,#extensions_settings2) > .extension_container';
const extensionTitleRows = [' > .inline-drawer > .inline-drawer-header',' > :not(.inline-drawer) > .inline-drawer > .inline-drawer-header'];
const titleControls = 'a,button,input,label,select,textarea,summary,[role=button],[contenteditable=true],.fa,.fa-solid,.fa-regular,.fa-brands,.notes-link,.menu_button,.inline-drawer-icon,.drag-grabber';
const notControl = ':not(:is('+titleControls+'))';
const extensionText = [' > b',' > b > span[data-i18n]',' > div > b',' > strong[data-i18n="Quick Reply"]'].map(part=>part+notControl);
const baiTitle = ['#left-nav-panel #completion_prompt_manager :is(.bai-bai-preset-group,.bai-bai-preset-global-library)'+preservePresetFeedback+' > .bai-bai-preset-group-header',
  ' > .bai-bai-preset-group-title > .bai-bai-preset-group-title-content > strong'];

// Each entry keeps the native title frame and the exact text it owns together.
export const PAGE_TITLES = Object.freeze({
  presets:[
    ...nativePresets.map(root=>['#left-nav-panel '+root+' > .standoutHeader',' > strong > span[data-i18n]']),
    baiTitle,
    ...['Quick Prompts Edit','Utility Prompts'].map(name=>foldLabel('#left-nav-panel #range_block_openai',name)),
    foldLabel(presetPromptSettings,'View / Edit bias preset'),
    ...['Character Names Behavior','Continue Postfix'].map(name=>[
      presetPromptSettings+' .inline-drawer-header:has(> div > b[data-i18n="'+name+'"])',' > div > b[data-i18n="'+name+'"]',
    ]),
  ],
  connection:[
    ['#rm_api_block > #title_api'],
    heading('#rm_api_block','h3','Connection Profile'),
    ['#rm_api_block h4[data-i18n="Chat Completion Source"]'],
    ['#rm_api_block #openai_api > .inline-drawer > .inline-drawer-header:has(> b[data-i18n="Reverse Proxy"])',' > b[data-i18n="Reverse Proxy"]'],
    ['#rm_api_block #model_sorting_form > .inline-drawer > .inline-drawer-header:has(> b[data-i18n="Model Sorting"])',' > b[data-i18n="Model Sorting"]'],
  ],
  formatting:[
    heading('#AdvancedFormatting','h3','Advanced Formatting'),
    ['#AdvancedFormatting h4.standoutHeader:has(> div > '+label('Context Template')+')',' > div > '+label('Context Template')],
    heading('#AdvancedFormatting','h4.standoutHeader','Context Formatting'),
    ['#AdvancedFormatting #InstructSettingsColumn > h4.standoutHeader',' > div > '+label('Instruct Template')],
    ['#AdvancedFormatting #InstructSequencesColumn > h4.standoutHeader',' > b > '+label('Instruct Sequences')],
    ['#AdvancedFormatting #SystemPromptColumn > h4.standoutHeader:has(> div > '+label('System Prompt')+')',' > div > '+label('System Prompt')],
    ...['Custom Stopping Strings','Tokenizer','Reasoning'].map(name=>heading('#AdvancedFormatting #SystemPromptColumn','h4.standoutHeader',name)),
    ['#AdvancedFormatting h4.standoutHeader[data-i18n="Miscellaneous"]'],
  ],
  worldbook:[
    heading('#WorldInfo','h3','Worlds/Lorebooks'),
    ['#WorldInfo #wiTopBlock #WIMultiSelector > .range-block-title',' > span > small[data-i18n="Active World(s) for all chats"]'],
    ['#WorldInfo #wiTopBlock .range-block-title:has(> small[data-i18n="Global World Info/Lorebook activation settings"])',
      ' > small[data-i18n="Global World Info/Lorebook activation settings"]'],
  ],
  settings:[
    heading('#user-settings-block','h3','User Settings'),
    heading('#user-settings-block','h4.title_restorable','UI Theme'),
    heading('#user-settings-block','h4','Miscellaneous'),
    heading('#user-settings-block #CustomCSS-block','h4.title_restorable','Custom CSS'),
    ['#user-settings-block #UI-Customization [name="CharacterHandlingToggles"] > h4[data-i18n="Character Handling"]'],
    ['#user-settings-block #power-user-options-block [name="ChatMessageHandlingToggles"] > h4[data-i18n="Chat/Message Handling"]'],
    ['#user-settings-block h4[data-i18n="STscript Settings"]'],
    ...['Theme Colors','Auto-swipe','Auto-Continue','AutoComplete Settings'].map(name=>drawerHeading('#user-settings-block',name)),
  ],
  backgrounds:[heading('#Backgrounds #bg-header-fixed','h3','Backgrounds')],
  extensions:[
    ['#rm_extensions_block .extensions_block > div > h3[data-i18n="Extensions"]'],
    ...extensionTitleRows.flatMap(row=>extensionText.map(text=>[extensionHost+row+':has('+text+')',text+':not(:has('+titleControls+'))'])),
  ],
  personas:[
    heading('#PersonaManagement','h3','Persona Management'),
    heading('#PersonaManagement','h4','Persona Description'),
    ...['Current Persona','Global Settings','Connections'].map(name=>['#PersonaManagement h4[data-i18n="'+name+'"]']),
  ],
  characters:[
    ['#right-nav-panel #spoiler_free_desc > .inline-drawer-header',' > #creators_notes_div > '+label("Creator's Notes")],
    ['#right-nav-panel #groupControlsToggle',' > span > '+label('Group Controls')],
    ['#right-nav-panel #groupCurrentMemberListToggle',' > '+label('Current Members')],
    ['#right-nav-panel #groupAddMemberListToggle',' > '+label('Add Members')],
  ],
});

const pages = Object.values(PAGE_TITLES).flat();
const textSelector = ([box,text=''])=>box+text;
export const PAGE_TITLE_TEXT = pages.map(textSelector).join(',');
export const pageTitleTextSelector = page=>PAGE_TITLES[page]?.map(textSelector).join(',') ?? '';
export const SHARED_TITLE_NUMBERS = Object.freeze({size:[12,32],radius:[0,32]});
export const SHARED_TITLE_WEIGHTS = Object.freeze([100,200,300,400,500,600,700,800,900]);
const fields = ['font','size','weight','color','radius','background','flatBackground'];
// Native gradients sit on the frame, sometimes outside the editable label.
// Keep specificity low so an explicit fold layout can still draw its own fill.
const nativeGradientFrames = {
  presets:nativePresets.map(root=>'#left-nav-panel '+root+' > .standoutHeader'),
  formatting:['#AdvancedFormatting h4.standoutHeader'],
  settings:['#user-settings-block h4'],
  worldbook:['#WorldInfo #wiTopBlock .standoutHeader'],
  extensions:['#rm_extensions_block :is(#extensions_settings,#extensions_settings2) .inline-drawer-toggle.inline-drawer-header'],
  personas:['#PersonaManagement h4.standoutHeader'],
  characters:['#right-nav-panel #spoiler_free_desc > .standoutHeader'],
};

export function normalizeSharedTitles(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || Object.keys(value).some(key=>!fields.includes(key)))
    throw Error('共用标题设置无效。');
  const result = {};
  for (const key of fields) {
    const raw = value[key];
    if (raw === undefined) continue;
    if (key === 'font') {
      if (typeof raw !== 'string'||!Object.hasOwn(FONT_LIBRARY,raw)) throw Error('标题字体无效。');
      result.font=raw;
    } else if (key === 'flatBackground') {
      if (raw !== true) throw Error('标题底色设置无效。');
      result.flatBackground = true;
    } else if (Object.hasOwn(SHARED_TITLE_NUMBERS,key)) {
      const [min,max] = SHARED_TITLE_NUMBERS[key];
      if (!Number.isInteger(raw) || raw < min || raw > max) throw Error('请输入 '+min+'–'+max+' px 的整数。');
      result[key] = raw;
    } else if (key === 'weight') {
      if (!SHARED_TITLE_WEIGHTS.includes(raw)) throw Error('字重设置无效。');
      result[key] = raw;
    } else {
      const hex = typeof raw === 'string' && raw.trim();
      if (!hex || !/^#[\da-f]{6}$/iu.test(hex)) throw Error('请输入完整的 6 位颜色代码。');
      result[key] = hex.toLowerCase();
    }
  }
  return result;
}

export function sharedTitlesCss(scope,value,page) {
  if (!value) return '';
  const {size,weight,color,radius,background} = value;
  const targets = page ? PAGE_TITLES[page] ?? [] : pages;
  const declarations = [
    value.font && 'font-family:"'+fontFamily(value.font)+'",var(--mainFontFamily,sans-serif)!important',
    size !== undefined && 'font-size:calc('+size+'px * var(--fontScale, 1))!important',
    weight !== undefined && 'font-weight:'+weight+'!important',
    color && 'color:'+color+'!important',
  ].filter(Boolean).join(';');
  const frame = [
    radius !== undefined && 'border-radius:'+radius+'px!important',
    background && 'background-color:'+background+'!important',
  ].filter(Boolean).join(';');
  const rule = (selectors,style)=>style && selectors.length
    ? [...new Set(selectors)].map(selector=>scope+' '+selector).join(',')+'{'+style+'}' : '';
  const frames=page ? nativeGradientFrames[page] ?? [] : Object.values(nativeGradientFrames).flat();
  const flat = background && frames.length
    ? rule([':where('+frames.join(',')+')'],'background-image:none!important;background-color:'+background+'!important;filter:none!important') : '';
  return rule(targets.map(textSelector),declarations)+rule(targets.map(([box])=>box),frame)+flat;
}

export function titleTextAt(document,event) {
  const title = event.target.closest?.(PAGE_TITLE_TEXT);
  if (!title || event.target.closest(titleControls)) return null;
  if (document.getSelection?.()?.toString()) return null;
  const range = document.createRange();
  // BaiBai may put matching characters of a group name in an inline highlight.
  const parts = title.matches(textSelector(baiTitle)) && event.target !== title ? event.target.childNodes : title.childNodes;
  for (const node of parts) {
    if (node.nodeType !== 3 || !node.textContent.trim()) continue;
    range.selectNodeContents(node);
    for (const rect of range.getClientRects()) {
      if (event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom)
        return title;
    }
  }
  return null;
}
