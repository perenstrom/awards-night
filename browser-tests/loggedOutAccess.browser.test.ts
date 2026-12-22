import { expect, test } from '@playwright/test';

const loggedInPages = [
  '/me',
  '/me/bets/2026',
  '/admin',
  '/2025/best-actress',
  '/2025/best-actress?group=1&view=all'
];

for (const path of loggedInPages) {
  test(`an anonymous visitor is redirected from ${path} to login and back`, async ({
    request
  }) => {
    const response = await request.get(path, { maxRedirects: 0 });

    expect(response.status()).toBe(307);
    expect(response.headers().location).toBe(
      `/auth/login?returnTo=${encodeURIComponent(path)}`
    );
  });
}

test('an anonymous visitor to a year page starts a login only by opening a category', async ({
  page
}) => {
  const loginRequests: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes('/auth/login')) loginRequests.push(request.url());
  });

  await page.goto('/2025', { waitUntil: 'networkidle' });
  const category = page.getByRole('link', { name: 'Best Actress' });
  await expect(category).toBeVisible();
  expect(loginRequests).toEqual([]);

  const login = page.waitForRequest(
    (request) =>
      request.isNavigationRequest() &&
      request.url().endsWith('/auth/login?returnTo=%2F2025%2Fbest-actress')
  );
  await category.click();
  await login;
});
