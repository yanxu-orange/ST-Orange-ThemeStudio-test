// Public CSS keys are the contract for manual editing and the optional companion.
export const EXPORT_FORMAT = 2;
const fields = Object.freeze({
  bodyFont:['body-font','正文字体'],
  bodySize:['body-size','正文字号'],
  bodyInk:['body-ink','正文颜色'],
  dialogueInk:['dialogue-ink','对白颜色'],
  inputFont:['input-font','输入字体'],
  inputSize:['input-size','输入字号'],
  inputInk:['input-ink','输入文字颜色'],
  bodyArtCorner:['art-body-corner','正文右下角插图'],
  bodyArtTop:['art-body-top','正文顶部插图'],
  bodyArtTopLeft:['art-body-top-left','正文左上角插图'],
  bodyArtTopRight:['art-body-top-right','正文右上角插图'],
});
export const BODY_ART_FIELDS = Object.freeze({
  corner:'bodyArtCorner',top:'bodyArtTop',topLeft:'bodyArtTopLeft',topRight:'bodyArtTopRight',
});

export function createThemeExportFormat() {
  const values = new Map();
  const ref = (field,value)=>{
    if (!Object.hasOwn(fields,field)) throw Error('未知的主题自定义项。');
    const [id] = fields[field];
    const property = '--huijing-theme-'+id;
    values.set(field,{property,value});
    return 'var('+property+')';
  };
  return {
    ref,
    print() {
      const lines = Object.keys(fields).filter(field=>values.has(field)).map(field=>{
        const {property,value}=values.get(field);
        return '  /* '+fields[field][1]+' */\n  '+property+': '+value+';';
      });
      return [
        '/* 由绘境 · 美化工坊导出 · yanxu-orange · 主题格式 '+EXPORT_FORMAT+' */',
        '/* 字体、字号与颜色 */',
        'html {\n  --huijing-theme-format: '+EXPORT_FORMAT+';'+(lines.length?'\n'+lines.join('\n'):'')+'\n}',
      ].join('\n');
    },
  };
}

export function exportCssSection(label, rules) {
  const css = rules.filter(Boolean).join('\n');
  return css ? '/* ── '+label+' ── */\n'+css : '';
}
