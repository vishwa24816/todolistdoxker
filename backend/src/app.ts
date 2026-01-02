import 'dotenv/config'
import fastify from 'fastify'
import cors from '@fastify/cors'
import type { TaskStatus } from '@taskboard/shared'
import { authRoutes } from './modules/auth/auth.routes.js'
import { taskRoutes } from './modules/tasks/tasks.routes.js'
import { authMiddleware } from './middleware/auth.middleware.js'
import setupWS from './lib/ws.js'

export function buildApp() {
  const app = fastify({
    logger: true,
  })

  app.register(cors, {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
  })

  app.register(setupWS)

  app.register(authRoutes, { prefix: '/auth' })
  app.register(taskRoutes, { prefix: '/tasks' })

  app.setErrorHandler((error, request, reply) => {
    app.log.error(error)
    if (error.statusCode) {
      return reply.status(error.statusCode).send({
        message: error.message,
        code: error.code,
      })
    }
    return reply.status(500).send({
      message: 'Internal Server Error',
    })
  })

  app.get('/health', async () => {
    const status: TaskStatus = 'DONE'
    return { status: 'ok', taskStatus: status }
  })

  app.get('/protected', { preHandler: [authMiddleware] }, async (request) => {
    return { message: `Welcome user ${request.user.userId}` }
  })

  return app
}
