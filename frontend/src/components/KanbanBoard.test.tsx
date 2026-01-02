import { render, screen, fireEvent } from '@testing-library/react'
import KanbanBoard from './KanbanBoard'
import { useTaskStore } from '@/store/tasks'
import { vi } from 'vitest'

vi.mock('@/store/tasks', () => ({
  useTaskStore: vi.fn(),
}))

describe('KanbanBoard', () => {
  const fetchTasks = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders loading state', () => {
    vi.mocked(useTaskStore).mockImplementation((selector: any) => {
      const state = {
        tasks: [],
        fetchTasks,
        isLoading: true,
      }
      return selector ? selector(state) : state
    })

    render(<KanbanBoard />)
    expect(screen.getByText(/Loading tasks.../i)).toBeInTheDocument()
  })

  it('renders columns and tasks', () => {
    const tasks = [
      { id: '1', title: 'Task 1', status: 'TODO', priority: 'MEDIUM' },
      { id: '2', title: 'Task 2', status: 'IN_PROGRESS', priority: 'HIGH' },
    ]
    vi.mocked(useTaskStore).mockImplementation((selector: any) => {
      const state = {
        tasks,
        fetchTasks,
        isLoading: false,
      }
      return selector ? selector(state) : state
    })

    render(<KanbanBoard />)
    expect(screen.getByText(/To Do \(1\)/i)).toBeInTheDocument()
    expect(screen.getByText(/In Progress \(1\)/i)).toBeInTheDocument()
    expect(screen.getByText(/Done \(0\)/i)).toBeInTheDocument()
    expect(screen.getByText('Task 1')).toBeInTheDocument()
    expect(screen.getByText('Task 2')).toBeInTheDocument()
  })

  it('renders task without description', () => {
    const tasks = [
      { id: '1', title: 'No Desc', status: 'TODO', priority: 'LOW' },
    ]
    vi.mocked(useTaskStore).mockImplementation((selector: any) => {
      const state = {
        tasks,
        fetchTasks,
        isLoading: false,
      }
      return selector ? selector(state) : state
    })

    render(<KanbanBoard />)
    expect(screen.getByText('No Desc')).toBeInTheDocument()
  })

  it('updates task status on change', async () => {
    const tasks = [{ id: '1', title: 'Task 1', status: 'TODO', priority: 'MEDIUM' }]
    const updateTask = vi.fn()
    vi.mocked(useTaskStore).mockImplementation((selector: any) => {
      const state = {
        tasks,
        fetchTasks,
        updateTask,
        isLoading: false,
      }
      return selector ? selector(state) : state
    })

    render(<KanbanBoard />)
    
    const select = screen.getByLabelText(/Change status/i)
    fireEvent.change(select, { target: { value: 'IN_PROGRESS' } })

    expect(updateTask).toHaveBeenCalledWith('1', { status: 'IN_PROGRESS' })
  })
})
