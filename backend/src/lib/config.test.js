import { getEnv } from './config';
import { vi } from 'vitest';
describe('config', () => {
    it('should return env value if present', () => {
        vi.stubEnv('TEST_KEY', 'value');
        expect(getEnv('TEST_KEY', 'fallback')).toBe('value');
        vi.unstubAllEnvs();
    });
    it('should return fallback if env value is missing', () => {
        expect(getEnv('MISSING_KEY', 'fallback')).toBe('fallback');
    });
});
//# sourceMappingURL=config.test.js.map