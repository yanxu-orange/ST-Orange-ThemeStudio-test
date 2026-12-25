export const MUSIC_APPEARANCE_LAYER='huijing-music-skin';
export function readAuthoredMusicAppearance(sheet,layout,art){
 if(!['compact','illustrated'].includes(layout))return null;
 const layers=Array.from(sheet?.cssRules??[]).filter(rule=>rule.name===MUSIC_APPEARANCE_LAYER&&rule.cssRules&&/^@layer\b/.test(rule.cssText||''));
 const css=layers.flatMap(layer=>Array.from(layer.cssRules,rule=>rule.cssText)).join('\n').trim();
 if(!css||css.length>200000)return null;
 const match=/^url\(\s*["']?([^"')]+)["']?\s*\)$/i.exec(art||'');
 const url=match?.[1]||'';
 let image='';
 if(url.length<=1500000&&/^data:image\/(?:png|webp|jpeg);base64,[a-z0-9+/=]+$/i.test(url))image=url;
 else try{const parsed=new URL(url);if(parsed.protocol==='https:'&&!parsed.username&&!parsed.password)image=parsed.href;}catch{}
 return {layout,css,...(image?{art:image}:{})};
}
