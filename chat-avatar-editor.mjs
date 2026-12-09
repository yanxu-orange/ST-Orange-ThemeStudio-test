import {AVATAR_AREA_HEIGHT,AVATAR_DESIGN_WIDTH,AVATAR_DIMENSIONS,AVATAR_RATIOS} from './chat-avatar.mjs';
import {AVATAR_FRAME_COLOR,AVATAR_FRAME_PAIRS,FRAMING_RANGES} from './avatar-framing.mjs';
import {AVATAR_FADE_DIRECTIONS,AVATAR_MASK_KINDS} from './avatar-mask.mjs';
import {avatarMaskKind} from './avatar-mask-paint.mjs';
import {AVATAR_FX,AVATAR_FX_RANGES,particleFx} from './avatar-fx.mjs';
import {REFLECTION_DEFAULTS,REFLECTION_RANGES} from './avatar-reflection.mjs';
import {numberEntry} from './number-entry.mjs';

const options = entries=>entries.map(([id,label])=>`<option value="${id}">${label}</option>`).join('');
const choose = (key,label,entries)=>`<label class="field">${label}<select data-avatar-value="${key}">${options(entries)}</select></label>`;
const numeric = (key,label,limits,unit,step=1,placeholder='沿用酒馆'+label)=>`<label class="field">${label}<span class="composer-value">
  <input type="number" min="${limits[0]}" max="${limits[1]}" step="${step}" data-avatar-value="${key}"${placeholder ? ` placeholder="${placeholder}"` : ''}>${unit}</span></label>`;
const photoNumber = (key,label,unit,step)=>numeric(key,label,AVATAR_DIMENSIONS[key],unit,step,key === 'scale' ? '' : undefined);
const visibility = [['','沿用酒馆头像阴影'],['on','显示'],['off','隐藏']];
const commonMode = [['common','一起设置'],['separate','分开设置']];
const areaMode = [['common','相同高度'],['separate','分开设置']];
const borderColor = `<div class="field"><span>边框颜色</span><span class="composer-color">
  <input type="color" data-avatar-picker aria-label="选择头像边框颜色">
  <input type="text" maxlength="7" data-avatar-value="borderColor" aria-label="头像边框颜色 HEX" placeholder="沿用酒馆头像边框颜色" spellcheck="false">
</span></div>`;
const framingNumber = (key,label)=>numeric(key,label,FRAMING_RANGES[key],'%');

