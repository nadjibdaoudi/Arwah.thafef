import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Loader2,
  RefreshCw,
  Scissors,
  Trash2,
  X,
} from 'lucide-react';
import type { BarberProfile, ServiceItem } from '../data/portfolioData';
import { useI18n } from '../i18n';
import {
  fetchSlotAvailability,
  getIntegrationStatus,
  type PublicCatalog,
} from '../services/saasBookingService';
import {
  createBookingRecord,
  filterBarbersForService,
  formatPrice,
  generateUpcomingDates,
  getSlotAvailability,
  validateBookingInput,
  type BookingRecord,
} from '../utils/bookingUtils';

interface BookingModalProps {
  isOpen: boolean;
  initialServiceId?: string;
  bookings: BookingRecord[];
  catalog: PublicCatalog | null;
  catalogLoading: boolean;
  catalogError: string;
  onReloadCatalog: () => Promise<void> | void;
  onCreateBooking: (booking: BookingRecord) => Promise<BookingRecord | void> | BookingRecord | void;
  onCancelBooking: (bookingId: string) => Promise<void> | void;
  onClose: () => void;
}

export function BookingModal({
  isOpen,
  initialServiceId,
  bookings,
  catalog,
  catalogLoading,
  catalogError,
  onReloadCatalog,
  onCreateBooking,
  onCancelBooking,
  onClose,
}: BookingModalProps) {
  const { t, lang } = useI18n();
  const upcomingDates = useMemo(() => generateUpcomingDates(new Date(), 7, lang), [lang]);
  const integration = getIntegrationStatus();

  const services = catalog?.services ?? [];
  const barbers = catalog?.barbers ?? [];
  const timeSlots = catalog?.timeSlots ?? [];
  const currency = catalog?.shopCurrency;

  const [activeTab, setActiveTab] = useState<'book' | 'manage'>('book');
  const [serviceId, setServiceId] = useState('');
  const [barberId, setBarberId] = useState('');
  const [dateIso, setDateIso] = useState(upcomingDates[0]?.iso ?? '');
  const [timeSlot, setTimeSlot] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] =
    useState<BookingRecord | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [manageError, setManageError] = useState('');

  // Refresh the live catalog whenever the dialog opens (and the app also
  // prefetches it on load), so the modal never starts from demo data.
  useEffect(() => {
    if (!isOpen) return;
    setError('');
    void onReloadCatalog();
  }, [isOpen, onReloadCatalog]);

  const appliedInitialService = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (!isOpen) {
      appliedInitialService.current = undefined;
      return;
    }
    if (!initialServiceId || appliedInitialService.current === initialServiceId) return;
    if (!services.some((s) => s.id === initialServiceId)) return;
    appliedInitialService.current = initialServiceId;
    setServiceId(initialServiceId);
    setActiveTab('book');
    setConfirmedBooking(null);
  }, [isOpen, initialServiceId, services]);

  useEffect(() => {
    if (services.length === 0) return;
    if (!services.some((s) => s.id === serviceId)) setServiceId(services[0].id);
  }, [services, serviceId]);
  useEffect(() => {
    if (barbers.length === 0) return;
    if (!barbers.some((b) => b.id === barberId)) setBarberId(barbers[0].id);
  }, [barbers, barberId]);

  const isSaasCatalog = integration.enabled && catalog?.source === 'saas';

  const [remoteAvailability, setRemoteAvailability] = useState<
    { time: string; available: boolean }[] | null
  >(null);
  const [remoteClosed, setRemoteClosed] = useState(false);
  const [remoteBarberOff, setRemoteBarberOff] = useState(false);
  const [remoteNoStaff, setRemoteNoStaff] = useState(false);
  const [remoteError, setRemoteError] = useState('');

  useEffect(() => {
    if (!isOpen || !isSaasCatalog || !dateIso || !serviceId) {
      setRemoteAvailability(null);
      setRemoteClosed(false);
      setRemoteBarberOff(false);
      setRemoteNoStaff(false);
      setRemoteError('');
      return;
    }
    let cancelled = false;
    setRemoteError('');
    fetchSlotAvailability(dateIso, barberId, serviceId)
      .then((result) => {
        if (cancelled) return;
        setRemoteAvailability(result ? result.rows : []);
        setRemoteClosed(Boolean(result?.closed));
        setRemoteBarberOff(Boolean(result?.barberOff));
        setRemoteNoStaff(Boolean(result?.noStaff));
      })
      .catch((err: any) => {
        if (cancelled) return;
        // Never fall back to locally invented availability when the SaaS
        // rejected the request: that is how double bookings were created.
        setRemoteAvailability([]);
        setRemoteClosed(false);
        setRemoteBarberOff(false);
        setRemoteNoStaff(false);
        setRemoteError(err?.message || t('Could not load availability from the SaaS.'));
      });
    return () => { cancelled = true; };
  }, [isOpen, isSaasCatalog, catalog, dateIso, barberId, serviceId, bookings.length]);

  const selectableBarbers = useMemo(
    () => filterBarbersForService(barbers, serviceId),
    [barbers, serviceId]
  );

  useEffect(() => {
    if (selectableBarbers.some((barber) => barber.id === barberId)) return;
    setBarberId(selectableBarbers[0]?.id ?? '');
  }, [selectableBarbers, barberId]);

  const slotAvailability = useMemo(() => {
    if (isSaasCatalog) return remoteAvailability ?? [];
    return getSlotAvailability(barberId, dateIso, timeSlots, bookings);
  }, [barberId, isSaasCatalog, dateIso, timeSlots, bookings, remoteAvailability]);

  // Pick first open slot automatically when barber/date changes if current selection is empty or taken
  useEffect(() => {
    const currentIsOpen = slotAvailability.some(
      (s) => s.time === timeSlot && s.available
    );
    if (!currentIsOpen) {
      const firstOpen = slotAvailability.find((s) => s.available);
      setTimeSlot(firstOpen ? firstOpen.time : '');
    }
  }, [slotAvailability, timeSlot]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const selectedService =
    services.find((s) => s.id === serviceId) ?? services[0];
  const selectedBarber =
    selectableBarbers.find((b) => b.id === barberId) ?? selectableBarbers[0];
  const selectedDate =
    upcomingDates.find((d) => d.iso === dateIso) ?? upcomingDates[0];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (integration.enabled && catalog?.source !== 'saas') {
      setError(catalogError ? t(catalogError) : t('Live booking is not connected for this shop. Please try again later.'));
      return;
    }
    if (!selectedService || !selectedBarber) {
      setError(t('Services are still loading. Please try again in a moment.'));
      return;
    }
    const validationError = validateBookingInput(
      {
        serviceId,
        barberId,
        dateIso,
        timeSlot,
        customerName,
        customerPhone,
        customerEmail,
        notes,
      },
      bookings
    );

    if (validationError) {
      setError(validationError);
      return;
    }

    const record = createBookingRecord(
      {
        serviceId,
        barberId,
        dateIso,
        timeSlot,
        customerName,
        customerPhone,
        customerEmail,
        notes,
      },
      selectedService,
      selectedBarber,
      selectedDate?.fullLabel ?? dateIso,
      new Date(),
      currency || 'USD'
    );

    setError('');
    setIsSubmitting(true);
    try {
      const saved = await onCreateBooking(record);
      setConfirmedBooking((saved as BookingRecord) || record);
      setCustomerName('');
      setCustomerPhone('');
      setCustomerEmail('');
      setNotes('');
    } catch (err: any) {
      setError(err?.message || t('Could not submit booking. Please try again.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStartAnother = () => {
    setConfirmedBooking(null);
    setError('');
    setActiveTab('book');
  };

  const handleCancelBooking = async (booking: BookingRecord) => {
    if (cancellingId) return;
    setManageError('');
    setCancellingId(booking.id);
    try {
      await onCancelBooking(booking.id);
    } catch (err: any) {
      setManageError(err?.message || t('Could not cancel this booking. Please try again.'));
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl rounded-[32px] border border-[#D7E2EA]/25 bg-[#0C0C0C] p-5 sm:p-8 text-[#D7E2EA] max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <div className="flex items-center gap-2">
              {catalog?.shopLogoUrl ? (
                <img
                  src={catalog.shopLogoUrl}
                  alt={catalog.shopName ? `${catalog.shopName} logo` : t('Shop logo')}
                  className="h-6 w-6 rounded-full border border-[#D7E2EA]/30 object-cover"
                />
              ) : null}
              <span className="text-xs uppercase tracking-widest text-[#D7E2EA]/60">
                {(catalog?.shopLogoUrl ? catalog.shopName : '') || 'Crown Barber'} · {t('Online Reservations')}
              </span>
            </div>
            <h3
              id="booking-modal-title"
              className="text-2xl sm:text-3xl font-bold uppercase tracking-tight mt-1"
            >
              {t('Book Your Chair')}
            </h3>
            <p className="text-[11px] text-[#D7E2EA]/55 mt-2 uppercase tracking-wider">
              {integration.enabled
                ? catalog?.source === 'saas'
                  ? `${t('Connected to SaaS')}${integration.shopSlug ? ` · ${t('shop: {slug}', { slug: integration.shopSlug })}` : ''}${catalogLoading ? ` · ${t('refreshing…')}` : ''}`
                  : catalogLoading
                    ? `${t('Connecting to SaaS')}${integration.shopSlug ? ` · ${t('shop: {slug}', { slug: integration.shopSlug })}` : ''}…`
                    : t('SaaS configured but catalog could not be loaded')
                : t('Local demo mode (set VITE_SAAS_API_URL and VITE_SAAS_SHOP_SLUG)')}
            </p>
            {catalogError && catalog ? (
              <p className="text-[11px] text-amber-300/90 mt-1 flex items-center gap-2">
                <span>{catalogError}</span>
                <button
                  type="button"
                  onClick={() => void onReloadCatalog()}
                  className="underline underline-offset-2 hover:text-amber-200 cursor-pointer"
                >
                  {t('Retry')}
                </button>
              </p>
            ) : null}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t('Close booking dialog')}
            className="w-11 h-11 rounded-full border border-[#D7E2EA]/30 flex items-center justify-center text-[#D7E2EA] hover:bg-[#D7E2EA]/10 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div
          role="tablist"
          aria-label={t('Booking sections')}
          className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-[#15161A] border border-[#D7E2EA]/15 mb-6"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'book'}
            onClick={() => setActiveTab('book')}
            className={`py-2.5 px-4 rounded-xl text-xs sm:text-sm uppercase tracking-wider font-medium transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'book'
                ? 'bg-[#D7E2EA] text-[#0C0C0C]'
                : 'text-[#D7E2EA]/75 hover:text-[#D7E2EA]'
            }`}
          >
            {t('Book Appointment')}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'manage'}
            onClick={() => setActiveTab('manage')}
            className={`py-2.5 px-4 rounded-xl text-xs sm:text-sm uppercase tracking-wider font-medium transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'manage'
                ? 'bg-[#D7E2EA] text-[#0C0C0C]'
                : 'text-[#D7E2EA]/75 hover:text-[#D7E2EA]'
            }`}
          >
            {t('My Bookings ({count})', { count: bookings.length })}
          </button>
        </div>

        {activeTab === 'manage' ? (
          <div className="flex flex-col gap-3">
            {manageError ? (
              <p role="alert" className="text-sm text-rose-400 font-normal">
                {t(manageError)}
              </p>
            ) : null}
            {bookings.length === 0 ? (
              <div className="py-10 text-center flex flex-col items-center gap-3 border border-[#D7E2EA]/15 rounded-2xl bg-[#121317]">
                <Calendar
                  className="w-8 h-8 text-[#D7E2EA]/50"
                  aria-hidden="true"
                />
                <p className="text-sm text-[#D7E2EA]/70">
                  {t('You have no upcoming appointments booked yet.')}
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('book')}
                  className="mt-1 px-6 py-2.5 rounded-full border border-[#D7E2EA] text-xs uppercase tracking-widest font-medium hover:bg-[#D7E2EA] hover:text-[#0C0C0C] transition-colors cursor-pointer"
                >
                  {t('Book a Cut')}
                </button>
              </div>
            ) : (
              bookings.map((booking) => (
                <div
                  key={booking.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl border border-[#D7E2EA]/20 bg-[#121317]"
                >
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-[#D7E2EA]/60 tabular-nums">
                      <span>{booking.referenceCode}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatPrice(booking.price, booking.currency ?? currency)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{booking.durationMinutes} {t('min')}</span>
                    </div>
                    <h4 className="text-base sm:text-lg font-semibold uppercase tracking-wide">
                      {booking.serviceName}
                    </h4>
                    <p className="text-xs sm:text-sm text-[#D7E2EA]/75">
                      {booking.barberName === 'Any available barber'
                        ? t('Any available barber')
                        : booking.barberName}{' '}
                      · {booking.dateLabel} {t('at {time}', { time: booking.timeSlot })}
                    </p>
                    <p className="text-xs text-[#D7E2EA]/55">
                      {t('Guest: {name} ({phone})', {
                        name: booking.customerName,
                        phone: booking.customerPhone,
                      })}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => void handleCancelBooking(booking)}
                    disabled={cancellingId === booking.id}
                    aria-label={t('Cancel appointment {code}', { code: booking.referenceCode })}
                    className="inline-flex items-center gap-2 self-start sm:self-center px-4 py-2 rounded-full border border-rose-400/40 text-xs uppercase tracking-widest text-rose-300 hover:bg-rose-500/15 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    {cancellingId === booking.id ? t('Cancelling...') : t('Cancel')}
                  </button>
                </div>
              ))
            )}
          </div>
        ) : !catalog ? (
          catalogError && !catalogLoading ? (
            <div className="py-10 text-center flex flex-col items-center gap-3 border border-[#D7E2EA]/15 rounded-2xl bg-[#121317] px-4">
              <AlertCircle className="w-8 h-8 text-rose-300/80" aria-hidden="true" />
              <p className="text-sm text-[#D7E2EA]/80">
                {t('We could not load the live services for this shop.')}
              </p>
              <p role="alert" className="text-xs text-rose-300/80 max-w-md break-words">
                {t(catalogError)}
              </p>
              <button
                type="button"
                onClick={() => void onReloadCatalog()}
                className="mt-1 inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#D7E2EA]/35 text-xs uppercase tracking-widest font-medium hover:bg-[#D7E2EA]/10 transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                {t('Try Again')}
              </button>
            </div>
          ) : (
            <div className="py-12 text-center flex flex-col items-center gap-3">
              <Loader2 className="w-7 h-7 animate-spin text-[#D7E2EA]/70" aria-hidden="true" />
              <p className="text-sm text-[#D7E2EA]/70">{t('Loading live services…')}</p>
            </div>
          )
        ) : confirmedBooking ? (
          <div className="py-6 flex flex-col items-center text-center gap-4">
            <CheckCircle2
              className="w-12 h-12 text-[#BBCCD7]"
              aria-hidden="true"
            />
            <div className="flex flex-col gap-1">
              <span className="text-xs uppercase tracking-widest text-[#D7E2EA]/60 tabular-nums">
                {t('Ref {code}', { code: confirmedBooking.referenceCode })}
              </span>
              <h4 className="text-xl sm:text-2xl font-semibold uppercase tracking-wide">
                {t('Appointment Confirmed')}
              </h4>
            </div>
            <div className="w-full max-w-md rounded-2xl border border-[#D7E2EA]/20 bg-[#121317] p-4 text-left text-sm flex flex-col gap-1.5">
              <div className="flex justify-between gap-2">
                <span className="text-[#D7E2EA]/60">{t('Service')}</span>
                <span className="font-medium">
                  {confirmedBooking.serviceName} ({formatPrice(
                    confirmedBooking.price,
                    confirmedBooking.currency ?? currency
                  )})
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#D7E2EA]/60">{t('Barber')}</span>
                <span className="font-medium">
                  {confirmedBooking.barberName === 'Any available barber'
                    ? t('Any available barber')
                    : confirmedBooking.barberName}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#D7E2EA]/60">{t('When')}</span>
                <span className="font-medium tabular-nums">
                  {confirmedBooking.dateLabel} · {confirmedBooking.timeSlot}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#D7E2EA]/60">{t('Client')}</span>
                <span className="font-medium">
                  {confirmedBooking.customerName}
                </span>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 mt-2">
              <button
                type="button"
                onClick={() => setActiveTab('manage')}
                className="px-6 py-2.5 rounded-full border border-[#D7E2EA]/35 text-xs uppercase tracking-widest font-medium hover:bg-[#D7E2EA]/10 transition-colors cursor-pointer"
              >
                {t('View My Bookings')}
              </button>
              <button
                type="button"
                onClick={handleStartAnother}
                className="px-6 py-2.5 rounded-full border border-[#D7E2EA] text-xs uppercase tracking-widest font-medium hover:bg-[#D7E2EA] hover:text-[#0C0C0C] transition-colors cursor-pointer"
              >
                {t('Book Another')}
              </button>
            </div>
          </div>
        ) : !selectedService ? (
          <div className="py-10 text-center border border-[#D7E2EA]/15 rounded-2xl bg-[#121317] px-4">
            <p className="text-sm text-[#D7E2EA]/70">
              {t('No services are available for online booking yet.')}
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
            {/* Service Select */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="booking-service"
                className="text-xs uppercase tracking-widest text-[#D7E2EA]/70 flex items-center gap-1.5"
              >
                <Scissors className="w-3.5 h-3.5" aria-hidden="true" />
                {t('Select Service')}
              </label>
              <select
                id="booking-service"
                value={serviceId}
                onChange={(e) => setServiceId(e.target.value)}
                className="w-full rounded-2xl bg-[#15161A] border border-[#D7E2EA]/20 px-4 py-3 text-sm text-[#D7E2EA] focus:outline-none focus:border-[#D7E2EA]"
              >
                {services.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.number} -- {item.name} ({formatPrice(item.price, currency)} ·{' '}
                    {item.durationMinutes} {t('min')})
                  </option>
                ))}
              </select>
            </div>

            {/* Barber Selection */}
            <div className="flex flex-col gap-2">
              <span className="text-xs uppercase tracking-widest text-[#D7E2EA]/70">
                {t('Choose Barber')}
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {selectableBarbers.map((barber) => {
                  const isSelected = barber.id === barberId;
                  return (
                    <button
                      key={barber.id}
                      type="button"
                      onClick={() => setBarberId(barber.id)}
                      aria-pressed={isSelected}
                      className={`text-left p-3 rounded-2xl border transition-colors cursor-pointer ${
                        isSelected
                          ? 'border-[#D7E2EA] bg-[#D7E2EA]/10'
                          : 'border-[#D7E2EA]/20 bg-[#15161A] hover:border-[#D7E2EA]/45'
                      }`}
                    >
                      <div className="text-sm font-semibold uppercase tracking-wide">
                        {barber.id === '' ? t(barber.name) : barber.name}
                      </div>
                      <div className="text-xs text-[#D7E2EA]/65 mt-0.5">
                        {barber.id === '' ? t(barber.specialty) : barber.specialty} ·{' '}
                        {t(barber.experience)}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Date Picker */}
            <div className="flex flex-col gap-2">
              <span className="text-xs uppercase tracking-widest text-[#D7E2EA]/70 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                {t('Pick a Date')}
              </span>
              <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                {upcomingDates.map((d) => {
                  const isSelected = d.iso === dateIso;
                  return (
                    <button
                      key={d.iso}
                      type="button"
                      onClick={() => setDateIso(d.iso)}
                      aria-pressed={isSelected}
                      className={`py-2.5 px-2 rounded-2xl border text-center transition-colors cursor-pointer ${
                        isSelected
                          ? 'border-[#D7E2EA] bg-[#D7E2EA] text-[#0C0C0C]'
                          : 'border-[#D7E2EA]/20 bg-[#15161A] text-[#D7E2EA] hover:border-[#D7E2EA]/50'
                      }`}
                    >
                      <div className="text-[11px] uppercase tracking-wider opacity-75">
                        {d.weekday}
                      </div>
                      <div className="text-xs font-semibold mt-0.5 tabular-nums">
                        {d.dayLabel}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Time Slots */}
            <div className="flex flex-col gap-2">
              <span className="text-xs uppercase tracking-widest text-[#D7E2EA]/70 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                {t('Available Times')}
              </span>
              {remoteError ? (
                <p className="text-sm text-red-300/80 rounded-2xl border border-red-300/20 bg-[#121317] px-4 py-3">
                  {t(remoteError)}
                </p>
              ) : remoteClosed ? (
                <p className="text-sm text-[#D7E2EA]/60 rounded-2xl border border-[#D7E2EA]/15 bg-[#121317] px-4 py-3">
                  {t('The shop is closed on the selected day. Please pick another date.')}
                </p>
              ) : remoteNoStaff ? (
                <p className="text-sm text-[#D7E2EA]/60 rounded-2xl border border-[#D7E2EA]/15 bg-[#121317] px-4 py-3">
                  {t('No barber is assigned to this service. Please choose another service.')}
                </p>
              ) : remoteBarberOff ? (
                <p className="text-sm text-[#D7E2EA]/60 rounded-2xl border border-[#D7E2EA]/15 bg-[#121317] px-4 py-3">
                  {t('This barber is off on the selected day. Choose another barber or date.')}
                </p>
              ) : slotAvailability.length === 0 ? (
                <p className="text-sm text-[#D7E2EA]/60 rounded-2xl border border-[#D7E2EA]/15 bg-[#121317] px-4 py-3">
                  {t('No times are available for this service on the selected day.')}
                </p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {slotAvailability.map(({ time, available }) => {
                    const isSelected = time === timeSlot;
                    return (
                      <button
                        key={time}
                        type="button"
                        disabled={!available}
                        onClick={() => setTimeSlot(time)}
                        aria-pressed={isSelected}
                        className={`py-2.5 px-3 rounded-2xl border text-xs font-medium uppercase tracking-wider tabular-nums transition-colors ${
                          !available
                            ? 'border-[#D7E2EA]/10 bg-[#121317] text-[#D7E2EA]/30 line-through cursor-not-allowed'
                            : isSelected
                            ? 'border-[#D7E2EA] bg-[#D7E2EA] text-[#0C0C0C] cursor-pointer'
                            : 'border-[#D7E2EA]/20 bg-[#15161A] text-[#D7E2EA] hover:border-[#D7E2EA]/50 cursor-pointer'
                        }`}
                      >
                        {time}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Client Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="booking-name"
                  className="text-xs uppercase tracking-widest text-[#D7E2EA]/70"
                >
                  {t('Full Name')}
                </label>
                <input
                  id="booking-name"
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder={t('Karim Mansour')}
                  className="w-full rounded-2xl bg-[#15161A] border border-[#D7E2EA]/20 px-4 py-3 text-sm text-[#D7E2EA] placeholder:text-[#D7E2EA]/35 focus:outline-none focus:border-[#D7E2EA]"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="booking-phone"
                  className="text-xs uppercase tracking-widest text-[#D7E2EA]/70"
                >
                  {t('Phone Number')}
                </label>
                <input
                  id="booking-phone"
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+1 (555) 234-5678"
                  className="w-full rounded-2xl bg-[#15161A] border border-[#D7E2EA]/20 px-4 py-3 text-sm text-[#D7E2EA] placeholder:text-[#D7E2EA]/35 focus:outline-none focus:border-[#D7E2EA]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="booking-email"
                  className="text-xs uppercase tracking-widest text-[#D7E2EA]/70"
                >
                  {t('Email (Optional)')}
                </label>
                <input
                  id="booking-email"
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="karim@example.com"
                  className="w-full rounded-2xl bg-[#15161A] border border-[#D7E2EA]/20 px-4 py-3 text-sm text-[#D7E2EA] placeholder:text-[#D7E2EA]/35 focus:outline-none focus:border-[#D7E2EA]"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="booking-notes"
                  className="text-xs uppercase tracking-widest text-[#D7E2EA]/70"
                >
                  {t('Notes (Optional)')}
                </label>
                <input
                  id="booking-notes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={t('Mid skin fade, textured top')}
                  className="w-full rounded-2xl bg-[#15161A] border border-[#D7E2EA]/20 px-4 py-3 text-sm text-[#D7E2EA] placeholder:text-[#D7E2EA]/35 focus:outline-none focus:border-[#D7E2EA]"
                />
              </div>
            </div>

            {error && (
              <p role="alert" className="text-sm text-rose-400 font-normal">
                {error}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#D7E2EA]/15">
              <div className="text-xs sm:text-sm text-[#D7E2EA]/75 tabular-nums">
                {t('Total:')} <strong className="text-[#D7E2EA]">{formatPrice(selectedService.price, currency)}</strong> ·{' '}
                {selectedService.durationMinutes} {t('min')}
              </div>

              <div className="flex items-center gap-3 ml-auto">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-3 rounded-full border border-[#D7E2EA]/25 text-xs uppercase tracking-widest text-[#D7E2EA]/80 hover:bg-[#D7E2EA]/10 transition-colors cursor-pointer"
                >
                  {t('Cancel')}
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-8 py-3 rounded-full text-xs uppercase tracking-widest font-medium text-white cursor-pointer transition-transform duration-150 hover:scale-[1.02] whitespace-nowrap disabled:opacity-60 disabled:cursor-not-allowed"
                  style={{
                    background:
                      'linear-gradient(123deg, #18011F 7%, #B600A8 37%, #7621B0 72%, #BE4C00 100%)',
                    outline: '2px solid #FFFFFF',
                    outlineOffset: '-3px',
                  }}
                >
                  {isSubmitting ? t('Booking...') : t('Confirm Booking')}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
