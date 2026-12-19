import { expect, test } from '@playwright/test';

const loggedInPages = ['/me', '/me/bets/2026', '/admin', '/2025/best-actress'];

for (const path of loggedInPages) {
  test(`an anonymous visitor is redirected from ${path} to the home page`, async ({
    page,
    request
  }) => {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status()).toBe(307);

    await page.goto(path);
    await expect(page).toHaveURL('/');
  });
}
