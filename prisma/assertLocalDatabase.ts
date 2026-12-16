const localHosts = ['localhost', '127.0.0.1', '[::1]'];
const hostOverrideParameters = ['host', 'hostaddr'];

export function assertLocalDatabase(
  connectionString: string | undefined
): asserts connectionString is string {
  if (!connectionString) {
    throw new Error('DB_CONNECTION_STRING is not set.');
  }

  const url = URL.parse(connectionString);

  if (
    !url ||
    /\s/.test(connectionString) ||
    !['postgres:', 'postgresql:'].includes(url.protocol)
  ) {
    throw new Error('DB_CONNECTION_STRING is not a valid PostgreSQL URL.');
  }

  if (!localHosts.includes(url.hostname)) {
    throw new Error(
      `DB_CONNECTION_STRING must point at a local database, but its host is "${url.hostname}".`
    );
  }

  if (hostOverrideParameters.some((name) => url.searchParams.has(name))) {
    throw new Error(
      'DB_CONNECTION_STRING must not override its host with a parameter.'
    );
  }
}
