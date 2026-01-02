import { buildApp } from './app';
import { PORT } from './lib/config';
export const startServer = async (app) => {
    try {
        await app.listen({ port: PORT, host: '0.0.0.0' });
    }
    catch (err) {
        app.log.error(err);
        process.exit(1);
    }
};
console.log('Starting server...');
/* v8 ignore start */
if (process.env.NODE_ENV !== 'test') {
    console.log('Building app...');
    const server = buildApp();
    console.log('Calling startServer...');
    await startServer(server);
    console.log('Server should be running now');
}
/* v8 ignore stop */
//# sourceMappingURL=index.js.map