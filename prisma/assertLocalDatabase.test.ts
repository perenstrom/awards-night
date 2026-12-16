import { assertLocalDatabase } from './assertLocalDatabase';

describe('assertLocalDatabase', () => {
  it.each([
    'postgresql://postgres:postgres@127.0.0.1:54338/awards_night',
    'postgres://localhost/awards_night',
    'postgresql://postgres@[::1]:5432/awards_night?schema=public'
  ])('accepts %s', (connectionString) => {
    expect(() => assertLocalDatabase(connectionString)).not.toThrow();
  });

  it.each([
    ['a remote host', 'postgresql://user:secret@db.example.com:5432/app'],
    ['a private network host', 'postgresql://user:secret@192.168.1.10/app'],
    ['a lookalike host', 'postgresql://user:secret@localhost.example.com/app'],
    ['localhost as user name', 'postgresql://localhost:secret@example.com/app'],
    [
      'a list with a remote host',
      'postgresql://user:secret@localhost,example.com/app'
    ],
    [
      'a host parameter overriding the host',
      'postgresql://user:secret@localhost/app?host=example.com'
    ],
    [
      'a hostaddr parameter overriding the host',
      'postgresql://user:secret@localhost/app?hostaddr=203.0.113.1'
    ],
    ['no host', 'postgresql:///app'],
    ['another protocol', 'https://user:secret@localhost/app'],
    ['text that is not a URL', 'localhost secret'],
    ['leading whitespace', ' postgresql://user:secret@localhost/app'],
    ['an empty string', ''],
    ['a missing value', undefined]
  ])('rejects %s', (_name, connectionString) => {
    expect(() => assertLocalDatabase(connectionString)).toThrow(
      'DB_CONNECTION_STRING'
    );
  });

  it('does not reveal the password when rejecting', () => {
    expect(() =>
      assertLocalDatabase('postgresql://user:secret@db.example.com/app')
    ).toThrow(/^(?!.*secret).*$/s);
  });
});
