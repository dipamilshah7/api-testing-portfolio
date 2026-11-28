import { test, expect } from '../../../fixtures/api-fixture';
import { buildBooking } from '../../../lib/datafactory/booking-factory';

test.describe('creating a booking', () => {
  test('a valid booking is created and given an id', { tag: '@smoke' }, async ({ booker }) => {
    const booking = buildBooking();

    const response = await booker.createBooking(booking);

    // OBS-02: a create answers 200 OK rather than the conventional 201 Created.
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.bookingid).toBeGreaterThan(0);
  });

  test('the response echoes every field that was sent', { tag: '@regression' }, async ({ booker }) => {
    const booking = buildBooking({ firstname: 'Echo', totalprice: 999, depositpaid: false, additionalneeds: 'Late checkout' });

    const response = await booker.createBooking(booking);

    expect((await response.json()).booking).toEqual(booking);
  });

  test('the same booking sent twice creates two records', { tag: '@regression' }, async ({ booker }) => {
    const booking = buildBooking();

    const first = await booker.createBookingOk(booking);
    const second = await booker.createBookingOk(booking);

    // Nothing stops duplicates. This pins today's behaviour; whether it should is a product question (OBS-03).
    expect(second.bookingid).not.toBe(first.bookingid);
  });

  test('a booking without a surname is rejected with 400 Bad Request',
    { tag: '@edge', annotation: { type: 'bug', description: 'BUG-02 in docs/BUG_REPORT.md' } },
    async ({ booker }) => {
      test.fail(); // Known defect: validation failures return 500 Internal Server Error.
      const { lastname: _omitted, ...withoutSurname } = buildBooking();

      const response = await booker.createBooking(withoutSurname);

      expect(response.status()).toBe(400);
    });
});
