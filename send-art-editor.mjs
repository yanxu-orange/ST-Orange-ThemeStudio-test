import {editImagePixels,editImageSize,imageDimensions,requireImageRegion} from './image-sizing.mjs';
import {ART_LIMIT,ART_SHAPES,unitCss} from './send-art-model.mjs';
import {AVATAR_IN_ORDER} from './avatar-attached.mjs';
import {isOrnamentDivider} from './shape-assets.mjs';

const shapes = Object.entries(ART_SHAPES).map(([value,name])=>'<option value="'+value+'">'+name+'</option>').join('');
const units = '<option value="px">px</option><option value="percent">%</option>';
const onOff = '<option value="off">关闭</option><option value="on">开启</option>';
const select = (key,label,options)=>'<label class="field">'+label+'<select data-art-value="'+key+'">'+options+'</select></label>';
const number = (key,label,unit='')=>'<label class="field"><span data-art-label="'+key+'">'+label+'</span><span class="composer-value"><input type="number" step="any" data-art-value="'+key+'"><span data-art-unit="'+key+'">'+unit+'</span></span></label>';
const color = (key,label)=>'<label class="field"><span data-art-label="'+key+'">'+label+'</span><input type="color" data-art-value="'+key+'"></label>';
const dimensions = (kind,head)=>`<div class="art-dimensions" data-art-dimensions="${kind}">
  <label>宽度<span><input type="number" min="1" max="500" step="any" data-art-value="width">
  <select data-art-value="widthUnit" aria-label="宽度单位">${units}</select></span></label><span aria-hidden="true">×</span>
  <label>高度<span><input type="number" min="1" max="500" step="any" data-art-value="height">
  ${kind === 'image' || head ? '<select data-art-value="heightUnit" aria-label="高度单位">'+units+'</select><span data-art-px-height class="art-fixed-unit" hidden>px</span>' : '<span class="art-fixed-unit">px</span>'}</span></label>
</div>`;

function artworkMarkup(head) {
  return `<div class="composer-fields send-art-fields" ${head ? 'data-page-head-art-fields' : 'data-send-art-fields'} hidden>
  <fieldset><legend>素材</legend>
    <label class="field">素材类型<select data-art-kind><option value="image">图片</option><option value="shape">形状</option></select></label>
    <label class="field" data-art-insert-shape hidden>形状<select data-art-shape>${shapes}</select></label>
    <div class="bar-actions"><button type="button" data-art-add>添加图片</button>
      ${head ? '' : '<button type="button" data-art-upload hidden>上传并插入</button>'}</div>
    <div class="art-layer-list" data-art-layer-list aria-label="装饰图层，从上到下"></div>
    <div data-art-existing hidden>
      <label class="field"><span data-art-label="name"></span><input type="text" maxlength="80" data-art-value="name"></label>
      <button type="button" data-art-replace>更换图片</button>
      ${head ? '<div data-art-existing-shape hidden>'+select('shape','形状',shapes)+'</div>' : ''}
      <div data-art-scope hidden>${select('scope','应用于','<option value="both">AI 和用户</option><option value="ai">仅 AI</option><option value="user">仅用户</option>')}</div>
      <div class="art-layer-actions">
        <button type="button" data-art-copy>复制图层</button><button type="button" data-art-delete>删除图层</button>
        ${head ? '' : '<button type="button" data-art-move="top">置顶</button><button type="button" data-art-move="up">上移</button><button type="button" data-art-move="down">下移</button><button type="button" data-art-move="bottom">置底</button>'}
      </div>
    </div>
  </fieldset>
  <div data-art-details hidden>
    <div data-art-image-sections hidden>
      <fieldset><legend>裁剪与铺满</legend>
        <button type="button" data-art-crop>裁剪</button>
        ${select('cover','铺满区域（可能裁边）',onOff)}
        <div data-art-focal hidden>${number('focalX','框内画面左右移动','%')}${number('focalY','框内画面上下移动','%')}</div>
      </fieldset>
      <fieldset data-art-image-size><legend>调整尺寸</legend>
        ${select('lockRatio','锁定比例（保持宽高比）',onOff)}
        <p class="subtle">锁定时，改宽或改高都会带动另一边。要分别调整宽和高，请关闭锁定。</p>
        ${dimensions('image')}
      </fieldset>
    </div>
    <fieldset data-art-shape-size hidden><legend>图形尺寸</legend>${dimensions('shape',head)}</fieldset>
    <fieldset><legend>位置</legend>
      <div data-art-offset>
      ${select('offsetUnit','距离单位（两行共用）','<option value="px">像素</option><option value="percent">按区域大小的百分比</option>')}
      <div class="art-axis">
        ${select('side','横向','<option value="left">左边</option><option value="right">右边</option>')}
        ${number('x','距右边')}
      </div>
      <div class="art-axis">
        ${select('vertical','纵向','<option value="top">上边</option><option value="bottom">下边</option>')}
        ${number('y','距下边')}
      </div>
      <p class="subtle" data-art-distance-note></p>
      </div>
      ${number('rotation','旋转角度','°')}
    </fieldset>
    <fieldset><legend>外观</legend>
      ${number('opacity','不透明度','%')}
      <div data-art-fill hidden>
        ${select('fillMode','填色','<option value="solid">纯色</option><option value="gradient">双色渐变</option>')}
        ${color('color','颜色')}
        <div data-art-gradient hidden>${color('color2','渐变第二色')}${number('gradientAngle','渐变方向','°')}</div>
        <div data-art-radius hidden>${number('cornerRadius','圆角','px')}</div>
      </div>
    </fieldset>
  </div>
  <p role="status" data-art-status></p>
</div>`;
}
export const sendArtMarkup = artworkMarkup(false);
export const pageHeadArtMarkup = artworkMarkup(true);

