import {reference} from './maiden-reference.mjs';
import {maidenIconLesson} from './maiden-icon-lesson.mjs';
import {resolveImages} from './maiden-images.mjs';
import {chapters,practiceHeaderPages,hasPaper} from './maiden-chapters.mjs';
import {mountGuide} from './maiden-guide.mjs';
import {normalizeWork} from './work-model.mjs';

const imageURL=file=>new URL('./materials/builtin-works/images/reading/'+file,import.meta.url).href;
function picture(id,name){
 const file=id+'.png',url=imageURL('desktop-portrait/'+file);
 return {id:'book-'+id,file,url,image:url,kind:'image',name};
}

export function completePracticeStats(current){
 const nativeStats=structuredClone(current);
 const common=nativeStats.roles.common;
 for(const field of ['tokens','time'])common[field]={...common[field],icon:{...common[field]?.icon,style:'maiden'}};
 return {nativeStats};
}
export function completePracticeInputIcons(current,example){
 const sendIcons=structuredClone(current);
 for(const name of ['extensionsMenuButton','send_but','mes_stop']){
   if(sendIcons.buttons[name])continue;
   const button=structuredClone(example.buttons[name]);
   sendIcons.buttons[name]=button;
   sendIcons.images[button.id]=structuredClone(example.images[button.id]);
 }
 return {sendIcons};
}

export function practiceLayoutReady(grid){
 if(grid?.pose!==4||!grid.show.slice(7,11).every(Boolean)||!grid.pg[1].every(Boolean))return false;
 const {a,c}=grid.g[1],left=a.indexOf(7),right=a.indexOf(9),num=a.indexOf(8);
 return left>=0&&left%c===0&&right===left+c-1&&num===left+Math.floor(c/2);
}

