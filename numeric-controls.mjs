const preference='huijing.mobile.numbers';
const choices=['auto','0.1','1','5','10','custom'];
const directions={x:'←→',y:'↑↓',offsetX:'←→',offsetY:'↑↓',rotation:'↶↷'};
const icons={'+':'M4 10H16M10 4V16','−':'M4 10H16','←':'M17 10H3M9 4L3 10L9 16','→':'M3 10H17M11 4L17 10L11 16',
  '↑':'M10 17V3M4 9L10 3L16 9','↓':'M10 3V17M4 11L10 17L16 11',
  '↶':'M3 9A7 7 0 1 1 6 16M3 4V9H8','↷':'M17 9A7 7 0 1 0 14 16M17 4V9H12'};
const artRanges={rotation:[-180,180],opacity:[0,100],focalX:[0,100],focalY:[0,100],cornerRadius:[0,250],gradientAngle:[0,360]};
export function nudgeValue(input,base,sign,step){
  const bounds=artRanges[input.dataset.artValue];
  const min=input.min!==''?Number(input.min):bounds?.[0]??-Infinity;
  const max=input.max!==''?Number(input.max):bounds?.[1]??Infinity;
  const tick=input.step==='any'?0:Number(input.step)||1;
  const delta=step || tick || (/lineHeight/i.test(Object.values(input.dataset).join(' ')) ? 0.1 : 1);
  const origin=Number.isFinite(min)?min:0;
  const value=Number.isFinite(input.valueAsNumber)?input.valueAsNumber:Math.max(min,Math.min(max,base));
  const next=tick?origin+(Math.round((value-origin)/tick)+sign*Math.max(1,Math.round(delta/tick)))*tick:value+sign*delta;
  return Number(Math.min(max,Math.max(min,next)).toFixed(5));
}
// Keep the editable desktop input, its units and its normal change/undo path.
function desktopNumbers(inspector,view,defaultFor){
  const selector='.composer-value>input[type=number],.art-dimensions label>span>input[type=number]';
  const mounted=new Map();
  function attach(input){
    if(mounted.has(input))return;
    const wrap=input.parentElement;
    const name=input.closest('label')?.firstChild?.textContent.trim()||'数值';
    const pair=view.document.createElement('div');
    pair.className='pc-steps';
    for(const sign of [-1,1]){
      const b=view.document.createElement('button');
      b.type='button';b.textContent=sign>0?'+':'−';
      b.disabled=input.disabled||input.readOnly;
      b.title=name+(sign>0?'增大':'减小');b.setAttribute('aria-label',b.title);
      // A locked pair must release the opposite field before its value is recomputed.
      if(!input.closest('.art-dimensions'))b.onpointerdown=e=>e.preventDefault();
      b.onclick=e=>{
        e.preventDefault();
        if(input.disabled||input.readOnly)return;
        const base=input.value===''?(defaultFor?.(input)??(Number(input.placeholder)||0)):0;
        const value=String(nudgeValue(input,base,sign,0));
        if(value===input.value)return;
        input.value=value;
        input.dispatchEvent(new view.Event('change',{bubbles:true}));
      };
      pair.append(b);
    }
    wrap.append(pair);mounted.set(input,pair);
  }
  const observer=new view.MutationObserver(records=>{
    for(const {target,type} of records){
      if(type!=='attributes')continue;
      const pair=mounted.get(target);
      if(pair)for(const button of pair.children)button.disabled=target.disabled||target.readOnly;
    }
    for(const record of records)for(const el of record.addedNodes){
      if(el.nodeType!==1)continue;
      if(el.matches(selector))attach(el);
      el.querySelectorAll(selector).forEach(attach);
    }
    for(const [field,pair] of mounted)if(!inspector.contains(field)){pair.remove();mounted.delete(field)}
  });
  return on=>{
    observer.disconnect();
    if(on){
      inspector.querySelectorAll(selector).forEach(attach);
      observer.observe(inspector,{subtree:true,childList:true,attributeFilter:['disabled','readonly']});
    }else{
      for(const pair of mounted.values())pair.remove();
      mounted.clear();
    }
  };
}
export function numberPanel(inspector,view,defaultFor){
  const desktop=desktopNumbers(inspector,view,defaultFor);
  desktop(true);
  const bar=view.document.createElement('div');
  bar.className='number-mode';
  bar.hidden=true;
  bar.innerHTML=`<select aria-label="数值调节方式"><option value="quick">快捷加减</option><option value="manual">手动输入</option></select>
    <label>步长<select aria-label="步长">${choices.map((v,i)=>'<option value="'+v+'">'+(i===0?'自动':v==='custom'?'自定义':v)+'</option>').join('')}</select></label>
    <input type="number" step="any" min="0.01" max="100" aria-label="自定义步长">`;
  inspector.querySelector('.property-title').after(bar);
  const [mode,step]=bar.querySelectorAll('select'),custom=bar.querySelector('input');
  let prefs={},enabled=false;
  try{prefs=JSON.parse(view.localStorage.getItem(preference))||{}}catch{}
  mode.value=prefs.mode==='manual'?'manual':'quick';
  step.value=choices.includes(prefs.step)?prefs.step:'auto';
  custom.value=valid(prefs.custom)?prefs.custom:1;
  function valid(n){return Number.isFinite(n)&&n>=.01&&n<=100}
  const fields=new Map();
  let fieldId=0;
  function attach(input){
    const box=input.parentElement,label=input.closest('label');
    // The first inserted stepper would otherwise become the implicit label target.
    const bindLabel=label && !label.hasAttribute('for') && label.control===input;
    const assignId=bindLabel && !input.id;
    if(assignId)input.id='hj-number-'+(++fieldId);
    if(bindLabel)label.htmlFor=input.id;
    const caption=label?.querySelector('.measure-name');
    const name=label?.firstChild.textContent.trim()||'数值';
    const key=Object.values(input.dataset)[0];
    const arrows=directions[key]||'−+';
    const optional=!input.hasAttribute('data-art-value') && (input.value===''||input.placeholder.startsWith('沿用')||input.matches('[data-shared-title-value],[data-shared-field-value=radius]'));
    const old=input.placeholder;
    const fallback=old.trim()!==''&&Number.isFinite(+old)?Number(old):undefined;
    const created=[];
    function button(cls,text,title,apply){
      const el=view.document.createElement('button');
      el.type='button';el.className=cls;el.textContent=text;el.setAttribute('aria-label',title);
      el.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')e.preventDefault()});
      el.addEventListener('click',e=>{
        e.preventDefault();
        if(input.disabled)return;
        const value=String(apply());
        if(value===input.value)return;
        input.value=value;
        input.dispatchEvent(new view.Event('change',{bubbles:true}));
        sync();
      });
      created.push(el);
      return el;
    }
    if(optional){
      input.placeholder=' ';
      if(!caption)box.append(button('mobile-number-inherit','↺','重置'+name,()=>''));
    }
    for(const sign of [-1,1]){
      const glyph=arrows[sign<0?0:1];
      const control=button('mobile-number-nudge',glyph,name+({'←':'向左','→':'向右','↑':'向上','↓':'向下','↶':'逆时针','↷':'顺时针','−':'减小','+':'增大'}[glyph]),()=>{
        const amount=step.value==='custom'?Number(custom.value):Number(step.value);
        const base=input.value===''?(defaultFor?.(input)??fallback??(/opacity|scale/i.test(key)?100:/size|fontSize/i.test(key)?16:0)):0;
        return nudgeValue(input,base,sign,valid(amount)?amount:0);
      });
      control.innerHTML=`<svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[glyph]}"/></svg>`;
      if(sign<0)input.before(control);else input.after(control);
    }
    if(!caption && box.classList.contains('composer-value') && !box.closest('[data-art-fill]')){
      const pair=view.document.createElement('span');
      pair.className='nudge-pair';
      pair.append(...box.querySelectorAll('.mobile-number-nudge'));
      box.append(pair);
      created.push(pair);
    }
    const readout=view.document.createElement('output');
    readout.setAttribute('aria-label',name);
    const pair=box.querySelector('.nudge-pair');
    if(pair)pair.firstChild.after(readout);
    else input.after(readout);
    created.push(readout);
    function sync(){
      const suffix=box.querySelector(':scope > span:not([hidden],.nudge-pair)')?.textContent.trim()||'';
      const text=input.value===''?'':Number(input.valueAsNumber.toFixed(2))+suffix;
      if(readout.textContent!==text)readout.textContent=text;
    }
    fields.set(input,{sync,remove(){
      for(const el of created)el.remove();
      if(bindLabel)label.removeAttribute('for');
      if(assignId)input.removeAttribute('id');
      input.placeholder=old;input.readOnly=false;
    }});
  }
  function show(el,on){if(el.hidden===on)el.hidden=!on}
  function refresh(){
    if(!enabled)return;
    const quick=mode.value==='quick';
    inspector.toggleAttribute('data-quick',quick);
    show(step.parentElement,quick);
    show(custom,quick&&step.value==='custom');
    let visible=false;
    for(const input of inspector.querySelectorAll('.composer-value>input[type=number],.art-dimensions label>span>input[type=number]')){
      if(input.closest('[hidden]'))continue;
      visible=true;
      if(!fields.has(input))attach(input);
      // The size popover uses the actual field between its two nudge buttons.
      input.readOnly=quick&&!input.closest('.art-dimensions');
      if(quick)fields.get(input).sync();
      for(const el of input.parentElement.querySelectorAll('.mobile-number-nudge')){
        el.disabled=input.disabled;
        show(el,quick);
      }
    }
    const content=inspector.querySelector(':is([data-avatar-text-fields],[data-footer-text-fields],[data-page-head-words],[data-send-art-fields],[data-page-head-art-fields]):not([hidden]) > fieldset:not([hidden]):has([data-content-title])');
    const anchor=content??inspector.querySelector('.property-title');
    if(anchor.nextElementSibling!==bar)anchor.after(bar);
    show(bar,visible);
  }
  bar.addEventListener('change',()=>{
    if(!valid(custom.valueAsNumber))custom.value=1;
    try{view.localStorage.setItem(preference,JSON.stringify({mode:mode.value,step:step.value,custom:custom.valueAsNumber}))}catch{}
    refresh();
  });
  return {refresh,enable(on){
    enabled=on;
    if(on)desktop(false);
    if(!on)inspector.querySelector('.property-title').after(bar);
    if(on)refresh();
    else{
      bar.hidden=true;inspector.removeAttribute('data-quick');
      for(const field of fields.values())field.remove();
      fields.clear();desktop(true);
    }
  }};
}
export const numberStyles=`
.workbench:not([data-workbench-mobile]) .inspector {
 & :is(.composer-value,.art-dimensions label>span):has(>.pc-steps){position:relative;padding-inline:34px!important;box-sizing:border-box;min-height:34px}
 & .pc-steps{position:absolute;inset:0;display:flex;justify-content:space-between;align-items:center;pointer-events:none}
 & .pc-steps button{pointer-events:auto;min-width:0!important;min-height:32px!important;height:32px;width:31px;padding:0!important;margin:0;font:500 16px/1 sans-serif;border:1px solid var(--hair,#ccd3e0);color:inherit;background:var(--wash,#f4f7fc);border-radius:6px}
 & .pc-steps button:enabled:hover{color:white;background:var(--wb-primary,#425784)}
 & .pc-steps:has(button:disabled){opacity:.45}
 & :has(>.pc-steps)>input[type=number]{appearance:textfield}
 & :has(>.pc-steps)>input::-webkit-inner-spin-button{appearance:none}
}

.workbench[data-workbench-mobile] .inspector {
  & .number-mode:not([hidden]){display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:6px 0 10px}
  /* Keep the step selector reachable in long property groups. Manual entry
     uses the whole remaining viewport, including when the keyboard is open. */
  &[data-quick]:has(.number-mode:not([hidden])){scroll-padding-top:54px}
  &[data-quick] .number-mode:not([hidden]){
    position:sticky;top:0;z-index:4;background:var(--pale,white);
    box-shadow:0 -10px 0 var(--pale,white),0 5px 0 var(--pale,white);
  }
  & .number-mode :is(input,select){min-height:32px;height:32px;padding:2px 6px;background:var(--mobile-paper,white);border:1px solid var(--line,#deddec);border-radius:7px;color:var(--tone);width:auto;min-width:0;font-size:13px}
  & .number-mode > select,& .number-mode label:not([hidden]){flex:1 0 auto}
  & .number-mode label:not([hidden]){display:flex;align-items:center;gap:7px;font-size:13px;white-space:nowrap}
  & .number-mode label select{flex:1 0 auto}
  & .number-mode input{flex:0 0 60px;width:60px}
  & [hidden].mobile-number-nudge,&[data-quick] [data-art-distance-note]{display:none!important}
  & .composer-value:has(input:placeholder-shown)>span:not(.nudge-pair){visibility:hidden}
  & .composer-value:has(input:disabled) :is(.mobile-number-nudge,.mobile-number-inherit){opacity:.4;pointer-events:none}
  & .composer-fields fieldset label:has(.mobile-number-inherit){position:relative}
  & .composer-fields fieldset label .composer-value button.mobile-number-inherit{position:absolute;right:0;top:-4px;min-height:24px;width:28px;padding:0;font-size:16px;color:var(--tone);background:none}
  & .composer-value input:placeholder-shown~button.mobile-number-inherit{visibility:hidden}
  & .composer-fields fieldset .field:has([data-art-value=cornerRadius],[data-art-value=gradientAngle]){display:grid!important;grid-template-columns:minmax(0,1fr);gap:4px!important}
  & button.mobile-number-nudge:not([hidden]){
    display:inline-flex;align-items:center;justify-content:center;padding:0;line-height:1;
  }
  & button.mobile-number-nudge svg{display:block;flex:none;pointer-events:none}
  & .nudge-pair{display:none}
  &[data-quick] .composer-fields.send-art-fields:not([hidden]) fieldset .art-dimensions{
    display:flex;flex-wrap:wrap;gap:8px;
    & label{display:flex;align-items:center;min-height:36px;flex:1 0 auto;min-width:max-content;gap:3px;font-size:12px;white-space:nowrap}
    & label>span:has(output){
      flex:1 0 auto;gap:2px!important;
      & output{flex:1 0 auto;margin:0;font-size:12px;min-width:max-content}
      & select:not([hidden]){order:2;appearance:none;text-align:center;border-radius:6px;padding:0;width:32px;height:32px;min-height:32px;flex:none;color:var(--tone);background:var(--soft)}
    }
  }
  & output{display:none}
  &[data-quick] .composer-fields fieldset label.field:has(>.composer-value output):not([hidden]){
    display:flex!important;align-items:center!important;gap:3px!important;flex-wrap:wrap;padding:0;min-width:0;white-space:nowrap;font-size:12px;
    & > .composer-value{flex:1 0 max-content;max-width:none!important}
  }
  &[data-quick] .composer-fields fieldset label.field[data-phone-single]>.composer-value{
    max-width:200px!important;margin-left:5px;
    & > .nudge-pair{flex:0 1 126px}
    & > .nudge-pair button{flex:1;height:36px}
  }
  &[data-quick] :is(.composer-value,.art-dimensions label>span):has(output){
    display:flex!important;gap:2px!important;align-items:center;justify-content:flex-end;min-width:0;
    & > input,& > span:not(.nudge-pair){display:none!important}
    & > .nudge-pair{display:flex;align-items:center;gap:4px}
    & > .nudge-pair button{margin:0;width:32px;height:32px;min-height:32px;background:var(--mobile-paper,white);border:1px solid var(--rule);border-radius:7px;color:var(--ink)}
    & output{display:block;order:0;min-width:28px;text-align:center;white-space:nowrap;font-size:12px;font-variant-numeric:tabular-nums;color:var(--tone)}
    & output:empty::before{content:"沿用";color:var(--mobile-muted)}
    & > button.mobile-number-nudge{margin:0!important;min-height:30px!important;flex:0 0 30px!important;width:30px!important;height:30px!important;aspect-ratio:1;background:var(--mobile-paper,white)!important;color:var(--ink)!important;border:1px solid var(--line,#ddddeb)!important;border-radius:7px;box-shadow:none;min-width:0!important;font-size:16px}
    & > button.mobile-number-nudge:active{background:var(--soft)!important;border-color:var(--tone)!important}
    & > button.mobile-number-inherit{position:static!important;order:-2;flex:0 0 18px!important;width:18px!important;min-width:0!important;outline-offset:-2px;margin:0 auto 0 3px!important;font-size:14px!important}
    &:has(input:placeholder-shown)>button.mobile-number-inherit{display:none!important}
  }
  &[data-quick] .composer-fields.send-art-fields:not([hidden]) fieldset[data-art-popup=size] .art-dimensions{
    & label{flex:1 0 100%;min-width:0;gap:8px;font-size:13px}
    & label>span:has(output){
      flex:1 1 0;min-width:0;gap:4px!important;
      & output{display:none}
      & input[type=number]{
        display:block!important;flex:1 1 0;min-width:0;height:40px;text-align:center;
        appearance:textfield;font-size:16px;font-variant-numeric:tabular-nums;color:var(--ink)
      }
      & input::-webkit-inner-spin-button{appearance:none}
      & button.mobile-number-nudge{flex-basis:40px!important;height:40px!important;width:40px!important}
      & select:not([hidden]){height:40px;width:40px}
    }
  }
  &[data-quick] [data-mobile-form] [data-measure] .composer-value:has(output){
    gap:4px!important;
    & > button.mobile-number-nudge{flex:1 0 32px!important;min-height:36px!important}
    & output{min-width:28px;max-width:calc(100% - 72px);font-size:12px;white-space:normal;overflow-wrap:anywhere}
  }
  /* Paired fields share a caption row and a full-width control row. */
  &[data-quick] .composer-fields fieldset label.field:not([data-phone-single]):has(>.composer-value>.nudge-pair):not([hidden]){
    display:flex!important;align-items:center;align-content:end;gap:0 4px!important;align-self:end;
    font-size:13px;white-space:normal;
    & > .composer-value{display:contents!important}
    & > .composer-value > button.mobile-number-inherit{background:none;border:0;order:1;margin:0!important;min-height:18px;height:18px}
    & > .composer-value > .nudge-pair{order:2;flex:0 0 100%;margin-top:4px}
    & .nudge-pair button{flex:1;height:36px}
  }
  &[data-quick] .composer-fields fieldset [data-phone-width]:has([data-metadata-width]:not([hidden])){
    grid-template-columns:minmax(0,1fr) minmax(0,1fr);
    & label.field:has([data-metadata-value=widthMode]){display:grid;grid-template-columns:1fr;gap:4px}
  }
  @media(min-width:358px){
    &:not([data-quick]) .composer-fields.send-art-fields fieldset [data-art-fill] label.field:has([data-art-value=cornerRadius],[data-art-value=gradientAngle]){
      display:flex!important;align-items:center;justify-content:space-between;
      & .composer-value{width:78px;max-width:78px}
    }
    & .composer-fields.send-art-fields fieldset [data-art-fill]:has([data-art-radius]:not([hidden])):not([hidden]){
      display:grid!important;grid-template-columns:minmax(0,1fr) auto auto!important;column-gap:12px!important;align-items:center!important;
      & > label.field:has([data-art-value=fillMode]){grid-column:auto!important;gap:4px}
      & > label.field:has([data-art-value=fillMode]) select{min-width:0;width:100%;padding:2px 3px;height:32px;min-height:32px}
      & > label.field:has(input[type=color]){gap:4px}
      & > label.field:has(input[type=color]) [data-art-label]{min-width:0}
      & input[type=color]{width:32px;height:32px;min-height:32px}
      & [data-art-radius] .composer-value{flex:none;gap:3px!important}
      & [data-art-radius] output{min-width:32px}
      &:has([data-art-gradient]:not([hidden])){
        grid-template-columns:repeat(4,minmax(0,1fr))!important;column-gap:8px!important;
        & > label.field:has([data-art-value=fillMode]){grid-area:1/1/2/3!important}
        & [data-art-radius]{grid-area:1/3/2/5}
        & [data-art-radius] .composer-value{flex:1}
        & [data-art-gradient]{display:contents}
        & label.field:has([data-art-value=color]){grid-area:2/1}
        & label.field:has([data-art-value=color2]){grid-area:2/2}
        & label.field:has([data-art-value=gradientAngle]){grid-area:2/3/3/5!important}
        & label.field:has(input[type=color]){gap:3px;white-space:nowrap}
        & label.field:has(input[type=color]) [data-art-label]{min-width:0;font-size:12px}
        & input[type=color]{width:30px;height:30px;min-height:30px}

      }
    }
  }
  @media(max-width:355px){
    &[data-quick] .composer-fields fieldset .art-axis,
    &[data-quick] .composer-fields fieldset:has(>[data-art-offset]){column-gap:5px!important}
  }
}
`;
