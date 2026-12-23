import {CHAT_CARD} from './chat-layout.mjs';
import {fontFamily} from './font-library.mjs';
import {sharedFontId} from './shared-text.mjs';
import {normalizeFooterText,visibleFooterText,footerTextCss} from './footer-text.mjs';
import {paintCaptionText} from './caption-special.mjs';

export const FOOTER_RICH_TOKEN='--huijing-theme-footer-rich-v1';
const MAX_TOKEN=960000;
const parsed=new WeakSet();
export const needsFooterRich=word=>!!(word.inlineTitle||word.paragraphGap!==undefined||word.scriptMarkup);

export async function exportFooterRich(values,store,onLimit){
  if(!values.footerText?.some(needsFooterRich))return '';
  const all=normalizeFooterText(values.footerText);
  const active=new Set();
  for(const role of ['user','ai']){
    const rows=visibleFooterText(all,role);
    if(rows.some(needsFooterRich))for(const row of rows)active.add(row);
  }
  if(!active.size)return '';
  const inherited=sharedFontId(values.sharedText);
  const items=all.filter(row=>active.has(row)).map(({name,bundle,id,...word},i)=>{
    if(inherited&&word.fontSource!=='library')Object.assign(word,{fontSource:'library',font:inherited});
    return {...word,id:String(i)};
  });
  for(const {inlineTitle:t} of items)if(t?.fontSource==='library')
    await store.fontFace(t.font,fontFamily(t.font),values.fontRefs,'尾部区同行标题');
  const bytes=new TextEncoder().encode(JSON.stringify(items));
  let raw='';
  for(let i=0;i<bytes.length;i+=8192)raw+=String.fromCharCode(...bytes.subarray(i,i+8192));
  const token=btoa(raw).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  if(token.length>MAX_TOKEN){onLimit?.('footerText','尾部区');return ''}
  return ':root{'+FOOTER_RICH_TOKEN+':'+token+'}';
}
export function readFooterRich(roots){
  const token=roots?.get(FOOTER_RICH_TOKEN);
  if(typeof token!=='string'||token.length>MAX_TOKEN||!/^[\w-]+$/.test(token))return;
  try{
    const bytes=Uint8Array.from(atob(token.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
    const items=normalizeFooterText(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)));
    if(items.some(needsFooterRich)&&items.every(item=>item.visible!==false&&item.content.trim())){
      parsed.add(items);
      return items;
    }
  }catch{/* Malformed or unsupported metadata leaves native CSS in control. */}
}

// Only our own nodes are removed. Existing attachments, bias text and other
// extensions' hosts must survive changes of theme, message or speaker.
export function createFooterRich(document){
  let active,observer;
  const mounted=new Map();
  return function render(items){
    if(!parsed.has(items)||!document.defaultView.CSS?.supports('selector(:has(> span))'))items=undefined;
    if(items===active)return;
    observer?.disconnect();
    for(const {host} of mounted.values())host.remove();
    mounted.clear();
    active=items;
    if(!items)return;
    const byRole=new Map();
    for(const role of ['user','ai']){
      const rows=visibleFooterText(items,role);
      if(rows.some(needsFooterRich))byRole.set(String(role==='user'),rows);
    }
    function sync(){
      const wanted=new Map();
      for(const card of document.querySelectorAll(CHAT_CARD)){
        const rows=byRole.get(card.getAttribute('is_user'));
        const block=rows&&card.querySelector(':scope > .mes_block');
        if(block)wanted.set(block,rows);
      }
      for(const [block,{host,rows}] of mounted)if(wanted.get(block)!==rows||host.parentNode!==block){
        host.remove();mounted.delete(block);
      }
      for(const [block,rows] of wanted){
        if(mounted.has(block))continue;
        const host=document.createElement('div');
        host.dataset.huijingFooterHost='';
        host.dataset.huijingFooterRich='';
        host.setAttribute('aria-hidden','true');
        host.style.display='contents';
        rows.forEach((row,i)=>{
          const part=document.createElement('div');
          part.style.cssText='position:relative;display:block;box-sizing:border-box;min-width:0;white-space:pre-wrap;overflow-wrap:anywhere;transform-origin:left top;pointer-events:none;grid-column:1;grid-row:'+(100+i)+';z-index:1;'+footerTextCss(row);
          if(!i)part.style.marginBlockStart='calc(12px + var(--huijing-theme-controls-space,0px) + '+(row.gapBefore||0)+'px)';
          if(row.y>0)part.style.marginBlockEnd=row.y+'px';
          paintCaptionText(part,row);
          host.append(part);
        });
        mounted.set(block,{host,rows});
        block.append(host);
      }
    }
    sync();
    // Ignore typing, animations and unrelated panel updates outside the chat.
    observer=new document.defaultView.MutationObserver(records=>{
      for(const change of records){
        if(change.type==='attributes'){
          if(change.target.parentElement?.id==='chat'){sync();return}
        }else if(change.target.id==='chat'||change.target.id==='sheld'||change.target.parentElement?.id==='chat'||
          [...change.addedNodes,...change.removedNodes].some(node=>node.nodeType===1&&
            (node.id==='sheld'||node.id==='chat'||node.hasAttribute('data-huijing-footer-rich')||node.querySelector('#chat')))){
          sync();return;
        }
      }
    });
    observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['is_user','mesid','type','is_system','data-system','hidden','class']});
  };
}
