import {validateCaptionStyle} from './captions.mjs';
import {ASSETS,assetUrl} from './catalog.mjs';
export const CARD_SHADOW_VALUE='0 5px 25px #344b4210';
export const cardShadowValue=c=>c.cardShadow===false?'none':CARD_SHADOW_VALUE;
export const BODY_CARD_DEFAULTS=Object.freeze({cardPadding:24,cardShadow:true,bodyFontLink:null,cardGutter:12,messageGap:18,cardFullWidth:false,bodyWeight:'auto',bodyParagraphGap:12,bodyInset:0,bodyPaddingLeft:10,bodyPaddingRight:10,bodyIndent:false,bodyLeftBorderWidth:0,bodyLeftBorderColor:'#e48fa6',cardBorderMode:'all',cardBorderColor:'auto',cardBorderWidth:1,cardBorderStyle:'solid',cardBorderTop:true,cardBorderRight:true,cardBorderBottom:true,cardBorderLeft:true});
export const BODY_PANEL_DEFAULTS=Object.freeze({color:'#fffaf5',borderColor:'#ead6cf',radius:10,paddingY:12,cornerAsset:''});
const BODY_PANEL_ASSETS=['cornerAsset','topAsset','topLeftAsset','topRightAsset'];
const LOWER_PANEL_KEYS=['color','borderColor','pageColor','pageEdge','radius'];
const LOWER_PANEL_LENGTHS={statDividerHeight:[1,24],statGroupGap:[12,32]};
const LOWER_PANEL_OPTIONS=['referenceSpacing','referenceStats','mobileProfile','mobileDetail','mobileFooterFinish','footerOutline'];
const hexColor=value=>typeof value==='string'&&/^#[0-9a-f]{6}$/i.test(value);

