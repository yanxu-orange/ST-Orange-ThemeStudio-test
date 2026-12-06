import {cropOutputSize,cropRect,prepareCropSource} from './crop-source.mjs';
import {imageBytes} from './send-icon-assets.mjs';

export const artCropMarkup = `<dialog class="discard-dialog art-crop" aria-labelledby="art-crop-title">
  <h2 id="art-crop-title">裁剪图片</h2>
  <canvas aria-label="裁剪预览"></canvas>
  <label class="field">裁剪比例<select data-art-crop-ratio>
    <option value="original">原比例</option><option value="1">方形 1:1</option>
    <option value="0.75">竖幅 3:4</option><option value="1.3333333333333333">横幅 4:3</option>
    <option value="1.7777777777777777">横幅 16:9</option>
  </select></label>
  <label class="field">放大取景<input type="number" data-art-crop-zoom min="1" max="4" step="0.05"></label>
  <label class="field">横向取景<input type="number" data-art-crop-x min="0" max="100"></label>
  <label class="field">纵向取景<input type="number" data-art-crop-y min="0" max="100"></label>
  <p role="status"></p>
  <div class="bar-actions"><button type="button" data-art-crop-cancel>取消</button>
    <button type="button" data-art-crop-original>保持原图</button><button type="button" data-art-crop-confirm>使用裁剪图</button></div>
</dialog>`;

export function createArtCrop(document,shadow) {
  const view = document.defaultView;
  const dialog = shadow.querySelector('.art-crop');
  const find = selector=>dialog.querySelector(selector);
  const controls = ['ratio','zoom','x','y'].map(key=>find('[data-art-crop-'+key+']'));
  const preview = find('canvas');
  const status = find('[role=status]');
  const confirm = find('[data-art-crop-confirm]');
  let active = null;

  function rectangle(image) {
    if (controls.slice(1).some(control=>!control.value || !control.validity.valid)) throw Error('请填写有效的取景数值。');
    const [ratio,zoom,x,y] = controls.map(control=>control.value);
    return cropRect(image.naturalWidth,image.naturalHeight,ratio === 'original' ? image.naturalWidth/image.naturalHeight : +ratio,+zoom,+x,+y);
  }
  function draw(canvas,image,rect,width,height) {
    canvas.width = width;
    canvas.height = height;
    canvas.getContext('2d').drawImage(image,rect.x,rect.y,rect.width,rect.height,0,0,width,height);
  }
  function refresh() {
    try {
      const image = active.image;
      const rect = rectangle(image);
      const scale = Math.min(1,730/Math.max(rect.width,rect.height));
      draw(preview,image,rect,Math.max(1,Math.round(rect.width*scale)),Math.max(1,Math.round(rect.height*scale)));
      status.textContent = '';
      confirm.disabled = false;
    } catch (error) {
      status.textContent = error.message;
      confirm.disabled = true;
    }
  }
  function close(result = null) {
    if (!active) return;
    const current = active;
    active = null;
    if (dialog.open) dialog.close();
    if (current.url) view.URL.revokeObjectURL(current.url);
    preview.width = preview.height = 1;
    current.done?.(result);
  }
  for (const control of controls) control.addEventListener('input',refresh);
  for (const button of [find('[data-art-crop-cancel]'),find('[data-art-crop-original]')]) button.addEventListener('click',()=>close());
  dialog.addEventListener('cancel',event=>{event.preventDefault();close();});
  dialog.addEventListener('keydown',event=>{
    if (event.key !== 'Escape' || event.isComposing) return;
    event.stopPropagation();
    event.preventDefault();
    close();
  });
  confirm.addEventListener('click',()=>{
    if (!active) return;
    const image = active.image;
    try {
      const rect = rectangle(image);
      const {width,height} = cropOutputSize(rect);
      if (width === image.naturalWidth && height === image.naturalHeight && Math.round(rect.x) === 0 && Math.round(rect.y) === 0) { close(); return; }
      const canvas = document.createElement('canvas');
      draw(canvas,image,rect,width,height);
      const result = canvas.toDataURL('image/png');
      canvas.width = canvas.height = 1;
      if (!imageBytes(result)) throw Error('裁剪图片超出单张 16 MiB 上限，可以缩小取景。');
      close({image:result,ratio:width/height});
    } catch (error) { status.textContent = error.message; }
  });
  return {
    async open(source) {
      close();
      const current = {};
      active = current;
      try {
        const prepared = await prepareCropSource(source);
        if (active !== current) return null;
        if (prepared.animated) throw Error('动画图片会保留播放，暂不支持裁剪。');
        current.url = view.URL.createObjectURL(prepared.blob);
        current.image = new view.Image();
        current.image.src = current.url;
        await current.image.decode();
        if (active !== current) return null;
        ['original',1,50,50].forEach((value,index)=>{controls[index].value=value;});
        refresh();
        dialog.showModal();
        controls[0].focus();
        return await new Promise(resolve=>{current.done=resolve;});
      } catch(error) {
        if (active !== current) return null;
        close();
        throw error;
      }
    },
    close,
  };
}
