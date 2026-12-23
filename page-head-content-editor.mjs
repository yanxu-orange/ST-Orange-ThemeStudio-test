import {replacementNotes} from './header-tools.mjs';
import {FONT_LIBRARY} from './font-library.mjs';
import {SHARED_TITLE_WEIGHTS} from './shared-titles.mjs';
import {PAGE_HEAD_ALIGN,PAGE_HEAD_FIT,PAGE_HEAD_GAP,PAGE_HEAD_HEIGHT,PAGE_HEAD_IMAGE_PX,PAGE_HEAD_SIZE,PAGE_HEAD_TEXT_MAX,
  canReplaceNativePageTitle,HOME_HEAD_PLACEMENT,pageHasAdvancedTitle,TITLE_DISPLAY_CHOICES} from './page-head-content.mjs';

export const headContentGroups = {newTitle:'标题显示',mainImage:'顶部主图',headWords:'装饰文字',headArt:'图片与形状',headMusic:'音乐播放器',
  headHeight:'顶部装饰区高度',headSpacing:'顶部与左右留白'};
export const homeHeadContentGroups = Object.freeze({
  homePlacement:'主图与首页内容的摆放',newTitle:'添加自定义工坊标题',headHeight:headContentGroups.headHeight,
  mainImage:headContentGroups.mainImage,headArt:headContentGroups.headArt,headWords:headContentGroups.headWords,headMusic:headContentGroups.headMusic,
});
const options = entries=>entries.map(([id,label])=>`<option value="${id}">${label}</option>`).join('');
function select(group,key,label,items) {
  return `<label class="field">${label}<select data-head-content-${group}="${key}">${options(items)}</select></label>`;
}
function number(group,key,label,min,max,placeholder,unit='',step=1) {
  return `<label class="field">${label}<span class="composer-value"><input type="number" min="${min}" max="${max}" step="${step}" placeholder="${placeholder}" data-head-content-${group}="${key}">${unit}</span></label>`;
}

export const pageHeadContentMarkup = `<div class="composer-fields" data-page-head-content hidden>
  <div data-head-content-placement-pane hidden>
    ${select('placement','mode','首页图片放在哪里',Object.entries(HOME_HEAD_PLACEMENT))}
  </div>
  <div data-head-content-title-display-pane hidden>
    <label class="field">标题显示<select data-head-content-title-display>
      ${options(Object.entries(TITLE_DISPLAY_CHOICES))}
    </select></label>
    <p class="subtle" data-head-title-identity hidden>此处保留酒馆的原生身份信息和控件。</p>
    <p class="subtle" data-head-companions hidden></p>
    <p class="subtle" data-head-title-awaiting hidden>自定义标题有内容且可见时，才会隐藏酒馆原标题。</p>
  </div>
  <div data-head-content-title-pane hidden>
    <fieldset><legend data-head-content-advanced>自定义标题</legend>
      <label class="field">自定义标题文字<textarea rows="2" maxlength="${PAGE_HEAD_TEXT_MAX}" data-head-content-title="text"></textarea></label>
    </fieldset>
    <fieldset><legend data-head-content-advanced>文字外观</legend>
      ${number('title','size','字号',...PAGE_HEAD_SIZE,22,'px')}
      <div class="field"><span>文字颜色</span><span class="composer-color">
        <input type="color" data-head-content-color aria-label="选择文字颜色">
        <input type="text" maxlength="7" spellcheck="false" data-head-content-title="color" aria-label="文字颜色 HEX" placeholder="跟随本页">
      </span></div>
      ${select('title','align','对齐方式',Object.entries(PAGE_HEAD_ALIGN))}
      ${select('title','weight','字重',SHARED_TITLE_WEIGHTS.map(weight=>[weight,weight]))}
      <div data-head-content-advanced>
        ${number('title','lineHeight','行高',1,3,1.35,'',.05)}
        ${number('title','letterSpacing','字间距',-2,10,0,'px',.1)}
      </div>
    </fieldset>
    <fieldset data-head-content-advanced><legend>字体来源</legend>
      ${select('title','fontSource','字体',[['','跟随本页字体'],['library','从字体库选择']])}
      <div data-head-content-font-row hidden>
        ${select('title','font','选择字体',[['','选择字体'],...Object.entries(FONT_LIBRARY).map(([id,font])=>[id,font.label])])}
      </div>
    </fieldset>
  </div>
  <div data-head-content-image-pane hidden>
    <div class="field"><span data-head-content-image-name>顶部主图</span><span class="segment">
      <button type="button" data-choose-head-image>选择主图</button><button type="button" data-remove-head-image hidden>移除图片</button>
    </span></div>
    <div data-head-content-image-options hidden>
      ${select('image','fit','图片铺放',Object.entries(PAGE_HEAD_FIT))}
      ${number('image','x','框内画面左右移动',0,100,50,'%')}
      ${number('image','y','框内画面上下移动',0,100,50,'%')}
    </div>
  </div>
  <div data-head-content-height-pane hidden>
    ${select('geometry','mode','顶部装饰区高度',[['','随内容调整'],['fixed','填写高度'],['ratio','根据主图宽高比自动计算']])}
    <div data-head-content-height-input>
      ${number('geometry','height','高度',...PAGE_HEAD_HEIGHT,PAGE_HEAD_IMAGE_PX,'px')}
    </div>
    <p class="subtle" data-head-content-height-help hidden>按主图的宽高比和装饰区内宽计算高度。</p>
    <p class="subtle" data-head-content-height-unavailable hidden>主图可用后才能按宽高比自动计算。</p>
    <p class="subtle" data-head-content-auto-title-help hidden>仅有标题时，未指定高度会随文字调整。</p>
    <p class="subtle" data-head-content-layer-height hidden>有可见装饰时使用填写的高度。隐藏或移除装饰后会恢复之前选择的方式。</p>
  </div>
  <div data-head-content-spacing-pane hidden>
    ${number('geometry','top','顶部留白',...PAGE_HEAD_GAP,0,'px')}
    ${number('geometry','side','左右留白',...PAGE_HEAD_GAP,0,'px')}
  </div>
  <p role="status" data-head-content-status></p>
</div>`;

