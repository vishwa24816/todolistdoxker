import fastify from 'fastify'
import { TaskStatus } from '@taskboard/shared'

export function buildApp() {
  const app = fastify({
    logger: true,
  })

  app.get('/health', async () => {
    const status: TaskStatus = 'DONE'
    return { status: 'ok', taskStatus: status }
  })

  return app
}
