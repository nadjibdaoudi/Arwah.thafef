import { useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { AboutSection } from './components/AboutSection';
import { BookingModal } from './components/BookingModal';
import { HeroSection } from './components/HeroSection';
import { MarqueeSection } from './components/MarqueeSection';
import { ProjectModal } from './components/ProjectModal';
import { ProjectsSection } from './components/ProjectsSection';
import { ServicesSection } from './components/ServicesSection';
import { STYLE_LOOKS, type ServiceItem, type StyleLookItem } from './data/portfolioData';
import {
  isUuid,
  loadBookings,
  saveBookings,
  type BookingRecord,
} from './utils/bookingUtils';
import {
  cancelSaasBooking,
  createSaasBooking,
  fetchPublicCatalog,
  getIntegrationStatus,
  type PublicCatalog,
} from './services/saasBookingService';

export default function App() {
  const integration = getIntegrationStatus();
  const [bookingOpen, setBookingOpen] = useState(false);
  const [selectedServiceId, setSelectedServiceId] = useState<string | undefined>(
    undefined
  );
  const [selectedStyle, setSelectedStyle] = useState<StyleLookItem | null>(null);
  const [bookings, setBookings] = useState<BookingRecord[]>(() => {
    const stored = loadBookings();
    // Old local-demo bookings have non-UUID ids and stale mock names. Hide
    // them once the shop is connected to the live SaaS.
    return integration.enabled ? stored.filter((booking) => isUuid(booking.id)) : stored;
  });

  const [catalog, setCatalog] = useState<PublicCatalog | null>(null);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState('');
  const catalogSeq = useRef(0);

  const reloadCatalog = useCallback(async () => {
    const seq = ++catalogSeq.current;
    setCatalogLoading(true);
    setCatalogError('');
    try {
      const next = await fetchPublicCatalog();
      if (seq !== catalogSeq.current) return;
      setCatalog(next);
    } catch (err: any) {
      if (seq !== catalogSeq.current) return;
      setCatalogError(err?.message || 'Could not load the live catalog.');
    } finally {
      if (seq === catalogSeq.current) setCatalogLoading(false);
    }
  }, []);

  useEffect(() => {
    void reloadCatalog();
  }, [reloadCatalog]);

  useEffect(() => {
    saveBookings(bookings);
  }, [bookings]);

  const handleOpenBooking = (serviceId?: string) => {
    setSelectedServiceId(serviceId);
    setBookingOpen(true);
  };

  const handleBookService = (service: ServiceItem) => {
    handleOpenBooking(service.id);
  };

  const handleCreateBooking = async (record: BookingRecord): Promise<BookingRecord> => {
    const remote = await createSaasBooking(
      {
        serviceId: record.serviceId,
        barberId: record.barberId,
        dateIso: record.dateIso,
        timeSlot: record.timeSlot,
        customerName: record.customerName,
        customerPhone: record.customerPhone,
        customerEmail: record.customerEmail,
        notes: record.notes,
      },
      {
        serviceName: record.serviceName,
        barberName: record.barberName,
        dateLabel: record.dateLabel,
        price: record.price,
        durationMinutes: record.durationMinutes,
      }
    );

    // When SaaS is enabled, require a real SaaS booking so the owner sees it.
    // (createSaasBooking throws on failure and returns null only when disabled.)
    const finalRecord: BookingRecord = {
      ...record,
      id: remote?.id || record.id,
      referenceCode: remote?.referenceCode || record.referenceCode,
      // The SaaS may have assigned a real chair for an "any barber" request.
      barberName: remote?.barberName || record.barberName,
      cancelToken: remote?.cancelToken || record.cancelToken,
    };

    setBookings((prev) => [finalRecord, ...prev]);
    return finalRecord;
  };

  const handleCancelBooking = async (bookingId: string) => {
    const booking = bookings.find((item) => item.id === bookingId);
    // Locally generated ids only exist when SaaS is disabled or when an old
    // offline booking is still in localStorage. Never send those to the API.
    if (booking && isUuid(booking.id)) {
      await cancelSaasBooking(booking.id, {
        token: booking.cancelToken,
        referenceCode: booking.referenceCode,
      });
    }
    setBookings((prev) => prev.filter((b) => b.id !== bookingId));
  };

  const displayStyles = integration.enabled
    ? catalog?.styles ?? []
    : STYLE_LOOKS;
  const stylesLoading = integration.enabled && catalogLoading && !catalog;
  const stylesError = integration.enabled
    ? (!catalog ? catalogError : catalog.stylesError || '')
    : '';

  return (
    <MotionConfig reducedMotion="user">
      <main
        className="min-h-screen bg-[#0C0C0C] text-[#D7E2EA]"
        style={{ overflowX: 'clip' }}
      >
        <HeroSection
          onOpenBooking={() => handleOpenBooking()}
          disableMagnet={bookingOpen || Boolean(selectedStyle)}
          shopLogoUrl={catalog?.shopLogoUrl}
          shopName={catalog?.shopName}
        />
        <MarqueeSection />
        <AboutSection
          onOpenBooking={() => handleOpenBooking()}
          aboutText={catalog?.shopAboutText}
        />
        <ServicesSection
          services={catalog?.services ?? []}
          currency={catalog?.shopCurrency}
          loading={catalogLoading && !catalog}
          error={!catalog ? catalogError : ''}
          onRetry={() => void reloadCatalog()}
          onBookService={handleBookService}
        />
        <ProjectsSection
          styles={displayStyles}
          loading={stylesLoading}
          error={stylesError}
          onRetry={() => void reloadCatalog()}
          onSelectProject={setSelectedStyle}
        />
      </main>

      <ProjectModal
        project={selectedStyle}
        onClose={() => setSelectedStyle(null)}
        onBookStyle={(serviceId) => handleOpenBooking(serviceId)}
      />

      <BookingModal
        isOpen={bookingOpen}
        initialServiceId={selectedServiceId}
        bookings={bookings}
        catalog={catalog}
        catalogLoading={catalogLoading}
        catalogError={catalogError}
        onReloadCatalog={reloadCatalog}
        onCreateBooking={handleCreateBooking}
        onCancelBooking={handleCancelBooking}
        onClose={() => setBookingOpen(false)}
      />
    </MotionConfig>
  );
}
