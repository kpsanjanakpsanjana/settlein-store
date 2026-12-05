/**
 * Smooth-scrolling helpers that dynamically account for the sticky site header,
 * avoid redundant scrolling when a target is already visible, and respect the
 * user's `prefers-reduced-motion` accessibility preference.
 */

const DEFAULT_HEADER_OFFSET_PX = 128;

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function getScrollBehavior(): ScrollBehavior {
  return prefersReducedMotion() ? 'auto' : 'smooth';
}

export function getStickyHeaderOffset(extraGapPx = 16): number {
  if (typeof document === 'undefined') {
    return DEFAULT_HEADER_OFFSET_PX;
  }
  const header = document.querySelector('header');
  if (!header) {
    return DEFAULT_HEADER_OFFSET_PX;
  }
  const height = header.getBoundingClientRect().height;
  return height > 0 ? Math.ceil(height) + extraGapPx : DEFAULT_HEADER_OFFSET_PX;
}

export function isElementAlreadyVisible(element: HTMLElement, headerOffset: number): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  const rect = element.getBoundingClientRect();
  if (rect.height <= 0) {
    return false;
  }

  const viewportHeight = window.innerHeight || document.documentElement.clientHeight || 768;
  const availableHeight = Math.max(120, viewportHeight - headerOffset);

  if (rect.height <= availableHeight) {
    return rect.top >= headerOffset - 8 && rect.bottom <= viewportHeight;
  }

  return rect.top >= headerOffset - 8 && rect.top <= headerOffset + 80;
}

export function smoothScrollToTop(): boolean {
  if (typeof window === 'undefined' || typeof window.scrollTo !== 'function') {
    return false;
  }
  const currentY = window.scrollY ?? window.pageYOffset ?? 0;
  if (currentY <= 4) {
    return false;
  }
  window.scrollTo({
    top: 0,
    left: 0,
    behavior: getScrollBehavior(),
  });
  return true;
}

export function smoothScrollToElement(
  target: string | HTMLElement,
  extraGapPx = 16
): boolean {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return false;
  }
  const element =
    typeof target === 'string'
      ? document.getElementById(target.replace(/^#/, ''))
      : target;

  if (!element || typeof window.scrollTo !== 'function') {
    return false;
  }

  const offset = getStickyHeaderOffset(extraGapPx);
  if (isElementAlreadyVisible(element, offset)) {
    return false;
  }

  const currentY = window.scrollY ?? window.pageYOffset ?? 0;
  const targetTop = Math.max(0, element.getBoundingClientRect().top + currentY - offset);

  if (Math.abs(targetTop - currentY) <= 4) {
    return false;
  }

  window.scrollTo({
    top: targetTop,
    left: 0,
    behavior: getScrollBehavior(),
  });
  return true;
}
