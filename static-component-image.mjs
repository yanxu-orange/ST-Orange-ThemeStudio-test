// Use the same short examples as the status workshop. A snapshot must never
// resolve a field, font, image or action supplied by a project.
const samples = {
  meter: '65',
  chat: '左：到家了吗？\n右：到了，刚下楼拿了份快递。',
  forum: '帖：雨停以后去哪儿走走？\n摘要：想找一条安静的散步路线。\n正文：最好能看见树，也能顺路买一杯热饮。',
  calendar: '日期：2026-12-04\n安排：2026-12-04｜归还借阅\n安排：2026-12-05｜和朋友去看展'
};

function skinAppearance(kind, input) {
  const color = (key, fallback) => typeof input[key] === 'string' && /^#[\da-f]{6}$/i.test(input[key]) ? input[key] : fallback;
  const number = (key, fallback, min, max) => Number.isFinite(input[key])
    ? Math.max(min, Math.min(max, Math.round(input[key]))) : fallback;
  const common = {
    winterMotif: ['snowrabbit','snowletter','hjspring','hjcat','hjpress','hjbunny','hjsnow'].includes(input.winterMotif)?input.winterMotif:'none',
    size: number('size', kind === 'meter' ? 12 : 15, 10, 28),
    componentRadius: number('componentRadius', kind === 'meter' ? 20 : 8, 0, 32),
    color: color('color', kind === 'meter' ? '#687481' : '#303030')
  };
  if (kind === 'meter') return {
    ...common, visual: ['hearts', 'blocks'].includes(input.visual) ? input.visual : 'line',
    meterHeight: number('meterHeight', 6, 3, 30), meterTrack: color('meterTrack', '#eeeef0'),
    meterInk: color('meterInk', '#303030'), showLabel: input.showLabel !== false
  };
  if (kind === 'chat') return {
    ...common, chatBg: color('chatBg', '#f7f7f8'), chatLeft: color('chatLeft', '#ffffff'),
    chatRight: color('chatRight', '#e9edf2'), chatBubbleRadius: number('chatBubbleRadius', 9, 0, 32),
    chatAvatars: input.chatAvatars !== false
  };
  common.componentBorder = color('componentBorder', '#ebebeb');
  return kind === 'forum'
    ? { ...common, forumPaper: color('forumPaper', '#ffffff'), forumAccent: color('forumAccent', '#69717a') }
    : { ...common, calPaper: color('calPaper', '#ffffff'), calActive: color('calActive', '#edf0f4') };
}

const width = 390;
function renderSample(runtime, kind, style) {
  const field = {id: 'sample', type: kind === 'meter' ? 'number' : kind, name: '进度', min: 0, max: 100};
  const layer = { ...style, id: 'sample-layer', kind, field: field.id, componentStyle: 'skin',
    x: 0, y: 0, w: 100, h: 100, flow: true };
  const page = {id: 'preview', shape: 'free', width, height: 15, contentHeight: true, layers: [layer]};
  // Render offline so the interactive card cannot attach observers to the editor.
  const offline = document.implementation.createHTMLDocument('');
  const card = offline.createElement('div');
  runtime.renderCard(card, {version: 1, width, pages: [page], fields: [field]},
    {sample: samples[kind]}, page.id, false);
  const item = card.querySelector('[data-layer="sample-layer"]');
  const root = document.createElement('div');
  root.className = 'ss';
  const sheet = document.createElement('style');
  // Only embedded WebP from the bundled theme is allowed; never resolve project URLs.
  const motif = item.dataset.winter || item.dataset.atlas;
  sheet.textContent = runtime.css.split('}').filter(rule => {
    if (!/^\s*(?:\.ss(?:[ ,{]|-(?:meter|chat|forum|cal))|summary\.ss-forum)/.test(rule) ||
        !rule.includes('{') || /@|:host|\[data-component-style/i.test(rule)) return false;
    if (/\[data-(?:atlas|winter)/.test(rule)) {
      if (!motif) return false;
      const match = rule.match(/\[data-(?:atlas|winter)=["']?([a-z]+)/);
      if (match && match[1] !== motif) return false;
    }
    return !/url\s*\(/i.test(rule.replace(/url\(["']?data:image\/webp;base64,[a-zA-Z0-9+/=]+["']?\)/g,''));
  }).map(rule=>rule+'}').join('\n');
  root.append(sheet, document.importNode(item, true));
  return root;
}

export async function staticComponentImage(skin) {
  const kind = skin?.component;
  if (skin?.format !== 'huijing-component-skin' || skin.version !== 1 ||
      typeof kind !== 'string' || !Object.hasOwn(samples, kind) ||
      typeof skin.name !== 'string' || !skin.name.trim() ||
      !skin.appearance || typeof skin.appearance !== 'object' || Array.isArray(skin.appearance)) {
    throw new TypeError('不支持的组件皮肤');
  }
  if (!globalThis.huijingStatusCard) await import('./status-card-runtime.js');
  const root = renderSample(globalThis.huijingStatusCard, kind, skinAppearance(kind, skin.appearance));
  const host = document.createElement('div');
  host.style.cssText = 'position:fixed;left:-10000px;top:0;width:390px;visibility:hidden;pointer-events:none';
  host.attachShadow({mode: 'closed'}).append(root);
  document.body.append(host);
  let height;
  try {
    height = Math.ceil(root.getBoundingClientRect().height);
    if (!height || height > 1000) throw new Error('无法读取组件尺寸');
  } finally {
    host.remove();
  }
  // A data URL keeps this self-contained SVG origin-clean when drawn to canvas.
  const content = new XMLSerializer().serializeToString(root);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width*2}" height="${height*2}" viewBox="0 0 ${width} ${height}"><foreignObject width="${width}" height="${height}">${content}</foreignObject></svg>`;
  const image = new Image();
  image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  await image.decode();
  const canvas = document.createElement('canvas');
  canvas.width = width * 2;
  canvas.height = height * 2;
  const context = canvas.getContext('2d');
  context.drawImage(image, 0, 0);
  if (!context.getImageData(0, 0, canvas.width, canvas.height).data.some((v, i) => i % 4 === 3 && v)) {
    throw new Error('浏览器未能绘制组件图片');
  }
  return canvas.toDataURL('image/png');
}