export const avatarEditorMarkup = `
  <div class="composer-fields" data-avatar-area hidden>
    ${choose('mode','AI 与用户头像区高度',areaMode)}
    <div data-avatar-area-common>${numeric('common','头像区总高度',AVATAR_AREA_HEIGHT,'px')}</div>
    <div data-avatar-area-separate hidden>
      ${numeric('ai','AI 头像区高度',AVATAR_AREA_HEIGHT,'px')}
      ${numeric('user','用户头像区高度',AVATAR_AREA_HEIGHT,'px')}
    </div>
    <fieldset><legend>随卡片大小缩放</legend>
      <button type="button" data-avatar-scale-toggle>开启缩放</button>
      <p class="subtle" data-avatar-scale-guide>请先定稿头像区的大小和摆放。开启缩放后，工作台会按当前卡片宽度保存一份起点。</p>
      <p class="subtle" data-avatar-scale-empty hidden>打开一段聊天后，可按实际卡片宽度开启缩放。</p>
      <div data-avatar-scale-options hidden>
        <p class="subtle" data-avatar-design-width></p>
        <label class="field">头像区文字字号<select data-avatar-text-scale>
          <option value="follow">字号随头像区一起缩放</option><option value="fixed">字号保持不变</option>
        </select></label>
        <p class="subtle">关闭缩放会恢复开启前的设置，撤回缩放期间对头像区的修改。</p>
      </div>
    </fieldset>
    <p role="status" data-avatar-status></p>
  </div>
  <div class="composer-fields" data-avatar-photo hidden>
    <fieldset><legend>基本设置</legend>
      ${choose('mode','AI 与用户',commonMode)}
      <div data-avatar-role-row hidden><label class="field">正在编辑<select data-avatar-role>
        <option value="ai">AI 头像</option><option value="user">用户头像</option>
      </select></label></div>
      ${choose('display','显示方式',[['normal','普通显示'],['fill','铺满卡片顶部']])}
    </fieldset>
    <div data-avatar-ordinary>
    <fieldset><legend>头像尺寸</legend>
      <div data-avatar-unit>${choose('widthUnit','头像宽度单位',[['px','像素'],['percent','按区域宽度的百分比']])}</div>
      <div data-avatar-px>${photoNumber('widthPx','头像宽度','px')}</div>
      <div data-avatar-percent hidden>${photoNumber('widthPercent','头像宽度','%')}</div>
      ${choose('heightMode','头像比例',[['ratio','固定比例'],['fixed','自由比例']])}
      <div data-avatar-ratio>${choose('ratio','宽高比',[['','沿用酒馆头像外框宽高比'],...Object.entries(AVATAR_RATIOS)])}
        <p class="subtle">调整宽度时，高度按所选宽高比一起变化。</p></div>
      <div data-avatar-height hidden>${photoNumber('height','头像高度','px')}</div>
      ${photoNumber('scale','头像框整体缩放','%')}
      <p class="subtle">普通头像会给名字和消息按钮留出空间。</p>
    </fieldset>
    <fieldset><legend>位置</legend>
      ${choose('bottom','贴齐头像区底部',[['off','关闭'],['on','开启']])}
      <p class="subtle" data-avatar-bottom-hint hidden>贴齐底部时，上下位置由底边决定。</p>
      ${photoNumber('x','左右移动','px')}
      <div data-avatar-y>${photoNumber('y','上下移动','px')}</div>
      ${photoNumber('rotation','头像旋转','°',.1)}
    </fieldset>
    <fieldset><legend>边框与阴影</legend>
      ${photoNumber('radius','圆角','px')}
      ${choose('border','头像边框',[['','沿用酒馆头像边框'],['off','关闭'],['on','开启']])}
      <div data-avatar-border hidden>${photoNumber('borderWidth','边框粗细','px')}${borderColor}</div>
      ${choose('shadow','头像阴影',visibility)}
    </fieldset>
    </div>
    <p role="status" data-avatar-status></p>
  </div>
  <div class="composer-fields" data-avatar-framing hidden>
    <label class="field" data-avatar-framing-role-row>正在编辑<select data-avatar-framing-role>
      <option value="ai">AI 头像</option><option value="user">用户头像</option>
    </select></label>
    <fieldset><legend>人物取景</legend>
      ${framingNumber('zoom','头像内放大')}
      ${framingNumber('x','框内画面左右移动')}
      ${framingNumber('y','框内画面上下移动')}
    </fieldset>
    <fieldset><legend>头像滤镜</legend>
      ${framingNumber('brightness','亮度')}
      ${framingNumber('saturation','饱和度')}
    </fieldset>
    <fieldset data-avatar-frame-fields><legend>头像框</legend>
      <div data-avatar-floral-frame hidden>
        <label class="field" data-avatar-floral-visibility hidden><span>花叶相框</span>
          <select data-avatar-floral-visible aria-label="花叶相框"><option value="on">显示</option><option value="off">隐藏</option></select>
        </label>
        <button type="button" data-avatar-floral-choose>添加花窗相框</button>
      </div>
      ${choose('frame','选择头像框',[['','无'],...Object.entries(AVATAR_FRAME_PAIRS).map(([id,pair])=>[id,pair.name])])}
      <div class="field" data-avatar-frame-color hidden><span>头像框颜色</span><span class="composer-color">
        <input type="color" data-avatar-frame-picker aria-label="选择头像框颜色">
        <input type="text" maxlength="7" data-avatar-value="frameColor" aria-label="头像框颜色 HEX" spellcheck="false" placeholder="${AVATAR_FRAME_COLOR}">
      </span></div>
    </fieldset>
    <fieldset><legend>头像特效</legend>
      ${choose('fxKind','特效',[['','无'],...Object.entries(AVATAR_FX)])}
      <div data-avatar-fx-controls hidden>
        ${choose('fxMotion','特效播放',[['on','动态'],['off','静止']])}
        <div class="field"><span>特效颜色</span><span class="composer-color">
          <input type="color" data-avatar-fx-color aria-label="选择特效颜色">
          <input type="text" maxlength="7" data-avatar-value="fxColor" aria-label="特效颜色 HEX" spellcheck="false">
        </span></div>
        ${numeric('fxSize','特效大小',AVATAR_FX_RANGES.size,'%')}
        ${numeric('fxStrength','特效强度',AVATAR_FX_RANGES.strength,'%')}
        <div data-avatar-fx-particles hidden>
          ${numeric('fxDensity','粒子数量',AVATAR_FX_RANGES.density,'')}
          ${numeric('fxSpeed','飘动速度',AVATAR_FX_RANGES.speed,'%')}
        </div>
      </div>
    </fieldset>
    <fieldset><legend>头像倒影</legend>
      ${choose('reflectionEnabled','镜像倒影',[['off','关闭'],['on','开启']])}
      <div data-avatar-reflection-controls hidden>
        ${numeric('reflectionHeight','倒影高度',REFLECTION_RANGES.height,'%')}
        ${numeric('reflectionGap','倒影间距',REFLECTION_RANGES.gap,'px')}
        ${numeric('reflectionStrength','倒影强度',REFLECTION_RANGES.strength,'%')}
      </div>
    </fieldset>
    <fieldset><legend>头像遮罩</legend>
      ${choose('maskKind','遮罩形状',Object.entries(AVATAR_MASK_KINDS))}
      <p class="subtle"><span aria-hidden="true">▢ → ◇　</span>遮罩改变头像的可见形状。</p>
      <div class="field" data-avatar-custom-mask hidden>
        <span data-avatar-mask-name>上传自定义遮罩</span>
        <div><button type="button" data-avatar-mask-upload>上传图片</button>
        <button type="button" data-avatar-mask-remove hidden>移除图片</button></div>
      </div>
      ${framingNumber('feather','边缘柔化')}
      ${choose('fade','渐隐方向',Object.entries(AVATAR_FADE_DIRECTIONS))}
      <p class="subtle">柔化和渐隐让头像边缘逐渐透明。</p>
      <div data-avatar-fade-start hidden>${framingNumber('fadeStart','开始位置')}</div>
    </fieldset>
    <fieldset data-avatar-transition hidden><legend>铺满头像的颜色过渡</legend>
      ${choose('transitionEnabled','颜色过渡',[['off','关闭'],['on','开启']])}
      <div data-avatar-transition-controls hidden>
        <div class="field"><span>过渡颜色</span><span class="composer-color">
          <input type="color" data-avatar-transition-color aria-label="选择过渡颜色">
          <input type="text" maxlength="7" data-avatar-value="transitionColor" aria-label="过渡颜色 HEX" spellcheck="false">
        </span></div>
        ${numeric('transitionStrength','过渡强度',[0,100],'%')}
        ${numeric('transitionStart','过渡开始位置',[0,100],'%')}
      </div>
    </fieldset>
    <p role="status" data-avatar-status></p>
  </div>`;

