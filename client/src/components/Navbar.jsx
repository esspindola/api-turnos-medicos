import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <nav className="bg-primary text-white px-6 py-4 flex items-center justify-between shadow-md">
      <Link to="/" className="text-accent font-bold text-xl tracking-widest">
        ZHAR
      </Link>

      <div className="flex items-center gap-2">
        {user?.role === 'paciente' && (
          <>
            <NavLink
              to="/dashboard"
              className={({ isActive }) =>
                `px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive ? 'bg-white/10 text-white' : 'text-white/70 hover:text-white hover:bg-white/5'
                }`
              }
            >
              Mis Turnos
            </NavLink>
            <NavLink
              to="/professionals"
              className={({ isActive }) =>
                `px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive ? 'bg-white/10 text-white' : 'text-white/70 hover:text-white hover:bg-white/5'
                }`
              }
            >
              Profesionales
            </NavLink>
          </>
        )}

        {user?.role === 'admin' && (
          <NavLink
            to="/admin"
            className={({ isActive }) =>
              `px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                isActive ? 'bg-white/10 text-white' : 'text-white/70 hover:text-white hover:bg-white/5'
              }`
            }
          >
            Panel Admin
          </NavLink>
        )}

        <div className="ml-4 flex items-center gap-3 border-l border-white/10 pl-4">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-medium leading-none">{user?.name}</p>
            <p className="text-xs text-white/50 mt-0.5 capitalize">{user?.role}</p>
          </div>
          <button
            onClick={handleLogout}
            className="text-sm text-white/60 hover:text-accent transition-colors font-medium"
          >
            Salir
          </button>
        </div>
      </div>
    </nav>
  )
}
