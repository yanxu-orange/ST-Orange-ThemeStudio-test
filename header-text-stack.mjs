import {captionMatchesScope} from './captions.mjs';
import {metadataItem,resolveMetadata} from './native-metadata.mjs';
import {ASSETS} from './catalog.mjs';

const PRESENTATION_KEYS=['nameAsset','timeAsset','timeBackground','belowAvatar','underlineAsset','endAsset','dividerColor','referenceLayout','timeTextInset','mobileReferenceFinish'];

export function validateHeaderTextStack(raw,captions){
  if(raw===undefined)return undefined;
  if(!raw||typeof raw!=='object'||Array.isArray(raw)||Object.keys(raw).some(key=>!['captionId','maxWidth','presentation'].includes(key))||typeof raw.captionId!=='string')throw Error('头像区文字排列无效');
  if(raw.maxWidth!==undefined&&(!Number.isFinite(raw.maxWidth)||raw.maxWidth<40||raw.maxWidth>1000))throw Error('纵排文字最大宽度超出范围');
  const presentation=raw.presentation;
  if(presentation!==undefined){
    if(!presentation||typeof presentation!=='object'||Array.isArray(presentation)||Object.keys(presentation).some(key=>!PRESENTATION_KEYS.includes(key)))throw Error('姓名时间横排外观无效');
    for(const key of ['nameAsset','timeAsset','underlineAsset','endAsset']){
      if(presentation[key]!==undefined&&(typeof presentation[key]!=='string'||!Object.hasOwn(ASSETS,presentation[key])))throw Error('姓名时间内置图案不存在');
    }
    for(const key of ['belowAvatar','referenceLayout','mobileReferenceFinish'])if(presentation[key]!==undefined&&typeof presentation[key]!=='boolean')throw Error('姓名时间位置无效');
    if(presentation.timeTextInset!==undefined&&(!Number.isFinite(presentation.timeTextInset)||presentation.timeTextInset<0||presentation.timeTextInset>56))throw Error('时间标签内缩无效');
    for(const key of ['timeBackground','dividerColor']){
      if(presentation[key]!==undefined&&(typeof presentation[key]!=='string'||!/^#[0-9a-f]{6}$/i.test(presentation[key])))throw Error('姓名时间外观颜色无效');
    }
  }
  return {captionId:captions.some(c=>c.id===raw.captionId)?raw.captionId:'',...(raw.maxWidth!==undefined?{maxWidth:raw.maxWidth}:{}),...(presentation!==undefined?{presentation:{...presentation}}:{})};
}

export function headerTextStack(c,user){
  if(!c.headerTextStack)return null;
  const custom=resolveMetadata(c,user), configured=c.captions.find(cap=>cap.id===c.headerTextStack.captionId);
  const caption=configured?.visible&&configured.content.trim()&&captionMatchesScope(configured,user)?configured:null;
  const presentation=c.headerTextStack.presentation,anchor=custom.name?.region==='header'?custom.name:metadataItem(c,'name');
  const fill=c.avatarFill?.[user?'user':'ai'];
  const offset=presentation?.belowAvatar&&fill?.enabled?(user?c.userHeaderHeight??c.headerHeight:c.headerHeight):0;
  return {anchor:offset?{...anchor,y:anchor.y+offset}:anchor,maxWidth:c.headerTextStack.maxWidth,
    name:custom.name?.region!=='body-top',time:custom.time?.region!=='body-top',caption,presentation:c.headerTextStack.presentation,
    nameSize:anchor.style.size,timeSize:custom.time?.style.size??c.timeSize,mobile:c.lowerPanel?.mobileProfile===true,
    mobileDetail:c.lowerPanel?.mobileProfile===true&&c.lowerPanel?.mobileDetail===true};
}

export const headerTextStackGap=c=>c.headerCanvas?.bodyGap??(c.lowerPanel?.mobileProfile?5:14);
export const stackAnchorFactor={left:0,center:.5,right:1};
export function stackBoxGeometry(stack,cardWidth,padding){
  const inner=Math.max(1,cardWidth-padding*2),v=stack.anchor;
  const authored=v.width==='auto'?inner:inner*v.width/100;
  const width=Math.min(authored,stack.maxWidth??Infinity);
  const x=Math.max(0,padding+v.x*inner/100+(inner-width)*stackAnchorFactor[v.anchor]);
  const y=Math.max(0,padding+v.y);
  return {x,y,width:Math.max(0,Math.min(width,cardWidth-x))};
}

export const STACK_BOX={
  position:'relative',left:'var(--yj-stack-x)',top:'auto',right:'auto',bottom:'auto',
  display:'flex','box-sizing':'border-box','flex-direction':'column','flex-wrap':'nowrap','align-items':'stretch','justify-content':'flex-start',
  gap:'4px',width:'var(--yj-stack-width)',height:'auto','min-width':0,'max-width':'none',
  margin:0,padding:0,border:0,overflow:'visible','z-index':'auto',
};
export const STACK_MEMBER={
  position:'relative',left:'auto',top:'auto',right:'auto',bottom:'auto',flex:'none',width:'100%',
  'max-width':'100%','min-width':0,'min-height':0,margin:0,overflow:'clip','clip-path':'none',
};

export function stackBoxStyle(stack,assetSource){
  if(!stack.presentation)return STACK_BOX;
  const end=stack.presentation.endAsset?assetSource(stack.presentation.endAsset,'endAsset'):'';
  const reference=stack.presentation.referenceLayout;
  return {...STACK_BOX,'flex-direction':'row','flex-wrap':'wrap','align-items':'center',gap:'6px 14px',
    ...(end?{'background-image':end,'background-position':stack.mobileDetail?'right 6px center':stack.mobile?'right 4px center':reference?'right 9px center':'right top 2px','background-repeat':'no-repeat',
      'background-size':stack.mobileDetail?'clamp(35px, 12.8cqw, 50px) auto':stack.mobile?'clamp(33px, 11.4cqw, 45px) auto':reference?'clamp(40px, 12.7cqw, 94px) auto':'57px auto',
      'padding-right':stack.mobileDetail?'clamp(42px, 12.8cqw, 50px)':stack.mobile?'clamp(38px, 11.4cqw, 45px)':reference?'clamp(48px, 14.6cqw, 108px)':'65px'}:{}),
    ...(reference?{gap:stack.mobileDetail?'3px 4px':'3px clamp(5px, 2.3cqw, 17px)','min-height':stack.mobile?'35px':'clamp(40px, 8.38cqw, 62px)'}:{})};
}

export function stackMemberStyle(stack,order,assetSource){
  const presentation=stack.presentation;
  if(!presentation)return STACK_MEMBER;
  if(order===3)return {...STACK_MEMBER,flex:'0 0 100%'};
  const isName=order===1;
  const asset=isName?presentation.nameAsset:presentation.timeAsset;
  const background=isName?undefined:presentation.timeBackground;
  const icon=asset?assetSource(asset,isName?'nameAsset':'timeAsset'):'';
  const underline=isName&&presentation.underlineAsset?assetSource(presentation.underlineAsset,'underlineAsset'):'';
  const writingLeft=icon?'42px':'0px';
  const primaryPosition=isName?'left center':'9px center';
  const primarySize=isName?'34px auto':'14px auto';
  const standard={...STACK_MEMBER,flex:'0 1 auto',width:'auto',
    ...(icon||underline?{'background-image':[icon,underline].filter(Boolean).join(','),'background-repeat':'no-repeat',
      'background-position':[icon&&primaryPosition,underline&&`left ${writingLeft} bottom 0px`].filter(Boolean).join(','),
      'background-size':[icon&&primarySize,underline&&`clamp(0px,100% - ${writingLeft} - 12px,120px) 7px`].filter(Boolean).join(',')}:{}),
    ...(isName&&icon?{'padding-left':'42px','min-height':'34px','align-content':'center'}:{}),
    ...(isName&&underline?{'padding-bottom':'8px'}:{}),
    ...(isName&&presentation.dividerColor?{'border-right':`1px solid ${presentation.dividerColor}`,'padding-right':'13px'}:{}),
    ...(!isName&&(icon||background)?{padding:icon?'3px 10px 3px 28px':'3px 10px',
      'border-radius':'14px',...(background?{'background-color':background}:{})}:{})};
  if(!presentation.referenceLayout)return standard;
  const size=isName?stack.nameSize:stack.timeSize,minSize=isName?18:12;
  const fontSize=`clamp(${Math.min(size,minSize)}px, ${size/7.4}cqw, ${size}px)`;
  const refined=stack.mobileDetail&&presentation.mobileReferenceFinish===true;
  const sameCardWidth=stack.mobileDetail&&presentation.timeTextInset!==undefined;
  const referenceWidth=percent=>sameCardWidth?`calc(${percent}cqw + var(--yj-stack-card-padding, 0px) * ${percent/100})`:`${percent}cqw`;
  const divider=stack.mobileDetail&&presentation.dividerColor?`linear-gradient(${presentation.dividerColor},${presentation.dividerColor})`:'';
  if(isName)return {...standard,width:stack.mobileDetail?`clamp(128px, ${referenceWidth(42)}, 170px)`:stack.mobile?'clamp(127px, 40.27cqw, 298px)':'clamp(101px, 40.27cqw, 298px)',
    'font-size':fontSize,'line-height':'1.26',
    'min-height':stack.mobile?'32px':'clamp(34px, 8.65cqw, 64px)','align-content':'center',
    'padding-left':icon?(refined?`clamp(44px, ${referenceWidth(15)}, 111px)`:'clamp(44px, 15cqw, 111px)'):0,
    ...(refined?{'padding-top':'4px'}:{}),
    'padding-right':stack.mobile?'4px':'clamp(6px, 1.8cqw, 13px)','padding-bottom':underline?'clamp(7px, 1.6cqw, 12px)':0,
    ...(icon||underline||divider?{'background-image':[icon,underline,divider].filter(Boolean).join(','),'background-repeat':'no-repeat',
      'background-position':[icon&&(refined?'2px calc(50% + 2px)':'left 8px center'),underline&&'left clamp(44px, 15cqw, 111px) bottom 0px',divider&&(refined?'calc(100% - 6px) center':'right center')].filter(Boolean).join(','),
      'background-size':[icon&&'clamp(31px, 12.03cqw, 89px) auto',underline&&(stack.mobileDetail?'clamp(74px, 24.5cqw, 95px) auto':'clamp(42px, 21cqw, 164px) auto'),divider&&'1px 18px'].filter(Boolean).join(',')}:{}),
    ...(divider?{'border-right':'none'}:{}),
  };
  return {...standard,...(sameCardWidth?{opacity:1}:{}),...(refined?{top:'1px'}:{}),
    width:stack.mobileDetail?`clamp(112px, ${referenceWidth(35.5)}, 139px)`:stack.mobile?'clamp(112px, calc(46cqw - 22px), 150px)':'clamp(112px, 35.14cqw, 260px)','align-content':'center',
    'min-width':'min-content','word-break':'keep-all','overflow-wrap':'normal','white-space':'normal',
    'font-size':fontSize,'line-height':'1.3',
    'min-height':stack.mobileDetail?'18px':'clamp(26px, 5.81cqw, 43px)','border-radius':'999px',
    padding:icon?(stack.mobileDetail?`1px ${presentation.timeTextInset===undefined?5:0}px 1px ${presentation.timeTextInset??20}px`:stack.mobile?'3px 6px 3px 22px':'3px 9px 3px clamp(25px, 6.1cqw, 46px)'):'3px 9px',
    ...(icon?{'background-size':'clamp(13px, 3.24cqw, 24px) auto','background-position':'left clamp(6px, 1.5cqw, 11px) center'}:{}),
  };
}

export function stackCaptionClip(caption){
  return caption.scaleX>1?`inset(0 ${100*(1-1/caption.scaleX)}% 0 0)`:'none';
}
