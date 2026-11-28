import { test, expect } from '../../../fixtures/api-fixture';
import { buildBooking } from '../../../lib/datafactory/booking-factory';
import { Booking } from '../../../lib/types';

// One booking moves through every state in order, so these steps share data and run serially.
// Each step's own behaviour is covered in isolation by the other specs; this file proves they chain.
test.describe.serial('booking lifecycle', { tag: '@regression' }, () => {
  let token: string;
  let bookingId: number;
  let current: Booking;

  test('1. create', async ({ booker, token: freshToken }) => {
    token = freshToken;
    const created = await booker.createBookingOk(buildBooking());
    bookingId = created.bookingid;
    current = created.booking;
    expect(bookingId).toBeGreaterThan(0);
  });

  test('2. replace with a full update', async ({ booker }) => {
    current = { ...current, totalprice: 200, additionalneeds: 'Dinner' };
    const response = await booker.updateBooking(bookingId, current, { type: 'token', token });
    expect(response.status()).toBe(200);
  });

  test('3. change the first name with a partial update', async ({ booker }) => {
    current = { ...current, firstname: 'Lifecycle' };
    const response = await booker.partialUpdateBooking(bookingId, { firstname: 'Lifecycle' }, { type: 'token', token });
    expect(response.status()).toBe(200);
  });

  test('4. read back both changes', async ({ booker }) => {
    const response = await booker.getBooking(bookingId);
    expect(await response.json()).toEqual(current);
  });

  test('5. delete', async ({ booker }) => {
    const response = await booker.deleteBooking(bookingId, { type: 'token', token });
    expect(response.status()).toBe(201);
  });

  test('6. confirm it is gone', async ({ booker }) => {
    expect((await booker.getBooking(bookingId)).status()).toBe(404);
  });
});
