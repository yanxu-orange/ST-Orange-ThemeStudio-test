import assert from 'node:assert/strict';
import test from 'node:test';
import {localCalendarDate,monthCells,weekCells,readDeviceCalendar} from '../theme-device-calendar.mjs';
import {themeQuickFields} from '../theme-quick-settings.mjs';
const rule=(selector,values)=>({selectorText:selector,style:{*[Symbol.iterator](){yield*Object.keys(values)},getPropertyValue:k=>values[k]}});

test('date uses local time, Monday-first weekday and zero-padded machine date',()=>{
 assert.deepEqual(localCalendarDate(new Date(2026,11,27,23,59)),{year:2026,month:12,day:27,weekday:6,iso:'2026-12-27'});
 assert.equal(localCalendarDate(new Date(2027,0,1,0,0)).iso,'2027-01-01');
});
test('leap years, ordinary year, month length and first weekday',()=>{
 for(const [year,month,day,length] of [[2024,2,29,29],[2026,2,28,28],[2026,12,31,31],[2027,1,1,31]]){
  const date=new Date(year,month-1,day),cells=monthCells(date);
  assert.equal(cells.filter(Boolean).length,length);
  assert.equal(cells.filter(v=>v?.today).length,1);
  assert.equal(cells.find(v=>v?.today).day,day);
  assert.equal(cells.findIndex(Boolean),(new Date(year,month-1,1).getDay()+6)%7);
  assert.equal(cells.length%7,0);
 }
});
test('calendar accepts only known opt-in modes and supported locales',()=>{
 assert.deepEqual(readDeviceCalendar(new Map([['--huijing-theme-device-calendar','date']])),{mode:'date',language:'zh'});
 assert.deepEqual(readDeviceCalendar(new Map([['--huijing-theme-device-calendar','month'],['--huijing-theme-device-calendar-language','en']])),{mode:'month',language:'en'});
 for(const value of ['none','off','url(https://example.invalid)', '"month"',''])assert.equal(readDeviceCalendar(new Map([['--huijing-theme-device-calendar',value]])),undefined);
});
test('calendar-only theme is recognized under existing version 2 contract, old themes remain unchanged',()=>{
 const read=values=>themeQuickFields({cssRules:[rule(':root',values)]});
 assert.equal(read({'--huijing-theme-device-calendar':'date'}),null);
 assert.equal(read({'--huijing-theme-format':'2'}),null);
 assert.deepEqual(read({'--huijing-theme-format':'2','--huijing-theme-device-calendar':'month','--huijing-theme-device-calendar-language':'en'}).deviceCalendar,{mode:'month',language:'en'});
 assert.equal(read({'--huijing-theme-format':'2','--huijing-theme-body-size':'15px'}).deviceCalendar,undefined);
 assert.equal(themeQuickFields({cssRules:[rule(':root',{'--huijing-theme-format':'2'}),rule('.mes',{'--huijing-theme-device-calendar':'month'})]}),null);
});

test('week has seven local dates, handles month/year boundaries and highlights only today',()=>{
 const cells=weekCells(new Date(2027,0,1,23,59));
 assert.equal(cells.length,7);
 assert.deepEqual(cells.map(c=>c.iso),['2026-12-28','2026-12-29','2026-12-30','2026-12-31','2027-01-01','2027-01-02','2027-01-03']);
 assert.equal(cells.filter(c=>c.today).length,1);
 assert.equal(cells.find(c=>c.today).day,1);
 assert.equal(weekCells(new Date(2026,11,27))[0].iso,'2026-12-21');
 assert.deepEqual(readDeviceCalendar(new Map([['--huijing-theme-device-calendar','week']])),{mode:'week',language:'zh'});
});
