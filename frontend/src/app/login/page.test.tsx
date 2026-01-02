import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import LoginPage from './page'
import { useAuthStore } from '@/store/auth'
import { useRouter } from 'next/navigation'
import { vi } from 'vitest'

vi.mock('next/navigation', () => ({
  useRouter: vi.fn(),
}))

vi.mock('@/store/auth', () => ({
  useAuthStore: vi.fn(),
}))

describe('LoginPage', () => {
  const push = vi.fn()
  const login = vi.fn()

  beforeEach(() => {
    vi.mocked(useRouter).mockReturnValue({ push } as any)
    vi.mocked(useAuthStore).mockImplementation((selector: any) => {
      const state = { login }
      return selector ? selector(state) : state
    })
  })

  it('renders login form', () => {
    render(<LoginPage />)
    expect(screen.getByPlaceholderText(/Email address/i)).toBeInTheDocument()
    expect(screen.getByPlaceholderText(/Password/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Sign in/i })).toBeInTheDocument()
  })

  it('submits form successfully', async () => {
    login.mockResolvedValueOnce(undefined)
    render(<LoginPage />)

    fireEvent.change(screen.getByPlaceholderText(/Email address/i), { target: { value: 'test@example.com' } })
    fireEvent.change(screen.getByPlaceholderText(/Password/i), { target: { value: 'password' } })
    fireEvent.click(screen.getByRole('button', { name: /Sign in/i }))

    await waitFor(() => {
      expect(login).toHaveBeenCalledWith('test@example.com', 'password')
      expect(push).toHaveBeenCalledWith('/')
    })
  })

  it('shows error on failure', async () => {
    const error: any = new Error('fail')
    error.isAxiosError = true
    error.response = { data: { message: 'Invalid email or password' } }
    login.mockRejectedValueOnce(error)
    render(<LoginPage />)

    fireEvent.change(screen.getByPlaceholderText(/Email address/i), { target: { value: 'test@example.com' } })
    fireEvent.change(screen.getByPlaceholderText(/Password/i), { target: { value: 'password' } })
    fireEvent.click(screen.getByRole('button', { name: /Sign in/i }))

    await waitFor(() => {
      expect(screen.getByText(/Invalid email or password/i)).toBeInTheDocument()
    })
  })
})