const sizes = ['width','height','widthUnit','heightUnit','lockRatio','focalX','focalY'];
const round = number=>Math.round(number*10000)/10000;
const scale = (axis,unit)=>unit === 'percent' ? axis/100 : 1;

export function editArtLayer(layer,key,value,region,{area,head}={}) {
  if (key === 'cover') return {...layer,cover:value === 'on'};
  if (key === 'shape' && isOrnamentDivider(value)) {
    const height = layer.heightUnit === 'percent' ? region?.height ? layer.height*region.height/100 : 16 : layer.height;
    return {...layer,shape:value,height:Math.max(1,Math.min(500,height)),heightUnit:'px',fillMode:'solid'};
  }
  if (layer.kind === 'image' && sizes.includes(key)) {
    if (key === 'focalX' || key === 'focalY') return {...layer,imageSizing:{...layer.imageSizing,[key]:value}};
    if ((area || head) && !region && key === 'width') return {...layer,width:value,imageSizing:{...layer.imageSizing,driver:'width'}};
    if ((area || head) && !region && key === 'height') return {...layer,imageSizing:{...layer.imageSizing,height:value,driver:'height'}};
    if ((area || head) && !region && key === 'lockRatio' && layer.widthUnit === 'px' && layer.imageSizing.heightUnit === 'px')
      return editImagePixels(layer,key,value === 'on',layer.imageSizing.ratio);
    return editImageSize(layer,key,key === 'lockRatio' ? value === 'on' : value,region);
  }
  if (key === 'widthUnit') {
    const {width} = requireImageRegion(region);
    return {...layer,width:round(layer.width*scale(width,layer.widthUnit)/scale(width,value)),widthUnit:value};
  }
  if (head && key === 'heightUnit') {
    const {height} = requireImageRegion(region);
    return {...layer,height:round(layer.height*scale(height,layer.heightUnit)/scale(height,value)),heightUnit:value};
  }
  if (key === 'offsetUnit') {
    const {width,height} = requireImageRegion(region);
    return {...layer,x:round(layer.x*scale(width,layer.offsetUnit)/scale(width,value)),
      y:round(layer.y*scale(height,layer.offsetUnit)/scale(height,value)),offsetUnit:value};
  }
  return {...layer,[key]:value};
}

