import {artworkKind} from './send-icon-assets.mjs';
import {clearIcon} from './button-readability.mjs';
import {TAVERN_PAGES} from './tavern-page-roots.mjs';
import {BUILTIN_ICONS,normalizeButtonIcons,replaceButtonIcon} from './send-icon-assets.mjs';
import {buttonIconArtwork,createButtonIconPaint} from './send-icon-style.mjs';

export const TOPBAR_ICONS = Object.freeze({
  presets:'预设',connection:'API 连接',formatting:'回复格式',worldbook:'世界书',settings:'用户设置',
  backgrounds:'背景',extensions:'扩展',personas:'用户人设',characters:'角色卡',
});
export const topIconObjectId = page=>'topIcon:'+page;
export const topbarToggle = page=>'#top-settings-holder > '+TAVERN_PAGES[page].opener+' > .drawer-toggle';
export const topbarIconGlyph = page=>topbarToggle(page)+' > .drawer-icon';

export function normalizeTopIcons(settings) {
  return normalizeButtonIcons(settings,TOPBAR_ICONS,'酒馆顶栏图标素材设置无效。');
}

export function replaceTopIcon(settings,page,asset,createId) {
  return replaceButtonIcon(settings,page,asset,normalizeTopIcons,createId);
}

export function topbarIconCss(scope,settings,_options,resolveImage,resolveBuiltin=id=>BUILTIN_ICONS[id]?.url) {
  const css = [];
  for (const [page,{kind,id}] of Object.entries(settings?.buttons ?? {})) {
    if (!Object.hasOwn(TOPBAR_ICONS,page)) continue;
    const href = kind === 'icon' ? resolveBuiltin(id) : resolveImage(settings.images[id]?.image);
    if (!href) continue;
    const target = scope+' '+topbarIconGlyph(page);
    css.push(clearIcon(scope,topbarIconGlyph(page),{opaque:false}),target+':not(.openIcon):not(:hover):not([aria-disabled=true],.disabled){opacity:.86!important}');
    css.push(target+'{position:relative}',target+'::before{visibility:hidden!important}',
      target+'::after{content:"";position:absolute;inset:50% auto auto 50%;width:var(--huijing-v2-topbar-glyph-size,1em);height:var(--huijing-v2-topbar-glyph-size,1em);transform:translate(-50%,-50%);pointer-events:none;'+buttonIconArtwork(artworkKind({kind,id}),href)+'}');
    if (page === 'connection') {
      const offline = scope+' '+topbarToggle(page)+':has(> #API-status-top:is(.fa-plug-circle-exclamation,.redOverlayGlow))';
      css.push(offline+'{position:relative}',offline+'::after{content:"!" / "";position:absolute;inset:1px 1px auto auto;display:grid;place-items:center;'+
        'width:13px;height:13px;border-radius:50%;background:#ad263a;color:#fff;font:700 10px/1 sans-serif;box-shadow:0 0 0 1px #fff;pointer-events:none}');
    }
  }
  return css.join('\n');
}

export function createTopbarIconPaint(view,scope) {
  return createButtonIconPaint(view,scope,topbarIconCss);
}
