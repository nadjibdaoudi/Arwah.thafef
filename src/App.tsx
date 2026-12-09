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
  loadBookings,
  saveBookings,
  type BookingRecord,
} from './utils/bookingUtils';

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

  const handleCreateBooking = (record: BookingRecord) => {
    setBookings((prev) => [record, ...prev]);
  };

  const handleCancelBooking = (bookingId: string) => {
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
