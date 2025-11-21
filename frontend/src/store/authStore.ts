import { create } from 'zustand'
import { User } from '../types'

interface AuthStore {
  user: User | null
  token: string | null
  setAuth: (user: User, token: string) => void
  logout: () => void
  initializeAuth: () => void
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  token: null,

  setAuth: (user, token) => {
    localStorage.setItem('user', JSON.stringify(user))
    localStorage.setItem('token', token)
    set({ user, token })
  },

  logout: () => {
    localStorage.removeItem('user')
    localStorage.removeItem('token')
    set({ user: null, token: null })
  },

  initializeAuth: () => {
    const userStr = localStorage.getItem('user')
    const token = localStorage.getItem('token')

    if (userStr && token) {
      try {
        const user = JSON.parse(userStr)
        set({ user, token })
      } catch (error) {
        console.error('Failed to parse user data:', error)
        localStorage.removeItem('user')
        localStorage.removeItem('token')
      }
    }
  },
}))

// Initialize auth on app start
useAuthStore.getState().initializeAuth()
