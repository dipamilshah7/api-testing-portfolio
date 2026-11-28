import { test, expect } from '../../../fixtures/api-fixture';

test.describe('authentication', () => {
  test('valid credentials return a token', { tag: '@smoke' }, async ({ booker }) => {
    const response = await booker.createToken(process.env.BOOKER_USER!, process.env.BOOKER_PWD!);

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(typeof body.token).toBe('string');
    expect(body.token.length).toBeGreaterThan(0);
  });

  test('each login issues a different token', { tag: '@regression' }, async ({ booker }) => {
    const first = await booker.login();
    const second = await booker.login();

    expect(second).not.toBe(first);
  });

  test('a wrong password returns no token', { tag: '@regression' }, async ({ booker }) => {
    const response = await booker.createToken(process.env.BOOKER_USER!, 'not-the-password');

    const body = await response.json();
    expect(body.token).toBeUndefined();
    expect(body.reason).toBe('Bad credentials');
  });

  test('an empty body returns no token', { tag: '@regression' }, async ({ booker }) => {
    const response = await booker.createToken('', '');

    expect((await response.json()).token).toBeUndefined();
  });

  test('a wrong password is rejected with 401 Unauthorized',
    { tag: '@edge', annotation: { type: 'bug', description: 'BUG-01 in docs/BUG_REPORT.md' } },
    async ({ booker }) => {
      // Known defect: the failed login is reported as 200 OK. test.fail() keeps the suite green while
      // the bug is open, and turns red as soon as the bug is fixed so the marker can be removed.
      test.fail();

      const response = await booker.createToken(process.env.BOOKER_USER!, 'not-the-password');

      expect(response.status()).toBe(401);
    });
});
