import {color} from './page-surfaces-editor.mjs';
export const controlFields=({colors,sizes})=>{
  const basic=[],states=[];
  for(const [id,label] of Object.entries(colors)){
    const group=/^(hover|active|selected|locked|focus)/.test(id)?states:basic;
    group.push(color(id,label));
  }
  const dimensions=[];
  for(const [id,[label,min,max,unit='px']] of Object.entries(sizes)){
    const target=unit==='%'?basic:dimensions;
    target.push(`<label class="field">${label}<span class="composer-value"><input type="number" data-page-panel-value="${id}" min="${min}" max="${max}" placeholder="${unit==='%'?'100':'沿用'}"> ${unit}</span></label>`);
  }
  return `
    <fieldset><legend>基础外观</legend>${basic.join('')}</fieldset>
    ${dimensions.length?'<fieldset><legend>尺寸与排版</legend>'+dimensions.join('')+'</fieldset>':''}
    ${states.length?'<fieldset><legend>交互外观</legend>'+states.join('')+'</fieldset>':''}
`;
};
