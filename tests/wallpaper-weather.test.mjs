import test from 'node:test';
import assert from 'node:assert/strict';
import {prepareThemeExport} from '../theme-export.mjs';
import {normalizeWallpaperWeather,readWallpaperWeather,wallpaperWeatherCss,wallpaperWeatherImage,wallpaperWeatherToken} from '../wallpaper-weather.mjs';
import {normalizeChatWallpaper,replaceChatWallpaper} from '../chat-wallpaper.mjs';
import {readWorkFile,writeWorkFile} from '../work-model.mjs';

test('weather validates settings and rides with the wallpaper without forcing an image',()=>{
  const weather=normalizeWallpaperWeather({kind:'mist'});
  assert.deepEqual(weather,{kind:'mist',density:50,speed:100});
  assert.throws(()=>normalizeWallpaperWeather({kind:'hail'}));
  assert.throws(()=>normalizeWallpaperWeather({kind:'rain',speed:'100'}));
  assert.throws(()=>normalizeWallpaperWeather({kind:'rain',density:101}));
  assert.deepEqual(normalizeChatWallpaper({mode:'native',images:{},weather:{kind:'none'}}),{mode:'native',images:{}});
  const work={name:'薄雾',overrides:{chatWallpaper:{mode:'native',images:{},weather}}};
  const text=writeWorkFile(work);
  assert.equal(JSON.parse(text).version,70);
  assert.deepEqual(readWorkFile(text).overrides.chatWallpaper.weather,weather);
  assert.throws(()=>readWorkFile(text.replace('"version": 70','"version": 69')),/壁纸特效/);
});

test('all effects have static reduced-motion images and use the wallpaper layer only',()=>{
  for(const kind of ['mist','snow','rain']){
    const weather={kind,density:60,speed:100};
    assert.match(decodeURIComponent(wallpaperWeatherImage(weather)),/animateTransform/);
    assert.doesNotMatch(decodeURIComponent(wallpaperWeatherImage(weather,false)),/animateTransform/);
    assert.match(wallpaperWeatherCss('html',weather),/#bg1::after.*pointer-events:none/);
    assert.match(wallpaperWeatherCss('html',weather),/prefers-reduced-motion:reduce/);
    assert.doesNotMatch(wallpaperWeatherCss('html',weather,'chat'),/#bg1|\.mes/);
    assert.match(wallpaperWeatherToken(weather,'native'),new RegExp(kind+':60:100:native'));
    assert.deepEqual(readWallpaperWeather('"'+kind+':60:100:native"'),{layer:'native',weather});
  }
  assert.equal(readWallpaperWeather('"rain:500:500:native"'),null);
  assert.equal(wallpaperWeatherCss('html',{kind:'none'}),'');
});

test('weather exports without a plug-in and pure solid wallpapers keep an independent effect slot',async()=>{
  for(const mode of ['native','solid']){
    const work={name:mode,overrides:{chatWallpaper:{mode,images:{},weather:{kind:'snow',density:80,speed:120}}}};
    const exp=await prepareThemeExport(work);
    assert.equal(exp.available,true);
    assert.equal(exp.diagnostics.length,0);
    const css=exp.compile().theme.custom_css;
    assert.match(css,/--huijing-theme-wallpaper-weather:"snow:80:120:/);
    assert.match(css,/data:image\/svg\+xml/);
    if(mode==='native')assert.match(css,/#bg1::after/);else assert.match(css,/#sheld > #chat\{background-image:var\(--huijing-wallpaper-weather-image,none\)/);
  }
});
