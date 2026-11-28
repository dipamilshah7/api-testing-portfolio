import { test, expect } from '../../../fixtures/api-fixture';
import { buildBooking } from '../../../lib/datafactory/booking-factory';

test.describe('reading bookings', () => {
  test('a booking can be read back by id', { tag: '@smoke' }, async ({ booker }) => {
    const booking = buildBooking();
    const { bookingid } = await booker.createBookingOk(booking);

    const response = await booker.getBooking(bookingid);

    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual(booking);
  });

  test('an unknown id returns 404 Not Found', { tag: '@regression' }, async ({ booker }) => {
    const response = await booker.getBooking(999999999);

    expect(response.status()).toBe(404);
  });

  test('the list returns booking ids', { tag: '@regression' }, async ({ booker }) => {
    const response = await booker.getBookingIds();

    expect(response.status()).toBe(200);
    const ids = await response.json();
    expect(Array.isArray(ids)).toBe(true);
    expect(ids[0]).toHaveProperty('bookingid');
  });

  test('filtering by name finds the booking', { tag: '@regression' }, async ({ booker }) => {
    const booking = buildBooking();
    const { bookingid } = await booker.createBookingOk(booking);

    const response = await booker.getBookingIds({ firstname: booking.firstname, lastname: booking.lastname });

    expect(await response.json()).toEqual([{ bookingid }]);
  });

  test('filtering by an earlier check-in date finds the booking', { tag: '@regression' }, async ({ booker }) => {
    const { bookingid } = await booker.createBookingOk(buildBooking({ bookingdates: { checkin: '2031-03-10', checkout: '2031-03-14' } }));

    const response = await booker.getBookingIds({ checkin: '2031-03-09' });

    expect(await response.json()).toContainEqual({ bookingid });
  });

  test('filtering by the exact check-in date includes the booking, as documented',
    { tag: '@edge', annotation: { type: 'bug', description: 'BUG-03 in docs/BUG_REPORT.md' } },
    async ({ booker }) => {
      // Known defect: the docs say the check-in filter is "greater than or equal", but the code uses
      // a strict "greater than", so a booking starting on the filter date is left out.
      test.fail();
      const { bookingid } = await booker.createBookingOk(buildBooking({ bookingdates: { checkin: '2031-03-10', checkout: '2031-03-14' } }));

      const response = await booker.getBookingIds({ checkin: '2031-03-10' });

      expect(await response.json()).toContainEqual({ bookingid });
    });
});
