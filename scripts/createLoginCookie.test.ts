import { Auth0Client } from '@auth0/nextjs-auth0/server';
import { NextRequest } from 'next/server';
import { createLoginCookie } from './createLoginCookie';

const secret = 'secret-from-the-test-environment-file';
const namespace = 'http://namespace.test';
const envFileContents = `AUTH0_SECRET='${secret}'\nAUTH0_METADATA_NAMESPACE='${namespace}'\n`;

const readUser = async (cookie: string) => {
  const auth0 = new Auth0Client({
    secret,
    domain: 'auth0.invalid',
    clientId: 'dummy',
    clientSecret: 'dummy',
    appBaseUrl: 'http://localhost:3400'
  });
  const session = await auth0.getSession(
    new NextRequest('http://localhost:3400', { headers: { cookie } })
  );
  return session?.user;
};

describe('createLoginCookie', () => {
  it('logs in the regular seeded player without admin rights', async () => {
    expect(
      await readUser(await createLoginCookie('player', envFileContents))
    ).toEqual({
      sub: 'auth0|seed-regular',
      'http://namespace.test/player_id': 2
    });
  });

  it('logs in the seeded admin with admin rights', async () => {
    expect(
      await readUser(await createLoginCookie('admin', envFileContents))
    ).toEqual({
      sub: 'auth0|seed-admin',
      'http://namespace.test/player_id': 1,
      'http://namespace.test/is_admin': true
    });
  });

  it.each(['owner', 'toString', '', undefined])(
    'rejects the role %j and lists the valid ones',
    async (role) => {
      await expect(createLoginCookie(role, envFileContents)).rejects.toThrow(
        /player.*admin/
      );
    }
  );

  describe.each(['AUTH0_SECRET', 'AUTH0_METADATA_NAMESPACE'])(
    'when %s is only set in the shell',
    (name) => {
      beforeEach(() => void vi.stubEnv(name, 'from-the-shell'));
      afterEach(() => void vi.unstubAllEnvs());

      it.each(['player', 'admin'])('rejects the role %s', async (role) => {
        const incompleteFile = envFileContents.replace(
          new RegExp(`^${name}=.*$`, 'm'),
          ''
        );

        await expect(createLoginCookie(role, incompleteFile)).rejects.toThrow(
          `${name} is missing`
        );
      });
    }
  );
});
