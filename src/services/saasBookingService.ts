import type { BarberProfile, ServiceItem, StyleLookItem } from '../data/portfolioData';
import { SAAS_API_KEY, SAAS_API_URL, SAAS_SHOP_SLUG, saasIntegrationEnabled, saasUrl } from '../config/saas';
import {
  formatPrice,
  type BookingFormInput,
  type BookingRecord,
} from '../utils/bookingUtils';

export interface PublicCatalog {
  shopName?: string;
  shopCurrency?: string;
  shopLogoUrl?: string;
  shopAboutText?: string;
  services: ServiceItem[];
  barbers: BarberProfile[];
  styles: StyleLookItem[];
  stylesError?: string;
  timeSlots: string[];
  source: 'saas' | 'local';
}

export interface SlotAvailabilityResult {
  rows: { time: string; available: boolean }[];
  closed: boolean;
  barberOff: boolean;
  noStaff: boolean;
}

type AnyRecord = Record<string, unknown>;

function asArray<T = AnyRecord>(value: unknown): T[] {
  if (Array.isArray(value)) return value as T[];
  if (value && typeof value === 'object') {
    const obj = value as AnyRecord;
    for (const key of ['data', 'items', 'results', 'services', 'barbers', 'styles', 'looks', 'timeSlots']) {
      if (Array.isArray(obj[key])) return obj[key] as T[];
    }
  }
  return [];
}

function toNumber(value: unknown, fallback = 0): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function normalizeService(raw: AnyRecord, index: number): ServiceItem | null {
  const id = String(raw.id ?? raw.service_id ?? raw.slug ?? `service-${index + 1}`);
  const name = String(raw.name ?? raw.title ?? '').trim();
  if (!name) return null;
  const duration = toNumber(raw.durationMinutes ?? raw.duration_minutes ?? raw.duration ?? 30, 30);
  const price = toNumber(raw.price ?? raw.amount ?? 0, 0);
  return {
    id,
    number: String(raw.number ?? String(index + 1).padStart(2, '0')),
    name,
    price,
    durationMinutes: duration,
    description: String(raw.description ?? raw.details ?? '').trim() || 'Service available for online booking.',
  };
}

function normalizeStyleLook(
  raw: AnyRecord,
  index: number,
  currency?: string
): StyleLookItem | null {
  const name = String(raw.name ?? '').trim();
  if (!name) return null;

  // The first image is the large right-hand image in the card; the two
  // remaining images fill the left column.
  const mainImage = String(raw.image1Url ?? raw.image1_url ?? '').trim();
  const detailImage1 = String(raw.image2Url ?? raw.image2_url ?? '').trim();
  const detailImage2 = String(raw.image3Url ?? raw.image3_url ?? '').trim();
  if (!mainImage || !detailImage1 || !detailImage2) return null;

  const rawCategory = String(raw.category ?? '').trim();
  const category =
    rawCategory === 'Signature' || rawCategory === 'Ritual' || rawCategory === 'Grooming'
      ? rawCategory
      : 'Signature';

  const serviceId = String(raw.serviceId ?? raw.service_id ?? '').trim();
  const duration = toNumber(raw.serviceDuration ?? raw.service_duration, 0);
  const hasPrice = raw.servicePrice !== undefined || raw.service_price !== undefined;
  const price = toNumber(raw.servicePrice ?? raw.service_price, 0);

  let durationLabel = '';
  if (duration > 0) {
    durationLabel = hasPrice
      ? `${duration} min · ${formatPrice(price, currency)}`
      : `${duration} min`;
  }

  return {
    id: String(raw.id ?? `style-${index + 1}`),
    source: 'saas',
    number: String(raw.number ?? String(index + 1).padStart(2, '0')),
    category,
    name,
    serviceId,
    summary: String(raw.summary ?? '').trim(),
    durationLabel,
    col1Images: [detailImage1, detailImage2],
    col2Image: mainImage,
  };
}

function normalizeBarber(raw: AnyRecord, index: number): BarberProfile | null {
  const id = String(raw.id ?? raw.employee_id ?? raw.slug ?? `barber-${index + 1}`);
  const name = String(raw.name ?? raw.full_name ?? '').trim();
  if (!name) return null;
  const serviceIds = Array.isArray(raw.serviceIds)
    ? (raw.serviceIds as unknown[]).map((value) => String(value))
    : Array.isArray(raw.service_ids)
      ? (raw.service_ids as unknown[]).map((value) => String(value))
      : [];

  return {
    id,
    name,
    specialty: String(raw.specialty ?? raw.role ?? raw.title ?? 'Barber').trim(),
    experience: String(raw.experience ?? raw.experience_label ?? '').trim() || 'Pro',
    serviceIds,
  };
}