export function createSendArtEditor(document,shadow,actions,{head=false}={}) {
  const root = shadow.querySelector(head ? '[data-page-head-art-fields]' : '[data-send-art-fields]');
  const find = selector=>root.querySelector(selector);
  const controls = [...root.querySelectorAll('[data-art-value]')];
  const status = find('[data-art-status]');
  const list = find('[data-art-layer-list]');
  const kind = find('[data-art-kind]');
  const shape = find('[data-art-shape]');
  const add = find('[data-art-add]');
  const upload = find('[data-art-upload]');
  let directUpload = false;
  let selection = '', dragged = '', attachedList = false;

  function insertMode() {
    const insertingShape = kind.value === 'shape';
    find('[data-art-insert-shape]').hidden = !insertingShape;
    const label = insertingShape ? '添加形状' : directUpload ? '从素材库选' : '添加图片';
    if (add.textContent !== label) add.textContent = label;
    if (upload) upload.hidden = insertingShape || !directUpload;
  }
  function notify(message='') { status.textContent = message; }
  kind.addEventListener('change',insertMode);
  add.addEventListener('click',()=>kind.value === 'shape' ? actions.addShape(shape.value) : actions.chooseImage(null,add));
  upload?.addEventListener('click',()=>actions.uploadImage(upload));
  find('[data-art-replace]').addEventListener('click',event=>actions.chooseImage(selection,event.currentTarget));
  find('[data-art-copy]').addEventListener('click',()=>actions.copy(selection));
  find('[data-art-delete]').addEventListener('click',()=>actions.remove(selection));
  find('[data-art-crop]').addEventListener('click',event=>actions.crop(selection,event.currentTarget));
  for (const button of root.querySelectorAll('[data-art-move]'))
    button.addEventListener('click',()=>actions.move(selection,button.dataset.artMove));
  list.addEventListener('dragend',()=>{dragged='';});
  list.addEventListener('dragover',event=>{
    if (dragged && event.target.closest('[data-art-layer]')) event.preventDefault();
  });
  list.addEventListener('drop',event=>{
    const target = event.target.closest('[data-art-layer]')?.dataset.artLayer;
    if (!dragged || !target) return;
    event.preventDefault();
    const id = dragged;dragged = '';
    actions.move(id,'drop',target);
  });
  for (const control of controls) {
    const key = control.dataset.artValue;
    function edit(transient) {
      const numeric = control.type === 'number';
      if (numeric && (!control.value || !control.validity.valid)) {
        actions.cancelPreview();
        control.setAttribute('aria-invalid','true');
        notify('请输入有效的数值。');
        return;
      }
      const message = actions.edit(selection,key,numeric ? Number(control.value) : control.value,transient);
      if (message) actions.cancelPreview();
      control.toggleAttribute('aria-invalid',!!message);
      notify(message);
    }
    if (control.tagName !== 'SELECT') control.addEventListener('input',()=>edit(true));
    control.addEventListener('change',()=>edit(false));
  }
  return {
    notify,
    focusLayer(id) { [...list.children].find(node=>node.dataset.artLayer===id)?.focus({preventScroll:true}); },
    present(art,id,editable,region,{area,attachedOrder,fixedPixels=false,uploadAndInsert=false}={}) {
      directUpload = uploadAndInsert;
      insertMode();
      const layers = art?.layers ?? [];
      selection = id;
      const layer = layers.find(item=>item.id === id);
      const nodes = [...list.children];
      const order = attachedOrder ? [...attachedOrder].reverse().map(id=>id === AVATAR_IN_ORDER ? {id,name:'头像'} : layers.find(item=>item.id === id)) : [...layers].reverse();
      if (attachedList !== !!attachedOrder || nodes.length !== order.length || nodes.some((node,index)=>
        node.dataset.artLayer !== order[index].id || (node.tagName !== 'BUTTON') !== (!!attachedOrder && order[index].id === AVATAR_IN_ORDER))) {
        attachedList = !!attachedOrder;
        dragged = '';
        list.replaceChildren(...order.map(item=>{
          const marker = item.id === AVATAR_IN_ORDER && !!attachedOrder;
          const button = document.createElement(marker ? 'div' : 'button');
          button.dataset.artLayer = item.id;
          if (marker) { button.className = 'art-avatar-marker';return button; }
          button.type = 'button';
          button.addEventListener('click',()=>actions.select(item.id));
          if (attachedOrder) button.addEventListener('dragstart',event=>{
            if (button.disabled) return;
            dragged = item.id;
            event.dataTransfer.effectAllowed = 'move';
            event.dataTransfer.setData('application/x-huijing-avatar-layer',item.id);
          });
          return button;
        }));
      }
      [...list.children].forEach((button,index)=>{
        if (button.tagName === 'BUTTON') {
          button.setAttribute('aria-pressed',String(order[index].id === id));
          button.disabled = !editable;
          button.draggable = !!attachedOrder && editable;
        }
        if (button.textContent !== order[index].name) button.textContent = order[index].name;
      });
      const full = layers.length >= ART_LIMIT;
      add.disabled = kind.disabled = shape.disabled = !editable || full;
      if (upload) upload.disabled = add.disabled;
      find('[data-art-existing]').hidden = find('[data-art-details]').hidden = !layer;
      if (!layer) return;
      const image = layer.kind === 'image';
      const divider = !image && isOrnamentDivider(layer.shape);
      find('[data-art-scope]').hidden = !area;
      find('[data-art-distance-note]').textContent = area === 'footer'
        ? '横向按楼尾宽度计算，纵向按装饰文字排版的高度计算（基准至少 96 px）。负数往外移。'
        : area === 'card' ? '横向和纵向百分比分别按本条消息卡片内边框的宽度和高度计算。负数往外移。'
          : area === 'reasoning' ? '百分比按展开内容框的实际内容宽高计算。负数向外移，超出内容范围的部分会被裁切。'
          : attachedOrder ? '从头像的边缘量起。负数往所选的边外移。'
          : '百分比按区域的宽和高计算。负数会把装饰往所选边外侧移。';
      find('[data-art-label=name]').textContent = image ? '图片名称' : '图形名称';
      find('[data-art-label=x]').textContent = layer.side === 'left' ? '距左边' : '距右边';
      find('[data-art-label=y]').textContent = layer.vertical === 'top' ? '距上边' : '距下边';
      for (const key of ['x','y']) find('[data-art-unit="'+key+'"]').textContent = unitCss(layer.offsetUnit);
      find('[data-art-replace]').hidden = find('[data-art-image-sections]').hidden = !image;
      if (head) find('[data-art-existing-shape]').hidden = image;
      find('[data-art-focal]').hidden = !layer.cover;
      find('[data-art-image-size]').hidden = !!layer.cover;
      find('[data-art-offset]').hidden = !!layer.cover;
      find('[data-art-shape-size]').hidden = find('[data-art-fill]').hidden = image;
      find('[data-art-gradient]').hidden = !divider && layer.fillMode !== 'gradient';
      find('[data-art-value=fillMode]').closest('label').hidden = divider;
      find('[data-art-value=gradientAngle]').closest('label').hidden = divider;
      find('[data-art-label=color]').textContent = divider ? '线条颜色' : '颜色';
      find('[data-art-label=color2]').textContent = divider ? '图案颜色' : '渐变第二色';
      if (head) {
        find('[data-art-dimensions=shape] [data-art-value=heightUnit]').hidden = divider;
        find('[data-art-dimensions=shape] [data-art-px-height]').hidden = !divider;
      }
      find('[data-art-radius]').hidden = layer.shape !== 'rectangle';
      const index = attachedOrder ? attachedOrder.indexOf(id) : layers.indexOf(layer);
      const last = (attachedOrder?.length ?? layers.length)-1;
      for (const [selector,disabled] of [
        ['[data-art-copy]',full],['[data-art-delete]',false],['[data-art-crop]',false],['[data-art-replace]',false],
        ['[data-art-move=top]',index===last],['[data-art-move=up]',index===last],
        ['[data-art-move=down]',index===0],['[data-art-move=bottom]',index===0],
      ]) {
        const button = find(selector);
        if (button) button.disabled = !editable || disabled;
      }
      const state = {...layer,...layer.imageSizing,cover:layer.cover ? 'on':'off',lockRatio:layer.imageSizing?.lockRatio ? 'on':'off'};
      if (image && region && layer.imageSizing.lockRatio) {
        const size = imageDimensions(layer,region);
        state.width = round(size.width/scale(region.width,layer.widthUnit));
        state.height = round(size.height/scale(region.height,layer.imageSizing.heightUnit));
      }
      for (const control of controls) {
        const key = control.dataset.artValue;
        control.disabled = !editable || fixedPixels && ['widthUnit','heightUnit','offsetUnit'].includes(key) ||
          divider && ['fillMode','gradientAngle','heightUnit'].includes(key);
        if (['width','height'].includes(key) && control.type === 'number') {
          const attachedPixels = attachedOrder && state[key+'Unit'] === 'px';
          control.max = attachedPixels ? 20000 : 500;
          control.min = attachedPixels && (image || key === 'width') ? .01 : 1;
        }
        if (shadow.activeElement !== control && state[key] !== undefined) control.value = state[key];
      }
    },
    reset() {
      for (const control of controls) control.removeAttribute('aria-invalid');
      notify();
    },
  };
}
