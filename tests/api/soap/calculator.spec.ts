import { test, expect } from '../../../fixtures/api-fixture';
import { CalculatorOperation } from '../../../lib/types';

test.describe('SOAP calculator', () => {
  const cases = [
    { operation: CalculatorOperation.Add, a: 5, b: 3, expected: 8, tag: '@smoke' },
    { operation: CalculatorOperation.Subtract, a: 10, b: 4, expected: 6, tag: '@regression' },
    { operation: CalculatorOperation.Multiply, a: 6, b: 7, expected: 42, tag: '@regression' },
    { operation: CalculatorOperation.Divide, a: 20, b: 5, expected: 4, tag: '@regression' },
    { operation: CalculatorOperation.Add, a: -5, b: -3, expected: -8, tag: '@regression' },
  ];

  for (const { operation, a, b, expected, tag } of cases) {
    test(`${operation}(${a}, ${b}) returns ${expected}`, { tag }, async ({ calculator }) => {
      const { response, result, fault } = await calculator.call(operation, a, b);

      expect(response.status()).toBe(200);
      expect(fault).toBeUndefined();
      expect(result).toBe(expected);
    });
  }

  test('division works on whole numbers and drops the remainder', { tag: '@regression' }, async ({ calculator }) => {
    const { result } = await calculator.call(CalculatorOperation.Divide, 7, 2);

    expect(result).toBe(3);
  });

  test('dividing by zero returns a SOAP fault, not a result', { tag: '@edge' }, async ({ calculator }) => {
    const { response, result, fault } = await calculator.call(CalculatorOperation.Divide, 10, 0);

    // A SOAP error lives in the body as a <Fault>. Asserting on the status alone would not prove much.
    expect(response.status()).toBe(500);
    expect(fault).toBeTruthy();
    expect(result).toBeUndefined();
  });

  test('a non-numeric argument returns a SOAP fault', { tag: '@edge' }, async ({ calculator }) => {
    const { response, result, fault } = await calculator.call(CalculatorOperation.Add, 'abc', 1);

    expect(response.ok()).toBe(false);
    expect(fault).toBeTruthy();
    expect(result).toBeUndefined();
  });
});
