import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    // A fixed time zone: date rules give the same result on every machine.
    env: { TZ: 'Europe/Paris' },
    setupFiles: ['./src/test-setup.ts'],
  },
});
