import {NATIVE_TITLE_TEXT,nativeTitleLabel,SUBTITLE_TEXT_MAX} from './page-head-native.mjs';
import {TAVERN_PAGES} from './tavern-page-roots.mjs';
import {headings,presetSubtitle} from './layout-starters.mjs';
import {subtitles} from './paper-heading.mjs';

export const titlePages=Object.keys(TAVERN_PAGES);
export const subtitlePages=Object.keys(NATIVE_TITLE_TEXT);
export const defaults=(page,key)=>key==='profile'?'CONNECTION PROFILE':({openai:presetSubtitle,kobold:'KOBOLD PRESETS',novel:'NOVELAI PRESETS',textgen:'TEXT COMPLETION PRESETS'})[key]??subtitles[page];

// Keep native subtitle strings independent from text layers in a paper header.
export function composeNativeHead(work,changes){
  if(!changes)return;
  for(const [page,change] of Object.entries(changes)){
    if(!titlePages.includes(page))throw Error('未知的页面标题');
    const map=work.pageHeaderAppearance??={};
    const entry=map[page]??={};
    if(change.modifyLayout!==undefined)entry.modifyLayout=change.modifyLayout;
    if(change.texts&&NATIVE_TITLE_TEXT[page]){
      entry.subtitle={...entry.subtitle,texts:{...change.texts}};
    }
  }
}

export function nativeHeadPanel(panel,getSession,refresh,open){
  const find=q=>panel.querySelector(q);
  const selector=find('[data-native-page]'),toggle=find('[data-native-toggle]');
  const words=find('[data-native-words]'),hint=find('[data-native-hint]');
  const record=(s,id)=>s.edits.nativeHead?.[id];
  const texts=(s,id)=>record(s,id)?.texts??s.base.pageHeaderAppearance?.[id]?.subtitle?.texts??{};
  const edit=(s,id)=>((s.edits.nativeHead??={})[id]??={});
  const change=()=>{const s=getSession();void refresh(s,s.part)};
  function paint(){
    const s=getSession();
    if(!s?.native)return;
    const subtitle=s.part==='nativeSubtitle',ids=subtitle?subtitlePages:titlePages;
    const id=s.page,targets=s.oneNative?[id]:ids;
    if(selector.dataset.kind!==s.part){
      selector.dataset.kind=s.part;
      selector.innerHTML=ids.map(p=>'<option value="'+p+'">'+(headings[p]??TAVERN_PAGES[p].name)+'</option>').join('');
    }
    selector.value=id;
    const all=find('[data-native-all]');
    all.textContent='统一设置 · '+ids.length+' 页';
    all.setAttribute('aria-pressed',!s.oneNative);
    find('[data-native-one]').setAttribute('aria-pressed',!!s.oneNative);
    find('[data-native-label]').textContent=subtitle?'显示副标题':'调整标题排版';
    const active=targets.filter(p=>subtitle?Object.values(texts(s,p)).some(t=>t.trim()):
      record(s,p)?.modifyLayout??s.base.pageHeaderAppearance?.[p]?.modifyLayout).length;
    toggle.checked=active===targets.length;
    toggle.indeterminate=active>0&&!toggle.checked;
    const h=(s.result?.values??s.base).pageHeadContent?.pages?.[id];
    const hidden=['new','image'].includes(h?.titleDisplay);
    hint.textContent=(toggle.indeterminate?'各页状态不同。':'')+(subtitle?
      (hidden?'此页已替换原标题。切回原标题后可见对应副标题。':'开关按上方范围生效，文案只改当前页。'):
      id==='settings'?'开启后版本号独立一行，工具栏排在下方。':'整理原标题与同排按钮的位置，窄屏自动换行。');
    words.hidden=!subtitle;
    if(!subtitle)return;
    if(words.dataset.page!==id){
      words.dataset.page=id;
      words.innerHTML=Object.keys(NATIVE_TITLE_TEXT[id]).map(k=>'<label>'+(nativeTitleLabel[k]??headings[id])+'副标题<input type="text" maxlength="'+SUBTITLE_TEXT_MAX+'" data-native-text="'+k+'"></label>').join('');
    }
    for(const input of words.querySelectorAll('input')){
      const k=input.dataset.nativeText,v=texts(s,id)[k]??'';
      input.placeholder='输入文案，留空隐藏';
      if(input.value!==v)input.value=v;
    }
  }
  selector.onchange=()=>open(getSession().part,selector.value);
  for(const key of ['one','all'])find('[data-native-'+key+']').onclick=()=>{
    getSession().oneNative=key==='one';paint();
  };
  toggle.onchange=()=>{
    const s=getSession(),subtitle=s.part==='nativeSubtitle';
    for(const id of s.oneNative?[s.page]:subtitle?subtitlePages:titlePages){
      const row=edit(s,id);
      if(!subtitle){row.modifyLayout=toggle.checked;continue}
      if(!toggle.checked){
        if(Object.values(texts(s,id)).some(t=>t.trim()))s.savedWords[id]={...texts(s,id)};
        row.texts={};
      }else if(!Object.values(texts(s,id)).some(t=>t.trim())){
        row.texts=s.savedWords[id]??Object.fromEntries(Object.keys(NATIVE_TITLE_TEXT[id]).map(k=>[k,defaults(id,k)]));
      }
    }
    change();
  };
  words.oninput=e=>{
    const s=getSession(),k=e.target.dataset.nativeText;
    if(!k)return;
    edit(s,s.page).texts={...texts(s,s.page),[k]:e.target.value};
    change();
  };
  return paint;
}