const booleanFields = ['bottom','border','shadow','transitionEnabled','reflectionEnabled','fxMotion'];
const defaults = {mode:'common',widthUnit:'px',heightMode:'ratio',bottom:'off',display:'normal',scale:100};
function currentField(state,key) {
  const value = state?.[key];
  return typeof value === 'boolean' ? value ? 'on' : 'off' : value ?? defaults[key] ?? '';
}

export function createAvatarEditors(shadow,{update,changeRole,toggleScale,changeTextScale,uploadMask}) {
  const area = shadow.querySelector('[data-avatar-area]');
  const photo = shadow.querySelector('[data-avatar-photo]');
  const framing = shadow.querySelector('[data-avatar-framing]');
  const role = photo.querySelector('[data-avatar-role]');
  const framingRole = framing.querySelector('[data-avatar-framing-role]');
  const picker = photo.querySelector('[data-avatar-picker]');
  const framePicker = framing.querySelector('[data-avatar-frame-picker]');
  const transitionPicker = framing.querySelector('[data-avatar-transition-color]');
  const fxPicker = framing.querySelector('[data-avatar-fx-color]');
  const upload = framing.querySelector('[data-avatar-mask-upload]');
  const remove = framing.querySelector('[data-avatar-mask-remove]');
  const pxWidth = photo.querySelector('[data-avatar-value="widthPx"]');
  const toggle = area.querySelector('[data-avatar-scale-toggle]');
  const textScale = area.querySelector('[data-avatar-text-scale]');
  toggle.addEventListener('click',toggleScale);
  textScale.addEventListener('change',()=>changeTextScale(textScale.value));
  upload.addEventListener('click',()=>uploadMask(upload));
  const panels = [['avatarArea',area],['avatarPhoto',photo],['avatarFraming',framing]].map(([id,pane])=>{
    const fields = [...pane.querySelectorAll('[data-avatar-value]')];
    const status = pane.querySelector('[data-avatar-status]');
    const areaNumbers = new Map(id === 'avatarArea' ? fields.filter(control=>control.type === 'number')
      .map(control=>[control,numberEntry(control)]) : []);
    function edit(control,key,value,tracking=false) {
      const error = update(id,key,value,tracking);
      const number = areaNumbers.get(control);
      if (number) number.show(error);
      else {
        status.textContent = error;
        control.toggleAttribute('aria-invalid',!!error);
      }
    }
    for (const control of fields) control.addEventListener('change',()=>{
      const key = control.dataset.avatarValue, raw = control.value.trim();
      const number = areaNumbers.get(control), error = number?.validationError();
      if (error) {
        number.show(error);
        return;
      }
      const value = control.validity.badInput ? NaN : !raw ? undefined :
        control.type === 'number' ? Number(raw) : booleanFields.includes(key) ? raw === 'on' : raw;
      edit(control,key,value);
      if (key === 'scale' && value === undefined) control.value = String(defaults.scale);
    });
    if (id === 'avatarPhoto') for (const type of ['input','change'])
      picker.addEventListener(type,()=>edit(picker,'borderColor',picker.value,type === 'input'));
    if (id === 'avatarFraming') {
      for (const type of ['input','change']) {
        framePicker.addEventListener(type,()=>edit(framePicker,'frameColor',framePicker.value,type === 'input'));
        transitionPicker.addEventListener(type,()=>edit(transitionPicker,'transitionColor',transitionPicker.value,type === 'input'));
        fxPicker.addEventListener(type,()=>edit(fxPicker,'fxColor',fxPicker.value,type === 'input'));
      }
      remove.addEventListener('click',()=>{
        edit(remove,'maskAsset',undefined);
        if (remove.hidden) upload.focus({preventScroll:true});
      });
    }
    return {
      id,pane,
      present(state,edit) {
        for (const control of fields) {
          control.disabled = !edit;
          if (control !== shadow.activeElement) control.value = currentField(state,control.dataset.avatarValue);
        }
      },
      reset() {
        status.textContent = '';
        for (const number of areaNumbers.values()) number.show();
        for (const control of [...fields,picker,framePicker,transitionPicker,fxPicker,remove]) control.removeAttribute('aria-invalid');
      },
    };
  });
  role.addEventListener('change',()=>changeRole(role.value));
  framingRole.addEventListener('change',()=>changeRole(framingRole.value));
  const show = (pane,selector,visible)=>{ pane.querySelector(selector).hidden = !visible; };
  return {
    present(id,settings,selectedRole,editable,scaling,referenceWidth,maskImages) {
      const separate = settings?.mode === 'separate';
      panels.forEach(panel=>{ panel.pane.hidden = panel.id !== id; });
      show(area,'[data-avatar-area-common]',!separate);
      show(area,'[data-avatar-area-separate]',separate);
      if (id === 'avatarArea') {
        panels[0].present(settings,editable);
        toggle.textContent = scaling ? '关闭缩放' : '开启缩放';
        const hasReference = referenceWidth > 0 && referenceWidth <= AVATAR_DESIGN_WIDTH[1];
        toggle.disabled = !editable || !scaling && !hasReference;
        show(area,'[data-avatar-scale-empty]',!scaling && !hasReference);
        area.querySelector('[data-avatar-scale-empty]').textContent = referenceWidth > AVATAR_DESIGN_WIDTH[1] ?
          '当前卡片宽度超过 '+AVATAR_DESIGN_WIDTH[1]+' px，缩小卡片后可开启缩放。' :
          '打开一段聊天后，可按实际卡片宽度开启缩放。';
        show(area,'[data-avatar-scale-options]',!!scaling);
        show(area,'[data-avatar-scale-guide]',!scaling);
        area.querySelector('[data-avatar-design-width]').textContent = scaling ? '按 '+scaling.width+' px 的卡片宽度编辑。' : '';
        textScale.disabled = !editable;
        textScale.value = scaling?.textScale ?? 'follow';
        return;
      }
      const state = {...settings?.[separate ? selectedRole : 'common'],mode:settings?.mode};
      if (id === 'avatarFraming') {
        const values = state.framing ?? {};
        const transition = values.transition ?? {};
        const reflection = {...REFLECTION_DEFAULTS,...values.reflection};
        const fx = values.fx ?? {};
        const kind = avatarMaskKind(values);
        const asset = maskImages?.[values.mask?.asset];
        show(framing,'[data-avatar-framing-role-row]',separate);
        show(framing,'[data-avatar-frame-color]',!!values.frame);
        show(framing,'[data-avatar-custom-mask]',kind === 'custom');
        show(framing,'[data-avatar-fade-start]',!!values.fade && values.fade !== 'none');
        show(framing,'[data-avatar-transition]',state.display === 'fill');
        show(framing,'[data-avatar-transition-controls]',!!transition.enabled);
        show(framing,'[data-avatar-reflection-controls]',!!reflection.enabled);
        show(framing,'[data-avatar-fx-controls]',!!fx.kind);
        show(framing,'[data-avatar-fx-particles]',particleFx(fx));
        show(framing,'[data-avatar-mask-remove]',!!asset);
        const paired = framing.querySelector('[data-avatar-value=maskKind] option[value=frame]');
        paired.hidden = paired.disabled = !values.frame;
        framing.querySelector('[data-avatar-mask-name]').textContent = asset?.name ?? '上传自定义遮罩';
        upload.textContent = asset ? '更换图片' : '上传图片';
        framingRole.disabled = framePicker.disabled = upload.disabled = remove.disabled = transitionPicker.disabled = fxPicker.disabled = !editable;
        framingRole.value = selectedRole;
        framePicker.value = values.frameColor ?? AVATAR_FRAME_COLOR;
        transitionPicker.value = transition.color ?? '#171717';
        fxPicker.value = fx.color ?? '#ffffff';
        panels[2].present({...values,maskKind:!values.frame && kind === 'frame' ? 'none' : kind,
          feather:values.feather ?? 0,fade:values.fade ?? 'none',fadeStart:values.fadeStart ?? 40,
          fxKind:fx.kind,fxMotion:fx.motion ?? true,fxColor:fx.color ?? '#ffffff',fxSize:fx.size ?? 100,fxStrength:fx.strength ?? 100,
          fxDensity:fx.density ?? 6,fxSpeed:fx.speed ?? 100,reflectionEnabled:!!reflection.enabled,
          reflectionHeight:reflection.height,reflectionGap:reflection.gap,reflectionStrength:reflection.strength,
          transitionEnabled:!!transition.enabled,transitionColor:transition.color ?? '#171717',
          transitionStrength:transition.strength ?? 65,transitionStart:transition.start ?? 40},editable);
        return;
      }
      const percent = !scaling && state.widthUnit === 'percent', fixed = state.heightMode === 'fixed';
      show(photo,'[data-avatar-ordinary]',state.display !== 'fill');
      show(photo,'[data-avatar-unit]',!scaling);
      [pxWidth.min,pxWidth.max] = scaling ? AVATAR_DESIGN_WIDTH : AVATAR_DIMENSIONS.widthPx;
      pxWidth.step = scaling ? 'any' : '1';
      show(photo,'[data-avatar-role-row]',separate);
      show(photo,'[data-avatar-px]',!percent);
      show(photo,'[data-avatar-percent]',percent);
      show(photo,'[data-avatar-ratio]',!fixed);
      show(photo,'[data-avatar-height]',fixed);
      show(photo,'[data-avatar-y]',!state.bottom);
      show(photo,'[data-avatar-bottom-hint]',!!state.bottom);
      show(photo,'[data-avatar-border]',state.border === true);
      role.disabled = picker.disabled = !editable;
      role.value = selectedRole;
      picker.value = state.borderColor ?? '#ffffff';
      panels[1].present(state,editable);
    },
    hide() { for (const {pane} of panels) pane.hidden = true; },
    reset() { for (const panel of panels) panel.reset(); },
  };
}
