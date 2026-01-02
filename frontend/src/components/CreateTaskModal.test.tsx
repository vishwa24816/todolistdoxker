import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import CreateTaskModal from './CreateTaskModal'
import { useTaskStore } from '@/store/tasks'
import { vi } from 'vitest'

vi.mock('@/store/tasks', () => ({
  useTaskStore: vi.fn(),
}))

describe('CreateTaskModal', () => {
  const createTask = vi.fn()
  const onClose = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(useTaskStore).mockImplementation((selector: any) => {
      const state = { createTask }
      return selector ? selector(state) : state
    })
  })

  it('renders when open', () => {
    render(<CreateTaskModal isOpen={true} onClose={onClose} />)
    expect(screen.getByText(/Create New Task/i)).toBeInTheDocument()
  })

  it('does not render when closed', () => {
    render(<CreateTaskModal isOpen={false} onClose={onClose} />)
    expect(screen.queryByText(/Create New Task/i)).not.toBeInTheDocument()
  })

  it('calls createTask and onClose on submit', async () => {
    render(<CreateTaskModal isOpen={true} onClose={onClose} />)
    
    fireEvent.change(screen.getByLabelText(/Title/i), { target: { value: 'New Task' } })
    fireEvent.change(screen.getByLabelText(/Description/i), { target: { value: 'Desc' } })
    fireEvent.change(screen.getByLabelText(/Priority/i), { target: { value: 'HIGH' } })
    
    fireEvent.click(screen.getByRole('button', { name: /Create Task/i }))

    await waitFor(() => {
      expect(createTask).toHaveBeenCalledWith('New Task', 'Desc', 'HIGH')
      expect(onClose).toHaveBeenCalled()
    })
  })

  it('does not call createTask if title is empty', async () => {
    render(<CreateTaskModal isOpen={true} onClose={onClose} />)
    
    fireEvent.change(screen.getByLabelText(/Title/i), { target: { value: '   ' } })
    fireEvent.click(screen.getByRole('button', { name: /Create Task/i }))

    expect(createTask).not.toHaveBeenCalled()
  })

  it('calls onClose when cancel is clicked', () => {
    render(<CreateTaskModal isOpen={true} onClose={onClose} />)
    fireEvent.click(screen.getByRole('button', { name: /Cancel/i }))
    expect(onClose).toHaveBeenCalled()
  })
})
