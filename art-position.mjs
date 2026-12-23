// Layer offsets are signed screen-axis displacements. Only CSS insets use edge distances.
import {imageDimensions} from './image-sizing.mjs';

export const anchors = [
  ['left','top','左上'],['center','top','上中'],['right','top','右上'],
  ['left','center','左中'],['center','center','居中'],['right','center','右中'],
  ['left','bottom','左下'],['center','bottom','下中'],['right','bottom','右下'],
];
const factor={left:0,top:0,center:.5,right:1,bottom:1};
export const xEdge=layer=>layer.side==='right'?'right':'left';
export const yEdge=layer=>layer.vertical==='bottom'?'bottom':'top';
export const edgeOffsets=layer=>({x:layer.side==='right'?-layer.x:layer.x,y:layer.vertical==='bottom'?-layer.y:layer.y});
export const offsetLimit=layer=>layer.offsetUnit==='percent'?600:20000;
const round=n=>Math.round(n*1e5)/1e5;

export function reanchor(layer,anchor,region){
  const [side,vertical]=anchor.split('/');
  if(!anchors.some(([a,b])=>a===side&&b===vertical))throw Error('请选择定位点。');
  if(side===layer.side&&vertical===layer.vertical)return layer;
  if(!(region?.width>0&&region.height>0))throw Error('请先在预览中显示装饰区域，再切换定位点。');
  const unit=(value,axis)=>value==='percent'?region[axis]/100:1;
  const size=layer.kind==='image'?imageDimensions(layer,region):{
    width:layer.width*unit(layer.widthUnit,'width'),height:layer.height*unit(layer.heightUnit,'height')
  };
  const shift=(before,after,axis)=>(factor[before]-factor[after])*(region[axis]-size[axis])/unit(layer.offsetUnit,axis);
  return {...layer,side,vertical,x:round(layer.x+shift(layer.side,side,'width')),y:round(layer.y+shift(layer.vertical,vertical,'height'))};
}

// Independent translate keeps the pivot stable under rotation, including auto-sized images.
export function centeredBox(layer,box,{width="100%",height="100%"}={}){
  if(layer.cover || layer.side!=='center'&&layer.vertical!=='center')return box;
  const x=layer.side==='center',y=layer.vertical==='center';
  return {...box,...x&&{left:'calc(('+width+') / 2 + '+box.left+')'},...y&&{top:'calc(('+height+') / 2 + '+box.top+')'},
    translate:(x?'-50%':'0%')+' '+(y?'-50%':'0%')};
}
export function anchoredBackground(edge,offset){
  return edge==='center'?'calc(50% + '+offset+')':offset;
}
