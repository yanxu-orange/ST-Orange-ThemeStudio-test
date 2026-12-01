// Lanzai owns these direct children and keeps them in an ordered floor-tail suffix.
export const LANTAI_FLOOR_TAIL = ':is(.lantai-latest-summary,.lantai-workshop-results,.lantai-round-record,.lantai-world-briefing)';

export function placeBeforeLantaiFloorTail(block, owned, beforeNativeFooter = false) {
 const following = block.querySelector(':scope > ' + LANTAI_FLOOR_TAIL +
  (beforeNativeFooter ? ', :scope > .otl-native-footer' : ''));
 if (owned.nextElementSibling !== following) block.insertBefore(owned, following);
}
