/**
 * Real-world inspired proportions for the virtual bookshelf (Phase 2+).
 * Spine sizes are derived from the user's photo aspect ratio, clamped to these bounds.
 */
export const bookshelfMetrics = {
  shelfInnerHeight: 190,
  plankThickness: 16,
  plankLipHeight: 6,
  sidePanelWidth: 12,
  shelfPaddingHorizontal: 10,
  spineMinHeight: 120,
  spineMaxHeight: 180,
  spineMinWidth: 16,
  spineMaxWidth: 64,
  spineDefaultWidth: 30,
  spineGap: 1,
} as const;
