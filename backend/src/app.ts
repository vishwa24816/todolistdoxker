import 'dotenv/config'
import fastify from 'fastify'
import type { TaskStatus } from '@taskboard/shared'
import { authRoutes } from './modules/auth/auth.routes.js'
import { taskRoutes } from './modules/tasks/tasks.routes.js'
import { authMiddleware } from './middleware/auth.middleware.js'
import setupWS from './lib/ws.js'

export function buildApp() {
  const app = fastify({
    logger: true,
  })

  app.register(setupWS)

  app.register(authRoutes, { prefix: '/auth' })
  app.register(taskRoutes, { prefix: '/tasks' })

  app.get('/health', async () => {
    const status: TaskStatus = 'DONE'
    return { status: 'ok', taskStatus: status }
  })

  app.get('/protected', { preHandler: [authMiddleware] }, async (request) => {
    return { message: `Welcome user ${request.user.userId}` }
  })

  return app
}
