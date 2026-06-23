import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getMyAppointments, cancelAppointment } from '../api/appointments'
import Spinner from '../components/Spinner'

const STATUS_LABELS = {
  pendiente: 'Pendiente',
  confirmado: 'Confirmado',
  cancelado: 'Cancelado',
}

const STATUS_BADGE = {
  pendiente: 'badge-pending',
  confirmado: 'badge-confirmed',
  cancelado: 'badge-cancelled',
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('es-AR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export default function PatientDashboard() {
  const { user } = useAuth()
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [cancelling, setCancelling] = useState(null)

  const fetchAppointments = async () => {
    try {
      const res = await getMyAppointments()
      setAppointments(res.data.data)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAppointments()
  }, [])

  const handleCancel = async (id) => {
    if (!confirm('¿Confirmas que deseas cancelar este turno?')) return
    setCancelling(id)
    try {
      await cancelAppointment(id)
      setAppointments((prev) =>
        prev.map((a) => (a._id === id ? { ...a, status: 'cancelado' } : a))
      )
    } catch (err) {
      alert(err.response?.data?.message || 'Error al cancelar el turno')
    } finally {
      setCancelling(null)
    }
  }

  const upcoming = appointments.filter((a) => a.status !== 'cancelado')
  const cancelled = appointments.filter((a) => a.status === 'cancelado')

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-primary">Mis Turnos</h1>
          <p className="text-gray-500 text-sm mt-0.5">Hola, {user?.name}</p>
        </div>
        <Link to="/professionals" className="btn-primary">
          + Nuevo turno
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Spinner />
        </div>
      ) : appointments.length === 0 ? (
        <div className="card p-10 text-center">
          <p className="text-gray-400 mb-4">Todavía no tienes turnos agendados</p>
          <Link to="/professionals" className="btn-primary inline-block">
            Reservar un turno
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {upcoming.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
                Próximos
              </h2>
              <div className="space-y-3">
                {upcoming.map((a) => (
                  <div key={a._id} className="card p-5 flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-primary">
                          {a.professional?.name || 'Profesional'}
                        </span>
                        <span className={STATUS_BADGE[a.status]}>{STATUS_LABELS[a.status]}</span>
                      </div>
                      <p className="text-sm text-gray-500">{a.specialty}</p>
                      <p className="text-sm text-gray-600 mt-1 capitalize">
                        {formatDate(a.date)} — {a.time} hs
                      </p>
                      {a.notes && (
                        <p className="text-xs text-gray-400 mt-1 truncate">{a.notes}</p>
                      )}
                    </div>
                    {(a.status === 'pendiente' || a.status === 'confirmado') && (
                      <button
                        onClick={() => handleCancel(a._id)}
                        disabled={cancelling === a._id}
                        className="btn-danger shrink-0 flex items-center gap-1"
                      >
                        {cancelling === a._id ? <Spinner size="sm" /> : 'Cancelar'}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {cancelled.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
                Cancelados
              </h2>
              <div className="space-y-3">
                {cancelled.map((a) => (
                  <div key={a._id} className="card p-5 opacity-60">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-primary">
                        {a.professional?.name || 'Profesional'}
                      </span>
                      <span className={STATUS_BADGE[a.status]}>{STATUS_LABELS[a.status]}</span>
                    </div>
                    <p className="text-sm text-gray-500">{a.specialty}</p>
                    <p className="text-sm text-gray-500 capitalize">
                      {formatDate(a.date)} — {a.time} hs
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  )
}
