import { NextRequest, NextResponse } from 'next/server';
import { auth0 } from '@/lib/auth0';
import { isAdminKey } from '@/lib/authorization';
import { logInAs } from '@/utils/testHelpers';
import { proxy } from './proxy';

vi.mock('@/lib/auth0', () => ({
  auth0: { getSession: vi.fn(), middleware: vi.fn() }
}));

const middlewareResponse = NextResponse.next();

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(auth0.middleware).mockResolvedValue(middlewareResponse);
});

const request = (path: string) =>
  new NextRequest(new URL(path, 'http://localhost:3400'));

const expectRedirectHome = (response: NextResponse) => {
  expect(response.status).toBe(307);
  expect(response.headers.get('location')).toBe('http://localhost:3400/');
};

const expectRedirectToLogin = (response: NextResponse, returnTo: string) => {
  expect(response.status).toBe(307);
  expect(response.headers.get('location')).toBe(
    `http://localhost:3400/auth/login?returnTo=${returnTo}`
  );
};

const loggedInOnly = [
  '/me',
  '/me/bets',
  '/me/bets/2026',
  '/2026/best-picture',
  '/2026/best-picture/friends',
  '/2026/best-picture/friends/extra'
];
const adminOnly = ['/admin', '/admin/2025'];
const publicPaths = ['/', '/2026', '/auth/login', '/meadow', '/administrators'];

describe('logged out', () => {
  beforeEach(() => logInAs(null));

  test.each([...loggedInOnly, ...adminOnly])(
    'redirects %s to login and back',
    async (path) => {
      expectRedirectToLogin(
        await proxy(request(path)),
        encodeURIComponent(path)
      );
      expect(auth0.middleware).not.toHaveBeenCalled();
    }
  );

  test('keeps the query string of the requested page in returnTo', async () => {
    expectRedirectToLogin(
      await proxy(request('/2026/best-picture?group=1&view=all')),
      '%2F2026%2Fbest-picture%3Fgroup%3D1%26view%3Dall'
    );
  });

  test.each(publicPaths)('passes %s to the Auth0 middleware', async (path) => {
    expect(await proxy(request(path))).toBe(middlewareResponse);
  });
});

describe('logged in as a player', () => {
  beforeEach(() => logInAs({ [isAdminKey]: false }));

  test.each(adminOnly)('redirects %s to the home page', async (path) => {
    expectRedirectHome(await proxy(request(path)));
  });

  test.each(['/me', '/2026/best-picture', '/2026/best-picture/friends'])(
    'passes %s to the Auth0 middleware',
    async (path) => {
      expect(await proxy(request(path))).toBe(middlewareResponse);
    }
  );

  test.each(['/me/bets', '/me/bets/2026'])(
    'lets %s through without the Auth0 middleware',
    async (path) => {
      const response = await proxy(request(path));

      expect(response.status).toBe(200);
      expect(response.headers.get('location')).toBeNull();
      expect(auth0.middleware).not.toHaveBeenCalled();
    }
  );
});

describe('logged in as an admin', () => {
  beforeEach(() => logInAs({ [isAdminKey]: true }));

  test.each(adminOnly)('passes %s to the Auth0 middleware', async (path) => {
    expect(await proxy(request(path))).toBe(middlewareResponse);
  });
});

test('reads the session from the request cookie', async () => {
  logInAs(null);
  const incoming = request('/me');

  await proxy(incoming);

  expect(auth0.getSession).toHaveBeenCalledWith(incoming);
});
