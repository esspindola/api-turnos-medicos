import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { login as apiLogin, logout as apiLogout, register as apiRegister, getMe } from '../api/auth'

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      loading: true,

      init: async () => {
        try {
          const res = await getMe()
          set({ user: res.data.data, loading: false })
        } catch {
          set({ user: null, loading: false })
        }
      },

      login: async (credentials) => {
        const res = await apiLogin(credentials)
        set({ user: res.data.data.user })
        return res.data.data.user
      },

      register: async (data) => {
        const res = await apiRegister(data)
        set({ user: res.data.data.user })
        return res.data.data.user
      },

      logout: async () => {
        await apiLogout()
        set({ user: null })
      },
    }),
    {
      name: 'zhar-auth',
      partialize: (state) => ({ user: state.user }),
    }
  )
)

export const useAuth = useAuthStore
