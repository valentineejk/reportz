import axios from 'axios'
import type {
  AuthResponse,
  LoginCredentials,
  RegisterCredentials,
  Report,
  ReportStats,
  CreateReportInput,
  UpdateReportInput,
  User,
  Store,
  CreateStoreInput,
  UpdateStoreInput,
} from '../types'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'

const api = axios.create({
  baseURL: API_BASE_URL,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export const authApi = {
  register: async (credentials: RegisterCredentials): Promise<AuthResponse> => {
    const { data } = await api.post('/auth/register', credentials)
    return data
  },

  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const { data } = await api.post('/auth/login', credentials)
    return data
  },

  getProfile: async (): Promise<User> => {
    const { data } = await api.get('/auth/profile')
    return data
  },
}

export const reportsApi = {
  create: async (input: CreateReportInput): Promise<Report> => {
    const formData = new FormData()
    formData.append('store_name', input.store_name)
    formData.append('amount', input.amount.toString())
    formData.append('location', input.location)
    if (input.report_date) {
      formData.append('report_date', input.report_date)
    }
    if (input.receipt) {
      formData.append('receipt', input.receipt)
    }

    const { data } = await api.post('/reports', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data
  },

  getAll: async (): Promise<Report[]> => {
    const { data } = await api.get('/reports')
    return data
  },

  getById: async (id: number): Promise<Report> => {
    const { data } = await api.get(`/reports/${id}`)
    return data
  },

  update: async (id: number, input: UpdateReportInput): Promise<Report> => {
    const formData = new FormData()
    if (input.store_name) formData.append('store_name', input.store_name)
    if (input.amount) formData.append('amount', input.amount.toString())
    if (input.location) formData.append('location', input.location)
    if (input.report_date) formData.append('report_date', input.report_date)
    if (input.receipt) formData.append('receipt', input.receipt)

    const { data } = await api.put(`/reports/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/reports/${id}`)
  },

  getByLocation: async (location: string): Promise<Report[]> => {
    const { data} = await api.get('/reports/by-location', {
      params: { location },
    })
    return data
  },

  getByMonth: async (year: number, month: number): Promise<Report[]> => {
    const { data } = await api.get('/reports/by-month', {
      params: { year, month },
    })
    return data
  },

  getByLocationAndMonth: async (
    location: string,
    year: number,
    month: number
  ): Promise<Report[]> => {
    const { data } = await api.get('/reports/by-location-month', {
      params: { location, year, month },
    })
    return data
  },

  getStats: async (): Promise<ReportStats> => {
    const { data } = await api.get('/reports/stats')
    return data
  },
}

export const storesApi = {
  create: async (input: CreateStoreInput): Promise<Store> => {
    const { data } = await api.post('/stores', input)
    return data
  },

  getAll: async (): Promise<Store[]> => {
    const { data } = await api.get('/stores')
    return data
  },

  getById: async (id: number): Promise<Store> => {
    const { data } = await api.get(`/stores/${id}`)
    return data
  },

  update: async (id: number, input: UpdateStoreInput): Promise<Store> => {
    const { data } = await api.put(`/stores/${id}`, input)
    return data
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/stores/${id}`)
  },
}

export default api
