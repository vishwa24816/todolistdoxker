import { defineConfig } from 'vitest/config';
import path from 'path';
export default defineConfig({
    test: {
        globals: true,
        environment: 'node',
        setupFiles: ['./vitest.setup.ts'],
        alias: {
            '@': path.resolve(__dirname, './src'),
        },
        env: {
            PORT: '8080',
            JWT_SECRET: 'secret',
            DATABASE_URL: 'postgresql://user:password@localhost:5432/taskboard?schema=public',
        },
        testTimeout: 15000,
        hookTimeout: 30000,
        coverage: {
            provider: 'v8',
            reporter: ['text', 'json', 'html'],
            thresholds: {
                lines: 100,
                functions: 100,
                branches: 100,
                statements: 100,
            },
        },
    },
});
//# sourceMappingURL=vitest.config.js.map