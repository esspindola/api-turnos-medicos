import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center text-center px-4">
      <div>
        <p className="text-7xl font-bold text-accent mb-4">404</p>
        <h1 className="text-2xl font-semibold text-primary mb-2">Página no encontrada</h1>
        <p className="text-gray-500 mb-6">La dirección que buscas no existe.</p>
        <Link to="/" className="btn-primary inline-block">
          Volver al inicio
        </Link>
      </div>
    </div>
  )
}