export function bookCourse(h,resume,unit){
 const {draft,find,phone,assets}=h;
 const read=k=>draft.get(k);
 const art=()=>read('avatarDecor')?.art??[];
 const artwork=name=>art().find(item=>item.kind==='image'&&read('avatarDecorAssets')?.images?.[item.asset]?.name===name);
 const pen=()=>artwork('姓名羽笔和细线'),bookmark=()=>artwork('文案书签')??art().find(layer=>layer.kind==='image'&&layer.asset==='reading-desktop-portrait-bookmark');
 const ref=reference(phone);
 const steps=[];
 let chapter;
 // Walk the actual directory hierarchy, including folded groups and the phone drill-down.
 function route(id){
   const tab=h.visible('[data-setting="'+id+'"]');
   if(tab)return [tab,'选「'+tab.textContent.trim()+'」。'];
   let button=find('.tree [data-object="'+id+'"]');
   while(button?.hasAttribute('data-secondary-setting'))button=button.previousElementSibling;
   const dir=h.visible('[data-mobile-panel=directory]');
   if(phone&&dir?.getAttribute('aria-pressed')==='false')return [dir,'点底部「目录」。'];
   const back=h.visible('.directory [data-up]');
   if(phone&&back&&!button?.closest('[data-drill]'))return [back,'点「返回」，回到编辑目录。'];
   let next=button;
   for(let node=button?.parentElement;node;node=node.parentElement){
     if(node.matches('details:not([open])'))next=node.querySelector('summary');
   }
   const label=next?.textContent.trim();
   const group=button?.closest('details')?.querySelector('summary')?.textContent.trim();
   return [next,next===button?'在'+group+'里点「'+label+'」。':'打开「'+label+'」。'];
 }
 const access={pen:'avatarArt',card:'cardLayout',body:'body',flower:'reasoning',stars:'statsFloor',inline:'sendFrame',poem:'input',shared:'sharedText'};
 const step=(key,title,copy,options={})=>{
   const [id,name]=chapters.find(c=>c[0]===chapter);
   if(unit&&unit!==id)return;
   const chapterName=chapter;
   const object=options.locate??access[key];
   if(object)steps.push({chapter:name,key:'find-'+key,title,copy:()=>route(object)[1],
     enter:()=>{if(chapterName==='shared')h.sampleSettings();else if(chapterName==='stats')h.bottom();else if(['pen','flower','card'].includes(key))h.reveal()},
     target:()=>route(object)[0],ready:()=>h.selected()===object});
   steps.push({chapter:name,key,title,copy,...options});
 };
 // Results are read-only guide steps. Re-entering one never replays the edit.
 const result=(key,title,copy,enter)=>step(key,title,copy,{enter,result:true});
 const numeric=(selector,label,note)=>()=>find(selector)?.readOnly?'用「'+label+'」旁的加减键调节。'+note:'在「'+label+'」里填写数值。'+note;
 const at=(id,selector)=>({enter:()=>h.select(id),target:()=>find(selector)});
 const patch=async (active,changes)=>{
   const before=draft.revision;
   await resolveImages(changes);
   if(!active())return;
   if(draft.revision!==before)throw Error('练习稿有变化，请重新应用。');
   const values=normalizeWork({name:'少女之书',overrides:{...draft.snapshot(),...changes}}).overrides;
   draft.commitChanges(Object.fromEntries(Object.keys(changes).map(k=>[k,values[k]??null])));
   h.refresh();
 };
 const advance=make=>({action:async active=>{
   const before=draft.revision,changes=await make();
   if(!active())return;
   if(draft.revision!==before)throw Error('练习稿有变化，请重新应用。');
   if(Object.keys(changes).length)await patch(active,changes);
 }});
 const insert=kind=>h.visible('[data-insert="'+kind+'"]')||find('[data-mobile-panel=add]');
 const material=(id,name,object,trigger,done)=>({
    practiceImage:picture(id,name),materialObject:object,enter:()=>{h.select(object);if(object==="reasoning"||object==="avatarArt")h.reveal()},
    target:()=>assets.active?find('[data-material-id="book-'+id+'"]'):phone&&object==='avatarArt'?insert('image'):find(trigger),
    ready:()=>!assets.active&&done(),leave:()=>assets.closeTarget(object)
 });
 const messageLayout=()=>{
   if(phone&&h.visible('.directory [data-up]'))return [h.visible('.directory [data-up]'),'点「返回」，回到编辑目录。'];
   const grid=read('messageGrid');
   if(grid&&(!grid.show.slice(7,11).every(Boolean)||!grid.pg[1].every(Boolean)))
     return [h.visible('[data-message-launch]'),'打开「消息布局」的「高级设置」，显示头像和最新楼层的上一页、页码、下一页，再应用到草稿。'];
   return [h.visible('[data-message-launch]'),'打开「消息布局」，在「头像」选「二分之一插画」。在「排格子」确认尾部翻页按钮分居两端、页码居中，点「应用到草稿」。'];
 };
 chapter='shared';
 if(!unit)step('start','先看成品','这就是接下来要做的《少女之书》。从空白稿开始，逐章做出顶栏、聊天卡片和输入区。',{
   image:new URL('./materials/tutorial/reading-desktop-result.png',import.meta.url).href,
   imageAlt:'少女之书成品：浅粉顶栏图标、插画与书签、带枝叶的正文底纹，以及输入区',
   actionLabel:'开始跟做'
 });
 const palette=[
   ['shared','sharedText','text','color','默认文字','点「默认文字颜色」选深色，观察页面文字。'],
   ['panel','sharedPanel','panel','background','页面背景','点「底色」选浅色，观察整块面板的背景。'],
   ['titles','sharedTitles','title','background','原生标题','点「底色」选淡粉色，观察分组标题的底色。'],
   ['buttons','sharedButtons','button','background','按钮底色','点「底色」选浅色，观察页面上的按钮。'],
   ['fields','sharedFields','field','background','输入框底色','点「底色」选浅色，观察搜索框和下拉框。']
 ];
 for(const [key,object,type,field,title,copy] of palette){
   const selector='[data-shared-'+type+'-picker="'+field+'"]';
   step(key,title,copy+' 示例 '+ref[object][field],{locate:object,
     enter:()=>{h.sampleSettings();h.select(object)},
     target:()=>h.visible(selector)||find(selector),canProceed:()=>!!read(object)?.[field]});
 }
 chapter='icons';
 const pick=maidenIconLesson(h);
 step('pick',pick.title,pick.copy,{...pick,materialObject:'topIcon:presets',enter:h.prepareIconPick});
 result('iconsResult','顶栏图标已补齐','绘境已替你换好 API、回复格式、世界书、设置、背景、扩展、人设和角色图标。换法和「预设」一样。',h.topbar);
 step('barColor','顶栏底色','点「顶栏底色」，给图标背后的整条顶栏上色。示例 #fdf9f5',{
   locate:'topbarAppearance',...at('topbarAppearance','[data-topbar-picker=background]'),canProceed:()=>!!read('topbarAppearance')?.background});
 chapter='heading';
 const paperDone=id=>hasPaper(read('pageHeadContent'),id);
 const heading=()=>{
   const state=h.mixer.state();
   if(!state&&phone){
     const directory=h.visible('[data-mobile-panel=directory]');
     if(directory?.getAttribute('aria-pressed')==='false')return [directory,'点底部「目录」，查找其他布局。'];
     const back=h.visible('.directory [data-up]');
     if(back)return [back,'点「返回」，回到编辑目录。'];
   }
   if(!state)return [h.visible('[data-mix-launch]'),'打开「其他布局」，为九个页面一起设置图文标题。'];
   if(!state.shared)return [find('.mix [data-shared]'),'打开「共用设计」。'];
   const missing=practiceHeaderPages.find(id=>!state.scope.has(id));
   if(missing)return [find('.qdesk [data-target="'+missing+'"]'),'在「应用于哪些页面」中勾选除首页外的九页。'];
   if(state.scope.has('home'))return [find('.qdesk [data-target=home]'),'在「应用于哪些页面」取消勾选首页，保留首页原布局。'];
   if(!find('.mix [data-head-switch]')?.checked)return [find('.mix [data-head-switch]'),'开启「顶部装饰区」。'];
   if(!practiceHeaderPages.every(id=>state.choices['heading-'+id]==='paper'||!state.choices['heading-'+id]&&paperDone(id)))
     return [find('.qdesk [data-pick=paper]'),'选「图文」，每页会自动带上各自的中英文标题。'];
   const size=find('.qdesk input[aria-label="区域高度"]');
   if(size&&size.value!=='65')return [h.visible('.qdesk [aria-label="精调区域高度"]')||size,'把「区域高度」调到 65 px。'];
   return [find('.mix [data-commit]'),'点「应用到草稿」，保留九页的图文标题。'];
 };
 step('subtitle','图文标题',()=>heading()[1],{
   mix:true,target:()=>heading()[0],ready:()=>!h.mixer.state()&&practiceHeaderPages.every(paperDone)});
 result('headersResult','九页标题已应用','预设、API 连接、回复格式、世界书、用户设置、背景、扩展、用户人设和角色共用同一套图文布局。每页文字可以单独修改。');
 const subId='page:presets:headWords';
 const subtitle=()=>find('[data-head-word-id="paper-presets-subtitle"]');
 const selectedSubtitle=()=>subtitle()?.getAttribute('aria-pressed')==='true';
 step('subtitleReview','预设副标题',()=>selectedSubtitle()?'在「文字内容」里修改预设页的英文副标题，也可以保留原文。':'在「装饰文字」中选英文副标题。',{
   locate:subId,enter:()=>h.openSetting(subId),canProceed:selectedSubtitle,
   target:()=>selectedSubtitle()?find('[data-head-word-value="text"]'):subtitle()});
 step('review','查看头图','图文模板自带花间小猫插画。点「更换主图」可单独替换用户设置页的图片。',{
   locate:'page:settings:mainImage',enter:h.settings,target:()=>h.visible('[data-choose-head-image]')});
 chapter='layout';
 step('layout','搭配聊天页面',()=>messageLayout()[1],{mix:true,
    enter:()=>{h.closePages();h.directory()},target:()=>messageLayout()[0],
    ready:()=>practiceLayoutReady(read('messageGrid'))});
 chapter='avatar';
 step('pen','添加羽毛笔',()=>assets.active?'选「姓名羽笔和细线」。':phone?(h.visible('[data-insert=image]')?'点「图片」，为名字右侧添加羽笔。':'点底部「添加」。'):'在「图片与形状」里点「从素材库选」。羽笔会放在名字右边。',
   {...material('quill-line-long','姓名羽笔和细线','avatarArt','[data-send-art-fields] [data-art-add]',pen),
    async insertPractice(asset,active){
      const {avatarDecor,avatarDecorAssets}=structuredClone(ref);
      const input=read('avatarDecor');
      avatarDecor.art.pop();
      avatarDecor.text=[];
      avatarDecor.order=avatarDecor.art.map(layer=>'art:'+layer.id);
      for(const kind of ['art','text'])for(const layer of input?.[kind]??[]){
        avatarDecor[kind].push(layer);avatarDecor.order.push(kind+':'+layer.id);
      }
      const quill=avatarDecor.art[0];
      const images=avatarDecorAssets.images;
      delete images[ref.avatarDecor.art.at(-1).asset];
      Object.assign(images,read('avatarDecorAssets')?.images);
      images[quill.asset]={name:asset.name,image:asset.image};
      await patch(active,{avatarDecor,avatarDecorAssets});
      return active() && {afterClose:()=>h.quill(quill.id)};
    }});
 step('bookmark','添加书签图片',()=>assets.active?'选「文案书签」。':phone?(h.visible('[data-insert=image]')?'点「图片」，添加书签底图。':'书签由图片和文字组成。点底部「添加」。'):'书签由图片和文字组成。点「从素材库选」添加底图。',{
   ...material('bookmark','文案书签','avatarArt','[data-send-art-fields] [data-art-add]',bookmark),
   async insertPractice(asset,active){
     const avatarDecorAssets=structuredClone(read('avatarDecorAssets'));
     const avatarDecor=structuredClone(read('avatarDecor'));
     const tag=structuredClone(ref.avatarDecor.art.at(-1));
     avatarDecorAssets.images[tag.asset]={name:asset.name,image:asset.image};
     avatarDecor.art.push(tag);avatarDecor.order.push('art:'+tag.id);
     await patch(active,{avatarDecor,avatarDecorAssets});
     return active()&&{afterClose:()=>h.quill(tag.id)};
   }});
 const textRoute=()=>phone?[insert('text'),h.visible('[data-insert=text]')?'点「文字」，把示例短句放进书签。':'书签底图已放在羽毛笔右侧。点「添加」。']:
   h.selected()!=='avatarText'?route('avatarText'):[find('[data-avatar-text-fields] [data-footer-text-add]'),'点「新增文案」，把示例短句放进书签。'];
 step('addText','添加书签文字',()=>textRoute()[1],{
   enter:()=>{if(phone)h.quill(bookmark()?.id)},
   practiceText:ref.avatarDecor.text[0],
   target:()=>textRoute()[0],ready:()=>!!read('avatarDecor')?.text?.length});
 result('bookmarkResult','书签已添加','绘境已将书签图片和文字排在羽毛笔右侧。',()=>{h.select('avatarText');h.reveal()});
 const copy='[data-avatar-text-fields] [data-footer-text-value="content"]';
 step('caption','书签文字','可在「文字内容」里修改「拾一页春光」。',{
   enter:()=>{h.select('avatarText');h.reveal()},canProceed:()=>!!h.visible(copy)?.value.trim(),target:()=>find(copy)});
 const featherRow=()=>h.visible('[data-layer-control="art:'+pen()?.id+'|select"]');
 const featherSelected=()=>h.selected()==='avatarArt'&&h.artId()===pen()?.id;
 step('layers','查看图层',()=>featherSelected()?'羽毛笔已选中。预览中的虚线框标出了它的位置。':
   featherRow()?'图片和文字各占一层。点「姓名羽笔和细线」，选中羽毛笔。':'打开「图层」，选择「姓名羽笔和细线」。',{
   enter:()=>{h.select('avatarText');h.reveal()},leave:h.closeLayers,target:()=>featherSelected()?null:featherRow()||h.visible(phone?'[data-mobile-panel=layers]':'[data-workbench-layers]'),
   canProceed:featherSelected});
 chapter='flower';
 step('flower','思考入口',()=>assets.active?'选「思考小花」。':read('reasoningStyle')?.title?.background?.mode==='image'?'点「选择图片」。':'把「背景类型」改为「自选图片」。',{
   ...material('reasoning-flower','思考小花','reasoning','[data-reasoning-image]',()=>read('reasoningStyle')?.title?.background?.asset),
   prepareReasoning(before){
     const {mode,...position}=ref.reasoningStyle.title.overlay;
     return {...before,title:{...before.title,overlay:{...position,...before.title.overlay}}};
   },
   target:()=>find(assets.active?'[data-material-id="book-reasoning-flower"]':read('reasoningStyle')?.title?.background?.mode==='image'?'[data-reasoning-image]':'[data-reasoning-value="background.mode"]')});
 const moved=()=>read('reasoningStyle')?.title?.overlay?.mode==='avatar';
 step('flowerPosition','摆放小花',()=>moved()?'小花已移到头像旁。':'在「入口位置」选「头像区」。',{
   enter:()=>{h.select('reasoning');h.reveal()},target:()=>find('[data-reasoning-value="overlay.mode"]'),canProceed:moved});
 step('flowerReview','查看思考入口','小花已移到头像旁。在「入口位置」可调整摆放方式。',{
   enter:()=>{h.select('reasoning');h.reveal()},target:()=>find('[data-reasoning-value="overlay.mode"]')});
 chapter='body';
 step('card','消息卡片','点「底色」为整张消息卡片换色。示例 #fdf9f5',{
   ...at('cardLayout','[data-card-picker="baseColor"]'),canProceed:()=>!!read('cardAppearance')?.base?.color});
 const fontLibrary=()=>read('bodyText')?.fontSource==='library';
 step('body','正文字体',()=>fontLibrary()?'在「选择字体」里选一种字体，示例用思源宋体。':'把「字体」改为「从字体库选择」。',{
   enter:()=>h.select('body'),target:()=>find('[data-body-text-value='+(fontLibrary()?'font':'fontSource')+']'),
   canProceed:()=>fontLibrary()&&!!read('bodyText')?.font});
 for(const [field,label,description] of [['size','字号','控制文字大小'],['lineHeight','行高','调整段内相邻两行的距离'],['paragraphGap','段落间距','调整段落之间的空白']]){
   step('body-'+field,label,numeric('[data-body-text-value='+field+']',label,description+'，示例值为 '+ref.bodyText[field]+'。'),{
     ...at('body','[data-body-text-value='+field+']'),canProceed:()=>read('bodyText')?.[field]!=null});
 }
 step('leaves','添加右下角枝叶',()=>assets.active?'选「正文角叶」。':read('bodyPanel')?.enabled?'在「正文底纹」的右下角点「选择图片」。':'开启「显示背景卡片」。',{
   ...material('body-leaves','正文角叶','body','[data-body-art-pick="corner"]',()=>read('bodyPanel')?.artwork?.slots?.corner),
   target:()=>find(assets.active?'[data-material-id="book-body-leaves"]':read('bodyPanel')?.enabled?'[data-body-art-pick="corner"]':'[data-body-panel-value="enabled"]')});
 step('paper','正文底色','点「底色」单独调整正文背景。示例 #fffcf9',{
   ...at('body','[data-body-panel-picker="color"]'),canProceed:()=>!!read('bodyPanel')?.color});
 chapter='stats';
 step('stars','消息编号','在「数字前的图标」里选星形图标，观察消息编号前的变化。',{
   locate:'statsFloor',enter:()=>{h.select('statsFloor');h.bottom()},target:()=>find('[data-stat-value="icon.style"]'),
   canProceed:()=>read('nativeStats')?.roles?.common?.floor?.icon?.style==='maiden',
   ...advance(()=>completePracticeStats(read('nativeStats')))
 });
 result('statsResult','统计图标已补齐','绘境已把练习稿里 Token 数和生成耗时前的图标也换成星形。换法和消息编号一样。',h.bottom);
 const customButton=()=>read('messageButtons')?.roles?.common?.appearance?.colorSource==='custom';
 step('actions','编辑与更多',()=>customButton()?'点「颜色」为编辑和更多按钮换色。示例 #985761':'在共用外观里把「颜色来源」改为自定义。',{
   locate:'messageButtons',enter:()=>{h.select('messageButtons');h.bottom()},
   target:()=>find(customButton()?'[data-action-color]':'[data-action-group=appearance] [name=colorSource]'),
   canProceed:()=>customButton()&&!!read('messageButtons')?.roles?.common?.appearance?.color});
 chapter='input';
 step('inline','输入区排版','在「输入区排版」里选「输入框与按钮同排」。',{
   ...at('sendFrame','[data-send-frame-value="layout"]'),ready:()=>read('sendFrame')?.layout==='inline'});
 const solid=()=>read('sendFrame')?.borderColorMode==='solid';
 step('frameColor','输入区边框',()=>solid()?'点「色号」选择边框颜色。示例 #eab8c3':'把「边框颜色」改为自定义颜色。',{
   enter:()=>h.select('sendFrame'),target:()=>find(solid()?'[data-send-frame-picker=borderColor]':'[data-send-frame-value=borderColorMode]'),
   canProceed:()=>solid()&&!!read('sendFrame')?.borderColor});
 step('frameWidth','边框粗细',numeric('[data-send-frame-value=borderWidth]','边框粗细','示例为 1 px。'),{
   ...at('sendFrame','[data-send-frame-value=borderWidth]'),canProceed:()=>read('sendFrame')?.borderWidth>0});
 step('poem','输入框里的诗句',()=>read('input')?.enabled?'在「平时的文案」里写一句话，如「水光潋滟晴方好」。':'把「启用自定义文案」从「关闭」改为「启用」。',{
   enter:()=>h.select('input'),canProceed:()=>!!h.visible('[data-placeholder-copy]')?.value.trim(),target:()=>find(read('input')?.enabled?'[data-placeholder-copy]':'[data-copy-enabled]')});
 for(const [object,title] of [['options_button','菜单']]){
   const file='input-'+object.toLowerCase()+'.png',url=imageURL('flat/'+file);
   const example={kind:'image',id:'book-'+object,name:'少女之书 · '+title,file,url,image:url};
   const done=()=>!assets.active&&!!read('sendIcons')?.buttons?.[object];
   const guide=()=>{
     if(assets.active)return [find('[data-material-id="'+example.id+'"]'),'选「'+example.name+'」。'];
     if(h.mode.value!=='replace')return [h.mode,'在「显示方式」里选更换图标或图片。'];
     return [h.choose,'点「'+h.choose.textContent+'」更换'+title+'图标。'];
   };
   step('icon-'+object,title+'图标',()=>done()?title+'图标已更换。'+(object==='mes_stop'?'生成回复时才会显示停止按钮。':''):guide()[1],{
     locate:object,materialObject:object,practiceImage:example,enter:()=>h.select(object),
     target:()=>done()?null:guide()[0],canProceed:done,leave:()=>assets.closeTarget(object)});
 }
 step('inputIconsFill','补齐输入区图标','魔棒、发送、停止图标的换法和菜单一样。接下来由教程补齐练习稿里的这三枚图标。',{
   actionLabel:'补齐输入区图标',...advance(()=>completePracticeInputIcons(read('sendIcons'),ref.sendIcons))
 });
 result('inputResult','输入区图标已补齐','绘境已替练习稿换好魔棒、发送和停止图标。停止图标只在生成回复时出现。');
 chapter='finish';
 step('experience','试用聊天页面',()=>h.editing()?'点顶部「体验」，试用聊天页面。':'查看长短消息，点头像旁的小花展开思考内容。',{
   enter:h.chat,target:()=>!h.editing()?null:h.visible(phone?'[data-phone-mode]':'[data-mode="experience"]'),
   canProceed:()=>!h.editing(),action:()=>{if(h.editing())throw Error('点「体验」后再查看效果。');h.edit()}});
 step('save','保存作品','可先修改作品名。练习作品会单独保存在当前浏览器的作品库里。',{
   target:()=>h.visible(phone?'[data-mobile-rename]':'[data-name-display]'),actionLabel:'保存到作品库',action:h.save});
 step('export','带走作品','下载工程可留作编辑。要在酒馆使用，点「导出酒馆主题」，在弹窗里下载主题和示例素材，再点「关闭」。',{
   actionLabel:'导出酒馆主题',action:(active,button)=>h.downloadTheme(button),
   alt:{label:'下载工程',run:h.download,success:'已下载工程，可重新导入继续编辑。'}});
 step('done','少女之书已保存','练习作品已存入作品库。返回后继续编辑原来的作品。',{finish:true,actionLabel:'返回原稿',alt:{label:'再次导出',run:()=>h.exportTheme()}});
 if(unit&&unit!=='finish'){
   const title=chapters.find(c=>c[0]===unit)[1];
   steps.push({chapter:title,key:'completed',title:'本章完成',copy:'可下载本章工程，留作继续编辑。',finish:true,actionLabel:'返回原稿',alt:{label:'下载工程',run:h.download,success:'已下载工程，可重新导入继续编辑。'}});
 }
 const start=steps.findIndex(s=>s.key===resume);
 return mountGuide(h,steps,Math.max(0,start));
}
