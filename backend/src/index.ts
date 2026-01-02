import type { FastifyInstance } from 'fastify'
import { buildApp } from './app.js'
import { PORT } from './lib/config.js'
import prisma from './lib/prisma.js'
import redis from './lib/redis.js'

export const startServer = async (app: FastifyInstance) => {
  try {
    const address = await app.listen({ port: PORT, host: '0.0.0.0' })
    console.log(`Server listening at ${address}`)

    const shutdown = async () => {
      console.log('Shutting down...')
      await app.close()
      await prisma.$disconnect()
      await redis.quit()
      process.exit(0)
    }

    process.on('SIGTERM', shutdown)
    process.on('SIGINT', shutdown)
  } catch (err) {
    app.log.error(err)
    process.exit(1)
  }
}

if (process.env.NODE_ENV !== 'test') {
  const server = buildApp()
  await startServer(server)
}