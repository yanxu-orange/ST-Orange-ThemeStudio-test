// Keep wheel scrolling separate from changing a focused number. Blurring first
// commits manual input and lets the browser scroll normally without stepping it.
export function keepWheelScrolling(control) {
  control.addEventListener('wheel',event=>{
    if (event.deltaY && control.getRootNode().activeElement === control) control.blur();
  },{passive:true});
}

export function numberEntry(control) {
  const hint = control.ownerDocument.createElement('small');
  hint.setAttribute('role','status');
  hint.hidden = true;
  hint.style.cssText = 'grid-column:1/-1;color:#9c5265;';
  control.closest('label').append(hint);
  keepWheelScrolling(control);

  return {
    validationError() {
      const validation = control.validity;
      if (validation.badInput) return '请输入数字。';
      if (validation.rangeUnderflow || validation.rangeOverflow)
        return `请输入 ${control.min} 到 ${control.max} 之间的数值。`;
      if (validation.stepMismatch)
        return `请从 ${control.min} 起，按 ${control.step} 的步长输入。`;
      return '';
    },
    show(message='') {
      hint.hidden = !message;
      hint.textContent = message;
      if (message) control.setAttribute('aria-invalid','true');
      else control.removeAttribute('aria-invalid');
    },
  };
}
