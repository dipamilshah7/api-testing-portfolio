import { Booking } from '../types';

/**
 * Builds a valid booking. Each call gets a unique surname, so a test can always find its own
 * record in a shared sandbox that other people are writing to at the same time.
 */
export function buildBooking(overrides: Partial<Booking> = {}): Booking {
  return {
    firstname: 'Portfolio',
    lastname: `Tester${Date.now()}${Math.floor(Math.random() * 1000)}`,
    totalprice: 150,
    depositpaid: true,
    bookingdates: { checkin: '2031-03-10', checkout: '2031-03-14' },
    additionalneeds: 'Breakfast',
    ...overrides,
  };
}
