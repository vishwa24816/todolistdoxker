import { create } from 'zustand'
import { User, AuthResponse } from '@taskboard/shared'
import api from '../services/api'

interface AuthState {
  user: User | null
  token: string | null
  login: (email: string, password: string) => Promise<void>
  signup: (email: string, password: string, name?: string) => Promise<void>
  logout: () => void
  setAuth: (auth: AuthResponse | null) => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  /* v8 ignore next */
  token: typeof window !== 'undefined' ? localStorage.getItem('token') : null,
  setAuth: (auth) => {
    if (auth) {
      localStorage.setItem('token', auth.token)
      set({ user: auth.user, token: auth.token })
    } else {
      localStorage.removeItem('token')
      set({ user: null, token: null })
    }
  },
  login: async (email, password) => {
    const response = await api.post<AuthResponse>('/auth/login', { email, password })
    const { user, token } = response.data
    localStorage.setItem('token', token)
    set({ user, token })
  },
  signup: async (email, password, name) => {
    const response = await api.post<AuthResponse>('/auth/signup', { email, password, name })
    const { user, token } = response.data
    localStorage.setItem('token', token)
    set({ user, token })
  },
  logout: () => {
    localStorage.removeItem('token')
    set({ user: null, token: null })
  },
}))