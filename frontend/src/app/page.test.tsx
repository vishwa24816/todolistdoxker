import { render, screen } from '@testing-library/react'
import Home from './page'
import { vi } from 'vitest'

vi.mock('next/navigation', () => ({
  useRouter: vi.fn(() => ({
    push: vi.fn(),
  })),
}))

vi.mock('@/store/auth', () => ({
  useAuthStore: vi.fn((selector: any) => selector({ token: 'mock-token' })),
}))

describe('Home', () => {
  it('renders the task board title', () => {
    render(<Home />)
    const title = screen.getByText(/Collaborative Task Board/i)
    expect(title).toBeInTheDocument()
  })
})