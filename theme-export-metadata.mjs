import {avatarLayoutFallback} from './theme-avatar-layout.mjs';
import {decorationCss} from './decoration-text.mjs';
import {sharedFontId} from './shared-text.mjs';
import {CHAT_CARD} from './chat-layout.mjs';
import {avatarScopedValue} from './chat-avatar.mjs';
import {METADATA_ACTION_GAP,METADATA_ITEMS,METADATA_LINE,metadataArrangement,metadataCaption,metadataItem,metadataPlacement} from './chat-metadata.mjs';
import {avatarWords} from './avatar-decor.mjs';
import {fontFamily} from './font-library.mjs';
import {themeCssString} from './theme-export-resources.mjs';
const nodes = {name:'.name_text',time:'.timestamp'};
const px = n=>n+'px';
const rule = (selector,properties)=>'html '+selector+'{'+Object.entries(properties)
  .map(([property,value])=>property+':'+value+'!important').join(';')+'}';
const support = '(anchor-scope: --huijing-metadata-reading) and (top: anchor(top))';

export async function staticMetadataPlacement(values,metadata,warn,store) {
  const out = [];
  let usesLineWidth=false;
  for (const role of ['ai','user']) {
    const card = CHAT_CARD+'[is_user="'+String(role==='user')+'"]';
    const block = card+' > .mes_block', header = block+' > .ch_name', row = header+' > .flex1';
    const line = card+METADATA_LINE;
    const text = block+' > .mes_text';
    const scale = values.avatarScale;
    const distance = n=>scale ? px(n)+' * var(--huijing-metadata-factor,1)' : px(n);
    const length = n=>scale ? 'calc('+distance(n)+')' : px(n);
    const arrangement = metadataArrangement(metadata,role);
    const items = METADATA_ITEMS.map(key=>({key,item:metadataItem(metadata,role,key) ?? {}}));
    const heading = items.filter(({item})=>item.region!=='body' && (arrangement || metadataPlacement(item)));
    const clampLine=!arrangement&&heading.some(({item})=>
      (item.align==='center'||item.align==='left')&&item.x>0);
    if(clampLine){
      // Preserve the card scale before introducing the narrower query container.
      // Percent translate measures the text itself, cqi the available line.
      usesLineWidth=true;
      out.push(rule(card,{'container-type':'inline-size'}),
        rule(line,{'container-type':'inline-size','--hj-heading-card-unit':'var(--hj-heading-measure)','--hj-heading-measure':'1cqi'}));
      if(scale?.textScale==='follow'){
        for(const {key,item} of items){
          const size=item.size??scale.bases?.[role]?.[key];
          if(size!==undefined)out.push(rule(line+' > '+nodes[key],{'font-size':length(size)}));
        }
      }
    }
    const reading = items.filter(({item})=>item.region==='body');
    const label = (role==='ai'?'AI':'用户')+'名字与时间';
    const photos = scale ? scale.working.avatarPhoto : values.avatarPhoto;
    const below = arrangement?.mode==='row' && arrangement.belowAvatar && avatarScopedValue(photos,role)?.display==='fill';
    if (!heading.length && !reading.length) continue;
    const reserve = (item,key)=>'calc('+length(Math.max(0,item.y ?? 0))+' + '+(item.size ? item.size+'px' : key==='time'?'var(--mainFontSize,15px)':'var(--mainFontSize,16px)')+' * 1.65)';
    const margins = (align,x,flow)=>({
      'margin-inline-start':align==='right'||align==='center'?'auto':'0px',
      'margin-inline-end':align==='left'||align==='center'?'auto':'0px',
      ...(flow==='overlay' ? {} : {'margin-block-start':length(Math.max(0,x))}),
    });
    const sizes = item=>item.widthMode==='manual' && item.width!==undefined ?
      {'inline-size':scale?'min(100%,'+length(item.width)+')':item.width+'%'} : {};
    const move = (item,retainedY=0)=>length(item.x ?? 0)+' '+length((item.y ?? 0)-retainedY);
    if (scale) out.push(rule(card,{'container-type':'inline-size'}),
      '@supports (width: calc(1px * (1px / 1px))){'+rule(block,{'--huijing-metadata-factor':'calc(100cqi / '+scale.width+'px)'})+'}');
    if (heading.length) {
      out.push(rule(row,{'min-inline-size':'0'}),rule(line,{'inline-size':'100%','min-inline-size':'0'}));
      const anchor = items.find(entry=>entry.key==='name').item;
      if (arrangement) {
        const item = anchor.region==='body' ? {} : anchor;
        const groupWidth = 'min('+(arrangement.maxWidth ? length(arrangement.maxWidth) : '100%')+', 100% - '+length(item.align==='left'?Math.max(0,item.x??0):0)+')';
        const align=item.align ?? 'left', y=item.y ?? 0, yReserve=below || item.flow!=='overlay' ? Math.max(0,y) : 0;
        out.push(rule(line,{
          display:'flex','flex-wrap':'wrap','flex-direction':arrangement.mode==='row'?'row':'column',
          'align-items':arrangement.mode==='row'?'center':'flex-start','column-gap':'8px','row-gap':'4px','inline-size':'fit-content',
          'max-inline-size':item.widthMode==='manual'&&item.width!==undefined ?
            'min(100%,'+groupWidth+','+(scale?length(item.width):item.width+'%')+')' : 'min(100%,'+groupWidth+')',
          ...margins(align,yReserve),
          translate:move({...item,y:below?Math.max(0,y):y},yReserve),
        }));
        if(below)out.push(rule(card+' > .mesAvatarWrapper',{'padding-block-end':0,'margin-block-end':0}),rule(header,{'align-items':'flex-start','padding-block-start':'0','margin-block-start':'0'}),
          rule(row,{'align-self':'flex-start'}),
          rule(line,{'inline-size':'100%','align-items':'center'}),
          rule(line+' > .name_text',{'min-inline-size':'calc(40% - 20px)'}));
        if(arrangement.mode==='vertical'){
          out.push(rule(line,{display:'grid','grid-template-columns':'minmax(0,auto) max-content','align-items':'center','column-gap':'4px'}),
            rule(line+' > .timestamp',{'grid-column':'1 / -1','grid-row':'2'}),
            rule(line+' > .mes_ghost',{'grid-column':'2','grid-row':'1'}));
        }
        const caption=metadataCaption(arrangement,(scale?.working.avatarDecor ?? values.avatarDecor)?.text,role);
        if (caption) {
          const appearance={...avatarWords,...caption};
          const id=appearance.fontSource==='library' ? appearance.font : sharedFontId(values.sharedText);
          const family=fontFamily(id);
          await store.fontFace(id,family,values.fontRefs,label+'组合文案');
          out.push(rule(line+'::after',{...decorationCss(caption),content:themeCssString(caption.content)+' / ""',...(arrangement.mode==='row' ? {'flex-basis':'100%'} : {}),
            'white-space':'pre-wrap','overflow-wrap':'anywhere','transform-origin':'left center',
            transform:'scaleX('+appearance.scaleX+')','pointer-events':'none',
            'font-size':scale?.textScale==='follow' ? length(appearance.size) : px(appearance.size),
            'line-height':appearance.lineHeight,
            ...(appearance.color ? {color:appearance.color} : {}),
            ...(appearance.weight ? {'font-weight':appearance.weight} : {}),
            ...(family ? {'font-family':themeCssString(family)+',var(--mainFontFamily,serif)'} : {}),
          }));
        }
      } else {
        // Explicit alignment belongs to the name-line, not the whole card (the
        // adjacent Tavern edit controls keep their own space).
        const aligned = heading.filter(({item})=>item.align);
        if (aligned.length) {
          // Flowing names reserve their actual line boxes, including wraps.
          // Only absolutely positioned time labels need estimated space.
          const kept=aligned.filter(({item,key})=>key!=='name'&&item.flow!=='overlay');
          out.push(rule(header,{'column-gap':px(METADATA_ACTION_GAP)}));
          out.push(rule(line,{position:'relative','align-content':'start','anchor-scope':'--huijing-name',
            ...(kept.length && {'min-block-size':'max('+kept.map(({item,key})=>reserve(item,key)).join(',')+')'}),
          }));
        }
      }
      for (const {key,item} of heading) {
        const target=line+' > '+nodes[key]+':not(:empty,[hidden],.displayNone)';
        const y=item.y ?? 0, keep=!arrangement && item.flow!=='overlay' ? Math.max(0,y) : 0;
        const align=!arrangement ? item.align : undefined;
        const naturalName=key==='name' && align && item.flow!=='overlay';
        const shift=length(align==='right'?Math.min(0,item.x??0):item.x??0);
        const horizontal=clampLine&&item.x>0&&align!=='right'
          ? 'min('+shift+',max(0px,calc((100cqi - 100%) / '+(align==='center'?2:1)+')))' : shift;
        if(key==='name' && align)out.push(rule(line+' > .mes_ghost',{position:'absolute',left:'anchor(--huijing-name right, 0px)',top:'anchor(--huijing-name top, 0px)','position-anchor':'--huijing-name'}));
        out.push(rule(target,{
          ...(key==='name' && align?{'anchor-name':'--huijing-name'}:{}),
          ...(arrangement ? {'max-inline-size':'100%'} : {...sizes(item),'max-inline-size':'100%',
            ...(naturalName ? {position:'relative',flex:'0 1 auto',
              ...(!Object.keys(sizes(item)).length && {'inline-size':'max-content'}),...margins(align,keep),
              translate:horizontal+' '+length(y-keep),'z-index':4} : align ? {position:'absolute','inset-inline':'0px','inset-block-start':length(item.y ?? 0),
              ...(!Object.keys(sizes(item)).length && {'inline-size':'max-content'}),...margins(align,0,'overlay'),
              translate:horizontal+' 0px','z-index':4} :
              {...(keep ? {'margin-block-start':length(keep)} : {}),translate:move(item,keep)})
          }),
          'box-sizing':'border-box','white-space':'normal','overflow-wrap':'anywhere',
          ...(align ? {'text-align':align} : {}),
        }));
      }
    }
    if (!reading.length) continue;
    const anchorName='--huijing-metadata-reading';
    const active=line+' > :is('+reading.map(({key})=>nodes[key]).join(',')+'):not(:empty,[hidden],.displayNone)';
    const guarded = block+':has(> .ch_name > .flex1 > .alignItemsBaseline > :is('+reading.map(({key})=>nodes[key]).join(',')+'):not(:empty,[hidden],.displayNone))';
    const reserves = reading.filter(({item})=>item.flow!=='overlay').map(({item,key})=>reserve(item,key));
    const space = reserves.length ? 'max('+reserves.join(',')+')' : '0px';
    const rules = [rule(block,{position:'relative','anchor-scope':anchorName+', --huijing-theme-controls-rail, --huijing-theme-controls-head, --huijing-theme-controls-neighbor, --huijing-theme-controls-content','--huijing-metadata-space':space}),
      rule(text,{'anchor-name':anchorName+', --huijing-theme-controls-content'}),
      rule(guarded+' > .mes_text',{'margin-block-start':'var(--huijing-metadata-space)'}),
      rule(active,{position:'absolute','position-anchor':anchorName,'z-index':4,
        'inset-inline-start':'anchor(left)','inset-inline-end':'anchor(right)','inset-block-end':'auto',
        'inline-size':'max-content','max-inline-size':'anchor-size(width,100%)',
        'box-sizing':'border-box','white-space':'normal','overflow-wrap':'anywhere',
      })];
    for (const {item,key} of reading) {
      const target=line+' > '+nodes[key]+':not(:empty,[hidden],.displayNone)';
      rules.push(rule(target,{
        'inset-block-start':'calc(anchor(top) - var(--huijing-metadata-space) + '+length(item.y ?? 0)+')',
        ...margins(item.align ?? 'left',0,'overlay'),
        ...(item.widthMode==='manual'&&item.width!==undefined ? {'inline-size':scale?
          'min(anchor-size(width,100%),'+length(item.width)+')':
          'calc(anchor-size(width,100%) * '+(item.width/100)+')'} : {}),
        translate:length(item.x ?? 0)+' 0px',
        ...(item.align ? {'text-align':item.align} : {}),
      }));
    }
    // The native timestamp is usually a single element. Keep the optional
    // native status icon in the heading rather than hide it or duplicate it.
    out.push('@supports '+support+'{'+rules.join('\n')+'}');
    warn('metadata.'+role+'.reading',label+'放在正文区域顶部','浏览器支持 CSS 锚点时保留正文定位；其他浏览器沿用原位置。','conditional');
    if (reading.length>1 && reading.some(({item})=>item.flow!=='overlay'))
      warn('metadata.'+role+'.reserve',label+'的正文留位','独立主题按设置的字号留位，特别长的姓名换行后可能需要增加留白。','fallback');
  }
  if(usesLineWidth)out.unshift(
    '@property --huijing-metadata-factor{syntax:"<number>";inherits:true;initial-value:1}',
    '@property --hj-heading-measure{syntax:"<length>";inherits:true;initial-value:0px}');
  return out.join('\n').replace(/html (?=#sheld)/g,avatarLayoutFallback+' ');
}
