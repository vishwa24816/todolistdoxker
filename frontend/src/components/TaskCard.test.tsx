import { render, screen, fireEvent } from '@testing-library/react'
import TaskCard from './TaskCard'
import { vi } from 'vitest'
import { useTaskStore } from '@/store/tasks'

vi.mock('@/store/tasks', () => ({
  useTaskStore: vi.fn(),
}))

describe('TaskCard', () => {
  const deleteTask = vi.fn()

  beforeEach(() => {
    vi.mocked(useTaskStore).mockImplementation((selector: any) => {
      const state = { deleteTask }
      return selector ? selector(state) : state
    })
  })

  it('renders with description', () => {
    const task = { id: '1', title: 'Task', description: 'Desc', priority: 'MEDIUM', status: 'TODO' }
    render(<TaskCard task={task as any} />)
    expect(screen.getByText('Task')).toBeInTheDocument()
    expect(screen.getByText('Desc')).toBeInTheDocument()
  })

  it('renders without description', () => {
    const task = { id: '1', title: 'Task', priority: 'MEDIUM', status: 'TODO' }
    render(<TaskCard task={task as any} />)
    expect(screen.getByText('Task')).toBeInTheDocument()
    expect(screen.queryByText('Desc')).not.toBeInTheDocument()
  })

  it('calls onStatusChange when status is changed', () => {
    const onStatusChange = vi.fn()
    const task = { id: '1', title: 'Task', priority: 'MEDIUM', status: 'TODO' }
    render(<TaskCard task={task as any} onStatusChange={onStatusChange} />)
    
    fireEvent.change(screen.getByLabelText(/Change status/i), { target: { value: 'IN_PROGRESS' } })
    
    expect(onStatusChange).toHaveBeenCalledWith('1', 'IN_PROGRESS')
  })

  it('calls deleteTask when delete button is clicked', () => {
    const task = { id: '1', title: 'Task', priority: 'MEDIUM', status: 'TODO' }
    render(<TaskCard task={task as any} />)
    
    fireEvent.click(screen.getByLabelText(/Delete task/i))
    
    expect(deleteTask).toHaveBeenCalledWith('1')
  })
})