function authHeaders(): HeadersInit {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (SAAS_API_KEY) headers['x-api-key'] = SAAS_API_KEY;
  return headers;
}

async function fetchJson<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(saasUrl(path), {
    cache: 'no-store',
    ...init,
    headers: { ...authHeaders(), ...(init?.headers || {}) },
  });
  const text = await res.text().catch(() => '');
  let data: any = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!res.ok) {
    const message = (data && typeof data === 'object' && (data.error || data.message))
      ? String(data.error || data.message)
      : (text || `SaaS request failed (${res.status})`);
    throw new Error(message);
  }
  return (data ?? {}) as T;
}

export async function fetchPublicCatalog(): Promise<PublicCatalog> {
  if (!saasIntegrationEnabled) {
    // Never fall back to bundled demo services or barbers: the live shop
    // catalog is the single source of truth for booking.
    throw new Error('SaaS API URL is not configured.');
  }
  if (!SAAS_SHOP_SLUG) {
    throw new Error('Missing shop slug. Set VITE_SAAS_SHOP_SLUG or open the site with ?shop=<your-shop-slug>.');
  }

  const shop = encodeURIComponent(SAAS_SHOP_SLUG);
  const qs = `?shop=${shop}`;

  // Gallery styles are optional: a gallery outage must not block booking.
  const stylesPromise = fetchJson<unknown>(`/api/public/styles${qs}`).then(
    (value) => ({ ok: true as const, value }),
    (error) => ({ ok: false as const, error })
  );

  const [servicesRaw, barbersRaw, slotsRaw, stylesOutcome] = await Promise.all([
    fetchJson<unknown>(`/api/public/services${qs}`),
    fetchJson<unknown>(`/api/public/barbers${qs}`),
    fetchJson<unknown>(`/api/public/time-slots${qs}`),
    stylesPromise,
  ]);

  const services = asArray(servicesRaw).map(normalizeService).filter(Boolean) as ServiceItem[];
  const barbers = asArray(barbersRaw).map(normalizeBarber).filter(Boolean) as BarberProfile[];
  const rawSlots = (slotsRaw && typeof slotsRaw === 'object' && Array.isArray((slotsRaw as AnyRecord).timeSlots))
    ? ((slotsRaw as AnyRecord).timeSlots as unknown[])
    : asArray<string>(slotsRaw);
  const timeSlots = rawSlots
    .map((v) => String(v))
    .filter((v) => /^\d{1,2}:\d{2}/.test(v) || /AM|PM/i.test(v));

  if (!services.length) throw new Error('No services were returned by the SaaS for this shop.');

  const shopMeta = (servicesRaw as AnyRecord)?.shop;
  const shopName = shopMeta && typeof shopMeta === 'object'
    ? String((shopMeta as AnyRecord).name || '').trim()
    : '';
  const shopCurrency = shopMeta && typeof shopMeta === 'object'
    ? String((shopMeta as AnyRecord).currency || '').trim()
    : '';
  const shopLogoUrl = shopMeta && typeof shopMeta === 'object'
    ? String((shopMeta as AnyRecord).logo_url || (shopMeta as AnyRecord).logoUrl || '').trim()
    : '';
  const shopAboutText = shopMeta && typeof shopMeta === 'object'
    ? String((shopMeta as AnyRecord).about_text || (shopMeta as AnyRecord).aboutText || '').trim()
    : '';

  const stylesRoot = stylesOutcome.ok ? stylesOutcome.value : null;
  const stylesShopMeta = stylesRoot && typeof stylesRoot === 'object'
    ? (stylesRoot as AnyRecord).shop
    : null;
  const stylesCurrency = stylesShopMeta && typeof stylesShopMeta === 'object'
    ? String((stylesShopMeta as AnyRecord).currency || '').trim()
    : '';
  const effectiveCurrency = stylesCurrency || shopCurrency || undefined;
  const rawStyles = stylesOutcome.ok
    ? asArray<AnyRecord>(
        stylesRoot && typeof stylesRoot === 'object' && Array.isArray((stylesRoot as AnyRecord).styles)
          ? (stylesRoot as AnyRecord).styles
          : stylesRoot
      )
    : [];
  const styles = rawStyles
    .map((raw, index) => normalizeStyleLook(raw, index, effectiveCurrency))
    .filter(Boolean) as StyleLookItem[];
  const stylesError = stylesOutcome.ok
    ? ''
    : 'Could not load the shop style gallery right now.';

  const anyBarber: BarberProfile = {
    id: '',
    name: 'Any available barber',
    specialty: 'First available chair',
    experience: 'Pro',
    serviceIds: [],
  };

  return {
    shopName: shopName || undefined,
    shopCurrency: shopCurrency || undefined,
    shopLogoUrl: shopLogoUrl || undefined,
    shopAboutText: shopAboutText || undefined,
    services,
    barbers: [anyBarber, ...barbers.filter((barber) => barber.id !== '')],
    // Styles come only from this shop's gallery; never fall back to shared demo looks.
    styles,
    stylesError: stylesError || undefined,
    // Slots must come from the shop; never invent a local grid in SaaS mode.
    timeSlots,
    source: 'saas',
  };
}

