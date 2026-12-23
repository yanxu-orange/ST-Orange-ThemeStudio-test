// Hue starts at twelve o'clock. Radius is saturation, slider is brightness.
export function colorWheel(panel,onChange){
  const disk=panel.querySelector('button'),light=panel.querySelector('input');
  let hue=0,saturation=0,brightness=1;
  function hex(value){
    return '#'+[5,3,1].map(offset=>{
      const k=(offset+hue/60)%6;
      const channel=value*(1-saturation*Math.max(0,Math.min(k,4-k,1)));
      return Math.round(channel*255).toString(16).padStart(2,'0');
    }).join('');
  }
  function draw(){
    const radians=hue*Math.PI/180;
    disk.style.setProperty('--x',50+50*saturation*Math.sin(radians)+'%');
    disk.style.setProperty('--y',50-50*saturation*Math.cos(radians)+'%');
    disk.style.setProperty('--value',brightness);
    light.style.background='linear-gradient(to right,black,'+hex(1)+')';
    light.value=brightness*100;
  }
  function update(){ draw();onChange(hex(brightness)); }
  function point(e){
    const rect=disk.getBoundingClientRect();
    const x=(e.clientX-rect.left)/rect.width*2-1,y=(e.clientY-rect.top)/rect.height*2-1;
    saturation=Math.min(1,Math.hypot(x,y));
    hue=(Math.atan2(x,-y)*180/Math.PI+360)%360;
    if(!brightness)brightness=1;
    update();
  }
  disk.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    disk.setPointerCapture(e.pointerId);
    point(e);
  };
  disk.onpointermove=e=>{if(disk.hasPointerCapture(e.pointerId))point(e)};
  disk.onkeydown=e=>{
    if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();
    if(e.key==='ArrowLeft'||e.key==='ArrowRight')hue=(hue+(e.key==='ArrowLeft'?355:5))%360;
    else saturation=Math.max(0,Math.min(1,saturation+(e.key==='ArrowUp'?.05:-.05)));
    update();
  };
  light.oninput=()=>{brightness=light.valueAsNumber/100;update()};
  return color=>{
    const [r,g,b]=color.slice(1).match(/../g).map(c=>parseInt(c,16)/255);
    brightness=Math.max(r,g,b);
    const range=brightness-Math.min(r,g,b);
    saturation=brightness?range/brightness:0;
    if(range)hue=((brightness===r?(g-b)/range:brightness===g?2+(b-r)/range:4+(r-g)/range)*60+360)%360;
    draw();
  };
}
