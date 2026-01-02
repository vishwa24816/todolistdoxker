import { render, screen } from '@testing-library/react'
import ProtectedRoute from './ProtectedRoute'
import { useAuthStore } from '@/store/auth'
import { useRouter } from 'next/navigation'
import { vi } from 'vitest'

vi.mock('next/navigation', () => ({
  useRouter: vi.fn(),
}))

vi.mock('@/store/auth', () => ({
  useAuthStore: vi.fn(),
}))

describe('ProtectedRoute', () => {
  const push = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(useRouter).mockReturnValue({ push } as any)
  })

  it('redirects to login if no token', () => {
    vi.mocked(useAuthStore).mockImplementation((selector: any) => selector({ token: null }))
    
    render(
      <ProtectedRoute>
        <div>Protected Content</div>
      </ProtectedRoute>
    )

    expect(push).toHaveBeenCalledWith('/login')
    expect(screen.queryByText(/Protected Content/i)).not.toBeInTheDocument()
  })

  it('renders children if token exists', () => {
    vi.mocked(useAuthStore).mockImplementation((selector: any) => selector({ token: 'valid-token' }))
    
    render(
      <ProtectedRoute>
        <div>Protected Content</div>
      </ProtectedRoute>
    )

    expect(push).not.toHaveBeenCalled()
    expect(screen.getByText(/Protected Content/i)).toBeInTheDocument()
  })
})