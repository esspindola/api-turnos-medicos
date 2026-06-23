import { useEffect } from 'react'
import { useAuthStore } from '../store/authStore'

export { useAuth } from '../store/authStore'

export function AuthProvider({ children }) {
  const init = useAuthStore((s) => s.init)

  useEffect(() => {
    init()
  }, [init])

  return children
}
