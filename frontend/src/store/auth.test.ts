import { act, renderHook } from '@testing-library/react'
import { useAuthStore } from './auth'
import api from '../services/api'
import { vi } from 'vitest'

vi.mock('../services/api', () => ({
  default: {
    post: vi.fn(),
    interceptors: {
      request: { use: vi.fn() },
    },
  },
}))

describe('useAuthStore', () => {
  beforeEach(() => {
    localStorage.clear()
    useAuthStore.getState().logout()
  })

  it('should initialize with null user', () => {
    const { result } = renderHook(() => useAuthStore())
    expect(result.current.user).toBeNull()
  })

  it('should set auth', () => {
    const { result } = renderHook(() => useAuthStore())
    const auth = { user: { id: '1', email: 'test@example.com' }, token: 'token' }
    act(() => {
      result.current.setAuth(auth)
    })
    expect(result.current.user).toEqual(auth.user)
    expect(result.current.token).toBe(auth.token)
    expect(localStorage.getItem('token')).toBe(auth.token)
  })

  it('should clear auth with setAuth(null)', () => {
    const { result } = renderHook(() => useAuthStore())
    act(() => {
      result.current.setAuth({ user: { id: '1', email: 't@t.com' }, token: 't' })
      result.current.setAuth(null)
    })
    expect(result.current.user).toBeNull()
    expect(result.current.token).toBeNull()
    expect(localStorage.getItem('token')).toBeNull()
  })

  it('should logout', () => {
    const { result } = renderHook(() => useAuthStore())
    act(() => {
      result.current.setAuth({ user: { id: '1', email: 't@t.com' }, token: 't' })
      result.current.logout()
    })
    expect(result.current.user).toBeNull()
    expect(result.current.token).toBeNull()
    expect(localStorage.getItem('token')).toBeNull()
  })

  it('should login successfully', async () => {
    const auth = { user: { id: '1', email: 'test@example.com' }, token: 'token' }
    vi.mocked(api.post).mockResolvedValueOnce({ data: auth })
    
    const { result } = renderHook(() => useAuthStore())
    await act(async () => {
      await result.current.login('test@example.com', 'password')
    })

    expect(result.current.user).toEqual(auth.user)
    expect(result.current.token).toBe(auth.token)
  })
})