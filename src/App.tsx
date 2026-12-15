import { useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { AboutSection } from './components/AboutSection';
import { BookingModal } from './components/BookingModal';
import { HeroSection } from './components/HeroSection';
import { MarqueeSection } from './components/MarqueeSection';
import { ProjectModal } from './components/ProjectModal';
import { ProjectsSection } from './components/ProjectsSection';
import { ServicesSection } from './components/ServicesSection';
import type { ServiceItem, StyleLookItem } from './data/portfolioData';
import {
  isUuid,
  loadBookings,
  saveBookings,
  type BookingRecord,
} from './utils/bookingUtils';
import { cancelSaasBooking, createSaasBooking } from './services/saasBookingService';

export default function App() {
  const [bookingOpen, setBookingOpen] = useState(false);
  const [selectedServiceId, setSelectedServiceId] = useState<string | undefined>(
    undefined
  );
  const [selectedStyle, setSelectedStyle] = useState<StyleLookItem | null>(null);
  const [bookings, setBookings] = useState<BookingRecord[]>(() => loadBookings());

  useEffect(() => {
    saveBookings(bookings);
  }, [bookings]);

  const handleOpenBooking = (serviceId?: string) => {
    if (serviceId) setSelectedServiceId(serviceId);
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

  return (
    <MotionConfig reducedMotion="user">
      <main
        className="min-h-screen bg-[#0C0C0C] text-[#D7E2EA]"
        style={{ overflowX: 'clip' }}
      >
        <HeroSection
          onOpenBooking={() => handleOpenBooking()}
          disableMagnet={bookingOpen || Boolean(selectedStyle)}
        />
        <MarqueeSection />
        <AboutSection onOpenBooking={() => handleOpenBooking()} />
        <ServicesSection onBookService={handleBookService} />
        <ProjectsSection onSelectProject={setSelectedStyle} />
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
        onCreateBooking={handleCreateBooking}
        onCancelBooking={handleCancelBooking}
        onClose={() => setBookingOpen(false)}
      />
    </MotionConfig>
  );
}
