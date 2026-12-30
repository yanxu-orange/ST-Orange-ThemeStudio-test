export const orientationDirectoryCopy = '共用外观：设置各个页面的默认外观，也可以到单个页面另设。\n酒馆顶栏：在「顶栏样式」改整条背景或间距；单枚图标可在预览里点选。\n酒馆首页：改酒馆标志、首页装饰和最近聊天卡片。\n聊天消息与输入区：改头像区、正文、思维链、消息底部和输入区。\n页面 · 预设等：到各自的目录改背景、标题和内容。\n目录也收录音乐播放器等额外装饰。';
export const orientationBodyPreview = '「聊天消息与输入区」里的「消息正文排版」对应预览中的正文。修改后的效果会实时显示在这里。';
export const orientationBodyProperties = '选中「消息正文排版」后，属性会显示字体、字号和颜色。例如改字号，预览里的正文会跟着变。';
// The mobile tour follows the screen from the header to the preview and its
// controls. Navigating the directory must never change the user's tavern scene.
export function mobileOrientation({find,mobile,select,clearSelection,assets,phoneView,shared,inTavern,layout,showLayers,hideLayers,bodyExample}) {
  const bird='[data-mobile-assets]';
  const example=find('[data-demo-page=home][aria-pressed=true]')?'page:home:newTitle':'avatarPhoto';
  const step=(position,title,copy,selector,options={})=>({
    position,title,copy,outlineOnly:true,orientation:true,
    target:()=>selector ? find(selector) : null,
    ...options,
  });
  const top=(...args)=>step('top',...args);
  const panel=(...args)=>step('panel',...args);
  const dock=(...args)=>step('dock',...args);
  const densePanel=(...args)=>step('dense-panel',...args);
  let frame,folded;
  // Isolate the live control and keep real files and project actions protected.
  function isolate(root,control){
    if(!root?.contains(control))throw Error('找不到教程控件');
    const disabled=[];
    for(let node=control;node && node!==root;node=node.parentElement){
      for(const sibling of node.parentElement.children){
        if(sibling!==node&&!sibling.inert){sibling.inert=true;disabled.push(sibling)}
      }
    }
    return ()=>{for(const node of disabled)node.inert=false};
  }
  let restore=()=>{};
  const columns=find('.columns');
  function directory(){
    clearSelection();
    mobile.show('directory');
    mobile.navigate(null);
  }
  function openImages(){
    if(shared){
      frame=find('.columns').ownerDocument.createElement('iframe');
      frame.title='共用素材库';
      frame.src='/assets-library/?view=workbench';
      frame.inert=true;
      frame.className='orientation-images';
      frame.onload=()=>{
        const doc=frame?.contentDocument, button=doc?.querySelector('#graphic');
        if(!button)return;
        isolate(doc.body,button);
        button.classList.add('orientation-target');
        frame.inert=false;
      };
      columns.append(frame);
    }else{
      assets.open(null,find(bird),'images');
      find('[data-material-source=mine]').click();
    }
    const target=frame||find('[data-make-graphic]');
    const host=columns.contains(target)?columns:find('[data-material-panel]');
    restore=isolate(host,target);
    host.inert=false;
  }
  let showingImages=false;
  function closeImages(){
    if(!showingImages)return;
    showingImages=false;
    restore();
    columns.inert=true;
    frame?.remove();
    frame=null;
    assets.close();
    directory();
  }
  function openMore(){
    const menu=find('[data-mobile-menu]');
    menu.inert=true;
    menu.show();
    menu.scrollTop=0;
    const last=menu.querySelector(inTavern?'[data-apply]':'[data-export-theme]');
    if(last)menu.scrollTop=Math.max(0,last.getBoundingClientRect().bottom-menu.getBoundingClientRect().bottom+10);
  }
  function closeMore(){
    const menu=find('[data-mobile-menu]');
    menu.close();
    menu.inert=false;
  }
  function inspect(section){
    select(example);
    mobile.show(section,false,{resetScroll:true});
  }
  return [
    top('工作台','上方预览美化效果，下方调整设置。',null,{enter:directory}),
    top('作品名称','点击作品名，可以修改名称。','[data-mobile-rename]',{interactive:true}),
    top('编辑与体验','编辑：直接点选预览中想修改的内容。\n体验：试用美化后的酒馆界面。','[data-phone-mode]',{interactive:true,leave(){if(find('[data-mode=edit]').getAttribute('aria-pressed')==='false')find('[data-mode=edit]').click()}}),
    top('撤销、重做与保存','两支弯箭头用于撤销和重做。\n点击保存，将作品保存在当前浏览器中。','[data-mobile-quick-actions]'),
    top('素材库','点击小鸟，查找图片、图标和字体。\n'+(shared?'「图片」':'「图片」下的「我的」')+'里还有制作装饰图的图像工作台。',bird,{
      interactive:true,activate(){
        if(showingImages)return closeImages();
        showingImages=true;
        openImages();
      },leave:closeImages,
    }),
    top('更多','作品库：继续编辑已保存的作品。\n下载工程：换设备后可以继续编辑。\n导出酒馆主题：将美化带到酒馆使用。'+(inTavern?'\n应用到酒馆：直接使用当前美化。':''),'[data-mobile-more]',{
      enter:openMore,leave:closeMore,
      marks:['[data-mobile-menu] [data-work-library-button]','[data-mobile-menu] [data-export]','[data-mobile-menu] [data-export-theme]','[data-mobile-menu] [data-apply]'],
    }),
    panel('悬浮工具栏','工具栏可以拖到顺手的位置。\n看不懂设置时，点击书本查看图解。','.phone-rail',{
      enter(){folded=phoneView.showTools();layout(true)},
      leave(){phoneView.restoreTools(folded);layout(false)},
      icons:[['book','图解'],['drag','拖动画面'],['scale','缩放预览'],['fit','适合窗口'],['fold-tools','收起']],
    }),
    panel('调整预览空间','上下拖动横条，可以调整预览区的高度。\n收起悬浮工具栏或把它拖开，横条会变窄。','[data-mobile-splitter]'),
    densePanel('编辑目录',orientationDirectoryCopy,'.directory',{enter:directory,area:true,dense:true}),
    panel('酒馆预览',orientationBodyPreview,'.preview-slot',{area:true,enter(){directory();bodyExample(false)}}),
    panel('属性',orientationBodyProperties,'.inspector',{area:true,enter(){bodyExample(true);mobile.show('inspector',false,{resetScroll:true})}}),
    panel('快捷设计','「消息卡片布局」排消息卡片。「首页与功能页布局」可以批量调整页头，也可以单独设计某一页。','.directory [data-mix-launch]',{enter:directory}),
    dock('添加','出现条件　选中头像区、消息底部等支持自定义装饰的区域。\n作用　为添加装饰图片提供属性编辑之外的另一个快捷入口。','[data-mobile-panel=add]',{
      enter:()=>inspect('add'),
    }),
    dock('图层','出现条件　当前选中的区域已有自定义装饰。\n作用　管理素材图层，方便选中、隐藏或显示素材。','[data-mobile-panel=layers]',{
      enter(){inspect('inspector');showLayers()},leave:hideLayers,
    }),
    dock('视图','调整预览大小和显示范围，不影响最终导出。\n结束教程后，还可在这里设置「辅助高亮」。','[data-mobile-panel=view]',{
      enter(){mobile.show('view')},
    }),
  ];
}
