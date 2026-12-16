import { assertLocalDatabase } from './assertLocalDatabase';

export const setup = () =>
  assertLocalDatabase(process.env.DB_CONNECTION_STRING);
