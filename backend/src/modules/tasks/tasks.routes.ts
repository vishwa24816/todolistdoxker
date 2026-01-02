import type { FastifyInstance } from 'fastify'
import prisma from '../../lib/prisma.js'
import redis from '../../lib/redis.js'
import { broadcast } from '../../lib/ws.js'
import { authMiddleware } from '../../middleware/auth.middleware.js'
import { z } from 'zod'

import { Prisma } from '@prisma/client'

const createTaskSchema = z.object({
  title: z.string().min(1),
  correlationId: z.string().optional(),
  description: z.string().optional(),
  status: z.enum(['TODO', 'IN_PROGRESS', 'DONE']).optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).optional(),
})

const updateTaskSchema = createTaskSchema.partial()

const getTasksQuerySchema = z.object({
  status: z.enum(['TODO', 'IN_PROGRESS', 'DONE']).optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).optional(),
  sortBy: z.enum(['createdAt', 'updatedAt', 'title', 'priority']).optional().default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
  page: z.string().regex(/^\d+$/).optional().transform(Number),
  limit: z.string().regex(/^\d+$/).optional().transform(Number),
})

const getCacheKey = (userId: string, query: Record<string, unknown>) => `tasks:${userId}:${JSON.stringify(query)}`

export async function taskRoutes(app: FastifyInstance) {
  app.addHook('preHandler', authMiddleware)

  app.get('/', async (request) => {
    const queryResult = getTasksQuerySchema.safeParse(request.query)
    const query = queryResult.success ? queryResult.data : {}
    
    const cacheKey = getCacheKey(request.user.userId, query as Record<string, unknown>)
    
    try {
      const cachedTasks = await redis.get(cacheKey)
      if (cachedTasks) {
        return JSON.parse(cachedTasks)
      }
    } catch (err) {
      app.log.error('Redis error:', err)
    }

    const { status, priority, sortBy, sortOrder, page, limit } = query

    const where: Prisma.TaskWhereInput = { userId: request.user.userId }
    if (status) where.status = status
    if (priority) where.priority = priority

    const tasks = await prisma.task.findMany({
      where,
      orderBy: { [sortBy as string]: sortOrder },
      ...(page && limit ? { skip: (page - 1) * limit, take: limit } : {}),
    })

    try {
      await redis.set(cacheKey, JSON.stringify(tasks), 'EX', 3600)
    } catch (err) {
      app.log.error('Redis set error:', err)
    }
    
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

    // Fire and forget cache invalidation
    redis.keys(`tasks:${request.user.userId}:*`)
      .then(keys => {
        if (keys.length > 0) return redis.del(...keys)
      })
      .catch(err => app.log.error('Redis invalidation error:', err))
    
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
      
      // Fire and forget cache invalidation
      redis.keys(`tasks:${request.user.userId}:*`)
        .then(keys => {
          if (keys.length > 0) return redis.del(...keys)
        })
        .catch(err => app.log.error('Redis invalidation error:', err))

      broadcast('TASK_UPDATED', task)
      return task
    } catch (err) {
      return reply.status(404).send({ message: 'Task not found' })
    }
  })

  app.delete('/:id', async (request, reply) => {
    const { id } = request.params as { id: string }
    app.log.info({ taskId: id, userId: request.user.userId }, 'Attempting to delete task')
    
    try {
      await prisma.task.delete({
        where: { id, userId: request.user.userId },
      })
      
      // Fire and forget cache invalidation to prevent hanging on Redis issues
      redis.keys(`tasks:${request.user.userId}:*`)
        .then(keys => {
          if (keys.length > 0) return redis.del(...keys)
        })
        .catch(err => app.log.error('Redis invalidation error:', err))

      broadcast('TASK_DELETED', { id })
      return reply.status(204).send()
    } catch (err) {
      return reply.status(404).send({ message: 'Task not found' })
    }
  })
}
