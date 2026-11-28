import { test as base, expect } from '@playwright/test';
import { BookerClient } from '../lib/clients/booker-client';
import { CalculatorClient } from '../lib/clients/calculator-client';

interface ApiFixtures {
  booker: BookerClient;
  calculator: CalculatorClient;
  /** A fresh Restful-booker token, fetched only by tests that ask for it. */
  token: string;
}

/**
 * Specs import `test` and `expect` from here, not from @playwright/test, so every test receives
 * ready-made API clients as fixtures instead of building them itself.
 */
export const test = base.extend<ApiFixtures>({
  booker: async ({ request }, use) => {
    await use(new BookerClient(request));
  },
  calculator: async ({ request }, use) => {
    await use(new CalculatorClient(request, process.env.SOAP_URL!));
  },
  token: async ({ booker }, use) => {
    await use(await booker.login());
  },
});

export { expect };
