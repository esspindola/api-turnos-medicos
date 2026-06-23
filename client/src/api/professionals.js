import api from './client'

export const getProfessionals = (specialty) =>
  api.get('/professionals', { params: specialty ? { specialty } : {} })

export const getProfessional = (id) => api.get(`/professionals/${id}`)
export const createProfessional = (data) => api.post('/professionals', data)
export const updateProfessional = (id, data) => api.put(`/professionals/${id}`, data)
export const deleteProfessional = (id) => api.delete(`/professionals/${id}`)
