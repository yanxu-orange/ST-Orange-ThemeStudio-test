import {color} from './page-surfaces-editor.mjs';
export const controlFields=({colors,sizes})=>{
  const basic=[],states=[];
  for(const [id,label] of Object.entries(colors)){
    const group=/^(hover|active|selected|locked|focus)/.test(id)?states:basic;
    group.push(color(id,label));
  }
  return `
    <fieldset><legend>基础外观</legend>${basic.join('')}</fieldset>
    <fieldset><legend>尺寸与排版</legend>${Object.entries(sizes).map(([id,[label,min,max]])=>`<label class="field">${label}<span class="composer-value"><input type="number" data-page-panel-value="${id}" min="${min}" max="${max}" placeholder="沿用"> px</span></label>`).join('')}</fieldset>
    ${states.length?'<fieldset><legend>交互外观</legend>'+states.join('')+'</fieldset>':''}
`;
};
