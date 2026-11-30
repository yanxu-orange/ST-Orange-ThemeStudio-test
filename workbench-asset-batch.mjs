export function createWorkbenchAssetBatch({ toolbar, collections, onError, onSuccess }) {
  const doc = toolbar.ownerDocument;
  let current = 'builtin';
  let managing = false;
  let busy = false;
  const selected = new Set();
  const actions = doc.createElement('div');
  actions.className = 'asset-batch-actions';
  const count = doc.createElement('span');
  count.setAttribute('aria-live', 'polite');
  const cancel = button('取消');
  const confirm = button('隐藏');
  confirm.dataset.assetBatchAction = '';
  actions.append(count, cancel, confirm);
  toolbar.append(actions);
  toolbar.classList.add('asset-manage-toolbar');

  function button(text) {
    const element = doc.createElement('button');
    element.type = 'button';
    element.textContent = text;
    return element;
  }
  function actionName() { return current === 'builtin' ? '隐藏' : '删除'; }
  function checks() {
    return collections[current].panel.querySelectorAll('.asset-batch-check input');
  }
  function sync() {
    const action = actionName();
    const shown = checks();
    for (const check of shown) {
      check.closest('.asset-batch-check').hidden = !managing;
      check.checked = selected.has(check.value);
      check.disabled = busy;
    }
    count.textContent = managing ? '已选 ' + selected.size + ' 项' : '';
    confirm.textContent = managing ? '确认' + action : action;
    if (managing) confirm.dataset.confirm = current === 'mine' ? 'delete' : 'hide';
    else delete confirm.dataset.confirm;
    confirm.disabled = busy || (managing ? !selected.size : !shown.length);
    cancel.hidden = !managing;
    cancel.disabled = busy;
  }
  function reset() {
    managing = false;
    selected.clear();
    sync();
  }
  cancel.addEventListener('click', () => {
    if (busy) return;
    reset();
    confirm.focus();
  });
  confirm.addEventListener('click', async () => {
    if (busy || !toolbar.isConnected) return;
    if (!managing) {
      managing = true;
      sync();
      checks()[0]?.focus();
      return;
    }
    if (!selected.size) return;
    const ids = [...selected];
    const action = actionName();
    const collection = collections[current];
    busy = true;
    sync();
    try {
      await collection.remove(ids);
      if (toolbar.isConnected) {
        reset();
        onSuccess(action, ids.length);
        await collection.refresh();
      }
    } catch (error) {
      if (toolbar.isConnected) onError(action, error);
    } finally {
      busy = false;
      if (toolbar.isConnected) {
        sync();
        if (!managing && !confirm.disabled) confirm.focus();
      }
    }
  });
  sync();
  return {
    isBusy: () => busy,
    setCollection(key) {
      for (const check of checks()) {
        check.checked = false;
        check.closest('.asset-batch-check').hidden = true;
      }
      current = key;
      reset();
    },
    addCheckbox(row, asset) {
      row.classList.add('asset-batch-row');
      const label = doc.createElement('label');
      label.className = 'asset-batch-check';
      label.hidden = true;
      const check = doc.createElement('input');
      check.type = 'checkbox';
      check.value = asset.id;
      check.setAttribute('aria-label', '选择：' + asset.name);
      check.addEventListener('change', () => {
        if (!managing || busy) return;
        if (check.checked) selected.add(asset.id);
        else selected.delete(asset.id);
        sync();
      });
      label.append(check);
      row.append(label);
    },
    sync,
  };
}
