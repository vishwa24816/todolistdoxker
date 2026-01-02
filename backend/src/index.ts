import { FastifyInstance } from 'fastify'
import { buildApp } from './app'
import { PORT } from './lib/config'

export const startServer = async (app: FastifyInstance) => {
  try {
    await app.listen({ port: PORT, host: '0.0.0.0' })
  } catch (err) {
    app.log.error(err)
    process.exit(1)
  }
}

/* v8 ignore start */
if (process.env.NODE_ENV !== 'test') {
  const server = buildApp()
  startServer(server)
}
/* v8 ignore stop */
