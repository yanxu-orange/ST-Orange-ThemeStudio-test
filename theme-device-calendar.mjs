// This is a theme decoration backed by the device's local calendar.
// It deliberately does not import status-card runtime, consult chat messages,
// persist information, or contact any external service.
export const DEVICE_CALENDAR_PROPERTY = '--huijing-theme-device-calendar';
export const DEVICE_CALENDAR_LANGUAGE = '--huijing-theme-device-calendar-language';

export function readDeviceCalendar(roots) {
  const mode = roots?.get(DEVICE_CALENDAR_PROPERTY);
  if (!['date', 'week', 'month'].includes(mode)) return undefined;
  return {mode, language: roots.get(DEVICE_CALENDAR_LANGUAGE) === 'en' ? 'en' : 'zh'};
}

const weekdays = {
  zh: ['星期一', '星期二', '星期三', '星期四', '星期五', '星期六', '星期日'],
  en: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
};
const short = {zh:['一','二','三','四','五','六','日'], en:['Mon','Tue','Wed','Thu','Fri','Sat','Sun']};
const pad2 = n => String(n).padStart(2, '0');

export function localCalendarDate(date) {
  const year = date.getFullYear(), month = date.getMonth() + 1, day = date.getDate();
  return {year, month, day, weekday: (date.getDay() + 6) % 7,
    iso: year + '-' + pad2(month) + '-' + pad2(day)};
}

export function weekCells(date) {
  const {year, month, day, weekday, iso} = localCalendarDate(date);
  return Array.from({length:7}, (_, index) => {
    // Calendar arithmetic in local time, rather than adding 24h across DST.
    const value = localCalendarDate(new Date(year, month-1, day-weekday+index, 12));
    return {...value, today:value.iso===iso};
  });
}

export function monthCells(date) {
  const {year, month, day} = localCalendarDate(date);
  const start = new Date(year, month - 1, 1);
  const offset = (start.getDay() + 6) % 7;
  const length = new Date(year, month, 0).getDate();
  return Array.from({length: Math.ceil((offset + length) / 7) * 7}, (_, index) => {
    const value = index - offset + 1;
    return value >= 1 && value <= length ? {day: value, today: value === day} : null;
  });
}

const STYLE = `
[data-huijing-device-calendar]{
 box-sizing:border-box;display:grid;gap:.5em;align-self:center;
 width:min(100%, var(--huijing-device-calendar-width,280px));
 max-width:100%;margin:var(--huijing-device-calendar-margin,8px auto);
 padding:var(--huijing-device-calendar-padding,10px 14px);
 color:var(--huijing-device-calendar-ink, currentColor);
 background:var(--huijing-device-calendar-background,transparent);
 border:var(--huijing-device-calendar-border,0);
 font-family:var(--huijing-device-calendar-font,inherit);
 font-size:var(--huijing-device-calendar-size,12px);
 line-height:1.3;font-weight:400;text-align:left;
}
[data-huijing-device-calendar] [data-calendar-part="date"]{display:flex;align-items:baseline;flex-wrap:wrap;gap:.45em}
[data-huijing-device-calendar] [data-calendar-part="day"]{font-size:var(--huijing-device-calendar-day-size,2.3em);font-variant-numeric:tabular-nums;line-height:1}
[data-huijing-device-calendar] :is([data-calendar-part="month-grid"],[data-calendar-part="week-grid"]){display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:.2em;text-align:center;font-variant-numeric:tabular-nums}
[data-huijing-device-calendar] [data-calendar-part="week-item"]{display:grid;gap:.25em;place-items:center;padding:.4em .1em;min-height:2.8em}
[data-huijing-device-calendar] [data-calendar-part="week-day"]{font-size:1.45em;line-height:1.1}
[data-huijing-device-calendar] [data-calendar-part="weekday-label"]{opacity:.7;font-size:.9em}
[data-huijing-device-calendar] [data-calendar-part="cell"]{display:grid;place-items:center;min-height:1.65em}
[data-huijing-device-calendar] [aria-current="date"]{color:var(--huijing-device-calendar-today-ink,inherit);background:var(--huijing-device-calendar-today-bg,transparent);outline:1px solid currentColor;outline-offset:-1px}
`;

