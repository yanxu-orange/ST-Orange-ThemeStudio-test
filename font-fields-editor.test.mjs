import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseHTML } from 'linkedom';
import { createFontFieldsEditor } from './font-fields-editor.mjs';

test('font link group shows retry only while the current linked font has failed', () => {
  const { document, window } = parseHTML('<html><body></body></html>');
  const host = document.createElement('div');
  document.body.append(host);
  const shadow = host.attachShadow({ mode: 'open' });
  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    if (tag === 'select') Object.defineProperty(node, 'value', { value: '', writable: true });
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  };
  let state = 'error';
  let retries = 0;
  const { renderFontLinkFields, updateFontStatuses } = createFontFieldsEditor({
    make,
    getUi: () => ({ region: 'body' }),
    remember() {},
    apply() {},
    notify() {},
    fontPickerButton() {},
    liveAdapter: {
      fontStatus: () => state,
      retryFonts() {
        retries++;
        state = 'loading';
        updateFontStatuses();
      },
    },
    shadow,
  });
  const item = {
    fontLink: { url: 'https://example.com/test.woff2', faceWeight: '300' },
  };
  renderFontLinkFields(shadow, 'body', item, '正文');
  const group = shadow.querySelector('.font-link-group');
  const { parentElement: weightLabel, value: weight } = group.querySelector('select');
  const status = group.querySelector('[data-font-status]');
  const retry = group.querySelector('[data-font-retry]');
  assert.equal(weight, '300');
  assert.equal(weightLabel.hidden, false);
  assert.match(status.textContent, /加载失败/);
  assert.equal(retry.hidden, false);
  retry.click();
  assert.equal(retries, 1);
  assert.equal(retry.hidden, true);
  assert.match(status.textContent, /加载中/);
  state = 'loaded';
  updateFontStatuses();
  assert.match(status.textContent, /已加载/);
  state = 'error';
  updateFontStatuses();
  const link = group.querySelector('input');
  link.value = 'https://example.com/next.woff2';
  link.dispatchEvent(new window.Event('input'));
  updateFontStatuses();
  assert.equal(item.fontLink.url, 'https://example.com/test.woff2');
  assert.equal(status.hidden, true);
  assert.equal(retry.hidden, true);
  link.value = 'javascript:bad';
  link.dispatchEvent(new window.Event('change'));
  assert.equal(item.fontLink.url, 'https://example.com/test.woff2');
  assert.equal(link.getAttribute('aria-invalid'), 'true');
  assert.equal(retry.hidden, true);
  link.value = 'https://example.com/next.woff2';
  state = 'loading';
  link.dispatchEvent(new window.Event('change'));
  assert.equal(item.fontLink.url, 'https://example.com/next.woff2');
  assert.equal(link.hasAttribute('aria-invalid'), false);
  assert.match(status.textContent, /加载中/);
  link.value = '';
  link.dispatchEvent(new window.Event('input'));
  assert.equal(weightLabel.hidden, true);
  assert.equal(status.hidden, true);
  assert.equal(retry.hidden, true);
});
