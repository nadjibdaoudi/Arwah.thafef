import type { BarberProfile, ServiceItem } from '../data/portfolioData';

export interface BookingRecord {
  id: string;
  referenceCode: string;
  serviceId: string;
  serviceName: string;
  price: number;
  currency?: string;
  durationMinutes: number;
  barberId: string;
  barberName: string;
  cancelToken?: string;
  dateIso: string;
  dateLabel: string;
  timeSlot: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  notes: string;
  createdAt: string;
}

export interface DateOption {
  iso: string;
  weekday: string;
  dayLabel: string;
  fullLabel: string;
}

export interface BookingFormInput {
  serviceId: string;
  barberId: string;
  dateIso: string;
  timeSlot: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  notes: string;
}

const STORAGE_KEY = 'crown_barber_bookings_v1';

export function formatPrice(price: number, currency?: string): string {
  const code = String(currency || 'USD').trim().toUpperCase() || 'USD';
  if (code === 'USD') return `$${price}`;
  return `${price} ${code}`;
}

export function formatIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Keeps only the barbers who can perform the selected service. The special
 * "Any available barber" entry (id '') is always kept, and barbers without a
 * service list are treated as all-rounders, matching the SaaS API.
 */
export function filterBarbersForService(
  barbers: BarberProfile[],
  serviceId: string
): BarberProfile[] {
  return barbers.filter(
    (barber) =>
      barber.id === '' ||
      !barber.serviceIds?.length ||
      barber.serviceIds.includes(serviceId)
  );
}

export function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    String(value || '').trim()
  );
}

export function generateUpcomingDates(
  baseDate: Date = new Date(),
  count = 7,
  lang: 'en' | 'ar' = 'en'
): DateOption[] {
  const locale = lang === 'ar' ? 'ar' : 'en-US';
  const options: DateOption[] = [];
  for (let i = 0; i < count; i++) {
    const d = new Date(
      baseDate.getFullYear(),
      baseDate.getMonth(),
      baseDate.getDate() + i
    );
    const iso = formatIsoDate(d);
    const weekday =
      i === 0
        ? lang === 'ar'
          ? 'اليوم'
          : 'Today'
        : d.toLocaleDateString(locale, { weekday: 'short' });
    const dayLabel = d.toLocaleDateString(locale, {
      month: 'short',
      day: 'numeric',
    });
    const fullLabel = d.toLocaleDateString(locale, {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    });
    options.push({ iso, weekday, dayLabel, fullLabel });
  }
  return options;
}

export function getSlotAvailability(
  barberId: string,
  dateIso: string,
  allSlots: string[],
  existingBookings: BookingRecord[]
): { time: string; available: boolean }[] {
  const taken = new Set(
    existingBookings
      .filter((b) => b.barberId === barberId && b.dateIso === dateIso)
      .map((b) => b.timeSlot)
  );
  return allSlots.map((time) => ({
    time,
    available: !taken.has(time),
  }));
}

export function validateBookingInput(
  input: BookingFormInput,
  existingBookings: BookingRecord[]
): string | null {
  if (!input.serviceId) return 'Please select a barbershop service.';
  if (!input.dateIso) return 'Please pick an appointment date.';
  if (!input.timeSlot) return 'Please select an available time slot.';

  // An empty barberId means "any available barber" and is a valid choice.
  // The SaaS API is authoritative for the real chair assignment.
  const slotTaken = Boolean(input.barberId) && existingBookings.some(
    (b) =>
      b.barberId === input.barberId &&
      b.dateIso === input.dateIso &&
      b.timeSlot === input.timeSlot
  );
  if (slotTaken) {
    return 'This time slot was just reserved. Please select another time.';
  }

  if (!input.customerName.trim()) {
    return 'Please enter your full name.';
  }
  const phoneDigits = input.customerPhone.replace(/\D/g, '');
  if (phoneDigits.length < 7) {
    return 'Please enter a valid phone number (at least 7 digits).';
  }
  if (
    input.customerEmail.trim() &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.customerEmail.trim())
  ) {
    return 'Please enter a valid email address.';
  }

  return null;
}

export function createBookingRecord(
  input: BookingFormInput,
  service: ServiceItem,
  barber: BarberProfile,
  dateLabel: string,
  now: Date = new Date(),
  currency: string = 'USD'
): BookingRecord {
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const id = `bk_${now.getTime()}_${randomSuffix}`;
  const referenceCode = `CB-${randomSuffix}`;

  return {
    id,
    referenceCode,
    serviceId: service.id,
    serviceName: service.name,
    price: service.price,
    currency: currency || 'USD',
    durationMinutes: service.durationMinutes,
    barberId: barber.id,
    barberName: barber.name,
    dateIso: input.dateIso,
    dateLabel,
    timeSlot: input.timeSlot,
    customerName: input.customerName.trim(),
    customerPhone: input.customerPhone.trim(),
    customerEmail: input.customerEmail.trim(),
    notes: input.notes.trim(),
    createdAt: now.toISOString(),
  };
}

export function loadBookings(): BookingRecord[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveBookings(bookings: BookingRecord[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
  } catch {
    // Ignore storage quota errors cleanly
  }
}
