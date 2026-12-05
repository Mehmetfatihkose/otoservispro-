import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Deeply sanitizes objects returned by Prisma so they can safely pass
 * from Next.js Server Components to Client Components across the RSC boundary.
 * Converts Prisma Decimal instances to standard JavaScript numbers.
 */
export function sanitizeData<T>(data: T): T {
  if (data === null || data === undefined) {
    return data;
  }

  // Preserve Date instances (React Server Components support Date)
  if (data instanceof Date) {
    return data;
  }

  // Handle Prisma Decimal instances
  if (
    typeof data === 'object' &&
    data !== null &&
    (data.constructor?.name === 'Decimal' ||
      ('d' in data && 'e' in data && 's' in data) ||
      ('_isDecimal' in data) ||
      ('isDecimal' in data) ||
      typeof (data as any).toNumber === 'function' ||
      Object.prototype.toString.call(data) === '[object Decimal]')
  ) {
    return Number(data.toString()) as any;
  }

  // Handle Arrays
  if (Array.isArray(data)) {
    return data.map((item) => sanitizeData(item)) as any;
  }

  // Handle plain objects
  if (typeof data === 'object' && data.constructor === Object) {
    const sanitized: any = {};
    for (const key of Object.keys(data)) {
      sanitized[key] = sanitizeData((data as any)[key]);
    }
    return sanitized;
  }

  // Fallback for any other objects
  if (typeof data === 'object') {
    try {
      const sanitized: any = {};
      for (const key of Object.keys(data)) {
        sanitized[key] = sanitizeData((data as any)[key]);
      }
      return sanitized;
    } catch {
      return data;
    }
  }

  return data;
}
