import 'dotenv/config';
import fastify from 'fastify';
import { authRoutes } from './modules/auth/auth.routes';
import { taskRoutes } from './modules/tasks/tasks.routes';
import { authMiddleware } from './middleware/auth.middleware';
import setupWS from './lib/ws';
export function buildApp() {
    const app = fastify({
        logger: true,
    });
    setupWS(app);
    app.register(authRoutes, { prefix: '/auth' });
    app.register(taskRoutes, { prefix: '/tasks' });
    app.get('/health', async () => {
        const status = 'DONE';
        return { status: 'ok', taskStatus: status };
    });
    app.get('/protected', { preHandler: [authMiddleware] }, async (request) => {
        return { message: `Welcome user ${request.user.userId}` };
    });
    return app;
}
//# sourceMappingURL=app.js.map