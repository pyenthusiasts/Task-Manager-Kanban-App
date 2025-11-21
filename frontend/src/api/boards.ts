import { apiClient } from './client'
import { Board } from '../types'

export const boardsAPI = {
  getAll: async (): Promise<Board[]> => {
    const response = await apiClient.get('/boards')
    return response.data
  },

  getById: async (id: number): Promise<Board> => {
    const response = await apiClient.get(`/boards/${id}`)
    return response.data
  },

  create: async (data: Partial<Board>): Promise<Board> => {
    const response = await apiClient.post('/boards', data)
    return response.data
  },

  update: async (id: number, data: Partial<Board>): Promise<Board> => {
    const response = await apiClient.put(`/boards/${id}`, data)
    return response.data
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/boards/${id}`)
  },
}
