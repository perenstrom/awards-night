import { readFileSync } from 'node:fs';
import type { BrowserContext } from '@playwright/test';
import { createLoginCookie } from '../scripts/createLoginCookie';

export const logIn = async (
  context: BrowserContext,
  role: 'player' | 'admin'
) => {
  const cookie = await createLoginCookie(
    role,
    readFileSync('.env.test', 'utf8')
  );
  const separator = cookie.indexOf('=');

  await context.addCookies([
    {
      name: cookie.slice(0, separator),
      value: cookie.slice(separator + 1),
      url: process.env.APP_BASE_URL
    }
  ]);
};
