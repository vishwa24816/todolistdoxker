import { act, renderHook } from '@testing-library/react'
import { useAuthStore } from './auth'

describe('useAuthStore', () => {
  it('should initialize with null user', () => {
    const { result } = renderHook(() => useAuthStore())
    expect(result.current.user).toBeNull()
  })

  it('should update user', () => {
    const { result } = renderHook(() => useAuthStore())
    const user = { id: '1', email: 'test@example.com' }
    act(() => {
      result.current.setUser(user)
    })
    expect(result.current.user).toEqual(user)
  })
})
