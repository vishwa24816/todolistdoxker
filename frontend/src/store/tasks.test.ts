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

describe('useTaskStore', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useTaskStore.setState({ tasks: [], isLoading: false, error: null })
  })

  it('should fetch tasks successfully', async () => {
    const mockTasks = [{ id: '1', title: 'Task 1' }]
    vi.mocked(api.get).mockResolvedValueOnce({ data: mockTasks })

    const { result } = renderHook(() => useTaskStore())
    await act(async () => {
      await result.current.fetchTasks()
    })

    expect(result.current.tasks).toEqual(mockTasks)
    expect(result.current.isLoading).toBe(false)
  })

  it('should handle fetch tasks failure', async () => {
    vi.mocked(api.get).mockRejectedValueOnce(new Error('fail'))

    const { result } = renderHook(() => useTaskStore())
    await act(async () => {
      await result.current.fetchTasks()
    })

    expect(result.current.error).toBe('Failed to fetch tasks')
    expect(result.current.isLoading).toBe(false)
  })

  it('should create task successfully', async () => {
    const newTask = { id: '2', title: 'New Task' }
    vi.mocked(api.post).mockResolvedValueOnce({ data: newTask })

    const { result } = renderHook(() => useTaskStore())
    await act(async () => {
      await result.current.createTask('New Task')
    })

    expect(result.current.tasks[0]).toEqual(newTask)
  })

  it('should handle create task failure', async () => {
    vi.mocked(api.post).mockRejectedValueOnce(new Error('fail'))

    const { result } = renderHook(() => useTaskStore())
    await act(async () => {
      await result.current.createTask('New Task')
    })

    expect(result.current.error).toBe('Failed to create task')
  })

  it('should update task successfully and leave others unchanged', async () => {
    const initialTasks = [
      { id: '1', title: 'Task 1', status: 'TODO' },
      { id: '2', title: 'Task 2', status: 'TODO' }
    ]
    useTaskStore.setState({ tasks: initialTasks as any })
    const updatedTask = { ...initialTasks[0], status: 'DONE' }
    vi.mocked(api.put).mockResolvedValueOnce({ data: updatedTask })

    const { result } = renderHook(() => useTaskStore())
    await act(async () => {
      await result.current.updateTask('1', { status: 'DONE' })
    })

    expect(result.current.tasks[0].status).toBe('DONE')
    expect(result.current.tasks[1].id).toBe('2')
  })

  it('should handle update task failure', async () => {
    vi.mocked(api.put).mockRejectedValueOnce(new Error('fail'))

    const { result } = renderHook(() => useTaskStore())
    await act(async () => {
      await result.current.updateTask('1', { status: 'DONE' })
    })

    expect(result.current.error).toBe('Failed to update task')
  })

  it('should delete task successfully', async () => {
    const initialTasks = [{ id: '1', title: 'Task 1' }]
    useTaskStore.setState({ tasks: initialTasks as any })
    vi.mocked(api.delete).mockResolvedValueOnce({})

    const { result } = renderHook(() => useTaskStore())
    await act(async () => {
      await result.current.deleteTask('1')
    })

    expect(result.current.tasks).toHaveLength(0)
  })

  it('should handle delete task failure', async () => {
    vi.mocked(api.delete).mockRejectedValueOnce(new Error('fail'))

    const { result } = renderHook(() => useTaskStore())
    await act(async () => {
      await result.current.deleteTask('1')
    })

    expect(result.current.error).toBe('Failed to delete task')
  })
})
