import { APIRequestContext, APIResponse, test } from '@playwright/test';
import { Booking, BookerAuth, BookingFilters, CreateBookingResponse } from '../types';

/**
 * Thin client for Restful-booker (https://restful-booker.herokuapp.com).
 *
 * Every method returns the raw APIResponse so a test can assert on the status code, headers and
 * body itself. The client only hides the plumbing: paths, auth headers and JSON bodies.
 */
export class BookerClient {
  constructor(private readonly request: APIRequestContext) {}

  async ping(): Promise<APIResponse> {
    return test.step('GET /ping', () => this.request.get('/ping'));
  }

  async createToken(username: string, password: string): Promise<APIResponse> {
    return test.step('POST /auth', () => this.request.post('/auth', { data: { username, password } }));
  }

  /** Logs in with the configured credentials and returns the token, failing loudly if there is none. */
  async login(): Promise<string> {
    const response = await this.createToken(process.env.BOOKER_USER!, process.env.BOOKER_PWD!);
    const body = await response.json();
    // Restful-booker answers a failed login with 200 too, so the token itself is the only proof of success.
    if (!body.token) throw new Error(`Login failed: ${JSON.stringify(body)}`);
    return body.token;
  }

  async getBookingIds(filters: BookingFilters = {}): Promise<APIResponse> {
    return test.step('GET /booking', () => this.request.get('/booking', { params: { ...filters } }));
  }

  async getBooking(id: number | string): Promise<APIResponse> {
    return test.step(`GET /booking/${id}`, () => this.request.get(`/booking/${id}`));
  }

  async createBooking(booking: Partial<Booking>): Promise<APIResponse> {
    return test.step('POST /booking', () => this.request.post('/booking', { data: booking }));
  }

  /** Creates a booking and returns its id and stored data; use it to arrange test data. */
  async createBookingOk(booking: Booking): Promise<CreateBookingResponse> {
    const response = await this.createBooking(booking);
    if (!response.ok()) throw new Error(`Could not create booking: ${response.status()} ${await response.text()}`);
    return response.json();
  }

  async updateBooking(id: number, booking: Partial<Booking>, auth: BookerAuth): Promise<APIResponse> {
    return test.step(`PUT /booking/${id}`, () =>
      this.request.put(`/booking/${id}`, { data: booking, headers: authHeaders(auth) }));
  }

  async partialUpdateBooking(id: number, fields: Partial<Booking>, auth: BookerAuth): Promise<APIResponse> {
    return test.step(`PATCH /booking/${id}`, () =>
      this.request.patch(`/booking/${id}`, { data: fields, headers: authHeaders(auth) }));
  }

  async deleteBooking(id: number, auth: BookerAuth): Promise<APIResponse> {
    return test.step(`DELETE /booking/${id}`, () =>
      this.request.delete(`/booking/${id}`, { headers: authHeaders(auth) }));
  }
}

/** Restful-booker accepts a token as a cookie, or the admin user as HTTP Basic auth. */
export function authHeaders(auth: BookerAuth): Record<string, string> {
  switch (auth.type) {
    case 'token':
      return { Cookie: `token=${auth.token}` };
    case 'basic':
      return { Authorization: `Basic ${Buffer.from(`${auth.username}:${auth.password}`).toString('base64')}` };
    case 'none':
      return {};
  }
}
