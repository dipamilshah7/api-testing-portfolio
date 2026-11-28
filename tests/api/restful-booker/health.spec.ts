import { test, expect } from '../../../fixtures/api-fixture';

test.describe('health check', () => {
  test('the API reports it is up', { tag: '@smoke' }, async ({ booker }) => {
    const response = await booker.ping();

    // Restful-booker answers its health check with 201 Created rather than 200 OK. That is unusual,
    // but it is what the service does by design, so the test pins it (see docs/BUG_REPORT.md, OBS-01).
    expect(response.status()).toBe(201);
  });
});
