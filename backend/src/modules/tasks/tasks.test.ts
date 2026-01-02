import { buildApp } from '../../app'
import prisma from '../../lib/prisma'
import redis from '../../lib/redis'
import { vi } from 'vitest'
import jwt from 'jsonwebtoken'

vi.mock('../../lib/prisma', () => ({
  default: {
    task: {
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  },
}))

vi.mock('../../lib/redis', () => ({
  default: {
    get: vi.fn(),
    set: vi.fn(),
    del: vi.fn(),
  },
}))

describe('Tasks Module with Caching', () => {
  const token = jwt.sign({ userId: 'user-1' }, process.env.JWT_SECRET || 'secret')

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should return tasks from Redis if available', async () => {
    const mockTasks = [{ id: '1', title: 'Cached Task' }]
    vi.mocked(redis.get).mockResolvedValueOnce(JSON.stringify(mockTasks))

    const app = buildApp()
    const response = await app.inject({
      method: 'GET',
      url: '/tasks',
      headers: { authorization: `Bearer ${token}` },
    })

    expect(response.statusCode).toBe(200)
    expect(JSON.parse(response.payload)).toEqual(mockTasks)
  })

  it('should return tasks from DB and cache them if Redis is empty', async () => {
    const mockTasks = [{ id: '1', title: 'DB Task' }]
    vi.mocked(redis.get).mockResolvedValueOnce(null)
    vi.mocked(prisma.task.findMany).mockResolvedValueOnce(mockTasks as any)

    const app = buildApp()
    const response = await app.inject({
      method: 'GET',
      url: '/tasks',
      headers: { authorization: `Bearer ${token}` },
    })

    expect(response.statusCode).toBe(200)
    expect(redis.set).toHaveBeenCalled()
  })

  it('should create a new task and invalidate cache', async () => {
    const newTask = { title: 'New Task' }
    vi.mocked(prisma.task.create).mockResolvedValueOnce({ id: '2', ...newTask } as any)

    const app = buildApp()
    const response = await app.inject({
      method: 'POST',
      url: '/tasks',
      headers: { authorization: `Bearer ${token}` },
      payload: newTask,
    })

    expect(response.statusCode).toBe(201)
    expect(redis.del).toHaveBeenCalledWith('tasks:user-1')
  })

  it('should return 400 for invalid task creation', async () => {
    const app = buildApp()
    const response = await app.inject({
      method: 'POST',
      url: '/tasks',
      headers: { authorization: `Bearer ${token}` },
      payload: { title: '' },
    })

    expect(response.statusCode).toBe(400)
  })

  it('should update a task and invalidate cache', async () => {
    vi.mocked(prisma.task.update).mockResolvedValueOnce({ id: '1' } as any)

    const app = buildApp()
    const response = await app.inject({
      method: 'PUT',
      url: '/tasks/1',
      headers: { authorization: `Bearer ${token}` },
      payload: { title: 'Updated' },
    })

    expect(response.statusCode).toBe(200)
    expect(redis.del).toHaveBeenCalledWith('tasks:user-1')
  })

  it('should return 400 for invalid task update', async () => {
    const app = buildApp()
    const response = await app.inject({
      method: 'PUT',
      url: '/tasks/1',
      headers: { authorization: `Bearer ${token}` },
      payload: { status: 'INVALID' },
    })

    expect(response.statusCode).toBe(400)
  })

  it('should return 404 when updating non-existent task', async () => {
    vi.mocked(prisma.task.update).mockRejectedValueOnce(new Error('not found'))

    const app = buildApp()
    const response = await app.inject({
      method: 'PUT',
      url: '/tasks/999',
      headers: { authorization: `Bearer ${token}` },
      payload: { title: 'Updated' },
    })

    expect(response.statusCode).toBe(404)
  })

  it('should delete a task and invalidate cache', async () => {
    vi.mocked(prisma.task.delete).mockResolvedValueOnce({} as any)

    const app = buildApp()
    const response = await app.inject({
      method: 'DELETE',
      url: '/tasks/1',
      headers: { authorization: `Bearer ${token}` },
    })

    expect(response.statusCode).toBe(204)
    expect(redis.del).toHaveBeenCalledWith('tasks:user-1')
  })

  it('should return 404 when deleting non-existent task', async () => {
    vi.mocked(prisma.task.delete).mockRejectedValueOnce(new Error('not found'))

    const app = buildApp()
    const response = await app.inject({
      method: 'DELETE',
      url: '/tasks/999',
      headers: { authorization: `Bearer ${token}` },
    })

    expect(response.statusCode).toBe(404)
  })
})