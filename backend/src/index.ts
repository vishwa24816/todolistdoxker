import { FastifyInstance } from 'fastify'
import { buildApp } from './app'

export const startServer = async (app: FastifyInstance) => {
  try {
    const port = Number(process.env.PORT) || 8080
    await app.listen({ port, host: '0.0.0.0' })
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