// Work settings validate the public coordinate range before saving/exporting.
// No second cap here: an authored footer offset is relative to the default lane.
export function messageFooterOffset(settings) {
  return {x:settings?.x ?? 0,y:settings?.y ?? 0};
}