const defaults = {align:'left',weight:400,fit:'cover',x:50,y:50,mode:'fixed'};
export function pageHeadHeightControls(geometry,state={}) {
  const {mainImage=false,decoration=false,title=false} = state;
  const available = mainImage || decoration || title;
  const ratio = mainImage && !decoration && geometry?.mode === 'ratio';
  const fixed = available && !ratio && (mainImage || decoration || geometry?.mode === 'fixed');
  return {available,decoration,mainImage,mode:ratio ? 'ratio' : fixed ? 'fixed' : '',fixed,ratio};
}
export function createPageHeadContentEditor(shadow,{update,choose}) {
  const root = shadow.querySelector('[data-page-head-content]');
  const find = selector=>root.querySelector(selector);
  const status = find('[data-head-content-status]');
  const titleDisplay = find('[data-head-content-title-display]');
  const picker = find('[data-head-content-color]');
  const selectImage = find('[data-choose-head-image]');
  const removeImage = find('[data-remove-head-image]');
  let last;
  function edit(control,group,key,value,tracking=false) {
    const message = update(group,key,value,tracking);
    control.toggleAttribute('aria-invalid',!!message);
    status.textContent = message;
  }
  titleDisplay.addEventListener('change',()=>edit(titleDisplay,'titleDisplay',null,titleDisplay.value));
  const editors = ['title','image','geometry','placement'].map(group=>{
    const attribute = 'data-head-content-'+group;
    const fields = [...root.querySelectorAll('['+attribute+']')].map(field=>[field,field.getAttribute(attribute)]);
    for (const [field,key] of fields) field.addEventListener('change',()=>{
      const value = key === 'text' ? field.value : field.validity.badInput ? NaN : !field.value.trim() ? undefined
        : field.type === 'number' || key === 'weight' ? Number(field.value) : field.value;
      edit(field,group,key,value);
    });
    return {group,fields};
  });
  picker.addEventListener('input',()=>edit(picker,'title','color',picker.value,true));
  picker.addEventListener('change',()=>edit(picker,'title','color',picker.value));
  selectImage.addEventListener('click',()=>choose(selectImage));
  removeImage.addEventListener('click',()=>{
    edit(removeImage,'image','remove');
    selectImage.focus({preventScroll:true});
  });
  return {
    present(info,entry,images,editable,sizing,primaryHidden=false) {
      const changed = last !== info;
      last = info;
      const asset = entry?.image && images?.[entry.image.asset];
      const height = pageHeadHeightControls(entry?.geometry,sizing);
      const mode = entry?.titleDisplay ?? 'native';
      const titleGroup = info.group === 'newTitle';
      const home = info.page==='home';
      const replaceable = canReplaceNativePageTitle(info.page);
      find('[data-head-content-title-display-pane]').hidden = !titleGroup || home;
      const replaceOption = titleDisplay.querySelector('option[value="new"]');
      replaceOption.hidden = replaceOption.disabled = !replaceable;
      const imageOption=titleDisplay.querySelector('option[value=image]');
      imageOption.hidden=imageOption.disabled=!replaceable;
      titleDisplay.disabled = !editable;
      titleDisplay.value = mode;
      find('[data-head-title-identity]').hidden = replaceable;
      find('[data-head-title-awaiting]').hidden = !['image','new'].includes(mode) || primaryHidden;
      find('[data-head-title-awaiting]').textContent=mode==='image'?'请在「主图」中选择插图。图片显示后会隐藏原标题。':'自定义标题有内容且可见时，才会隐藏酒馆原标题。';
      find('[data-head-content-placement-pane]').hidden = info.group !== 'homePlacement';
      const note=find('[data-head-companions]');
      note.hidden=!primaryHidden||!replacementNotes[info.page];
      note.textContent=replacementNotes[info.page]??'';
      const heightMode = find('[data-head-content-geometry="mode"]');
      const automatic = heightMode.querySelector('option[value=""]');
      automatic.disabled = true;
      automatic.textContent = height.available ? '随内容调整' : '暂无可设置高度的内容';
      heightMode.querySelector('option[value="ratio"]').disabled = !height.mainImage || height.decoration;
      find('[data-head-content-title-pane]').hidden = !titleGroup || !home && ['native','image'].includes(mode);
      find('[data-head-content-image-pane]').hidden = info.group !== 'mainImage';
      find('[data-head-content-height-pane]').hidden = info.group !== 'headHeight';
      find('[data-head-content-spacing-pane]').hidden = info.group !== 'headSpacing';
      find('[data-head-content-height-input]').hidden = !height.fixed;
      find('[data-head-content-height-help]').hidden = !height.ratio;
      find('[data-head-content-height-unavailable]').hidden = height.mainImage || height.decoration;
      find('[data-head-content-auto-title-help]').hidden = !height.available || !!height.mode;
      find('[data-head-content-layer-height]').hidden = !height.decoration;
      find('[data-head-content-image-options]').hidden = !asset;
      find('[data-head-content-font-row]').hidden = entry?.title?.fontSource !== 'library';
      for (const group of root.querySelectorAll('[data-head-content-advanced]')) group.hidden = !pageHasAdvancedTitle(info.page);
      find('[data-head-content-image-name]').textContent = asset?.name ?? '顶部主图';
      selectImage.textContent = asset ? '更换主图' : '选择主图';
      removeImage.hidden = !asset;
      selectImage.disabled = removeImage.disabled = !editable;
      picker.value = entry?.title?.color ?? '#000000';
      picker.disabled = !editable;
      for (const {group,fields} of editors) for (const [field,key] of fields) {
        if (field === heightMode) {
          field.disabled = !editable || !height.available || height.decoration;
          field.value = height.mode;
          continue;
        }
        field.disabled = !editable;
        if (changed || shadow.activeElement !== field)
          field.value = entry?.[group]?.[key] ?? (group === 'placement' ? 'separate' : defaults[key] ?? '');
      }
    },
    reset() {
      last = undefined;
      for (const field of root.querySelectorAll('[aria-invalid]')) field.removeAttribute('aria-invalid');
      status.textContent = '';
    },
  };
}
