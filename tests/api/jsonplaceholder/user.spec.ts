import { test, expect } from '@playwright/test';

test('GET user 1 returns Leanne', async ({ request }) => {
    // 1. Send the request
    const response = await request.get('https://jsonplaceholder.typicode.com/users/1');

    // 2. Check the status code
    expect(response.status()).toBe(200);

    // 3. Turn the JSON text into an object
    const body = await response.json();

    // 4. Check values using the paths you just learned
    expect(body.name).toBe('Leanne Graham');
    expect(body.address.city).toBe('Gwenborough');
});
