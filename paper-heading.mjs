// The lesson and mixer create ordinary, independently editable decoration layers.
export function paperLayers(page,title,subtitle=subtitles[page]){
  // Keep the lesson's layer IDs when editing a saved practice project.
  const prefix=page==='settings'?'desktop-page-':'paper-'+page+'-';
  const text={kind:'text',lineHeight:1.35,align:'left',scaleX:1,x:4.45,widthMode:'percent',width:92};
  return [
    {id:prefix+'rule',kind:'shape',name:'标题短线',width:1.875,widthUnit:'percent',side:'left',vertical:'top',
      x:5,y:20,offsetUnit:'px',rotation:0,opacity:100,shape:'rectangle',height:2,heightUnit:'px',cornerRadius:0,
      fillMode:'solid',color:'#854453',color2:'#e9ca81',gradientAngle:90},
    {...text,id:prefix+'title',text:title,size:22,weight:600,fontSource:'library',font:'source-han-serif-cn',color:'#52393a',y:8},
    {...text,id:prefix+'subtitle',text:subtitle,size:10.5,weight:400,fontSource:'inherit',color:'#806970',y:39}
  ];
}

export const subtitles={
  characters:'CHARACTERS',presets:'PRESETS',connection:'API CONNECTION',formatting:'REPLY FORMAT',worldbook:'WORLD INFO',
  settings:'USER SETTINGS',backgrounds:'BACKGROUNDS',extensions:'EXTENSIONS',personas:'PERSONAS'
};

export function togglePaperLayers(page,label,layers=[],enabled){
  const template=paperLayers(page,label);
  const owned=new Set(template.map(layer=>layer.id));
  if(layers.some(layer=>owned.has(layer.id))){
    return layers.map(layer=>owned.has(layer.id)&&(layer.visible!==false)!==enabled?{...layer,visible:enabled}:layer);
  }
  return enabled?[...layers,...template]:layers;
}
