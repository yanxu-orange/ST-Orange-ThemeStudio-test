// Count the URLs present in the compiled CSS, not every source asset in the
// picker. Linked replacements, omitted slots and deduplication affect the file.
export function measureTheme(theme,serialized) {
  const total=new Blob([serialized]).size;
  let fonts=0,images=0;
  for(const match of theme.custom_css.matchAll(/url\("data:(font|image)\/[^"]+"\)/gi)){
    const data=match[0].slice(5,-2);
    const bytes=data.slice(0,90).includes(';base64,') ? data.length : new Blob([JSON.stringify(data)]).size-2;
    if(match[1].toLowerCase()==='font')fonts+=bytes;
    else images+=bytes;
  }
  return {total,fonts,images};
}
export function formatBytes(bytes) {
  if(bytes<1000)return bytes+' B';
  const unit=bytes<1e6?1000:1e6;
  return (Math.round(bytes*100/unit)/100)+(unit===1000?' KB':' MB');
}
