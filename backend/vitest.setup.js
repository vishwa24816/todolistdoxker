import { vi } from 'vitest';
vi.mock('./src/lib/redis', () => ({
    default: {
        get: vi.fn(),
        set: vi.fn(),
        del: vi.fn(),
        on: vi.fn(),
        info: vi.fn(),
    },
}));
vi.mock('./src/lib/ws', () => ({
    default: vi.fn(async () => { }),
    broadcast: vi.fn(),
}));
//# sourceMappingURL=vitest.setup.js.map