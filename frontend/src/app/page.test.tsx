import { render, screen, fireEvent } from '@testing-library/react'
import Home from './page'
import { vi } from 'vitest'
import { useAuthStore } from '@/store/auth'
import { useTaskStore } from '@/store/tasks'

vi.mock('next/navigation', () => ({
  useRouter: vi.fn(() => ({
    push: vi.fn(),
  })),
}))

vi.mock('@/store/auth', () => ({
  useAuthStore: vi.fn(),
}))

vi.mock('@/store/tasks', () => ({
  useTaskStore: vi.fn(),
}))

vi.mock('@/components/CreateTaskModal', () => ({
  default: ({ isOpen, onClose }: any) => isOpen ? (
    <div data-testid="modal">
      <button onClick={onClose}>Close</button>
    </div>
  ) : null,
}))

describe('Home', () => {
  const logout = vi.fn()
  const initWS = vi.fn()

  beforeEach(() => {
    vi.mocked(useAuthStore).mockImplementation((selector: any) => {
      const state = { logout, token: 'mock-token' }
      return selector ? selector(state) : state
    })
    vi.mocked(useTaskStore).mockImplementation((selector: any) => {
      const state = { initWS, tasks: [], fetchTasks: vi.fn(), isLoading: false }
      return selector ? selector(state) : state
    })
  })

  it('renders the task board title', () => {
    render(<Home />)
    const title = screen.getByText(/Collaborative Task Board/i)
    expect(title).toBeInTheDocument()
  })

  it('calls logout when button is clicked', () => {
    render(<Home />)
    fireEvent.click(screen.getByText(/Logout/i))
    expect(logout).toHaveBeenCalled()
  })

  it('opens and closes new task modal', () => {
    render(<Home />)
    fireEvent.click(screen.getByText(/\+ New Task/i))
    expect(screen.getByTestId('modal')).toBeInTheDocument()
    
    fireEvent.click(screen.getByText(/Close/i))
    expect(screen.queryByTestId('modal')).not.toBeInTheDocument()
  })
})