import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// Tests only cover pure logic (`src/**/*.test.ts`): no native module.
export default defineConfig({
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
  },
});
