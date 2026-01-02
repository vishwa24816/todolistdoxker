import { FastifyInstance } from 'fastify';
import { startServer } from './index';
import { buildApp } from './app';
import { vi } from 'vitest';
describe('startServer', () => {
    let app;
    beforeEach(() => {
        app = buildApp();
        vi.spyOn(app, 'listen').mockImplementation(async () => '');
    });
    afterEach(() => {
        vi.restoreAllMocks();
    });
    it('should call listen on the app', async () => {
        await startServer(app);
        expect(app.listen).toHaveBeenCalled();
    });
    it('should exit if listen fails', async () => {
        const exitSpy = vi.spyOn(process, 'exit').mockImplementation(() => { throw new Error('exit'); });
        vi.spyOn(app, 'listen').mockRejectedValue(new Error('failed'));
        await expect(startServer(app)).rejects.toThrow('exit');
        expect(exitSpy).toHaveBeenCalledWith(1);
    });
});
//# sourceMappingURL=index.test.js.map