import {FONT_LIBRARY,fontFamily,fontFaceCss,isFontId,isExternalFontId,normalizeFontDescriptor} from './font-library.mjs';

// A material can originate in an older editor or another work. Only accept
// known style values; never merge arbitrary stored keys into a work layer.
export function captionStyleOverrides(style){
 const out={};
 if(!style||typeof style!=='object')return out;
 if(style.fontSource==='library'&&isFontId(style.font))Object.assign(out,{fontSource:'library',font:style.font});
 if(['inherit','mono'].includes(style.fontSource))out.fontSource=style.fontSource;
 for(const [key,min,max,step] of [
  ['weight',100,900,100],['padX',0,100,1],['padY',0,100,1],['letterSpacing',-2,20,.1],
  ['scaleX',.5,2,.001],['size',8,200,1],['radius',0,200,1],['borderWidth',1,20,1]
 ]){
  const n=style[key];
  if(Number.isFinite(n)&&n>=min&&n<=max&&Math.abs(n/step-Math.round(n/step))<1e-7)out[key]=n;
 }
 return out;
}

const externalKeys=style=>[...new Set([style?.font,style?.titleFont].filter(isExternalFontId))];
function availableLinks(ids,refs){
 const fonts={};
 for(const id of ids)if(refs?.[id])fonts[id]=normalizeFontDescriptor(refs[id]);
 return fonts;
}
const fontKind=(s)=>s.fontSource==='mono'?'mono':s.font==='source-han-serif-cn'?'serif':'sans';

export function captionDraft(source){
 const style=source?.captionStyle;
 const {font,fontSource,weight,padX,padY,letterSpacing,size,radius,borderWidth,scaleX}=captionStyleOverrides(style);
 return {
  ...fontSource&&{font:font||fontSource},...size&&{size},
  ...isFontId(style?.titleFont)&&{titleFont:style.titleFont},
  ...Number.isFinite(source?.titleSize)&&{titleSize:Math.min(200,Math.max(8,source.titleSize))},
  ...radius!=null&&{boxRadius:radius},...borderWidth&&{boxBorderWidth:borderWidth},
  captionWeight:weight??(source?.weight==='bold'?700:400),
  padX:padX??source?.boxPadding??0,padY:padY??source?.boxPadding??0,
  letterSpacing:letterSpacing??0,scaleX:scaleX??1,
  keepFontLinks:externalKeys(style).some(id=>!!style?.fontRefs?.[id])
 };
}

// Keep a status-compatible approximation alongside precise theme properties.
export function saveCaptionStyle(draft,base,refs){
 const {font,titleFont,captionWeight,padX,padY,letterSpacing,size,boxRadius,boxBorderWidth,scaleX}=draft;
 const style=captionStyleOverrides({fontSource:isFontId(font)?'library':font,font,
  weight:captionWeight,padX,padY,letterSpacing,size,radius:boxRadius,borderWidth:boxBorderWidth,scaleX});
 if(isFontId(titleFont)&&draft.boxLabel)style.titleFont=titleFont;
 const ids=externalKeys(style);
 if(draft.keepFontLinks&&ids.length){
  style.fontRefs=availableLinks(ids,refs);
  if(ids.some(id=>!style.fontRefs[id]))throw Error('缺少字体链接，请先在原作品中重新选用字体。');
 }
 return {...base,captionStyle:style,...isFontId(font)&&{font:fontKind(draft)},
  ...draft.boxLabel&&Number.isFinite(draft.titleSize)&&{titleSize:Math.min(200,Math.max(8,draft.titleSize))},
  boxPadding:Math.min(48,padX??base.boxPadding??0),weight:captionWeight>=600?'bold':'normal'};
}

export function prepareCaptionFonts(asset,current){
 const absent=externalKeys(asset.captionStyle).filter(id=>!current?.[id]&&!asset.captionStyle.fontRefs?.[id]);
 if(!absent.length)return asset;
 const captionStyle={...asset.captionStyle};
 const copy={...asset,captionStyle,notice:[asset.notice,'未附字体链接，将沿用当前作品字体'].filter(Boolean).join('。')};
 if(absent.includes(captionStyle.font)){
  delete captionStyle.font;captionStyle.fontSource='inherit';delete copy.font;
 }
 if(absent.includes(captionStyle.titleFont)){
  delete captionStyle.titleFont;delete copy.titleFont;
 }
 return copy;
}

