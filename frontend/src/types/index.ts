export interface User {
  id: number
  email: string
  full_name: string
  created_at: string
  updated_at: string
}

export interface AuthResponse {
  token: string
  user: User
}

export interface Report {
  id: number
  user_id: number
  store_name: string
  amount: string
  location: string
  receipt_url: string | null
  report_date: string
  created_at: string
  updated_at: string
}

export interface ReportStats {
  total_reports: number
  total_amount: string
  average_amount: string
}

export interface CreateReportInput {
  store_name: string
  amount: number
  location: string
  report_date?: string
  receipt?: File
}

export interface UpdateReportInput {
  store_name?: string
  amount?: number
  location?: string
  report_date?: string
  receipt?: File
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterCredentials {
  email: string
  password: string
  full_name: string
}

export interface Store {
  id: number
  user_id: number
  name: string
  created_at: string
  updated_at: string
}

export interface CreateStoreInput {
  name: string
}

export interface UpdateStoreInput {
  name: string
}
