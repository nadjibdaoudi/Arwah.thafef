const rawUrl = (import.meta.env.VITE_SAAS_API_URL || 'https://saa-s-berber-app.vercel.app').trim();
const envShop = (import.meta.env.VITE_SAAS_SHOP_SLUG || '').trim();

function shopFromUrl(): string {
  if (typeof window === 'undefined') return '';
  try {
    const v = new URLSearchParams(window.location.search).get('shop');
    return (v || '').trim();
  } catch {
    return '';
  }
}

export const SAAS_API_URL = rawUrl.replace(/\/$/, '');
export const SAAS_SHOP_SLUG = shopFromUrl() || envShop;
export const SAAS_API_KEY = (import.meta.env.VITE_SAAS_PUBLIC_KEY || '').trim();

/**
 * Integration is enabled when a SaaS base URL is provided.
 * Example: VITE_SAAS_API_URL=https://saa-s-berber-app.vercel.app
 * Shop is identified by slug (per-shop). Pass ?shop=<slug> or set VITE_SAAS_SHOP_SLUG.
 */
export const saasIntegrationEnabled = Boolean(SAAS_API_URL);

export function saasUrl(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${SAAS_API_URL}${normalized}`;
}
