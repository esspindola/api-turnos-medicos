import api from './client'

export const createAppointment = (data) => api.post('/appointments', data)
export const getMyAppointments = () => api.get('/appointments/me')
export const cancelAppointment = (id) => api.patch(`/appointments/${id}/cancel`)
export const getAllAppointments = (params) => api.get('/appointments', { params })
export const updateAppointmentStatus = (id, status) =>
  api.patch(`/appointments/${id}/status`, { status })
export const deleteAppointment = (id) => api.delete(`/appointments/${id}`)
