import test from 'node:test';
import assert from 'node:assert/strict';
import {jinghaiSnowSvg,isLegacyJinghaiSnowSource} from '../snow-jinghai.mjs';
import {normalizeWallpaperWeather,readWallpaperWeather,wallpaperWeatherImage,wallpaperWeatherToken} from '../wallpaper-weather.mjs';
import {themeQuickFields} from '../theme-quick-settings.mjs';
import {prepareThemeExport} from '../theme-export.mjs';
const snow={kind:'snow',density:50,speed:100};
const B={...snow,style:'B'};
const sheet=roots=>{const style=Object.keys(roots);style.getPropertyValue=k=>roots[k];return {cssRules:[{selectorText:':root',style}]}};
test('snow variants keep legacy A format and round trip explicit B',()=>{
 assert.deepEqual(normalizeWallpaperWeather({...snow,style:'A'}),snow);
 assert.deepEqual(readWallpaperWeather('"snow:50:100:chat:B"'),{weather:B,layer:'chat'});
 assert.equal(readWallpaperWeather('"rain:50:100:chat:B"'),null);
 assert.match(wallpaperWeatherToken(B,'native'),/snow:50:100:native:B/);
 assert.throws(()=>normalizeWallpaperWeather({...B,style:'C'}));
 assert.notEqual(wallpaperWeatherImage(snow),wallpaperWeatherImage(B));
});
test('B is the approved asset, density changes count, speed retimes without changing geometry',()=>{
 const base=jinghaiSnowSvg(B);assert.equal(isLegacyJinghaiSnowSource('url("data:image/svg+xml;base64,'+btoa(base)+'")'),true);
 const count=x=>(x.match(/animateTransform/g)||[]).length;
 assert.equal(count(base),31);assert.equal(count(jinghaiSnowSvg({...B,density:20})),12);assert.equal(count(jinghaiSnowSvg({...B,density:100})),62);
 assert.equal(count(jinghaiSnowSvg({...B,density:100},false)),0);
 const fast=jinghaiSnowSvg({...B,speed:160});assert.notEqual(fast,base);assert.equal(fast.replace(/(?:dur|begin)="[^"]+"/g,''),base.replace(/(?:dur|begin)="[^"]+"/g,''));
});
test('published theme recognizes exact authored snow resource, not theme name',()=>{
 const roots={'--huijing-theme-format':'2','--huijing-theme-wallpaper-weather':'"snow:50:100:chat"'};
 assert.equal(themeQuickFields(sheet(roots)).wallpaper.weather.style,undefined);
 roots['--jh-snow-image']='url("data:image/svg+xml;base64,'+btoa(jinghaiSnowSvg(B))+'")';
 assert.equal(themeQuickFields(sheet(roots)).wallpaper.weather.style,'B');
 roots['--jh-snow-image']='url("data:image/svg+xml;base64,AAAA")';assert.equal(themeQuickFields(sheet(roots)).wallpaper.weather.style,undefined);
});
test('B export is standalone CSS, and uses explicit style marker',async()=>{
 const exp=await prepareThemeExport({name:'Snow crystal',overrides:{chatWallpaper:{mode:'native',images:{},weather:B}}});
 assert.equal(exp.available,true);const css=exp.compile().theme.custom_css;
 assert.match(css,/snow:50:100:native:B/);assert.match(decodeURIComponent(css),/id="crystal"/);
});
