import { useState, useEffect, useCallback } from 'react'
import {
  getAllAppointments,
  updateAppointmentStatus,
  deleteAppointment,
} from '../api/appointments'
import {
  getProfessionals,
  createProfessional,
  updateProfessional,
  deleteProfessional,
} from '../api/professionals'
import { getUsers, deleteUser } from '../api/users'
import Spinner from '../components/Spinner'
import Modal from '../components/Modal'

const TABS = ['Turnos', 'Profesionales', 'Usuarios']

const STATUS_BADGE = {
  pendiente: 'badge-pending',
  confirmado: 'badge-confirmed',
  cancelado: 'badge-cancelled',
}

const STATUS_LABELS = { pendiente: 'Pendiente', confirmado: 'Confirmado', cancelado: 'Cancelado' }

const DAYS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']

const EMPTY_PRO = { name: '', specialty: '', email: '', phone: '', availableDays: [] }

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

export default function AdminDashboard() {
  const [tab, setTab] = useState('Turnos')

  const [appointments, setAppointments] = useState([])
  const [apptFilter, setApptFilter] = useState('')
  const [loadingAppts, setLoadingAppts] = useState(true)

  const [professionals, setProfessionals] = useState([])
  const [loadingPros, setLoadingPros] = useState(false)

  const [users, setUsers] = useState([])
  const [loadingUsers, setLoadingUsers] = useState(false)

  const [proModal, setProModal] = useState(null)
  const [proForm, setProForm] = useState(EMPTY_PRO)
  const [proLoading, setProLoading] = useState(false)
  const [proError, setProError] = useState('')

  const fetchAppointments = useCallback(async (status) => {
    setLoadingAppts(true)
    try {
      const res = await getAllAppointments(status ? { status } : {})
      setAppointments(res.data.data)
    } finally {
      setLoadingAppts(false)
    }
  }, [])

  const fetchProfessionals = useCallback(async () => {
    setLoadingPros(true)
    try {
      const res = await getProfessionals()
      setProfessionals(res.data.data)
    } finally {
      setLoadingPros(false)
    }
  }, [])

  const fetchUsers = useCallback(async () => {
    setLoadingUsers(true)
    try {
      const res = await getUsers()
      setUsers(res.data.data)
    } finally {
      setLoadingUsers(false)
    }
  }, [])

  useEffect(() => {
    fetchAppointments()
  }, [fetchAppointments])

  useEffect(() => {
    if (tab === 'Profesionales' && professionals.length === 0) fetchProfessionals()
    if (tab === 'Usuarios' && users.length === 0) fetchUsers()
  }, [tab])

  const handleStatusChange = async (id, status) => {
    try {
      await updateAppointmentStatus(id, status)
      setAppointments((prev) =>
        prev.map((a) => (a._id === id ? { ...a, status } : a))
      )
    } catch (err) {
      alert(err.response?.data?.message || 'Error al actualizar')
    }
  }

  const handleDeleteAppt = async (id) => {
    if (!confirm('¿Eliminar este turno?')) return
    try {
      await deleteAppointment(id)
      setAppointments((prev) => prev.filter((a) => a._id !== id))
    } catch {
      alert('Error al eliminar el turno')
    }
  }

  const handleDeleteUser = async (id) => {
    if (!confirm('¿Eliminar este usuario?')) return
    try {
      await deleteUser(id)
      setUsers((prev) => prev.filter((u) => u._id !== id))
    } catch {
      alert('Error al eliminar el usuario')
    }
  }

  const openProModal = (pro = null) => {
    setProForm(pro ? { ...pro, availableDays: pro.availableDays || [] } : EMPTY_PRO)
    setProModal(pro ? pro._id : 'new')
    setProError('')
  }

  const handleProFormChange = (e) => {
    setProForm({ ...proForm, [e.target.name]: e.target.value })
  }

  const toggleDay = (day) => {
    setProForm((f) => ({
      ...f,
      availableDays: f.availableDays.includes(day)
        ? f.availableDays.filter((d) => d !== day)
        : [...f.availableDays, day],
    }))
  }

  const handleProSubmit = async (e) => {
    e.preventDefault()
    setProLoading(true)
    setProError('')
    try {
      const payload = {
        name: proForm.name,
        specialty: proForm.specialty,
        email: proForm.email,
        phone: proForm.phone || undefined,
        availableDays: proForm.availableDays,
      }
      if (proModal === 'new') {
        const res = await createProfessional(payload)
        setProfessionals((prev) => [res.data.data, ...prev])
      } else {
        const res = await updateProfessional(proModal, payload)
        setProfessionals((prev) =>
          prev.map((p) => (p._id === proModal ? res.data.data : p))
        )
      }
      setProModal(null)
    } catch (err) {
      setProError(
        err.response?.data?.errors?.[0]?.msg ||
          err.response?.data?.message ||
          'Error al guardar'
      )
    } finally {
      setProLoading(false)
    }
  }

  const handleDeletePro = async (id) => {
    if (!confirm('¿Eliminar este profesional?')) return
    try {
      await deleteProfessional(id)
      setProfessionals((prev) => prev.filter((p) => p._id !== id))
    } catch {
      alert('Error al eliminar el profesional')
    }
  }

  const handleApptFilter = (value) => {
    setApptFilter(value)
    fetchAppointments(value)
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-primary mb-6">Panel de administración</h1>

      <div className="flex border-b border-gray-200 mb-6">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-5 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px ${
              tab === t
                ? 'border-accent text-accent'
                : 'border-transparent text-gray-500 hover:text-primary'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'Turnos' && (
        <div>
          <div className="flex gap-2 mb-5 flex-wrap">
            {['', 'pendiente', 'confirmado', 'cancelado'].map((s) => (
              <button
                key={s}
                onClick={() => handleApptFilter(s)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  apptFilter === s
                    ? 'bg-primary text-white'
                    : 'bg-white border border-gray-200 text-gray-600 hover:border-primary'
                }`}
              >
                {s ? STATUS_LABELS[s] : 'Todos'}
              </button>
            ))}
          </div>

          {loadingAppts ? (
            <div className="flex justify-center py-10">
              <Spinner />
            </div>
          ) : appointments.length === 0 ? (
            <div className="card p-10 text-center text-gray-400">No hay turnos</div>
          ) : (
            <div className="card overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    <th className="px-5 py-3 text-left">Paciente</th>
                    <th className="px-5 py-3 text-left">Profesional</th>
                    <th className="px-5 py-3 text-left">Fecha</th>
                    <th className="px-5 py-3 text-left">Hora</th>
                    <th className="px-5 py-3 text-left">Estado</th>
                    <th className="px-5 py-3 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {appointments.map((a) => (
                    <tr key={a._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-3 font-medium">{a.patient?.name || '—'}</td>
                      <td className="px-5 py-3 text-gray-600">{a.professional?.name || '—'}</td>
                      <td className="px-5 py-3 text-gray-600">{formatDate(a.date)}</td>
                      <td className="px-5 py-3 text-gray-600">{a.time}</td>
                      <td className="px-5 py-3">
                        <select
                          value={a.status}
                          onChange={(e) => handleStatusChange(a._id, e.target.value)}
                          className="text-xs border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-accent bg-white"
                        >
                          <option value="pendiente">Pendiente</option>
                          <option value="confirmado">Confirmado</option>
                          <option value="cancelado">Cancelado</option>
                        </select>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <button
                          onClick={() => handleDeleteAppt(a._id)}
                          className="text-red-400 hover:text-red-600 text-xs font-medium"
                        >
                          Eliminar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'Profesionales' && (
        <div>
          <div className="flex justify-end mb-5">
            <button onClick={() => openProModal()} className="btn-primary">
              + Agregar profesional
            </button>
          </div>

          {loadingPros ? (
            <div className="flex justify-center py-10">
              <Spinner />
            </div>
          ) : professionals.length === 0 ? (
            <div className="card p-10 text-center text-gray-400">No hay profesionales</div>
          ) : (
            <div className="card overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    <th className="px-5 py-3 text-left">Nombre</th>
                    <th className="px-5 py-3 text-left">Especialidad</th>
                    <th className="px-5 py-3 text-left">Email</th>
                    <th className="px-5 py-3 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {professionals.map((p) => (
                    <tr key={p._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-3 font-medium">{p.name}</td>
                      <td className="px-5 py-3 text-accent font-medium">{p.specialty}</td>
                      <td className="px-5 py-3 text-gray-500">{p.email}</td>
                      <td className="px-5 py-3 text-right flex justify-end gap-3">
                        <button
                          onClick={() => openProModal(p)}
                          className="text-primary hover:text-accent text-xs font-medium"
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => handleDeletePro(p._id)}
                          className="text-red-400 hover:text-red-600 text-xs font-medium"
                        >
                          Eliminar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'Usuarios' && (
        <div>
          {loadingUsers ? (
            <div className="flex justify-center py-10">
              <Spinner />
            </div>
          ) : users.length === 0 ? (
            <div className="card p-10 text-center text-gray-400">No hay usuarios</div>
          ) : (
            <div className="card overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    <th className="px-5 py-3 text-left">Nombre</th>
                    <th className="px-5 py-3 text-left">Email</th>
                    <th className="px-5 py-3 text-left">Rol</th>
                    <th className="px-5 py-3 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {users.map((u) => (
                    <tr key={u._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-3 font-medium">{u.name}</td>
                      <td className="px-5 py-3 text-gray-500">{u.email}</td>
                      <td className="px-5 py-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                            u.role === 'admin'
                              ? 'bg-primary/10 text-primary'
                              : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <button
                          onClick={() => handleDeleteUser(u._id)}
                          className="text-red-400 hover:text-red-600 text-xs font-medium"
                        >
                          Eliminar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {proModal && (
        <Modal
          title={proModal === 'new' ? 'Nuevo profesional' : 'Editar profesional'}
          onClose={() => setProModal(null)}
        >
          <form onSubmit={handleProSubmit} className="space-y-4">
            <div>
              <label className="label">Nombre</label>
              <input
                className="input"
                name="name"
                value={proForm.name}
                onChange={handleProFormChange}
                required
              />
            </div>
            <div>
              <label className="label">Especialidad</label>
              <input
                className="input"
                name="specialty"
                value={proForm.specialty}
                onChange={handleProFormChange}
                required
              />
            </div>
            <div>
              <label className="label">Email</label>
              <input
                className="input"
                type="email"
                name="email"
                value={proForm.email}
                onChange={handleProFormChange}
                required
              />
            </div>
            <div>
              <label className="label">Teléfono (opcional)</label>
              <input
                className="input"
                name="phone"
                value={proForm.phone}
                onChange={handleProFormChange}
              />
            </div>
            <div>
              <label className="label">Días disponibles</label>
              <div className="flex flex-wrap gap-2 mt-1">
                {DAYS.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => toggleDay(d)}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-colors capitalize ${
                      proForm.availableDays.includes(d)
                        ? 'bg-primary text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            {proError && (
              <p className="text-sm text-red-500 bg-red-50 px-3 py-2 rounded-lg">{proError}</p>
            )}

            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={() => setProModal(null)}
                className="btn-ghost flex-1"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={proLoading}
                className="btn-primary flex-1 flex items-center justify-center gap-2"
              >
                {proLoading ? <Spinner size="sm" /> : 'Guardar'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
