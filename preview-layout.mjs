/** Use the phone viewport or fit the captured desktop chat into the editor area. */
export function previewFrameGeometry(chatWidth,viewportWidth,sidebarRight,narrow=false){
 if(viewportWidth<=700)return {width:Math.max(1,viewportWidth),left:0};
 const margin=18;
 const available=Math.max(1,viewportWidth-margin-sidebarRight);
 const desired=narrow?390:Number.isFinite(chatWidth)&&chatWidth>0?chatWidth:available;
 const width=Math.min(desired,available);
 return {width,left:margin+(available-width)/2};
}
