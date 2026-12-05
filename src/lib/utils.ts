/**
 * Currency and order utilities.
 */
export function formatINR(amountInINR: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amountInINR);
}

let counter = 1000;
export function generateOrderNumber(): string {
  counter += 1;
  const year = 2026;
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `SETTLE-${year}-${rand}`;
}

export function createUniqueOrderId(): string {
  counter += 1;
  return `ord-${Date.now()}-${counter}`;
}

export function createUniquePaymentId(): string {
  counter += 1;
  return `pay_simulated_test_${Date.now()}_${counter}`;
}

export function formatDate(isoString: string): string {
  try {
    const d = new Date(isoString);
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return isoString;
  }
}

/**
 * Normalizes a 10-digit Indian mobile number (stripping leading +91 or 0).
 * Returns null if the number is not a valid 10-digit Indian mobile starting with 6-9.
 */
export function normalizeIndianMobile(raw: string): string | null {
  const digits = raw.replace(/\D/g, '');
  const tenDigits =
    digits.length === 12 && digits.startsWith('91')
      ? digits.slice(2)
      : digits.length === 11 && digits.startsWith('0')
        ? digits.slice(1)
        : digits;

  if (!/^[6-9]\d{9}$/.test(tenDigits)) {
    return null;
  }
  return tenDigits;
}

/**
 * Validates standard email syntax.
 */
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

/**
 * Returns a reliable inline SVG data URI as fallback if an image fails to load.
 */
export function getFallbackImage(title: string): string {
  const safeTitle = encodeURIComponent(title.slice(0, 30));
  return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600"><rect width="100%" height="100%" fill="%23F8EDEB"/><rect x="20" y="20" width="560" height="560" rx="16" fill="%23FFE5D9" stroke="%23FEC5BB" stroke-width="2"/><text x="50%" y="48%" font-family="sans-serif" font-size="24" font-weight="600" fill="%2359443F" text-anchor="middle">SettleIn</text><text x="50%" y="54%" font-family="sans-serif" font-size="16" fill="%238C7A75" text-anchor="middle">${safeTitle}</text></svg>`;
}
