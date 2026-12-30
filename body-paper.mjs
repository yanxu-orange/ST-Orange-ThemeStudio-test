import {PAPER_KINDS,PAPER_STYLES,paperPrint} from './paper-texture.mjs';

const defaultStrength=kind=>PAPER_STYLES[kind]?50:35;
export function normalizeBodyPaper(layer){
  if(!layer||typeof layer!=='object'||Array.isArray(layer)||Object.keys(layer).some(k=>!['kind','strength','scale','markEnabled','markStrength'].includes(k)))
    throw Error('正文纸张设置无效。');
  const {kind,strength=defaultStrength(kind),scale=100}=layer;
  if(typeof kind!=='string'||!Object.hasOwn(PAPER_KINDS,kind)||!Number.isInteger(strength)||strength<0||strength>100||
     !Number.isInteger(scale)||scale<50||scale>200)throw Error('正文纸张类型、纸纹深浅或纹理大小无效。');
  return {kind,strength,scale,...paperPrint(layer)};
}

// Grid and inspector edit one sheet. Only works without a grid need a panel carrier.
export function editBodyPaper(source,key,value){
  const next={...source};
  if(key==='paper'){
    if(!Number.isInteger(value)||value<0||value>3)throw Error('正文底纹无效。');
    next.paper=value;
  }else if(key==='kind'&&!value)delete next.bodyPaper;
  else{
    const old=source.bodyPaper;
    const layer={...old,[key]:value};
    if(key==='kind'){
      if(old&&old.strength===defaultStrength(old.kind))layer.strength=defaultStrength(value);
      if(!PAPER_STYLES[value]?.mark){
        delete layer.markEnabled;
        delete layer.markStrength;
      }
    }
    next.bodyPaper=normalizeBodyPaper(layer);
  }
  return next;
}
export function withoutBodyPaper(panel){
  if(!panel||(!panel.bodyPaper&&panel.paper===undefined))return panel;
  const {bodyPaper,paper,...rest}=panel;
  return rest;
}
