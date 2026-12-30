import {brushIcon} from './layer-buttons.mjs';
import {decorationKeys} from './decoration-text.mjs';
const styleKeys=[...decorationKeys,'color','fontSource','font','weight','size','lineHeight'];
const svg=paths=>'<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true">'+paths+'</svg>';
const border=mask=>svg(['M3 3H17','M17 3V17','M17 17H3','M3 17V3'].map((d,i)=>'<path d="'+d+'" '+(mask&(1<<i)?'':'stroke-dasharray="1.5 1.5" opacity=".4"')+'/>').join(''));
export function textStyle(target,source){
  const result={...target};
  for(const k of styleKeys){
    if(source[k]===undefined)delete result[k];else result[k]=source[k];
  }
  return result;
}
export function createCaptionDock(stage,notice,collapse,inlineTools){
  const doc=stage.ownerDocument;
  const bar=doc.createElement('div');bar.dataset.captionBar='';bar.hidden=true;
  bar.setAttribute('role','group');bar.setAttribute('aria-label','文字排版工具');
  stage.after(bar);
  const menus=new Map();
  let current,armed,opened;
  function button(label,html,action){
    const b=doc.createElement('button');b.type='button';b.title=label;b.setAttribute('aria-label',label);
    b.innerHTML=html;b.onclick=action;bar.append(b);return b;
  }
  function menu(label,icon,keys){
    const b=button(label,icon,()=>{
      const box=menus.get(current.root)[label];
      if(box.matches(':popover-open'))return box.hidePopover();
      box.showPopover({source:b});
      const r=b.getBoundingClientRect(),v=doc.defaultView;
      box.style.maxHeight=Math.max(100,Math.max(r.top,v.innerHeight-r.bottom)-14)+'px';
      box.style.left=Math.max(6,Math.min(r.left,v.innerWidth-box.offsetWidth-6))+'px';
      box.style.top=Math.max(6,Math.min(v.innerHeight-box.offsetHeight-6,r.top>v.innerHeight-r.bottom?r.top-box.offsetHeight-5:r.bottom+5))+'px';
      opened=box;
    });
    b.setAttribute('aria-expanded','false');b.dataset.captionMenu=label;
    b.keys=keys;
    return b;
  }
  const weight=menu('字重','<b>B</b>',['weight']);
  const italic=button('斜体','<i>I</i>',()=>current.apply({slant:current.layer.slant==='italic'?'normal':'italic'}));
  const underline=menu('下划线','<u>U</u>',['underline','underlineWeight','underlineInk','underlineColor']);
  const ink=menu('文字颜色','A',['color']);
  menu('对齐方式',svg('<path d="M2 4h16M2 8h10M2 12h16M2 16h10"/>'),['align']);
  menu('行距',svg('<path d="M4 2v16M1 6l3-3 3 3M1 14l3 3 3-3M9 4h10M9 10h10M9 16h10"/>'),['lineHeight']);
  const fill=menu('填充色',svg('<path d="M5 2l7 7m-4-7 7 7-6 6-7-7 5-5M17 11q-4 6 0 6t0-6"/>'),['fillMode','fillColor']);
  const edges=menu('边框',border(0),['borderStyle','boxEdges','borderColor','borderWidth']);
  const brush=button('文字格式刷',brushIcon('text'),()=>{
    if(armed)return cancel();
    armed={...current};brush.setAttribute('aria-pressed','true');
    doc.addEventListener('keydown',escape,true);
    notice('请选择同一区域的另一段文字。仅复制排版，可再次点格式刷取消。',true);
  });
  const fold=button('收起排版工具','−',()=>{
    cancel();close();
    if(collapse?.())return;
    const off=bar.toggleAttribute('data-folded');
    fold.title=off?'展开排版工具':'收起排版工具';
    fold.setAttribute('aria-label',fold.title);fold.textContent=off?'＋':'−';
  });
  const names={'文字颜色':'字色','对齐方式':'对齐','填充色':'填色','文字格式刷':'格式刷'};
  for(const b of bar.children)if(b!==fold)b.dataset.short=names[b.title]||b.title;
  function escape(e){if(e.key==='Escape'){e.preventDefault();e.stopPropagation();cancel()}}
  function cancel(){armed=null;brush.setAttribute('aria-pressed','false');doc.removeEventListener('keydown',escape,true)}
  function setup(root){
    const boxes={anchors:[]};
    const slant=root.querySelector('[data-type-setting=slant]')?.closest('.field');
    if(slant){
      const marker=doc.createComment('slant');
      slant.before(marker);boxes.anchors.push([marker,slant]);
      boxes.slant=doc.createElement('div');boxes.slant.hidden=true;
      boxes.slant.append(slant);root.append(boxes.slant);
    }
    for(const b of bar.querySelectorAll('[data-caption-menu]')){
      const label=b.dataset.captionMenu;
      const box=doc.createElement('div');box.setAttribute('popover','auto');box.dataset.captionOptions=label;
      box.setAttribute('role','group');box.setAttribute('aria-label',label+'选项');
      const title=doc.createElement('strong');title.textContent=label;box.append(title);
      box.ontoggle=()=>b.setAttribute('aria-expanded',String(box.matches(':popover-open')));
      for(const key of b.keys){
        const el=key==='boxEdges'?root.querySelector('[data-edge-row]'):root.querySelector('[data-type-setting="'+key+'"],[data-head-word-value="'+key+'"],[data-footer-text-value="'+key+'"]').closest('.field');
        const anchor=doc.createComment(key);
        el.before(anchor);boxes.anchors.push([anchor,el]);
        box.append(el);
      }
      root.append(box);boxes[label]=box;
    }
    const box=boxes['边框'];
    box.querySelector('[data-edge-row]').style.display='none';
    const group=doc.createElement('div');group.className='caption-edges';
    for(const [name,bit] of [['无边框',0],['上边框',1],['右边框',2],['下边框',4],['左边框',8],['外侧框线',15]]){
      const btn=doc.createElement('button');btn.type='button';btn.dataset.edgeChoice=bit;
      btn.innerHTML=border(bit)+name;
      btn.onclick=()=>{
        const item=current.layer;
        const mask=item.borderStyle&&item.borderStyle!=='none'?(item.boxEdges??15):0;
        const next=bit===15||!bit?bit:mask^bit;
        current.apply(next?{boxEdges:next,borderStyle:mask?item.borderStyle:'solid'}:{borderStyle:'none'});
      };
      group.append(btn);
    }
    box.firstChild.after(group);
    const line=box.querySelector('[data-type-setting=borderStyle]');
    const sample=doc.createElement('span');sample.setAttribute('aria-hidden','true');
    sample.style.cssText='display:block;width:100%;grid-column:1/-1';
    line.closest('.field').after(sample);sample.dataset.strokeSample='';
    menus.set(root,boxes);
  }
  function close(){if(opened?.matches(':popover-open'))opened.hidePopover();opened=null}
  return {
    leave(section){
      if(section&&current?.section===section)return;
      close();cancel();bar.hidden=true;current=null;
      if(brush.parentElement!==bar)fold.before(brush);
      for(const [root,boxes] of menus){
        for(const [anchor,el] of boxes.anchors){
          if(el.hasAttribute('data-edge-row'))el.style.removeProperty('display');
          anchor.replaceWith(el);
        }
        for(const key of Object.keys(boxes))if(key!=='anchors')boxes[key].remove();
        menus.delete(root);
      }
    },
    show(root,section,layer,apply,inline=false){
      if(!layer){this.leave();return}
      if(inline){
        if(!bar.hidden)this.leave();
        current={root,section,layer,apply};
        if(brush.parentElement!==inlineTools)inlineTools.append(brush);
        return;
      }
      if(brush.parentElement!==bar){cancel();fold.before(brush)}
      if(!menus.has(root))setup(root);
      if(current?.layer.id!==layer.id)close();
      current={root,section,layer,apply};bar.hidden=false;
      const mask=layer.borderStyle&&layer.borderStyle!=='none'?(layer.boxEdges??15):0;
      if(edges.dataset.mask!==String(mask)){
        edges.dataset.mask=String(mask);edges.innerHTML=border(mask);
      }
      const sample=menus.get(root)['边框'].querySelector('[data-stroke-sample]');
      sample.hidden=!mask;
      sample.style.borderTop=[Math.max(layer.borderStyle==='double'?3:1,layer.borderWidth||1)+'px',layer.borderStyle||'none',layer.borderColor||'#7584a4'].join(' ');
      for(const btn of menus.get(root)['边框'].querySelectorAll('[data-edge-choice]')){
        const bit=Number(btn.dataset.edgeChoice);
        btn.setAttribute('aria-pressed',String(bit?((mask&bit)===bit):!mask));
      }
      for(const [b,color] of [[ink,layer.color],[fill,layer.fillMode==='solid'?(layer.fillColor||'#e4eafa'):null],[edges,mask?(layer.borderColor||'#7584a4'):null]])b.style.boxShadow=color?'inset 0 -3px '+color:'';
      for(const [b,on] of [[weight,layer.weight>=600],[italic,layer.slant==='italic'],[underline,layer.underline&&layer.underline!=='none']])b.setAttribute('aria-pressed',String(!!on));
    },
    paint(section,id){
      if(!armed)return false;
      const source=armed;cancel();
      if(section!==source.section||!id||id===source.layer.id)return false;
      source.apply(null,id,source.layer);
      return true;
    }
  };
}
export const captionStyles=`
.workbench .preview:has(:is([data-caption-bar],[data-art-bar]):not([hidden])){grid-template-rows:auto minmax(0,1fr) auto auto}
.workbench[data-workbench-mobile] .preview:has(:is([data-caption-bar],[data-art-bar]):not([hidden])){grid-template-rows:minmax(0,1fr) auto}
.workbench :is([data-caption-bar],[data-art-bar]):not([hidden]){display:flex;justify-content:safe center;align-items:center;overflow:auto;gap:2px;min-width:0;padding:3px;border-top:1px solid var(--hair);background:var(--mobile-paper,white)}
.workbench[data-workbench-mobile]:is([data-mobile-section=directory],[data-mobile-section=add],[data-mobile-section=view]) :is([data-caption-bar],[data-art-bar]){display:none!important}
.workbench :is([data-caption-bar],[data-art-bar]) button > *{pointer-events:none}
.workbench :is([data-caption-bar],[data-art-bar]) button{display:grid;place-items:center;flex:0 0 36px;min-width:0;height:36px;padding:0;margin:0;font-size:16px;background:transparent;border:1px solid transparent;color:inherit;border-radius:7px}
.workbench :is([data-caption-bar],[data-art-bar]) button:is(:hover,[aria-pressed=true],[aria-expanded=true]),.workbench .caption-edges button[aria-pressed=true]{background:var(--wash,#e9effb);border-color:currentColor}
.workbench :is([data-caption-bar],[data-art-bar])[data-folded] button:not(:last-child){display:none}
.workbench :is([data-caption-bar],[data-art-bar])[data-folded] button:last-child{margin-left:auto;height:24px}
.workbench :is([data-art-bar],[data-caption-bar]){container-type:inline-size}
.workbench[data-workbench-mobile] :is([data-art-bar],[data-caption-bar]):not([data-folded]){
  position:relative;flex-wrap:wrap;gap:0;padding-inline:1px 33px;max-height:109px;overscroll-behavior:contain
}
.workbench[data-workbench-mobile] :is([data-art-bar],[data-caption-bar]):not([data-folded]) button[data-short]{
  display:flex;flex:1 0 40px;flex-direction:column;align-items:center;justify-content:center;white-space:nowrap;height:49px;line-height:1.25;
  padding:0;gap:4px;font-size:clamp(12px,3.12cqw,13px)
}
.workbench[data-workbench-mobile] :is([data-art-bar],[data-caption-bar]) button[data-short] svg{
  width:20px;height:20px
}
.workbench[data-workbench-mobile] :is([data-art-bar],[data-caption-bar]) button[data-short]::after{content:attr(data-short)}
.workbench[data-workbench-mobile] :is([data-art-bar],[data-caption-bar]) button[data-art-quick=opacity]::after{content:'透明度'}
.workbench[data-workbench-mobile] :is([data-art-bar],[data-caption-bar]) button:last-child{flex-basis:32px;align-self:center}
.workbench[data-workbench-mobile] :is([data-art-bar],[data-caption-bar]):not([data-folded]) button:last-child{position:absolute;right:1px;top:9px;width:32px}
/* Keep the ninth action with its peers when one row no longer fits. */
.workbench[data-workbench-mobile] [data-caption-bar]:not([data-folded]) button[data-short]{
  flex-basis:39px;font-size:16px;
}
.workbench[data-workbench-mobile] [data-caption-bar] button[data-short]::after{
  font-size:clamp(12px,3.06cqw,13px);font-weight:400
}
@container (max-width:350px){
  .workbench[data-workbench-mobile] [data-caption-bar]:not([data-folded]) button[data-short]{flex-basis:20%}
}
.workbench .inspector [data-caption-options]{position:fixed;inset:auto;margin:0;border-radius:12px;padding:12px;box-shadow:0 6px 22px #28395f30;background:var(--mobile-paper,white);color:var(--ink);width:min(304px,94vw);max-height:46dvh;overflow:auto;border:1px solid var(--hair)}
.workbench .inspector [data-caption-options]:not(:popover-open){display:none!important}
.workbench .inspector [data-caption-options]:popover-open{display:grid!important;gap:8px}
.workbench .inspector .caption-edges{display:grid;grid-template-columns:1fr 1fr;gap:4px}
.workbench .inspector .caption-edges button{display:flex;gap:6px;align-items:center;margin:0;min-height:38px}
`;
