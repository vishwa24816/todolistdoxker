import 'dotenv/config'
import fastify from 'fastify'
import { TaskStatus } from '@taskboard/shared'
import { authRoutes } from './modules/auth/auth.routes'
import { taskRoutes } from './modules/tasks/tasks.routes'
import { authMiddleware } from './middleware/auth.middleware'

export function buildApp() {
  const app = fastify({
    logger: true,
  })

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
