import {PAGE_ROOTS} from './page-style.mjs';
import {PAGE_HEADER_PAGES} from './page-headers.mjs';
import {footerKey} from './footer.mjs';
import {captionKey} from './captions.mjs';
import {WORKSHOP_ICON_URL} from './workshop-entries.mjs';
import {createDesktopDirectory,DESKTOP_DIRECTORY_STYLE} from './desktop-workbench-directory.mjs';
export const COMMON_PARTS=[['text','界面文字'],['panel','面板'],['heading','分区标题'],['button','按钮'],['field','输入框与下拉框']];
export const PAGE_STYLE_REGIONS=['page-common','page-header','page-content'];
export const REGION_NAMES={'page-bai':'柏宝箱','page-common':'页面基础','page-header':'页面头部','page-content':'内容分组',common:'全局基础','home-design':'首页设计',overall:'卡片整体',header:'消息卡片 / 头像区',body:'消息卡片 / 正文',reasoning:'消息卡片 / 思维',footer:'消息卡片 / 尾部区',native:'消息按钮与信息',input:'共用输入区',topbar:'顶栏与工具',qr:'快捷回复 · 未接入'};
export const PAGE_NAMES={home:'首页和全局',chat:'聊天',presets:'预设',connection:'API',worldbook:'世界书',settings:'设置',backgrounds:'背景',extensions:'扩展',personas:'人设',characters:'角色',formatting:'回复格式'};
export const LAYER_REGIONS=['overall','header','reasoning','footer','input'];
const GLOBAL_REGIONS=['common','topbar','input','page-header','home-design'];
const CHAT_REGIONS=['overall','header','body','reasoning','footer','native'];
const COMMON_KINDS=[...COMMON_PARTS,['glass','玻璃效果']];
const HEADER_KINDS=[['base','基础'],['scene-images','图片与形状'],['scene-texts','文字']];
const REGION_KINDS={
 'page-common':COMMON_KINDS,
 common:COMMON_KINDS,
 'page-bai':[['group','分组'],['entry','条目']],
 overall:[['card','整体样式'],['image','消息装饰']],
 header:[['region','区域设置'],['avatar','头像与相框'],['name','名字'],['time','时间'],['text','自定义文案'],['image','图片素材']],
 footer:[['text','自定义文案'],['image','图片素材']],
 topbar:[['surface','顶栏整体'],['icons','按钮图标']],
 input:[['surface','输入外框'],['text','输入文字与输入框'],['placeholder','输入框自定义文案'],['tools','工具与发送'],['image','图片素材']],
 native:[['actions','编辑与更多按钮'],['info','楼层信息'],['swipe','回复翻页']],
 reasoning:[['entry','思维入口'],['reason-body','思维正文'],['reason-actions','操作按钮'],['image','图片素材']],
};
export function editKinds(page,region){
 if(region==='page-header')return page==='home'?[...HEADER_KINDS,['native-home','酒馆文字与按钮']]:HEADER_KINDS;
 if(region==='page-content'){
  if(page==='worldbook')return [['surface','条目卡片'],['heading','条目标题']];
  if(page==='presets')return [['surface','提示词条目'],['tip','滑块提示']];
 }
 return REGION_KINDS[region]||[];
}
function editRegions(page){
 const ids=page==='home'?GLOBAL_REGIONS:page==='chat'?CHAT_REGIONS:page==='presets'?[...PAGE_STYLE_REGIONS,'page-bai']:['settings','worldbook'].includes(page)?PAGE_STYLE_REGIONS:['page-common','page-header'];
 return ids.map(id=>[id,id==='page-content'?(page==='worldbook'?'条目卡片':page==='presets'?'内容分组':'设置分组'):REGION_NAMES[id].split(' / ').at(-1)]);
}
export const supportsLayers=ui=>ui.region==='page-header'||(ui.page==='chat'||ui.page==='home')&&LAYER_REGIONS.includes(ui.region);
export function createWorkbenchState(){return {page:'chat',viewPage:'chat',commonPart:'text',region:'header',kind:'region',object:'region',mode:'edit',split:55,narrow:false,mobileView:'adjust',mobileSplit:54,layoutEditing:false,libraryExpanded:false,toolbarCollapsed:false};}
export function layerRegion(layer){return layer?.anchor==='input'?'input':layer?.anchor==='footer'?'footer':layer?.anchor?.startsWith('reasoning-')?'reasoning':layer?.anchor==='message'?'overall':'header';}
export function matchingLayers(layers,region){return layers.filter(l=>layerRegion(l)===region);}

const EMPTY_LAYER_TITLES = {
 overall: '消息装饰',
 header: '头像区图片',
 footer: '尾部图片',
 input: '输入区图片',
 reasoning: '思维图片',
};
const visibleObjectName = (item) => item.name + (item.visible ? '' : ' · 已隐藏');

export function describeWorkbenchObjects(config, { mode, page, region, kind, object }) {
 if (mode !== 'edit') return null;
 if (region === 'page-header' && Object.hasOwn(PAGE_HEADER_PAGES, page)) {
  if (kind !== 'scene-images' && kind !== 'scene-texts') return null;
  const scene = config.pageHeaders[page].scene;
  const layers = kind === 'scene-images' ? scene.images : scene.texts;
  return {
   items: layers.map((item) => [item.id, visibleObjectName(item)]),
   title: PAGE_HEADER_PAGES[page] + ' / 页面头部',
  };
 }
 if (page !== 'chat' && page !== 'home') return null;
 if (kind === 'image' && Object.hasOwn(EMPTY_LAYER_TITLES, region)) {
  const layers = matchingLayers(config.layers, region);
  return {
   items: layers.map((item) => [item.id, item.name]),
   title: layers.find((item) => item.id === object)?.name || EMPTY_LAYER_TITLES[region],
  };
 }
 if (kind === 'text' && (region === 'footer' || (region === 'header' && !['name', 'time'].includes(object)))) {
  const footer = region === 'footer';
  const captions = footer ? config.footerCaptions : config.captions;
  const keyFor = footer ? footerKey : captionKey;
  return {
   items: captions.map((item) => [keyFor(item.id), visibleObjectName(item)]),
   title: captions.find((item) => keyFor(item.id) === object)?.name ?? (footer ? '尾部文案 · 默认空' : '文案'),
  };
 }
 return null;
}

export function normalizeSelection(ui,layers,captions=[],footerCaptions=[]){
  if(ui.kind==='image'&&!matchingLayers(layers,ui.region).some(l=>l.id===ui.object))ui.object=matchingLayers(layers,ui.region)[0]?.id||'';
  if(ui.region==='footer'&&ui.kind==='text'&&!footerCaptions.some(c=>footerKey(c.id)===ui.object))ui.object=footerCaptions[0]?footerKey(footerCaptions[0].id):'';
  if(ui.region==='header'&&ui.kind==='text'&&!['name','time',...captions.map(c=>captionKey(c.id))].includes(ui.object))ui.object=captions[0]?captionKey(captions[0].id):'caption';
}
export function layoutWidths(viewport,requested){
  const available=Math.max(1,viewport-48),minimum=viewport<=1000?330:360;
  const share=Math.max(35,Math.min(65,Math.floor((100-minimum/available*100)),Number(requested)));
  const panel=Math.max(minimum,available*(100-share)/100);return {share,panel,previewRight:panel+34};
}
export function mobileLayoutShare(value){return Math.max(20,Math.min(75,Number.isFinite(Number(value))?Number(value):54));}
export function mobileGeometry(height,top=130,expanded=false,offset=0,compact=false,safeBottom=0,{share=54,fullscreen=false,editing=false}={}){
 const h=Math.max(1,Number(height)||1),y=Math.max(0,Number(offset)||0),head=Math.min(Math.max(0,top),Math.max(0,h-100));
 const dock=8+Math.max(0,Number(safeBottom)||0),space=Math.max(0,h-head-dock-12);
 const sheet=!expanded?0:compact||fullscreen?space:Math.min(space,Math.max(Math.min(140,space),Math.min(Math.max(0,space-100),space*(100-mobileLayoutShare(share))/100)));
 return {top:y+head,height:Math.max(0,space-sheet-(editing?32:0)),sheet,panelTop:y+h-dock-sheet,space,share:space?(space-sheet)/space*100:54,offset:y,viewport:h};
}
export function groupPropertySurfaces(container) {
 const boundaries='.name-settings,fieldset,dialog,[role="dialog"],[data-property-standalone]';
 const children=[...container.children];
 let surface;
 for (const [index,child] of children.entries()) {
  if (child.matches(boundaries)) {
   surface=undefined;
  } else if (child.classList.contains('property-heading')) {
   surface=undefined;
   const next=children[index+1];
   if (!next || next.matches(boundaries) || next.classList.contains('property-heading')) continue;
   surface=container.ownerDocument.createElement('section');
   surface.className='property-surface';
   child.before(surface);
   surface.append(child);
  } else {
   surface?.append(child);
   }
 }
}

const CLASSIC_PROPERTY_COLORS = '--property-surface:#f7f6f4;--property-field:#fff;--property-field-border:#b7b4ae';

