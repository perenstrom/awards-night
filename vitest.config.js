import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const root = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  resolve: {
    alias: [
      {
        find: /^@prisma\/generated$/,
        replacement: `${root}prisma/generated/prisma/client`
      },
      { find: /^@\//, replacement: root },
      {
        find: /^(app|components|lib|services|types|utils)\//,
        replacement: `${root}$1/`
      }
    ]
  },
  test: {
    environment: 'node',
    globals: true
  }
});