export async function fetchSlotAvailability(
  dateIso: string,
  barberId: string,
  serviceId?: string
): Promise<SlotAvailabilityResult | null> {
  if (!saasIntegrationEnabled || !SAAS_SHOP_SLUG || !dateIso) return null;
  const params = new URLSearchParams({ shop: SAAS_SHOP_SLUG, date: dateIso });
  if (barberId) params.set('barberId', barberId);
  if (serviceId) params.set('serviceId', serviceId);

  const data = await fetchJson<AnyRecord>(`/api/public/time-slots?${params.toString()}`);
  const rawRows = Array.isArray(data.availability)
    ? (data.availability as AnyRecord[])
    : Array.isArray(data.timeSlots)
      ? (data.timeSlots as unknown[]).map((time) => ({ time, available: true }))
      : [];

  const rows = rawRows
    .map((row) => {
      const record = row && typeof row === 'object' ? (row as AnyRecord) : {};
      const time = String(record.time ?? (typeof row === 'string' ? row : '')).trim();
      return { time, available: record.available !== false };
    })
    .filter((row) => row.time);

  return {
    rows,
    closed: data.closed === true,
    barberOff: data.barberOff === true,
    noStaff: data.noStaff === true,
  };
}

export async function cancelSaasBooking(
  bookingId: string,
  options?: { token?: string; referenceCode?: string }
): Promise<boolean> {
  if (!saasIntegrationEnabled) return true;
  if (!bookingId) return true;
  if (!SAAS_SHOP_SLUG) {
    throw new Error('Missing shop slug. Set VITE_SAAS_SHOP_SLUG or open the site with ?shop=<your-shop-slug>.');
  }

  const params = new URLSearchParams({ shop: SAAS_SHOP_SLUG, id: bookingId });
  if (options?.token) params.set('token', options.token);
  // Legacy bookings created before cancellation tokens only have the short
  // reference code. New bookings always use the token above.
  if (options?.referenceCode) params.set('reference', options.referenceCode);

  const data = await fetchJson<AnyRecord>(`/api/public/bookings?${params.toString()}`, {
    method: 'DELETE',
  });

  return data.ok !== false;
}

export async function createSaasBooking(
  input: BookingFormInput,
  context: { serviceName: string; barberName: string; dateLabel: string; price: number; durationMinutes: number }
): Promise<{ id?: string; referenceCode?: string; cancelToken?: string; barberName?: string } | null> {
  if (!saasIntegrationEnabled) return null;

  const payload = {
    shopSlug: SAAS_SHOP_SLUG || undefined,
    serviceId: input.serviceId,
    serviceName: context.serviceName,
    // Empty means "any available barber"; the SaaS chooses the real chair.
    barberId: input.barberId || undefined,
    barberName: context.barberName,
    date: input.dateIso,
    dateLabel: context.dateLabel,
    time: input.timeSlot,
    durationMinutes: context.durationMinutes,
    price: context.price,
    customer: {
      name: input.customerName.trim(),
      phone: input.customerPhone.trim(),
      email: input.customerEmail.trim() || undefined,
    },
    notes: input.notes.trim() || undefined,
    source: 'arwah.thafef-landing',
  };

  const data = await fetchJson<AnyRecord>('/api/public/bookings', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

  return {
    id: String(data.id ?? data.booking_id ?? data.appointment_id ?? '') || undefined,
    referenceCode: String(data.referenceCode ?? data.reference_code ?? data.reference ?? '') || undefined,
    cancelToken: String(data.cancelToken ?? data.cancel_token ?? '') || undefined,
    barberName: String(data.barberName ?? data.barber_name ?? '') || undefined,
  };
}

export function getIntegrationStatus() {
  return {
    enabled: saasIntegrationEnabled,
    apiUrl: SAAS_API_URL,
    shopSlug: SAAS_SHOP_SLUG,
  };
}