export function createDeviceCalendar(doc, {now = () => new Date()} = {}) {
  const view = doc.defaultView;
  let config, element, style, signature, timer, queued = false, watchedChat, watchedShell, watchedWelcome;
  let active = false;
  const chatObserver = new view.MutationObserver(schedule);
  const shellObserver = new view.MutationObserver(schedule);
  const welcomeObserver = new view.MutationObserver(schedule);
  // Watch only the surrounding native hosts, never the contents of messages.
  // The body observer handles the infrequent case when the shell itself is rebuilt.
  const bodyObserver = new view.MutationObserver(schedule);

  function part(tag, name, text='') {
    const el = doc.createElement(tag);
    el.dataset.calendarPart = name;
    if (text) el.textContent = text;
    return el;
  }
  function renderContent(date) {
    const data = localCalendarDate(date), lang = config.language;
    const key = [config.mode, lang, data.iso].join('/');
    if (signature === key) return;
    signature = key;
    element.dataset.mode = config.mode;
    element.lang = lang === 'zh' ? 'zh-CN' : 'en';
    const title = part('time','date');
    title.dateTime = data.iso;
    title.setAttribute('aria-label', lang === 'zh' ? data.year+'年'+data.month+'月'+data.day+'日 '+weekdays[lang][data.weekday] : data.iso+' '+weekdays[lang][data.weekday]);
    title.append(part('span','year',String(data.year)),
      part('span','month',lang==='zh'?pad2(data.month)+'月':pad2(data.month)),
      part('span','day',pad2(data.day)),
      part('span','weekday',weekdays[lang][data.weekday]));
    const content = [title];
    if (config.mode === 'week') {
      const grid = part('div','week-grid');
      grid.setAttribute('aria-label',lang==='zh'?'本周日期':'Current week');
      for(const cell of weekCells(date)){
        const item=part('time','week-item');
        item.dateTime=cell.iso;
        item.setAttribute('aria-label',cell.iso+' '+weekdays[lang][cell.weekday]);
        item.append(part('span','weekday-label',lang==='zh'?'周'+short[lang][cell.weekday]:short[lang][cell.weekday]),part('span','week-day',pad2(cell.day)));
        if(cell.today)item.setAttribute('aria-current','date');
        grid.append(item);
      }
      content.push(grid);
    }
    if (config.mode === 'month') {
      const grid = part('div','month-grid');
      grid.setAttribute('aria-label', lang==='zh' ? data.year+'年'+data.month+'月' : data.year+'-'+pad2(data.month));
      short[lang].forEach(text=>grid.append(part('span','weekday-label',text)));
      for (const cell of monthCells(date)) {
        const item = part('span','cell',cell ? String(cell.day) : '');
        if (!cell) item.setAttribute('aria-hidden','true');
        else if (cell.today) item.setAttribute('aria-current','date');
        grid.append(item);
      }
      content.push(grid);
    }
    element.replaceChildren(...content);
  }
  function schedule() {
    if (!active || queued) return;
    queued = true;
    view.queueMicrotask(() => { queued = false; refresh(); });
  }
  function clearTimer() {
    if (timer !== undefined) view.clearTimeout(timer);
    timer = undefined;
  }
  function refresh() {
    clearTimer();
    if (!active || !config) return;
    const shell=doc.getElementById('sheld'), chat=doc.getElementById('chat');
    const welcome=chat?.querySelector(':scope > .welcomePanel');
    if (shell !== watchedShell) {
      shellObserver.disconnect(); watchedShell=shell;
      if(shell) shellObserver.observe(shell,{childList:true});
    }
    if(chat !== watchedChat){
      chatObserver.disconnect();watchedChat=chat;
      if(chat) chatObserver.observe(chat,{childList:true,attributes:true,attributeFilter:['class']});
    }
    if(welcome !== watchedWelcome){
      welcomeObserver.disconnect();watchedWelcome=welcome;
      if(welcome) welcomeObserver.observe(welcome,{childList:true});
    }
    if(!welcome || chat.classList.contains('chat_opened')){
      element?.remove(); element=undefined; signature=undefined;
      return;
    }
    if(!element) {
      element=doc.createElement('section');
      element.dataset.huijingDeviceCalendar='';
      element.setAttribute('aria-label','设备日期 / Local device date');
      signature=undefined;
    }
    if(element.parentElement!==welcome){
      // Between the native home header and recent chats; CSS may position this
      // layer anywhere within the welcome panel without moving the native UI.
      const before=welcome.querySelector(':scope > .welcomeHeader');
      welcome.insertBefore(element,before||null);
    }
    const date = now();
    renderContent(date);
    // One low-frequency timeout only while the date is on screen. Focus and
    // visibility events also catch clock/time-zone changes and midnight resume.
    const midnight=new Date(date.getFullYear(),date.getMonth(),date.getDate()+1);
    timer=view.setTimeout(refresh,Math.max(50,Math.min(60000,midnight-date+20)));
  }
  function stop() {
    active=false;config=undefined;clearTimer();
    chatObserver.disconnect();shellObserver.disconnect();welcomeObserver.disconnect();bodyObserver.disconnect();
    view.removeEventListener('focus',schedule);doc.removeEventListener('visibilitychange',schedule);
    watchedChat=watchedShell=watchedWelcome=undefined;
    element?.remove();style?.remove();element=style=signature=undefined;
  }
  function render(value) {
    if (!value || !['date','week','month'].includes(value.mode)) { stop(); return; }
    config={mode:value.mode,language:value.language==='en'?'en':'zh'};
    if (!active) {
      active=true;
      style=doc.createElement('style');style.dataset.huijingDeviceCalendarStyle='';style.textContent=STYLE;
      doc.head.append(style);
      if(doc.body)bodyObserver.observe(doc.body,{childList:true});
      view.addEventListener('focus',schedule);doc.addEventListener('visibilitychange',schedule);
    }
    refresh();
  }
  return {render,refresh,destroy:stop};
}
