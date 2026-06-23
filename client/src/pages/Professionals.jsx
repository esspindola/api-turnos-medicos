import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getProfessionals } from '../api/professionals'
import Spinner from '../components/Spinner'

const DAYS_ES = {
  lunes: 'Lu',
  martes: 'Ma',
  miércoles: 'Mi',
  jueves: 'Ju',
  viernes: 'Vi',
  sábado: 'Sá',
}

export default function Professionals() {
  const [professionals, setProfessionals] = useState([])
  const [loading, setLoading] = useState(true)
  const [specialty, setSpecialty] = useState('')
  const [specialties, setSpecialties] = useState([])

  useEffect(() => {
    getProfessionals()
      .then((res) => {
        const data = res.data.data
        setProfessionals(data)
        const unique = [...new Set(data.map((p) => p.specialty))].sort()
        setSpecialties(unique)
      })
      .finally(() => setLoading(false))
  }, [])

  const handleSpecialtyFilter = async (value) => {
    setSpecialty(value)
    setLoading(true)
    try {
      const res = await getProfessionals(value || undefined)
      setProfessionals(res.data.data)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-primary">Profesionales</h1>
        <p className="text-gray-500 text-sm mt-0.5">Elige un profesional para reservar un turno</p>
      </div>

      <div className="mb-6 flex gap-2 flex-wrap">
        <button
          onClick={() => handleSpecialtyFilter('')}
          className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
            !specialty
              ? 'bg-primary text-white'
              : 'bg-white border border-gray-200 text-gray-600 hover:border-primary'
          }`}
        >
          Todos
        </button>
        {specialties.map((s) => (
          <button
            key={s}
            onClick={() => handleSpecialtyFilter(s)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
              specialty === s
                ? 'bg-primary text-white'
                : 'bg-white border border-gray-200 text-gray-600 hover:border-primary'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Spinner />
        </div>
      ) : professionals.length === 0 ? (
        <div className="card p-10 text-center text-gray-400">
          No hay profesionales disponibles
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {professionals.map((pro) => (
            <div key={pro._id} className="card p-5 flex flex-col gap-3">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-primary">{pro.name}</h3>
                  <p className="text-sm text-accent font-medium mt-0.5">{pro.specialty}</p>
                </div>
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg">
                  {pro.name.charAt(0)}
                </div>
              </div>

              {pro.email && (
                <p className="text-xs text-gray-400">{pro.email}</p>
              )}

              {pro.availableDays?.length > 0 && (
                <div className="flex gap-1">
                  {pro.availableDays.map((d) => (
                    <span
                      key={d}
                      className="px-2 py-0.5 rounded bg-gray-100 text-gray-600 text-xs font-medium"
                    >
                      {DAYS_ES[d] || d}
                    </span>
                  ))}
                </div>
              )}

              <Link
                to={`/book/${pro._id}`}
                className="btn-primary text-center text-sm mt-auto"
              >
                Reservar turno
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
