export interface User {
  id: number
  username: string
  email: string
  created_at: string
}

export interface Board {
  id: number
  title: string
  description?: string
  background_color: string
  user_id: number
  created_at: string
  updated_at: string
  lists?: List[]
}

export interface List {
  id: number
  title: string
  position: number
  board_id: number
  created_at: string
  updated_at: string
  cards?: Card[]
}

export interface Card {
  id: number
  title: string
  description?: string
  position: number
  list_id: number
  due_date?: string
  completed: boolean
  created_at: string
  updated_at: string
  labels: Label[]
}

export interface Label {
  id: number
  name: string
  color: string
  card_id: number
  created_at: string
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterCredentials {
  username: string
  email: string
  password: string
}

export interface AuthResponse {
  message: string
  user: User
  access_token: string
  refresh_token: string
}
