import {PAGE_TITLE_SUBTITLE_SELECTORS} from '../../../page-title-subtitle.mjs';
import {compactNativeTitleCss,nativeTitleRows} from '../../../page-title-flow.mjs';
import {esc,rule} from '../core/regions/shared.mjs';

/**
 * Draw on the original localized title leaf. The host still selects the API
 * and provider panels, and owns every adjacent control.
 */
export function nativePageTitleCss(page,root,v,ctx){
 const targets=PAGE_TITLE_SUBTITLE_SELECTORS[page],out=[];
 const {titleStyle, titleSubtitle, titleDecoration}=v;
 if(page==='connection')out.push(rule(root+':has(#connection_profiles) #title_api',{display:'none'}));
 if(v.titleFlow==='compact')out.push(compactNativeTitleCss(root,page));
 else out.push(legacyNativeTitleRowsCss(root,page));
 for(const [key,target] of Object.entries(targets)){
  const selector=(page==='connection'&&key==='api'?root+':not(:has(#connection_profiles))':root)+' '+target;
  let typography={'font-size':'24px','line-height':1.35,'letter-spacing':'1px'};
  if(titleStyle){
   const field=`pageHeaders.${page}.titleStyle.fontLink.url`;
   const family=ctx.fontFamily(field);
   const font=titleStyle.font==='auto'?(family?esc(family):'inherit'):ctx.family(field,titleStyle.font);
   typography={...typography,'font-family':font,'font-size':v.titleSize+'px',
    'font-weight':v.titleWeight,color:v.titleColor,'line-height':titleStyle.lineHeight,'letter-spacing':titleStyle.letterSpacing+'px'};
  }
  const text=titleSubtitle?.texts[key];
  if(text?.trim()&&target.includes('> span'))Object.assign(typography,{display:'inline-block','vertical-align':'top'});
  out.push(rule(selector,typography));
  if(titleDecoration){
   const {shape,color,size,x,y}=titleDecoration;
   out.push(rule(selector+'::before',{content:'""',display:'inline-block',width:size+'px',height:shape==='line'?'2px':size+'px',
    'margin-right':'8px',background:color,'vertical-align':'middle',transform:`translate(${x}px,${y}px)`,
    'pointer-events':'none',...(shape==='dot'?{'border-radius':'50%'}:{})}));
  }
  if(text?.trim()){
   const style=titleSubtitle.style;
   out.push(rule(selector+'::after',{content:esc(text),display:'block','margin-top':'3px',
    'font-family':ctx.family(`pageHeaders.${page}.titleSubtitle.style.fontLink.url`,style.font),
    'font-size':style.size+'px','font-weight':style.weight==='auto'?'inherit':style.weight,
    color:style.color,'line-height':style.lineHeight,'letter-spacing':style.letterSpacing+'px',
    'white-space':'pre-wrap','overflow-wrap':'anywhere','pointer-events':'none'}));
  }
 }
 return out.join('\n');
}

function legacyNativeTitleRowsCss(root,page){
 const out=[],rows=nativeTitleRows(root,page),row=rows.join(','),rowEach=suffix=>rows.map(selector=>selector+suffix).join(',');
 const fullWidthHeadings=page==='worldbook'?' > :is(strong,.flex1):not(h3)':' > :is(h3,strong,.flex1)';
 out.push(rule(row,{
  position:'relative','box-sizing':'border-box',display:'flex','flex-wrap':'wrap','align-items':'center',
  'justify-content':'flex-end','min-height':page==='connection'||page==='worldbook'?'61px':'87px',
  padding:'9px 10px',margin:'0 0 8px',gap:'5px',border:0,
  'border-bottom':'1px solid var(--SmartThemeBorderColor,rgba(0,0,0,.15))','border-radius':0,
 }));
 out.push(
  rule(rowEach(fullWidthHeadings),{flex:'0 0 100%',width:'100%','min-width':0,margin:0,padding:0}),
  rule(rowEach(' > :is(.flex-container:not(.flex1),[data-cc-null])'),{'margin-left':'auto','max-width':'100%','flex-wrap':'wrap','justify-content':'flex-end'}),
  rule(rowEach(' .menu_button'),{width:'max-content','flex-shrink':0,'white-space':'nowrap'}),
 );
 if(page==='worldbook')out.push(rule(row+' > h3',{flex:'1 1 auto',width:'auto','min-width':0,margin:0,padding:0}));
 if(page==='backgrounds')out.push(
  rule(row,{display:'grid','grid-template-columns':'minmax(0,1fr) repeat(3,auto)','min-height':0,gap:'8px 6px'}),
  rule(row+' > h3',{'grid-column':'1 / -1'}),rule(row+' > .expander',{display:'none'}),
  rule(row+' > #background_fitting',{'min-width':0,width:'100%',margin:0}),
  rule(row+' > :is(#auto_background,#bg_add_folder_button,#add_background_button_top)',{'min-width':'32px','min-height':'32px',margin:0,'justify-self':'end'}),
 );
 return out.join('\n');
}
