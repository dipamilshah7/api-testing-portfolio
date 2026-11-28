import { test, expect } from '../../../fixtures/api-fixture';
import { buildBooking } from '../../../lib/datafactory/booking-factory';

test.describe('deleting a booking', () => {
  test('a deleted booking can no longer be read', { tag: '@regression' }, async ({ booker, token }) => {
    const { bookingid } = await booker.createBookingOk(buildBooking());

    const response = await booker.deleteBooking(bookingid, { type: 'token', token });

    // OBS-04: a delete answers 201 Created; 200 or 204 would be conventional.
    expect(response.status()).toBe(201);
    expect((await booker.getBooking(bookingid)).status()).toBe(404);
  });

  test('a delete without credentials is refused and the booking survives', { tag: '@regression' }, async ({ booker }) => {
    const { bookingid } = await booker.createBookingOk(buildBooking());

    const response = await booker.deleteBooking(bookingid, { type: 'none' });

    expect(response.status()).toBe(403);
    expect((await booker.getBooking(bookingid)).status()).toBe(200);
  });

  test('deleting an unknown booking returns 404 Not Found',
    { tag: '@edge', annotation: { type: 'bug', description: 'BUG-04 in docs/BUG_REPORT.md' } },
    async ({ booker, token }) => {
      test.fail(); // Known defect: returns 405 Method Not Allowed.

      const response = await booker.deleteBooking(999999999, { type: 'token', token });

      expect(response.status()).toBe(404);
    });
});
