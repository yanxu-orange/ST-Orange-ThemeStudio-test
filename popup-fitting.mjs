// Ephemeral samples in the preview rectangle. Never open a modal or invoke Tavern actions.
const samples = {
  confirm:['确认','保留这次修改吗？','<p>修改将应用到当前聊天。</p>','确认'],
  input:['输入','重命名聊天','<textarea class="popup-input text_pole result-control" rows="1" readonly>林间来信</textarea>','保存'],
  message:['消息','林间邮局','<p>有一封新的来信。</p><p>邮差从帆布包里取出一封蓝色的信，轻轻放在桌上。信封上没有地址，只画着一片海。</p>','知道了'],
  choice:['选择','导出聊天','<label>文件格式 <select><option>纯文本</option></select></label><div class="popup-inputs"><label class="checkbox_label justifyCenter"><input type="checkbox" checked><span>保留消息时间</span></label></div>','导出'],
  display:['展示','聊天记录','<p>林间来信 · 昨天</p><p>观星笔记 · 12 月 8 日</p>'],
};
export const samplePicker='<label class="field">预览示例<select data-popup-sample>'+
  Object.entries(samples).map(([key,[label]])=>'<option value="'+key+'">'+label+'</option>').join('')+'</select></label>';

export function createPopupFitting(pane,slot) {
  const doc=slot.ownerDocument;
  const picker=pane.querySelector('[data-popup-sample]');
  const mask=doc.createElement('div'), box=doc.createElement('dialog');
  box.className='popup';
  box.dataset.hjPopupSample='';
  box.setAttribute('aria-label','弹窗外观预览');
  mask.style.cssText='position:fixed;z-index:10029;background:rgba(0,0,0,.3);overflow:hidden';
  box.style.cssText='position:fixed;inset:auto;margin:0;transform:translate(-50%,-50%);box-sizing:border-box;min-height:0;overflow:auto;z-index:10030';
  function draw(){
    const key=picker.value;
    const [,title,body,ok]=samples[key];
    const action=(kind,label)=>'<div class="menu_button popup-button-'+kind+' result-control">'+label+'</div>';
    box.innerHTML='<div class="popup-body"><div class="popup-content"><h3>'+title+'</h3>'+
      (key==='input'?'':body)+'</div>'+(key==='input'?body:'')+
      (ok?'<div class="popup-controls">'+(key==='choice'?action('custom','复制内容'):'')+
      action('ok',ok)+(key==='message'?'':action('cancel','取消'))+'</div>':'')+'</div>'+
      (ok?'':'<div class="popup-button-close right_menu_button fa-solid fa-circle-xmark" style="top:4px;right:4px"></div>');
    box.scrollTop=0;
  }
  picker.addEventListener('change',draw);
  function pick(event){
    event.preventDefault();
    event.stopPropagation();
    const mode=pane.querySelector('[data-operation-mode]');
    const key=event.target===mask?'backdrop':event.target.closest('.popup-button-ok')?'primary':
      event.target.closest('.menu_button,.popup-button-close')?'buttonBackground':
      event.target.closest('textarea,select,label')?'fieldBackground':event.target.closest('h3,p')?'text':'background';
    const input=mode.value?pane.querySelector('[data-operation-value="'+key+'"]'):mode;
    input.scrollIntoView({block:'nearest'});
    input.focus({preventScroll:true});
  }
  for(const node of [mask,box]){
    node.addEventListener('click',pick);
    node.addEventListener('mousedown',e=>e.preventDefault());
  }
  function layout(){
    if(!box.isConnected)return;
    const {left,top,width,height}=slot.getBoundingClientRect();
    Object.assign(mask.style,{left:left+'px',top:top+'px',width:width+'px',height:height+'px'});
    Object.assign(box.style,{left:left+width/2+'px',top:top+height/2+'px',width:Math.min(500,Math.max(0,width-32))+'px',maxHeight:Math.max(0,height-24)+'px'});
  }
  return {layout,present(active,style){
    if(!active){
      if(box.isConnected){box.close();box.remove();mask.remove();picker.value='confirm'}
      return;
    }
    mask.style.background=style?(style.backdrop??'#232634')+Math.round((style.backdropOpacity??32)*255/100).toString(16).padStart(2,'0'):'rgba(0,0,0,.3)';
    if(!box.isConnected){draw();doc.body.append(mask,box);box.show();layout()}
  }};
}
