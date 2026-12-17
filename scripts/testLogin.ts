import { readFileSync } from 'node:fs';
import { createLoginCookie } from './createLoginCookie';

try {
  const envFileContents = readFileSync(
    new URL('../.env.test', import.meta.url),
    'utf8'
  );
  console.log(await createLoginCookie(process.argv[2], envFileContents));
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
