// Keep cooperating CSS anchors in the same card scope. A later rule replacing
// anchor-name/scope wholesale would silently break another exported region.
export const messageAnchors = Object.freeze({
  statRail:'--huijing-export-stat-rail',
  base:'--huijing-export-message-base',
  reasoningTime:'--huijing-export-reasoning-time',
  reasoningCard:'--huijing-export-reasoning-card',
  head:'--huijing-export-message-head',
  avatarHeading:'--huijing-theme-avatar-heading',
  avatarWrapper:'--huijing-theme-avatar-wrapper',
  fillCaption:'--huijing-theme-fill-caption',
  controlHeading:'--huijing-theme-controls-head',
});
export const messageAnchorScope = Object.values(messageAnchors).join(', ');
export const messageHeadingAnchors = [messageAnchors.head,messageAnchors.avatarHeading,messageAnchors.controlHeading].join(', ');
