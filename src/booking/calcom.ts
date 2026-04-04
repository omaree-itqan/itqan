/**
 * Cal.com URLs — embed on confirmation page; per-event links for the enquiry wizard.
 * Set VITE_CAL_BASE (e.g. https://cal.com/your-username) for deposit confirmation embed.
 * Override per package with VITE_CAL_URL_* or VITE_CAL_USERNAME + slugs below.
 */

import { SERVICES } from '../data/services';

const calUsername = (import.meta.env.VITE_CAL_USERNAME?.trim() || 'itqan').replace(/^\/+|\/+$/g, '');

/** Event slug under cal.com/{username}/… */
const DEFAULT_EVENT_SLUGS: Record<string, string> = {
  basic: 'basic-valet',
  full: 'full-valet',
  premium: 'premium-detail',
  ceramic: 'ceramic-coating',
};

const URL_OVERRIDES: Record<string, string | undefined> = {
  basic: import.meta.env.VITE_CAL_URL_BASIC,
  full: import.meta.env.VITE_CAL_URL_FULL,
  premium: import.meta.env.VITE_CAL_URL_PREMIUM,
  ceramic: import.meta.env.VITE_CAL_URL_CERAMIC,
};

/** e.g. Premium Detail → PremiumDetail (for ?service= in Cal URL) */
export function serviceSlugForCal(title: string): string {
  return title.replace(/\s+/g, '');
}

export function getCalBookingUrl(serviceId: string): string | null {
  const override = URL_OVERRIDES[serviceId]?.trim();
  if (override && /^https?:\/\//i.test(override)) return override;

  const slug = DEFAULT_EVENT_SLUGS[serviceId];
  if (!slug || !calUsername) return null;

  return `https://cal.com/${calUsername}/${slug}`;
}

/**
 * Inline embed URL after deposit — prefers VITE_CAL_BASE, else derives from getCalBookingUrl + /embed.
 */
export function getCalEmbedUrl(serviceId: string): string | null {
  const service = SERVICES.find((s) => s.id === serviceId);
  if (!service) return null;
  const serviceParam = serviceSlugForCal(service.title);

  const base = import.meta.env.VITE_CAL_BASE?.trim();
  if (base && /^https?:\/\//i.test(base)) {
    const clean = base.replace(/\/$/, '');
    return `${clean}/embed?embed=true&service=${encodeURIComponent(serviceParam)}`;
  }

  const fallback = getCalBookingUrl(serviceId);
  if (!fallback) return null;

  try {
    const u = new URL(fallback);
    u.pathname = u.pathname.replace(/\/$/, '') + '/embed';
    u.searchParams.set('embed', 'true');
    u.searchParams.set('service', serviceParam);
    return u.toString();
  } catch {
    return null;
  }
}