export function captionFontRefs(asset,current,confirmLinks){
 const style=asset.captionStyle,missing=externalKeys(style).filter(id=>!current?.[id]);
 if(!missing.length)return;
 const extra=availableLinks(missing,style.fontRefs);
 if(missing.some(id=>!extra[id]))throw Error('此素材未附外链字体，请在原作品的文字工作台勾选「保存字体链接」后重新保存。');
 const urls=Object.values(extra).flatMap(font=>font.faces.map(face=>face.url)).join('\n');
 if(!confirmLinks('添加后会加载以下外链字体，导出时也会包含链接。\n'+urls))throw Error('已取消添加。');
 return {...current,...extra};
}

export function captionSample(entry){
 const sample=entry.content?.short||entry.content?.long;
 return String((entry.field&&!entry.sharedAuthoredRule?sample:null)||entry.text||sample||'');
}
function captionTools(refs){
 const fonts=Object.entries(FONT_LIBRARY).map(([id,entry])=>[id,entry.label]);
 return {
  restore:captionDraft,sample:captionSample,
  faces(s){return [['inherit','沿用原字体'],['mono','等宽'],...fonts,
   ...externalKeys(s).map(id=>[id,refs?.[id]?.name||'外链字体'])]},
  hasLink(s){return externalKeys(s).length>0},
  save(s,base,old){
   const links={...old?.captionStyle?.fontRefs,...refs};
   if(s.studioFont){
    const {id,name,url,weight}=s.studioFont;
    links[id]={name,faces:[{url,weight}]};
   }
   return saveCaptionStyle(s,base,links);
  },
  preview(view,s){
   const el=view.querySelector('.ss-textbox');
   if(!el)return;
   Object.assign(el.style,{fontSize:s.size+'px',fontWeight:s.captionWeight,letterSpacing:s.letterSpacing+'px',
    borderRadius:s.boxRadius+'px',padding:s.padY+'px '+s.padX+'px'});
   if(Object.hasOwn(FONT_LIBRARY,s.font))el.style.fontFamily='"'+fontFamily(s.font)+'"';
   if(s.boxLabel){
    const title=view.ownerDocument.createElement('span');
    title.textContent=s.boxLabel;
    Object.assign(title.style,{marginRight:(s.titleGap||0)+'px',fontSize:(s.titleSize||s.size)+'px',color:s.titleColor||s.color});
    if(Object.hasOwn(FONT_LIBRARY,s.titleFont))title.style.fontFamily='"'+fontFamily(s.titleFont)+'"';
    if(s.titleFont==='mono')title.style.fontFamily='monospace';
    (el.querySelector('.ss-paragraph')||el).prepend(title);
   }
   if(!view.ownerDocument.getElementById('captionFaces')){
    const sheet=view.ownerDocument.createElement('style');
    sheet.id='captionFaces';sheet.textContent=fontFaceCss(...Object.keys(FONT_LIBRARY));view.ownerDocument.head.append(sheet);
   }
  }
 };
}

