import {layerButtons} from './layer-buttons.mjs';
import {anchors,reanchor} from './art-position.mjs';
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
  <fieldset data-art-insert><legend>添加装饰</legend>
    <label class="field">素材类型<select data-art-kind><option value="image">图片</option><option value="shape">形状</option></select></label>
    <label class="field" data-art-insert-shape hidden>形状<select data-art-shape>${shapes}</select></label>
    <div class="bar-actions"><button type="button" data-art-add>选择图片</button>
      ${head ? '' : '<button type="button" data-art-upload hidden>上传并插入</button>'}</div>
    <select data-attached-shape aria-label="添加形状" hidden><option value="" disabled selected>添加形状</option>${shapes}</select>
  </fieldset>
  <fieldset data-art-source><legend data-content-title><span data-phone-source></span>${layerButtons('art')}</legend>
    <div data-phone-current><img alt="图片预览" hidden><strong data-phone-layer-name></strong><small data-source-pixels hidden></small></div>
    <p data-phone-empty class="subtle"><span data-add-note>点底部「添加」，选择图片、形状或线条。</span></p>
    <div class="art-layer-list" data-art-layer-list aria-label="装饰图层，从上到下"></div>
    <div data-art-existing hidden>
      <label class="field"><span data-art-label="name"></span><input type="text" maxlength="80" data-art-value="name"></label>
      <button type="button" data-art-replace>更换图片</button>
      ${head ? '<div data-art-existing-shape hidden>'+select('shape','形状',shapes)+'</div>' : ''}
      <div data-art-scope hidden>${select('scope','应用于','<option value="both">AI 和用户</option><option value="ai">仅 AI</option><option value="user">仅用户</option>')}</div>
      <div class="art-layer-actions">
        ${head ? '' : '<button type="button" data-art-move="top">置顶</button><button type="button" data-art-move="up">上移</button><button type="button" data-art-move="down">下移</button><button type="button" data-art-move="bottom">置底</button>'}
      </div>
    </div>
  </fieldset>
  <div data-art-details hidden>
    <div data-art-image-sections hidden>
      <fieldset><legend><span data-crop-prefix>裁剪与</span>铺满</legend>
        <button type="button" data-art-crop>裁剪</button>
        ${select('cover','铺满区域（可能裁边）',onOff)}
        <div data-art-focal hidden>${number('focalX','框内画面左右移动','%')}${number('focalY','框内画面上下移动','%')}</div>
      </fieldset>
      <fieldset data-art-image-size><legend>调整尺寸</legend>
        <button type="button" data-fit-frame hidden title="图片按头像大小居中，保留原图比例。透明留白可再手调。">按头像大小居中</button>
        ${select('lockRatio','锁定宽高比',onOff)}
        ${dimensions('image')}
      </fieldset>
    </div>
    <fieldset data-art-shape-size hidden><legend>形状尺寸</legend>${dimensions('shape',head)}</fieldset>
    <fieldset><legend>位置</legend>
      <div data-art-offset>
        <div class="anchor-row">
          ${select('snap','贴到头像','<option value="" disabled>自定义位置</option>'+anchors.map(([x,y,name])=>`<option value="${x}/${y}">${name}</option>`).join(''))}
          ${select('anchor','定位点',anchors.map(([x,y,name])=>`<option value="${x}/${y}">${name}</option>`).join(''))}
          ${select('offsetUnit','偏移单位','<option value="px">像素 (px)</option><option value="percent">百分比 (%)</option>')}
        </div>
        <div class="art-axis">${number('x','左右移动')}${number('y','上下移动')}</div>
        <p class="subtle" data-art-distance-note>向右、向下为正，向左、向上为负。</p>
      </div>
      ${head ? '' : '<label class="field" data-art-extend-group hidden><span>延伸到正文</span><input type="checkbox" role="switch" data-art-value="extendToBody"></label>'}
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
  if(key==='extendToBody')return {...layer,extendToBody:value};
  if (key === 'fitFrame' && layer.kind==='image') {
    const pixel=value==='pixels';
    if(pixel)requireImageRegion(region);
    const unit=pixel?'px':'percent';
    return {...layer,side:'center',vertical:'center',x:0,y:0,cover:false,width:pixel?region.width:100,widthUnit:unit,
      imageSizing:{...layer.imageSizing,mode:'manual',fit:'contain',height:pixel?region.height:100,heightUnit:unit,
        lockRatio:false,driver:'width',focalX:50,focalY:50}};
  }
  if (key === 'snap') {
    const [side,vertical]=anchors.find(([x,y])=>x+'/'+y===value);
    return {...layer,side,vertical,x:0,y:0};
  }
  if (key === 'anchor') return reanchor(layer,value,region);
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
  const attachedShape = find('[data-attached-shape]');
  attachedShape.addEventListener('change',()=>{
    const value=attachedShape.value;
    attachedShape.value='';
    if(value && !attachedShape.disabled) actions.addShape(value);
  });
  const add = find('[data-art-add]');
  const upload = find('[data-art-upload]');
  let directUpload = false;
  let selection = '', dragged = '', attachedList = false;

  // Native activation handles taps, label clicks and keyboard. A horizontal
  // swipe sets an absolute state, including a swipe towards the current end.
  if(!head){
    const toggle=find('[data-art-value=extendToBody]');
    let start,swiped=false;
    const finish=()=>{
      start=null;
      toggle.removeAttribute('data-sliding');
      toggle.style.removeProperty('--thumb-x');
    };
    toggle.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0)return;
      swiped=false;
      start={x:e.clientX,id:e.pointerId,layer:selection};
      toggle.setPointerCapture(e.pointerId);
    });
    toggle.addEventListener('pointermove',e=>{
      if(start?.id!==e.pointerId)return;
      const dx=e.clientX-start.x;
      if(!swiped&&Math.abs(dx)<6)return;
      swiped=true;
      toggle.dataset.sliding='';
      toggle.style.setProperty('--thumb-x',Math.min(24,Math.max(0,(toggle.checked?24:0)+dx))+'px');
    });
    toggle.addEventListener('pointerup',e=>{
      if(start?.id!==e.pointerId)return;
      const dx=e.clientX-start.x;
      const change=swiped&&selection===start.layer&&Math.abs(dx)>=6&&toggle.checked!==(dx>0);
      finish();
      if(change){
        toggle.checked=dx>0;
        toggle.dispatchEvent(new document.defaultView.Event('change',{bubbles:true}));
      }
    });
    toggle.addEventListener('lostpointercapture',finish);
    toggle.addEventListener('click',e=>{
      if(swiped&&e.detail>0)e.preventDefault();
      swiped=false;
    });
  }

  function insertMode() {
    const insertingShape = attachedShape.hidden && kind.value === 'shape';
    find('[data-art-insert-shape]').hidden = !insertingShape;
    const label = insertingShape ? '添加形状' : '选择图片';
    if (add.textContent !== label) add.textContent = label;
    if (upload) upload.hidden = insertingShape || !directUpload;
  }
  function notify(message='') { status.textContent = message; }
  kind.addEventListener('change',insertMode);
  add.addEventListener('click',()=>attachedShape.hidden && kind.value === 'shape' ? actions.addShape(shape.value) : actions.chooseImage(null,add));
  const flip=document.createElement('button');
  flip.type='button';
  flip.dataset.flipHorizontal='';
  flip.textContent='水平翻转';
  find('[data-art-value=rotation]').closest('label').append(flip);
  flip.onclick=event=>{
    event.preventDefault();
    notify(actions.edit(selection,'flipX',flip.getAttribute('aria-pressed')!=='true',false));
  };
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
    if (key === 'width' || key === 'height') {
      control.inputMode='decimal';
      let pending=false, original;
      control.addEventListener('focus',()=>{original=control.value});
      control.addEventListener('input',()=>{pending=true});
      control.addEventListener('change',()=>{pending=false;original=control.value});
      control.addEventListener('keydown',event=>{
        if(event.isComposing)return;
        if(event.key==='Escape'&&pending){
          event.preventDefault();event.stopPropagation();
          pending=false;control.value=original;
          control.removeAttribute('aria-invalid');
          actions.cancelPreview();notify();
        }else if(event.key==='Enter'){
          event.preventDefault();control.blur();
        }
      });
    }
    function edit(transient) {
      const numeric = control.type === 'number';
      if (numeric && (!control.value || !control.validity.valid)) {
        actions.cancelPreview();
        control.setAttribute('aria-invalid','true');
        notify('请输入有效的数值。');
        return;
      }
      const message = actions.edit(selection,key,numeric ? Number(control.value) : control.type==='checkbox'?control.checked:control.value,transient);
      if (message) {
        actions.cancelPreview();
        if(key==='anchor')control.value=control.dataset.current;
      }
      control.toggleAttribute('aria-invalid',!!message);
      notify(message);
    }
    if (control.tagName !== 'SELECT' && control.type!=='checkbox') control.addEventListener('input',()=>edit(true));
    control.addEventListener('change',()=>edit(false));
  }
  return {
    notify,
    insert(kind,value,trigger) {
      if (add.disabled) return notify('已达到当前区域的图层上限。');
      if (kind==='shape'||kind==='line') actions.addShape(kind==='line'?'line':value);
      else if (kind==='upload' && directUpload) actions.uploadImage(trigger);
      else if (kind==='image') actions.chooseImage(null,trigger);
    },
    layerAction(id,action) {
      if (id !== selection) return false;
      if (action === 'top' || action === 'bottom') actions.move(id,action);
      if (action === 'copy') actions.copy(id);
      if (action === 'delete') actions.remove(id);
      return !status.textContent;
    },
    focusLayer(id) { [...list.children].find(node=>node.dataset.artLayer===id)?.focus({preventScroll:true}); },
    present(art,id,editable,region,{area,attachedOrder,fixedPixels=false,uploadAndInsert=false}={}) {
      const legend = find('[data-art-insert] legend');
      const insertTitle = attachedOrder ? '跟随头像的其他装饰' : '添加装饰';
      if (legend.textContent !== insertTitle) legend.textContent = insertTitle;
      find('[data-art-value=snap]').closest('label').hidden = !attachedOrder;
      find('[data-art-value=anchor]').closest('label').hidden = !!attachedOrder;
      kind.closest('label').hidden = !!attachedOrder;
      attachedShape.hidden = !attachedOrder;
      directUpload = uploadAndInsert;
      insertMode();
      const layers = art?.layers ?? [];
      selection = id;
      const layer = layers.find(item=>item.id === id);
      const caption = find('[data-phone-source]');
      const title = !layer ? '还没有装饰' : layer.kind === 'image' ? '当前图片' : '当前形状';
      if (caption.textContent !== title) caption.textContent = title;
      const name = find('[data-phone-layer-name]');
      const asset = layer?.kind === 'image' ? art.images?.[layer.asset] : null;
      const filename = asset?.name ?? layer?.name ?? '';
      const displayName=layer?.name && layer.name!==filename ? layer.name+' · '+filename : filename;
      name.title = displayName;
      if (name.textContent !== displayName) name.textContent = displayName;
      const thumb = find('[data-phone-current] img');
      const pixels=find('[data-source-pixels]');
      if(!thumb.onload)thumb.onload=()=>{
        pixels.hidden=thumb.hidden||!thumb.naturalWidth;
        pixels.textContent=thumb.naturalWidth+' × '+thumb.naturalHeight+' px';
      };
      if(!asset||asset.image!==thumb.getAttribute('src'))pixels.hidden=true;
      if (asset?.image && thumb.getAttribute('src') !== asset.image) thumb.src = asset.image;
      if (!asset) thumb.removeAttribute('src');
      thumb.hidden = !asset;
      find('[data-phone-empty]').hidden = !!layer;
      find('[data-art-source]').hidden = !!attachedOrder && !layer;
      const nodes = [...list.children];
      const order = attachedOrder ? [...attachedOrder].reverse().map(id=>id === AVATAR_IN_ORDER ? {id,name:'头像 · 上方的装饰在前，下方的在后'} : layers.find(item=>item.id === id)) : [...layers].reverse();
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
      if (attachedOrder && !layers.length) { if (!list.hidden) list.hidden = true; }
      else if (list.hidden) list.hidden = false;
      const full = layers.length >= ART_LIMIT;
      add.disabled = attachedShape.disabled = kind.disabled = shape.disabled = !editable || full;
      flip.disabled=!editable;
      flip.setAttribute('aria-pressed',String(!!layer?.flipX));
      if (upload) upload.disabled = add.disabled;
      find('[data-layer-buttons]').hidden = find('[data-art-existing]').hidden = find('[data-art-details]').hidden = !layer;
      if (!layer) return;
      const image = layer.kind === 'image';
      if(!head)find('[data-art-extend-group]').hidden=!(area==='avatar'&&!attachedOrder&&image);
      const divider = !image && isOrnamentDivider(layer.shape);
      find('[data-art-scope]').hidden = !area;
      find('[data-art-label=name]').textContent = image ? '图片名称' : '图形名称';
      for (const key of ['x','y']) find('[data-art-unit="'+key+'"]').textContent = unitCss(layer.offsetUnit);
      find('[data-art-replace]').hidden = find('[data-art-image-sections]').hidden = !image;
      if (head) find('[data-art-existing-shape]').hidden = image;
      const cover = find('[data-art-value=cover]').parentElement.firstChild;
      cover.nodeValue = attachedOrder ? '铺满头像框（可能裁边）' : '铺满区域（可能裁边）';
      find('[data-art-focal]').hidden = !layer.cover;
      find('[data-art-image-size]').hidden = !!layer.cover;
      const fitFrame=find('[data-fit-frame]');
      fitFrame.hidden=!attachedOrder||!image||layer.cover;
      fitFrame.disabled=!editable||fixedPixels&&!region;
      fitFrame.onclick=()=>notify(actions.edit(selection,'fitFrame',fixedPixels?'pixels':'percent',false));
      find('[data-art-offset]').hidden = !!layer.cover;
      find('[data-art-shape-size]').hidden = find('[data-art-fill]').hidden = image;
      find('[data-art-gradient]').hidden = !divider && layer.fillMode !== 'gradient';
      find('[data-art-value=fillMode]').closest('label').hidden = divider;
      find('[data-art-value=gradientAngle]').closest('label').hidden = divider;
      find('[data-art-label=color]').textContent = divider ? '线条颜色' : layer.fillMode==='gradient' ? '起始色' : '颜色';
      find('[data-art-label=color2]').textContent = divider ? '图案颜色' : '结束色';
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
      const state = {...layer,anchor:layer.side+'/'+layer.vertical,...layer.imageSizing,cover:layer.cover ? 'on':'off',lockRatio:layer.imageSizing?.lockRatio ? 'on':'off'};
      if (attachedOrder) {
        const snap = find('[data-art-value=snap]');
        const adjusted = !!(layer.x || layer.y);
        const option = snap.options[0];
        option.hidden = !adjusted;
        if (adjusted) {
          const current = [...snap.options].find(o=>o.value===state.anchor);
          const label = current.text+'（已微调）';
          if (option.text !== label) option.text = label;
        }
        state.snap = adjusted ? '' : state.anchor;
      }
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
        if(key==='anchor')control.dataset.current=state.anchor;
        if(key==='extendToBody'){control.checked=!!layer.extendToBody;continue;}
        if ((key==='anchor'||key==='snap'||shadow.activeElement !== control) && state[key] !== undefined) control.value = state[key];
      }
    },
    reset() {
      for (const control of controls) control.removeAttribute('aria-invalid');
      notify();
    },
  };
}
