import { apiClient } from './client'
import { List } from '../types'

export const listsAPI = {
  create: async (data: Partial<List>): Promise<List> => {
    const response = await apiClient.post('/lists', data)
    return response.data
  },

  update: async (id: number, data: Partial<List>): Promise<List> => {
    const response = await apiClient.put(`/lists/${id}`, data)
    return response.data
  },

  updatePosition: async (id: number, position: number): Promise<List> => {
    const response = await apiClient.patch(`/lists/${id}/position`, { position })
    return response.data
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/lists/${id}`)
  },
}
