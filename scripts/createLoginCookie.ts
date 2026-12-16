import { parseEnv } from 'node:util';
import { generateSessionCookie } from '@auth0/nextjs-auth0/testing';
import { players } from '../prisma/seedData';

const readSetting = (envFileContents: string, name: string) => {
  const value = parseEnv(envFileContents)[name];
  if (!value) {
    throw new Error(`${name} is missing from .env.test.`);
  }
  return value;
};

export const createLoginCookie = async (
  role: string | undefined,
  envFileContents: string
) => {
  const secret = readSetting(envFileContents, 'AUTH0_SECRET');
  const namespace = readSetting(envFileContents, 'AUTH0_METADATA_NAMESPACE');

  const claimsFor = (player: { id: number; auth0UserId: string }) => ({
    sub: player.auth0UserId,
    [`${namespace}/player_id`]: player.id
  });
  const users = new Map([
    ['player', claimsFor(players.regular)],
    ['admin', { ...claimsFor(players.admin), [`${namespace}/is_admin`]: true }]
  ]);
  const user = users.get(role ?? '');
  if (!user) {
    throw new Error(
      `Unknown role "${role ?? ''}". Valid roles: ${[...users.keys()].join(', ')}.`
    );
  }

  return `__session=${await generateSessionCookie({ user }, { secret })}`;
};
