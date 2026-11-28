import { test, expect } from '../../../fixtures/api-fixture';
import { buildBooking } from '../../../lib/datafactory/booking-factory';

test.describe('updating a booking', () => {
  test('a full update with a token replaces every field', { tag: '@regression' }, async ({ booker, token }) => {
    const { bookingid, booking } = await booker.createBookingOk(buildBooking());
    const updated = { ...booking, firstname: 'Updated', totalprice: 321, depositpaid: false };

    const response = await booker.updateBooking(bookingid, updated, { type: 'token', token });

    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual(updated);
  });

  test('a full update also accepts Basic auth', { tag: '@regression' }, async ({ booker }) => {
    const { bookingid, booking } = await booker.createBookingOk(buildBooking());

    const response = await booker.updateBooking(bookingid, { ...booking, firstname: 'BasicAuth' },
      { type: 'basic', username: process.env.BOOKER_USER!, password: process.env.BOOKER_PWD! });

    expect(response.status()).toBe(200);
    expect((await response.json()).firstname).toBe('BasicAuth');
  });

  test('an update without credentials is refused with 403', { tag: '@smoke' }, async ({ booker }) => {
    const { bookingid, booking } = await booker.createBookingOk(buildBooking());

    const response = await booker.updateBooking(bookingid, { ...booking, firstname: 'Intruder' }, { type: 'none' });

    expect(response.status()).toBe(403);
  });

  test('an update with a made-up token is refused with 403', { tag: '@regression' }, async ({ booker }) => {
    const { bookingid, booking } = await booker.createBookingOk(buildBooking());

    const response = await booker.updateBooking(bookingid, booking, { type: 'token', token: 'madeuptoken123' });

    expect(response.status()).toBe(403);
  });

  test('an update with the wrong Basic password is refused with 403', { tag: '@regression' }, async ({ booker }) => {
    const { bookingid, booking } = await booker.createBookingOk(buildBooking());

    const response = await booker.updateBooking(bookingid, booking,
      { type: 'basic', username: process.env.BOOKER_USER!, password: 'wrong' });

    expect(response.status()).toBe(403);
  });

  test('a full update missing a required field is rejected with 400', { tag: '@regression' }, async ({ booker, token }) => {
    const { bookingid, booking } = await booker.createBookingOk(buildBooking());
    const { firstname: _omitted, ...withoutFirstname } = booking;

    const response = await booker.updateBooking(bookingid, withoutFirstname, { type: 'token', token });

    expect(response.status()).toBe(400);
  });

  test('a partial update changes only the fields sent', { tag: '@regression' }, async ({ booker, token }) => {
    const { bookingid, booking } = await booker.createBookingOk(buildBooking());

    const response = await booker.partialUpdateBooking(bookingid, { firstname: 'Patched' }, { type: 'token', token });

    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({ ...booking, firstname: 'Patched' });
  });

  test('a partial update without credentials is refused with 403', { tag: '@regression' }, async ({ booker }) => {
    const { bookingid } = await booker.createBookingOk(buildBooking());

    const response = await booker.partialUpdateBooking(bookingid, { firstname: 'Intruder' }, { type: 'none' });

    expect(response.status()).toBe(403);
  });
});
