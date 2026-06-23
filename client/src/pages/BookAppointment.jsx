import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { getProfessional } from '../api/professionals'
import { createAppointment } from '../api/appointments'
import Spinner from '../components/Spinner'

function getTodayStr() {
  return new Date().toISOString().split('T')[0]
}

export default function BookAppointment() {
  const { professionalId } = useParams()
  const navigate = useNavigate()

  const [professional, setProfessional] = useState(null)
  const [loadingPro, setLoadingPro] = useState(true)
  const [form, setForm] = useState({ date: '', time: '', notes: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    getProfessional(professionalId)
      .then((res) => setProfessional(res.data.data))
      .catch(() => setError('Profesional no encontrado'))
      .finally(() => setLoadingPro(false))
  }, [professionalId])

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const day = new Date(form.date + 'T12:00:00').getDay()
    if (day === 0) {
      setError('No se pueden reservar turnos los domingos')
      return
    }
    setSubmitting(true)
    try {
      await createAppointment({
        professionalId,
        date: new Date(form.date + 'T12:00:00').toISOString(),
        time: form.time,
        notes: form.notes || undefined,
      })
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Error al reservar el turno')
    } finally {
      setSubmitting(false)
    }
  }

  if (loadingPro) {
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    )
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-8">
      <Link to="/professionals" className="text-sm text-gray-500 hover:text-primary mb-6 inline-block">
        ← Volver a profesionales
      </Link>

      {professional && (
        <div className="card p-5 mb-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xl shrink-0">
            {professional.name.charAt(0)}
          </div>
          <div>
            <h2 className="font-semibold text-primary">{professional.name}</h2>
            <p className="text-sm text-accent">{professional.specialty}</p>
          </div>
        </div>
      )}

      <div className="card p-6">
        <h1 className="text-lg font-semibold text-primary mb-5">Reservar turno</h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Fecha</label>
            <input
              className="input"
              type="date"
              name="date"
              value={form.date}
              onChange={handleChange}
              min={getTodayStr()}
              required
            />
            <p className="text-xs text-gray-400 mt-1">Los domingos no están disponibles</p>
          </div>

          <div>
            <label className="label">Horario</label>
            <input
              className="input"
              type="time"
              name="time"
              value={form.time}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label className="label">Notas (opcional)</label>
            <textarea
              className="input resize-none"
              name="notes"
              value={form.notes}
              onChange={handleChange}
              rows={3}
              placeholder="Describe brevemente el motivo de la consulta..."
            />
          </div>

          {error && (
            <p className="text-sm text-red-500 bg-red-50 px-3 py-2 rounded-lg">{error}</p>
          )}

          <button
            className="btn-primary w-full flex items-center justify-center gap-2"
            disabled={submitting}
          >
            {submitting ? <Spinner size="sm" /> : 'Confirmar turno'}
          </button>
        </form>
      </div>
    </div>
  )
}
