import {fontFamily,isFontId} from './font-library.mjs';
// Script ranges use UTF-16 offsets, just like a textarea selection in the status workshop.
export const specialCaptionKeys=['inlineTitle','paragraphGap','scriptMarkup','boxHeightMode','boxHeight','boxScrollbar'];
const boundary=(text,i)=>!/[\uD800-\uDBFF]/u.test(text[i-1]??'')||!/[\uDC00-\uDFFF]/u.test(text[i]??'');
function checkRanges(source,ranges){
  let pos=0;
  return typeof source==='string'&&source.length<=12000&&Array.isArray(ranges)&&ranges.length<=128&&ranges.every(r=>{
    if(!r||!['sup','sub'].includes(r.kind)||!Number.isInteger(r.start)||!Number.isInteger(r.end)||
       r.start<pos||r.end<=r.start||r.end>source.length||!boundary(source,r.start)||!boundary(source,r.end))return false;
    pos=r.end;return true;
  });
}
function cropRanges(ranges,left,right,shift=0){
  return ranges.flatMap(({start,end,kind})=>{
    const a=Math.max(left,start),b=Math.min(right,end);
    return a<b?[{start:a+shift,end:b+shift,kind}]:[];
  });
}
export function importedScript(entry,text){
  if(entry.scriptSource!==text||!entry.scriptRuns?.length||!checkRanges(text,entry.scriptRuns))return;
  return {source:text,ranges:cropRanges(entry.scriptRuns,0,text.length)};
}
export function sliceScript(markup,start,text){
  if(!markup)return;
  const ranges=cropRanges(markup.ranges,start,start+text.length,-start);
  if(ranges.length)return {source:text,ranges};
}
export function normalizeSpecialCaption(item,text){
  const out={};
  if(item.paragraphGap!==undefined){
    if(!Number.isFinite(item.paragraphGap)||item.paragraphGap<0||item.paragraphGap>60)throw Error('段落间距应为 0–60 px。');
    out.paragraphGap=item.paragraphGap;
  }
  if(item.inlineTitle!==undefined){
    const t=item.inlineTitle;
    if(!t||typeof t.text!=='string'||!t.text.trim()||t.text.length>48||/[\u0000-\u001f\u007f]/u.test(t.text)||
       t.size!==undefined&&(!Number.isFinite(t.size)||t.size<8||t.size>200)||
       t.gap!==undefined&&(!Number.isFinite(t.gap)||t.gap<0||t.gap>60)||
       t.color!==undefined&&(typeof t.color!=='string'||!/^#[a-f\d]{6}$/iu.test(t.color))||
       t.fontSource!==undefined&&!['inherit','library','mono'].includes(t.fontSource)||
       (t.fontSource==='library'||t.font!==undefined)&&!isFontId(t.font))throw Error('同行标题的文字或排版无效。');
    out.inlineTitle=Object.fromEntries(['text','size','gap','color','font','fontSource'].filter(k=>t[k]!==undefined).map(k=>[k,t[k]]));
  }
  // Accept pre-v221 work files, but let theme text grow with its content.
  const {scriptMarkup}=item;
  if(scriptMarkup===undefined)return out;
  const {source,ranges}=scriptMarkup??{};
  if(!checkRanges(source,ranges))throw Error('文字上下标范围无效。');
  // Keep only unchanged prefixes and suffixes. Replaced characters lose styling.
  let head=0,tail=0;
  while(head<source.length&&source[head]===text[head])head++;
  while(!boundary(text,head))head--;
  while(tail<source.length-head&&tail<text.length-head&&source.at(-tail-1)===text.at(-tail-1))tail++;
  while(!boundary(text,text.length-tail))tail--;
  const next=[...cropRanges(ranges,0,head),...cropRanges(ranges,source.length-tail,source.length,text.length-source.length)];
  if(next.length>128)throw Error('每条文字最多设置 128 处上下标。');
  if(next.length)out.scriptMarkup={source:text,ranges:next};
  return out;
}

const rendered=new WeakMap();
function titleNodes(doc,title){
  if(!title)return [];
  const node=doc.createElement('span');
  node.dataset.captionTitle='';
  node.textContent=title.text;
  if(title.color)node.style.color=title.color;
  if(title.size)node.style.fontSize=title.size+'px';
  if(title.fontSource==='mono')node.style.fontFamily='ui-monospace,monospace';
  if(title.fontSource==='library')node.style.fontFamily='"'+fontFamily(title.font)+'",sans-serif';
  if(title.gap===undefined)return [node,' '];
  node.style.marginInlineEnd=title.gap+'px';
  return [node];
}
function scriptNodes(doc,text,ranges){
  const nodes=[];
  let pos=0;
  for(const {start,end,kind} of ranges){
    if(start>pos)nodes.push(text.slice(pos,start));
    const part=doc.createElement(kind==='sup'?'sup':'sub');
    part.textContent=text.slice(start,end);
    part.style.cssText='font-size:.75em;line-height:0;position:static;vertical-align:'+(kind==='sup'?'super':'sub');
    nodes.push(part);
    pos=end;
  }
  if(pos<text.length)nodes.push(text.slice(pos));
  return nodes;
}
export function paintCaptionText(node,item){
  const text=item.content??item.text,ranges=item.scriptMarkup?.ranges??[],doc=node.ownerDocument;
  const paragraphs=item.paragraphGap!==undefined&&(item.firstIndent||item.paragraphGap)&&/\n[ \t]*\n/.test(text);
  const signature=JSON.stringify([text,ranges,item.inlineTitle,item.paragraphGap,item.firstIndent]);
  const previous=rendered.get(node),rich=!!(paragraphs||item.inlineTitle||ranges.length);
  if(previous?.signature===signature&&node.textContent===previous.content&&node.firstChild===previous.first)return;
  if(!rich&&!previous?.rich)node.textContent=text;
  else if(!paragraphs)node.replaceChildren(...titleNodes(doc,item.inlineTitle),...scriptNodes(doc,text,ranges));
  else{
    const parts=[],separators=text.matchAll(/\n[ \t]*\n+/g);
    let from=0;
    for(const sep of [...separators,{index:text.length,0:''}]){
      const part=doc.createElement('span'),value=text.slice(from,sep.index);
      part.dataset.captionParagraph='';
      part.style.cssText='display:block;text-indent:'+(item.firstIndent??0)+'em;padding-block-start:'+(parts.length?item.paragraphGap:0)+'px';
      const local=sliceScript(item.scriptMarkup,from,value);
      part.replaceChildren(...(parts.length?[]:titleNodes(doc,item.inlineTitle)),...scriptNodes(doc,value,local?.ranges??[]));
      parts.push(part);from=sep.index+sep[0].length;
    }
    node.replaceChildren(...parts);
  }
  rendered.set(node,{signature,rich,first:node.firstChild,content:node.textContent});
}
// A generated CSS pseudo-element accepts one string, without child elements.
// Keep digits and mathematical signs legible where a Unicode equivalent exists.
const glyphs={sup:'⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾',sub:'₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎'};
export function portableCaptions(values,warn){
  const output={...values};
  function project(item,key,field,label){
    if(item.visible===false||!item[key]?.trim())return item;
    const text=item[key];
    const markup=item.scriptMarkup;
    const title=item.inlineTitle;
    const paragraphs=item.paragraphGap!==undefined&&(item.firstIndent||item.paragraphGap)&&/\n[ \t]*\n/.test(text);
    if(!markup&&!title&&!paragraphs)return item;
    let result='',pos=0,plain=false;
    for(const {start,end,kind} of markup?.ranges??[]){
      const part=text.slice(start,end);
      result+=text.slice(pos,start);
      if(/^[0-9+()=-]+$/.test(part)){
        for(const char of part)result+=glyphs[kind]['0123456789+-=()'.indexOf(char)];
      }else{plain=true;result+=part;}
      pos=end;
    }
    if(markup)warn(field+'.script',label,plain?'独立主题无法保留部分上下标，相应文字按原文显示。':'独立主题使用上下标字符，字形随字体变化。','fallback');
    result+=text.slice(pos);
    const size=item.size??14;
    // A single pseudo-element retains one continuous background and border.
    // Whitespace is measured in half-em units, paragraph gaps in line boxes.
    const spaces=em=>'\u2003'.repeat(Math.floor(em))+(em%1>=.5?'\u2002':'');
    if(paragraphs){
      const gap=Math.round(item.paragraphGap/(size*(item.lineHeight??1.6)));
      result=result.replace(/\n[ \t]*\n+/g,'\n'.repeat(gap+1)+spaces(item.firstIndent??0));
      warn(field+'.paragraphs',label,'独立主题保留同一文字框，段距按行高近似换算，后续段落的缩进随字体变化。','enhancement');
    }
    if(title){
      const gap=title.gap===undefined?' ':title.gap>0&&title.gap<size/2?'\u2009':spaces(Math.round(2*title.gap/size)/2);
      result=title.text+gap+result;
      warn(field+'.inlineTitle',label,'独立主题保留同行标题，沿用正文字号、字体和颜色，间距按空格近似换算。','enhancement');
    }
    return {...item,[key]:result};
  }
  const rows=(items,field,label)=>items.map(item=>project(item,'content',field+'.'+item.id,label));
  if(values.footerText)output.footerText=rows(values.footerText,'footerText','尾部区文字');
  const avatar=values.avatarScale?.working.avatarDecor??values.avatarDecor;
  if(avatar?.text){
    const avatarDecor={...avatar,text:rows(avatar.text,'avatarDecor','头像区文字')};
    if(values.avatarScale?.working.avatarDecor)output.avatarScale={...values.avatarScale,working:{...values.avatarScale.working,avatarDecor}};
    else output.avatarDecor=avatarDecor;
  }
  if(values.pageHeadContent?.pages){
    const pages={...values.pageHeadContent.pages};
    for(const [page,entry] of Object.entries(pages))if(entry.layers)pages[page]={...entry,layers:entry.layers.map(item=>
      item.kind==='text'?project(item,'text','pageHeadContent.'+page+'.'+item.id,'页头装饰文字'):item)};
    output.pageHeadContent={...values.pageHeadContent,pages};
  }
  return output;
}
