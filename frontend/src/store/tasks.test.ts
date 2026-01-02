import { act, renderHook } from '@testing-library/react'
import { useTaskStore } from './tasks'
import api from '../services/api'
import { vi } from 'vitest'

vi.mock('../services/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
    interceptors: {
      request: { use: vi.fn() },
    },
  },
}))

describe('useTaskStore Optimistic', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useTaskStore.setState({ tasks: [], isLoading: false, error: null })
  })

  it('optimistically updates task status and leaves others alone', async () => {
    const initialTasks = [
      { id: '1', title: 'Task 1', status: 'TODO' },
      { id: '2', title: 'Task 2', status: 'TODO' }
    ]
    useTaskStore.setState({ tasks: initialTasks as any })
    vi.mocked(api.put).mockResolvedValueOnce({ data: { ...initialTasks[0], status: 'DONE' } })

    const { result } = renderHook(() => useTaskStore())
    await act(async () => {
      await result.current.updateTask('1', { status: 'DONE' })
    })

    expect(result.current.tasks[0].status).toBe('DONE')
    expect(result.current.tasks[1].id).toBe('2')
  })

  it('rolls back on update failure', async () => {
    const initialTasks = [{ id: '1', title: 'Task 1', status: 'TODO' }]
    useTaskStore.setState({ tasks: initialTasks as any })
    vi.mocked(api.put).mockRejectedValueOnce(new Error('fail'))

    const { result } = renderHook(() => useTaskStore())
    await act(async () => {
      await result.current.updateTask('1', { status: 'DONE' })
    })

    expect(result.current.tasks[0].status).toBe('TODO')
    expect(result.current.error).toBe('Failed to update task')
  })

  it('optimistically deletes task', async () => {
    const initialTasks = [{ id: '1', title: 'Task 1' }]
    useTaskStore.setState({ tasks: initialTasks as any })
    vi.mocked(api.delete).mockResolvedValueOnce({})

    const { result } = renderHook(() => useTaskStore())
    await act(async () => {
      await result.current.deleteTask('1')
    })

    expect(result.current.tasks).toHaveLength(0)
  })

  it('rolls back on delete failure', async () => {
    const initialTasks = [{ id: '1', title: 'Task 1' }]
    useTaskStore.setState({ tasks: initialTasks as any })
    vi.mocked(api.delete).mockRejectedValueOnce(new Error('fail'))

    const { result } = renderHook(() => useTaskStore())
    await act(async () => {
      await result.current.deleteTask('1')
    })

    expect(result.current.tasks).toHaveLength(1)
    expect(result.current.error).toBe('Failed to delete task')
  })

  it('optimistically creates task with custom priority', async () => {
    vi.mocked(api.post).mockResolvedValueOnce({ data: { id: 'real-1', title: 'New', priority: 'HIGH' } })

    const { result } = renderHook(() => useTaskStore())
    await act(async () => {
      await result.current.createTask('New', 'Desc', 'HIGH')
    })

    expect(result.current.tasks[0].id).toBe('real-1')
    expect(result.current.tasks[0].priority).toBe('HIGH')
  })

  it('optimistically creates task with default priority and handles existing tasks', async () => {
    const initialTasks = [{ id: 'old-1', title: 'Old' }]
    useTaskStore.setState({ tasks: initialTasks as any })
    vi.mocked(api.post).mockResolvedValueOnce({ data: { id: 'real-1', title: 'New', priority: 'MEDIUM' } })

    const { result } = renderHook(() => useTaskStore())
    await act(async () => {
      await result.current.createTask('New')
    })

    expect(result.current.tasks[0].id).toBe('real-1')
    expect(result.current.tasks[1].id).toBe('old-1')
  })

  it('rolls back on create failure', async () => {
    vi.mocked(api.post).mockRejectedValueOnce(new Error('fail'))

    const { result } = renderHook(() => useTaskStore())
    await act(async () => {
      await result.current.createTask('New')
    })

    expect(result.current.tasks).toHaveLength(0)
    expect(result.current.error).toBe('Failed to create task')
  })
  
  it('handles fetch tasks successfully', async () => {
    const mockTasks = [{ id: '1', title: 'Task 1' }]
    vi.mocked(api.get).mockResolvedValueOnce({ data: mockTasks })

    const { result } = renderHook(() => useTaskStore())
    await act(async () => {
      await result.current.fetchTasks()
    })

    expect(result.current.tasks).toEqual(mockTasks)
  })

  it('handles fetch tasks failure', async () => {
    vi.mocked(api.get).mockRejectedValueOnce(new Error('fail'))

    const { result } = renderHook(() => useTaskStore())
    await act(async () => {
      await result.current.fetchTasks()
    })

    expect(result.current.error).toBe('Failed to fetch tasks')
  })
})
