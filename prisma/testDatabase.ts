import { execFileSync } from 'node:child_process';
import { assertLocalDatabase } from './assertLocalDatabase';

const run = (command: string, args: string[]) =>
  execFileSync(command, args, { stdio: 'inherit' });

const compose = (...args: string[]) =>
  run('docker', [
    'compose',
    '--project-name',
    'awards-night-test',
    '--file',
    'compose.yaml',
    ...args
  ]);

const start = () => {
  compose('up', '--wait');
  run('prisma', ['migrate', 'deploy']);
};

const reset = () => {
  compose('down', '--volumes');
  start();
};

const commands: Record<string, () => void> = { start, reset };

try {
  const command = commands[process.argv[2]];
  if (!command) {
    throw new Error('Usage: testDatabase.ts <start|reset>');
  }

  assertLocalDatabase(process.env.DB_CONNECTION_STRING);
  command();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
