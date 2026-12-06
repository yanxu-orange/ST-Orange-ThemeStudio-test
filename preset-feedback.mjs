const baiStates = [
  'bai-bai-preset-vue-dragging','bai-bai-preset-drop-target','bai-bai-preset-vue-drag-ready-feedback',
  'bai-bai-preset-vue-sortable-chosen','bai-bai-preset-vue-sortable-ghost','bai-bai-preset-vue-sortable-fallback',
  'bai-bai-preset-global-library-prompt-selected','bai-bai-preset-range-start','bai-bai-preset-range-end','bai-bai-preset-range-inside',
];
const feedback = ':is('+[...baiStates.map(name=>'.'+name),'.ui-sortable-helper','.ui-sortable-placeholder','[aria-selected="true"]'].join(',')+')';
export const preservePresetFeedback = ':not('+feedback+','+feedback+' *):not(:has('+feedback+'))';
