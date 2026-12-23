import {artworkKind} from './send-icon-assets.mjs';
import {validImageUrl} from './image-sources.mjs';
import {clearIcon} from './button-readability.mjs';
import {dataUrlToBlob} from './image-processing.mjs';
import {BUILTIN_ICONS} from './send-icon-assets.mjs';
import {SEND_BUTTON_GLYPHS} from './send-tools.mjs';

export function buttonIconArtwork(kind,href){
  const image = 'url('+JSON.stringify(href)+') center/contain no-repeat!important';
  return kind === 'icon' ? 'background:currentColor!important;mask:'+image : 'background:'+image;
}

export function sendIconCss(scope,settings,sizing,resolveImage,resolveBuiltin=id=>BUILTIN_ICONS[id]?.url) {
  const size = sizing?.iconSize === undefined ? 'var(--bottomFormIconSize,22px)' : sizing.iconSize+'px';
  const extent = sizing?.size === undefined ? size : 'min('+size+','+sizing.size+'px)';
  const base = 'content:""!important;display:inline-block!important;width:'+extent+'!important;height:'+extent+'!important;flex:none!important;vertical-align:middle!important;pointer-events:none!important';
  return Object.entries(settings?.buttons ?? {}).map(([id,{kind,id:source}])=>{
    const glyph = SEND_BUTTON_GLYPHS[id];
    const href = kind === 'icon' ? resolveBuiltin(source) : resolveImage(settings.images[source]?.image);
    if (!glyph || !href) return '';
    const art = buttonIconArtwork(artworkKind({kind,id:source}),href);
    return clearIcon(scope,glyph)+scope+' '+glyph+'::before{'+base+';'+art+'}';
  }).join('\n');
}

export function createButtonIconPaint(view,scope,renderCss) {
  const urls = new Map();
  function cleanup(keep) {
    for (const [source,url] of urls) if (!keep.has(source)) {
      view.URL.revokeObjectURL(url);
      urls.delete(source);
    }
  }
  return (settings,sizing)=>{
    const keep = new Set();
    const css = renderCss(scope,settings,sizing,source=>{
      if (!source) return '';
      if (validImageUrl(source)) return source;
      keep.add(source);
      if (!urls.has(source)) urls.set(source,view.URL.createObjectURL(dataUrlToBlob(source)));
      return urls.get(source);
    });
    cleanup(keep);
    return css;
  };
}

export function createSendIconPaint(view,scope) {
  return createButtonIconPaint(view,scope,sendIconCss);
}