const STYLE=`
.mobile-location,.mobile-position,.edit-directory,.caption-selector-label.mobile-object-selector,.header-canvas-mobile-heading,.image-add-toggle,.mobile-icon-reset,.icon-current-label,.icon-current-default{display:none}
.desktop-position{display:none}
.object-controls,.icon-current-row{display:contents}
.region-tools{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:4px;margin-top:2px}
.region-tools button{min-height:44px;padding:4px 9px;border-color:transparent;background:transparent;color:var(--accent);font-size:var(--wb-font-label);text-decoration:underline;text-underline-offset:.2em}
.region-tools button:hover:not(:disabled){background:#eeefe9}
.property-surface{display:contents}
.material-picker-actions{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-block:4px}
.material-picker-actions>:is(.material-filters,.material-add-actions){margin:0}
.material-picker-actions>.material-add-actions{margin-inline-start:auto}
.material-picker-actions>.material-add-actions>button{min-height:44px}
.composition-layer-title{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-block:12px 6px}
.composition-layer-title h3{margin:0;min-width:0;overflow-wrap:anywhere;font-size:var(--wb-font-body)}
.composition-layer-title>.actions{margin-inline-start:auto}
.composition-image-sizing-actions{display:flex;align-items:end;flex-wrap:wrap;gap:8px}
.composition-image-sizing-actions>.field{flex:1 1 110px}
.fields .kind-tabs:has(>[data-avatar-tab]){margin-block-start:8px;gap:8px}
.image-size-value{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:8px;min-width:0}
.image-size-value>select{width:auto;max-width:100%}
.image-size-value>.unit{color:var(--muted)}
.composition-image-sizing-actions :is(button,select),.image-size-value>:is(input,select){min-height:36px}
.fields>.property-surface:first-child>.property-heading{border-top:0;margin-top:2px}
.fields>.property-surface>p{overflow-wrap:anywhere}
@media(min-width:701px){.fields>.name-settings:first-child>.name-setting-section:first-child>.property-heading{border-top:0;margin-top:2px}}
:host{all:initial;font:14px/1.5 system-ui,"Microsoft YaHei",sans-serif;--wb-font-body:14px;--wb-font-label:12px;--wb-font-title:16px;color:#303330;--wb-share:55;--wb-safe-bottom:env(safe-area-inset-bottom,0px);--line:#deded7;--paper:#fffefb;--muted:#73766f;--accent:#526c5c}*{box-sizing:border-box}button,input,select,textarea{font:inherit;font-size:var(--wb-font-body);color:inherit}button,select{cursor:pointer}button{min-height:36px;border:1px solid var(--line);border-radius:0;background:var(--paper);padding:7px 12px}button:hover:not(:disabled){background:#eeefe9}button:disabled{opacity:.4;cursor:default}button[aria-pressed=true],button.primary{background:var(--accent);border-color:var(--accent);color:white}button[aria-pressed=true]:hover:not(:disabled),button.primary:hover:not(:disabled){background:#425b4b;border-color:#425b4b;color:white}button:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible,summary:focus-visible{outline:2px solid var(--accent);outline-offset:2px}input,select,textarea{width:100%;min-width:0;border:1px solid var(--line);border-radius:0;background:white;padding:6px 8px;font-size:var(--wb-font-body);line-height:1.4}input[type=color]{height:36px;padding:3px}input[type=range]{padding:0;border:0;accent-color:var(--accent)}.hidden,[hidden]{display:none!important}
.launcher{--launcher-safe-left:env(safe-area-inset-left,0px);--launcher-safe-right:env(safe-area-inset-right,0px);--launcher-safe-top:env(safe-area-inset-top,0px);--launcher-safe-bottom:env(safe-area-inset-bottom,0px);position:fixed;right:8px;bottom:24px;z-index:20000;width:52px;min-width:52px;height:44px;padding:0;border:1px solid #adbdad;border-radius:22px;background:#344d42;box-shadow:0 3px 14px #0003;touch-action:none;user-select:none;cursor:grab}
.launcher:hover:not(:disabled){background:#425e50}.launcher:focus-visible{outline-color:#d7e2d6;box-shadow:0 0 0 4px #344d42}.launcher[data-dragging=true]{cursor:grabbing}
.launcher img{position:absolute;inset:0;width:26px;height:26px;margin:auto;pointer-events:none}
.bar{position:fixed;left:18px;right:18px;top:14px;min-height:58px;z-index:20030;display:flex;gap:8px;align-items:center;padding:10px 14px;background:var(--paper);border:1px solid var(--line);border-radius:0;box-shadow:0 4px 22px #0001}.bar>#collapse-toolbar{order:0}.bar #full-view{order:1}.bar>#undo{order:2}.bar #mode-library{order:3}.bar #save{order:4}.bar #apply-live{order:5}.bar>.desktop-scheme{order:6}.bar strong{font-size:var(--wb-font-title);font-weight:600;white-space:nowrap}.bar .spacer{flex:1}.bar .status{font-size:var(--wb-font-label);color:var(--muted)}.bar details{position:relative}.bar summary{cursor:pointer;list-style:none;padding:7px 12px;min-height:36px;border:1px solid var(--line);border-radius:0}.bar summary::-webkit-details-marker{display:none}.bar .menu{position:absolute;top:calc(100% + 8px);right:0;width:250px;max-height:calc(var(--wb-vv-height,100dvh) - 100px);overflow:auto;overscroll-behavior:contain;touch-action:pan-y;display:grid;grid-template-columns:minmax(0,1fr);gap:6px;padding:12px;border:1px solid var(--line);background:var(--paper);border-radius:0;box-shadow:0 8px 30px #0002}.bar .menu button{text-align:left;min-width:0;min-height:44px;white-space:normal;overflow-wrap:anywhere}.bar .menu>label,.bar .menu>section,.bar .menu>.menu-wide{grid-column:1/-1}.bar .menu label:has(>input[type=checkbox]){display:flex;flex-direction:row;align-items:center;gap:8px;min-height:44px}.bar .menu input[type=checkbox]{width:20px;height:20px;min-height:20px;flex:0 0 20px;margin:0;padding:0}.bar .menu [data-workshop-entry-settings] .checkbox_label{min-height:44px;flex-wrap:wrap}.bar .menu [data-workshop-entry-hint]{flex-basis:100%}.bar .menu label{display:grid;gap:5px;font-size:var(--wb-font-label)}.bar .menu .field{padding-top:0}.bar .menu .menu-divider{height:1px;background:var(--line);margin:3px 0}.bar .menu .entry-settings>summary{display:flex;justify-content:space-between;align-items:center;min-height:44px;font-size:var(--wb-font-body);padding:8px 12px}.bar .menu .entry-settings>summary::after{content:"⌄";color:var(--muted)}.bar .menu .entry-settings[open]>summary::after{content:"⌃"}.bar .menu .entry-settings>section{padding:4px 10px}.bar .menu input[type=checkbox]{accent-color:var(--accent)}.mobile-work{display:block}
.panel{position:fixed;right:18px;top:88px;bottom:auto;height:calc(var(--wb-vv-height,100dvh) - 106px);width:var(--wb-panel-width,400px);min-width:330px;z-index:20010;background:var(--paper);border:1px solid var(--line);border-radius:0;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 4px 22px #0001}.panel-head{padding:12px 14px;border-bottom:1px solid var(--line);background:#f5f5ef;flex:none}.scope-controls{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px;align-items:end}.scope-controls[data-single=true]{grid-template-columns:1fr}.scope-controls>button{padding:5px 2px;min-height:44px;font-size:var(--wb-font-label)}.scope-controls label{display:grid;gap:4px;font-size:var(--wb-font-label);color:var(--muted)}.scope-controls select{color:#303330;min-height:40px}.wb-main{display:flex;min-height:0;flex:1}.inspector{display:flex;flex-direction:column;min-width:0;min-height:0;flex:1;overflow:auto;overscroll-behavior:contain}.inspector-head,.selection{flex:none}.selection{padding:12px 16px 0}.inspector-head{display:flex;align-items:center;gap:4px;padding:6px 16px 2px}.inspector-head #material-back{flex:none;width:44px;min-height:44px;font-size:var(--wb-font-label);padding:6px 0}.inspector-head #material-title{flex:1;min-width:0;font-size:var(--wb-font-body);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.inspector-head .library-expand{flex:none;width:44px;height:44px;min-height:44px;padding:11px}.material-categories,.material-filters{flex-wrap:nowrap;gap:4px}.inspector-head .material-categories{flex:1;min-width:0}.inspector-head .material-categories button{flex:1;min-width:44px;padding:6px 0}.material-categories button,.material-filters button{min-height:44px;padding:6px 12px;font-size:var(--wb-font-label)}.material-filters{margin-top:4px;margin-bottom:4px}.panel[data-mobile-view=library] .icon-library-tabs{margin:4px 0}.panel[data-mobile-view=library] .icon-library-tabs button{min-height:44px}.library-expand svg{display:block;width:20px;height:20px}.library-expand[aria-pressed=true] .expand-icon,.library-expand[aria-pressed=false] .restore-icon{display:none}.panel[data-library-expanded=true]{left:18px;right:18px;width:auto;min-width:0}:host([data-library-expanded=true])>.splitter,:host([data-full-view=true])>.splitter,:host([data-full-view=true])>.panel{display:none}:host([data-toolbar-collapsed=true])>.bar{display:none}:host([data-toolbar-collapsed=true])>.launcher.hidden{display:block!important;z-index:20040}
.kind-tabs,.object-list{display:flex;gap:5px;flex-wrap:wrap;margin-bottom:8px}.kind-tabs button,.object-list button{font-size:var(--wb-font-label);padding:6px 9px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.object-list:empty,.selection-actions:empty{display:none}.object-list{max-height:100px;overflow:auto}.object-list[data-caption-selector=true]{display:block;max-height:none;overflow:visible}.caption-selector-label{display:flex;align-items:center;gap:8px;font-size:var(--wb-font-label)}.caption-selector-label>span{flex:none}.caption-selector-label select{flex:1;min-width:0}.selected-title{font-size:var(--wb-font-label);color:var(--muted);margin:0;padding-bottom:8px;border-bottom:1px solid var(--line)}.fields{padding:0 16px 18px;min-width:0}.field{display:flex;flex-direction:column;gap:4px;padding-top:10px;font-size:var(--wb-font-label)}.field-title{display:flex;justify-content:space-between;gap:8px}.field-title output,.hint{color:var(--muted)}.hint{font-size:var(--wb-font-label);margin:10px 0}.actions{display:flex;gap:7px;flex-wrap:wrap}.wb-bottom{padding:8px 14px;border-top:1px solid var(--line);display:flex;gap:5px;align-items:center;font-size:var(--wb-font-label);flex:none}.wb-bottom input{flex:1}.splitter{position:fixed;top:88px;bottom:18px;right:calc(var(--wb-panel-width,400px) + 20px);width:10px;z-index:20011;background:#e5e6de;cursor:col-resize;touch-action:none;border-radius:0}.splitter:after{content:'';display:block;width:3px;height:38px;background:#aeb4a9;margin:calc(40vh - 50px) auto;border-radius:0}.avatar-preview{margin-top:14px;font-size:var(--wb-font-label)}.avatar-preview summary{cursor:pointer;padding:8px 0}.upload-feedback:empty,#notice:empty{display:none}.upload-feedback{font-size:var(--wb-font-label);line-height:1.6;overflow-wrap:anywhere;background:#f3f4ed;padding:8px 10px;border-radius:0;margin-top:7px}.upload-feedback p{margin:3px 0}.placeholder{padding:15px 0}.source-section{margin-bottom:18px}.source-section h3{font-size:var(--wb-font-body);font-weight:600}.body-placeholder{padding:24px;background:var(--paper);border-radius:0;text-align:center;color:var(--muted)}#notice{font-size:var(--wb-font-label);margin:0;padding:6px 14px}.mobile-layout-entry,.mobile-layout-toolbar,.mobile-splitter{display:none}
.control-row{display:grid;align-items:center;gap:6px;min-width:0;width:100%}.numeric-row{grid-template-columns:64px auto minmax(32px,1fr)}.numeric-row .control-unit{font-size:var(--wb-font-label);color:#6e7b74;white-space:nowrap}.control-row>.number-input,.control-row>.hex-input{width:100%;min-width:0}.control-row>input[type=range]{width:100%;min-width:0;margin:0}.numeric-row.position-nudge{grid-template-columns:minmax(64px,1fr) auto 44px 44px}.position-nudge>input[type=range]{grid-column:1/-1}.position-nudge>.nudge-button{min-width:44px;min-height:44px;padding:6px;font-size:20px}.color-row{grid-template-columns:minmax(0,1fr) 36px}.color-row>input[type=color]{width:36px}.paired-fields{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px;min-width:0}.paired-fields>.field{min-width:0}.font-link-group{min-width:0;margin:12px 0 0;padding:3px 10px 9px;border:1px solid #dde4dc;display:grid;grid-template-columns:minmax(0,1fr);gap:6px}.font-link-group>.property-heading{border:0;margin:0;padding:0 4px;font-size:var(--wb-font-label)}.font-link-group>.field{padding-top:0}.font-link-group>button{justify-self:start}.font-link-group>.hint{margin:0}.field,.field-title{overflow-wrap:anywhere;min-width:0}.property-heading{font-size:var(--wb-font-body);font-weight:600;border-top:1px solid #dde4dc;padding-top:12px;margin:14px 0 0}.fields>.property-heading:first-child{border-top:0;margin-top:2px}.fields>p,.fields .hint{overflow-wrap:anywhere}.wb-bottom #wb-split-number{flex:0 0 56px;width:56px;padding:4px}.wb-bottom #wb-split{flex:1;min-width:32px;margin:0}.wb-bottom output{white-space:nowrap;font-size:var(--wb-font-label)}
.region-layer-list{display:grid;gap:9px;padding:12px 0}.region-layer-row{min-width:0;border:1px solid #dde4dc;border-radius:0;background:#fff;padding:6px}.region-layer-row.selected{border-color:#7d9a78;background:#f1f6ed}.region-layer-row .layer-select{display:block;width:100%;min-width:0;min-height:44px;padding:8px;text-align:left;overflow-wrap:anywhere;border:0;background:transparent;color:#30483e}.region-layer-row .layer-select[aria-pressed=true]{font-weight:600;background:transparent;color:#30483e}.region-layer-row>.actions{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;padding:4px 0 0}.region-layer-row>.actions button{min-width:0;min-height:44px;font-size:var(--wb-font-label);padding:6px 2px}

@media(max-width:1000px){.bar .status{display:none}.bar strong{font-size:var(--wb-font-body)}.bar{gap:6px}.panel{min-width:330px}}
@media(min-width:701px){
 .panel-head{display:grid;grid-template-columns:repeat(2,minmax(0,1fr)) auto;grid-template-rows:auto auto;column-gap:8px;align-items:start}
 .panel-head:has(.region-tools[hidden]){grid-template-columns:repeat(2,minmax(0,1fr))}
 .scope-controls{grid-area:1/1/3/3}
 .scope-controls[data-single=true]{grid-column:1/-1}
 .scope-controls label{min-width:0}
 .desktop-position{display:block;grid-area:1/2/2/-1;margin-inline-start:calc(2em + 6px);min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:var(--wb-font-label);color:#344d42}
 .desktop-position::before{content:'›';margin-inline-end:5px;color:var(--muted)}
 .panel-head .region-tools{grid-area:2/3;align-self:end;gap:3px;flex-wrap:nowrap;margin:0 0 2px}
 .panel-head .region-tools button{min-height:36px;padding:4px 5px;white-space:nowrap;text-decoration:none}
 .selection>.kind-tabs{gap:2px 8px}
 .selection>.kind-tabs button{border-color:transparent;border-bottom-width:2px;background:transparent;color:#52584f}
 .selection>.kind-tabs button[aria-pressed=true],
 .selection>.kind-tabs button[aria-pressed=true]:hover:not(:disabled){border-color:transparent;border-bottom-color:var(--accent);background:transparent;color:#344d42}
 .selection>.kind-tabs button:hover:not(:disabled){background:#eeefe9}
 .fields .kind-tabs button[aria-pressed=true],
 .fields .kind-tabs button[aria-pressed=true]:hover:not(:disabled){background:#e9eee9;border-color:#b6c4b8;color:#344d42}
 .wb-bottom .split-caption{white-space:nowrap}
 #wb-preview-width{margin-inline-start:4px;color:var(--muted)}
 .fields[data-property-surfaces] .font-link-group>legend{float:inline-start}
 :host(:not([data-workbench-skin=bird])){${CLASSIC_PROPERTY_COLORS};--property-surface:#e3e8e3;--property-field-border:#b8c3b9}
 :host(:not([data-workbench-skin=bird])) .fields[data-property-surfaces]>.property-surface{display:block}
 :host(:not([data-workbench-skin=bird])) .fields[data-property-surfaces]>:is(.property-surface,.font-link-group,.name-settings){margin:12px 0 0}
 :host(:not([data-workbench-skin=bird])) .fields[data-property-surfaces]>:is(.property-surface,.font-link-group,.name-settings):first-child{margin-block-start:0}
 :host(:not([data-workbench-skin=bird])) .fields[data-property-surfaces] .name-settings{display:grid;gap:12px}
 :host(:not([data-workbench-skin=bird])) .fields[data-property-surfaces] :is(.property-surface,.font-link-group,.name-setting-section){min-width:0;padding:10px 12px;border:0;background:var(--property-surface)}
 :host(:not([data-workbench-skin=bird])) .fields[data-property-surfaces] .name-settings>:is(.name-setting-section,.font-link-group){margin:0}
 :host(:not([data-workbench-skin=bird])) .fields[data-property-surfaces] :is(.property-surface,.font-link-group,.name-setting-section)>.property-heading{border:0;margin:0;padding:0 0 4px;font-size:var(--wb-font-body)}
 :host(:not([data-workbench-skin=bird])) .fields[data-property-surfaces] :is(.property-surface,.font-link-group,.name-setting-section) :is(select,textarea,input[type=text],input[type=number],input[type=url],input:not([type])):not(:disabled):not([aria-invalid=true]):not(:where(dialog *,[role=dialog] *)){background:var(--property-field);border-color:var(--property-field-border)}
}
@media(max-width:700px){
 .composition-image-sizing-actions :is(button,select),.image-size-value>:is(input,select){min-height:44px}
 .fields[data-property-surfaces]{${CLASSIC_PROPERTY_COLORS};background:#fff}
 .fields[data-property-surfaces]>.property-surface{display:block}
 .fields[data-property-surfaces]>:is(.property-surface,.font-link-group,.name-settings){margin:8px 0 0}
 .name-settings{display:grid;grid-template-columns:minmax(0,1fr);gap:8px}
 .fields[data-property-surfaces]>:is(.property-surface,.font-link-group),
 .fields[data-property-surfaces]>.name-settings>:is(.name-setting-section,.font-link-group){min-width:0;padding:10px;border:0;background:var(--property-surface)}
 .fields[data-property-surfaces]>.name-settings>:is(.name-setting-section,.font-link-group){margin:0}
 .fields[data-property-surfaces] :is(.property-surface,.font-link-group,.name-setting-section)>.property-heading{border:0;margin:0;padding:0 0 4px;font-size:var(--wb-font-body)}
 .fields[data-property-surfaces]>.property-heading{border:0;margin:12px 0 0;padding:0}
 .fields[data-property-surfaces] :is(.property-surface,.font-link-group,.name-setting-section) :is(select,textarea,input[type=text],input[type=number],input[type=url],input:not([type])):not(:disabled):not([aria-invalid=true]):not(:where(dialog *,[role=dialog] *)){background:var(--property-field);border-color:var(--property-field-border)}
 .fields[data-property-surfaces] :is(.property-surface,.font-link-group,.name-setting-section) [aria-invalid=true]:not(:where(dialog *,[role=dialog] *)){border-color:#9b4b3e}
button,summary{min-height:44px}select{min-height:40px}input:not([type=range]):not([type=color]),textarea,select{font-size:var(--wb-font-body)}input[type=range]{min-height:32px;touch-action:pan-y}.desktop-card-width{display:none}.bar #narrow{display:none}.bar{top:calc(var(--wb-vv-top,0px) + env(safe-area-inset-top,0px) + 4px);left:6px;right:6px;padding:4px;gap:2px;min-height:52px;border-radius:0}.bar strong,.bar .spacer,.bar>.status{display:none}.bar>button,.bar>details{flex:1 0 max-content;min-width:44px}.bar>#save{flex-grow:1.35}.bar button,.bar summary{padding:6px 2px;font-size:var(--wb-font-label);text-align:center;white-space:nowrap}.bar summary{display:flex;align-items:center;justify-content:center;min-height:44px}.bar .menu{right:0;width:min(280px,calc(100vw - 24px))}.bar .menu button{font-size:var(--wb-font-body);padding:8px 12px}.bar .menu select{font-size:var(--wb-font-body)}.mobile-work{display:block}.panel{left:6px;right:6px;top:auto;bottom:calc(100% - var(--wb-vv-top,0px) - var(--wb-vv-height,100dvh) + 8px + env(safe-area-inset-bottom,0px));width:auto;min-width:0;height:var(--wb-mobile-sheet,42dvh);border-radius:0;box-shadow:0 -4px 18px #0001}.panel[data-mobile-view=preview]{display:none}.panel-head{padding:8px 10px}.scope-controls{gap:6px}.scope-controls label{font-size:var(--wb-font-label);gap:2px}.scope-controls select{padding:5px 8px}.inspector-head{padding:6px 12px 2px}.selection{padding:8px 12px 0}.kind-tabs{flex-wrap:nowrap;overflow:auto;max-width:100%;padding-bottom:3px}.kind-tabs button{flex:none}.object-list{max-height:96px}.fields{padding:0 12px 14px}.wb-bottom,.splitter{display:none}.panel[data-library-expanded=true]{left:6px;right:6px}.mobile-layout-entry{display:block}.mobile-layout-toolbar:not(.hidden){display:flex;align-items:center;gap:8px;flex:none;padding:6px 10px;border-bottom:1px solid var(--line);background:#eeefe8}.mobile-layout-toolbar span{flex:1;font-size:var(--wb-font-label)}.mobile-layout-toolbar button{font-size:var(--wb-font-label)}.mobile-splitter:not(.hidden){display:flex;align-items:center;justify-content:center;position:fixed;left:6px;right:6px;top:calc(var(--wb-mobile-boundary,50dvh) - 44px);height:44px;z-index:20015;background:#e5eadf;border:1px solid #b9c4b3;border-radius:0;cursor:row-resize;touch-action:none;user-select:none;font-size:var(--wb-font-label)}.mobile-splitter:before{content:'↕';font-size:20px;margin-right:8px}.paired-fields{gap:7px}:host .crop-dialog{max-height:calc(var(--wb-vv-height,100dvh) - 16px)}:host([data-wb-compact=true]) .panel-head{display:none}
}
@media(max-width:700px) and (prefers-contrast:more){
 .fields[data-property-surfaces]{--property-field-border:var(--muted)}
}
.bar .menu .menu-group{display:grid;gap:4px}.bar .menu .menu-group+.menu-group{padding-top:7px;border-top:1px solid var(--line)}.bar .menu .menu-group h3{margin:0;padding:3px 0;font-size:var(--wb-font-label);color:var(--muted);font-weight:600}.bar .menu .menu-group>.field{padding-top:0}.bar .menu [data-menu-group=session]>#close{border-color:transparent}
.material-add-actions{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-bottom:8px}.crop-save-choice{display:flex;align-items:center;gap:8px;margin-top:12px;min-height:34px}.crop-save-choice input{width:20px;min-height:20px;height:20px;margin:0;accent-color:var(--accent)}.crop-animation-preview{display:block;margin:12px auto;max-width:100%;max-height:40vh;object-fit:contain}.material-destination{margin:0 0 8px;font-size:var(--wb-font-title);font-weight:600}
@media(max-width:700px){:host .crop-dialog{padding:14px}:host .crop-dialog :is(canvas,.crop-animation-preview){max-height:min(26dvh,220px);margin:8px auto}:host .crop-dialog .field{padding-top:6px}:host .crop-dialog .actions{position:sticky;bottom:0;background:#fffdf8;margin-top:8px;padding:5px 0}
 .panel-head{display:grid;grid-template-columns:minmax(0,1fr) auto auto;align-items:center;gap:4px;padding:2px 8px;background:#fff}
 .panel-head:has(.region-tools[hidden]),.panel[data-directory-open=true] .panel-head{grid-template-columns:minmax(0,1fr) auto}
 .scope-controls,.selection>.kind-tabs{display:none}
 .mobile-position{display:block;min-width:0;padding-inline-start:4px}
 .mobile-location:not([hidden]){display:block;padding:4px 6px;white-space:nowrap;border-color:transparent;background:transparent;min-width:44px;font-size:var(--wb-font-label)}
 .panel-head .region-tools{margin-top:0;gap:0;flex-wrap:nowrap}
 .panel-head .region-tools button{min-width:44px;padding:4px 6px;white-space:nowrap}
 .mobile-position .location-path{display:grid;min-width:0;gap:1px;color:#303330;font-size:var(--wb-font-label);line-height:1.35}
 .location-path span{overflow-wrap:anywhere}
 .location-path .location-ancestors{color:#656661}
 .location-path .location-current,.location-path:has(.location-current[hidden]) .location-ancestors{font-weight:600;color:#303330}
 .mobile-location{color:var(--accent);font-weight:600}
 .location-directory-title{display:none}
 .panel[data-directory-open=true] .wb-main,.panel[data-directory-open=true] .region-tools{display:none}
 .panel[data-directory-open=true] .mobile-position .location-path{display:none}
 .panel[data-directory-open=true] .location-directory-title{display:block;flex:1;font-size:var(--wb-font-body);font-weight:600}
 .edit-directory:not([hidden]){display:flex;flex-direction:column;min-height:0;flex:1;background:#fff}
 .directory-page{display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center;flex:none;gap:12px;padding:6px 12px;background:#f7f6f4;font-weight:600}
 .directory-page select{width:100%;min-width:0;background:#fff;font-weight:400}
 .directory-regions-heading{margin:0;padding:10px 12px 2px;font-size:var(--wb-font-label);color:#656661}
 .directory-choices{min-height:0;overflow:auto;overscroll-behavior:contain;padding:0 12px 10px}
 .directory-choices button{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;font-size:var(--wb-font-body);white-space:normal;background:transparent;border:0;text-align:left}
 .directory-choices button[data-directory-region]{position:relative;padding-inline-start:22px}
 .directory-choices button[data-directory-region]::before{content:'';position:absolute;inset-inline-start:8px;top:50%;width:6px;height:6px;transform:translateY(-50%);background:radial-gradient(circle closest-side,#827c73 86%,transparent 100%)}
 .directory-caret{flex:none;width:7px;height:7px;margin-inline-end:4px;border-top:1px solid currentColor;border-right:1px solid currentColor;transform:rotate(45deg)}
 [data-directory-region][aria-expanded=true]>.directory-caret{transform:rotate(135deg)}
 .directory-region[data-expanded]{background:#f7f6f4}
 .directory-choices button[aria-current]{background:#e9eee9;color:#30483e}
 .directory-choices button:hover:not([aria-current]):not(:disabled){background:#f1f2ef}
 .directory-subgroups{margin:0 8px 6px 14px;padding-left:6px;border-inline-start:2px solid #dedbd6}
 .directory-subgroups-heading,.directory-current{font-size:var(--wb-font-label)}
 .directory-subgroups-heading{padding:0 8px;color:#656661}
 .directory-current{flex:none}
 .object-list[data-mobile-object-selector=true]{display:block;max-height:none;overflow:visible}
 .object-list[data-mobile-object-selector=true]>button[data-object]{display:none}
 .selection:has(.object-list[data-mobile-object-selector=true])>.selected-title{display:none}
 .selected-title[data-repeated-mobile-path]{display:none}
 .caption-selector-label.mobile-object-selector{display:flex}.header-canvas-mobile-heading{display:block}
 .object-controls[data-compact-row]{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:6px;margin-bottom:8px}
 .object-controls[data-compact-row] .object-list{margin:0}
 .object-controls[data-compact-row] .caption-selector-label>span{display:none}
 .object-controls[data-compact-row] .caption-selector-label select{width:100%;min-height:44px}
 .object-controls[data-compact-row] .selection-actions{display:contents}
 .object-controls[data-compact-row] .selection-actions>button{white-space:nowrap;min-width:44px;padding-inline:8px}
 .object-controls[data-compact-row] .selection-actions>[data-compact-action]{font-size:0}
 .object-controls[data-compact-row] .selection-actions>[data-compact-action]::before{content:attr(data-compact-action);font-size:var(--wb-font-label)}
 .object-controls[data-compact-row]:not([data-has-picker]){grid-template-columns:1fr;justify-items:start}
 .object-controls[data-compact-row] .image-add-toggle:not([hidden]){display:block}
 .object-controls .selection-actions>.material-add-actions{display:none;grid-column:1/-1;width:100%;margin:0}
 .object-controls:has(.image-add-toggle[aria-expanded=true]) .selection-actions>.material-add-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}
 .object-secondary-action,.mobile-icon-reset{border-color:transparent;background:transparent;color:var(--accent);text-decoration:underline;text-underline-offset:.2em}
 .icon-current-row{display:flex;align-items:center;justify-content:space-between;gap:8px}
 .icon-current-row .hint{min-width:0;overflow-wrap:anywhere;margin:0}
 .icon-current-label{display:inline}
 .icon-current-default{display:block}
 .mobile-icon-reset{display:inline-block;flex:none}
 .desktop-icon-mode,.fields[data-property-surfaces] .desktop-icon-heading{display:none}
 .fields[data-property-surfaces]>.property-surface:has(>.icon-current-row){padding:0;margin:0;background:none}
 .fields[data-property-surfaces]>.property-surface:has(>.compact-caption-heading){display:grid;grid-template-columns:minmax(0,1fr) auto;padding:0;background:none}
 .property-surface:has(>.compact-caption-heading)>*{grid-column:1/-1}
 .fields[data-property-surfaces] .compact-caption-heading{display:none}
 .property-surface:has(>.compact-caption-heading)>.caption-content{display:contents}
 .caption-content>label{grid-row:1;grid-column:1;align-self:center}
 .caption-content>textarea{grid-row:2;grid-column:1/-1;min-width:0}
 .property-surface:has(>.compact-caption-heading)>.object-secondary-actions{grid-row:1;grid-column:2;justify-content:flex-end}
}
@media(max-width:352px){
 .bar{display:grid;grid-template-columns:repeat(12,minmax(0,1fr))}
 .bar>button{grid-column:span 3}
 .bar>#save,.bar>#apply-live,.bar>.desktop-scheme{grid-column:span 4}
 .bar .menu{max-height:max(0px,calc(var(--wb-vv-height,100dvh) + var(--wb-vv-top,0px) - var(--wb-mobile-tools-top,110px) - var(--wb-safe-bottom) - 10px))}
}
`;
export function workbenchMarkup(){return `<style>${STYLE}${DESKTOP_DIRECTORY_STYLE}
#visible-notice{display:none;position:fixed;z-index:20310;left:16px;bottom:16px;max-width:min(380px,calc(100% - 32px));padding:10px;background:var(--paper);border:1px solid var(--line)}:host([data-full-view=true]) #visible-notice:not(:empty),.bar.hidden~#visible-notice:not(:empty){display:block}</style><button class="launcher" type="button" aria-label="打开绘境·美化工坊，可拖动调整位置" title="点按打开，拖动移到屏幕边缘"><img src="${WORKSHOP_ICON_URL}" alt="" aria-hidden="true" draggable="false"></button><header class="bar hidden"><strong>绘境·美化工坊</strong><span class="spacer"></span><span id="save-state" class="status">当前草稿</span><button id="collapse-toolbar" type="button" aria-label="收起顶部工具栏" title="收起顶部工具栏">收起</button><button id="full-view" aria-pressed="false">预览</button><button id="undo">撤销</button><button id="mode-library" aria-pressed="false">素材库</button><details class="desktop-scheme"><summary>更多</summary><div class="menu"><section class="menu-group" data-menu-group="works"><h3>作品</h3></section><section class="menu-group" data-menu-group="files"><h3>导入与导出</h3><button id="import">导入方案</button><button id="export">导出可编辑方案</button><button id="export-theme">导出酒馆主题</button></section><section class="menu-group" data-menu-group="workspace"><h3>工作台</h3><button id="narrow" aria-pressed="false">390 窄画布</button><button id="layout-adjust" class="mobile-layout-entry menu-wide" type="button">调整工作台高度</button></section><section class="menu-group" data-menu-group="session"><h3>编辑会话</h3><button id="restore">恢复已保存</button><button id="stop-and-close" hidden>停用美化并退出</button><button id="close">退出编辑</button></section></div></details><button id="save">保存草稿</button><input id="import-file" type="file" accept="application/json,.json" hidden></header><div class="splitter hidden" id="wb-splitter" role="separator" aria-label="调整预览与工作台宽度" aria-orientation="vertical" aria-valuemin="35" aria-valuemax="65" aria-valuenow="55" tabindex="0"></div><div class="mobile-splitter hidden" id="wb-mobile-splitter" role="separator" aria-label="调整工作台高度" aria-orientation="horizontal" aria-valuemin="20" aria-valuemax="75" aria-valuenow="54" tabindex="0">拖动分界</div><section class="panel hidden"><div class="mobile-layout-toolbar hidden"><span>调整工作台高度</span><button id="layout-reset" type="button">重置</button><button id="layout-done" class="primary" type="button">完成</button></div><div class="panel-head"><div class="scope-controls"><label class="workspace-page">编辑范围<select id="workspace-page" aria-label="编辑范围">${Object.entries(PAGE_NAMES).map(([id,label])=>`<option value="${id}">${label}</option>`).join('')}</select></label><label>区域<select id="region-select" aria-label="编辑区域"></select></label></div><span class="desktop-position" id="workbench-desktop-position" hidden></span><div class="region-tools" role="group" aria-label="区域工具" hidden><button id="mode-layers" type="button" aria-pressed="false">图层</button><button id="mode-edit" type="button" aria-pressed="true" hidden>属性</button><button id="open-region-combinations" type="button" aria-haspopup="dialog" hidden>区域组合</button></div></div><div class="wb-main"><div class="inspector"><div class="inspector-head"><button id="material-back" type="button" aria-label="返回编辑">返回</button><button id="library-expand" class="library-expand" type="button" aria-label="铺满素材区" title="铺满素材区" aria-pressed="false" hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="expand-icon" d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/><path class="restore-icon" d="M3 8h5V3m13 5h-5V3M8 21v-5H3m13 5v-5h5"/></svg></button></div><div class="selection"><div class="kind-tabs"></div><div class="object-controls"><div class="object-list"></div><div class="selection-actions"></div></div><div class="selected-title"></div></div><div class="fields"></div></div></div><footer class="wb-bottom"><span class="split-caption">分栏</span><input id="wb-split-number" type="number" min="35" max="65" value="55" aria-label="左栏宽度占比数值"><span>%</span><input id="wb-split" type="range" min="35" max="65" value="55" aria-label="左栏宽度占比"><output id="wb-split-value" aria-label="左右分栏比例">55 : 45</output><output id="wb-preview-width" aria-live="off"></output></footer><p class="status" role="status" style="margin:0;padding:5px 14px" id="notice"></p></section><p id="visible-notice" aria-live="polite"></p>`;}
export function createWorkbench(shadow,{onNavigate,onLayout,avatarTabs=[],getAvatarTab,setAvatarTab}={}){
 const ui=createWorkbenchState(),find=s=>shadow.querySelector(s),pageViews=new Map();
 find('.panel-head').insertAdjacentHTML('afterbegin','<div class="mobile-position"><div class="location-path" id="workbench-mobile-position"><span class="location-ancestors"></span><span class="location-current" hidden></span></div><span class="location-directory-title" id="directory-title">选择编辑位置</span></div>');
 find('.panel-head').insertAdjacentHTML('beforeend','<button class="mobile-location" type="button" aria-label="切换编辑位置" aria-describedby="workbench-mobile-position" aria-controls="edit-directory" aria-expanded="false">切换</button>');
 find('.panel-head').insertAdjacentHTML('afterend',`<section class="edit-directory" id="edit-directory" aria-labelledby="directory-title" hidden><label class="directory-page">页面<select id="directory-page">${Object.entries(PAGE_NAMES).map(([id,label])=>`<option value="${id}">${label}</option>`).join('')}</select></label><h3 class="directory-regions-heading" id="directory-regions-heading">区域</h3><div class="directory-choices" role="group" aria-labelledby="directory-regions-heading"></div></section>`);
 const location=find('.mobile-location'),directory=find('.edit-directory'),directoryChoices=find('.directory-choices'),directoryPage=find('#directory-page');
 const setHostProperty=(name,value)=>{if(shadow.host.style.getPropertyValue(name)!==value)shadow.host.style.setProperty(name,value);};
 const win=shadow.ownerDocument.defaultView,mobile=()=>(win?.innerWidth||1200)<=700;let mobileDrag=null,mobileGeom=null,directoryView=null;
 let locationGroup='';
 const desktopDetailsFor=(page,region,kind)=>page==='chat'&&region==='header'&&kind==='avatar'?avatarTabs:[];
 const desktopDirectory=createDesktopDirectory(shadow,{
  pages:PAGE_NAMES,regionsFor:editRegions,kindsFor:editKinds,detailsFor:desktopDetailsFor,
  chooseTarget:(page,region,kind,detail)=>chooseDirectoryTarget(page,region,kind,{detail,focusMobile:false}),
 });
 let responsiveObjectAction=null;
 const objectList=find('.object-list');
 const desktopPosition=find('#workbench-desktop-position');
 const selectionKeys=['page','region','kind','object','mode','mobileView'];
 let renderedObjectView=null;
 function syncObjectAction(){
  if(!responsiveObjectAction)return;
  const {action,desktop}=responsiveObjectAction;
  const target=mobile()?find('.selection-actions'):desktop;
  if(action.parentNode===target)return;
  const restoreFocus=shadow.activeElement===action;
  target.append(action);
  if(restoreFocus)action.focus({preventScroll:true});
 }
 function setResponsiveObjectAction(action){
  if(!action)return;
  responsiveObjectAction={action,desktop:action.parentNode};
  syncObjectAction();
 }
 function setLocationDetail(detail){
  const text=[locationGroup,detail===locationGroup?null:detail].filter(Boolean).join(' › ');
  for(const current of [find('.location-current'),desktopPosition]){
   if(current.textContent!==text)current.textContent=text;
   if(current.hidden!==!text)current.hidden=!text;
  }
  if(desktopPosition.title!==text)desktopPosition.title=text;
  desktopDirectory.updateObject(detail);
 }
 function setPreviewWidth(width){
  const pixels=Math.round(width);
  const output=find('#wb-preview-width'),narrow=find('#narrow');
  const canvasText=`画布 ${pixels} px`;
  const narrowText=ui.narrow&&pixels<390?`390 窄画布 · 当前 ${pixels} px`:'390 窄画布';
  if(output.textContent!==canvasText)output.textContent=canvasText;
  if(narrow.textContent!==narrowText)narrow.textContent=narrowText;
 }
 function setSelectedTitle(title,kinds,items,captionSelector){
  const heading=find('.selected-title');
  if(heading.textContent!==title)heading.textContent=title;
  const hidden=ui.kind==='region'||captionSelector||!title||kinds.some(([,label])=>label===title)||items.some(([,label])=>label===title);
  if(heading.hidden!==hidden)heading.hidden=hidden;
 }
 function syncObjectView(view){
  if(!view||!renderedObjectView)return;
  const {selection,ids,kinds,captionSelector}=renderedObjectView;
  if(selectionKeys.some(key=>ui[key]!==selection[key]))return;
  const {items,title}=view;
  if(items.length!==ids.length||items.some(([id],i)=>id!==ids[i]))return;
  const labels=new Map(items);
  for(const node of objectList.querySelectorAll('button[data-object], select option[value]:not([disabled])')){
   const label=labels.get(node.dataset.object??node.value);
   if(label!==undefined&&node.textContent!==label)node.textContent=label;
  }
  setSelectedTitle(title,kinds,items,captionSelector);
  if(ui.mobileView==='adjust')setLocationDetail(labels.get(ui.object));
 }
 function stopMobileDrag(){const drag=mobileDrag;mobileDrag=null;if(drag&&find('#wb-mobile-splitter').hasPointerCapture?.(drag.id))find('#wb-mobile-splitter').releasePointerCapture(drag.id);}
 function syncPage(){find('#workspace-page').value=ui.page;}
 function setPage(page){
  if(page===ui.page)return;
  finishLayout();ui.libraryExpanded=false;
  pageViews.set(ui.page,{region:ui.region,kind:ui.kind,object:ui.object,commonPart:ui.commonPart});
  ui.page=page;
  Object.assign(ui,pageViews.get(page)||{region:page==='home'?'common':Object.hasOwn(PAGE_ROOTS,page)?'page-common':page==='chat'?'header':'page-header',kind:page==='home'?'text':Object.hasOwn(PAGE_ROOTS,page)?'surface':'region',object:page==='home'?'common':'region',commonPart:'text'});
 }
 function setRegion(region){
  ui.region=region;
  ui.kind=region==='footer'?'text':region==='overall'?'card':region==='reasoning'?'entry':region==='native'?'actions':region==='page-bai'?'group':region==='page-content'?'surface':'region';
  ui.object=region==='header'?'region':region;
 }
 function setKind(kind){
  if((ui.page==='home'&&ui.region==='common')||ui.region==='page-common')ui.commonPart=kind;
  else {
   const metadata=['name','time'].includes(kind);
   ui.kind=metadata?'text':kind;
   ui.object=metadata?kind:kind==='text'?'caption':kind==='avatar'?'ordinary':kind==='region'?'region':kind==='card'?'card':'';
  }
 }
 function currentKind(){
  if((ui.page==='home'&&ui.region==='common')||ui.region==='page-common')return ui.commonPart;
  if(ui.region==='header'&&ui.kind==='text'&&['name','time'].includes(ui.object))return ui.object;
  return ui.kind;
 }
 function choosePage(page){
  if(!Object.hasOwn(PAGE_NAMES,page))return false;
  closeDirectory();
  setPage(page);
  ui.mode='edit';ui.mobileView='adjust';syncPage();onNavigate?.({pageChanged:true});onLayout?.();return true;
 }
 function closeDirectory({focus=false,restoreScroll=true}={}){
  if(!directoryView)return;
  const {inspectorScroll}=directoryView;
  directoryView=null;
  directory.hidden=true;
  find('.panel').dataset.directoryOpen='false';
  location.setAttribute('aria-expanded','false');
  location.textContent='切换';
  location.setAttribute('aria-label','切换编辑位置');
  if(restoreScroll)find('.inspector').scrollTop=inspectorScroll;
  if(focus)location.focus({preventScroll:true});
 }
 function chooseDirectoryTarget(page,region,kind,{detail,focusMobile=true}={}){
  const pageChanged=page!==ui.page;
  const changed=pageChanged||region!==ui.region||(kind&&kind!==currentKind())||(detail&&detail!==getAvatarTab?.())||ui.mobileView!=='adjust';
  closeDirectory({restoreScroll:!changed});
  if(changed){
   setPage(page);
   if(region!==ui.region)setRegion(region);
   if(kind&&kind!==currentKind())setKind(kind);
   if(detail)setAvatarTab?.(detail);
   ui.mode='edit';ui.mobileView='adjust';
   onNavigate?.({pageChanged});
   find('.inspector').scrollTop=0;
   onLayout?.();
  }
  if(focusMobile)location.focus({preventScroll:true});
 }
 function renderDirectory(){
  const {page,region}=directoryView;
  directoryChoices.replaceChildren();
  function choice(parent,label,action,current=false){
   const button=shadow.ownerDocument.createElement('button');
   button.type='button';
   button.textContent=label;
   if(current){
    button.setAttribute('aria-current','location');
    const mark=shadow.ownerDocument.createElement('span');
    mark.className='directory-current';
    mark.textContent='当前';
    mark.setAttribute('aria-hidden','true');
    button.append(mark);
   }
   button.addEventListener('click',action);
   parent.append(button);
   return button;
  }
  for(const [id,label] of editRegions(page)){
   const groups=editKinds(page,id);
   const expanded=region===id&&groups.length>0;
   const current=page===ui.page&&id===ui.region&&ui.mobileView==='adjust';
   const section=shadow.ownerDocument.createElement('div');
   section.className='directory-region';
   section.toggleAttribute('data-expanded',expanded);
   directoryChoices.append(section);
   const button=choice(section,label,()=>{
     if(!groups.length){chooseDirectoryTarget(page,id);return;}
     directoryView.region=expanded?'':id;
     renderDirectory();
     directoryChoices.querySelector(`[data-directory-region="${id}"]`).focus();
   },current&&!groups.length);
   button.dataset.directoryRegion=id;
   if(!groups.length)continue;
   button.setAttribute('aria-expanded',String(expanded));
   const caret=shadow.ownerDocument.createElement('span');
   caret.className='directory-caret';
   caret.setAttribute('aria-hidden','true');
   button.append(caret);
   if(!expanded)continue;
   const list=shadow.ownerDocument.createElement('div');
   list.className='directory-subgroups';
   const title=shadow.ownerDocument.createElement('div');
   title.className='directory-subgroups-heading';
   title.textContent='设置项';
   list.append(title);
   section.append(list);
   for(const [kind,kindLabel] of groups){
    const item=choice(list,kindLabel,()=>chooseDirectoryTarget(page,id,kind),current&&kind===currentKind());
    item.dataset.directoryKind=kind;
   }
  }
 }
 location.addEventListener('click',()=>{
  if(directoryView){closeDirectory({focus:true});return;}
  if(!mobile()||ui.mode!=='edit'||ui.mobileView==='preview'||ui.layoutEditing)return;
  directoryView={page:ui.page,region:ui.region,inspectorScroll:find('.inspector').scrollTop};
  directory.hidden=false;
  find('.panel').dataset.directoryOpen='true';
  location.setAttribute('aria-expanded','true');
  location.textContent='关闭';
  location.setAttribute('aria-label','关闭编辑位置选择');
  directoryPage.value=ui.page;
  renderDirectory();
  directoryChoices.scrollTop=0;
  directoryPage.focus({preventScroll:true});
  const current=directoryChoices.querySelector('[aria-current=location]')?.getBoundingClientRect?.();
  const visible=directoryChoices.getBoundingClientRect?.();
  // Scroll only the directory, just far enough to keep the most parent context in view.
  if(current&&visible&&current.bottom>visible.bottom)
   directoryChoices.scrollTop=current.bottom-visible.bottom+2;
 });
 directoryPage.addEventListener('change',()=>{
  const page=directoryPage.value;
  if(!directoryView||!Object.hasOwn(PAGE_NAMES,page))return;
  Object.assign(directoryView,{page,region:page===ui.page?ui.region:''});
  renderDirectory();
  directoryChoices.scrollTop=0;
 });
 // Native Tavern navigation is observed only, never used to select an editing scope.
 function syncViewedPage(page){if(Object.hasOwn(PAGE_NAMES,page))ui.viewPage=page;}
 find('#workspace-page').addEventListener('change',event=>choosePage(event.target.value));
 find('#full-view').addEventListener('click',()=>{finishLayout();ui.libraryExpanded=false;ui.mobileView=ui.mobileView==='preview'?'adjust':'preview';ui.mode='edit';syncMobile();onNavigate?.();onLayout?.();});
 find('#region-select').addEventListener('change',event=>{closeDirectory();setRegion(event.target.value);ui.mode='edit';ui.mobileView='adjust';onNavigate?.();onLayout?.();});

 // Keep browser editing defaults and local handlers; only stop host-level hotkeys.
 const isolateEditingKeys=event=>{const path=event.composedPath?.()||[event.target];if(path.some(node=>node?.getRootNode?.()===shadow&&node.matches?.('input,textarea,select,[contenteditable="true"],#wb-splitter,#wb-mobile-splitter')))event.stopPropagation();};
 for(const type of ['keydown','keyup'])shadow.addEventListener(type,isolateEditingKeys);

 function choose(region,kind,object){closeDirectory();ui.mobileView='adjust';ui.mode='edit';ui.page=GLOBAL_REGIONS.includes(region)?'home':'chat';ui.region=region;ui.kind=kind;ui.object=object;}
 function syncMobile(){
  const view=ui.mode==='library'?'library':ui.mobileView;if(ui.layoutEditing&&(view==='preview'||!mobile())){stopMobileDrag();ui.layoutEditing=false;}if(view!=='library')ui.libraryExpanded=false;
  if(directoryView&&(!mobile()||ui.layoutEditing||!['adjust','layers'].includes(view)))closeDirectory();
  if(mobile()||ui.layoutEditing||!['adjust','layers'].includes(view))desktopDirectory.close();
  find('.panel').dataset.mobileView=view;find('.panel').dataset.layoutEditing=String(ui.layoutEditing);find('.panel').dataset.libraryExpanded=String(ui.libraryExpanded);shadow.host.dataset.libraryExpanded=String(ui.libraryExpanded);
  find('.mobile-layout-toolbar').classList.toggle('hidden',!ui.layoutEditing);find('#wb-mobile-splitter').classList.toggle('hidden',!ui.layoutEditing);
  find('#layout-adjust').disabled=false;const expand=find('#library-expand');expand.hidden=ui.mode!=='library';expand.setAttribute('aria-pressed',String(ui.libraryExpanded));expand.setAttribute('aria-label',ui.libraryExpanded?'收起素材区，恢复布局':'铺满素材区');expand.title=ui.libraryExpanded?'收起素材区，恢复布局':'铺满素材区';
  const full=ui.mobileView==='preview'&&ui.mode!=='library';shadow.host.dataset.fullView=String(full);const previewLabel=full?'编辑':'预览';find('#full-view').textContent=previewLabel;find('#full-view').setAttribute('aria-label',previewLabel);find('#full-view').title=previewLabel;find('#full-view').setAttribute('aria-pressed',String(full));
  shadow.host.dataset.toolbarCollapsed=String(ui.toolbarCollapsed);find('.launcher').setAttribute('aria-label',ui.toolbarCollapsed?'展开顶部工具栏，可拖动调整位置':'打开绘境·美化工坊，可拖动调整位置');find('.launcher').title=ui.toolbarCollapsed?'点按展开顶部工具栏，拖动移到屏幕边缘':'点按打开，拖动移到屏幕边缘';

 }
 function finishLayout({focus=false}={}){stopMobileDrag();ui.layoutEditing=false;syncMobile();if(focus)find(ui.toolbarCollapsed?'.launcher':'#full-view')?.focus?.();}
 function setMobileSplit(value){ui.mobileSplit=mobileLayoutShare(value);find('#wb-mobile-splitter').setAttribute('aria-valuenow',Math.round(ui.mobileSplit));find('#wb-mobile-splitter').setAttribute('aria-valuetext',`预览 ${Math.round(ui.mobileSplit)}%，工作台 ${Math.round(100-ui.mobileSplit)}%`);onLayout?.();}
 function setMobileGeometry(geom){mobileGeom=geom;setHostProperty('--wb-mobile-boundary',geom.panelTop+'px');}
 function restoreWorkbench(){if(!ui.toolbarCollapsed)return;ui.toolbarCollapsed=false;syncMobile();onLayout?.();find('#collapse-toolbar')?.focus?.();}
 function resetLayoutSession(){closeDirectory();desktopDirectory.close();finishLayout();ui.libraryExpanded=false;ui.toolbarCollapsed=false;syncMobile();}
 find('#collapse-toolbar').addEventListener('click',()=>{ui.toolbarCollapsed=true;syncMobile();onLayout?.();find('.launcher')?.focus?.();});
 find('#layout-adjust').addEventListener('click',()=>{if(!mobile())return;shadow.activeElement?.blur?.();ui.libraryExpanded=false;if(ui.mobileView==='preview')ui.mobileView=ui.mode==='library'?'library':'adjust';ui.layoutEditing=true;syncMobile();onLayout?.();find('#wb-mobile-splitter').focus?.();});
 find('#layout-reset').addEventListener('click',()=>{stopMobileDrag();setMobileSplit(54);});
 find('#layout-done').addEventListener('click',()=>{finishLayout({focus:true});onLayout?.();});
 find('#library-expand').addEventListener('click',()=>{if(ui.mode!=='library')return;finishLayout();ui.libraryExpanded=!ui.libraryExpanded;syncMobile();onLayout?.();});
 const mobileDivider=find('#wb-mobile-splitter');
 mobileDivider.addEventListener('pointerdown',event=>{if(!mobile()||!ui.layoutEditing||event.isPrimary===false||(event.button!==undefined&&event.button!==0)||!mobileGeom?.space)return;event.preventDefault();mobileDrag={id:event.pointerId,y:event.clientY,share:mobileGeom.share,space:mobileGeom.space};mobileDivider.setPointerCapture?.(event.pointerId);});
 mobileDivider.addEventListener('pointermove',event=>{if(!mobileDrag||event.pointerId!==mobileDrag.id||!ui.layoutEditing)return;setMobileSplit(mobileDrag.share+(event.clientY-mobileDrag.y)/mobileDrag.space*100);});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])mobileDivider.addEventListener(type,event=>{if(event.pointerId===mobileDrag?.id)stopMobileDrag();});
 mobileDivider.addEventListener('keydown',event=>{if(!ui.layoutEditing)return;const values={ArrowUp:ui.mobileSplit-1,ArrowDown:ui.mobileSplit+1,Home:20,End:75};if(Object.hasOwn(values,event.key)){event.preventDefault();setMobileSplit(values[event.key]);}});
 shadow.addEventListener('focusin',event=>{if(ui.layoutEditing&&event.target.matches?.('input,textarea,select,[contenteditable="true"]')){finishLayout();onLayout?.();}});
 shadow.addEventListener('keydown',event=>{if(event.key==='Escape'&&directoryView){event.preventDefault();event.stopPropagation();closeDirectory({focus:true});}else if(event.key==='Escape'&&ui.layoutEditing){event.preventDefault();event.stopPropagation();finishLayout({focus:true});onLayout?.();}else if(event.key==='Escape'&&ui.libraryExpanded){event.preventDefault();event.stopPropagation();ui.libraryExpanded=false;syncMobile();onLayout?.();find('#library-expand').focus?.();}});
 function render({kinds=[],objects=[],title='',objectView=null,extra,actions,hasCombinations=false,activeKind=ui.kind}={}){
  responsiveObjectAction=null;
  if(objectView){objects=objectView.items;title=objectView.title;}
  syncPage();
  const layerTools=ui.mode==='edit'&&supportsLayers(ui);
  const layers=layerTools&&ui.mobileView==='layers';
  find('.region-tools').hidden=!layerTools&&!hasCombinations;
  find('#open-region-combinations').hidden=!hasCombinations;
  const regionSelect=find('#region-select'),regions=editRegions(ui.page);
  regionSelect.replaceChildren();for(const [id,label] of regions){const option=shadow.ownerDocument.createElement('option');option.value=id;option.textContent=label;option.selected=id===ui.region;regionSelect.append(option);}regionSelect.parentElement.hidden=!regions.length;find('.panel-head').hidden=ui.mode==='library';find('.scope-controls').dataset.single=String(!regions.length);find('.inspector-head').hidden=ui.mode!=='library';
  const regionLabel=regions.find(([id])=>id===ui.region)?.[1];
  const kindLabel=kinds.find(([id])=>id===activeKind)?.[1];
  const [detail,detailLabel]=desktopDetailsFor(ui.page,ui.region,activeKind).find(([id])=>id===getAvatarTab?.())||[];
  desktopDirectory.update({page:ui.page,region:ui.region,kind:kindLabel?activeKind:null,detail,pageLabel:PAGE_NAMES[ui.page],regionLabel,kindLabel,detailLabel,layers});
  find('.location-ancestors').textContent=[PAGE_NAMES[ui.page],regionLabel].filter(Boolean).join(' › ');
  locationGroup=layers?'图层':kindLabel;
  setLocationDetail(layers?null:objects.find(([id])=>id===ui.object)?.[1]);
  find('.inspector').setAttribute('aria-label',ui.mode==='library'?'素材库':layers?'图层':'属性');
  const captionSelector=ui.page==='chat'&&ui.mode==='edit'&&ui.kind==='text'&&['header','footer'].includes(ui.region)&&!['name','time'].includes(ui.object);
  const pageScene=ui.region==='page-header'&&['scene-images','scene-texts'].includes(ui.kind);
  const selectingArtwork=ui.mode==='edit'&&(ui.kind==='image'||pageScene)&&objects.length>0;
  const mobileObjectSelector=!captionSelector&&(selectingArtwork||objects.length>=4);
  const fixedIcons=ui.mode==='edit'&&((ui.region==='topbar'&&ui.kind==='icons')||(ui.region==='input'&&ui.kind==='tools'));
  const objectControls=find('.object-controls');
  objectControls.toggleAttribute('data-compact-row',captionSelector||!!extra||pageScene||fixedIcons);
  objectControls.toggleAttribute('data-has-picker',captionSelector||mobileObjectSelector);
  find('.selected-title').toggleAttribute('data-repeated-mobile-path',ui.region==='page-header'||ui.region==='page-bai');
  objectList.dataset.captionSelector=String(captionSelector);
  objectList.dataset.mobileObjectSelector=String(mobileObjectSelector);
  function pickObject(id){ui.mode='edit';ui.mobileView='adjust';ui.object=id;onNavigate?.();}
  for(const [selector,items,type,current]of [['.kind-tabs',kinds,'kind',activeKind],['.object-list',objects,'object',ui.object]]){
   const container=find(selector);container.replaceChildren();
   if(type==='object'&&(captionSelector||mobileObjectSelector)){
    const label=shadow.ownerDocument.createElement('label'),heading=shadow.ownerDocument.createElement('span'),select=shadow.ownerDocument.createElement('select');
    label.className=captionSelector?'caption-selector-label':'caption-selector-label mobile-object-selector';
    const labelText=captionSelector?'选择文案':pageScene?(ui.kind==='scene-images'?'选择图片或形状':'选择文字'):ui.region==='page-header'?'选择页头元素':ui.kind==='image'?'选择图片':ui.region==='topbar'||ui.region==='input'?'选择图标':'选择对象';
    heading.textContent=labelText;select.setAttribute('aria-label',labelText);
    if(mobileObjectSelector)select.dataset.mobileObjectSelect='';
    if(mobileObjectSelector&&!items.some(([id])=>id===current)){const option=shadow.ownerDocument.createElement('option');option.value='';option.textContent='请选择';option.disabled=true;option.selected=true;select.append(option);}
    for(const [id,text]of items){const option=shadow.ownerDocument.createElement('option');option.value=id;if(captionSelector)option.dataset.object=id;option.textContent=text;option.selected=id===current;select.append(option);}
    if(!items.length){const option=shadow.ownerDocument.createElement('option');option.value='';option.textContent='暂无文案';option.selected=true;select.append(option);select.disabled=true;}
    select.addEventListener('change',()=>{const focused=shadow.activeElement===select;pickObject(select.value);if(focused)find(captionSelector?'[aria-label="选择文案"]':'[data-mobile-object-select]')?.focus?.({preventScroll:true});});label.append(heading,select);container.append(label);if(captionSelector)continue;
   }
   for(const [id,label]of items){const b=shadow.ownerDocument.createElement('button');b.textContent=label;b.dataset[type]=id;b.setAttribute('aria-pressed',String(current===id));b.addEventListener('click',()=>{if(type==='object'){pickObject(id);return;}ui.mode='edit';ui.mobileView='adjust';setKind(id);onNavigate?.();});container.append(b);}
  }
  const actionRow=find('.selection-actions');
  actionRow.replaceChildren();
  if(actions){
   if(captionSelector||pageScene){
    actions.dataset.compactAction='＋ 新增';
    actions.setAttribute('aria-label',actions.textContent);
   }
   actionRow.append(actions);
  }
  if(extra){
   const toggle=shadow.ownerDocument.createElement('button');
   extra.id='image-add-sources';
   toggle.id='show-image-sources';
   toggle.type='button';
   toggle.className='image-add-toggle';
   toggle.textContent='＋ 新增';
   toggle.disabled=extra.querySelector('button').disabled;
   toggle.setAttribute('aria-label','新增图片');
   toggle.setAttribute('aria-controls',extra.id);
   toggle.setAttribute('aria-expanded','false');
   toggle.addEventListener('click',()=>toggle.setAttribute('aria-expanded',String(toggle.getAttribute('aria-expanded')!=='true')));
   actionRow.append(toggle,extra);
  }
  renderedObjectView=objectView?{
   selection:Object.fromEntries(selectionKeys.map(key=>[key,ui[key]])),
   ids:objects.map(([id])=>id),kinds,captionSelector,
  }:null;
  find('.inspector-head').setAttribute('aria-label',ui.mode==='library'?title:'素材库');
  setSelectedTitle(title,kinds,objects,captionSelector);
  find('.selection').classList.toggle('hidden',ui.mode==='library'||layers||(!title&&!kinds.length&&!objects.length));find('#mode-edit').setAttribute('aria-pressed',String(ui.mode==='edit'&&!layers));find('#mode-layers').setAttribute('aria-pressed',String(layers));find('#mode-library').setAttribute('aria-pressed',String(ui.mode==='library'));find('#mode-edit').disabled=false;find('#mode-edit').hidden=!layers;find('#mode-layers').disabled=!layerTools;find('#mode-layers').hidden=!layerTools||layers;find('#mode-library').disabled=false;syncMobile();
 }
 function syncSizing(value=ui.split){const vv=win?.visualViewport;if(ui.layoutEditing&&(!mobile()||vv&&vv.height<(win?.innerHeight||800)*.75))finishLayout();setHostProperty('--wb-vv-top',(vv?.offsetTop||0)+'px');setHostProperty('--wb-vv-height',(vv?.height||win?.innerHeight||800)+'px');const size=layoutWidths(shadow.ownerDocument.defaultView?.innerWidth||1200,value);if(!mobile())ui.split=size.share;setHostProperty('--wb-panel-width',size.panel+'px');setHostProperty('--wb-share',String(ui.split));find('#wb-split').value=ui.split;find('#wb-split-number').value=ui.split;find('#wb-split-value').textContent=ui.split+' : '+(100-ui.split);find('#wb-splitter').setAttribute('aria-valuenow',ui.split);syncObjectAction();}
 function split(value){syncSizing(value);onLayout?.();}

 // Viewport events have one sizing owner and share a single frame. Cancel
 // gestures immediately, but measure only once after the browser's event burst.
 const requestViewportFrame=win?.requestAnimationFrame?.bind(win)||(callback=>setTimeout(callback,0));let viewportFrame=null;
 function viewportChanged(){
  stopMobileDrag();dragging=false;
  if(directoryView&&!mobile())closeDirectory();
  if(mobile())desktopDirectory.close();
  const vv=win?.visualViewport;if(ui.layoutEditing&&(!mobile()||vv&&vv.height<(win?.innerHeight||800)*.75))finishLayout();
  if(viewportFrame!==null)return;
  viewportFrame=requestViewportFrame(()=>{viewportFrame=null;syncSizing();onLayout?.();});
 }
 syncSizing();for(const type of ['resize','scroll'])win?.visualViewport?.addEventListener?.(type,viewportChanged);win?.addEventListener?.('resize',viewportChanged);

 find('#mode-edit').addEventListener('click',()=>{ui.mode='edit';ui.mobileView='adjust';onNavigate?.();find('#mode-layers').focus({preventScroll:true});});find('#mode-layers').addEventListener('click',()=>{ui.mode='edit';ui.mobileView='layers';onNavigate?.();find('#mode-edit').focus({preventScroll:true});});find('#mode-library').addEventListener('click',()=>{const previous={...ui};ui.mode='library';ui.mobileView='library';onNavigate?.({libraryOpened:true,previous});});

 find('#wb-split').addEventListener('input',e=>split(e.target.value));find('#wb-split-number').addEventListener('input',e=>{const v=Number(e.target.value),valid=e.target.value!==''&&Number.isFinite(v)&&v>=35&&v<=65;e.target.setAttribute('aria-invalid',String(!valid));if(valid)split(v);});const divider=find('#wb-splitter');let dragging=false;divider.addEventListener('pointerdown',e=>{if(mobile()||ui.libraryExpanded)return;dragging=true;divider.setPointerCapture?.(e.pointerId);});divider.addEventListener('pointermove',e=>{if(dragging&&!mobile()&&!ui.libraryExpanded)split((e.clientX-18)/((shadow.ownerDocument.defaultView?.innerWidth||1200)-48)*100);});for(const name of ['pointerup','pointercancel','lostpointercapture'])divider.addEventListener(name,()=>dragging=false);divider.addEventListener('keydown',e=>{if(mobile()||ui.libraryExpanded)return;if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();split(ui.split+(e.key==='ArrowRight'?1:-1));}});
 return {ui,choose,choosePage,syncViewedPage,render,syncObjectView,setLocationDetail,setPreviewWidth,setResponsiveObjectAction,split,syncSizing,setMobileGeometry,resetLayoutSession,restoreWorkbench};
}