function bodyPanelSettings(raw){
 if(!raw||typeof raw!=='object'||Array.isArray(raw)||Object.keys(raw).some(key=>!['artBehindText','artVeil','transparentEditor'].includes(key)&&!BODY_PANEL_ASSETS.includes(key)&&!Object.hasOwn(BODY_PANEL_DEFAULTS,key)))throw Error('正文底板设置无效');
 const panel={...BODY_PANEL_DEFAULTS,...raw};
 for(const key of ['color','borderColor'])if(typeof panel[key]!=='string'||!/^#[0-9a-f]{6}$/i.test(panel[key]))throw Error('正文底板颜色无效');
 for(const key of ['radius','paddingY'])if(!Number.isFinite(panel[key])||panel[key]<0||panel[key]>40)throw Error('正文底板尺寸无效');
 if(panel.artBehindText!==undefined&&typeof panel.artBehindText!=='boolean')throw Error('正文底纹设置无效');
 if(panel.artVeil!==undefined&&(!Number.isFinite(panel.artVeil)||panel.artVeil<0||panel.artVeil>100))throw Error('正文底纹遮色无效');
 if(panel.transparentEditor!==undefined&&typeof panel.transparentEditor!=='boolean')throw Error('正文编辑框底色设置无效');
 for(const key of BODY_PANEL_ASSETS){
  if(!Object.hasOwn(panel,key))continue;
  if(typeof panel[key]!=='string'||panel[key]&&!Object.hasOwn(ASSETS,panel[key]))throw Error('正文底板素材不存在');
 }
 return panel;
}

export function bodyCardSettings(raw={}){
 const value={...BODY_CARD_DEFAULTS};for(const key of Object.keys(value))if(raw[key]!==undefined)value[key]=raw[key];
 if(raw.chatMaxWidth!==undefined){
  if(!Number.isFinite(raw.chatMaxWidth)||raw.chatMaxWidth<320||raw.chatMaxWidth>2000)throw Error('聊天与输入栏最大宽度超出范围');
  value.chatMaxWidth=raw.chatMaxWidth;
 }
 if(raw.bodyPanel!==undefined)value.bodyPanel=bodyPanelSettings(raw.bodyPanel);
 if(raw.lowerPanel!==undefined){
  const p=raw.lowerPanel;
  if(!p||typeof p!=='object'||Object.keys(p).some(key=>!Object.hasOwn(LOWER_PANEL_LENGTHS,key)&&!LOWER_PANEL_OPTIONS.includes(key)&&!LOWER_PANEL_KEYS.includes(key))||
   !LOWER_PANEL_KEYS.slice(0,4).every(key=>hexColor(p[key]))||!Number.isFinite(p.radius)||p.radius<2||p.radius>40||
   Object.entries(LOWER_PANEL_LENGTHS).some(([key,[min,max]])=>p[key]!==undefined&&(!Number.isFinite(p[key])||p[key]<min||p[key]>max))||
   LOWER_PANEL_OPTIONS.some(key=>p[key]!==undefined&&typeof p[key]!=='boolean'))throw Error('消息下半面板设置无效');
  value.lowerPanel={...p};
 }
 value.bodyFontLink=validateCaptionStyle({fontLink:value.bodyFontLink}).fontLink;
 if(value.bodyWeight!=='auto'&&(!Number.isFinite(value.bodyWeight)||value.bodyWeight<100||value.bodyWeight>900))throw Error('正文字重超出范围');
 for(const [key,max]of [['cardPadding',80],['messageGap',120],['cardGutter',80],['bodyParagraphGap',80],['bodyInset',80],['bodyPaddingLeft',100],['bodyPaddingRight',100],['cardBorderWidth',12],['bodyLeftBorderWidth',12]])if(!Number.isFinite(value[key])||value[key]<0||value[key]>max)throw Error('排版数值超出范围：'+key);
 for(const key of ['cardShadow','cardFullWidth','bodyIndent','cardBorderTop','cardBorderRight','cardBorderBottom','cardBorderLeft'])if(typeof value[key]!=='boolean')throw Error('排版开关无效：'+key);
 if(!['none','all','custom'].includes(value.cardBorderMode)||!['solid','dashed','dotted','paper'].includes(value.cardBorderStyle))throw Error('卡片边框选项无效');
 if(typeof value.bodyLeftBorderColor!=='string'||!/^#[0-9a-f]{6}$/i.test(value.bodyLeftBorderColor))throw Error('正文左边框颜色无效');
 if(value.cardBorderColor!=='auto'&&(typeof value.cardBorderColor!=='string'||!/^#[0-9a-f]{6}$/i.test(value.cardBorderColor)))throw Error('卡片边框颜色无效');return value;
}
export function borderWidths(raw){const c=bodyCardSettings(raw);return ['Top','Right','Bottom','Left'].map(side=>c.cardBorderMode==='none'?0:c.cardBorderMode==='all'||c['cardBorder'+side]?c.cardBorderWidth:0);}
const selectedBorderColor=(c,surface)=>c.cardBorderColor==='auto'?(surface==='preview'?'#ffffffaa':'#ffffff88'):c.cardBorderColor;
export function borderColor(raw,surface='live'){const c=bodyCardSettings(raw);return c.cardBorderStyle==='paper'?'transparent':selectedBorderColor(c,surface);}
export const physicalBorderStyle=c=>c.cardBorderStyle==='paper'?'solid':c.cardBorderStyle;
const paperStrokes=[
 ['390 10','M1 10Q1 1.5 10 1.5L90 1.9 180 1.2 270 1.8 380 1.5Q389 1.5 389 10'],
 ['8 100','M6.5 0L6.2 20 6.8 41 6.3 62 6.7 82 6.5 100'],
 ['390 10','M1 0Q1 8.5 10 8.5L90 8.1 180 8.8 270 8.2 380 8.5Q389 8.5 389 0'],
 ['8 100','M1.5 0L1.8 20 1.2 41 1.7 62 1.3 82 1.5 100'],
];
export function paperCardEdgeDeclarations(raw,surface='live'){
 if(raw.cardBorderStyle!=='paper')return {};
 const c=bodyCardSettings(raw),widths=borderWidths(c),color=selectedBorderColor(c,surface);
 const top=widths[0]?10:0,bottom=widths[2]?10:0,verticalSize=`8px calc(100% - ${top+bottom}px)`;
 const positions=['center top',`right 0px top ${top}px`,'center bottom',`left 0px top ${top}px`];
 const sizes=['100% 10px',verticalSize,'100% 10px',verticalSize];
 const edges=widths.flatMap((width,index)=>{
  if(!width)return [];
  const [viewBox,path]=paperStrokes[index];
  const image=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${viewBox}" preserveAspectRatio="none" fill="none"><path d="${path}" stroke="${color}" stroke-width="${width}" vector-effect="non-scaling-stroke"/></svg>`;
  return [{image:`url("data:image/svg+xml,${encodeURIComponent(image)}")`,position:positions[index],size:sizes[index]}];
 });
 if(!edges.length)return {};
 return {
  'background-image':edges.map(edge=>edge.image).join(','),
  'background-position':edges.map(edge=>edge.position).join(','),
  'background-size':edges.map(edge=>edge.size).join(','),
  'background-repeat':'no-repeat','background-origin':'border-box','background-clip':'border-box',
 };
}
const SPECIAL=['blockquote','pre','code','ul','ol','li','details','summary','table','thead','tbody','tfoot','tr','td','th','figure','figcaption','.mes_reasoning','.mes_reasoning_details','.mes_buttons','.mes_edit_buttons'];
const EMBEDDED='pre,code,ul,ol,li,blockquote,details,summary,table,img,picture,video,audio,iframe,svg,canvas,object,embed,form,button,input,select,textarea,[contenteditable],a[role="button"]';
/** Only ordinary paragraphs; neither content nor host nodes are rewritten. */
export function ordinaryParagraphSelector(body){const filter=`:not(:empty):not(:is(${SPECIAL.map(parent=>parent+' p').join(',')})):not(:has(${EMBEDDED}))`;return `${body} > p${filter},${body} > :is(.text_segment,.custom-text_segment) p${filter}`;}

export function bodyPanelDeclarations(c,resolveSource){
 const panel=c.bodyPanel;
 if(!panel)return {};
 const corner=panel.cornerAsset?resolveSource('cornerAsset',panel.cornerAsset):'';
 const top=panel.topAsset?resolveSource('topAsset',panel.topAsset):'';
 const topLeft=panel.topLeftAsset?resolveSource('topLeftAsset',panel.topLeftAsset):'';
 const topRight=panel.topRightAsset?resolveSource('topRightAsset',panel.topRightAsset):'';
 const referenceCorners=topLeft||topRight;
 const padding=c.lowerPanel?.referenceSpacing&&!c.lowerPanel.mobileProfile
  ?`clamp(${Math.min(17,panel.paddingY)}px, ${Number((panel.paddingY/7.4).toFixed(4))}cqw, ${panel.paddingY}px)`
  :panel.paddingY+'px';
 const artwork=[
  ...(corner?[{source:corner,position:referenceCorners?'right bottom':'right 5px bottom 4px',size:referenceCorners?'clamp(68px, 20.4%, 142px) auto':'clamp(32px, 10%, 56px) auto'}]:[]),
  ...(topLeft?[{source:topLeft,position:'left top',size:'clamp(18px, 4.3%, 30px) auto'}]:[]),
  ...(topRight?[{source:topRight,position:'right top',size:'clamp(62px, 21%, 146px) auto'}]:[]),
  ...(top?[{source:top,position:'center top 3px',size:'calc(100% - 10px) 24px'}]:[]),
 ];
 if(panel.artBehindText&&artwork.length){
  const veil=`color-mix(in srgb, ${panel.color} ${panel.artVeil??60}%, transparent)`;
  artwork.unshift({source:`linear-gradient(${veil},${veil})`,position:'center',size:'100% 100%'});
 }
 return {'background-color':panel.color,'border':`1px solid ${panel.borderColor}`,
  ...(c.bodyLeftBorderWidth?{'border-left':`${c.bodyLeftBorderWidth}px solid ${c.bodyLeftBorderColor}`}:{}),
  'border-radius':panel.radius+'px','padding-top':top?(c.lowerPanel?.referenceSpacing?`max(23px, ${padding})`:Math.max(23,panel.paddingY)+'px'):padding,'padding-bottom':padding,
  ...(artwork.length?{'background-image':artwork.map(art=>art.source).join(','),'background-repeat':'no-repeat',
   'background-position':artwork.map(art=>art.position).join(','),'background-size':artwork.map(art=>art.size).join(',')}:{}),
  ...(corner&&!panel.artBehindText?{'padding-right':referenceCorners?`max(${c.bodyPaddingRight}px, clamp(76px, 22%, 154px))`:`max(${c.bodyPaddingRight}px, clamp(43px, 10% + 13px, 70px))`}:{})};
}

export function bodyPaperFontSize(c,size){
 return c.lowerPanel?.referenceSpacing&&!c.lowerPanel.mobileProfile?`max(1px, calc(${size} - clamp(0px, calc(3.7px - .5cqw), 2px)))`:size;
}

export function bodyEditorPaintRule(body,c){
 if(!c.bodyPanel?.transparentEditor)return '';
 return `\n${body} > textarea#curEditTextarea.edit_textarea{background-color:transparent!important;color:inherit!important;}`;
}

export function lowerPanelDeclarations(panel,top){
 if(!panel)return {};
 const {color,borderColor,pageColor,pageEdge,radius:r}=panel;
 const topPageEdge=panel.mobileProfile&&panel.mobileDetail&&panel.mobileFooterFinish?'#ecd6d3':pageEdge;
 const arc=origin=>`radial-gradient(circle at ${origin}, ${color} ${r-1}px, ${borderColor} ${r-1}px ${r}px, transparent ${r+0.5}px)`;
 return {
  'background-image':[
   arc('right bottom'),arc('left bottom'),
   `linear-gradient(${borderColor} 1px, ${color} 1px)`,
   `linear-gradient(90deg, ${borderColor} 1px, ${color} 1px calc(100% - 1px), ${borderColor} calc(100% - 1px))`,
  ].join(','),
  'background-position':`left top ${top}, right top ${top}, center top ${top}, center bottom`,
  'background-size':`${r}px ${r}px,${r}px ${r}px,calc(100% - ${r*2}px) ${r}px,100% max(0px,calc(100% - ${top} - ${r}px))`,
  'background-repeat':'no-repeat','background-origin':'padding-box','background-clip':'padding-box',
  'box-shadow':`0 2px 0 -1px ${topPageEdge},0 5px 0 -3px ${pageColor},0 7px 0 -4px ${topPageEdge},0 10px 0 -5px ${pageColor},0 12px 0 -6px ${pageEdge},0 14px 12px -7px ${pageEdge}`,
 };
}

/** Extend only the body over the card’s configured inset; header/avatar/footer keep it. */
export function bodyCardRules(body,card,raw,surface='live',bodyFamily){
 const c=bodyCardSettings(raw),paragraphs=ordinaryParagraphSelector(body),outset=c.cardPadding-c.bodyInset;
 const declarations=style=>Object.entries(style).map(([key,value])=>`${key}:${value}!important;`).join('');
 const paper=declarations(paperCardEdgeDeclarations(c,surface));
 const lower=raw.lowerPanel?['ai','user'].map(role=>{
  const top=raw.avatarFill?.[role]?.enabled?'var(--sc-fill-height, 0px)':'0px';
  return `${card}[is_user="${role==='user'}"]{${declarations(lowerPanelDeclarations(c.lowerPanel,top))}}`;
 }).join(''):'';
 const panel=Object.entries(bodyPanelDeclarations(c,(_key,id)=>`url("${assetUrl(id)}")`)).map(([key,value])=>`${key}:${value}!important;`).join('');
 return `${card}{border-color:${borderColor(c,surface)}!important;border-style:${physicalBorderStyle(c)}!important;border-width:${borderWidths(c).map(n=>n+'px').join(' ')}!important;${paper}}${lower}
${body}{${bodyFamily?`font-family:${JSON.stringify(bodyFamily)}!important;`:""}${c.lowerPanel?.referenceSpacing?`font-size:${bodyPaperFontSize(c,'var(--ol-size)')}!important;`:''}${c.bodyLeftBorderWidth?`border-left:${c.bodyLeftBorderWidth}px solid ${c.bodyLeftBorderColor}!important;`:''}box-sizing:border-box!important;width:calc(100% + ${outset*2}px)!important;max-width:none!important;margin-left:${-outset}px!important;margin-right:${-outset}px!important;padding-left:${c.bodyPaddingLeft}px!important;padding-right:${c.bodyPaddingRight}px!important;${c.bodyWeight==='auto'?'':`font-weight:${c.bodyWeight}!important;`}${panel}}
${body} blockquote{border-color:${raw.accent||'currentColor'}!important;background:color-mix(in srgb,${raw.accent||'currentColor'} 8%,transparent)!important;}
${body} :is(em,i,q,u,strong,b,blockquote){color:inherit!important;}
${paragraphs}{margin-top:0!important;margin-bottom:${c.bodyParagraphGap}px!important;text-indent:${c.bodyIndent?'2em':'0'}!important}${bodyEditorPaintRule(body,c)}`;
}


/** The same chat-area gutters and card limit on both surfaces. */
export const isMobileChatEdgeToEdge=c=>c.lowerPanel?.mobileProfile===true&&c.cardGutter===0;
export function chatFrameRules(chat,card,raw){
 const c=bodyCardSettings(raw),edgeToEdge=isMobileChatEdgeToEdge(c);
 return `${chat}{box-sizing:border-box!important;padding:20px ${c.cardGutter}px 90px!important;gap:0!important${edgeToEdge?';border-inline-width:0!important':''}}\n${card}{margin-bottom:${c.messageGap}px!important;max-width:${c.cardFullWidth?'none':raw.cardWidth+'px'}!important}${edgeToEdge?'':`\n@media(max-width:700px){${card}{max-width:none!important}}`}`;
}
export function sharedChatWidthRules(c,scope=''){
 if(c.chatMaxWidth===undefined)return '';
 const shell=(scope?scope+' ':'')+'#sheld';
 return `${shell} > #chat,${shell} > #form_sheld{box-sizing:border-box!important;width:100%!important;min-width:0!important;max-width:${c.chatMaxWidth}px!important;margin-inline:auto!important}`;
}


export const cardPadding=c=>c.cardPadding??24;