// Only pass the selected caption's display fields. Never send the work or its layer id.
export function captionMaterial(s){
 const text=s?.content??s?.text;
 if(!text)return null;
 const mark=s.scriptMarkup,title=s.inlineTitle;
 const captionStyle=captionStyleOverrides({...s,fontSource:s.fontSource??'inherit',padX:s.padX??0,padY:s.padY??0});
 if(isFontId(title?.font))captionStyle.titleFont=title.font;
 return {
  name:text.trim().slice(0,24)||'新文字素材',text,
  font:fontKind(s),captionStyle,paragraphGap:s.paragraphGap,
  ...(title?{boxLabel:title.text,titleSize:title.size,titleFont:fontKind(title),titleColor:title.color,
    titleLayout:'inline',titleGap:title.gap??0}:{}),
  size:s.size,color:s.color,weight:s.weight>=600?'bold':'normal',italic:s.slant==='italic',
  align:s.align,lineHeight:s.lineHeight,firstIndent:s.firstIndent,
  underline:!!s.underline&&s.underline!=='none',underlineStyle:s.underline,
  underlineThick:s.underlineWeight==='thick',underlineColor:s.underlineInk==='custom'?s.underlineColor:undefined,
  boxFill:s.fillMode==='solid',boxBg:s.fillColor,boxPadding:s.padX??s.padY,boxRadius:s.radius??0,
  boxBorder:!!s.borderStyle&&s.borderStyle!=='none',boxBorderColor:s.borderColor,
  boxBorderStyle:s.borderStyle,boxBorderWidth:s.borderWidth,boxEdges:s.boxEdges,
  ...(mark?.source===text?{scriptSource:text,scriptRuns:mark.ranges}:{})
 };
}
export function addTextStudio(trigger,selected,fontRefs,capture){
 const doc=trigger.ownerDocument;
 const button=doc.createElement('button');
 button.type='button';button.textContent='文字工作台';button.dataset.themeTextStudio='';
 const add=trigger.previousElementSibling;
 const row=doc.createElement('div');row.dataset.captionActions='';
 add.before(row);row.append(add,trigger,button);
 button.onclick=()=>{
  const active=capture();
  openHostedStudio(button,'text',selected(),fontRefs?.(),saved=>{
   if(!active()||!trigger.isConnected||saved?.scope==='status')return;
   if(saved||button.returnToPicker){
    trigger.savedCaptionId=saved?.id;
    trigger.click();
   }
  });
 };
}

export function openHostedStudio(button,kind,source,refs,onReturn){
  const doc=button.ownerDocument,component=kind==='component';
  const title=component?'组件工作台':'文字工作台';
  const guard=component?'canCloseComponentStudio':'canCloseCaption';
  const dialog=doc.createElement('dialog');
  dialog.setAttribute('aria-label',title);
  dialog.style.cssText='width:min(1320px,100vw);height:min(940px,100dvh);max-width:100vw;max-height:100dvh;padding:0;border:0;background:var(--wb-surface,white);color:var(--wb-ink,#252544);display:flex;flex-direction:column';
  const head=doc.createElement('div'),label=doc.createElement('span'),close=doc.createElement('button');
  head.style.cssText='display:flex;align-items:center;justify-content:space-between;padding:5px 12px;gap:8px;font-size:14px';
  label.textContent='正在打开'+title+'…';label.setAttribute('role','status');
  close.type='button';close.textContent='返回美化工坊';close.dataset[component?'closeComponentStudio':'closeTextStudio']='';
  close.style.cssText='min-width:60px;min-height:36px;border:1px solid var(--wb-line,#d5d5e6);background:transparent;border-radius:7px;color:inherit';
  const frame=doc.createElement('iframe');frame.title=title;frame.dataset[component?'componentFrame':'captionFrame']='';
  frame.style.cssText='width:100%;flex:1;min-height:0;border:0;visibility:hidden';
  if(!component){
   frame.huijingCaption=captionMaterial(source);
   frame.captionTools=captionTools(availableLinks(externalKeys(frame.huijingCaption?.captionStyle),refs));
  }
  frame.src='/status/?studio=theme-'+kind;
  const exit=()=>{
   if(frame.contentWindow?.[guard]?.()===false)return;
   dialog.close();
  };
  close.onclick=exit;
  dialog.oncancel=e=>{e.preventDefault();exit()};
  dialog.onclose=()=>{
   const saved=frame.savedCaption;
   dialog.remove();button.focus({preventScroll:true});
   onReturn?.(saved);delete button.returnToPicker;
  };
  frame.onload=()=>{
   if(!frame.contentWindow?.[guard]){label.textContent='工作台未能打开，请关闭后重试。';return}
   label.textContent=title;
   // The component editor has its own responsive back control.
   if(component)head.style.display='none';
   frame.style.visibility='visible';
  };
  head.append(label,close);dialog.append(head,frame);doc.body.append(dialog);dialog.showModal();
}
