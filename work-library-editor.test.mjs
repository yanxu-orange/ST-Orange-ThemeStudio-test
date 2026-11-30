import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseHTML } from 'linkedom';
import { editorStorage, saveEditorScheme } from './test-support/editor-storage.mjs';
import { navigateRegion } from './test-support/editor-navigation.mjs';
import { createCustomWorkStorage } from './custom-work-storage.mjs';
import { createSchemeStorage, APPLIED_SCHEME_KEY } from './scheme-storage.mjs';
const settle = async () => { for (let i = 0; i < 6; i++) await new Promise(resolve => setImmediate(resolve)); };

test('named works open and save independently without replacing the saved draft or application', async () => {
  const { document, window } = parseHTML('<html><head><style id="custom-style"></style></head><body><div id="sheld"><div id="chat"></div></div></body></html>');
  const descriptor = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value');
  Object.defineProperty(window.HTMLSelectElement.prototype, 'value', { get: descriptor.get, set(value) { for (const option of this.options) option.toggleAttribute('selected', option.value === String(value)); }, configurable: true });
  const values = new Map();
  Object.assign(globalThis, { document, window, localStorage: { getItem: key => values.get(key), setItem: (key, value) => values.set(key, value) }, requestAnimationFrame: () => 1, cancelAnimationFrame: () => {}, ResizeObserver: class { observe() {} unobserve() {} disconnect() {} } });
  window.innerWidth = 1200;
  window.confirm = () => true;
  const draft = await editorStorage();
  await import('./index.js?work-library-editor');
  const shadow = document.querySelector('#orange-theme-lab').shadowRoot;
  const click = selector => { const element = shadow.querySelector(selector); assert.ok(element, selector); element.click(); };
  const changeSize = value => { navigateRegion(shadow, 'body'); const input = shadow.querySelector('[aria-label="正文字号 数值"]'); input.value = String(value); input.dispatchEvent(new window.Event('input')); input.dispatchEvent(new window.Event('change')); };
  const newWork = async name => { shadow.querySelector('[aria-label="新作品名称"]').value = name; click('[data-work-library="save-new"]'); await settle(); };
  const menu = shadow.querySelector('.desktop-scheme .menu');
  const entrySettings = menu.querySelector('details.entry-settings');
  assert.equal(entrySettings.hasAttribute('open'), false);
  assert.equal(entrySettings.querySelector('summary').textContent, '工坊入口');
  assert.ok(entrySettings.querySelector('[data-workshop-entry-settings]'));
  assert.equal(entrySettings.querySelector('h4'), null);
  assert.deepEqual([...menu.querySelectorAll('[data-menu-group]')].map(node=>node.dataset.menuGroup),['works','files','workspace','session']);
  const menuActions = [...menu.querySelectorAll('[data-menu-group] > button')].map(node => node.id || node.className);
  assert.ok(menuActions.indexOf('open-work-library') < menuActions.indexOf('import'));
  assert.ok(menuActions.indexOf('export') < menuActions.indexOf('restore'));
  assert.equal(menuActions.at(-1), 'close');
  const assertHomeLayout = expected => {
    assert.equal(shadow.host.hasAttribute('data-workbench-home'), expected);
    assert.equal(Boolean(document.querySelector('#orange-workbench-layout')), expected);
  };
  const assertBuiltinCards = () => {
    for (const [id, title, description] of [
      ['reading-floral-window-mobile','少女之书（一）- 移动','平铺大头像+各页面标题区插图'],
      ['reading-floral-window-pc','少女之书（一）- PC','平铺大头像+各页面标题区插图'],
      ['reading-desktop-portrait','少女之书（二）- PC','小头像+头像区插画+各页面美化文字标题'],
      ['reading-desktop-portrait-mobile','少女之书（二）- 移动','小头像+头像区插画+各页面美化文字标题'],
    ]) {
      const row = shadow.querySelector(`[data-work-id="${id}"]`);
      assert.equal(row.querySelector('.work-library-name').textContent, title+' 内置');
      assert.equal(row.querySelector('.work-library-description').textContent, description);
    }
    assert.equal(shadow.querySelector('[data-work-id="reading-flat"]'), null);
    assert.equal(shadow.querySelector('[data-work-id="spring"] .work-library-description'), null);
    assert.match(shadow.querySelector('[data-work-id="reading-floral-window-mobile"] img').src, /\/reading\/floral-mobile\/header-home\.png$/);
  };
  click('.launcher');
  assertHomeLayout(true);
  click('[data-flow="library"]'); await settle();
  assertBuiltinCards();
  assertHomeLayout(true);
  click('[data-work-library="close"]');
  assert.equal(shadow.querySelector('.flow-overlay').classList.contains('hidden'), false);
  assertHomeLayout(true);
  click('[data-flow=back]');
  assertHomeLayout(false);
  click('.launcher');
  click('[data-flow=blank]');
  assert.equal(shadow.host.hasAttribute('data-workbench-home'), false);
  assert.ok(document.querySelector('#orange-workbench-layout'));
  const savedBefore = await saveEditorScheme(shadow, draft);
  changeSize(21);
  click('#open-work-library'); await settle(); assertBuiltinCards(); await newWork('我的第一份');
  const works = createCustomWorkStorage();
  const first = (await works.list())[0]; assert.equal(JSON.parse(await works.load(first.id)).fontSize, 21);
  assert.deepEqual(JSON.parse(await draft.load()), savedBefore, 'saving a work does not overwrite the saved draft');
  assert.equal(await createSchemeStorage({ key: APPLIED_SCHEME_KEY }).load(), null, 'saving a work does not apply it');
  const changeSkin = choice => {
    const select = shadow.querySelector('#workbench-skin');
    select.value = choice;
    select.dispatchEvent(new window.Event('change'));
  };
  const workRow = () => shadow.querySelector(`[data-work-id="${first.id}"]`);
  assert.equal(workRow().querySelector('.work-library-manage').hidden, true);
  const previewActions = workRow().querySelector('.work-library-preview-actions');
  assert.deepEqual([...previewActions.querySelectorAll('button')].map(button => button.dataset.workAction), ['open', 'save', 'delete']);
  assert.equal(shadow.querySelector('.work-library').getAttribute('aria-modal'), 'false');
  changeSkin('bird');
  assert.equal(workRow().querySelector('.work-library-manage').hidden, true);
  window.innerWidth = 390;
  window.dispatchEvent(new window.Event('resize'));
  assert.equal(workRow().querySelector('.work-library-manage').hidden, false);
  assert.equal(shadow.querySelector('.work-library').getAttribute('aria-modal'), 'true');
  window.innerWidth = 1200;
  window.dispatchEvent(new window.Event('resize'));
  assert.equal(workRow().querySelector('.work-library-manage').hidden, true);
  changeSkin('classic');
  click('#mode-library');
  assert.equal(shadow.querySelector('.work-library').hidden, true);
  assert.equal(shadow.querySelector('#mode-library').getAttribute('aria-pressed'), 'true');
  click('#material-back');
  navigateRegion(shadow, 'header');
  click('#open-region-combinations'); await settle();
  assert.equal(shadow.querySelector('.combination-library').hidden, false);
  click('#full-view');
  assert.equal(shadow.querySelector('.combination-library').hidden, true);
  assert.equal(shadow.host.dataset.fullView, 'true');
  click('#full-view');
  changeSize(26);
  click('#save-work'); await newWork('我的第二份');
  assert.equal(shadow.querySelector('.work-library').hidden, true);
  assert.equal(shadow.querySelector('#region-select').value, 'body');
  click('[aria-label="打开工坊首页"]'); click('[data-flow="library"]'); await settle();
  assert.equal((await works.list()).length, 2);
  assert.equal(workRow().querySelector('[data-work-action="save"], [data-work-action="delete"]'), null);
  click(`[data-work-id="${first.id}"] [data-work-action="open"]`); await settle();
  assert.equal((await saveEditorScheme(shadow, draft)).fontSize, 21);
  assert.equal(shadow.querySelector('#save').textContent, '保存草稿');
  changeSize(24);
  assert.equal((await saveEditorScheme(shadow, draft)).fontSize, 24);
  assert.equal(JSON.parse(await works.load(first.id)).fontSize, 21, 'saving a changed draft never silently overwrites the opened named work');
  changeSize(21);
  click('#open-work-library'); await settle();
  click(`[data-work-id="${first.id}"] [data-work-action="delete"]`); await settle();
  assert.equal(await works.load(first.id), null); assert.equal((await works.list()).length, 1);
  click('[data-work-library="close"]');
  assert.equal((await saveEditorScheme(shadow, draft)).fontSize, 21, 'deleting a library entry does not delete its open draft');
  click('#close');
});
