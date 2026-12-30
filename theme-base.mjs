import {TAVERN_PLAIN_POPUP} from './tavern-page-roots.mjs';
import {usableButtonSuffix} from './shared-buttons.mjs';
// One palette supplies both the live canvas and native SillyTavern theme fields.
const tokens=[
 ['main_text_color','Body','48,53,65','220,220,210'],
 ['italics_text_color','Em','96,102,119','145,145,145'],
 ['underline_text_color','Underline','40,111,104','188,231,207'],
 ['quote_text_color','Quote','153,73,32','225,138,36'],
 ['blur_tint_color','BlurTint','246,247,250','23,23,23'],
 ['chat_tint_color','ChatTint','255,255,255','23,23,23'],
 ['user_mes_blur_tint_color','UserMesBlurTint','238,242,249','30,30,30,.9'],
 ['bot_mes_blur_tint_color','BotMesBlurTint','250,250,251','30,30,30,.9'],
 ['shadow_color','Shadow','0,0,0,0','0,0,0'],
 ['border_color','Border','58,70,95,.21','0,0,0,.5']
];
// Old projects omit width. Preserve their effective value on the first tone edit.
export const textShadowWidth=values=>values.sharedText?.shadowWidth ?? (values.baseTone==='light'?0:2);
export function tonePatch(values,baseTone){
 const patch={baseTone};
 if(values.baseTone!==baseTone && values.sharedText?.shadowWidth===undefined)
  patch.sharedText={...values.sharedText,shadowWidth:textShadowWidth(values)};
 return patch;
}
export function nativeColors(tone,width){
 if(!tone && width===undefined)return {};
 const result={shadow_width:width??(tone==='light'?0:2)};
 if(tone)for(const [field,,light,dark] of tokens){
  const rgb=(tone==='light'?light:dark).split(',');
  result[field]='rgba('+rgb.slice(0,3).join(',')+','+(rgb[3]??1)+')';
 }
 if(width!==undefined)result.shadow_color=width?'rgba(0,0,0,1)':'rgba(0,0,0,0)';
 return result;
}
export function baseCss(scope,tone,width){
 if(!tone && width===undefined)return '';
 const colors=nativeColors(tone,width);
 const vars=tokens.filter(([field])=>field in colors).map(([field,key])=>'--SmartTheme'+key+'Color:'+colors[field]+'!important');
 const light=tone==='light';
 if(tone)tokens[0][light?2:3].split(',').forEach((n,i)=>vars.push('--SmartThemeCheckboxBgColor'+'RGB'[i]+':'+n+'!important'));
 vars.push('--shadowWidth:'+colors.shadow_width+'!important');
 if(light)vars.push('--grey30:rgb(232,235,242)','--grey30a:rgba(65,75,98,.09)','--black30a:rgba(47,62,92,.055)','--black50a:rgba(47,62,92,.16)','--black70a:rgba(47,62,92,.28)','--interactable-outline-color:#47689a','--interactable-outline-color-faint:#b1bfd2');
 const contrast=light?scope+' #completion_prompt_manager{--white30a:rgba(48,53,65,.65);--white50a:rgba(48,53,65,.8);color:var(--SmartThemeBodyColor);text-shadow:none}':'';
 // Native :root variables outrank html on export. Keep the light header stops
 // local to the heading so artwork and other native surfaces retain their colors.
 const headers=light?scope+' :where(#top-settings-holder .standoutHeader,#user-settings-block h4,:is(#extensions_settings,#extensions_settings2) .inline-drawer-toggle.inline-drawer-header){--black70a:rgba(47,62,92,.12);--grey30a:rgba(65,75,98,.06);filter:none!important}':'';
 // Keep the native crimson action legible on light surfaces. Explicit button styles win.
 const action=scope+' '+TAVERN_PLAIN_POPUP+' .popup-button-ok'+usableButtonSuffix;
 const popup=light?action+'{background-color:#f2e4e6;color:#682f3e;text-shadow:none}'+action+':hover{background-color:#ebd5da}':'';
 return scope+'{'+vars.join(';')+'}'+contrast+headers+popup;
}
