export interface AnchoredPopupPosition {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
}

export interface PopupPositionInput {
  anchorRect: Pick<DOMRect, 'top' | 'bottom' | 'left' | 'right'>;
  viewportWidth: number;
  viewportHeight: number;
  preferredWidth?: number;
  measuredHeight?: number;
  margin?: number;
  gap?: number;
}

/**
 * Computes fixed viewport coordinates for a trigger-anchored dropdown so it aligns
 * cleanly with the trigger's right edge when space allows, clamps within viewport
 * margins on mobile/tablet/desktop, flips above if needed, and caps maxHeight.
 */
export function computeAnchoredPopupPosition({
  anchorRect,
  viewportWidth,
  viewportHeight,
  preferredWidth = 256,
  measuredHeight = 260,
  margin = 12,
  gap = 8,
}: PopupPositionInput): AnchoredPopupPosition {
  const safeMargin = Math.max(8, margin);
  const safeViewportW = Math.max(200, viewportWidth);
  const safeViewportH = Math.max(180, viewportHeight);

  const width = Math.min(preferredWidth, safeViewportW - safeMargin * 2);

  const preferredLeft = anchorRect.right - width;
  const maxLeft = Math.max(safeMargin, safeViewportW - width - safeMargin);
  const left = Math.round(Math.min(Math.max(preferredLeft, safeMargin), maxLeft));

  const spaceBelow = Math.max(0, safeViewportH - anchorRect.bottom - gap - safeMargin);
  const spaceAbove = Math.max(0, anchorRect.top - gap - safeMargin);
  const effectiveHeight = Math.max(140, measuredHeight);

  let top: number;
  let maxHeight: number;

  if (spaceBelow >= effectiveHeight || spaceBelow >= spaceAbove) {
    top = Math.round(
      Math.max(safeMargin, Math.min(anchorRect.bottom + gap, safeViewportH - safeMargin - 120))
    );
    maxHeight = Math.max(120, Math.floor(safeViewportH - top - safeMargin));
  } else {
    const popupHeight = Math.min(effectiveHeight, spaceAbove);
    top = Math.round(Math.max(safeMargin, anchorRect.top - gap - popupHeight));
    maxHeight = Math.max(120, Math.floor(anchorRect.top - gap - top));
  }

  return { top, left, width, maxHeight };
}
