import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createBookingRecord,
  generateUpcomingDates,
  getSlotAvailability,
  validateBookingInput,
  type BookingRecord,
} from './bookingUtils';
import { BARBERS, SERVICES, STYLE_LOOKS, TIME_SLOTS } from '../data/portfolioData';

test('generateUpcomingDates produces sequential days starting from baseDate', () => {
  const base = new Date(2026, 11, 9);
  const dates = generateUpcomingDates(base, 3);
  assert.equal(dates.length, 3);
  assert.equal(dates[0].iso, '2026-12-09');
  assert.equal(dates[0].weekday, 'Today');
  assert.equal(dates[1].iso, '2026-12-10');
  assert.equal(dates[2].iso, '2026-12-11');
});

test('getSlotAvailability marks booked slots unavailable only for matching barber and date', () => {
  const existing: BookingRecord[] = [
    {
      id: 'bk_1',
      referenceCode: 'CB-1001',
      serviceId: SERVICES[0].id,
      serviceName: SERVICES[0].name,
      price: SERVICES[0].price,
      durationMinutes: SERVICES[0].durationMinutes,
      barberId: 'jack',
      barberName: 'Jack Vance',
      dateIso: '2026-12-09',
      dateLabel: 'Wednesday, Dec 9',
      timeSlot: '10:00 AM',
      customerName: 'Sam',
      customerPhone: '5551234567',
      customerEmail: '',
      notes: '',
      createdAt: '2026-12-09T09:00:00.000Z',
    },
  ];

  const jackSlots = getSlotAvailability('jack', '2026-12-09', TIME_SLOTS, existing);
  assert.equal(jackSlots.find((s) => s.time === '10:00 AM')?.available, false);
  assert.equal(jackSlots.find((s) => s.time === '11:00 AM')?.available, true);

  const mateoSlots = getSlotAvailability('mateo', '2026-12-09', TIME_SLOTS, existing);
  assert.equal(mateoSlots.find((s) => s.time === '10:00 AM')?.available, true);
});

test('validateBookingInput rejects missing name, short phone, or taken slots', () => {
  const baseInput = {
    serviceId: SERVICES[0].id,
    barberId: BARBERS[0].id,
    dateIso: '2026-12-09',
    timeSlot: '11:00 AM',
    customerName: '',
    customerPhone: '5551234567',
    customerEmail: 'sam@example.com',
    notes: '',
  };

  assert.equal(validateBookingInput(baseInput, []), 'Please enter your full name.');
  assert.equal(
    validateBookingInput({ ...baseInput, customerName: 'Sam', customerPhone: '123' }, []),
    'Please enter a valid phone number (at least 7 digits).'
  );
  assert.equal(
    validateBookingInput(
      { ...baseInput, customerName: 'Sam', customerEmail: 'bad-email' },
      []
    ),
    'Please enter a valid email address.'
  );
  assert.equal(
    validateBookingInput({ ...baseInput, customerName: 'Sam' }, []),
    null
  );
});

test('createBookingRecord builds formatted booking record', () => {
  const record = createBookingRecord(
    {
      serviceId: SERVICES[1].id,
      barberId: BARBERS[1].id,
      dateIso: '2026-12-09',
      timeSlot: '02:00 PM',
      customerName: ' Omar ',
      customerPhone: '555-888-9999',
      customerEmail: 'omar@test.com',
      notes: 'Low taper',
    },
    SERVICES[1],
    BARBERS[1],
    'Wednesday, Dec 9',
    new Date('2026-12-09T10:00:00.000Z')
  );

  assert.equal(record.serviceName, 'Skin Fade & Lineup');
  assert.equal(record.barberName, 'Mateo Silva');
  assert.equal(record.price, 40);
  assert.equal(record.customerName, 'Omar');
  assert.ok(record.referenceCode.startsWith('CB-'));
});

test('catalog contains 10 services and 10 styles linked to valid services', () => {
  assert.equal(SERVICES.length, 10);
  assert.equal(STYLE_LOOKS.length, 10);
  const serviceIds = new Set(SERVICES.map((s) => s.id));
  for (const style of STYLE_LOOKS) {
    assert.ok(serviceIds.has(style.serviceId), `Missing serviceId ${style.serviceId}`);
  }
});
