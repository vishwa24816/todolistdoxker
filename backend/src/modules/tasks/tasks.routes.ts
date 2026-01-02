import type { FastifyInstance } from 'fastify'
import prisma from '../../lib/prisma.js'
import redis from '../../lib/redis.js'
import { broadcast } from '../../lib/ws.js'
import { authMiddleware } from '../../middleware/auth.middleware.js'
import { z } from 'zod'

const createTaskSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  status: z.enum(['TODO', 'IN_PROGRESS', 'DONE']).optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).optional(),
})

const updateTaskSchema = createTaskSchema.partial()

const getCacheKey = (userId: string) => `tasks:${userId}`

export async function taskRoutes(app: FastifyInstance) {
  app.addHook('preHandler', authMiddleware)

  app.get('/', async (request) => {
    const cacheKey = getCacheKey(request.user.userId)
    const cachedTasks = await redis.get(cacheKey)

    if (cachedTasks) {
      return JSON.parse(cachedTasks)
    }

    const tasks = await prisma.task.findMany({
      where: { userId: request.user.userId },
      orderBy: { createdAt: 'desc' },
    })

    await redis.set(cacheKey, JSON.stringify(tasks), 'EX', 3600)
    return tasks
  })

  app.post('/', async (request, reply) => {
    const result = createTaskSchema.safeParse(request.body)
    if (!result.success) {
      return reply.status(400).send({ message: 'Invalid input', errors: result.error.format() })
    }

    const task = await prisma.task.create({
      data: {
        ...result.data,
        userId: request.user.userId,
      },
    })

    await redis.del(getCacheKey(request.user.userId))
    broadcast('TASK_CREATED', task)
    return reply.status(201).send(task)
  })

  app.put('/:id', async (request, reply) => {
    const result = updateTaskSchema.safeParse(request.body)
    if (!result.success) {
      return reply.status(400).send({ message: 'Invalid input', errors: result.error.format() })
    }

    const { id } = request.params as { id: string }
    
    try {
      const task = await prisma.task.update({
        where: { id, userId: request.user.userId },
        data: result.data,
      })
      await redis.del(getCacheKey(request.user.userId))
      broadcast('TASK_UPDATED', task)
      return task
    } catch (err) {
      return reply.status(404).send({ message: 'Task not found' })
    }
  })

  app.delete('/:id', async (request, reply) => {
    const { id } = request.params as { id: string }
    
    try {
      await prisma.task.delete({
        where: { id, userId: request.user.userId },
      })
      await redis.del(getCacheKey(request.user.userId))
      broadcast('TASK_DELETED', { id })
      return reply.status(204).send()
    } catch (err) {
      return reply.status(404).send({ message: 'Task not found' })
    }
  })
}
